import { AdditiveBlending, BufferAttribute, BufferGeometry, DynamicDrawUsage, Points, ShaderMaterial } from 'three';

// Seconds from the start of the countdown, sky position, radius and shell.
const score = [
  [5,.5,.22,.23,'gold'],[6.2,.19,.34,.18,'pink'],[6.7,.8,.31,.2,'snow'],
  [8,.45,.23,.29,'willow'],[9.3,.78,.34,.17,'pink'],[10,.2,.29,.19,'gold'],
  [11.6,.5,.23,.24,'heart'],[13.4,.18,.32,.19,'snow'],[13.9,.8,.3,.21,'willow'],
  [15,.48,.21,.21,'pink'],[16,.27,.26,.22,'willow'],[16.3,.73,.24,.21,'gold'],
  [17.2,.5,.22,.24,'heart'],[18,.13,.34,.15,'pink'],[18.1,.87,.34,.15,'snow'],
] as const;

/** A single bounded additive draw for launches, shells, smoke and reflected highlights. */
export function fireworks(root: HTMLElement) {
  const data = new Float32Array(18000*6);
  const geometry = new BufferGeometry();
  const buffer = new BufferAttribute(data,3).setUsage(DynamicDrawUsage);
  const rgb = new BufferAttribute(new Float32Array(data.length),3).setUsage(DynamicDrawUsage);
  geometry.setAttribute('position',buffer);
  geometry.setAttribute('tint',rgb);
  const density = {value:1};
  const material = new ShaderMaterial({
    uniforms:{density}, depthTest:false, depthWrite:false, transparent:true, premultipliedAlpha:true, blending:AdditiveBlending,
    vertexShader:`attribute vec3 tint; varying vec3 colorOut; uniform float density;
      void main(){colorOut=tint; gl_Position=vec4(position.x*2.-1.,1.-position.y*2.,0.,1.);gl_PointSize=position.z*density;}`,
    fragmentShader:`varying vec3 colorOut;
      void main(){vec2 p=gl_PointCoord*2.-1.;float d=dot(p,p);
      float glow=exp(-6.*d)*.74+exp(-32.*d); gl_FragColor=vec4(colorOut*glow,min(1.,colorOut.r*glow));}`,
  });
  const mesh = new Points(geometry,material);
  mesh.frustumCulled=false;
  mesh.renderOrder=8;
  mesh.visible=false;
  let elapsed=0, w=1,h=1, budget=1, index=0;
  const seeds=Array.from({length:180},()=>Math.random());
  function point(x:number,y:number,size:number,power:number,pink=0,white=0){
    if(index>=buffer.count || power<=0) return;
    buffer.setXYZ(index,x,y,size);
    rgb.setXYZ(index++,power,power*(.64-.43*pink+.28*white),power*(.2+.39*pink+.55*white));
  }
  function cue(detail:string){root.dispatchEvent(new CustomEvent('fire-cue',{detail}));}
  type Shell = readonly [number,number,number,number,'gold'|'pink'|'heart'|'snow'|'willow'];
  const shells: Shell[] = [...score];
  function touch(x:number,y:number) {
    if (!mesh.visible || elapsed < 5 || y > .73) return;
    if (shells.length >= score.length+3) shells.splice(score.length,1);
    shells.push([elapsed,x,y,.14,Math.random()<.5?'pink':'gold']);
    cue('boom');
  }
  function enter(active:boolean){
    shells.length = score.length;
    elapsed=-.001;
    mesh.visible=active;
    geometry.setDrawRange(0,0);
    root.classList.toggle('counting',active);
    root.style.removeProperty('--flare');
    if(active) root.dataset.count='5';
    else delete root.dataset.count;
  }
  let shellReach = 1.12;
  function resize(width:number,height:number,ratio:number,quality:number){
    shellReach = Number(getComputedStyle(root).getPropertyValue("--shell-reach")) || 1.12;
    w=width;h=height;density.value=ratio;budget=quality*(w<700?.63:1);
  }
  function update(dt:number){
    if(!mesh.visible)return;
    const before=elapsed;
    elapsed+=dt;
    index=0;
    let flare=0;
    const unit=Math.min(w,h);
    if(elapsed<5){
      const phase=elapsed%1;
      if(Math.floor(before)!==Math.floor(elapsed)){
        root.dataset.count=String(5-Math.floor(elapsed));
        cue('tick');
      }
      for(let i=0;i<160;i++){
        const angle=i*2.4+phase*1.3;
        const r=unit*(.18+seeds[i]!*.5*(1-phase)**2);
        point(.5+Math.cos(angle)*r/w,.48+Math.sin(angle)*r/h,5,Math.sin(Math.PI*phase)*.9);
      }
    }else if(before<5) root.classList.remove('counting');
    for(const [at,x,y,r,kind] of shells){
      const age=elapsed-at;
      if(age< -1 || age>3.3)continue;
      if(before<at-1 && age>=-1)cue('launch');
      if(age<0){
        for(let j=0;j<28;j++){
          const p=Math.min(1,-age+j*.006);
          point(x+.025*p,y+(.74-y)*p**1.55, j===0?16:5,1-j/28);
        }
        continue;
      }
      if(before<at)cue('boom');
      const pink=Number(kind==='pink'||kind==='heart'), white=Number(kind==='snow');
      const willow=kind==='willow';
      const fade=Math.max(0,1-age/(willow?3.3:2.55));
      if(!fade)continue;
      flare=Math.max(flare,Math.exp(-age*4));
      point(x,y,unit*.65,Math.exp(-age*6)*.82,pink,white);
      for(let j=0;j<7;j++)point(x+.035*age*Math.cos(j),y-.02*age+.018*Math.sin(j),unit*(.16+age*.09),.038*fade,0,1);
      const n=Math.floor(180*budget);
      const trails=willow?19:10;
      for(let i=0;i<n;i++){
        const theta=i*2.39996323;
        const seed=seeds[i]!;
        const radial=Math.sqrt(1-(i/n*2-1)**2)*(.7+.3*seed);
        const heart=kind==='heart';
        const a=heart?Math.sin(theta)**3*(.9+.1*seed):Math.cos(theta)*radial;
        const b=heart?(-13*Math.cos(theta)+5*Math.cos(2*theta)+2*Math.cos(3*theta)+Math.cos(4*theta))/16:Math.sin(theta)*radial;
        const flicker=.66+.34*Math.sin(23*age+i);
        for(let j=0;j<trails;j++){
          const t=age-j*(willow?.025:.015);
          if(t<0)break;
          const reach=r*unit*shellReach*(1-Math.exp(-2.5*t));
          const px=x+(a*reach+t*3)/w;
          const py=y+(b*reach+t*t*unit*(willow?.045:heart?.009:.023))/h;
          if(py>.73)continue;
          const power=fade*(1-j/trails)*flicker;
          point(px,py,j===0?11:5,power*(j===0?1.8:.86),pink,white);
          if(!j && i%2===0){
            const ry=.755+(.75-py)*.27;
            point(px+.012*Math.sin(18*age+i),ry,12,power*.68,pink,white);
          }
        }
      }
    }
    root.style.setProperty('--flare',flare.toFixed(2));
    geometry.setDrawRange(0,index);
    for(const attr of [buffer,rgb]){
      attr.clearUpdateRanges();
      if(index)attr.addUpdateRange(0,index*3);
      attr.needsUpdate=true;
    }
  }
  return {mesh,touch,enter,resize,update,dispose(){geometry.dispose();material.dispose();}};
}
