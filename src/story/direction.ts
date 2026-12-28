import { createSound } from './sound';
import '../styles/direction.css';

export function direction(root: HTMLElement, manual: boolean, signal: AbortSignal) {
  const sound = createSound(signal);
  const sparks = document.createElement('div');
  sparks.className = 'sparks';
  sparks.ariaHidden = 'true';
  root.append(sparks);
  function burst(x: number, y: number) {
    if (manual || !sparks.animate) return;
    for (let i = 0; i < 10; i++) {
      if (sparks.childElementCount >= 30) sparks.firstElementChild?.remove();
      const dot = document.createElement('i');
      dot.style.left = x + 'px';
      dot.style.top = y + 'px';
      sparks.append(dot);
      const theta = i * Math.PI / 5;
      const d = 32 + Math.random() * 53;
      const flight = dot.animate([
        { transform:'scale(.3)', opacity:0 },
        { opacity:1, offset:.16 },
        { transform:`translate(${d * Math.cos(theta)}px,${d * Math.sin(theta) - 18}px) scale(.1)`, opacity:0 },
      ], { duration:560 + Math.random() * 340, easing:'ease-out' });
      flight.onfinish = () => dot.remove();
    }
  }
  root.addEventListener('click', event => {
    const target = (event.target as Element).closest('button');
    if (!target || target.id === 'audio-toggle' || event.detail > 1) return;
    if (root.dataset.scene === 'welcome') sound.start();
    const box = target.getBoundingClientRect();
    burst(box.x + box.width / 2, box.y + box.height / 2);
    sound.cue(target.id === 'seal' ? 'seal' : root.dataset.scene === 'letter' ? 'paper' : 'tap');
  }, { capture:true, signal });
  root.addEventListener('water-hit', e => {
    const { clientX, clientY } = (e as CustomEvent<PointerEvent>).detail;
    burst(clientX, clientY);
    sound.cue('water');
  }, {signal});
  root.addEventListener('ink-stroke', () => sound.cue('ink'), {signal});
  signal.addEventListener('abort', () => sparks.remove());
  return (id: string) => {
    sound.direct(id);
    if (id === 'welcome') sparks.replaceChildren();
    root.dispatchEvent(new CustomEvent('chapter', { detail: id }));
  };
}
