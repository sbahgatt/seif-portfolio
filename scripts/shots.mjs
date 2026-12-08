// Several screenshots of one page, scrolling to each section in turn, with the installed Chrome.
// node scripts/shots.mjs <url> <outPrefix> <w> <h> <mobile 0|1> <stop> [stop...]
//   stop: a CSS selector to scroll to (top of viewport), "selector@0.3" to put it 30% down, or "y=1200".
//   Each stop waits WAIT ms (env, default 3200) before the shot. The first shot is taken before any scroll if stop is "top".
import puppeteer from 'puppeteer-core'
import { mkdirSync } from 'node:fs'
import { dirname } from 'node:path'

const [url, prefix, w = '1440', h = '900', mobile = '0', ...stops] = process.argv.slice(2)
const WAIT = +(process.env.WAIT || 3200)
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe'
mkdirSync(dirname(prefix), { recursive: true })
const browser = await puppeteer.launch({
  executablePath: CHROME, headless: 'new',
  args: ['--ignore-gpu-blocklist', '--enable-gpu-rasterization', '--use-angle=default', '--hide-scrollbars', '--autoplay-policy=no-user-gesture-required'],
})
const page = await browser.newPage()
const isMobile = mobile === '1'
await page.setViewport({ width: +w, height: +h, deviceScaleFactor: isMobile ? 2 : 1, isMobile, hasTouch: isMobile })
const logs = []
page.on('console', (m) => { if (['error', 'warn'].includes(m.type())) logs.push(`${m.type()}: ${m.text()}`) })
page.on('pageerror', (e) => logs.push(`pageerror: ${e.message}`))
page.on('requestfailed', (r) => logs.push(`failed: ${r.url()}`))
page.on('response', (r) => { if (r.status() >= 400) logs.push(`${r.status()}: ${r.url()}`) })
await page.goto(url, { waitUntil: 'networkidle0' })
await page.mouse.move(+w * 0.6, +h * 0.5)
// a touch of scroll so phones (which wait for interaction) start the 3D
if (isMobile) { await page.evaluate(() => { window.scrollBy(0, 1); window.dispatchEvent(new Event('scroll')) }) }
let i = 0
for (const stop of stops) {
  if (stop !== 'top') {
    await page.evaluate((stop) => {
      if (stop.startsWith('y=')) { window.scrollTo(0, +stop.slice(2)); return }
      const [sel, at = '0'] = stop.split('@')
      const el = document.querySelector(sel)
      if (!el) return
      const y = el.getBoundingClientRect().top + window.scrollY - window.innerHeight * +at
      window.scrollTo(0, Math.max(0, y))
    }, stop)
  }
  await new Promise((r) => setTimeout(r, WAIT))
  const out = `${prefix}-${i++}.png`
  await page.screenshot({ path: out })
  console.log(out)
}
const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
console.log(overflow > 0 ? `OVERFLOW ${overflow}px` : 'no overflow')
if (logs.length) console.log([...new Set(logs)].join('\n'))
await browser.close()
