import test from 'node:test'
import assert from 'node:assert/strict'
import worker from '../worker/index.mjs'

const origin = 'https://example.org'
const env = {
  INVITE:'a'.repeat(43), SESSION_KEY:'b'.repeat(43), SPECIAL_DATE:'01012000',
  ATTEMPTS:{limit:async()=>({success:true})},
  ASSETS:{fetch:async()=>new Response('private')}
}
const get = (path,cookie='',method='GET') =>
  worker.fetch(new Request(origin+path,{method,headers:{cookie}}),env)
function unlock(date=env.SPECIAL_DATE,invite=env.INVITE,bindings=env,source=origin) {
  const body = JSON.stringify({date,invite})
  return worker.fetch(new Request(origin+'/unlock',{method:'POST',body,
    headers:{Origin:source,'Content-Type':'application/json','Content-Length':String(body.length)}}),bindings)
}
test('gate contains no secrets and direct requests stay private',async()=>{
  const html = await (await get('/')).text()
  assert.ok(html.includes('Unlock our world'))
  assert.ok(!html.includes(env.INVITE) && !html.includes(env.SPECIAL_DATE))
  for(const path of ['/images/memories/us.webp','/audio/story.mp3','/audio/love-story.mp3','/opening/globe.webp','/index.html','/assets/app.js'])
    for(const method of ['GET','HEAD']) assert.equal((await get(path,'',method)).status,404)
})
test('wrong date, wrong invite, foreign origin and throttled requests fail',async()=>{
  assert.equal((await unlock('01012001')).status,401)
  assert.equal((await unlock(undefined,'c'.repeat(43))).status,401)
  assert.equal((await unlock(undefined,undefined,env,'https://other.example')).status,403)
  assert.equal((await unlock(undefined,undefined,{...env,ATTEMPTS:{limit:()=>({success:false})}})).status,429)
  assert.equal((await unlock(undefined,undefined,{})).status,503)
})
test('signed session grants access until expiry',async t=>{
  const result = await unlock()
  assert.equal(result.status,204)
  const header = result.headers.get('set-cookie')
  assert.match(header,/HttpOnly.*SameSite=Lax.*Secure/)
  const cookie = header.split(';')[0]
  assert.equal(await (await get('/',cookie)).text(),'private')
  assert.equal((await get('/audio/story.mp3',cookie+'x')).status,404)
  const later = Date.now()+43201000
  t.mock.method(Date,'now',()=>later)
  assert.equal((await get('/audio/story.mp3',cookie)).status,404)
})

test('local preview always shows the gate with a valid session and leaves production alone',async()=>{
  const base='http://127.0.0.1:8787'
  const body=JSON.stringify({invite:env.INVITE,date:env.SPECIAL_DATE})
  const login=await worker.fetch(new Request(base+'/unlock',{method:'POST',body,
    headers:{Origin:base,'Content-Type':'application/json','Content-Length':String(body.length)}}),env)
  const cookie=login.headers.get('set-cookie').split(';')[0]
  const read=async path=>(await worker.fetch(new Request(base+path,{headers:{cookie}}),env)).text()
  assert.equal(await read('/'),'private')
  assert.match(await read('/?preview=lock'),/Unlock our world/)
  assert.equal(await read('/'),'private')
  const prod=(await unlock()).headers.get('set-cookie').split(';')[0]
  assert.equal(await (await get('/?preview=lock',prod)).text(),'private')
})

test('private responses are not cached and unlock only accepts POST', async()=>{
  const cookie = (await unlock()).headers.get('set-cookie').split(';')[0]
  for (const path of ['/','/images/memories/us.webp','/audio/story.mp3']) {
    const response = await get(path,cookie)
    assert.equal(response.headers.get('cache-control'),'private, no-store')
    assert.equal(response.headers.get('cross-origin-resource-policy'),'same-origin')
  }
  assert.equal((await get('/unlock',cookie)).status,405)
})

test('explicit invitation shows date wheels even with a session, clean reload stays authenticated',async()=>{
  const cookie=(await unlock()).headers.get('set-cookie').split(';')[0]
  const response=await get('/?entry=invite',cookie)
  assert.match(await response.text(),/class="wheel"/)
  assert.equal(response.headers.get('set-cookie'),null)
  assert.equal(await (await get('/',cookie)).text(),'private')
  assert.equal((await get('/images/memories/us.webp?entry=invite')).status,404)
})
