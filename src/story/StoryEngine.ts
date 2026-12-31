export type Scene = {
  id: string;
  title: string;
  text: string;
} & ({ mode: 'auto'; ms: number } | { mode: 'tap' | 'replay'; label: string });

/** One scene owns one deadline. The injected clock keeps playback independent of GPU speed. */
export function createStory(scenes: readonly Scene[], render: (scene: Scene, reversing: boolean) => void,
  now = () => performance.now()) {
  if (!scenes.length || scenes.at(-1)?.mode !== 'replay' ||
      scenes.some((s, i) => (s.mode === 'replay' && i !== scenes.length - 1) ||
        (s.mode === 'auto' && (!Number.isFinite(s.ms) || s.ms <= 0)))) {
    throw new Error('Story requires valid durations and a final replay scene.');
  }
  let index = 0;
  let remaining = 0;
  let started = 0;
  let blockedUntil = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let generation = 0;
  let suspended = false;
  let manual = false;
  let disposed = false;

  function cancel() {
    generation++;
    if (timer === undefined) return;
    clearTimeout(timer);
    timer = undefined;
    remaining = Math.max(0, remaining - (now() - started));
  }

  function schedule() {
    if (disposed || suspended || manual || scenes[index]!.mode !== 'auto') return;
    started = now();
    const token = generation;
    timer = setTimeout(() => {
      if (token === generation) enter(index + 1);
    }, remaining);
  }

  function enter(next: number, reversing = false) {
    cancel();
    index = next;
    const scene = scenes[index]!;
    remaining = scene.mode === 'auto' ? scene.ms : 0;
    // Replay switches to a distinct globe control that may be tapped immediately.
    blockedUntil = next === 0 ? 0 : now() + 450;
    render(scene, reversing);
    schedule();
  }

  function advance() {
    if (disposed || suspended || now() < blockedUntil) return;
    const scene = scenes[index]!;
    enter(scene.mode === 'replay' ? 0 : index + 1);
  }

  function back() {
    if (!index || disposed || suspended || now() < blockedUntil) return;
    enter(index - 1, true);
  }

  function configure(hold: boolean, step: boolean) {
    if (disposed || (hold === suspended && step === manual)) return;
    cancel();
    suspended = hold;
    manual = step;
    schedule();
  }

  enter(0);
  blockedUntil = 0;
  /** Read the same clock as the deadline, including any time spent on hold. */
  function progress() {
    const scene = scenes[index]!;
    if (scene.mode !== 'auto' || manual || disposed) return null;
    const elapsed = scene.ms - remaining + (timer === undefined ? 0 : now() - started);
    return {id:scene.id, elapsed, fraction:Math.min(1,elapsed/scene.ms)};
  }
  return { advance, back, configure, progress, dispose() { disposed = true; cancel(); } };
}
