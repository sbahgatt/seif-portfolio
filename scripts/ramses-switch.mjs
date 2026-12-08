// Films the home page switching to Ramses as a strip of stills: node scripts/ramses-switch.mjs <out-prefix> [width] [height] [mobile 0|1]
import puppeteer from 'puppeteer-core'
import ffmpegPath from 'ffmpeg-static'
import { execFileSync } from 'node:child_process'
const [out, W = '1440', H = '900', mobile = '0'] = process.argv.slice(2)
const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new', args: ['--ignore-gpu-blocklist', '--hide-scrollbars', '--autoplay-policy=no-user-gesture-required'] })
const page = await browser.newPage()
page.on('pageerror', (e) => console.log('pageerror', e.message))
page.on('console', (m) => { if (m.type() === 'error') console.log('console:', m.text().slice(0, 300)) })
await page.setViewport({ width: +W, height: +H, deviceScaleFactor: mobile === '1' ? 2 : 1, isMobile: mobile === '1', hasTouch: mobile === '1' })
await page.goto('http://localhost:5200/', { waitUntil: 'networkidle0' })
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
const go = (sel) => page.evaluate((sel) => { const el = document.querySelector(sel); window.scrollTo(0, el.getBoundingClientRect().top + scrollY - innerHeight * 0.3) }, sel)
await wait(4000)
await go('.project[data-project=milk-and-pug]'); await wait(3000)
await go('.project[data-project=ramses]')
const files = []
for (let k = 0; k < 12; k++) { await wait(400); const f = `${out}-${k}.png`; await page.screenshot({ path: f }); files.push(f) }
await browser.close()
const d = mobile === '1' ? 2 : 1, cols = 4, w = +W * d, h = +H * d
const layout = files.map((_, i) => `${(i % cols) * w}_${Math.floor(i / cols) * h}`).join('|')
execFileSync(ffmpegPath, ['-y', '-loglevel', 'error', ...files.flatMap((f) => ['-i', f]), '-filter_complex', `xstack=inputs=${files.length}:layout=${layout},scale=${mobile === '1' ? 'iw/4' : 'iw/3'}:-1`, `${out}.png`])
console.log('ok', `${out}.png`)
