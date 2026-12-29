import {
  AdditiveBlending, Float32BufferAttribute, InstancedBufferAttribute, InstancedBufferGeometry,
  Mesh, ShaderMaterial, Vector2,
} from 'three';

const capacity = 100;

/** Each instance is one narrow quad. All meteor motion uses the star field's clock. */
export function createStarShower(clock: { value: number }) {
  const viewport = new Vector2();
  const geometry = new InstancedBufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute([
    -1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0,
  ], 3));
  geometry.setIndex([0, 2, 1, 0, 3, 2]);
  const seeds = new Float32Array(capacity * 4);
  for (let i = 0; i < capacity; i++) {
    seeds.set([Math.random(), Math.random(), Math.random(), i % 11 === 0 ? 1 : 0], i * 4);
  }
  geometry.setAttribute('seed', new InstancedBufferAttribute(seeds, 4));
  const material = new ShaderMaterial({
    uniforms: { time: clock, viewport: { value: viewport } },
    transparent: true,
    blending: AdditiveBlending,
    depthWrite: false,
    depthTest: false,
    vertexShader: `
      uniform float time;
      uniform vec2 viewport;
      attribute vec4 seed;
      varying vec2 local;
      varying float trail, intensity, major;
      void main() {
        major = seed.w;
        float scale = clamp(min(viewport.x, viewport.y) / 420., 0.86, 1.6);
        float speed = (115. + seed.z * 155. + major * 225.) * scale;
        float slope = 0.52 + 0.22 * seed.y;
        vec2 dir = normalize(vec2(-slope, -1.));
        vec2 across = vec2(-dir.y, dir.x);
        trail = (11. + 38. * seed.z * seed.z + 84. * major) * scale;
        float span = viewport.y + trail + 36.;
        float cycle = seed.x + time * speed * abs(dir.y) / span;
        float fall = fract(cycle) * span - 16.;
        // Wrap horizontally outside the viewport so long tails never pop.
        float width = viewport.x + trail * slope + 48.;
        float x = mod((seed.y + floor(cycle)*0.618034)*width - slope*fall, width) - trail*slope - 24.;
        vec2 head = vec2(x, viewport.y - fall);
        local = vec2(mix(-10., trail, position.x*.5+.5), position.y * 10.);
        vec2 pixel = head - dir*local.x + across*local.y;
        vec2 ndc = 2.*pixel/viewport - 1.;
        gl_Position = vec4(ndc, 0., 1.);
        float mask = smoothstep(.12,.68,length((2.*head/viewport-1.)*vec2(.8,1.35)));
        intensity = (.33 + .48*seed.z + major*.45) * mix(.16,1.,mask);
      }`,
    fragmentShader: `
      varying vec2 local;
      varying float trail, intensity, major;
      void main() {
        float f = clamp(local.x/trail,0.,1.);
        float r = length(local);
        float head = exp(-r*r/(1.45+major*1.6));
        float halo = exp(-r*r/23.)*(.17+.23*major);
        float side = local.y/(.85+major*.55);
        float tail = smoothstep(-1.,2.,local.x)*pow(1.-f,1.9)
                   * (.72*exp(-side*side) + .12*exp(-side*side*.14));
        vec3 gold = mix(vec3(1.,.78,.51),vec3(1.,.49,.18),f);
        gl_FragColor = vec4(mix(gold,vec3(1.,.96,.87),head),
                            clamp(intensity*(head+halo+tail),0.,1.));
      }`,
  });
  const mesh = new Mesh(geometry, material);
  mesh.frustumCulled = false;
  mesh.renderOrder = 1;
  function resize(width: number, height: number, particles: number) {
    viewport.set(width, height);
    const count = Math.min(capacity, Math.max(28, width * height / 14500));
    geometry.instanceCount = Math.round(count * 0.6 * particles);
  }
  function dispose() {
    geometry.dispose();
    material.dispose();
  }
  return { mesh, resize, dispose };
}
