import puppeteer from 'puppeteer-core'
const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new', args: ['--ignore-gpu-blocklist', '--hide-scrollbars', '--autoplay-policy=no-user-gesture-required'] })
const page = await browser.newPage()
await page.setViewport({ width: 1440, height: 900 })
await page.goto('http://localhost:5200/', { waitUntil: 'networkidle0' })
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
const go = (sel) => page.evaluate((sel) => { const el = document.querySelector(sel); window.scrollTo(0, el.getBoundingClientRect().top + scrollY - innerHeight * 0.3) }, sel)
await wait(4000)
await go('.project[data-project=rvrs]'); await wait(3500)
const out = process.argv[2]
let i = 0
await go('.project[data-project=ramses]')
for (let k = 0; k < 8; k++) { await wait(380); await page.screenshot({ path: `${out}-${i++}.png` }) }
await go('.project[data-project=rvrs]')
for (let k = 0; k < 8; k++) { await wait(380); await page.screenshot({ path: `${out}-${i++}.png` }) }
await browser.close()
