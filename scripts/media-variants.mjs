// Smaller copies of every still, for phones: name-720.webp/.avif for desktop stills (1440 wide), name-390 for phone
// stills (780 wide). Run after new media is recorded. node scripts/media-variants.mjs
import ffmpegPath from 'ffmpeg-static'
import { readdirSync, existsSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { execFileSync } from 'node:child_process'

const dirs = ['public/ramses', ...readdirSync('public/media').map((d) => join('public/media', d)).filter((d) => statSync(d).isDirectory())]
const ff = (...a) => execFileSync(ffmpegPath, ['-y', '-loglevel', 'error', ...a])
let n = 0
for (const dir of dirs) {
  for (const f of readdirSync(dir)) {
    const m = f.match(/^((?:still-.+|before|after)-(desktop|phone))\.webp$/)
    if (!m) continue
    const w = m[2] === 'phone' ? 390 : 720
    const src = join(dir, f)
    const out = join(dir, `${m[1]}-${w}`)
    if (existsSync(`${out}.webp`) && statSync(`${out}.webp`).mtimeMs > statSync(src).mtimeMs) continue
    ff('-i', src, '-vf', `scale=${w}:-2:flags=lanczos`, '-quality', '80', `${out}.webp`)
    try { ff('-i', src, '-vf', `scale=${w}:-2:flags=lanczos`, '-c:v', 'libaom-av1', '-still-picture', '1', '-crf', '34', `${out}.avif`) } catch { /* no avif: webp only */ }
    n++
  }
}
console.log(`${n} stills resized`)
