import '../styles/romance.css';

/** Keep effects outside the live region. Petals are drawn by the shared renderer. */
export function romance(root: HTMLElement, manual: boolean, signal: AbortSignal) {
  const garden = document.createElement('div');
  garden.className = 'garden';
  garden.ariaHidden = 'true';
  const art = document.createElement('div');
  art.className = 'memory';
  art.ariaHidden = 'true';
  root.querySelector('#message')!.before(garden, art);
  const next = root.querySelector<HTMLButtonElement>('#next')!;
  signal.addEventListener('abort', () => { garden.remove(); art.remove(); });
  return (id: string) => {
    garden.classList.toggle('fall', ['us','hands','kiss','admiration','eyes','strength','envelope','letter','forever'].includes(id));
    if (id === 'wish') next.setAttribute('aria-label','Touch the wishing star');
    else next.removeAttribute('aria-label');
    art.replaceChildren();
    if (id === 'admiration' && !manual) {
      for (let i=0;i<18;i++) {
        const dust = document.createElement('i');
        dust.style.setProperty('--dx', Math.cos(i*2.4)*86+'px');
        dust.style.setProperty('--dy', Math.sin(i*2.4)*68-24+'px');
        dust.style.animationDelay = (1.4+i*.09)+'s';
        art.append(dust);
      }
    }
    if (['meeting','us','firsts','hands','kiss'].includes(id)) {
      // Fixed SVG templates contain no story or user data.
      const heart = 'M100 86 L61 58 49 34 59 14 81 10 100 26 119 10 141 14 151 34 139 58 Z';
      const paths = id === 'us' ? [heart] : id === 'hands' ?
        ['M5 49 C60 -25 133 120 195 45','M5 45 C60 120 133 -25 195 49'] :
        id === 'firsts' ? ['M24 50 Q75 25 100 50','M176 50 Q125 25 100 50'] : [];
      art.innerHTML = `<svg viewBox="0 0 200 100"><defs><marker id="gem" markerWidth="6" markerHeight="6" refX="3" refY="3"><circle cx="3" cy="3" r="2.3" fill="#fff3d4"/></marker></defs>
        ${paths.map(d => `<path d="${d}" pathLength="1" marker-mid="url(#gem)" marker-start="url(#gem)" marker-end="url(#gem)"/>`).join('')}
        ${id === 'meeting' ? '<text x="100" y="73" text-anchor="middle" font-size="70" fill="#ffe6a1">✦</text>' : ''}
        ${['kiss','firsts'].includes(id) ? '<circle class="a" cx="100" cy="50" r="5"/><circle class="b" cx="100" cy="50" r="5"/>' : ''}</svg>`;
    }
    if (['kiss','studies','career','peace'].includes(id) && !manual) {
      for (let i=0;i<26;i++) {
        const dot = document.createElement('i');
        const angle = 2 * Math.PI * i / 26;
        const kiss = id === 'kiss';
        dot.style.setProperty('--dx', (kiss ? Math.cos(angle)*95 : Math.random()*420-210)+'px');
        dot.style.setProperty('--dy', (kiss ? Math.sin(angle)*72 : -innerHeight*.78)+'px');
        dot.style.animationDelay = (kiss ? 1.28 : Math.random()*2.5)+'s';
        art.append(dot);
      }
    }
  };
}
