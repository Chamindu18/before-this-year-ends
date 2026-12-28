/** Preserve full copy for assistive technology while typing whole emoji clusters. */
export function prepareTyping(panel: HTMLElement, button: HTMLButtonElement) {
  const hint = panel.querySelector<HTMLElement>('#hint')!;
  const label = button.textContent;
  const original = Array.from(hint.childNodes);
  const copy = original[0]?.textContent ?? '';
  const accessible = document.createElement('span');
  accessible.className = 'reader-copy';
  accessible.textContent = hint.textContent;
  const ink = document.createElement('span');
  ink.className = 'ink';
  ink.setAttribute('aria-hidden', 'true');
  hint.replaceChildren(accessible, ink);
  button.textContent = 'Show full page';
  const parts = Array.from(new Intl.Segmenter('en').segment(copy), s => s.segment);
  let index = 0;
  let frame = 0;
  let due = 0;
  let done = false;

  function finish() {
    if (done) return false;
    done = true;
    cancelAnimationFrame(frame);
    hint.replaceChildren(...original);
    button.textContent = label;
    return true;
  }

  function tick(now: number) {
    if (done) return;
    if (now >= due) {
      if (index === parts.length) { finish(); return; }
      const glyph = parts[index++]!;
      ink.textContent += glyph;
      if (index % 6 === 1) panel.dispatchEvent(new Event("ink-stroke", { bubbles: true }));
      due = now + (/[.!?\n]/.test(glyph) ? 145 : glyph === ',' ? 75 : 21);
    }
    frame = requestAnimationFrame(tick);
  }

  return { start() { if (!done) frame = requestAnimationFrame(tick); }, finish };
}
