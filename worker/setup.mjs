import { randomBytes } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
const file = new URL('.dev.vars', import.meta.url)
const date = process.argv[2]
if (!/^\d{8}$/.test(date)) throw Error('Pass DDMMYYYY')
const secret = () => randomBytes(32).toString('base64url')
try {
  writeFileSync(file, 'SPECIAL_DATE='+date+'\nINVITE='+secret()+'\nSESSION_KEY='+secret()+'\n',
    {flag:'wx', mode:0o600})
} catch (error) {
  if (error.code !== 'EEXIST') throw error
}
const vars = readFileSync(file,'utf8')
const token = vars.match(/^INVITE=([\w-]{43})$/m)?.[1]
if (!token || vars.match(/^SPECIAL_DATE=(\d+)$/m)?.[1] !== date) throw Error('Check existing .dev.vars')
console.log('Private local preview — keep this link secret\nhttp://127.0.0.1:8787/#invite='+token)
