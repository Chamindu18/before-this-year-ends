import { advanceFlowers } from './story/flowers';
import { fireworks } from "./environment/Fireworks";
import "./styles/midnight.css";
import { createPetals } from "./environment/Petals";
import { createQuality } from './core/quality';
import { createAtmosphere } from './environment/Atmosphere';
import { createOcean } from './environment/Ocean';
import { PerspectiveCamera, Scene, WebGLRenderer } from 'three';
import { pixelRatio } from './core/graphics';
import { createStars } from './effects/Stars';
import { createStarShower } from './effects/StarShower';
import { createPortrait, duration, stage } from './effects/Portrait';
import './styles/global.css';
import { mountStory } from './story/mountStory';

import './styles/finale.css';
import './styles/phone.css';
import './styles/constellation.css';

const params = new URLSearchParams(location.search);
const lab = import.meta.env.DEV && params.has('lab');
const reduced = params.get('motion') === 'off';
const stageRoot = document.querySelector('main')!;
const back = document.querySelector<HTMLButtonElement>('#back')!;
const canvas = document.querySelector<HTMLCanvasElement>('main > canvas')!;
const status = document.querySelector('[role=status]')!;
const button = document.querySelector<HTMLButtonElement>('#toggle')!;
const pick = document.querySelector<HTMLButtonElement>('#pick')!;
const file = document.querySelector<HTMLInputElement>('#file')!;
const replay = document.querySelector<HTMLButtonElement>('#replay')!;
const slider = document.querySelector<HTMLInputElement>('input[type=range]')!;
const mount = document.querySelector<HTMLElement>('#portrait')!;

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
  const ocean = createOcean(stageRoot, time!, refresh);
  scene.add(ocean.mesh);
  const show = fireworks(stageRoot);
  scene.add(show.mesh);
  const petals = createPetals(ocean.ripple);
  scene.add(petals.mesh);
  const atmosphere = createAtmosphere(stageRoot, time!, listeners.signal);
  scene.add(atmosphere.mesh);
  let paused = lab ? motion.matches : reduced;
  let lost = false;
  let intensity = 1;
  stageRoot.addEventListener('chapter', event => {
    const id = (event as CustomEvent<string>).detail;
    if (id === 'portrait' || id === 'forever') reveal();
    else if (portrait) {
      releasePortrait();
      shower.mesh.visible = true;
    }
    show.enter(!reduced && id === "midnight");
    if (!reduced) petals.enter(id);
    intensity = id === 'portrait' || id === 'forever' ? .10 : id === 'letter' ? .15 : id === 'envelope' ? .5 : id === 'midnight' ? .3 : 1;
    refresh();
  }, options);
  let frame = 0;
  let last = 0;
  let deadline = 0;
  const interval = 1000 / 60;
  const quality = createQuality();

  let portrait: ReturnType<typeof createPortrait> | undefined;
  let url = '';
  let elapsed = 0;
  let warning = '';

  function reveal() {
    if (!photo.complete || !photo.naturalWidth) return;
    const ending = stageRoot.dataset.scene === 'forever';
    if (!portrait) {
      mount.replaceChildren(photo);
      photo.style.opacity = '0';
      try {
        portrait = createPortrait(photo, innerWidth < 768 ? 30000 : 80000);
        scene.add(portrait.mesh);
        shower.mesh.visible = true;
        elapsed = reduced || ending ? duration : 0;
      } catch (error) {
        console.warn('Using static stars', error);
        staticStars();
      }
    }
    if (ending) elapsed = Math.max(elapsed, duration);
  }
  stageRoot.addEventListener('photo-ready', () => { reveal(); refresh(); }, options);

  function update() {
    portrait?.seek(elapsed);
    const message = lost ? 'Waiting for graphics to recover…' : warning ||
      (portrait ? stage(elapsed) : 'Golden Midnight') + (paused ? ' · Paused' : '');
    if (status.textContent !== message) status.textContent = message;
    if (portrait && lab) slider.value = String(elapsed);
    renderer.render(scene, camera);
  }

  function tick(now: number) {
    // Preserve elapsed time on high-refresh displays while limiting GPU work.
    if (now + 0.5 < deadline) {
      frame = requestAnimationFrame(tick);
      return;
    }
    deadline = (now - deadline >= interval ? now : deadline) + interval;
    const ms = last ? now - last : 0;
    const delta = Math.min(0.25, ms / 1000);
    last = now;
    time!.value += delta;
    atmosphere.update(delta);
    show.update(ms / 1000);
    advanceFlowers(delta);
    petals.update(stageRoot.hasAttribute('data-reading-flower') ? delta * .22 : delta, time!.value);
    if (portrait) elapsed = lab ? Math.min(duration, elapsed + ms / 1000) : elapsed + ms / 1000;
    if (quality.sample(ms)) {
      refresh();
      return;
    }
    update();
    frame = requestAnimationFrame(tick);
  }

  /** Only the current image retains its object URL. No upload or persistent storage. */
  async function loadPhoto() {
    const input = file.files?.[0];
    file.value = '';
    if (!input || pick.disabled) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(input.type) ||
        input.size > 15 * 1024 * 1024) {
      warning = 'Choose a JPG, PNG or WebP up to 15 MB.';
      refresh();
      return;
    }
    pick.disabled = back.disabled = true;
    const next = URL.createObjectURL(input);
    const image = new Image();
    image.alt = 'Selected photograph';
    image.src = next;
    try {
      await image.decode();
      if (listeners.signal.aborted) return;
      const aspect = image.naturalWidth / image.naturalHeight;
      if (aspect < 0.1 || aspect > 10) throw new Error('Unsupported aspect ratio');
      const candidate = createPortrait(image, Math.min(innerWidth, innerHeight) < 768 ? 30000 : 80000);
      releasePortrait();
      url = next;
      portrait = candidate;
      mount.replaceChildren(image);
      scene.add(candidate.mesh);
      setPortraitView(true);
      warning = '';
      elapsed = motion.matches ? duration : 0;
      paused = motion.matches;
    } catch {
      warning = 'Could not read this photo. Try a different image.';
    } finally {
      if (url !== next) URL.revokeObjectURL(next);
      pick.disabled = back.disabled = false;
    }
    refresh();
  }

  // A single owner for scheduling prevents duplicate loops after tab switches.
  function refresh() {
    stageRoot.classList.toggle('still', paused || lost || document.hidden);
    cancelAnimationFrame(frame);
    last = deadline = 0;
    quality.reset();
    document.querySelector('nav')!.hidden = lost;
    button.textContent = paused ? 'Play' : 'Pause';
    if (lost) status.textContent = 'Waiting for graphics to recover…';
    if (lost || document.hidden) return;
    const width = Math.max(1, canvas.clientWidth);
    const height = Math.max(1, canvas.clientHeight);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    const ratio = pixelRatio(width, height) * quality.resolution;
    density!.value = ratio;
    shower.resize(width, height, quality.particles * intensity);
    ocean.resize(width, height, !portrait);
    atmosphere.resize(width, height, ratio, !portrait, quality.particles);
    petals.resize(width, height, quality.particles);
    show.resize(width,height,ratio,quality.particles);
    if (canvas.width !== Math.floor(width * ratio) || canvas.height !== Math.floor(height * ratio)) {
      renderer.setDrawingBufferSize(width, height, ratio);
    }
    const count = Math.min(3200, Math.max(650, width * height / 460));
    stars.geometry.setDrawRange(0, Math.round(count * quality.particles));
    portrait?.resize(width, height, ratio);
    update();
    if (!paused) frame = requestAnimationFrame(tick);
  }

  function setPortraitView(active: boolean) {
    stageRoot.classList.toggle('show-portrait', active);
    shower.mesh.visible = !active;
    document.querySelector('section')!.hidden = active;
    back.hidden = slider.hidden = replay.hidden = !active;
  }

  function releasePortrait() {
    if (!portrait) return;
    scene.remove(portrait.mesh);
    portrait.dispose();
    portrait = undefined;
    mount.replaceChildren();
    URL.revokeObjectURL(url);
    url = '';
  }

  back.addEventListener('click', () => {
    releasePortrait();
    setPortraitView(false);
    warning = '';
    pick.focus();
    refresh();
  }, options);
  stageRoot.addEventListener('pointerdown', event => {
    if (stageRoot.dataset.scene === "welcome" || paused || lost || !event.isPrimary || event.button !== 0 || (event.target as Element).closest('footer, button, section')) return;
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) * canvas.clientWidth / rect.width;
    const y = (event.clientY - rect.top) * canvas.clientHeight / rect.height;
    if (portrait) {
      portrait.scatter(event.clientX/innerWidth,event.clientY/innerHeight);
      return;
    }
    show.touch(x/canvas.clientWidth,y/canvas.clientHeight);
    if (ocean.mesh.visible && y > ocean.mesh.material.uniforms.view!.value.z) {
      ocean.ripple(x, y);
      stageRoot.dispatchEvent(new CustomEvent('water-hit', { detail: event }));
    }
  }, options);
  pick.addEventListener('click', () => file.click(), options);
  file.addEventListener('change', loadPhoto, options);
  slider.addEventListener('input', () => {
    elapsed = slider.valueAsNumber;
    paused = true;
    refresh();
  }, options);
  replay.addEventListener('click', () => {
    elapsed = 0;
    paused = false;
    refresh();
  }, options);
  button.addEventListener('click', () => { paused = !paused; refresh(); }, options);
  motion.addEventListener('change', () => {
    if (!stageRoot.classList.contains('story')) { paused = motion.matches; refresh(); }
  }, options);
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
    releasePortrait();
    shower.dispose();
    ocean.dispose();
    atmosphere.dispose();
    petals.dispose();
    show.dispose();
    stars.geometry.dispose();
    stars.material.dispose();
    renderer.dispose();
  }
  window.addEventListener('pagehide', event => { if (!event.persisted) dispose(); }, options);
  import.meta.hot?.dispose(dispose);
}

// Preload once. Only mount the photo during the two closing chapters.
const photo = new Image();
photo.alt = 'The two of us, cheek to cheek';
// On devices without WebGL, sample the same local photo into a dotted gold silhouette.
function staticStars() {
  const surface = document.createElement('canvas');
  surface.width = 960;
  surface.height = Math.round(960*photo.naturalHeight/photo.naturalWidth);
  const ink = surface.getContext('2d');
  if (!ink) return;
  ink.drawImage(photo,0,0,surface.width,surface.height);
  const pixels = ink.getImageData(0,0,surface.width,surface.height).data;
  ink.clearRect(0,0,surface.width,surface.height);
  for (let y=2;y<surface.height;y+=5) {
    for(let x=2;x<surface.width;x+=5) {
      const i = (y*surface.width+x)*4;
      const light = (pixels[i]!+2*pixels[i+1]!+pixels[i+2]!)/1020;
      ink.fillStyle = light>.73 ? '#ffecc0' : '#f7ad50';
      ink.globalAlpha = light;
      ink.beginPath();
      ink.arc(x+Math.random(),y+Math.random(),.6+light*2,0,Math.PI*2);
      ink.fill();
    }
  }
  const fallback = new Image();
  fallback.alt = 'Our portrait in golden stars';
  fallback.src = surface.toDataURL();
  fallback.style.opacity = '1';
  mount.replaceChildren(fallback);
}
if (!lab) {
  function placePhoto() {
    const id = stageRoot.dataset.scene;
    const active = id === 'portrait' || id === 'forever';
    const ready = active && photo.complete && photo.naturalWidth > 0;
    stageRoot.classList.toggle('keepsake', ready);
    if (!ready) mount.replaceChildren();
    else if (!context) {
      staticStars();
    }
  }
  stageRoot.addEventListener('chapter', placePhoto);
  photo.onload = () => {
    placePhoto();
    if (stageRoot.classList.contains('keepsake')) stageRoot.dispatchEvent(new Event('photo-ready'));
  };
  photo.decoding = 'async';
  photo.fetchPriority = 'low';
  // Keep the finale in star form even if the dedicated portrait is unavailable.
  photo.onerror = () => {
    photo.onerror = null;
    photo.src = import.meta.env.BASE_URL + 'images/memories/5.webp';
  };
  photo.src = import.meta.env.BASE_URL + 'images/memories/us.webp';
  import.meta.hot?.dispose(() => {
    stageRoot.removeEventListener('chapter', placePhoto);
    photo.onload = photo.onerror = null;
  });
}

const context = canvas.getContext('webgl2', { alpha: true, antialias: false });
if (context) start(context);
else {
  status.textContent = 'Static sky · WebGL 2 unavailable';
  document.querySelector('nav')!.hidden = true;
}

// Keep the local image test harness out of the normal experience.
if (lab) document.querySelector('footer')!.hidden = false;
else {
  document.querySelector('footer')!.hidden = true;
  const unmount = mountStory(stageRoot, reduced, !!context);
  window.addEventListener('pagehide', event => { if (!event.persisted) unmount(); });
  import.meta.hot?.dispose(unmount);
}
