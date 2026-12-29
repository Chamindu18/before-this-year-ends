import {
  CanvasTexture, DataTexture, LinearFilter, LinearMipmapLinearFilter, Mesh,
  PlaneGeometry, RepeatWrapping, ShaderMaterial, Vector2, Vector3, Vector4,
} from 'three';
import vertexShader from '../shaders/water.vert.glsl?raw';
import fragmentShader from '../shaders/water.frag.glsl?raw';

/** Two independent channels of tileable randomness, filtered in hardware. */
function waveTexture() {
  const pixels = new Uint8Array(256 * 256 * 4);
  let state = 731;
  for (let i = 0; i < pixels.length; i++) {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    pixels[i] = state >>> 24;
  }
  const map = new DataTexture(pixels, 256, 256);
  map.wrapS = map.wrapT = RepeatWrapping;
  map.magFilter = LinearFilter;
  map.minFilter = LinearMipmapLinearFilter;
  map.generateMipmaps = true;
  map.needsUpdate = true;
  return map;
}

/** One screen-space draw over the bay. Layout reads happen only on resize. */
export function createOcean(root: HTMLElement, clock: { value: number }, ready: () => void) {
  const shore = root.querySelector<HTMLElement>('.shore')!;
  const ridge = root.querySelector<HTMLElement>('.ridge')!;
  const moon = root.querySelector<HTMLElement>('.moon')!;
  const view = new Vector4();
  const coast = new Vector2();
  const drops = [new Vector3(0, 0, -10), new Vector3(0, 0, -10)];
  let next = 0;
  let loaded = false;
  let disposed = false;
  const noise = waveTexture();
  const strip = document.createElement('canvas');
  strip.width = 1024;
  strip.height = 128;
  const lights = new CanvasTexture(strip);
  const material = new ShaderMaterial({
    transparent: true, depthWrite: false, depthTest: false,
    vertexShader, fragmentShader,
    uniforms: {
      time: clock, view: { value: view }, coast: { value: coast },
      drops: { value: drops }, waves: { value: noise }, lights: { value: lights },
    },
  });
  const mesh = new Mesh(new PlaneGeometry(2, 2), material);
  mesh.frustumCulled = false;
  mesh.renderOrder = 3;
  mesh.visible = false;

  // Only the lowest 30% of the skyline contains waterfront lights.
  const source = new Image();
  source.src = import.meta.env.BASE_URL + 'assets/environment/skyline.webp';
  void source.decode().then(() => {
    if (disposed) return;
    const ctx = strip.getContext('2d');
    if (!ctx) return;
    const h = source.naturalHeight;
    ctx.drawImage(source, 0, h * .7, source.naturalWidth, h * .3, 0, 0, strip.width, strip.height);
    lights.needsUpdate = true;
    loaded = true;
    ready();
  }).catch(error => console.warn('Using static water', error));

  function resize(width: number, height: number, active: boolean) {
    mesh.visible = active && loaded;
    root.classList.toggle('ocean-ready', mesh.visible);
    if (!mesh.visible) return;
    const line = shore.getBoundingClientRect();
    const city = ridge.getBoundingClientRect();
    const disc = moon.getBoundingClientRect();
    const frame = root.querySelector('.atmosphere')!.getBoundingClientRect();
    view.set(width, height, (line.top - frame.top) * height / frame.height,
      (disc.left + .5 * disc.width - frame.left) / frame.width);
    coast.set((city.left - frame.left) / frame.width, frame.width / city.width);
  }

  /** Normalized coordinates also allow future rose interactions to displace the water. */
  function ripple(x: number, y: number) {
    if (!mesh.visible || y <= view.z || y > view.y) return;
    drops[next]!.set(x / view.x, (y - view.z) / (view.y - view.z), clock.value);
    next = (next + 1) % drops.length;
  }
  function dispose() {
    disposed = true;
    root.classList.remove('ocean-ready');
    mesh.geometry.dispose();
    material.dispose();
    lights.dispose();
    noise.dispose();
  }
  return { mesh, resize, ripple, dispose };
}
