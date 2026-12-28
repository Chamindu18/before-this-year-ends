import { PerspectiveCamera, Scene, WebGLRenderer } from 'three';
import { pixelRatio } from './core/graphics';
import { createStars } from './effects/Stars';
import { createStarShower } from './effects/StarShower';
import './styles/global.css';

const canvas = document.querySelector('canvas')!;
const status = document.querySelector('[role=status]')!;
const button = document.querySelector('button')!;

function start(context: WebGL2RenderingContext) {
  const renderer = new WebGLRenderer({ canvas, context, alpha: true });
  const camera = new PerspectiveCamera(55, 1, 0.1, 10);
  const scene = new Scene();
  const stars = createStars();
  scene.add(stars);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const listeners = new AbortController();
  const options = { signal: listeners.signal };
  const { time, density } = stars.material.uniforms;
  const shower = createStarShower(time!);
  scene.add(shower.mesh);
  let paused = motion.matches;
  let lost = false;
  let frame = 0;
  let last = 0;

  function tick(now: number) {
    if (last) time!.value += Math.min(0.05, (now - last) / 1000);
    last = now;
    renderer.render(scene, camera);
    frame = requestAnimationFrame(tick);
  }

  // A single owner for scheduling prevents duplicate loops after tab switches.
  function refresh() {
    cancelAnimationFrame(frame);
    last = 0;
    button.hidden = lost;
    button.textContent = paused ? 'Play stars' : 'Pause stars';
    status.textContent = lost ? 'Waiting for graphics to recover…'
      : paused ? 'Stars paused' : 'Star shower active';
    if (lost || document.hidden) return;
    const width = Math.max(1, canvas.clientWidth);
    const height = Math.max(1, canvas.clientHeight);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    const ratio = pixelRatio(width, height);
    density!.value = ratio;
    shower.resize(width, height);
    renderer.setDrawingBufferSize(width, height, ratio);
    stars.geometry.setDrawRange(0, Math.min(3200, Math.max(650, Math.round(width * height / 460))));
    renderer.render(scene, camera);
    if (!paused) frame = requestAnimationFrame(tick);
  }

  button.addEventListener('click', () => { paused = !paused; refresh(); }, options);
  motion.addEventListener('change', () => { paused = motion.matches; refresh(); }, options);
  window.addEventListener('resize', refresh, options);
  document.addEventListener('visibilitychange', refresh, options);
  canvas.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    lost = true;
    refresh();
  }, options);
  canvas.addEventListener('webglcontextrestored', () => { lost = false; refresh(); }, options);
  refresh();

  function dispose() {
    listeners.abort();
    cancelAnimationFrame(frame);
    shower.dispose();
    stars.geometry.dispose();
    stars.material.dispose();
    renderer.dispose();
  }
  window.addEventListener('pagehide', event => { if (!event.persisted) dispose(); }, options);
  import.meta.hot?.dispose(dispose);
}

const context = canvas.getContext('webgl2', { alpha: true, antialias: false });
if (context) start(context);
else status.textContent = 'Static sky · WebGL 2 unavailable';
