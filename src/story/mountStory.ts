import { flowers } from './flowers';
import { continuation, prepareSeal } from './continuation';
import { lanterns } from './wishes';
import '../styles/ending.css';
import { album } from './album';
import { installGlobe } from '../opening/globe';
import { romance } from './romance';
import { direction } from './direction';
import { prepareInk } from './typewriter';
import { compose } from './typography';
import { glide, turnFrames } from './transitions';
import { createStory, type Scene } from './StoryEngine';
import { scenes } from './scenes';
import '../styles/story.css';
import '../styles/navigation.css';
import "../styles/typography.css";
import { pages } from './pages';

export function mountStory(root: HTMLElement, manual: boolean, sharedClock = false) {
  const scope = new AbortController();
  const options = { signal: scope.signal };
  const direct = direction(root, manual, scope.signal);
  const bindGlobe = installGlobe(root, manual, scope.signal);
  const decorate = romance(root, manual, scope.signal);
  const wishes = lanterns(root, manual, scope.signal);
  const pictures = album(root, scope.signal, sync);
  const blossoms = flowers(root, manual, scope.signal, sharedClock);
  const panel = root.querySelector('section')!;
  const next = root.querySelector<HTMLButtonElement>('#next')!;
  const seal = root.querySelector<HTMLButtonElement>('#seal')!;
  const prev = root.querySelector<HTMLButtonElement>('#prev')!;
  prev.textContent = 'Back';
  let ink: ReturnType<typeof prepareInk> | undefined;
  let page = 0;
  const scrollPositions = new Map<number, number>();
  const actions = root.querySelector<HTMLElement>('#actions')!;
  function positionBack() {
    const corner = ['envelope','heart','midnight','portrait','forever'].includes(current.id)
      || (current.id === 'lanterns' && !wishes.all());
    if (corner && prev.parentElement !== root) root.append(prev);
    if (!corner && prev.parentElement !== actions) actions.prepend(prev);
    prev.hidden = current.id === 'welcome' || current.id === 'title';
    actions.classList.toggle('paired', !corner && !prev.hidden);
    prev.setAttribute('aria-label', current.id === 'letter' && page > 0 ? 'Back to previous page' : 'Back to previous screen');
  }
  const message = root.querySelector<HTMLElement>('#message')!;
  let opening = false;
  let busy = false;

  function lock(value: boolean) {
    busy = value;
    message.inert = value;
    prev.disabled = value;
    for (const layer of root.querySelectorAll<HTMLElement>('.album,.wish-sky')) layer.inert = value;
  }

  function readPage(forward = true) {
    ink?.finish();
    panel.dataset.folio = '31 DEC 2026     ·     ' + (page + 1) + ' / ' + pages.length;
    compose(panel, pages[page]![0], pages[page]![1], true);
    panel.scrollTop = forward ? 0 : scrollPositions.get(page) ?? 0;
    positionBack();
    next.textContent = page === pages.length - 1 ? 'Make a wish' : 'Next page';
    ink = forward && !manual
      ? prepareInk(panel) : undefined;
    panel.focus({ preventScroll: true });
  }
  let current: Scene;
  root.classList.add('story');
  root.querySelector<HTMLElement>('#actions')!.hidden = false;

  function controls() {
    seal.hidden = current.id !== 'envelope';
    next.hidden = !seal.hidden || (current.id === 'lanterns' && !wishes.all()) ||
      (!manual && !root.hasAttribute('data-review') && ['midnight','portrait','heart'].includes(current.id));
    positionBack();
    if (current.id === 'letter') return;
    next.textContent = current.mode === 'auto' ? 'Next' : current.label;
  }

  async function render(scene: Scene, reversing: boolean) {
    if (current?.id === 'letter') scrollPositions.set(page, panel.scrollTop);
    if (scene.id === 'welcome') scrollPositions.clear();
    root.toggleAttribute('data-returning', reversing);
    const reviewing = reversing && scene.mode === 'auto';
    root.toggleAttribute('data-review', reviewing);
    blossoms.clear();
    const animate = !!current && !manual && scene.id !== 'welcome';
    if (animate) {
      lock(true);
      // createStory schedules the new deadline immediately after calling render.
      await Promise.resolve();
      if (scope.signal.aborted) return;
      sync();
      if (current.id === 'letter' || current.id === 'universe' || current.id === 'heart') {
        root.classList.add('dissolving');
        await glide(current.id === 'universe' ? root.querySelector<HTMLElement>('.album')! : message,
          [{opacity:1},{opacity:0,translate:reversing ? '0 8vh' : '0 -8vh',filter:'blur(7px)'}],1050,scope.signal);
        root.classList.remove('dissolving');
      } else await glide(message, [{opacity:1, translate:'0 0'}, {opacity:0, translate:reversing ? '0 16px' : '0 -16px'}], 340, scope.signal);
      if (scope.signal.aborted) return;
    }
    seal.classList.remove('opening');
    current = scene;
    page = reversing && scene.id === 'letter' ? pages.length - 1 : 0;
    root.classList.toggle('moving', !manual);
    root.dataset.scene = scene.id;
    direct(scene.id);
    decorate(scene.id);
    compose(panel, scene.title, scene.text);
    if (scene.id === 'forever') {
      const signature = document.createElement('span');
      signature.className = 'dedication';
      signature.textContent = 'Forever yours, Tutuu 🤍';
      panel.querySelector('#hint')!.append(signature);
    }
    pictures.show(scene.id);
    wishes.show(scene.id);
    panel.scrollTop = 0;
    controls();
    if (scene.id === 'letter') readPage(!reversing);
    if (animate) {
      const letter = scene.id === 'letter';
      await glide(message, [
        {opacity:0, translate:reversing ? '0 -22px' : letter ? '0 60px' : '0 22px', scale:letter ? '.79' : '.985'},
        {opacity:1, translate:'0 0', scale:'1'},
      ], letter ? 820 : 1060, scope.signal);
      if (scope.signal.aborted) return;
      lock(false);
      sync();
    }
    blossoms.show(scene.id);
    if (scene.id === 'letter') ink?.start();
    if (scene.id === 'letter') panel.focus({ preventScroll: true });
    if (scene.id === 'envelope') seal.focus({ preventScroll: true });
  }

  const story = createStory(scenes, render);
  root.addEventListener('wishes-complete', positionBack, options);
  prepareSeal(seal);
  continuation(root, story.progress, scope.signal);
  bindGlobe(() => { sync(); story.advance(); });
  function sync() {
    story.configure(document.hidden || busy || pictures.open(), manual || root.hasAttribute('data-review'));
    controls();
  }
  async function turn(direction: number) {
    if (busy || page + direction < 0 || page + direction >= pages.length) return;
    lock(true);
    root.dispatchEvent(new Event("page-turn"));
    if (!manual) await glide(panel, turnFrames(direction, false), 300, scope.signal);
    if (scope.signal.aborted) return;
    scrollPositions.set(page, panel.scrollTop);
    page += direction;
    readPage(direction > 0);
    if (!manual) await glide(panel, turnFrames(direction, true), 440, scope.signal);
    if (scope.signal.aborted) return;
    lock(false);
    ink?.start();
    panel.focus({ preventScroll: true });
  }
  panel.addEventListener('click', () => {
    if (!busy && current.id === 'letter') ink?.finish();
  },options);
  next.addEventListener('click', event => {
    if (busy || next.hidden || event.detail > 1) return;
    if (current.id === 'letter' && ink?.finish()) return;
    if (current.id === 'letter' && page < pages.length - 1) {
      void turn(1);
    } else story.advance();
  }, options);
  prev.addEventListener('click', event => {
    if (busy || opening || prev.hidden || event.detail > 1 || pictures.open()) return;
    if (current.id === 'letter') {
      ink?.finish();
      if (page > 0) { void turn(-1); return; }
    }
    story.back();
  }, options);
  seal.addEventListener('click', async () => {
    if (opening || busy || current.id !== 'envelope') return;
    opening = true;
    seal.classList.add('opening');
    await Promise.allSettled(seal.getAnimations({ subtree: true })
      .filter(a => a.effect?.getComputedTiming().endTime !== Infinity).map(a => a.finished));
    if (document.hidden && !scope.signal.aborted) {
      await new Promise<void>(resolve => document.addEventListener('visibilitychange', () => resolve(), {once:true,signal:scope.signal}));
    }
    opening = false;
    if (!scope.signal.aborted) story.advance();
    if (!busy) seal.classList.remove('opening');
  }, options);
  document.addEventListener('visibilitychange', sync, options);
  sync();
  return () => { ink?.finish(); scope.abort(); story.dispose(); };
}
