import { together } from './skyMap';

const message = [
  'I don’t know what every tomorrow holds for us. But I know who I want to share them with.',
  'I want more ordinary days with you. More little adventures, more pictures, more reasons to smile, and more moments that become memories.',
  'And when another December comes around, I hope I’m still here, making something special for you.',
  'I love you, Babii. ❤️',
];

function heart(stage: HTMLElement) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 600 420');
  svg.setAttribute('aria-hidden','true');
  svg.classList.add('heart-sky');
  for (const side of [-1,1]) {
    const path = document.createElementNS('http://www.w3.org/2000/svg','path');
    const shape = side < 0 ? 'M300 407 C -165 132 118 -100 300 91' : 'M300 407 C765 132 482 -100 300 91';
    path.setAttribute('d',shape);
    path.setAttribute('pathLength','1');
    svg.append(path);
    const star = document.createElementNS('http://www.w3.org/2000/svg','circle');
    star.setAttribute('r','4');
    star.style.offsetPath = 'path("'+shape+'")';
    star.style.setProperty('--start',side*290+'px');
    svg.append(star);
  }
  const jewel = document.createElementNS('http://www.w3.org/2000/svg','path');
  jewel.setAttribute('d','M300 72 Q302 90 316 91 Q302 93 300 110 Q298 93 284 91 Q298 90 300 72');
  jewel.classList.add('jewel');
  svg.append(jewel);
  stage.append(svg);
}

export function ending(root:HTMLElement) {
  const clock = document.createElement('div');
  clock.className = 'together';
  clock.setAttribute('role','timer');
  clock.setAttribute('aria-live','off');
  heart(clock);
  const days = document.createElement('strong');
  const time = document.createElement('span');
  clock.append('Since the day we became us',days,time);
  const tick = () => {
    const parts = together(Date.now()).split('  ·  ');
    days.textContent = parts[0]!;
    time.textContent = parts[1]!;
  };
  let timer: number | undefined;
  const secret = document.createElement('button');
  secret.className = 'last-heart';
  secret.type = 'button';
  secret.textContent = '♡  One last surprise for you';
  const replay = root.querySelector<HTMLButtonElement>('#next')!;
  replay.before(secret);
  const letter = document.createElement('dialog');
  letter.className = 'december';
  letter.setAttribute('aria-label','One last surprise for you');
  letter.append(clock);
  for (const line of message) {
    const p = document.createElement('p');
    p.textContent = line;
    letter.append(p);
  }
  const close = document.createElement('button');
  close.type = 'button';
  close.textContent = 'Back to our stars';
  close.onclick = () => letter.close();
  letter.append(close);
  root.append(letter);
  letter.onclose = () => {
    clearInterval(timer);
    secret.textContent = '♡  Read it again';
  };
  secret.onclick = () => {
    if (letter.open || replay.closest('[inert]')) return;
    tick();
    timer = window.setInterval(tick,1000);
    letter.showModal();
    letter.scrollTop = 0;
    root.dispatchEvent(new CustomEvent('flower-open',{detail:true}));
  };
  return () => { clearInterval(timer); letter.remove(); secret.remove(); };
}
