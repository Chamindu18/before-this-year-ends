/** Each flower owns one time slot. The bounded sway cannot close the vertical gap. */
export function flowerCount(width: number, height: number) {
  return Math.max(1, Math.min(width <= 700 ? 3 : 4, Math.floor((height + 112) / 155)));
}

export function flowerPosition(index: number, count: number, turns: number,
  width: number, height: number, seed: number) {
  const phase = turns + (index + .63) / count;
  const lap = Math.floor(phase);
  const u = phase - lap;
  const angle = seed + 2.4 * index + 3.88 * lap;
  const center = (index + lap) % count === 0;
  const start = center ? .5 : .5 + .32 * Math.sin(angle);
  const end = .5 + .34 * Math.cos(angle + 1);
  const drift = .085 * Math.sin(7*u + angle) + .035 * Math.sin(12*u + angle);
  const x = Math.max(32,Math.min(width-32,width*(start+(end-start)*u+drift)));
  const y = -56 + u*(height+112) + 10*Math.sin(6*u+angle);
  return {x, y, lap, angle: 24*Math.sin(9*u+angle)+u*78, tilt: 30*Math.cos(10*u+angle)};
}
