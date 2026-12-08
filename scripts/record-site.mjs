// A recorded scroll through a page of the site, plus frame-time stats and a contact sheet of frames.
// node scripts/record-site.mjs <url> <out.mp4> [w=1440] [h=900] [mobile 0|1]
import puppeteer from 'puppeteer-core'
import ffmpegPath from 'ffmpeg-static'
import { mkdirSync, mkdtempSync, writeFileSync, rmSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { tmpdir } from 'node:os'
import { execFileSync } from 'node:child_process'

const [url, out, w = '1440', h = '900', mobile = '0'] = process.argv.slice(2)
const W = +w, H = +h, isMobile = mobile === '1'
mkdirSync(dirname(out), { recursive: true })
const browser = await puppeteer.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new',
  args: ['--ignore-gpu-blocklist', '--enable-gpu-rasterization', '--use-angle=default', '--hide-scrollbars', '--autoplay-policy=no-user-gesture-required'],
})
const page = await browser.newPage()
await page.setViewport({ width: W, height: H, deviceScaleFactor: 1, isMobile, hasTouch: isMobile })
const errors = []
page.on('pageerror', (e) => errors.push(e.message))
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()) })
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
await page.mouse.move(W * 0.6, H * 0.5)
await page.goto(url, { waitUntil: 'domcontentloaded' })
await page.evaluate(() => {
  window.__ft = []
  let last = performance.now()
  const f = (t) => { window.__ft.push(t - last); last = t; requestAnimationFrame(f) }
  requestAnimationFrame(f)
})
const frames = []
const cdp = await page.createCDPSession()
cdp.on('Page.screencastFrame', ({ data, metadata, sessionId }) => {
  frames.push({ data, t: metadata.timestamp })
  cdp.send('Page.screencastFrameAck', { sessionId }).catch(() => {})
})
await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 80, maxWidth: W, maxHeight: H })
await wait(isMobile ? 1500 : 5200)
if (isMobile) { await page.evaluate(() => window.dispatchEvent(new Event('pointerdown'))); await page.touchscreen.tap(W / 2, H * 0.8).catch(() => {}) }
const total = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight)
const steps = Math.ceil(total / 60)
for (let i = 0; i < steps; i++) {
  await page.mouse.wheel({ deltaY: 60 })
  await wait(i % 12 === 11 ? 1400 : 45)
}
await wait(2500)
await cdp.send('Page.stopScreencast')
const ft = await page.evaluate(() => window.__ft.slice(5))
await browser.close()

const sorted = [...ft].sort((a, b) => a - b)
const pct = (p) => sorted[Math.floor(sorted.length * p)].toFixed(1)
console.log(`frames ${ft.length}, median ${pct(0.5)} ms, p95 ${pct(0.95)} ms, p99 ${pct(0.99)} ms, over 50 ms: ${ft.filter((x) => x > 50).length}`)
if (errors.length) console.log('errors:\n' + [...new Set(errors)].join('\n'))

const dir = mkdtempSync(join(tmpdir(), 'rec-'))
let list = ''
frames.forEach((f, i) => {
  const name = `f${String(i).padStart(5, '0')}.jpg`
  writeFileSync(join(dir, name), Buffer.from(f.data, 'base64'))
  const dur = i < frames.length - 1 ? frames[i + 1].t - f.t : 0.5
  list += `file '${name}'\nduration ${Math.max(dur, 0.001).toFixed(4)}\n`
})
list += `file 'f${String(frames.length - 1).padStart(5, '0')}.jpg'\n`
writeFileSync(join(dir, 'list.txt'), list)
execFileSync(ffmpegPath, ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', join(dir, 'list.txt'),
  '-vf', `fps=30,scale=${W}:-2,format=yuv420p`, '-c:v', 'libx264', '-crf', '24', '-preset', 'medium', '-movflags', '+faststart', out])
// contact sheet: one frame per second
execFileSync(ffmpegPath, ['-y', '-loglevel', 'error', '-i', out, '-vf', `fps=1,scale=${isMobile ? 180 : 360}:-2,tile=${isMobile ? 8 : 5}x8`, '-frames:v', '1', out.replace('.mp4', '-sheet.png')])
rmSync(dir, { recursive: true, force: true })
console.log(out, `${frames.length} frames`)
