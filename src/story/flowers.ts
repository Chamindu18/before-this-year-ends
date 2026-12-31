import { gsap } from 'gsap';
import { flowerCount, flowerPosition } from './flowerFlight';
import { noteDeck, type Bloom } from './flowerNotes';
import '../styles/flowers.css';

const names = {
  pink: 'Pink rose', red: 'Red rose', cherry: 'Cherry blossom',
  jasmine: 'White jasmine', gold: 'Golden rose',
};

function spark(parent: HTMLElement, className: string) {
  const dot = document.createElement('i');
  dot.className = className;
  dot.ariaHidden = 'true';
  parent.append(dot);
  return dot;
}

let flight: ((delta: number) => void) | undefined;
export function advanceFlowers(delta: number) { flight?.(delta); }

function reveal(dialog: HTMLElement, x: number, y: number, gold: boolean) {
  const line = gsap.timeline({defaults:{ease:'sine.inOut'}});
  const cx = innerWidth / 2, cy = innerHeight / 2;
  const radius = Math.min(cx * .82, cy * .6, 300);
  const veil = spark(dialog,'bloom-veil');
  const words = dialog.querySelectorAll('blockquote span');
  line.from(veil,{opacity:0,duration:1.05},0)
    .from(dialog.querySelector('.bloom-frame'),{opacity:0,scale:.89,y:12,duration:1.1},.58)
    .from(words,{opacity:0,y:8,duration:.62,stagger:{amount:.75},ease:'power2.out'},1.02)
    .from(dialog.querySelector('button'),{opacity:0,duration:.6},2);
  for (let i=0; i<(gold ? 34 : 22); i++) {
    const fleck = spark(dialog,i<8 ? 'loose-petal' : 'flower-dust');
    const a = i * 2.4;
    const state = {u:0};
    const move = gsap.quickSetter(fleck,'transform');
    line.to(state,{u:1,duration:1.5+Math.random()*.42,ease:'none',onUpdate:()=>{
      const u = state.u, mix = u*u*(3-2*u);
      const orbit = 45*Math.sin(Math.PI*u)+radius*mix;
      const px = x+(cx-x)*mix+Math.cos(a+u*4)*orbit;
      const py = y+(cy-y)*mix+Math.sin(a+u*4)*orbit*.6;
      move('translate3d('+px+'px,'+py+'px,0) rotate('+u*320+'deg)');
      fleck.style.opacity = String(Math.min(1,u*7,(1-u)*4));
    },onComplete:()=>{fleck.remove();}},.13+i*.008);
    fleck.style.opacity='0';
  }
  return line;
}

function constellation(parent: HTMLElement) {
  const heart = spark(parent, 'wish-heart');
  for (let i=0; i<52; i++) {
    const t = i*Math.PI/26;
    const star = spark(heart, '');
    star.style.left = 50 + 48*Math.sin(t)**3 + '%';
    star.style.top = 44 - 3*(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t)) + '%';
    star.style.animationDelay = .42+i*.021+'s';
  }
}

export function flowers(root: HTMLElement, reduced: boolean, signal: AbortSignal, sharedClock: boolean) {
  const layer = document.createElement('div');
  layer.className = 'secret-garden';
  const hint = document.createElement('div');
  hint.className = 'flower-note';
  root.append(layer, hint);
  const dialog = document.createElement('dialog');
  dialog.className = 'bloom-reveal';
  dialog.setAttribute('aria-labelledby','bloom-words');
  document.body.append(dialog);
  const deck = noteDeck();
  let discovered = false;
  let closing = false;
  let restore: (() => void) | undefined;
  let timeline: gsap.core.Timeline | undefined;
  let fallback = 0;
  let turns = 0;
  let current = '';
  const seed = Math.random()*6.28;
  const held = new Set<number>();
  const release = (event:PointerEvent) => held.delete(event.pointerId);
  window.addEventListener('pointerup',release,{signal});
  window.addEventListener('pointercancel',release,{signal});
  window.addEventListener('blur',()=>held.clear(),{signal});

  function reset() {
    timeline?.kill();
    timeline = undefined;
    closing = false;
    if (dialog.open) dialog.close();
    dialog.style.removeProperty("opacity");
    dialog.replaceChildren();
    dialog.className = 'bloom-reveal';
    layer.classList.remove('reading');
    root.removeAttribute('data-reading-flower');
  }
  function dismiss() {
    if (closing || !dialog.open) return;
    closing = true;
    timeline?.kill();
    const finish = () => {
      reset();
      restore?.();
      restore = undefined;
    };
    if (reduced) { finish(); return; }
    timeline = gsap.timeline({onComplete:finish});
    timeline.to(dialog.querySelector('.bloom-frame'),{scale:1.04,y:-10,opacity:0,duration:.45},0)
      .to(dialog,{opacity:0,duration:.6,ease:'sine.inOut'},.03);
    for (let i=0;i<18;i++) {
      const dot = spark(dialog,'flower-dust');
      const a=i*2.4;
      timeline.fromTo(dot,{x:innerWidth/2+Math.cos(a)*90,y:innerHeight/2+Math.sin(a)*42},
        {x:innerWidth/2+Math.cos(a)*158,y:innerHeight/2+Math.sin(a)*95-25,opacity:0,duration:.59},0);
    }
  }
  dialog.onclick = dismiss;
  dialog.oncancel = event => { event.preventDefault(); dismiss(); };
  function clear() {
    current = '';
    held.clear();
    flight = undefined;
    cancelAnimationFrame(fallback);
    restore = undefined;
    reset();
    layer.replaceChildren();
    hint.textContent = '';
  }
  signal.addEventListener('abort', () => { clear(); layer.remove(); hint.remove(); });

  function show(id: string) {
    if (!['title','meeting','us','firsts','hands','kiss','admiration','eyes','strength'].includes(id)) return;
    if (!discovered && id === 'title') hint.textContent = 'Tap a flower for a little secret. ♡';
    current = id;
    const draw: ((delta:number) => void)[] = [];
    const kinds: Bloom[] = [];
    const refreshers: (() => void)[] = [];
    const count = reduced ? 2 : flowerCount(innerWidth,innerHeight);
    for (let index=0; index<count; index++) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'secret-flower';
      const bloom = document.createElement('span');
      bloom.ariaHidden = 'true';
      button.append(bloom);
      layer.append(button);
      button.onpointerdown = event => held.add(event.pointerId);
      let lastLap = -1;
      draw.push(() => {
        const p = flowerPosition(index,count,turns,innerWidth,innerHeight,seed);
        if (p.lap !== lastLap) {
          if (lastLap >= 0) refresh();
          lastLap = p.lap;
        }
        const x = reduced ? innerWidth*(index ? .84 : .16) : p.x;
        const y = reduced ? innerHeight*(index ? .42 : .23) : p.y;
        button.style.transform = 'translate3d('+x+'px,'+y+'px,0)';
        if (!reduced) bloom.style.transform = 'perspective(250px) rotate('+p.angle+'deg) rotateY('+p.tilt+'deg)';
      });
      function refresh() {
        const others = kinds.filter((_,i) => i !== index);
        const kind = deck.choose(others.includes('gold') ? 'gold' : others.at(-1));
        kinds[index] = kind;
        button.dataset.kind = kind;
        button.setAttribute('aria-label', names[kind] + ' — reveal a little note');
        const style = button.style;
        style.setProperty('--size',58+Math.random()*22+'%');
        bloom.replaceChildren();
        if (kind === 'jasmine' || kind === 'cherry') {
          for (let i=0; i<5; i++) spark(bloom,'').style.rotate = i*72+'deg';
        }
      }
      refreshers.push(refresh);
      refresh();
      button.onclick = event => {
        if (dialog.open || !button.isConnected) return;
        const kind = kinds[index]!;
        const text = deck.take(kind);
        if (!text) { refresh(); return; }
        const box = button.getBoundingClientRect();
        discovered = true;
        hint.textContent = '';
        const gold = kind === 'gold';
        layer.classList.add('reading');
        root.setAttribute('data-reading-flower','');
        button.classList.add('picked');
        const frame = document.createElement('div');
        frame.className = 'bloom-frame';
        const quote = document.createElement('blockquote');
        quote.id = 'bloom-words';
        for (const word of ('“'+text+'”').split(' ')) {
          const piece = document.createElement('span');
          piece.textContent = word;
          quote.append(piece,' ');
        }
        const back = document.createElement('button');
        back.type = 'button';
        back.textContent = 'Tap anywhere to return';
        frame.append(quote, back);
        dialog.append(frame);
        dialog.classList.toggle('golden',gold);
        if (gold) constellation(dialog);
        for (let i=0; i<12; i++) {
          const star = spark(dialog, 'orbit-star');
          star.style.setProperty('--angle',i*30+'deg');
          star.style.animationDelay = "0s";
        }
        dialog.showModal();
        root.dispatchEvent(new CustomEvent('flower-open',{detail:gold}));
        if (!reduced) timeline = reveal(dialog,event.detail ? event.clientX : box.x+box.width/2,
          event.detail ? event.clientY : box.y+box.height/2,gold);
        restore = () => {
          kinds.forEach((k,i) => { if (k === kind) refreshers[i]!(); });
          button.classList.remove('picked');
        };
      };
    }
    flight = delta => {
      if (dialog.open || held.size || document.hidden) return;
      turns += reduced ? 0 : Math.min(.08,delta)/11;
      for (const paint of draw) paint(delta);
    };
    flight(0);
    if (!sharedClock && !reduced) {
      let last = performance.now();
      const tick = (now:number) => {
        advanceFlowers((now-last)/1000);
        last = now;
        fallback = requestAnimationFrame(tick);
      };
      fallback = requestAnimationFrame(tick);
    }
  }
  window.addEventListener('resize',()=>{
    if (!current || dialog.open) return;
    const id = current;
    clear();
    show(id);
  },{signal});
  return { show, clear };
}
