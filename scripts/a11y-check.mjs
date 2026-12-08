// Reduced motion + keyboard check: loads a page with prefers-reduced-motion, tabs through it and reports
// the focus order, any focused element without a visible outline, console errors and running videos.
// node scripts/a11y-check.mjs <url> <out-prefix>
import puppeteer from 'puppeteer-core'
const [url, out] = process.argv.slice(2)
const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new', args: ['--hide-scrollbars'] })
const page = await browser.newPage()
await page.setViewport({ width: 1440, height: 900 })
await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }])
const logs = []
page.on('console', (m) => { if (m.type() === 'error') logs.push(m.text()) })
page.on('pageerror', (e) => logs.push('pageerror ' + e.message))
page.on('requestfailed', (r) => logs.push('failed ' + r.url() + ' ' + r.failure()?.errorText))
await page.goto(url, { waitUntil: 'networkidle0' })
await new Promise((r) => setTimeout(r, 2500))
await page.screenshot({ path: `${out}-rm-top.png` })
const seen = []
let noRing = []
for (let i = 0; i < 60; i++) {
  await page.keyboard.press('Tab'); await new Promise((r) => setTimeout(r, 260))
  const f = await page.evaluate(() => {
    const e = document.activeElement
    if (!e || e === document.body) return null
    const cs = getComputedStyle(e)
    const r = e.getBoundingClientRect()
    const ring = (cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0) || cs.boxShadow !== 'none'
    return { tag: e.tagName.toLowerCase(), text: (e.getAttribute('aria-label') || e.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 40), ring, inView: r.bottom > 0 && r.top < innerHeight && r.width > 0 }
  })
  if (!f) break
  const key = f.tag + ':' + f.text
  if (seen.includes(key)) break
  seen.push(key)
  if (!f.ring || !f.inView) noRing.push(`${key} ring=${f.ring} inView=${f.inView}`)
  if (i === 0) await page.screenshot({ path: `${out}-focus-first.png` })
}
const vids = await page.evaluate(() => [...document.querySelectorAll('video')].map((v) => `${v.src || v.currentSrc || '(none)'} paused=${v.paused}`))
console.log('focus order:\n ' + seen.join('\n '))
console.log('problems:\n ' + (noRing.join('\n ') || 'none'))
console.log('videos:', vids.length ? vids.join('\n ') : 'none')
console.log('errors:', logs.length ? logs.join('\n ') : 'none')
await browser.close()
