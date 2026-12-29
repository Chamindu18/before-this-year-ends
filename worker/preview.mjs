import {readFileSync,existsSync} from 'node:fs'
import {spawn} from 'node:child_process'
import {setTimeout as wait} from 'node:timers/promises'
import {join} from 'node:path'

const token=readFileSync(new URL('.dev.vars',import.meta.url),'utf8').match(/^INVITE=([\w-]{43})$/m)?.[1]
if(!token)throw Error('Missing local invitation. Run worker/setup.mjs first.')
const url='http://127.0.0.1:8787/?preview=lock'
let status='No response'
for(let i=0;i<90;i++){
  try{
    const r=await fetch(url,{redirect:'error',signal:AbortSignal.timeout(1500)})
    const html=await r.text()
    status='HTTP '+r.status
    if(r.ok && html.includes('Unlock our world') && html.includes('class="wheel"') && r.headers.has('content-security-policy')){
      const link=url+'#invite='+token
      console.log('Verified the lock screen on port 8787.')
      const brave=[process.env.ProgramFiles,process.env.LOCALAPPDATA,process.env['ProgramFiles(x86)']]
        .filter(Boolean).map(dir=>join(dir,'BraveSoftware','Brave-Browser','Application','brave.exe')).find(p=>existsSync(p))
      if(brave){
        const child=spawn(brave,['--new-window',link],{detached:true,stdio:'ignore'})
        child.on('error',()=>console.log('Open privately: '+link))
        child.unref()
      }else console.log('Open privately: '+link)
      process.exitCode=0
      break
    }
    status+=' without the expected lock screen'
  }catch{status='No response from Wrangler'}
  await wait(1000)
}
if(process.exitCode!==0)throw Error(status+'. Check Wrangler on port 8787.')
