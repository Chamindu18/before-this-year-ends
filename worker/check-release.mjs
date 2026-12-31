import { execFileSync } from 'node:child_process'
import { readFileSync, readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const cwd = fileURLToPath(new URL('../', import.meta.url))
const git = (...args) => execFileSync('git',args,{cwd,encoding:'utf8'}).trim()
const privateMedia = [
  'audio/story.mp3','audio/love-story.mp3',
  ...Array.from({length:17},(_,i)=>'images/memories/'+(i+1)+'.webp'),
  'images/memories/us.webp'
]
const required = [
  ...privateMedia,'opening/globe.webp',
  ...['sky','skyline','moon','clouds','mist','nebula'].map(x=>'assets/environment/'+x+'.webp'),
  ...['arrangement','blush','bud','deep','leaves','petal','pink'].map(x=>'assets/roses/'+x+'.webp')
]
const errors = []
for (const name of required) {
  try {
    const source = readFileSync(cwd+'public/'+name)
    if (!source.length || !source.equals(readFileSync(cwd+'dist/'+name))) errors.push('Empty or stale '+name)
    if (name.endsWith('.webp') && (source.toString('ascii',0,4)!=='RIFF' ||
        source.toString('ascii',8,12)!=='WEBP')) errors.push('Invalid WebP header '+name)
  } catch { errors.push('Missing or unreadable in public or dist: '+name) }
}
const protectedPaths = [...privateMedia.map(name=>'public/'+name),'worker/.dev.vars']
const ignored = new Set(git('check-ignore','--no-index',...protectedPaths).split(/\r?\n/))
for (const path of protectedPaths) if (!ignored.has(path)) errors.push('Missing Git ignore rule for '+path)
if (git('ls-files','--','public/audio','public/images/memories','worker/.dev.vars*','worker/.env*','dist'))
  errors.push('Private media, local settings or dist tracked in Git')
for (const path of readdirSync(cwd+'dist',{recursive:true})) {
  const name = path.replaceAll('\\','/')
  if (/(^|\/)(\.dev\.vars|\.env|\.git(?:\/|$)|\.wrangler)|\.(map|pem|key)$/i.test(name))
    errors.push('Unexpected build file '+name)
  if (/^(audio|images\/memories)\//.test(name) && !privateMedia.includes(name) && !name.endsWith('/.gitignore'))
    errors.push('Review extra private file '+name)
}
if (errors.length) {
  console.error(errors.join('\n'))
  process.exitCode = 1
} else console.log('Release checks passed. All '+required.length+' media assets match dist and private paths are excluded from Git.')
