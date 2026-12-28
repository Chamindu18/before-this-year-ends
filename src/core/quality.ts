/** Measure rendered frames in two-second windows. Ignore single loading stalls. */
export function createQuality() {
  let level = 0;
  let samples = 0;
  let total = 0;
  let slow = 0;
  let fast = 0;

  function reset() {
    total = samples = slow = fast = 0;
  }

  function sample(ms: number): boolean {
    if (ms <= 0) return false;
    total += Math.min(ms, 125);
    samples++;
    if (total < 2000) return false;
    const fps = 1000 * samples / total;
    samples = total = 0;
    slow = fps < 29 ? slow + 1 : 0;
    fast = fps > 47 ? fast + 1 : 0;
    if (slow >= 2 && level < 2) level++;
    else if (fast >= 6 && level > 0) level--;
    else return false;
    reset();
    return true;
  }

  return {
    reset, sample,
    get resolution() { return 1 - level * .16; },
    get particles() { return 1 - level * .2; },
  };
}
