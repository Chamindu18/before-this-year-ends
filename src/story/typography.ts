/** Keep real whitespace for screen readers and use text nodes for personal copy. */
export function compose(panel: HTMLElement, title: string, body: string, letter = false) {
  const heading = panel.querySelector('h1')!;
  const hint = panel.querySelector('#hint')!;
  heading.replaceChildren();
  hint.replaceChildren();
  if (letter) {
    heading.textContent = title;
    const [copy, signature] = body.split('Always yours,');
    for (const paragraph of copy!.trim().split('\n\n')) {
      const line = document.createElement('span');
      line.className = 'letter-paragraph';
      line.textContent = paragraph;
      hint.append(line);
    }
    if (signature) {
      const sign = document.createElement('span');
      sign.className = 'signature';
      sign.textContent = 'Always yours,\n' + signature.trim();
      hint.append(sign);
    }
    return;
  }
  for (const [node, text] of [[heading,title], [hint,body]] as const) {
    const tokens = text.replace('My Love', 'My\u00a0Love').split(' ');
    tokens.forEach((word, i) => {
      const span = document.createElement('span');
      span.textContent = word;
      span.className = 'word';
      if (/^(My\u00a0Love|Babii|darling)/i.test(word)) span.classList.add('rose');
      span.style.setProperty('--delay', (node === heading ? i * 60 : 200 + i * 19) + 'ms');
      if (i) node.append(' ');
      node.append(span);
    });
  }
}
