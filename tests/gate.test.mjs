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
  timers.find(t=>t.ms===1580).fn()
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
      sessionStorage:{getItem:()=>payload,removeItem:()=>{payload=null}},
      document:{
        documentElement:{dataset:{},classList:{
          add:name=>classes.add(name),contains:name=>classes.has(name),
          remove:(...names)=>names.forEach(n=>classes.delete(n))
        }},
        querySelector:()=>button,querySelectorAll:()=>[]
      },
      Image:class {decode(){return Promise.resolve()}},
      innerWidth:360,innerHeight:800,setTimeout(){},clearTimeout(){},
      addEventListener:(name,fn)=>{events[name]=fn}
    })
    assert.equal(payload,null)
    assert.ok(classes.has('arriving'))
    await events.DOMContentLoaded()
    assert.ok(classes.has('landing'))
    assert.equal(animations.length,Number(full))
  })
}

test('the gate animates on load without a motion checkbox',()=>{
  assert.doesNotMatch(gate('test'), /Play cinematic effects|type="checkbox"/)
  preview(true)
})

test('gate and landing share a full-screen bloom without an enlarged photo',async()=>{
  const {readFileSync}=await import('node:fs')
  const html=readFileSync(new URL('../index.html',import.meta.url),'utf8')
  const outgoing=gate('test').match(/#portal\{[^}]*background:([^}]+)/)?.[1]
  assert.ok(outgoing?.startsWith('radial-gradient('))
  assert.ok(html.includes('background:'+outgoing))
  assert.doesNotMatch(gate('test')+html,/200vw|215vh|polygon\(/)
  assert.match(html,/scale\(1\.045\)/)
})
