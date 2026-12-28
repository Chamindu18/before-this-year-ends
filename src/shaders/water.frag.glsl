uniform float time;
uniform vec4 view; // viewport width, height, waterline in CSS pixels, moon x fraction
uniform vec2 coast;
uniform vec3 drops[2];
uniform sampler2D waves, lights;
varying vec2 bay;

vec2 field(vec2 p) {
  return texture2D(waves, p / 256.0).rg - 0.5;
}

// Project a travelling circular wave into the foreshortened surface.
float ring(vec3 drop, vec2 scale, vec2 current) {
  float age = time - drop.z;
  if (age < 0.0 || age > 3.2) return 0.0;
  vec2 v = (bay - drop.xy) * scale;
  v.y /= .23 + .28 * drop.y;
  float d = length(v) + .016*current.x - age * (.22 + .16 * drop.y);
  return cos(103.0*d) * exp(-145.0*d*d - age*1.6) * (.8 + .45*current.y) * smoothstep(0.0,.09,age);
}

void main() {
  float y = bay.y;
  float unit = min(view.x, view.y);
  vec2 scale = vec2(view.x, view.y-view.z) / unit;
  float t = time * .44;
  // Increasing wavelength and lateral displacement toward the camera.
  float depth = .14 + y;
  vec2 p = vec2((bay.x-.5)*scale.x*6.0/(.52+.48*y), log(depth)*36.0);
  vec2 swell = field(p*.52 + vec2(.18*t,-.61*t));
  vec2 q = p + swell*1.65;
  vec2 a = field(q*vec2(1.4,1.82) + vec2(-.38*t,1.7*t));
  vec2 b = field(q*vec2(3.3,3.8) + vec2(.71*t,-2.1*t) + a*.72);
  vec2 n = swell*.54 + a*.68 + b*.43;
  if (unit > 760.0) n += .23*field(q*vec2(6.1,7.2) + vec2(.34*t,3.1*t));
  float touch = ring(drops[0],scale,n) + ring(drops[1],scale,n);
  n += vec2(.41,.55)*touch;
  float crest = smoothstep(.08,.49,n.y);
  float dx = n.x*(.013+.23*y)/scale.x;
  float u = (bay.x+dx-coast.x)*coast.y;
  float v = clamp(y*(.95+n.y*.62) + .036*n.x, .005,.98);
  vec3 wall = texture2D(lights,vec2(u,v),1.1).rgb;
  vec3 lamps = texture2D(lights,vec2(u,.056+.035*n.y),1.6).rgb;
  float reflection = max(wall.r-.09,0.) * 1.16 + lamps.r*(.16+.50*crest);
  reflection *= exp(-3.65*y) * (.6+1.35*crest);
  float distanceX = (bay.x-view.w+dx)*scale.x;
  float width = .025+.095*y;
  float beam = exp(-distanceX*distanceX/(width*width));
  float glint = smoothstep(.26,.59,n.y+.23*b.x);
  float moon = beam*(.18+1.48*crest+2.2*glint)*(.94-.44*y);
  moon += .11*exp(-abs(distanceX)*7.)*(.32+crest);
  vec3 sea = mix(vec3(.031,.092,.18),vec3(.008,.037,.087),sqrt(y));
  sea *= .61 + .92*crest + .44*n.x;
  sea += vec3(.10,.20,.32)*glint*.42;
  float gold = moon + reflection + .32*max(touch,0.);
  sea += 1.0-exp(-gold*vec3(1.65,.81,.25));
  sea += vec3(.16,.19,.23)*max(0.,touch);
  gl_FragColor = vec4(sea,1.);
}
