import './continuation.css';
import type { createStory } from './StoryEngine';

export function continuation(root: HTMLElement, progress: ReturnType<typeof createStory>['progress'], signal: AbortSignal) {
  const cue = document.createElement('div');
  cue.className = 'continuation';
  cue.hidden = true;
  cue.innerHTML = '<span aria-hidden="true">✦</span><em role="status"></em><span aria-hidden="true"><i></i><i></i><i></i></span><b></b>';
  root.append(cue);
  const text = cue.querySelector('em')!;
  const line = cue.querySelector('b')!;
  let frame = 0;
  function draw() {
    const time = progress();
    if (!time || time.id !== root.dataset.scene) return;
    const label = time.id === 'heart' ? 'I have one more wish for us'
      : time.id === 'midnight' ? (root.classList.contains('counting') ? 'Stay with me, darling' : 'There’s still a little surprise waiting for you')
      : time.elapsed < 8800 ? 'Watch the stars, Babii' : 'Almost there, my love';
    if (text.textContent !== label) {
      text.textContent = label;
      text.animate?.([{opacity:0},{opacity:1}],{duration:360});
    }
    line.style.transform = 'scaleX('+time.fraction+')';
    frame = requestAnimationFrame(draw);
  }
  function change() {
    cancelAnimationFrame(frame);
    const id = root.dataset.scene ?? '';
    cue.hidden = !root.classList.contains('moving') || !['heart','midnight','portrait'].includes(id);
    if (!cue.hidden) draw();
  }
  root.addEventListener('chapter',change,{signal});
  signal.addEventListener('abort',()=>{cancelAnimationFrame(frame);cue.remove();});
}

/** Two copies share a jagged cut. The intact stamp stays visible before activation. */
export function prepareSeal(seal: HTMLButtonElement) {
  if (seal.querySelector('.shard')) return;
  const wax = seal.querySelector('.wax')!;
  for (const side of ['left','right']) {
    const piece = wax.cloneNode(true) as HTMLElement;
    piece.classList.add('shard',side);
    seal.append(piece);
  }
  for (let i=0;i<14;i++) {
    const spark = document.createElement('i');
    spark.className = 'wax-dust';
    const angle = i*2.4;
    spark.style.setProperty('--x',Math.cos(angle)*(38+i*3)+'px');
    spark.style.setProperty('--y',Math.sin(angle)*(34+i*3)+'px');
    seal.append(spark);
  }
}
