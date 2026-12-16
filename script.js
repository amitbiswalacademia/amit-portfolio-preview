const root = document.documentElement;
if (new URLSearchParams(location.search).get('palette') === 'cream') {
  root.dataset.palette = 'cream';
  document.querySelector('meta[name="theme-color"]').content = '#f2e3cc';
}
const story = document.querySelector('[data-story]');
const stage = document.querySelector('[data-stage]');
const artwork = document.querySelector('[data-artwork]');
const intro = document.querySelector('[data-intro]');
const welcome = intro.querySelector('a');
const topics = document.querySelector('[data-topics]');
const topicPreviews = topics.querySelectorAll('.topic-preview');
const contact = document.querySelector('.home-contact');
const motion = window.matchMedia('(prefers-reduced-motion: reduce)');

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);
const ease = (start, end, value) => {
  const t = clamp((value - start) / (end - start), 0, 1);
  return t * t * (3 - 2 * t);
};

let travel = 1;
let lastScroll = -1;
let showingTopics = false;
let previewTimer = 0;
let targetX = 0;
let targetY = 0;
let currentX = 0;
let currentY = 0;
let frame = 0;
let lastFrame = 0;

function requestFrame() {
  if (!frame) frame = window.requestAnimationFrame(render);
}

function advanceTopicPreviews() {
  for (const preview of topicPreviews) {
    if (preview.closest('a').matches(':hover, :focus-within')) continue;

    const current = preview.querySelector('.is-current');
    const next = current.nextElementSibling ?? preview.firstElementChild;
    preview.querySelector('.is-leaving')?.classList.remove('is-leaving');
    current.classList.remove('is-current', 'is-entering');
    current.classList.add('is-leaving');
    next.classList.add('is-current', 'is-entering');
  }
}

function syncTopicPreviews() {
  if (showingTopics && !document.hidden && !motion.matches) {
    if (!previewTimer) previewTimer = window.setInterval(advanceTopicPreviews, 4000);
  } else {
    window.clearInterval(previewTimer);
    previewTimer = 0;
  }
}

function updateScroll() {
  const progress = clamp(window.scrollY / travel, 0, 1);
  const showTopics = progress >= .52;
  if (showingTopics !== showTopics) {
    showingTopics = showTopics;
    const previous = showTopics ? intro : topics;
    const next = showTopics ? topics : intro;
    const transferFocus = previous.contains(document.activeElement);
    next.inert = false;
    if (transferFocus) next.querySelector('a').focus({ preventScroll: true });
    previous.inert = true;
    syncTopicPreviews();
  }

  const left = ease(.03, .64, progress);
  const arrived = ease(.36, .9, progress);
  stage.style.setProperty('--intro-opacity', motion.matches ? Number(!showTopics) : 1 - left);
  stage.style.setProperty('--intro-shift', `${left * 32}px`);
  stage.style.setProperty('--topics-opacity', motion.matches ? Number(showTopics) : arrived);
  stage.style.setProperty('--topics-shift', `${(1 - arrived) * 14}px`);
}

function setPerspective(x, y) {
  artwork.style.setProperty('--x', x.toFixed(4));
  artwork.style.setProperty('--y', y.toFixed(4));
}

function render(now) {
  frame = 0;
  if (lastScroll !== window.scrollY) {
    lastScroll = window.scrollY;
    updateScroll();
  }
  const elapsed = Math.min(now - lastFrame, 40);
  const follow = 1 - Math.exp(-elapsed / 100);
  lastFrame = now;
  currentX += (targetX - currentX) * follow;
  currentY += (targetY - currentY) * follow;
  const moving = Math.abs(targetX - currentX) > .001 || Math.abs(targetY - currentY) > .001;
  if (!moving) {
    currentX = targetX;
    currentY = targetY;
  }
  setPerspective(currentX, currentY);
  if (moving) requestFrame();
}

function measure() {
  travel = Math.max(1, Math.min(story.offsetHeight - stage.offsetHeight, root.scrollHeight - root.clientHeight));
  lastScroll = -1;
  requestFrame();
}

function aimAt(event) {
  if (motion.matches || event.pointerType === 'touch') return;
  const bounds = stage.getBoundingClientRect();
  targetX = clamp((event.clientX - bounds.left - bounds.width / 2) / (bounds.width * .45), -1, 1);
  targetY = clamp((event.clientY - bounds.top - bounds.height / 2) / (bounds.height * .44), -1, 1);
  requestFrame();
}

function resetAim() {
  targetX = targetY = 0;
  requestFrame();
}

stage.addEventListener('pointermove', aimAt, { passive: true });
stage.addEventListener('pointerleave', resetAim);
stage.addEventListener('pointercancel', resetAim);
artwork.addEventListener('blur', resetAim);
artwork.addEventListener('keydown', event => {
  if (motion.matches || event.altKey || event.ctrlKey || event.metaKey) return;
  const directions = { ArrowLeft: [-.35, 0], ArrowRight: [.35, 0], ArrowUp: [0, -.35], ArrowDown: [0, .35] };
  if (event.key === 'Escape') resetAim();
  if (!Object.hasOwn(directions, event.key)) return;
  event.preventDefault();
  const [x, y] = directions[event.key];
  targetX = clamp(targetX + x, -1, 1);
  targetY = clamp(targetY + y, -1, 1);
  requestFrame();
});

motion.addEventListener('change', () => {
  if (motion.matches) {
    targetX = targetY = currentX = currentY = 0;
    setPerspective(0, 0);
  }
  lastScroll = -1;
  syncTopicPreviews();
  requestFrame();
});
document.addEventListener('visibilitychange', syncTopicPreviews);

welcome.addEventListener('click', event => {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  const fromKeyboard = event.detail === 0;
  window.scrollTo({ top: travel, behavior: fromKeyboard || motion.matches ? 'instant' : 'smooth' });
  if (fromKeyboard) {
    lastScroll = window.scrollY;
    updateScroll();
    topics.querySelector('a').focus({ preventScroll: true });
  } else {
    welcome.blur();
  }
});

topics.inert = true;
root.classList.add('js');
if (contact) {
  const measureContact = () => root.style.setProperty('--home-contact-height', `${contact.offsetHeight}px`);
  measureContact();
  new ResizeObserver(measureContact).observe(contact);
}
measure();
if (location.hash === '#explore') {
  // Old shared preview links should open on the introduction.
  history.replaceState(history.state, '', location.pathname + location.search);
  window.scrollTo({ top: 0, behavior: 'instant' });
} else if (location.hash === '#sections') {
  // The anchor can be resolved before the sticky layout is installed on initial navigation.
  window.scrollTo({ top: travel, behavior: 'instant' });
}
window.addEventListener('scroll', requestFrame, { passive: true });
window.addEventListener('resize', measure, { passive: true });
