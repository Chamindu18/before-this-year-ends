/** All effects share a single context and one reusable noise buffer. */
export function createSound(signal: AbortSignal) {
  let ctx: AudioContext | undefined;
  let master: GainNode;
  let noise: AudioBuffer;
  let music: HTMLAudioElement | undefined;
  const tracks = ['audio/story.mp3', 'audio/love-story.mp3'] as const;
  const failed = new Set<number>();
  let track = 0;
  let muted = false;
  let active = false;
  let level = 0;
  let scene = '';
  const button = document.createElement('button');
  button.id = 'audio-toggle';
  button.hidden = true;
  document.querySelector('main')!.append(button);

  function gain(node: GainNode, value: number) {
    const t = ctx!.currentTime;
    node.gain.cancelScheduledValues(t);
    node.gain.setTargetAtTime(value, t, .2);
  }

  let attempt = 0;
  let retry = false;
  function sync() {
    const request = ++attempt;
    delete button.dataset.retry;
    const quiet = muted || document.hidden || !active;
    button.textContent = retry && !muted ? 'Resume music' : muted ? 'Sound off' : 'Sound on';
    button.setAttribute('aria-pressed', String(!muted));
    if (ctx) {
      gain(master, quiet ? 0 : .45);
      if (quiet) void ctx.suspend().catch(() => {});
      else void ctx.resume().catch(() => {});
    }
    if (music) {
      music.volume = level;
      if (quiet) music.pause();
      else if (music.paused && !music.error) {
        void music.play().then(() => {
          if (signal.aborted || request !== attempt) return;
          retry = false;
          button.textContent = 'Sound on';
        }).catch(error => {
          if (signal.aborted || request !== attempt || error.name !== 'NotAllowedError') return;
          retry = true;
          button.dataset.retry = "true";
          button.textContent = 'Resume music';
        });
      }
    }
  }

  /** Reuse the unlocked audio element. Stop retrying if both sources fail. */
  function selectTrack(index: number) {
    if (!music || signal.aborted || failed.size === tracks.length) return;
    track = failed.has(index) ? 1 - index : index;
    level = 0;
    music.src = import.meta.env.BASE_URL + tracks[track];
    sync();
  }

  function start() {
    active = true;
    button.hidden = false;
    if (!ctx && window.AudioContext) {
      try {
        ctx = new AudioContext();
        master = ctx.createGain();
        master.gain.value = 0;
        master.connect(ctx.destination);
        noise = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate);
        const data = noise.getChannelData(0);
        for (let i = 0; i < data.length; i++) data[i] = 2 * Math.random() - 1;
        const wind = ctx.createBufferSource();
        wind.buffer = noise;
        wind.loop = true;
        const filter = ctx.createBiquadFilter();
        filter.frequency.value = 580;
        const volume = ctx.createGain();
        volume.gain.value = .075;
        const swell = ctx.createOscillator();
        swell.frequency.value = .13;
        const depth = ctx.createGain();
        depth.gain.value = .035;
        swell.connect(depth).connect(volume.gain);
        wind.connect(filter).connect(volume).connect(master);
        swell.start();
        wind.start();
      } catch { void ctx?.close(); ctx = undefined; }
    }
    if (!music && import.meta.env.VITE_STORY_MUSIC !== '0') {
      music = new Audio();
      music.onended = () => { if (active) selectTrack(1 - track); };
      music.onerror = () => {
        failed.add(track);
        console.warn('Soundtrack unavailable', tracks[track]);
        selectTrack(1 - track);
      };
      selectTrack(0);
      return;
    }
    sync();
  }

  function cue(kind: 'page' | 'bloom' | 'gold' | 'seal' | 'water' | 'ink' | 'tap') {
    if (!ctx || muted || !active || document.hidden) return;
    const audio = ctx;
    if (kind === 'page' || kind === 'bloom' || kind === 'gold') {
      // A filtered breath follows the fold. Detuned partials ring as the new page settles.
      const now = audio.currentTime;
      const page = kind === 'page';
      if (page) {
        const air = audio.createBufferSource();
        air.buffer = noise;
        const filter = audio.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(460, now);
        filter.frequency.exponentialRampToValueAtTime(2100, now + .32);
        filter.frequency.exponentialRampToValueAtTime(580, now + .65);
        const soft = audio.createGain();
        soft.gain.setValueAtTime(.0001, now);
        soft.gain.linearRampToValueAtTime(.065, now + .24);
        soft.gain.exponentialRampToValueAtTime(.0001, now + .66);
        air.connect(filter).connect(soft).connect(master);
        air.start(now);
        air.stop(now + .67);
      }
      const base = page ? 830 : kind === 'gold' ? 690 : 990;
      const partials = kind === 'gold' ? [1, 1.503, 2.01, 3.02, 4.08] : [1, 2.009, 3.025];
      partials.forEach((ratio, i) => {
        const start = now + (page ? .21 : .045) + i * .092;
        const end = now + (kind === 'gold' ? 1.85 : 1.22);
        const ring = audio.createOscillator();
        ring.frequency.value = base * ratio;
        const volume = audio.createGain();
        volume.gain.setValueAtTime(.0001, start);
        volume.gain.linearRampToValueAtTime(.072 / (i + 1), start + .035);
        volume.gain.exponentialRampToValueAtTime(.0001, end);
        ring.connect(volume).connect(master);
        ring.start(start);
        ring.stop(end);
      });
      return;
    }
    const count = kind === 'water' ? 4 : 1;
    for (let i = 0; i < count; i++) {
      const t = audio.currentTime + i * .055;
      const duration = { water:.14, ink:.055, seal:.09, tap:.32 }[kind];
      const env = audio.createGain();
      env.gain.setValueAtTime(.0001, t);
      env.gain.exponentialRampToValueAtTime(kind === 'ink' ? .007 : .11, t + duration * .14);
      env.gain.exponentialRampToValueAtTime(.0001, t + duration);
      env.connect(master);
      if (kind === 'tap' || kind === 'water') {
        const tone = audio.createOscillator();
        const hz = kind === 'tap' ? 1110 : 380 + Math.random() * 430;
        tone.frequency.setValueAtTime(hz, t);
        if (kind === 'water') tone.frequency.exponentialRampToValueAtTime(hz * 1.6, t + .07);
        tone.connect(env);
        tone.start(t);
        tone.stop(t + duration);
      } else {
        const source = audio.createBufferSource();
        source.buffer = noise;
        const band = audio.createBiquadFilter();
        band.type = 'bandpass';
        band.frequency.setValueAtTime(kind === 'seal' ? 650 : 3400, t);
        band.frequency.exponentialRampToValueAtTime(kind === 'seal' ? 180 : 1200 + i * 500, t + duration);
        source.connect(band).connect(env);
        source.start(t, Math.random());
        source.stop(t + duration);
      }
    }
  }

  function direct(id: string) {
    scene = id;
    if (scene === 'welcome') {
      level = 0;
      active = false;
      sync();
      if (music) {
        failed.clear();
        if (track !== 0 || music.error) selectTrack(0);
        else music.currentTime = 0;
      }
      button.hidden = true;
    }
  }
  function fade() {
    if (!active || !music || muted || document.hidden) return;
    const goal = scene === 'letter' ? .11 : scene === 'forever' ? .12 : scene === 'midnight' ? .16 : .28;
    level += (goal - level) * .09;
    if (music && active) music.volume = level;
  }
  const timer = window.setInterval(fade, 100);
  button.addEventListener('click', () => { if (!retry) muted = !muted; retry = false; sync(); }, { signal });
  document.addEventListener('visibilitychange', sync, { signal });
  signal.addEventListener('abort', () => {
    clearInterval(timer);
    if (music) {
      music.onended = null;
      music.onerror = null;
      music.pause();
      music.removeAttribute('src');
      music.load();
    }
    void ctx?.close();
    button.remove();
  });
  document.querySelector('main')!.addEventListener('fire-cue', event => {
    if (!ctx || !active || muted || document.hidden) return;
    const kind = (event as CustomEvent<string>).detail;
    const t = ctx.currentTime;
    const boom = kind === 'boom', tick = kind === 'tick';
    const source = ctx.createBufferSource();
    source.buffer = noise;
    const filter = ctx.createBiquadFilter();
    filter.type = boom ? 'lowpass' : 'bandpass';
    filter.frequency.setValueAtTime(boom ? 1500 : tick ? 2200 : 470, t);
    filter.frequency.exponentialRampToValueAtTime(boom ? 90 : tick ? 800 : 2900, t + (boom ? .55 : .38));
    const env = ctx.createGain();
    const end = t + (boom ? 1.65 : tick ? .09 : .83);
    env.gain.setValueAtTime(.001,t);
    env.gain.exponentialRampToValueAtTime(boom ? .65 : .18,t + (boom || tick ? .008 : .25));
    env.gain.exponentialRampToValueAtTime(.0001,end);
    source.connect(filter).connect(env).connect(master);
    source.start(t); source.stop(end);
  }, {signal});
  return { start, cue, direct };
}
