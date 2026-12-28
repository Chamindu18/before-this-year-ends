/** Animate only the foreground. Individual translate preserves the CSS centering transform. */
export async function glide(node: HTMLElement, frames: Keyframe[], duration: number, signal: AbortSignal) {
  if (signal.aborted || !node.animate) return;
  const animation = node.animate(frames, { duration, easing: 'cubic-bezier(.22,.65,.28,1)' });
  const stop = () => animation.cancel();
  signal.addEventListener('abort', stop, { once: true });
  try { await animation.finished; }
  catch (error) { if (!signal.aborted) throw error; }
  finally { signal.removeEventListener('abort', stop); }
}

export function turnFrames(direction: number, arriving: boolean): Keyframe[] {
  const face = { transform: 'perspective(1100px) rotateY(0deg)', opacity: 1, filter: 'brightness(1)' };
  const edge = {
    transform: `perspective(1100px) rotateY(${direction * (arriving ? 82 : -82)}deg)`,
    boxShadow: "0 14px 36px #18081299, inset 35px 0 50px #70432888", opacity: .24, filter: 'brightness(.77)',
  };
  return arriving ? [edge, face] : [face, edge];
}
