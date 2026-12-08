// Screenshots with the installed Chrome (WebGL on the GPU).
// node scripts/shoot.mjs <url> <out.png> [w=1440] [h=900] [wait=3500] [scroll=0] [mobile=0] [hover=selector]
import puppeteer from 'puppeteer-core'
import { mkdirSync } from 'node:fs'
import { dirname } from 'node:path'

const [url, out, w = '1440', h = '900', wait = '3500', scroll = '0', mobile = '0', hover = ''] = process.argv.slice(2)
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe'

mkdirSync(dirname(out), { recursive: true })
const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: 'new',
  args: ['--ignore-gpu-blocklist', '--enable-gpu-rasterization', '--use-angle=default', '--hide-scrollbars'],
})
const page = await browser.newPage()
const isMobile = mobile === '1'
await page.setViewport({ width: +w, height: +h, deviceScaleFactor: isMobile ? 2 : 1, isMobile, hasTouch: isMobile })
const logs = []
page.on('console', (m) => { if (['error', 'warn'].includes(m.type())) logs.push(`${m.type()}: ${m.text()}`) })
page.on('pageerror', (e) => logs.push(`pageerror: ${e.message}`))
await page.goto(url, { waitUntil: 'networkidle0' })
await page.mouse.move(+w * 0.55, +h * 0.5)
await new Promise((r) => setTimeout(r, +wait))
if (+scroll) {
  await page.evaluate((y) => window.scrollTo(0, y), +scroll)
  await new Promise((r) => setTimeout(r, 1800))
}
if (hover) {
  await page.hover(hover)
  await new Promise((r) => setTimeout(r, 1600))
}
await page.screenshot({ path: out })
const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
console.log(out, overflow > 0 ? `OVERFLOW ${overflow}px` : 'no overflow', logs.length ? '\n' + logs.join('\n') : '')
await browser.close()
