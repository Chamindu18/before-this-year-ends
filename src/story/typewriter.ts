/** Measure the actual wrapped lines, preserving natural text reflow and intact emoji. */
export function prepareInk(panel: HTMLElement) {
  const hint = panel.querySelector<HTMLElement>('#hint')!;
  const words: HTMLElement[] = [];
  for (const paragraph of hint.querySelectorAll(".letter-paragraph")) {
    const copy = paragraph.firstChild;
    if (!copy) continue;
    const body = document.createDocumentFragment();
    for (const token of copy.textContent!.split(/(\s+)/u)) {
      if (!token.trim()) { body.append(token); continue; }
      const word = document.createElement('span');
      word.textContent = token;
      body.append(word);
      words.push(word);
    }
    copy.replaceWith(body);
  }
  const signature = hint.querySelector<HTMLElement>('.signature');
  if (signature) words.push(signature);
  let started = false;
  let complete = false;
  const flights: Animation[] = [];
  function finish() {
    if (complete) return false;
    complete = true;
    flights.forEach(a => a.cancel());
    hint.style.visibility = '';
    return true;
  }
  hint.style.visibility = 'hidden';
  function start() {
    if (complete || started) return;
    started = true;
    const tops = words.map(word=>word.offsetTop);
    let y = -100, line = -1;
    hint.style.visibility = '';
    words.forEach((word,i)=>{
      if (Math.abs(tops[i]!-y)>8) { y=tops[i]!; line++; }
      flights.push(word.animate([
        {opacity:0,textShadow:'0 0 12px #ffb642'},
        {opacity:.84,textShadow:'0 0 6px #ffc45b',offset:.5},
        {opacity:1,textShadow:'none'}
      ],{duration:710,delay:line*370,fill:'backwards'}));
    });
    const last = flights.at(-1);
    if (last) last.onfinish = finish;
    else finish();
  }
  return { start, finish };
}
