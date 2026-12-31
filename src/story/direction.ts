import { createSound } from './sound';
import '../styles/direction.css';

export function direction(root: HTMLElement, manual: boolean, signal: AbortSignal) {
  const sound = createSound(signal);
  const sparks = document.createElement('div');
  sparks.className = 'sparks';
  sparks.ariaHidden = 'true';
  root.append(sparks);
  let lastTrail = 0;
  function burst(x: number, y: number, style = 'gold', count = 10) {
    if (manual || !sparks.animate) return;
    for (let i = 0; i < count; i++) {
      if (sparks.childElementCount >= 30) sparks.firstElementChild?.remove();
      const dot = document.createElement('i');
      const wave = i === 0 && style === 'wave';
      if (wave || style === 'flake') dot.className = style;
      dot.style.left = x + 'px';
      dot.style.top = y + 'px';
      sparks.append(dot);
      const theta = i * Math.PI / 5;
      const d = count === 1 ? 9 : 32 + Math.random() * 53;
      const flight = dot.animate(wave ? [
        {transform:'translate(-50%,-50%) scale(.1)',opacity:1},
        {transform:'translate(-50%,-50%) scale(4)',opacity:0},
      ] : [
        { transform:'scale(.3)', opacity:0 },
        { opacity:1, offset:.16 },
        { transform:`translate(${d * Math.cos(theta)}px,${d * Math.sin(theta) - 18}px) scale(.1)`, opacity:0 },
      ], { duration:560 + Math.random() * 340, easing:'ease-out' });
      flight.onfinish = () => dot.remove();
    }
  }
  root.addEventListener('pointermove', e => {
    if (manual || e.pointerType !== 'mouse' || e.timeStamp-lastTrail < 76) return;
    lastTrail = e.timeStamp;
    burst(e.clientX,e.clientY,'gold',1);
  }, {signal, passive:true});
  root.addEventListener('pointerdown', e => {
    if (manual || e.button !== 0 || (e.target as Element).closest('button')) return;
    const x = e.clientX, y = e.clientY;
    const corner = Math.min(x,innerWidth-x) < innerWidth*.2 && y > innerHeight*.78;
    burst(x,y,corner || root.dataset.scene === 'letter' ? 'flake' : 'wave',corner ? 6 : 10);
  }, {signal, passive:true});
  root.addEventListener('click', event => {
    const target = (event.target as Element).closest('button');
    if (!target || target.classList.contains('secret-flower')) return;
    if (root.dataset.scene === 'letter' && ['next','prev'].includes(target.id)) return;
    if (target.id === 'enter-world' && root.dataset.scene === 'welcome') sound.start();
    const box = target.getBoundingClientRect();
    burst(event.detail ? event.clientX : box.x+box.width/2,
      event.detail ? event.clientY : box.y+box.height/2, 'wave');
    if (target.id === 'audio-toggle' || event.detail > 1) return;
    sound.cue(target.id === 'seal' ? 'seal' : 'tap');
  }, { capture:true, signal });
  root.addEventListener('page-turn', () => sound.cue('page'), {signal});
  root.addEventListener('flower-open', event => {
    sound.cue((event as CustomEvent<boolean>).detail ? 'gold' : 'bloom');
  }, {signal});
  root.addEventListener('water-hit', () => {
    sound.cue('water');
  }, {signal});
  root.addEventListener('ink-stroke', () => sound.cue('ink'), {signal});
  signal.addEventListener('abort', () => sparks.remove());
  return (id: string) => {
    // Returning to the globe keeps the playlist running. Replay still resets it.
    if (id !== 'welcome' || !root.hasAttribute('data-returning')) sound.direct(id);
    if (id === 'welcome') sparks.replaceChildren();
    if (!manual && ['universe','letter','heart'].includes(root.dataset.prior ?? '')) {
      for (let i=0;i<5;i++) burst(innerWidth*(.2+i*.15),innerHeight*(.42+Math.random()*.15),'gold',6);
    }
    root.dataset.prior = id;
    root.dispatchEvent(new CustomEvent('chapter', { detail: id }));
  };
}
