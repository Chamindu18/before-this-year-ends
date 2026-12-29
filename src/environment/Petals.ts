import { DoubleSide, InstancedMesh, Object3D, PlaneGeometry, ShaderMaterial, TextureLoader, Vector2 } from 'three';

const capacity = 32;
const layers = 42;
const tau = Math.PI * 2;

/** Curved sheets share a texture and one draw call. Positions use CSS pixels. */
export function createPetals(ripple: (x:number, y:number) => void) {
  const geometry = new PlaneGeometry(1, 1, 12, 10);
  const points = geometry.getAttribute('position');
  for (let i=0; i<points.count; i++) {
    const x = points.getX(i), y = points.getY(i);
    points.setZ(i, x*x*.84 - y*y*.58 + .04*Math.sin(11*x)*y);
  }
  geometry.computeVertexNormals();
  const map = new TextureLoader().load(import.meta.env.BASE_URL+'assets/roses/petal.webp');
  const view = new Vector2(1,1);
  const material = new ShaderMaterial({
    transparent:true, depthWrite:false, depthTest:false, side:DoubleSide,
    uniforms:{ map:{value:map}, view:{value:view} },
    vertexShader:`
      uniform vec2 view;
      varying vec2 st;
      varying float light, blur;
      void main(){
        vec3 p = (instanceMatrix*vec4(position,1.)).xyz;
        vec3 n = normalize(mat3(instanceMatrix)*normal);
        light = .61 + .52*abs(dot(n,normalize(vec3(.55,-.7,.6))));
        blur = smoothstep(40.,80.,length(instanceMatrix[0].xyz))*.027;
        st=uv;
        gl_Position=vec4(2.*p.x/view.x-1.,1.-2.*p.y/view.y,0.,1.);
      }`,
    fragmentShader:`
      uniform sampler2D map;
      varying vec2 st;
      varying float light, blur;
      void main(){
        vec4 c=texture2D(map,st);
        if(blur>.001){
          vec2 d=vec2(blur,0.);
          c=(c*2.+texture2D(map,st+d)+texture2D(map,st-d)+texture2D(map,st+d.yx)+texture2D(map,st-d.yx))/6.;
        }
        gl_FragColor=vec4(c.rgb*light*vec3(1.13,.90,1.05),c.a);
      }`,
  });
  const mesh = new InstancedMesh(geometry,material,capacity+layers);
  mesh.frustumCulled=false;
  mesh.renderOrder=6;
  mesh.count=0;
  const pivot = new Object3D();
  const seeds = Array.from({length:capacity}, (_,i)=>({
    side:i%2 ? 1 : -1, offset:.24+.25*Math.random(), depth:Math.random(),
    age:Math.random()*8, spin:Math.random()*tau, landed:false,
  })).sort((a,b)=>a.depth-b.depth);
  let count=0, chapter='', elapsed=0;
  function resize(w:number,h:number,budget:number) {
    view.set(w,h);
    count=Math.round((w<700?16:capacity)*budget);
  }
  function enter(id:string) {
    chapter=id;
    elapsed=0;
    if(id==='welcome') seeds.forEach((s,i)=>{s.age=i*.24;s.landed=false;});
  }
  function update(dt:number,t:number) {
    elapsed+=dt;
    const {x:w,y:h}=view;
    const rising=['studies','career','peace'].includes(chapter);
    const sparse=['welcome','title','meeting','firsts','letter'].includes(chapter);
    const limit=['','midnight','portrait'].includes(chapter)?0:sparse?Math.ceil(count*.35):count;
    let idx=0;
    for (let i=0;i<limit;i++) {
      const s=seeds[Math.floor(i*capacity/limit)]!;
      const duration=10-4*s.depth;
      s.age+=dt;
      if(s.age>duration+2.8){s.age=0;s.landed=false;}
      const u=Math.min(1,s.age/duration);
      const float=Math.max(0,s.age-duration);
      const wind=Math.min(w*.075,58)*Math.sin(7*u+s.spin+.37*t);
      const x=w*.5+s.side*Math.min(w*.48,Math.max(w*.31,w*s.offset+wind));
      const y=rising?h*(.87-1.02*u):h*(-.09+.92*(1.0*u-.07*Math.sin(Math.PI*u))) + 2*Math.sin(t*3+s.spin);
      const landing=.83*h;
      if(!rising && !s.landed && (y>=landing || u===1) && u>.9) {
        s.landed=true;
        if(chapter!=='letter') ripple(x,landing);
      }
      const resting=!rising && s.landed;
      const size=(10+Math.pow(s.depth,3)*Math.min(68,w*.125))*Math.min(1,s.age*3, (2.8-float)*.75);
      pivot.position.set(x,resting?landing+2*Math.sin(t*3+s.spin):y,0);
      pivot.rotation.set(resting?1.24:Math.sin(t*2+s.spin),resting?0:t*1.7+s.spin,t*.43+s.spin);
      pivot.scale.setScalar(size);
      pivot.updateMatrix();
      mesh.setMatrixAt(idx++,pivot.matrix);
    }
    // Outer whorls open first. Inner petals retain a tighter spiral.
    if(chapter==='admiration'||chapter==='eyes'||chapter==='strength'){
      const radius=Math.min(w*.16,h*.084);
      for(let i=layers-1;i>=0;i--){
        const r=Math.sqrt(i/layers);
        const f=Math.min(1,Math.max(0,(elapsed-(1-r)*1.25)/2.6));
        const open=chapter==='admiration'?f*f*(3-2*f):1;
        const a=i*2.399963+Math.sin(t*.45)*.09;
        const d=radius*r*(.14+.58*open);
        pivot.position.set(.5*w+Math.cos(a)*d,.205*h+Math.sin(a)*d,0);
        pivot.rotation.set(0,0,a+1.92,'ZYX');
        pivot.rotateX(1.28-open*(.62+.64*r));
        pivot.scale.setScalar(radius*(.29+.56*r));
        pivot.updateMatrix();
        mesh.setMatrixAt(idx++,pivot.matrix);
      }
    }
    mesh.count=idx;
    mesh.instanceMatrix.needsUpdate=true;
  }
  return {mesh,resize,enter,update,dispose(){mesh.dispose();geometry.dispose();material.dispose();map.dispose();}};
}
