import '../styles/globe.css';

/** The art is a single glass plate. Only the small surface layers animate. */
export function installGlobe(root: HTMLElement, manual: boolean, signal: AbortSignal) {
  const cover = document.createElement('div');
  cover.className = 'invitation';
  cover.innerHTML = `
    <div class="globe-stage">
      <div class="globe-copy">
        <h1>A little world <em>for you, Babii</em></h1>
        <span class="invitation-mark" aria-hidden="true">✦</span>
      </div>
      <button type="button" id="enter-world" aria-label="Tap the globe to enter our world, 1 March 2026">
        <span class="crystal" aria-hidden="true"><span class="pool"></span><span class="comet"></span></span>
        <span class="invitation-prompt">Tap the globe to enter</span>
      </button>
    </div>`;
  root.append(cover);
  const entry = cover.querySelector('button')!;
  const crystal = cover.querySelector<HTMLElement>('.crystal')!;
  const stage = cover.querySelector<HTMLElement>('.globe-stage')!;
  let running = false;
  if (!manual) {
    for (let i=0; i<32; i++) {
      const mote = document.createElement("i");
      mote.className = "mote";
      mote.style.cssText = "left:"+ (i*43%100)+"%;top:"+(i*61%100)+"%;animation-delay:-"+i*.31+"s";
      cover.prepend(mote);
    }
    for (let i=0; i<38; i++) {
      const dot = document.createElement('i');
      dot.style.cssText = 'left:'+ (i*37%97)+'%;top:'+(i*73%94)+'%;animation-delay:-'+i*.37+'s';
      crystal.append(dot);
    }
    for (let i=0; i<6; i++) {
      const petal = document.createElement('b');
      petal.style.cssText = 'left:'+(i%2 ? 96-i*2 : 1+i*2)+'%;animation-delay:-'+((i*7.45+1)%12)+'s';
      stage.append(petal);
    }
  }
  root.addEventListener('chapter', () => {
    const welcome = root.dataset.scene === 'welcome';
    cover.hidden = !welcome;
    if (welcome) {
      running = false;
      entry.disabled = false;
      cover.classList.remove('entering');
    }
  }, {signal});
  signal.addEventListener('abort', () => cover.remove());
  return (advance: () => void) => {
    entry.addEventListener('click', async () => {
      if (running || signal.aborted) return;
      running = true;
      entry.disabled = true;
      if (!manual && stage.animate) {
        cover.classList.add('entering');
        const flight = stage.animate([
          {transform:'scale(1)'}, {transform:'scale(.975)', offset:.16},
          {transform:'scale(1.18)',offset:.5}, {transform:'scale(4.2)'}
        ], {duration:1850, easing:'cubic-bezier(.45,0,.6,1)',fill:'forwards'});
        const fade = cover.animate([{opacity:1},{opacity:0}],{duration:690,delay:1260,fill:'forwards'});
        await fade.finished.catch(() => {});
        if (document.hidden && !signal.aborted) {
          await new Promise<void>(done => document.addEventListener('visibilitychange', () => done(), {once:true,signal}));
        }
        cover.hidden = true;
        flight.cancel();
        fade.cancel();
      }
      if (!signal.aborted) advance();
    }, {signal});
  };
}
