const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

for (const strip of document.querySelectorAll('[data-tools]')) {
  const viewport = strip.querySelector('.tool-window');
  const track = strip.querySelector('.tool-track');
  const control = strip.querySelector('button');
  const repeat = track.firstElementChild.cloneNode(true);
  repeat.classList.add('tool-repeat');
  repeat.setAttribute('aria-hidden', 'true');
  track.append(repeat);

  function update() {
    strip.style.setProperty('--tool-width', `${viewport.clientWidth}px`);
    strip.classList.toggle('tools-animate', !reducedMotion.matches);
    control.hidden = reducedMotion.matches;
  }

  control.addEventListener('click', () => {
    const paused = strip.classList.toggle('tools-paused');
    control.textContent = paused ? 'Resume movement' : 'Pause movement';
  });

  new ResizeObserver(update).observe(viewport);
  reducedMotion.addEventListener('change', update);
  update();
}

const finePointer = matchMedia('(hover: hover) and (pointer: fine)');

for (const cover of document.querySelectorAll('[data-tilt]')) {
  cover.addEventListener('pointermove', (event) => {
    if (!finePointer.matches || reducedMotion.matches || event.pointerType === 'touch') return;

    const bounds = cover.getBoundingClientRect();
    const x = Math.max(-1, Math.min(1, 2 * (event.clientX - bounds.left) / bounds.width - 1));
    const y = Math.max(-1, Math.min(1, 2 * (event.clientY - bounds.top) / bounds.height - 1));

    cover.style.setProperty('--tilt-x', `${-y * 4}deg`);
    cover.style.setProperty('--tilt-y', `${x * 5}deg`);
    cover.style.setProperty('--shift-x', `${x * 10}px`);
    cover.style.setProperty('--shift-y', `${y * 7}px`);
  });

  function resetTilt() {
    for (const property of ['--tilt-x', '--tilt-y', '--shift-x', '--shift-y']) {
      cover.style.removeProperty(property);
    }
  }

  cover.addEventListener('pointerleave', resetTilt);
  cover.addEventListener('pointercancel', resetTilt);
  reducedMotion.addEventListener('change', resetTilt);
}
