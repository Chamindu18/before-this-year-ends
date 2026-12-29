/** Shared deterministic projection. Inline on both pages so the gate needs no public assets. */
export const flightSource = String.raw`function flight(canvas, start) {
  const ctx=canvas.getContext('2d')
  if(!ctx)return ()=>{}
  const tau=2*Math.PI, sin=Math.sin, cos=Math.cos
  const clamp=x=>Math.min(1,Math.max(0,x))
  const ease=x=>{const t=clamp(x);return t*t*(3-2*t)}
  const mix=(a,b,t)=>a+(b-a)*t
  const gold='#ffcf78', rose='#ff91b5'
  const n=innerWidth<640?290:620
  let w=0,h=0,id=0,last=-100
  function dot(x,y,r,color,opacity){
    if(opacity<=0)return
    ctx.globalAlpha=clamp(opacity)
    ctx.fillStyle=color
    ctx.beginPath()
    ctx.arc(x,y,r,0,tau)
    ctx.fill()
  }
  function star(x,y,r,color,a){
    dot(x,y,r*4,color,a*.08)
    dot(x,y,r*2,color,a*.28)
    dot(x,y,r,color,a)
    dot(x,y,r*.56,'#fff9de',a)
    ctx.fillStyle='#fff7dc'
    ctx.fillRect(x-r*3,y-.5,r*6,1)
    ctx.fillRect(x-.5,y-r*3,1,r*6)
  }
  function frame(now){
    id=requestAnimationFrame(frame)
    if(now-last<15)return
    last=now
    if(w!==innerWidth||h!==innerHeight){
      w=innerWidth;h=innerHeight
      const d=Math.min(devicePixelRatio,1.5)
      canvas.width=w*d;canvas.height=h*d
      ctx.setTransform(d,0,0,d,0,0)
    }
    const t=Math.max(0,(performance.timeOrigin+now-start)/1000)
    const size=Math.min(w*.32,h*.238),cx=w/2,cy=h*.47
    ctx.clearRect(0,0,w,h)
    ctx.globalAlpha=ease(t/.85)
    ctx.fillStyle='#071125'
    ctx.fillRect(0,0,w,h)
    for(let i=0;i<n/2;i++){
      dot(w*((i*.61803)%1),h*((i*.3513+t*.004)%1),.45+i%5*.21,'#fff0ce',ease(t/.8)*(.48+.3*sin(i*33+t*2)))
    }
    // Two mirrored trajectories share a cusp, split around the lobes and meet at the tip.
    const end=cy+size*.88
    if(t<3.65)for(const sign of [-1,1]){
      const color=sign<0?gold:rose
      for(let j=128;j>=0;j--){
        const p=t-j*.012
        if(p<.36)continue
        const u=ease((p-.36)/1.02),a=Math.PI*ease((p-1.38)/1.62)
        const x=p<1.38?cx+sign*(1-u)*w*.53:cx+sign*size*sin(a)**3
        const y=p<1.38?mix(cy+sign*h*.38,cy-size*.495,u)-size*.36*sin(u*Math.PI):
          cy-size*.2-size*(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a))/16
        const alpha=(1-ease((t-3)/.65))*(1-j/133)**.64
        if(!j)star(x,y,4.5,color,alpha)
        else{
          dot(x,y,2.2-j*.011,color,alpha)
          dot(x+sin(j*23)*j*.09,y+cos(j*17)*j*.09,.95,color,alpha*.8)
        }
      }
    }
    const target=document.querySelector('.invitation .crystal')?.getBoundingClientRect()
    const land=target?.width?ease((t-3.85)/1.3):0
    const x0=mix(cx,target?target.left+target.width/2:cx,land)
    const y0=mix(end,cy,ease((t-3)/.85))+land*((target?target.top+target.height/2:cy)-cy)
    const radius=mix(size,target?target.width/2:size,land)
    if(t>=2.96)star(cx,end,4+6*sin(Math.PI*clamp((t-2.96)/.55)),gold,1-ease((t-3)/.6))
    for(let i=0;i<n;i++){
      const q=(i*.618034)%1,k=(i*.754878)%1,color=i%2?rose:gold
      if(t<1.3){
        const a=ease(t/1.3)
        dot(cx+(q-.5)*w*.68+sin(i)*a*48,h*.5+(k-.5)*34-a*a*(45+q*88),.6+q,color,sin(Math.PI*a))
      }
      if(t<3)continue
      const u=ease((t-3-q*.23)/.81),v=ease((t-3.9-q*.26)/1.03)
      const theta=q*tau+t*.44+(1-v)*k*5
      const z=2*k-1,b=Math.sqrt(1-z*z),depth=b*sin(theta)
      const rim=i%3===0
      const angle=q*tau+t*.17
      const sx=rim?cos(angle):b*cos(theta)
      const sy=rim?sin(angle):z
      const spiral=(q+i%2)*Math.PI+u*5+t*1.3
      const dx=mix(cos(spiral)*(.24+.85*q),sx,v)
      const dy=mix(sin(spiral)*(.24+.85*q)*.62,sy,v)
      const x=x0+dx*radius*u,y=y0+dy*radius*u
      const alpha=u*(rim?.92:.52+.31*depth)*(.84+.16*sin(i+t*4))
      dot(x,y,1.2+q*2,color,alpha*.15)
      dot(x,y,.55+q*.92,rim?'#ffe2a5':color,alpha)
    }
  }
  frame(performance.now())
  return ()=>cancelAnimationFrame(id)
}`
