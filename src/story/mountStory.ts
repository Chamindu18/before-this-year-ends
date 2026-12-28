import { romance } from './romance';
import { direction } from './direction';
import { prepareTyping } from './typewriter';
import { compose } from './typography';
import { glide, turnFrames } from './transitions';
import { createStory, type Scene } from './StoryEngine';
import { scenes } from './scenes';
import '../styles/story.css';
import "../styles/typography.css";
import { pages } from './pages';

export function mountStory(root: HTMLElement, manual: boolean) {
  const scope = new AbortController();
  const options = { signal: scope.signal };
  const direct = direction(root, manual, scope.signal);
  const decorate = romance(root, manual, scope.signal);
  const panel = root.querySelector('section')!;
  const next = root.querySelector<HTMLButtonElement>('#next')!;
  const seal = root.querySelector<HTMLButtonElement>('#seal')!;
  const prev = root.querySelector<HTMLButtonElement>('#prev')!;
  let typing: ReturnType<typeof prepareTyping> | undefined;
  let page = 0;
  const message = root.querySelector<HTMLElement>('#message')!;
  let opening = false;
  let busy = false;

  function lock(value: boolean) {
    busy = value;
    message.inert = value;
  }

  function readPage(forward = true) {
    typing?.finish();
    panel.dataset.folio = '31 DEC 2026     ·     ' + (page + 1) + ' / ' + pages.length;
    compose(panel, pages[page]![0], pages[page]![1], true);
    panel.scrollTop = 0;
    prev.hidden = page === 0;
    next.textContent = page === pages.length - 1 ? 'Make a wish' : 'Next page';
    typing = forward && !manual && typeof Intl.Segmenter === 'function'
      ? prepareTyping(panel, next) : undefined;
    panel.focus({ preventScroll: true });
  }
  let current: Scene;
  root.classList.add('story');
  root.querySelector<HTMLElement>('#actions')!.hidden = false;

  function controls() {
    seal.hidden = current.id !== 'envelope';
    next.hidden = !seal.hidden;
    prev.hidden = true;
    if (current.id === 'letter') {
      prev.hidden = page === 0;
      return;
    }
    next.textContent = current.mode === 'auto' ? 'Next' : current.label;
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
    direct(scene.id);
    decorate(scene.id);
    compose(panel, scene.title, scene.text);
    panel.scrollTop = 0;
    controls();
    if (scene.id === 'letter') readPage();
    if (animate) {
      const letter = scene.id === 'letter';
      await glide(message, [
        {opacity:0, translate:letter ? '0 60px' : '0 22px', scale:letter ? '.79' : '.985'},
        {opacity:1, translate:'0 0', scale:'1'},
      ], letter ? 820 : 1060, scope.signal);
      if (scope.signal.aborted) return;
      lock(false);
      sync();
    }
    if (scene.id === 'letter') typing?.start();
    if (scene.id === 'letter') panel.focus({ preventScroll: true });
    if (scene.id === 'envelope') seal.focus({ preventScroll: true });
  }

  const story = createStory(scenes, render);
  function sync() {
    story.configure(document.hidden ||  busy, manual);
    controls();
  }
  async function turn(direction: number) {
    if (busy || page + direction < 0 || page + direction >= pages.length) return;
    lock(true);
    if (!manual) await glide(panel, turnFrames(direction, false), 300, scope.signal);
    if (scope.signal.aborted) return;
    page += direction;
    readPage(direction > 0);
    if (!manual) await glide(panel, turnFrames(direction, true), 440, scope.signal);
    lock(false);
    typing?.start();
    panel.focus({ preventScroll: true });
  }
  next.addEventListener('click', event => {
    if (busy || event.detail > 1) return;
    if (current.id === 'letter' && typing?.finish()) return;
    if (current.id === 'letter' && page < pages.length - 1) {
      void turn(1);
    } else story.advance();
  }, options);
  prev.addEventListener('click', () => {
    typing?.finish();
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
  document.addEventListener('visibilitychange', sync, options);
  sync();
  return () => { typing?.finish(); scope.abort(); story.dispose(); };
}
