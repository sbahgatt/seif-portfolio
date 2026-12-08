// The printable CV pages as A4 PDFs, from the dev server (npm run dev, port 5200).
import puppeteer from 'puppeteer-core'
import { statSync } from 'node:fs'

const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new' })
const BASE = process.env.CV_BASE || 'http://localhost:5200' // or a production preview, e.g. http://localhost:5201
const page = await browser.newPage()
for (const [path, out] of [['/cv/', 'public/seif-bahgat-cv.pdf'], ['/fr/cv/', 'public/seif-bahgat-cv-fr.pdf']]) {
  await page.goto(`${BASE}${path}`, { waitUntil: 'networkidle0' })
  await page.evaluate(() => document.fonts.ready)
  await page.emulateMediaType('print')
  await page.pdf({ path: out, format: 'A4', printBackground: true, preferCSSPageSize: true, tagged: true })
  if (process.argv.includes('--png')) await page.screenshot({ path: out.replace('public/', 'docs/shots/site/').replace('.pdf', '.png'), fullPage: true })
  console.log(out, Math.round(statSync(out).size / 1024) + ' KB')
}
await browser.close()
