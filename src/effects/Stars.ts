import { BufferGeometry, Float32BufferAttribute, Points, ShaderMaterial } from 'three';

/** Generate positions once. The vertex shader animates all stars in one draw call. */
export function createStars() {
  const positions: number[] = [];
  const seeds: number[] = [];
  for (let i = 0; i < 3200; i++) {
    positions.push(Math.random() * 2 - 1, Math.random() * 2 - 1, Math.random());
    seeds.push(Math.random(), Math.random(), Math.random());
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  geometry.setAttribute('seed', new Float32BufferAttribute(seeds, 3));
  const material = new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { time: { value: 0 }, density: { value: 1 } },
    vertexShader: `
      attribute vec3 seed;
      uniform float time, density;
      varying vec4 tint;
      void main() {
        float depth = 2.0 + position.z * 5.0;
        vec2 xy = position.xy;
        xy.y += time * (0.001 + 0.004 * seed.z);
        xy.y = mod(xy.y + 1.0, 2.0) - 1.0;
        xy.x += 0.006 * sin(time * 0.3 + seed.x * 6.28);
        // Distribute stars across the full camera frustum on every aspect ratio.
        vec2 halfView = depth / vec2(projectionMatrix[0][0], projectionMatrix[1][1]);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(xy * halfView, -depth, 1.0);
        float bright = pow(seed.y, 6.0);
        float pulse = 0.72 + 0.28 * sin(time * (0.7 + seed.z) + seed.x * 6.28);
        float mask = 0.18 + 0.82 * smoothstep(0.13, 0.6, length(xy));
        tint = vec4(mix(vec3(0.85,0.91,1.0), vec3(1.0,0.68,0.28),seed.x),
                    pulse * mask * (0.45 + 0.55 * seed.y));
        gl_PointSize = max(1.5, (2.2 + 7.0 * bright) * density);
      }`,
    fragmentShader: `
      varying vec4 tint;
      void main() {
        float r = length(gl_PointCoord - 0.5);
        float alpha = exp(-55.0*r*r) + 0.19*exp(-12.0*r*r);
        gl_FragColor = vec4(tint.rgb, tint.a * alpha);
        #include <colorspace_fragment>
      }`,
  });
  const stars = new Points(geometry, material);
  stars.frustumCulled = false;
  return stars;
}
