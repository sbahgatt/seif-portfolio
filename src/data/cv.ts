// About Seif, for the home page and /cv. Only facts Seif gave: checked with him on 7 Dec 2026, then merged with his own
// CV on 8 Dec 2026. Where the two disagreed, his 7 Dec answers win (Lyon, MARAKEZ in July 2026, Spanish B1–B2).
import type { Slug, T } from './projects'

export const ROLE: T = {
  en: 'I design and build websites, apps and AI agents for brands, where technology meets business.',
  fr: 'Je conçois et développe des sites, des applis et des agents IA pour les marques, là où la technologie rencontre le business.',
}

/** The line under the name on the CV. */
export const TITLE: T = {
  en: 'Developer: websites, apps and AI agents',
  fr: 'Développeur : sites, applis et agents IA',
}

/** The short profile at the top of the CV. */
export const PROFILE: T = {
  en: 'Final-year computer science student at Université Lumière Lyon 2. I build fast websites, apps and AI agents, from design and motion to performance and SEO. Salesforce development experience and a marketing and business background: I turn real needs into working products.',
  fr: 'Étudiant en dernière année d’informatique à l’Université Lumière Lyon 2. Je construis des sites, des applis et des agents IA rapides, du design et du mouvement jusqu’à la performance et au SEO. Une expérience en développement Salesforce et un parcours en marketing et business : je transforme de vrais besoins en produits qui fonctionnent.',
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

const CAIRO: T = { en: 'Cairo', fr: 'Le Caire' }

/** Newest first. At RVRS Seif did marketing; never call it "head of marketing" (Seif, 8 Dec 2026). */
export const EXPERIENCE: { org: string; where: T; role: T; when: T; points: T[] }[] = [
  {
    org: 'RVRS',
    where: CAIRO,
    role: { en: 'Marketing, then website and app', fr: 'Marketing, puis site et appli' },
    when: { en: 'From July 2025', fr: 'Depuis juillet 2025' },
    points: [
      {
        en: 'Marketing: brand strategy, events and campaigns in Cairo and Sahel.',
        fr: 'Marketing : stratégie de marque, événements et campagnes au Caire et à Sahel.',
      },
      { en: 'Produced and filmed ads and promotional content.', fr: 'Production et tournage de publicités et de contenus promotionnels.' },
      { en: 'Then designed and built its website and app (see Projects).', fr: 'Puis conception et développement du site et de l’appli (voir Projets).' },
    ],
  },
  {
    org: 'MARAKEZ',
    where: CAIRO,
    role: { en: 'Real Estate Ambassador', fr: 'Ambassadeur immobilier' },
    when: { en: 'July 2026', fr: 'Juillet 2026' },
    points: [
      {
        en: 'Presented the Ramla and District 5 projects to prospective clients.',
        fr: 'Présentation des projets Ramla et District 5 à des clients potentiels.',
      },
    ],
  },
  {
    org: 'CloudzLab',
    where: CAIRO,
    role: { en: 'Software Development Intern, Salesforce', fr: 'Stagiaire en développement logiciel, Salesforce' },
    when: { en: 'June 2026', fr: 'Juin 2026' },
    points: [
      {
        en: 'Built custom Salesforce solutions in Apex and JavaScript: custom objects, workflows, and automations with Flow and Process Builder.',
        fr: 'Solutions Salesforce sur mesure en Apex et JavaScript : objets personnalisés, workflows et automatisations avec Flow et Process Builder.',
      },
      { en: 'Turned business needs into CRM automations, built and tested.', fr: 'Besoins métier traduits en automatisations CRM, puis testées.' },
      {
        en: 'Studied enterprise architecture, object relationships, and when to choose low-code or pro-code.',
        fr: 'Étude de l’architecture d’entreprise, des relations entre objets et du choix entre low-code et pro-code.',
      },
    ],
  },
  {
    org: 'Lucky One',
    where: { en: 'Cairo, fintech', fr: 'Le Caire, fintech' },
    role: { en: 'Technical Analysis & Business Development Intern', fr: 'Stagiaire en analyse technique et développement commercial' },
    when: { en: 'June–July 2025', fr: 'Juin–juillet 2025' },
    points: [
      { en: 'Applied C++ to technical-analysis work.', fr: 'Programmation C++ appliquée à l’analyse technique.' },
      {
        en: 'Found partnership opportunities through market and competitor research.',
        fr: 'Partenariats repérés par études de marché et analyse concurrentielle.',
      },
      {
        en: 'Supported stakeholder communication and negotiations.',
        fr: 'Participation aux échanges avec les partenaires et aux négociations.',
      },
    ],
  },
  {
    org: 'Alexandria Restaurant',
    where: { en: 'Lyon', fr: 'Lyon' },
    role: { en: 'Lead waiter and multi-role staff', fr: 'Chef de rang et polyvalent' },
    when: { en: '2024–2025', fr: '2024–2025' },
    points: [],
  },
]

/** The projects on the CV, in this order. Without points, the CV shows the project's one-line summary. */
export const CV_PROJECTS: { slug: Slug; points: T[] }[] = [
  {
    slug: 'rvrs',
    points: [
      {
        en: 'Bilingual English and Arabic site for a burger, coffee and music brand in Egypt: menu, branches, events and ordering.',
        fr: 'Site bilingue anglais et arabe pour une marque de burgers, de café et de musique en Égypte : menu, adresses, événements et commande.',
      },
      {
        en: 'A 3D counter coded from scratch in WebGL2, and music made live in the browser.',
        fr: 'Comptoir 3D codé de zéro en WebGL2, musique générée dans le navigateur.',
      },
      {
        en: 'Mobile Lighthouse: performance from 49 to 82, 100 in accessibility and SEO.',
        fr: 'Lighthouse mobile : performance de 49 à 82, 100 en accessibilité et SEO.',
      },
      {
        en: 'Easy to update: all menu and branch content lives in one data file. The app is in progress (Expo, React Native).',
        fr: 'Facile à mettre à jour : tout le menu et les adresses tiennent dans un seul fichier. L’appli est en cours (Expo, React Native).',
      },
    ],
  },
  {
    slug: 'ramses',
    points: [
      {
        en: 'My AI assistant, used every day through a private Telegram bot.',
        fr: 'Mon assistant IA, utilisé chaque jour via un bot Telegram privé.',
      },
      {
        en: 'Logs training, spending and tasks from plain messages into a database, and answers questions from that data.',
        fr: 'Enregistre entraînements, dépenses et tâches à partir de simples messages, et répond à partir de ces données.',
      },
      {
        en: 'Remembers new facts across restarts and writes first: a morning plan, a weekly review and on-time reminders.',
        fr: 'Retient les nouvelles informations et écrit en premier : plan du matin, bilan de la semaine, rappels.',
      },
    ],
  },
  { slug: 'byzahdeh', points: [] },
]

export const EDUCATION: { school: string; what: T; when: T; coursework?: T }[] = [
  {
    school: 'Université Lumière Lyon 2',
    what: { en: 'Dual degree: Computer Science major, Information & Communication minor, final year', fr: 'Double diplôme : majeure informatique, mineure information et communication, dernière année' },
    when: { en: 'Graduating in July 2027', fr: 'Diplôme en juillet 2027' },
    coursework: {
      en: 'Databases and SQL, data analysis, artificial intelligence, information systems, programming',
      fr: 'Bases de données et SQL, analyse de données, intelligence artificielle, systèmes d’information, programmation',
    },
  },
  {
    school: 'Lycée Albert Camus',
    what: { en: 'French baccalaureate', fr: 'Baccalauréat français' },
    when: { en: 'Obtained in 2024', fr: 'Obtenu en 2024' },
  },
]

/** level shows on the CV; inline levels also show in the sentence on the home page. */
export const LANGUAGES: { name: T; level: T; inline?: true }[] = [
  { name: { en: 'Arabic', fr: 'Arabe' }, level: { en: 'native', fr: 'langue maternelle' } },
  { name: { en: 'English', fr: 'Anglais' }, level: { en: 'fluent', fr: 'courant' } },
  { name: { en: 'French', fr: 'Français' }, level: { en: 'fluent', fr: 'courant' } },
  { name: { en: 'Spanish', fr: 'Espagnol' }, level: { en: 'B1–B2', fr: 'B1-B2' }, inline: true },
]

/** Skills, from Seif’s CV. */
export const SKILLS: { group: T; items: (string | T)[] }[] = [
  { group: { en: 'Programming', fr: 'Programmation' }, items: ['Python', 'JavaScript', 'TypeScript', 'Apex', 'C', 'C++', 'SQL', 'HTML', 'CSS'] },
  {
    group: { en: 'Web and apps', fr: 'Web et applis' },
    items: [
      'React', 'React Native (Expo)', 'Vite', 'three.js', 'WebGL', 'GSAP', 'Web Audio API',
      { en: 'responsive and right-to-left layouts', fr: 'mises en page responsives et de droite à gauche' },
      { en: 'accessibility', fr: 'accessibilité' }, 'SEO', 'Lighthouse', { en: 'Git and GitHub', fr: 'Git et GitHub' },
    ],
  },
  {
    group: { en: 'AI', fr: 'IA' },
    items: [
      { en: 'AI agents', fr: 'agents IA' }, { en: 'LLM APIs', fr: 'API de LLM' }, 'prompt engineering',
      'ChatGPT', 'Perplexity', 'Notion AI', 'Midjourney', 'Higgsfield', { en: 'n8n (automation)', fr: 'n8n (automatisation)' },
    ],
  },
  {
    group: { en: 'Business and data', fr: 'Business et données' },
    items: [
      'Salesforce CRM (Flow, Process Builder)', { en: 'CRM automation', fr: 'automatisation CRM' },
      { en: 'market and competitor research', fr: 'études de marché et de la concurrence' },
      { en: 'technical analysis', fr: 'analyse technique' }, { en: 'data interpretation', fr: 'interprétation de données' },
      { en: 'database design', fr: 'conception de bases de données' }, 'Excel',
      { en: 'marketing campaigns', fr: 'campagnes marketing' }, { en: 'client presentations', fr: 'présentations clients' },
    ],
  },
]

export const ACTIVITIES: T[] = [
  { en: 'Advanced squash player.', fr: 'Joueur de squash de niveau avancé.' },
  {
    en: 'At school: class committee (2022–24) and fundraising committee (2023–24); designed the senior class uniform (2023); organised a football tournament (2023) and the End of Year Ball (2024).',
    fr: 'Au lycée : comité de classe (2022-2024) et comité de collecte de fonds (2023-2024) ; conception de l’uniforme de promotion (2023) ; organisation d’un tournoi de football (2023) et du bal de fin d’année (2024).',
  },
]
