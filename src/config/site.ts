// Everything about the site that Seif may want to change lives here.
import { readFileSync } from 'node:fs'

/**
 * hidden: the CV link phase. Every page is noindex, robots.txt blocks everything, no sitemap.
 * launched: for the real domain. Set SITE_MODE=launched when building (see LAUNCH-CHECKLIST.md).
 */
export const MODE: 'hidden' | 'launched' = process.env.SITE_MODE === 'launched' ? 'launched' : 'hidden'

/**
 * Two versions of the same site, each with its own link (see the README). Set SITE_AUDIENCE when building.
 * career (default): recruiters, schools and alternance. It has the CV and says what Seif is looking for.
 * business: companies Seif builds for. No CV, no studies; "Start a project" instead.
 */
export const AUDIENCE: 'career' | 'business' = process.env.SITE_AUDIENCE === 'business' ? 'business' : 'career'
export const CAREER = AUDIENCE === 'career'

/**
 * Each version's address. The career one is printed on the CV: it must never change once a CV has been sent.
 * Both to confirm when the Netlify sites are created (LAUNCH-CHECKLIST.md). SITE_URL, if set, wins.
 */
const URLS = { career: 'https://seifbahgat.netlify.app', business: 'https://seifbahgat-work.netlify.app' }
export const SITE_URL = (process.env.SITE_URL || URLS[AUDIENCE]).replace(/\/$/, '')

export const PERSON = {
  name: 'Seif Bahgat',
  first: 'Seif',
  last: 'Bahgat',
}

/**
 * The phone number stays out of the public repository: it is read from contact.local.json, which is never committed
 * ({ "phone": "+33 6 00 00 00 00" }). Without that file, no number is shown.
 */
const LOCAL: { phone?: string } = (() => {
  try { return JSON.parse(readFileSync('contact.local.json', 'utf8')) } catch { return {} }
})()

/** Contact details, shown in the contact section and on the CV. An empty value shows as "to add". */
export const CONTACT = {
  email: 'seifobahgat1@gmail.com',
  linkedin: 'https://www.linkedin.com/in/seif-bahgat-418b33369', // full URL, no trailing slash
  github: 'https://github.com/sbahgatt',
  phone: LOCAL.phone || '', // with country code, from contact.local.json
}

export const COLORS = {
  viewportHi: '#4B4E55',
  viewportLo: '#2B2D32',
  text: '#F3F3F1',
  muted: '#BEC1C7',
  accent: '#F23DBE',
  accentHi: '#FF62D2',
  ink: '#16171A',
  clay: '#B9BBC0',
  clayDark: '#8E9097',
}
