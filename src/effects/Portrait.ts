import { BufferGeometry, Float32BufferAttribute, Points, ShaderMaterial, Vector4 } from 'three';

export const duration = 20;
export function stage(t: number) {
  return t < 2 ? 'Scattered stars' : t < 9 ? 'Gathering' : 'Living golden portrait';
}

/** Sample a jittered grid once. Use source luminance to keep fine facial shading. */
export function createPortrait(image: HTMLImageElement, budget: number) {
  const aspect = image.naturalWidth / image.naturalHeight;
  const width = Math.max(1, Math.round(Math.sqrt(budget * aspect)));
  const height = Math.max(1, Math.round(budget / width));
  const sample = document.createElement('canvas');
  sample.width = width;
  sample.height = height;
  const ctx = sample.getContext('2d');
  if (!ctx) throw new Error('Canvas unavailable');
  ctx.drawImage(image, 0, 0, width, height);
  const pixels = ctx.getImageData(0, 0, width, height).data;
  const positions = new Float32Array(width * height * 3);
  const colours = new Float32Array(positions.length);
  for (let i = 0; i < width * height; i++) {
    const j = 3 * i;
    positions[j] = (i % width + 0.2 + Math.random() * 0.6) / width;
    positions[j + 1] = (Math.floor(i / width) + 0.2 + Math.random() * 0.6) / height;
    positions[j + 2] = Math.random();
    for (let c = 0; c < 3; c++) colours[j + c] = pixels[i * 4 + c]! / 255;
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  geometry.setAttribute('rgb', new Float32BufferAttribute(colours, 3));
  const rect = new Vector4();
  const seconds = { value: 0 };
  const scale = { value: 1 };
  const size = { value: 1 };
  const touch = new Vector4(0,0,-10,1);
  const material = new ShaderMaterial({
    transparent: true, depthTest: false, depthWrite: false,
    uniforms: { rect: { value: rect }, seconds, size, scale, touch: {value:touch} },
    vertexShader: `
      uniform vec4 rect, touch;
      uniform float seconds, size, scale;
      attribute vec3 rgb;
      varying vec4 tint;
      void main() {
        float s = position.z;
        float u = fract(s*791.7);
        // Two spiral arms curl into the photo. Independent seeds control arrival and spread.
        float lane = fract(s*217.31);
        float radius = fract(s*97.37);
        float arm = step(.5,lane)*3.141593;
        float age = smoothstep(0.,7.,seconds);
        float delay = 1.45*radius + 1.35*u;
        float p = smoothstep(1.5+delay, 6.2+delay, seconds);
        float a = arm + radius*3.9 - seconds*.52 + .85;
        float spread = .025 + .23*pow(fract(s*31.2),4.);
        float r = .035 + 1.24*radius - age*.26;
        vec2 centre = vec2(0.,1.-2.*rect.y-rect.w);
        vec2 orbit = vec2(cos(a),.66*sin(a))*r;
        vec2 drift = vec2(cos(s*2063.),sin(s*2063.))*spread;
        vec2 origin = centre + orbit + drift;
        vec2 target = (rect.xy + position.xy*rect.zw)*2.-1.;
        target.y *= -1.;

        float light = dot(rgb,vec3(.2126,.7152,.0722));
        float sparkle = .8+.2*sin(6.*seconds+417.*s);
        float pulse = .95+.05*sin(seconds*2.2);
        vec3 gold = mix(vec3(.86,.42,.09), vec3(1.,.91,.64), light);
        vec2 edge = min(position.xy, 1.-position.xy);
        float rim = min(edge.x,min(position.y*3.5,1.-position.y));
        float dissolve = smoothstep(.0,.10,rim+.018*sin(22.*position.y+11.*position.x));
        float glint = smoothstep(.983,1.,u)*pow(sparkle,12.);
        target += (1.-dissolve)*.10*vec2(cos(s*400.),sin(s*400.));
        vec2 spot = mix(origin,target,p);
        spot += p*pow(u,42.)*.029*vec2(sin(seconds+51.*s),cos(seconds*.67+13.*s));
        vec2 diff = (spot-touch.xy)*vec2(touch.w,1.);
        float beat = sin(3.14159*clamp((seconds-touch.z)/.85,0.,1.));
        spot += diff / vec2(touch.w,1.) * beat * 1.4 * (1.-smoothstep(.0,.32,length(diff)));
        gl_Position = vec4(spot,0.,1.);

        float settled = smoothstep(.56,1.,p);
        float edgeAlpha = .04+.96*dissolve;
        float energy = (pow(light,1.65)+.5*glint)*edgeAlpha;
        float dust = (.024+.52*pow(u,9.)+.42*glint)*(1.-.72*age);
        float alpha = mix(dust, energy*sparkle*1.55*pulse, settled);
        gold = mix(vec3(1.,.71,.32),gold,settled);
        gold = mix(gold,vec3(1.,.98,.82),glint);
        tint = vec4(gold, min(1.,alpha)*smoothstep(0.,1.3,seconds));
        float grain = size*(1.+1.36*light+glint);
        gl_PointSize = mix(scale*(1.3+2.*u+6.*glint), grain, settled);
      }`,
    fragmentShader: `
      varying vec4 tint;
      void main() {
        float r = length(gl_PointCoord-.5);
        gl_FragColor = vec4(tint.rgb,tint.a*(1.-smoothstep(.14,.5,r)));
      }`,
  });
  const mesh = new Points(geometry, material);
  mesh.frustumCulled = false;
  mesh.renderOrder = 2;

  /** Align particle centres with the final DOM image even after rotating the device. */
  function resize(w: number, h: number, ratio: number) {
    const box = image.getBoundingClientRect();
    rect.set(box.left / w, box.top / h, box.width / w, box.height / h);
    scale.value = ratio;
    size.value = Math.max(1, ratio * box.width / width);
  }
  function seek(t: number) {
    seconds.value = t;
    image.style.opacity = '0';
    mesh.visible = true;
  }
  function dispose() {
    geometry.dispose();
    material.dispose();
  }
  function scatter(x:number,y:number) {
    touch.set(2*x-1,1-2*y,seconds.value,innerWidth/innerHeight);
  }
  return { mesh, resize, seek, dispose, scatter };
}
