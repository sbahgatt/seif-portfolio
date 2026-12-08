// Screenshot one element after scrolling through the page (so lazy images and reveals run).
// node scripts/el-shot.mjs <url> <selector> <out.png> [w] [h] [mobile 0|1]
import puppeteer from 'puppeteer-core'
const [url, sel, out, w = '1440', h = '900', mobile = '0'] = process.argv.slice(2)
const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new', args: ['--hide-scrollbars'] })
const page = await browser.newPage()
const m = mobile === '1'
await page.setViewport({ width: +w, height: +h, deviceScaleFactor: m ? 2 : 1, isMobile: m, hasTouch: m })
await page.goto(url, { waitUntil: 'networkidle0' })
const el = await page.$(sel)
if (!el) { console.log('missing', sel); process.exit(1) }
await el.evaluate((e) => e.scrollIntoView({ block: 'start' }))
for (let i = 0; i < 6; i++) { await page.evaluate(() => window.scrollBy(0, 300)); await new Promise((r) => setTimeout(r, 400)) }
await el.evaluate((e) => e.scrollIntoView({ block: 'start' }))
await new Promise((r) => setTimeout(r, 2500))
await el.screenshot({ path: out })
console.log(out, await el.evaluate((e) => [...e.querySelectorAll('img')].map((i) => `${i.currentSrc.split('/').pop()} ${i.naturalWidth} ${Math.round(i.getBoundingClientRect().width)}x${Math.round(i.getBoundingClientRect().height)}`).join('\n')))
await browser.close()
