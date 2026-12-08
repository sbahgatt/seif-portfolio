// Renders the Ramses bust to a seamless silent loop, frame by frame (no dropped frames), for phones and the
// Ramses case study: public/ramses/loop-bust.{mp4,webm} and poster-bust.{webp,avif}. My own work, so it's committed.
// Needs the previews server (npm run directions, port 5190).
// node scripts/render-ramses.mjs [--test]   (--test writes a few stills only)
import puppeteer from 'puppeteer-core'
import ffmpegPath from 'ffmpeg-static'
import { mkdirSync, mkdtempSync, rmSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { execFileSync } from 'node:child_process'

const TEST = process.argv.includes('--test')
const W = 640, H = 800, DPR = 1.5, FPS = 24
const OW = 480, OH = 600 // encoded size: a 4:5 card is never wider than 360 CSS px
const T = 12 // seconds: build 0–5.2, hold to 10.4, take apart to 12
const OUT = 'public/ramses'
const ease = (x) => x * x * (3 - 2 * x)
const vAt = (t) => (t < 5.2 ? 0.15 * (t / 5.2) + 0.85 * ease(t / 5.2) : t < 10.4 ? 1 : 1 - ease((t - 10.4) / 1.6))
const azAt = (t) => 20 + 9 * Math.sin((2 * Math.PI * t) / T)

mkdirSync(OUT, { recursive: true })
const browser = await puppeteer.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new',
  args: ['--ignore-gpu-blocklist', '--enable-gpu-rasterization', '--hide-scrollbars'],
})
const page = await browser.newPage()
await page.setViewport({ width: W, height: H, deviceScaleFactor: DPR })
await page.goto('http://localhost:5190/ramses/?render&dist=9.8&pol=84&ty=-0.18&step=0.02', { waitUntil: 'networkidle0' })
await page.waitForFunction('window.__ready === true && typeof window.__frame === "function"', { timeout: 60000 })

const shot = async (t, file) => {
  await page.evaluate((t, v, az) => window.__frame(t, v, az), t, vAt(t), azAt(t))
  await page.screenshot({ path: file, type: 'png' })
}
if (TEST) {
  for (const t of [0.6, 1.8, 2.8, 3.8, 5.0, 9.0]) await shot(t, `docs/shots/cam/ramses-${t}.png`)
  await browser.close()
  console.log('test stills in docs/shots/cam/')
  process.exit(0)
}
const dir = mkdtempSync(join(tmpdir(), 'ramses-'))
const N = Math.round(T * FPS)
// the loop starts on the finished bust (a strong first frame), then takes it apart and builds it again
const START = 8
for (let i = 0; i < N; i++) await shot((i / FPS + START) % T, join(dir, `f${String(i).padStart(4, '0')}.png`))
await shot(9.0, join(dir, 'poster.png'))
await browser.close()

const ff = (...a) => execFileSync(ffmpegPath, ['-y', '-loglevel', 'error', ...a])
const src = ['-framerate', String(FPS), '-i', join(dir, 'f%04d.png')]
const vf = `scale=${OW}:${OH}:flags=lanczos,format=yuv420p`
ff(...src, '-vf', vf, '-c:v', 'libx264', '-crf', '28', '-preset', 'veryslow', '-tune', 'film', '-movflags', '+faststart', '-an', `${OUT}/loop-bust.mp4`)
ff(...src, '-vf', vf, '-c:v', 'libvpx-vp9', '-crf', '44', '-b:v', '0', '-row-mt', '1', '-an', `${OUT}/loop-bust.webm`)
ff('-i', join(dir, 'poster.png'), '-vf', `scale=${OW}:${OH}:flags=lanczos`, '-quality', '80', `${OUT}/poster-bust.webp`)
try { ff('-i', join(dir, 'poster.png'), '-vf', `scale=${OW}:${OH}:flags=lanczos`, '-c:v', 'libaom-av1', '-still-picture', '1', '-crf', '32', `${OUT}/poster-bust.avif`) } catch { console.log('no avif encoder, skipped') }
rmSync(dir, { recursive: true, force: true })
for (const f of ['loop-bust.mp4', 'loop-bust.webm', 'poster-bust.webp']) console.log(f, Math.round(statSync(`${OUT}/${f}`).size / 1024) + ' KB')
