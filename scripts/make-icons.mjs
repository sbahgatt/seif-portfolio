// Favicon PNG, Apple touch icon and the link-preview images, with the installed Chrome: og.jpg for the career
// version, og-business.jpg for the business version.
// The preview image uses the Ramses bust (my own render), never client work. Needs `npm run directions` (port 5190).
import puppeteer from 'puppeteer-core'
import { readFileSync, statSync } from 'node:fs'

const browser = await puppeteer.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new',
  args: ['--ignore-gpu-blocklist', '--enable-gpu-rasterization', '--hide-scrollbars'],
})
const page = await browser.newPage()

// icons: the favicon SVG drawn at each size (the touch icon gets a full-bleed square, iOS rounds it itself)
const svg = readFileSync('public/favicon.svg', 'utf8')
for (const [file, size, bleed] of [['public/favicon.png', 96, false], ['public/apple-touch-icon.png', 180, true]]) {
  await page.setViewport({ width: size, height: size, deviceScaleFactor: 1 })
  const body = bleed ? svg.replace('rx="14" fill="#2B2D32"', 'fill="#2B2D32"') : svg
  await page.setContent(`<html><body style="margin:0;background:transparent">${body.replace('<svg ', `<svg width="${size}" height="${size}" `)}</body></html>`)
  await page.screenshot({ path: file, omitBackground: !bleed })
}

// og.jpg: the bust on the right, name and line on the left, same grey and type as the site
await page.setViewport({ width: 1200, height: 630, deviceScaleFactor: 1 })
await page.goto('http://localhost:5190/ramses/?render&dist=10.6&pol=84&ty=-0.12&offx=0.25&step=0.02', { waitUntil: 'networkidle0' })
await page.waitForFunction('window.__ready === true && typeof window.__frame === "function"', { timeout: 60000 })
// t = 13.6 keeps the idle scan line below the frame
await page.evaluate(() => window.__frame(13.6, 1, 24))
const font = (f) => 'data:font/woff2;base64,' + readFileSync(`node_modules/@fontsource-variable/${f}`).toString('base64')
const FD = font('funnel-display/files/funnel-display-latin-wght-normal.woff2'), FS = font('funnel-sans/files/funnel-sans-latin-wght-normal.woff2')
await page.evaluate((FD, FS) => {
  const css = `
  @font-face { font-family: FD; src: url(${FD}) format('woff2'); font-weight: 300 800; }
  @font-face { font-family: FS; src: url(${FS}) format('woff2'); font-weight: 300 800; }
  .og { position: fixed; left: 72px; top: 0; bottom: 0; width: 560px; display: flex; flex-direction: column; justify-content: center; color: #F3F3F1; }
  .og h1 { margin: 0; font: 640 112px/0.9 FD; letter-spacing: -0.045em; }
  .og p { margin: 30px 0 0; font: 500 27px/1.35 FS; color: #E4E5E7; max-width: 30ch; }
  .og .seam { width: 120px; height: 3px; margin-top: 34px; background: #F23DBE; box-shadow: 0 0 14px #F23DBE; }
  .og small { margin-top: 18px; font: 500 19px/1.4 FS; color: #C3C6CC; }`
  const st = document.createElement('style'); st.textContent = css; document.head.append(st)
  const d = document.createElement('div'); d.className = 'og'
  document.body.append(d)
}, FD, FS)
const OG = [
  ['public/og.jpg', 'Websites, apps and AI agents, where technology meets business.', 'Portfolio and CV, open to an internship and a master’s in 2027'],
  ['public/og-business.jpg', 'Websites, apps and AI agents for brands, where technology meets business.', 'Ramses, my personal AI agent'],
]
for (const [file, line, small] of OG) {
  await page.evaluate((line, small) => {
    document.querySelector('.og').innerHTML = `<h1>Seif<br>Bahgat</h1><p>${line}</p><span class="seam"></span><small>${small}</small>`
  }, line, small)
  await page.evaluate(() => document.fonts.ready)
  await new Promise((r) => setTimeout(r, 400))
  await page.screenshot({ path: file, type: 'jpeg', quality: 86 })
}
await browser.close()
for (const f of ['public/favicon.png', 'public/apple-touch-icon.png', ...OG.map((o) => o[0])]) console.log(f, Math.round(statSync(f).size / 1024) + ' KB')
