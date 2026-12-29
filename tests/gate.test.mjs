import test from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import {gate} from '../worker/gate.mjs'

function preview(motion=false){
  const store=new Map(), events={}, timers=[], sent=[]
  const token='x'.repeat(43)
  const location={search:motion?'':'?motion=off',hash:'',replace(url){this.url=url}}
  const element=()=>({
    children:[],style:{},classList:{add(){},remove(){}},
    append(item){this.children.push(item)},setAttribute(k,v){this[k]=v},
    getBoundingClientRect:()=>({height:132,width:100,left:0,top:0}),
    animate(){},getContext:()=>new Proxy({canvas:{}},{get:(obj,k)=>obj[k]??(()=>{})})
  })
  const wheels=[element(),element(),element()]
  const nodes={form:element(),output:element(),button:element()}
  let frames=0
  const run=()=>vm.runInNewContext(gate('test').split('<script nonce="test">')[1].split('</script>')[0],{
    Image:class {decode(){return Promise.resolve()}},window:{},AbortSignal,URLSearchParams,location,history:{replaceState(){location.hash=''}},
    sessionStorage:{setItem:store.set.bind(store),getItem:store.get.bind(store),removeItem:store.delete.bind(store)},
    document:{querySelector:key=>nodes[key]??=element(),querySelectorAll:()=>wheels,createElement:element},
    addEventListener:(name,fn)=>(events[name]??=[]).push(fn),matchMedia:()=>({matches:true}),
    innerWidth:360,innerHeight:800,devicePixelRatio:2,performance,requestAnimationFrame(){frames++},
    setTimeout(fn,ms){timers.push({fn,ms})},
    fetch:async(_,options)=>{
      const data=JSON.parse(options.body)
      sent.push(data)
      return {status:data.date==='01012000' && data.invite===token?204:401}
    }
  })
  run()
  assert.equal(frames,motion?1:0)
  assert.equal(nodes.form.hidden,true)
  location.hash='#invite='+token
  events.hashchange.forEach(fn=>fn())
  assert.equal(nodes.form.hidden,false)
  wheels.forEach(w=>w.children=[])
  run()
  assert.equal(nodes.button.disabled,false)
  return {nodes,store,wheels,sent,timers,location,submit:()=>nodes.form.onsubmit({preventDefault(){}})}
}

test('refresh, tap, scroll and keyboard selection handle invalid dates and retry',async()=>{
  const {nodes,wheels,sent,submit,store}=preview()
  wheels[0].children[30].onclick()
  wheels[1].children[1].onclick()
  await submit()
  assert.equal(sent.length,0)
  wheels[0].scrollTop=44
  wheels[0].onscroll()
  wheels[1].onkeydown({key:'ArrowUp',preventDefault(){}})
  wheels[2].children[100].onclick()
  await submit()
  assert.equal(sent[0].date,'02012000')
  assert.match(nodes.output.textContent,/Kuchu/)
  wheels[0].children[0].onclick()
  await submit()
  assert.equal(store.size,0)
  assert.equal(nodes.main.hidden,true)
})
test('animated success waits for the artwork and redirects once even on repeated taps',async()=>{
  const {wheels,timers,location,submit,sent}=preview(true)
  wheels.forEach((w,i)=>w.children[i===2?100:0].onclick())
  await Promise.all([submit(),submit()])
  assert.equal(sent.length,1)
  assert.equal(location.url,undefined)
  timers.find(t=>t.ms===3180).fn()
  await new Promise(resolve=>setImmediate(resolve))
  timers.find(t=>t.ms===3580).fn()
  await new Promise(resolve=>setImmediate(resolve))
  assert.equal(location.url,'/')
})

for (const full of [true,false]) {
  test('globe arrival consumes the handoff once, full motion = '+full,async()=>{
    const {readFileSync}=await import('node:fs')
    const html=readFileSync(new URL('../index.html',import.meta.url),'utf8')
    const script=html.split('<script>').find(block=>block.includes('globeArrival')).split('</script>')[0]
    const classes=new Set(), animations=[], events={}
    const button={
      getBoundingClientRect:()=>({left:10,top:120,width:340,height:405}),
      animate:frames=>animations.push(frames)
    }
    let payload=JSON.stringify({full,time:Date.now()})
    vm.runInNewContext(script,{
      performance,launchFlight:()=>()=>{},
      sessionStorage:{getItem:()=>payload,removeItem:()=>{payload=null}},
      document:{
        createElement:()=>({setAttribute(){},animate(){},remove(){}}),documentElement:{append(){},dataset:{},classList:{
          add:name=>classes.add(name),contains:name=>classes.has(name),
          remove:(...names)=>names.forEach(n=>classes.delete(n))
        }},
        querySelector:()=>button,querySelectorAll:()=>[]
      },
      Image:class {decode(){return Promise.resolve()}},
      innerWidth:360,innerHeight:800,setTimeout(fn,ms){if(ms<6000)fn()},clearTimeout(){},
      addEventListener:(name,fn)=>{events[name]=fn}
    })
    assert.equal(payload,null)
    assert.ok(classes.has('arriving'))
    await events.DOMContentLoaded()
    assert.equal(classes.has('arriving'),false)
    assert.equal(animations.length,Number(full))
  })
}

test('the gate animates on load without a motion checkbox',()=>{
  assert.doesNotMatch(gate('test'), /Play cinematic effects|type="checkbox"/)
  preview(true)
})

test('gate and landing use the flight without a full-screen glow or oversized photo',async()=>{
  const {readFileSync}=await import('node:fs')
  const html=readFileSync(new URL('../index.html',import.meta.url),'utf8')
  assert.match(gate('test'),/launchFlight\(portal,start\)/)
  assert.match(html,/launchFlight\(overlay,start\)/)
  assert.doesNotMatch(gate('test')+html,/200vw|215vh|#ffe3a6|veil-out/)
})

test('new and same-tab invite visits route the fragment to the gate, ordinary reload stays put',async()=>{
  const {readFileSync}=await import('node:fs')
  const html=readFileSync(new URL('../index.html',import.meta.url),'utf8')
  const script=html.split('<script>')[1].split('</script>')[0]
  for(const fresh of [true,false]){
    const hash='#invite='+'z'.repeat(43)
    const location={hash:fresh?hash:'',search:'',replace(url){this.url=url}}
    const events={}
    vm.runInNewContext(script,{location,document:{documentElement:{}},URLSearchParams,
      addEventListener:(name,fn)=>{events[name]=fn}})
    if(!fresh){
      assert.equal(location.url,undefined)
      location.hash=hash
      events.hashchange()
    }
    assert.equal(location.url,'/?entry=invite'+hash)
  }
})

for (const [width,height] of [[360,644],[1920,920]]) {
  test('stars converge on measured glass at '+width+'px and stop on cleanup',async()=>{
    const {flightSource}=await import('../worker/flight.mjs')
    const dots=[]
    const glass=width===360?{left:40,top:142,width:280,height:280}:{left:1100,top:55,width:610,height:610}
    let draw,stopped=false
    const ctx={beginPath(){},clearRect(){dots.length=0},setTransform(){},fill(){},fillRect(){},
      arc(x,y,r){assert.ok([x,y,r].every(Number.isFinite));dots.push([x,y])}}
    const stop=vm.runInNewContext('('+flightSource+')(canvas,0)',{
      innerWidth:width,innerHeight:height,devicePixelRatio:3,
      canvas:{getContext:()=>ctx},performance:{timeOrigin:0,now:()=>0},
      document:{querySelector:()=>({getBoundingClientRect:()=>glass})},
      requestAnimationFrame(fn){draw=fn;return 42},cancelAnimationFrame(id){stopped=id===42}
    })
    for(const t of [700,1800,2900,3300,4100,5400,11000])draw(t)
    const count=width===360?290:620
    const rim=dots.slice(-2*count).filter((_,i)=>i%6===0)
    for(const [x,y] of rim){
      const radius=glass.width/2
      assert.ok(Math.abs(Math.hypot(x-glass.left-radius,y-glass.top-radius)-radius)<.01)
    }
    stop()
    assert.ok(stopped)
  })
}
