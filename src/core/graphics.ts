/** Bound the drawing buffer independently of screen density and orientation. */
export function pixelRatio(width: number, height: number): number {
  const compact = Math.min(width, height) < 768;
  const budget = compact ? 1_000_000 : 2_400_000;
  return Math.min(window.devicePixelRatio || 1, compact ? 1.5 : 2,
    Math.sqrt(budget / (width * height)));
}
