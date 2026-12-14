(() => {
  const scene = window.ashapuriScene;
  const doc = selector => document.querySelector(selector);
  const canvas = doc('#scene');
  const status = doc('#status');
  if (!scene) { status.textContent = 'The scene data file is missing.'; return; }
  const templeViewer = doc('#temple-viewer');
  if (templeViewer && scene.templeViewer) {
    templeViewer.href = scene.templeViewer;
    templeViewer.hidden = false;
  }
  const photoDialog = doc('#detail');
  for (const photo of scene.photos) {
    const photoButton = document.createElement('button');
    photoButton.className = 'photo';
    photoButton.dataset.group = photo.group ?? '';
    const thumbnail = new Image();
    thumbnail.loading = 'lazy';
    thumbnail.src = photo.url;
    thumbnail.alt = '';
    const caption = document.createElement('span');
    caption.textContent = photo.title;
    photoButton.append(thumbnail, caption);
    photoButton.addEventListener('click', () => {
      const image = photoDialog.querySelector('img');
      image.src = photo.url;
      image.alt = photo.title;
      photoDialog.querySelector('a').href = photo.url;
      photoDialog.querySelector('span').textContent = photo.caption;
      photoDialog.showModal();
    });
    doc('#photos').append(photoButton);
  }
  photoDialog.querySelector('button').onclick = () => photoDialog.close();
  doc('#coverage').textContent = scene.coverage;
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: true });
  if (!gl) { status.textContent = 'WebGL 2 is unavailable. Source frames are below.'; return; }
  const vertex = `#version 300 es
    in vec3 position; in vec2 uv; in vec3 color;
    uniform mat4 camera; uniform mat4 projection; uniform vec3 offset; uniform vec3 scale;
    out vec2 vUv; out vec3 vColor;
    void main() {
      vUv = uv; vColor = color;
      gl_Position = projection * camera * vec4(position * scale + offset, 1.0);
    }`;
  const fragment = `#version 300 es
    precision mediump float;
    in vec2 vUv; in vec3 vColor; out vec4 pixel;
    uniform sampler2D atlas; uniform bool textured; uniform float gamma;
    void main() {
      vec3 srgb = mix(1.055 * pow(max(vColor, 0.0), vec3(1.0 / 2.4)) - 0.055,
                      12.92 * vColor, lessThanEqual(vColor, vec3(0.0031308)));
      pixel = vec4(pow(textured ? texture(atlas, vUv).rgb : srgb, vec3(gamma)), 1.0);
    }`;
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  gl.enable(gl.DEPTH_TEST);
  const uniforms = Object.fromEntries(['camera', 'projection', 'offset', 'scale', 'atlas', 'textured', 'gamma']
    .map(key => [key, gl.getUniformLocation(program, key)]));
  gl.uniform1i(uniforms.atlas, 0);
  const attributes = Object.fromEntries(['position', 'uv', 'color']
    .map(key => [key, gl.getAttribLocation(program, key)]));
  gl.vertexAttrib3f(attributes.color, .38, .31, .20);

  const decoded = new Map();
  const pending = new Map();
  const asset = id => scene.assets[id];
  async function register(id, bytes) {
    const header = new DataView(bytes.buffer);
    if (header.getUint32(0, true) !== 0x46546c67 || header.getUint32(4, true) !== 2) {
      throw new Error('An asset is not a glTF 2 model.');
    }
    const jsonSize = header.getUint32(12, true);
    const schema = JSON.parse(new TextDecoder().decode(bytes.subarray(20, 20 + jsonSize)));
    const binary = bytes.subarray(jsonSize + 28);
    const typeSize = { 5121: 1, 5123: 2, 5125: 4, 5126: 4 };
    const componentCount = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };
    function upload(accessorId, target) {
      const accessor = schema.accessors[accessorId];
      const view = schema.bufferViews[accessor.bufferView];
      const start = view.byteOffset ?? 0;
      const offset = accessor.byteOffset ?? 0;
      const count = componentCount[accessor.type];
      const stride = view.byteStride ?? count * typeSize[accessor.componentType];
      gl.bindBuffer(target, gl.createBuffer());
      gl.bufferData(target, binary.subarray(start, start + view.byteLength), gl.STATIC_DRAW);
      return { accessor, count, offset, stride };
    }
    const atlases = new Map();
    async function loadAtlas(primitive) {
      const material = schema.materials?.[primitive.material];
      const imageIndex = material?.pbrMetallicRoughness?.baseColorTexture?.index;
      if (imageIndex === undefined) return null;
      if (atlases.has(imageIndex)) return atlases.get(imageIndex);
      const image = schema.images[schema.textures[imageIndex].source];
      const view = schema.bufferViews[image.bufferView];
      const offset = view.byteOffset ?? 0;
      const bitmap = await createImageBitmap(new Blob([binary.subarray(offset, offset + view.byteLength)],
        { type: image.mimeType }));
      const atlas = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, atlas);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, bitmap);
      bitmap.close();
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.generateMipmap(gl.TEXTURE_2D);
      atlases.set(imageIndex, atlas);
      return atlas;
    }
    const parts = [];
    for (const index of schema.scenes[schema.scene ?? 0].nodes) {
      const node = schema.nodes[index];
      if (node.mesh === undefined) continue;
      for (const primitive of schema.meshes[node.mesh].primitives) {
        const atlas = await loadAtlas(primitive);
        const vao = gl.createVertexArray();
        gl.bindVertexArray(vao);
        for (const [semantic, name] of [['POSITION', 'position'], ['TEXCOORD_0', 'uv'], ['COLOR_0', 'color']]) {
          if (primitive.attributes[semantic] === undefined) continue;
          const { accessor, count, offset, stride } = upload(primitive.attributes[semantic], gl.ARRAY_BUFFER);
          gl.enableVertexAttribArray(attributes[name]);
          gl.vertexAttribPointer(attributes[name], count, accessor.componentType, !!accessor.normalized, stride, offset);
        }
        const { accessor, offset } = upload(primitive.indices, gl.ELEMENT_ARRAY_BUFFER);
        gl.bindVertexArray(null);
        parts.push({ vao, atlas, accessor, offset, scale: node.scale ?? [1, 1, 1],
          translation: node.translation ?? [0, 0, 0] });
      }
    }
    decoded.set(id, parts);
  }
  function load(id) {
    if (decoded.has(id)) return Promise.resolve();
    if (pending.has(id)) return pending.get(id);

    const model = asset(id);
    const request = fetch(model.glb)
      .then(response => {
        if (!response.ok) throw new Error(`Could not open ${model.label}.`);
        return response.arrayBuffer();
      })
      .then(buffer => register(id, new Uint8Array(buffer)))
      .finally(() => pending.delete(id));
    pending.set(id, request);
    return request;
  }

  const dot = (a, b) => a.reduce((sum, value, index) => sum + value * b[index], 0);
  const subtract = (a, b) => a.map((value, index) => value - b[index]);
  const norm = value => { const length = Math.hypot(...value); return value.map(x => x / length); };
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  let active;
  let camera = {};
  let drawPending = false;
  let selection = 0;
  const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
  const fov = Math.PI / 4;
  const modes = doc('#modes');
  const guide = doc('#guide');

  function basis() {
    const c = Math.cos(camera.pitch);
    const back = [Math.sin(camera.yaw) * c, Math.sin(camera.pitch), Math.cos(camera.yaw) * c];
    const right = norm(cross([0, 1, 0], back));
    const up = cross(back, right);
    const eye = camera.center.map((value, index) => value + camera.distance * back[index]);
    return { right, up, back, eye };
  }

  function draw() {
    drawPending = false;
    if (!active) return;
    const pixelRatio = Math.min(2, window.devicePixelRatio || 1);
    const width = Math.round(canvas.clientWidth * pixelRatio);
    const height = Math.round(canvas.clientHeight * pixelRatio);
    if (!width || !height) return;
    if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height; }
    gl.viewport(0, 0, width, height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const { right, up, back, eye } = basis();
    gl.uniformMatrix4fv(uniforms.camera, false, [right[0], up[0], back[0], 0,
      right[1], up[1], back[1], 0, right[2], up[2], back[2], 0,
      -dot(right, eye), -dot(up, eye), -dot(back, eye), 1]);
    const near = Math.max(camera.distance / 1200, active.distance / 15000);
    const far = Math.max(active.distance * 12, camera.distance * 12);
    const factor = 1 / Math.tan(fov / 2);
    gl.uniformMatrix4fv(uniforms.projection, false, [factor * height / width, 0, 0, 0,
      0, factor, 0, 0, 0, 0, (far + near) / (near - far), -1, 0, 0, 2 * far * near / (near - far), 0]);
    gl.uniform1f(uniforms.gamma, active.gamma ?? 1);
    for (const id of active.assets) {
      for (const part of decoded.get(id) ?? []) {
        gl.bindVertexArray(part.vao);
        gl.uniform3fv(uniforms.offset, part.translation);
        gl.uniform3fv(uniforms.scale, part.scale);
        gl.uniform1i(uniforms.textured, Number(!!part.atlas));
        gl.bindTexture(gl.TEXTURE_2D, part.atlas);
        gl.drawElements(gl.TRIANGLES, part.accessor.count, part.accessor.componentType, part.offset);
      }
    }
  }

  function schedule() {
    if (drawPending) return;
    drawPending = true;
    requestAnimationFrame(draw);
  }

  function zoom(amount) {
    if (!active) return;
    camera.distance = clamp(camera.distance * amount, active.distance / 300, active.distance * 12);
    schedule();
  }

  async function choose(view) {
    const requested = ++selection;
    status.textContent = `Loading ${view.title.toLowerCase()}`;
    try {
      await Promise.all(view.assets.map(load));
      if (requested !== selection) return;
      active = view;
      camera = { center: [...view.center], distance: view.distance, yaw: view.yaw, pitch: view.pitch };
      for (const button of doc('#views').children) button.setAttribute('aria-current', String(button.dataset.view === view.id));
      status.textContent = view.note ?? view.title;
      if (guide) guide.textContent = view.description ?? '';
      schedule();
    } catch (error) {
      if (requested === selection) status.textContent = error.message;
    }
  }

  for (const view of scene.views) {
    const button = document.createElement('button');
    button.textContent = view.title;
    button.dataset.view = view.id;
    button.dataset.group = view.group ?? '';
    button.disabled = view.assets.length === 0;
    if (button.disabled) button.textContent += ' · pending';
    button.onclick = () => choose(view);
    doc('#views').append(button);
  }
  const initial = scene.views.find(view => view.assets.length);
  function showMode(mode, selectDefault) {
    if (!modes) return;
    for (const button of modes.children) button.setAttribute('aria-current', String(button.dataset.mode === mode));
    for (const button of doc('#views').children) button.hidden = button.dataset.group !== mode;
    for (const button of doc('#photos').children) button.hidden = button.dataset.group !== mode;
    if (selectDefault) {
      const first = scene.views.find(view => view.group === mode && view.assets.length);
      if (first) choose(first);
    }
  }
  if (modes && initial) {
    for (const button of modes.children) button.onclick = () => showMode(button.dataset.mode, true);
    showMode(initial.group, false);
  }
  const fullscreen = doc('#fullscreen');
  if (fullscreen) fullscreen.onclick = () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else canvas.parentElement.requestFullscreen();
  };
  doc('#plus').onclick = () => zoom(.77);
  doc('#minus').onclick = () => zoom(1.3);
  doc('#reset').onclick = () => { if (active) choose(active); };
  new ResizeObserver(schedule).observe(canvas);
  const pointers = new Map();
  const gap = values => Math.hypot(...subtract(...values));
  canvas.addEventListener('pointerdown', event => {
    if (!active) return;
    canvas.setPointerCapture(event.pointerId);
    pointers.set(event.pointerId, [event.clientX, event.clientY]);
  });
  canvas.addEventListener('pointermove', event => {
    if (!pointers.has(event.pointerId) || !active) return;
    const next = [event.clientX, event.clientY];
    const [dx, dy] = subtract(next, pointers.get(event.pointerId));
    const previousGap = pointers.size === 2 ? gap([...pointers.values()]) : 0;
    pointers.set(event.pointerId, next);
    if (previousGap) {
      zoom(previousGap / Math.max(1, gap([...pointers.values()])));
    } else if (event.shiftKey) {
      const { right, up } = basis();
      const pixels = 2 * camera.distance * Math.tan(fov / 2) / canvas.clientHeight;
      camera.center = camera.center.map((value, i) => value + pixels * (-dx * right[i] + dy * up[i]));
    } else {
      camera.yaw -= dx * .008;
      camera.pitch = clamp(camera.pitch + dy * .008, -1.52, 1.56);
    }
    schedule();
  });
  for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    canvas.addEventListener(event, e => pointers.delete(e.pointerId));
  }
  canvas.addEventListener('wheel', event => { event.preventDefault(); zoom(Math.exp(event.deltaY * .0014)); }, { passive: false });
  canvas.addEventListener('keydown', event => {
    if (!active) return;
    const commands = { ArrowLeft: [-.12, 0], ArrowRight: [.12, 0], ArrowUp: [0, .12], ArrowDown: [0, -.12] };
    const movement = commands[event.key];
    if (!movement) return;
    event.preventDefault();
    camera.yaw += movement[0];
    camera.pitch = clamp(camera.pitch + movement[1], -1.52, 1.56);
    schedule();
  });
  if (initial) choose(initial);
  else status.textContent = 'No reconstructed surface is available yet.';
})();
