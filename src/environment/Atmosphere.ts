import { AdditiveBlending, BufferAttribute, BufferGeometry, Points, ShaderMaterial, Vector2 } from 'three';

/** A single transparent draw over the water, using the existing scene clock. */
export function createAtmosphere(root: HTMLElement, time: { value: number }, signal: AbortSignal) {
  const geometry = new BufferGeometry();
  const seeds = new Float32Array(64 * 3);
  for (let i = 0; i < seeds.length; i++) seeds[i] = Math.random();
  geometry.setAttribute('position', new BufferAttribute(seeds, 3));
  const offset = new Vector2();
  const target = new Vector2();
  const scale = { value: 1 };
  const material = new ShaderMaterial({
    transparent: true, depthWrite: false, depthTest: false, blending: AdditiveBlending,
    uniforms: { time, scale, offset: { value: offset } },
    vertexShader: `
      uniform float time, scale;
      uniform vec2 offset;
      varying float light;
      void main() {
        float depth = position.z;
        float age = fract(position.y + time * (.019 + .023 * depth));
        float phase = position.x * 71. + time * (.32 + depth * .29);
        float x = position.x + .021 * sin(phase) + .009 * sin(phase * 1.6);
        float y = age * .63;
        vec2 uv = vec2(x, y) + offset * (.007 + depth * .014);
        gl_Position = vec4(2. * uv - 1., 0., 1.);
        gl_PointSize = scale * (5. + 14. * depth * depth);
        float fade = smoothstep(0., .18, age) * (1. - smoothstep(.72, 1., age));
        float sides = smoothstep(.08, .33, abs(x - .5));
        light = fade * (.32 + .68 * sides) * (.67 + .24 * sin(phase * 2.));
      }`,
    fragmentShader: `
      varying float light;
      void main() {
        vec2 p = gl_PointCoord * 2. - 1.;
        float r2 = dot(p, p);
        float glow = exp(-6. * r2);
        float core = exp(-65. * r2);
        gl_FragColor = vec4(1., .57 + .28 * core, .16 + .36 * core,
          light * (.25 * glow + .95 * core));
      }`,
  });
  const mesh = new Points(geometry, material);
  mesh.frustumCulled = false;
  mesh.renderOrder = 4;

  root.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || !mesh.visible || root.classList.contains('still')) return;
    target.set(2 * event.clientX / innerWidth - 1, 1 - 2 * event.clientY / innerHeight);
  }, { signal });
  root.addEventListener('pointerleave', () => target.set(0, 0), { signal });

  // Only move atmospheric layers. The moon and its reflection share a fixed axis.
  function update(delta: number) {
    if (!mesh.visible || offset.equals(target)) return;
    offset.lerp(target, 1 - Math.exp(-3 * delta));
    if (offset.distanceToSquared(target) < .00001) offset.copy(target);
    root.style.setProperty('--pan-x', (offset.x * 10).toFixed(2) + 'px');
    root.style.setProperty('--pan-y', (-offset.y * 5).toFixed(2) + 'px');
  }

  function resize(width: number, height: number, ratio: number, active: boolean, particles: number) {
    mesh.visible = active;
    if (!active) target.set(0, 0);
    scale.value = ratio;
    const count = Math.min(64, Math.max(20, width * height / 22000));
    geometry.setDrawRange(0, Math.round(count * particles));
  }

  function dispose() {
    root.style.removeProperty('--pan-x');
    root.style.removeProperty('--pan-y');
    material.dispose();
    geometry.dispose();
  }
  return { mesh, update, resize, dispose };
}
