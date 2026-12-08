import type { Lang, T } from './data/projects'

export const t = (x: T, l: Lang) => x[l]

export const paths = {
  home: (l: Lang) => (l === 'en' ? '/' : '/fr/'),
  project: (l: Lang, slug: string) => (l === 'en' ? `/work/${slug}/` : `/fr/projets/${slug}/`),
  cv: (l: Lang) => (l === 'en' ? '/cv/' : '/fr/cv/'),
}

const S = {
  skip: { en: 'Skip to content', fr: 'Aller au contenu' },
  navLabel: { en: 'Main', fr: 'Principale' },
  work: { en: 'Work', fr: 'Projets' },
  about: { en: 'About', fr: 'Parcours' },
  services: { en: 'Services', fr: 'Services' },
  cv: { en: 'CV', fr: 'CV' },
  contact: { en: 'Contact', fr: 'Contact' },
  langSwitch: { en: 'FR', fr: 'EN' },
  langSwitchLabel: { en: 'FR, lire en français', fr: 'EN, read in English' },
  seeWork: { en: 'See the work', fr: 'Voir les projets' },
  contactMe: { en: 'Contact me', fr: 'Me contacter' },
  footer: { en: 'Designed and built by Seif Bahgat.', fr: 'Conçu et développé par Seif Bahgat.' },
  // hero steps
  steps: { en: 'How I work', fr: 'Ma méthode' },
  brief: { en: 'Brief', fr: 'Brief' },
  briefWhat: { en: 'What it has to do, and for whom', fr: 'Ce qu’il doit faire, et pour qui' },
  design: { en: 'Design', fr: 'Design' },
  designWhat: { en: 'Layout, type and motion', fr: 'Mise en page, typo et mouvement' },
  build: { en: 'Build', fr: 'Build' },
  buildWhat: { en: 'Code, 3D and content', fr: 'Code, 3D et contenu' },
  ship: { en: 'Ship', fr: 'Mise en ligne' },
  shipWhat: { en: 'Fast, tested, online', fr: 'Rapide, testé, en ligne' },
  // work
  workTitle: { en: 'Three projects, each built from a brief', fr: 'Trois projets, chacun né d’un brief' },
  workIntro: {
    en: 'Each one started with a real problem. Scroll, and each one is built in front of you.',
    fr: 'Chacun est parti d’un vrai problème. Faites défiler : chacun se construit sous vos yeux.',
  },
  openCase: { en: 'Open the case study', fr: 'Voir l’étude de cas' },
  // ramses glyphs
  glyphsLabel: { en: 'What Ramses does', fr: 'Ce que fait Ramses' },
  // case study
  allWork: { en: 'All work', fr: 'Tous les projets' },
  problem: { en: 'The problem', fr: 'Le problème' },
  did: { en: 'What I did', fr: 'Ce que j’ai fait' },
  stack: { en: 'Built with', fr: 'Technologies' },
  year: { en: 'Year', fr: 'Année' },
  status: { en: 'Status', fr: 'Statut' },
  type: { en: 'Type', fr: 'Type' },
  inAction: { en: 'In action', fr: 'En action' },
  walkthrough: { en: 'Walkthrough', fr: 'Visite guidée' },
  beforeAfter: { en: 'Before and after', fr: 'Avant, après' },
  before: { en: 'Before', fr: 'Avant' },
  after: { en: 'After', fr: 'Après' },
  dragCompare: { en: 'Drag to compare', fr: 'Glissez pour comparer' },
  compareLabel: { en: 'Before and after slider', fr: 'Curseur avant, après' },
  numbers: { en: 'Measured', fr: 'Mesuré' },
  result: { en: 'Result', fr: 'Résultat' },
  next: { en: 'What’s next', fr: 'La suite' },
  nextProject: { en: 'Next project', fr: 'Projet suivant' },
  howItWorks: { en: 'How one message is handled', fr: 'Le parcours d’un message' },
  exampleChat: { en: 'Example chat', fr: 'Exemple de conversation' },
  // cv
  printCv: { en: 'Print or save as PDF', fr: 'Imprimer ou enregistrer en PDF' },
  downloadCv: { en: 'Download the PDF', fr: 'Télécharger le PDF' },
  experience: { en: 'Experience', fr: 'Expérience' },
  education: { en: 'Education', fr: 'Formation' },
  languages: { en: 'Languages', fr: 'Langues' },
  skills: { en: 'Skills', fr: 'Compétences' },
  activities: { en: 'Activities', fr: 'Activités' },
  coursework: { en: 'Coursework', fr: 'Enseignements' },
  projects: { en: 'Projects', fr: 'Projets' },
  lookingFor: { en: 'Looking for', fr: 'Recherche' },
  // contact
  email: { en: 'Email', fr: 'E-mail' },
  linkedin: { en: 'LinkedIn', fr: 'LinkedIn' },
  github: { en: 'GitHub', fr: 'GitHub' },
  phone: { en: 'Phone', fr: 'Téléphone' },
  toAdd: { en: 'to add', fr: 'à ajouter' },
} satisfies Record<string, T>

export type Key = keyof typeof S
export const s = (k: Key, l: Lang) => S[k][l]
