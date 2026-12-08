// Try camera presets for one section on one screen size, one screenshot per preset.
// node scripts/camtest.mjs <section> <w> <h> <mobile 0|1> <outPrefix> '<json array of partial cams>' [js to run first]
import puppeteer from 'puppeteer-core'

const [section, w, h, mobile, prefix, camsJson, pre = ''] = process.argv.slice(2)
const cams = JSON.parse(camsJson)
const browser = await puppeteer.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new',
  args: ['--ignore-gpu-blocklist', '--enable-gpu-rasterization', '--hide-scrollbars', '--autoplay-policy=no-user-gesture-required'],
})
const page = await browser.newPage()
const isMobile = mobile === '1'
await page.setViewport({ width: +w, height: +h, deviceScaleFactor: isMobile ? 2 : 1, isMobile, hasTouch: isMobile })
await page.goto(`http://localhost:5200/?section=${section}`, { waitUntil: 'networkidle0' })
await page.evaluate((s) => document.getElementById(s === 'hero' ? 'main' : s)?.scrollIntoView(), section)
await new Promise((r) => setTimeout(r, 3500))
if (pre) await page.evaluate(pre)
let i = 0
for (const c of cams) {
  await page.evaluate((c) => Object.assign(window.__world.cam, c), c)
  await new Promise((r) => setTimeout(r, 700))
  const out = `${prefix}-${i++}.png`
  await page.screenshot({ path: out })
  console.log(out, JSON.stringify(c))
}
await browser.close()
