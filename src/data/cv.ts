// About Seif, for the home page and /cv. Only facts Seif gave; checked with him on 7 Dec 2026.
import type { T } from './projects'

export const ROLE: T = {
  en: 'I design and build websites, apps and AI agents for brands, where technology meets business.',
  fr: 'Je conçois et développe des sites, des applis et des agents IA pour les marques, là où la technologie rencontre le business.',
}

/** Career version and CV only (Seif, 7 Dec 2026). Never shown on the business version. */
export const OPEN_TO: T = {
  en: 'Looking for a tech and business internship from late April 2027, ideally in Paris, then a master’s from September 2027, full-time or in alternance.',
  fr: 'Je cherche un stage tech et business à partir de fin avril 2027, idéalement à Paris, puis un master dès septembre 2027, en formation initiale ou en alternance.',
}

/** The same, as a short list for the About section of the career version. */
export const LOOKING_FOR: { what: T; when: T; note: T }[] = [
  {
    what: { en: 'Internship', fr: 'Stage' },
    when: { en: 'From late April 2027', fr: 'Dès fin avril 2027' },
    note: { en: 'Tech and business, ideally in Paris', fr: 'Tech et business, idéalement à Paris' },
  },
  {
    what: { en: 'Master’s', fr: 'Master' },
    when: { en: 'From September 2027', fr: 'Dès septembre 2027' },
    note: { en: 'Full-time', fr: 'En formation initiale' },
  },
  {
    what: { en: 'Alternance', fr: 'Alternance' },
    when: { en: 'From September 2027', fr: 'Dès septembre 2027' },
    note: { en: 'A work-study master’s, with a company that takes me on as an apprentice', fr: 'Un master en alternance, avec une entreprise qui m’accueille en apprentissage' },
  },
]

export const EXPERIENCE: { org: string; where: T; role: T; when: T; what?: T }[] = [
  {
    org: 'RVRS',
    where: { en: 'Egypt', fr: 'Égypte' },
    role: { en: 'Marketing, then website and app', fr: 'Marketing, puis site et appli' },
    when: { en: 'From July 2025', fr: 'Depuis juillet 2025' },
    what: {
      en: 'Campaigns, events and filming ads, then designing and building the brand’s website and app.',
      fr: 'Campagnes, événements et tournage de publicités, puis conception et développement du site et de l’appli de la marque.',
    },
  },
  {
    org: 'MARAKEZ',
    where: { en: 'Egypt', fr: 'Égypte' },
    role: { en: 'Real Estate Ambassador', fr: 'Ambassadeur immobilier' },
    when: { en: 'July 2026', fr: 'Juillet 2026' },
  },
  {
    org: 'CloudzLab',
    where: { en: 'Egypt', fr: 'Égypte' },
    role: { en: 'Software Development Intern', fr: 'Stagiaire en développement logiciel' },
    when: { en: 'June–August 2026', fr: 'Juin–août 2026' },
  },
  {
    org: 'Lucky One',
    where: { en: 'Egypt, fintech', fr: 'Égypte, fintech' },
    role: { en: 'Technical Analysis & Business Development Intern', fr: 'Stagiaire en analyse technique et développement commercial' },
    when: { en: 'August–December 2025', fr: 'Août–décembre 2025' },
  },
  {
    org: 'Alexandria Restaurant',
    where: { en: 'Lyon', fr: 'Lyon' },
    role: { en: 'Lead waiter and multi-role staff', fr: 'Chef de rang et polyvalent' },
    when: { en: '2024–2025', fr: '2024–2025' },
  },
]

export const EDUCATION: { school: string; what: T; when: T }[] = [
  {
    school: 'Université Lumière Lyon 2',
    what: { en: 'Dual degree: Computer Science major, Information & Communication minor, final year', fr: 'Double diplôme : majeure informatique, mineure information et communication, dernière année' },
    when: { en: 'Graduating summer 2027', fr: 'Diplôme à l’été 2027' },
  },
]

export const LANGUAGES: T[] = [
  { en: 'French', fr: 'Français' },
  { en: 'English', fr: 'Anglais' },
  { en: 'Arabic', fr: 'Arabe' },
  { en: 'Spanish (B1–B2)', fr: 'Espagnol (B1-B2)' },
]

/** What he has used in the projects on this site. */
export const TOOLS: { group: T; items: (string | T)[] }[] = [
  { group: { en: 'AI', fr: 'IA' }, items: [{ en: 'AI agents', fr: 'agents IA' }, { en: 'LLM APIs', fr: 'API de LLM' }] },
  { group: { en: 'Web and apps', fr: 'Web et applis' }, items: ['TypeScript', 'React', 'React Native (Expo)', { en: 'three.js and WebGL', fr: 'three.js et WebGL' }, 'GSAP', 'Python'] },
  { group: { en: 'Business', fr: 'Business' }, items: [{ en: 'Marketing campaigns', fr: 'Campagnes marketing' }, { en: 'Business development', fr: 'développement commercial' }, 'Salesforce'] },
]

