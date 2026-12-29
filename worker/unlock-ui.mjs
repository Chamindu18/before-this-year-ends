export const client = String.raw`
const $ = selector => document.querySelector(selector)
let motion = !matchMedia('(prefers-reduced-motion: reduce)').matches
const form = $('form'), msg = $('output'), btn = $('button'), lock = $('#lock')
let invite='', busy=false
function readLink(){
  const token=new URLSearchParams(location.hash.slice(1)).get('invite')
  try {
    if(token!==null)sessionStorage.setItem('pendingInvite',token)
    invite=token??sessionStorage.getItem('pendingInvite')??''
  }catch{invite=token??''}
  if(token!==null)history.replaceState(null,'','/')
  const missing=!/^[a-zA-Z0-9_-]{43}$/.test(invite)
  form.hidden=missing
  btn.disabled=missing||busy
  msg.textContent=missing?'Open the full invitation link to choose your date.':''
}
readLink()
addEventListener('hashchange',readLink)

const wheels=Array.from(document.querySelectorAll('.wheel'))
const months='January February March April May June July August September October November December'.split(' ')
const series=(start,count)=>Array.from({length:count},(_,i)=>String(start+i).padStart(2,'0'))
const choices=[series(1,31),months,series(1900,Math.max(131,new Date().getFullYear()-1898))]
const selected=[14,6,124]
function paint(i,n){
  const wheel=wheels[i]
  wheel.children[selected[i]]?.classList.remove('picked')
  selected[i]=n
  wheel.children[n].classList.add('picked')
  wheel.setAttribute('aria-valuenow',String(i===2?n+1900:n+1))
  wheel.setAttribute('aria-valuetext',choices[i][n])
}
function choose(i,n){
  n=Math.max(0,Math.min(choices[i].length-1,n))
  paint(i,n)
  wheels[i].scrollTop=n*wheels[i].getBoundingClientRect().height/3
}
wheels.forEach((wheel,i)=>{
  wheel.setAttribute('aria-valuemin',i===2?'1900':'1')
  wheel.setAttribute('aria-valuemax',String(choices[i].length+(i===2?1899:0)))
  choices[i].forEach((label,n)=>{
    const item=document.createElement('div')
    item.textContent=label
    item.onclick=()=>choose(i,n)
    wheel.append(item)
  })
  choose(i,selected[i])
  wheel.onscroll=()=>{
    const height=wheel.getBoundingClientRect().height/3
    if(height)paint(i,Math.min(choices[i].length-1,Math.max(0,Math.round(wheel.scrollTop/height))))
  }
  wheel.onkeydown=e=>{
    const step={ArrowDown:1,ArrowUp:-1,PageDown:5,PageUp:-5,Home:-999,End:999}[e.key]
    if(step!==undefined){e.preventDefault();choose(i,selected[i]+step)}
  }
})
function align(){wheels.forEach((_,i)=>choose(i,selected[i]))}
addEventListener('hashchange',align)
addEventListener('resize',align)

const center=element=>{
  const r=element.getBoundingClientRect()
  return [r.left+r.width/2,r.top+r.height/2]
}
const rand=Math.random, tau=Math.PI*2
const sparks=[]
function burst([x,y],count,pink=false){
  if(!motion)return
  for(let i=0;i<count && sparks.length<220;i++){
    const angle=rand()*tau, speed=25+rand()*(count>100?260:65)
    sparks.push({x,y,dx:Math.cos(angle)*speed,dy:Math.sin(angle)*speed,
      pink,start:performance.now(),life:650+rand()*800})
  }
}
let unlockTime=0, frameId
function sky(){
  const back=$('#sky').getContext('2d'), front=$('#fx').getContext('2d')
  function resize(){
    for(const ctx of [back,front]){
      const d=Math.min(1.5,devicePixelRatio)
      ctx.canvas.width=innerWidth*d
      ctx.canvas.height=innerHeight*d
      ctx.scale(d,d)
    }
  }
  resize()
  addEventListener('resize',resize)
  const stars=Array.from({length:innerWidth<600?85:165},()=>[rand(),rand(),rand()])
  const petals=stars.slice(0,10)
  function dot(ctx,x,y,r,a,color='#ffe1a2'){
    ctx.globalAlpha=Math.max(0,Math.min(1,a))
    ctx.fillStyle=color
    ctx.beginPath()
    ctx.arc(x,y,r,0,tau)
    ctx.fill()
  }
  let last=-100
  function frame(t){
    if(motion)frameId=requestAnimationFrame(frame)
    if(t-last<30)return
    last=t
    const w=innerWidth,h=innerHeight
    back.clearRect(0,0,w,h)
    front.clearRect(0,0,w,h)
    for(const [x,y,z] of stars){
      const px=x*w+8*Math.sin(t/5000+z*27),py=((y+1-t*.000008*z)%1+1)%1*h
      const a=.48+.34*Math.sin(t/1300+y*33)
      dot(back,px,py,.4+z*1.2,a)
      if(z>.8)dot(back,px,py,5,a*.12)
    }
    for(const [x,y,z] of petals){
      back.save()
      back.translate(w*(x<.5?x*.42:1-(1-x)*.42)+35*Math.sin(t/3700+y*30),((y+t*.000034)%1)*(h+50)-25)
      back.rotate(z*25+t/2100)
      back.scale(.7+.45*Math.sin(t/900+x*30),1)
      back.globalAlpha=.46
      back.fillStyle='#f290a1'
      back.beginPath()
      back.moveTo(-7,-8)
      back.bezierCurveTo(13,-10,10,7,-3,10)
      back.quadraticCurveTo(-10,0,-7,-8)
      back.fill()
      back.restore()
    }
    for(let i=sparks.length-1;i>=0;i--){
      const s=sparks[i], u=Math.max(0,(t-s.start)/s.life)
      if(u>=1){sparks.splice(i,1);continue}
      const k=1-(1-u)**3
      dot(front,s.x+s.dx*k,s.y+s.dy*k+80*u*u,2.2-u,1-u,s.pink?'#ffa4c3':'#ffdd87')
    }
    const elapsed=t-unlockTime
    const phase=(t+3200)%5400/1150
    if(phase<1){
      const x=w*(.86-.35*phase), y=h*(.03+.27*phase)
      for(let i=0;i<36;i++)dot(back,x+i*2,y-i*1.4,1.6-i*.035,(1-i/36)*Math.sin(phase*Math.PI))
    }
    if(unlockTime && elapsed>1350 && elapsed<3100){
      const u=(elapsed-1350)/1750
      for(let i=0;i<64;i++){
        const a=i*2.4+u*5,r=(24+i*2)*(1-u)
        dot(front,w/2+Math.sin(a)*r,h*.43+Math.cos(a)*r,1+i%3*.4,Math.sin(Math.PI*u))
      }
    }
  }
  frame(0)
  return frame
}
const draw=sky()
$('#full').onchange=e=>{
  motion=e.target.checked
  cancelAnimationFrame(frameId)
  draw(performance.now()+40)
}
addEventListener('pointerdown',e=>burst([e.clientX,e.clientY],12))

let audio
function chime(){
  if(audio?.state!=='running')return
  for(const hz of [1150,2910,3830]){
    const osc=audio.createOscillator(), gain=audio.createGain(), t=audio.currentTime
    osc.frequency.value=hz
    gain.gain.setValueAtTime(.022,t)
    gain.gain.exponentialRampToValueAtTime(.0001,t+.23)
    osc.connect(gain).connect(audio.destination)
    osc.start(t)
    osc.stop(t+.24)
  }
}
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))
const play=(node,frames,delay,duration)=>node.animate(frames,
  {delay,duration,fill:'forwards',easing:'cubic-bezier(.32,0,.18,1)'})

// Only request private artwork after the signed session is issued.
async function reveal(){
  try{sessionStorage.removeItem('pendingInvite')}catch{}
  const note=$('#note'), portal=$('#portal')
  const image=new Image()
  image.src='/opening/globe.webp'
  const ready=Promise.race([image.decode().then(()=>true,()=>false),wait(7500).then(()=>false)])
  note.textContent='Of course you remembered, Babii. 🥹❤️'
  const full=motion
  $('#cinema').hidden=true
  if(full){
    unlockTime=performance.now()
    burst(center(btn),42)
    play(btn,{transform:['scale(1)','scale(.91)','scale(1)']},0,350)
    play($('section'),{opacity:[1,0],transform:['none','translateY(20px)']},170,420)
    const [x,y]=center(lock)
    const offset='translate('+(innerWidth/2-x)+'px,'+(innerHeight*.43-y)+'px)'
    play(lock,{transform:['none',offset+' scale(1.14)']},330,690)
    play($('#arch'),{transform:['none','translateY(-16px) rotate(44deg)','translateY(-12px) rotate(31deg)']},930,580)
    setTimeout(()=>{burst(center(lock),76);chime()},1130)
    play(lock,{opacity:[1,0]},1550,580)
    play($('#light'),{opacity:[0,.95,0],transform:['translateY(-7%) scale(.03)','translateY(-7%) scale(.42)','translateY(-7%) scale(2)']},1220,1250)
  }else $('main').hidden=true
  play(note,{opacity:[0,1]},full?1850:0,360)
  await wait(full?3180:1450)
  const decoded=await ready
  play(note,{opacity:[1,0]},0,420)
  if(decoded){
    portal.style.backgroundImage='url("/opening/globe.webp")'
    play(portal,{opacity:[0,1]},0,full?900:450)
    if(full){
      // Expand the round keyhole and its tapered stem together.
      play(portal,{clipPath:[.008,.09,1.6].map(k=>{
        const points=[]
        for(let i=0;i<=40;i++){
          const angle=(.13+i*1.74/40)*Math.PI
          points.push((50+Math.sin(angle)*k*50*innerHeight/innerWidth)+'% '+(43+Math.cos(angle)*k*50)+'%')
        }
        return 'polygon('+points.join(',')+','+(50-38*k*innerHeight/innerWidth)+'% '+(43+123*k)+'%,'+(50+38*k*innerHeight/innerWidth)+'% '+(43+123*k)+'%)'
      })},0,970)
    }
    await wait(full?1000:480)
    try{sessionStorage.setItem('globeArrival',JSON.stringify({full,time:Date.now()}))}catch{}
  }
  location.replace('/')
}
form.onsubmit=async e=>{
  e.preventDefault()
  if(btn.disabled||busy)return
  const [d,m,y]=selected
  const year=y+1900
  if(new Date(Date.UTC(year,m,d+1)).getUTCMonth()!==m){
    msg.textContent='That month has fewer days. Try another day.'
    return
  }
  const date=choices[0][d]+String(m+1).padStart(2,'0')+year
  try{
    if(motion && window.AudioContext){
      audio??=new AudioContext()
      audio.resume().catch(()=>{})
    }
  }catch{}
  busy=btn.disabled=form.inert=true
  msg.textContent='✦'
  try{
    const r=await fetch('/unlock',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({invite,date})})
    if(r.status===204){msg.textContent='';reveal().catch(()=>location.replace('/'));return}
    msg.textContent=r.status===429?'Give it a minute, then try again.':r.status===401?'Hmm… think a little harder, Kuchu Puchu. 🥺💕':'Please try again shortly.'
    if(motion){
      lock.animate({transform:[0,-7,6,-3,0].map(x=>'rotate('+x+'deg)')},500)
      burst(center(lock),22,true)
    }
  }catch{msg.textContent='Check your connection and try again.'}
  busy=btn.disabled=form.inert=false
}
`
