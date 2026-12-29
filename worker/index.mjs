import { gate, icon } from './gate.mjs'

const encode = value => new TextEncoder().encode(value)
const lifetime = 12 * 3600
const headers = {
  'Cache-Control': 'private, no-store',
  'X-Robots-Tag': 'noindex, nofollow, noarchive',
  'Referrer-Policy': 'no-referrer',
  'X-Content-Type-Options': 'nosniff',
  'Cross-Origin-Resource-Policy': 'same-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  'X-Frame-Options': 'DENY'
}

async function signature(env, origin, expiry) {
  const key = await crypto.subtle.importKey('raw', encode(env.SESSION_KEY),
    {name:'HMAC',hash:'SHA-256'}, false, ['sign'])
  const bytes = await crypto.subtle.sign('HMAC', key,
    encode([origin, expiry, env.INVITE, env.SPECIAL_DATE].join('|')))
  return btoa(String.fromCharCode(...new Uint8Array(bytes)))
}

// All compared values have fixed lengths.
function equal(a,b) {
  if (typeof a !== 'string' || a.length !== b.length) return false
  let diff = 0
  for (let i=0; i<b.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return diff === 0
}

async function handle(req, env) {
  const {origin,pathname,protocol,hostname} = new URL(req.url)
  const local = protocol === 'http:' && ['127.0.0.1','localhost'].includes(hostname)
  const name = local ? 'localStory' : '__Host-story'
  const head = req.method === 'HEAD'
  const reply = (status, body=null, extra={}) =>
    new Response(head ? null : body, {status,headers:{...headers,...extra}})
  if (!local && protocol !== 'https:') return reply(403)
  if (!/^[\w-]{43}$/.test(env.INVITE) || !/^[\w-]{43}$/.test(env.SESSION_KEY)
      || !/^\d{8}$/.test(env.SPECIAL_DATE) || !env.ATTEMPTS) return reply(503)
  const now = Math.floor(Date.now()/1000)
  if (pathname === '/unlock' && req.method === 'POST') {
    if (req.headers.get('Origin') !== origin || req.headers.get('Content-Type') !== 'application/json')
      return reply(403)
    const limit = await env.ATTEMPTS.limit({key:req.headers.get('CF-Connecting-IP') || 'local'})
    if (!limit.success) return reply(429,null,{'Retry-After':'60'})
    const size = Number(req.headers.get('Content-Length'))
    if (!size || size > 512) return reply(413)
    const data = await req.json().catch(()=>null)
    if (!equal(data?.invite,env.INVITE) || !equal(data?.date,env.SPECIAL_DATE)) return reply(401)
    const expiry = now + lifetime
    const value = expiry+'.'+await signature(env,origin,expiry)
    return reply(204,null,{'Set-Cookie':name+'='+value+'; Path=/; HttpOnly; SameSite=Lax; Max-Age='+lifetime+(local?'':'; Secure')})
  }
  if (pathname === '/unlock') return reply(405)
  if (!head && req.method !== 'GET') return reply(405)
  if (pathname === '/favicon.svg') return reply(200,icon,{'Content-Type':'image/svg+xml'})
  const preview = local && pathname === '/' && new URL(req.url).searchParams.get('preview') === 'lock'
  // Force the gate for an explicit invitation without disrupting other tabs.
  const invitation = pathname === '/' && new URL(req.url).searchParams.get('entry') === 'invite'
  const cookie = (preview || invitation) ? undefined : req.headers.get('Cookie')?.split(/;\s*/).find(c=>c.startsWith(name+'='))
  const [expiry,mac] = cookie?.slice(name.length+1).split('.') || []
  if (/^\d{10}$/.test(expiry) && Number(expiry)>now && equal(mac,await signature(env,origin,expiry))) {
    const asset = await env.ASSETS.fetch(req)
    const response = new Response(head ? null : asset.body,asset)
    for (const [key,value] of Object.entries(headers)) response.headers.set(key,value)
    return response
  }
  if (pathname !== '/') return reply(404)
  const nonce = crypto.randomUUID()
  return reply(200,gate(nonce),{
    'Content-Type':'text/html; charset=utf-8',
    'Content-Security-Policy':"default-src 'none'; img-src 'self'; connect-src 'self'; style-src 'nonce-"+nonce+"'; script-src 'nonce-"+nonce+"'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'"
  })
}

export default {
  async fetch(req,env) {
    try { return await handle(req,env) }
    catch { return new Response(null,{status:503,headers}) }
  }
}
