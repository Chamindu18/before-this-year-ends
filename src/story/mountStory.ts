import { glide, turnFrames } from './transitions';
import { createStory, type Scene } from './StoryEngine';
import { scenes } from './scenes';
import '../styles/story.css';
import { pages } from './pages';

export function mountStory(root: HTMLElement, hasGraphics: boolean) {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const scope = new AbortController();
  const options = { signal: scope.signal };
  const panel = root.querySelector('section')!;
  const next = root.querySelector<HTMLButtonElement>('#next')!;
  const pause = root.querySelector<HTMLButtonElement>('#hold')!;
  const effects = root.querySelector<HTMLButtonElement>('#motion')!;
  const seal = root.querySelector<HTMLButtonElement>('#seal')!;
  const prev = root.querySelector<HTMLButtonElement>('#prev')!;
  let page = 0;
  const message = root.querySelector<HTMLElement>('#message')!;
  let opening = false;
  let busy = false;

  function lock(value: boolean) {
    busy = value;
    message.inert = value;
    effects.disabled = value;
  }

  function readPage() {
    panel.dataset.folio = '31 DEC 2026     ·     ' + (page + 1) + ' / ' + pages.length;
    panel.querySelector('h1')!.textContent = pages[page]![0];
    panel.querySelector('#hint')!.textContent = pages[page]![1];
    panel.scrollTop = 0;
    prev.hidden = page === 0;
    next.textContent = page === pages.length - 1 ? 'Make a wish' : 'Next page';
    panel.focus({ preventScroll: true });
  }
  let manual = motion.matches;
  let current: Scene;
  let held = false;
  root.classList.add('story');
  root.querySelector<HTMLElement>('#actions')!.hidden = false;

  function controls() {
    const timed = current.mode === 'auto' && !manual;
    effects.hidden = !hasGraphics || held;
    effects.textContent = manual ? 'Play animations' : 'Reduce motion';
    pause.hidden = !timed;
    pause.textContent = held ? 'Resume' : 'Pause';
    seal.hidden = current.id !== 'envelope';
    next.hidden = timed || !seal.hidden;
    prev.hidden = true;
    if (current.id === 'letter') {
      prev.hidden = page === 0;
      return;
    }
    if (current.id === 'welcome' && manual) {
      next.textContent = 'Begin with animations';
      effects.hidden = false;
      effects.textContent = 'Begin without motion';
      return;
    }
    next.textContent = current.mode === 'auto' ? 'Continue' : current.label;
  }

  async function render(scene: Scene) {
    const animate = !!current && !manual;
    if (animate) {
      lock(true);
      // createStory schedules the new deadline immediately after calling render.
      await Promise.resolve();
      if (scope.signal.aborted) return;
      sync();
      await glide(message, [{opacity:1, translate:'0 0'}, {opacity:0, translate:'0 -16px'}], 340, scope.signal);
      if (scope.signal.aborted) return;
    }
    seal.classList.remove('opening');
    current = scene;
    page = 0;
    root.classList.toggle('moving', !manual);
    root.dataset.scene = scene.id;
    panel.querySelector('h1')!.textContent = scene.title;
    panel.querySelector('#hint')!.textContent = scene.text;
    panel.scrollTop = 0;
    controls();
    if (scene.id === 'letter') readPage();
    if (animate) {
      const letter = scene.id === 'letter';
      await glide(message, [
        {opacity:0, translate:letter ? '0 60px' : '0 22px', scale:letter ? '.79' : '.985'},
        {opacity:1, translate:'0 0', scale:'1'},
      ], letter ? 820 : 640, scope.signal);
      if (scope.signal.aborted) return;
      lock(false);
      sync();
    }
    if (scene.id === 'letter') panel.focus({ preventScroll: true });
    if (scene.id === 'envelope') seal.focus({ preventScroll: true });
  }

  const story = createStory(scenes, render);
  function sync() {
    story.configure(document.hidden || held || busy, manual);
    controls();
  }
  async function turn(direction: number) {
    if (busy || page + direction < 0 || page + direction >= pages.length) return;
    lock(true);
    if (!manual) await glide(panel, turnFrames(direction, false), 300, scope.signal);
    if (scope.signal.aborted) return;
    page += direction;
    readPage();
    if (!manual) await glide(panel, turnFrames(direction, true), 440, scope.signal);
    lock(false);
    panel.focus({ preventScroll: true });
  }
  next.addEventListener('click', event => {
    if (busy || event.detail > 1) return;
    if (current.id === 'welcome' && manual) {
      manual = false;
      playback();
    }
    if (current.id === 'letter' && page < pages.length - 1) {
      void turn(1);
    } else story.advance();
  }, options);
  prev.addEventListener('click', () => {
    void turn(-1);
  }, options);
  seal.addEventListener('click', async () => {
    if (opening || current.id !== 'envelope') return;
    opening = true;
    seal.classList.add('opening');
    await Promise.allSettled(seal.getAnimations({ subtree: true }).map(a => a.finished));
    opening = false;
    if (!scope.signal.aborted) story.advance();
    if (!busy) seal.classList.remove('opening');
  }, options);
  // Keep the renderer and the scene timer on the same playback setting.
  function playback() {
    root.classList.toggle('moving', !manual);
    root.dispatchEvent(new CustomEvent('story-pause', { detail: manual || held }));
    sync();
  }
  pause.addEventListener('click', () => {
    held = !held;
    playback();
  }, options);
  effects.addEventListener('click', () => {
    if (current.id === 'welcome' && manual) return story.advance();
    manual = !manual;
    playback();
  }, options);
  document.addEventListener('visibilitychange', sync, options);
  motion.addEventListener('change', () => {
    manual = motion.matches;
    held = false;
    playback();
  }, options);
  sync();
  return () => { scope.abort(); story.dispose(); };
}
