import {nodes} from './skyMap';
import { ending } from './ending';
import '../styles/album.css';

const memories = [
  ['One of our earliest photos', 'You in front, me in the background. Look at us now. 🤍'],
  ['Our little pink hearts', 'I love how close we are in this one. 💕'],
  ['Our hands', 'I love how your fingers fit between mine. 🫶'],
  ['Matching faces', 'Even with a screen between us, we match. 🥹'],
  ['A kiss on your cheek', 'One more, please. ❤️'],
  ['Under the open sky', 'I love that smile when you lean in close.'],
  ['Pretty in pink', 'You know pink is my favourite colour on you, right? 🌷'],
  ['A flower in your hair', 'Those eyes get me every time. 🤍'],
  ['At the café', 'I’m so proud of the woman you’re becoming. 🌹'],
  ['That little face', 'I could look at that face all day, Kuchu Puchu. 💗'],
  ['That little smile', 'You tilted your head just a little, and there it was. The smile I’d recognise anywhere.'],
  ['Just behind me', 'All those green hills, and the first thing I look for is you smiling over my shoulder.'],
  ['Wind in our hair', 'Your hand on my shoulder, your hair blowing across your face. I’d go back to this exact second.'],
  ['On the trail', 'I want more days like this with you, Babii. Backpacks on, nowhere else we need to be.'],
  ['Green and yellow', 'I love seeing that organising committee badge on you. I’m so proud I get to stand beside you.'],
  ['A moment for us', 'Somewhere in the middle of a busy day, we got this little moment that was just ours.'],
  ['Cheek to cheek', 'Look at you looking at me. How am I supposed to pick a favourite photo after this one? ♡'],
] as const;
const chapters: Record<string,number> = {
  meeting:1, us:6, firsts:2, hands:3, kiss:5, admiration:7, eyes:8, strength:9
};
/** A native modal keeps keyboard focus inside the selected memory and holds the story timer. */
export function album(root:HTMLElement, signal:AbortSignal, sync:()=>void) {
  const stage = document.createElement('div');
  stage.className = 'album';
  root.querySelector('#message')!.before(stage);
  const dialog = document.createElement('dialog');
  dialog.className = 'kept';
  dialog.setAttribute('aria-label','Our memory');
  const close = document.createElement('button');
  close.textContent = '×';
  close.setAttribute('aria-label','Close memory');
  close.onclick = () => dialog.close();
  dialog.onclick = e => { if (e.target === dialog) dialog.close(); };
  dialog.onclose = () => { if (!signal.aborted) sync(); };
  root.append(dialog);
  signal.addEventListener('abort',()=>{dialog.remove();stage.remove();});

  function photo(n:number) {
    const [name, caption] = memories[n-1]!;
    const button = document.createElement('button');
    button.className = 'print';
    button.setAttribute('aria-label','Open '+name);
    const img = new Image();
    img.alt = name;
    img.decoding = 'async';
    button.disabled = true;
    button.setAttribute('aria-busy','true');
    img.onload = () => {
      button.disabled = false;
      button.removeAttribute('aria-busy');
    };
    img.onerror = () => {
      if (!stage.contains(button)) return;
      button.remove();
      if (!stage.querySelector('.print')) {
        stage.replaceChildren();
        delete root.dataset.album;
        if (root.dataset.scene === 'universe') {
          root.querySelector('#hint')!.textContent = 'I keep every one of these moments close. 🤍';
        }
      }
    };
    img.src = import.meta.env.BASE_URL+'images/memories/'+n+'.webp';
    button.append(img);
    button.onclick = () => {
      if (dialog.open) return;
      const note = document.createElement('p');
      note.textContent = caption;
      dialog.replaceChildren(img.cloneNode(),note,close);
      dialog.showModal();
      sync();
    };
    return button;
  }

  let finish: (()=>void) | undefined;
  signal.addEventListener('abort',()=>finish?.());
  function show(id:string) {
    finish?.();
    finish = undefined;
    stage.replaceChildren();
    delete root.dataset.album;
    const n = chapters[id];
    if (id === 'forever') {
      finish = ending(root);
    } else if (n) {
      root.dataset.album = n>=7 ? 'garden' : 'film';
      const print = photo(n);
      const label = document.createElement('span');
      label.textContent = memories[n-1]![0];
      print.append(label);
      stage.append(print);
    } else if (id === 'universe') {
      root.dataset.album = 'stars';
      const path = document.createElementNS('http://www.w3.org/2000/svg','svg');
      path.setAttribute('viewBox','0 0 100 100');
      path.setAttribute('preserveAspectRatio','none');
      path.setAttribute('aria-hidden','true');
      const line = document.createElementNS(path.namespaceURI,'path');
      line.setAttribute('d','M50 22 C23 -9 0 13 9 47 Q14 67 50 97 Q86 67 91 47 C100 13 77 -9 50 22Z');
      line.setAttribute('pathLength','1');
      path.append(line);
      const guide = document.createElement('small');
      guide.className = 'memory-guide';
      guide.textContent = 'Tap a photo to open a memory';
      root.querySelector('#hint')!.append(guide);
      stage.append(path);
      nodes.forEach(([x,y],i)=>{
        const print = photo(i+1);
        print.style.left = x+'%';
        print.style.top = y+'%';
        print.style.animationDelay = (.08+i*.105)+'s';
        print.style.setProperty('--delay',(-i*.61)+'s');
        stage.append(print);
      });
    }
  }
  return {show,open:()=>dialog.open};
}
