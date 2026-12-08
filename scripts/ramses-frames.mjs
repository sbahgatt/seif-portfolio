// Renders the Ramses lab at a few stages of the build and tiles them: node scripts/ramses-frames.mjs out.png "0.2,0.5,1" [az] [query]
import puppeteer from 'puppeteer-core'
import ffmpegPath from 'ffmpeg-static'
import { execFileSync } from 'node:child_process'
const [out, vs, az = '20', qs = 'dist=10.8&pol=83&ty=0.25&step=0.024'] = process.argv.slice(2)
const W = 400, H = 500
const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new', args: ['--ignore-gpu-blocklist', '--enable-gpu-rasterization', '--hide-scrollbars'] })
const page = await browser.newPage()
page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') console.log('console:', m.text().slice(0, 400)) })
page.on('pageerror', (e) => console.log('pageerror', e.message))
await page.setViewport({ width: W, height: H, deviceScaleFactor: 1.5 })
await page.goto('http://localhost:5190/ramses/?render&' + qs, { waitUntil: 'networkidle0' })
await page.waitForFunction('window.__ready === true && typeof window.__frame === "function"', { timeout: 60000 })
await page.evaluate(() => { document.body.style.background = '#16171b' })
const files = []
const list = vs.split(',').map(Number)
for (let i = 0; i < list.length; i++) {
  const f = out.replace(/\.png$/, `-${i}.png`)
  await page.evaluate((t, v, a) => { window.__frame(t, v, a) }, 20 + i * 0.3, list[i], Number(az))
  await page.screenshot({ path: f })
  files.push(f)
}
await browser.close()
const inputs = files.flatMap((f) => ['-i', f])
const cols = Math.min(files.length, 4)
const layout = files.map((_, i) => `${(i % cols) * W * 1.5}_${Math.floor(i / cols) * H * 1.5}`).join('|')
if (files.length === 1) execFileSync(ffmpegPath, ['-y', '-loglevel', 'error', '-i', files[0], out])
else execFileSync(ffmpegPath, ['-y', '-loglevel', 'error', ...inputs, '-filter_complex', `xstack=inputs=${files.length}:layout=${layout}:fill=black,scale=iw/2:-1`, out])
console.log('ok', out)
