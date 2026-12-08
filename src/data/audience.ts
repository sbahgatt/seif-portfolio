// The words that differ between the two versions of the site (see the README). Everything else is shared.
// Career: recruiters, schools and alternance. Business: companies Seif builds for (no CV, no studies, no prices).
import { CONTACT } from '../config/site'
import type { Lang, T } from './projects'

/** Business: the line under the hero buttons, in place of what Seif is looking for. */
export const BASED: T = {
  en: 'Based in Lyon. I work in English, French and Arabic.',
  fr: 'Basé à Lyon. Je travaille en français, en anglais et en arabe.',
}

export const START: T = { en: 'Start a project', fr: 'Démarrer un projet' }

/** Business: the About section becomes the three things Seif builds, each with the projects that show it. */
export const SERVICES: { name: T; text: T; proof: { slug: string; note?: T }[] }[] = [
  {
    name: { en: 'Websites', fr: 'Sites web' },
    text: {
      en: 'Sites built from your brand’s own world, with 3D and motion, and fast on phones.',
      fr: 'Des sites construits à partir de l’univers de votre marque, avec de la 3D et du mouvement, et rapides sur téléphone.',
    },
    proof: [
      { slug: 'rvrs' },
      { slug: 'byzahdeh', note: { en: 'pitch', fr: 'pitch' } },
      { slug: 'milk-and-pug', note: { en: 'concept', fr: 'concept' } },
    ],
  },
  {
    name: { en: 'Apps', fr: 'Applis' },
    text: {
      en: 'What your customers use on their phone: booking a table, ordering, your brand’s own app.',
      fr: 'Ce que vos clients utilisent sur leur téléphone : réserver une table, commander, l’appli de votre marque.',
    },
    proof: [
      { slug: 'rvrs', note: { en: 'app in progress', fr: 'appli en cours' } },
      { slug: 'milk-and-pug', note: { en: 'table booking, concept', fr: 'réservation, concept' } },
    ],
  },
  {
    name: { en: 'AI agents', fr: 'Agents IA' },
    text: {
      en: 'Assistants that plan, remind and answer, running on their own server around the clock.',
      fr: 'Des assistants qui planifient, rappellent et répondent, sur leur propre serveur, jour et nuit.',
    },
    proof: [{ slug: 'ramses', note: { en: 'live, used daily', fr: 'en ligne, utilisé chaque jour' } }],
  },
]

export const WHO: T = {
  en: 'I’m Seif, born in Alexandria and based in Lyon. Before I built RVRS’s website, I ran its marketing, so I build with the business in mind.',
  fr: 'Je suis Seif, né à Alexandrie et basé à Lyon. Avant de construire le site de RVRS, je m’occupais de son marketing : je construis en pensant au business.',
}

/** "Start a project": an email to Seif with six short questions. It asks; it never shows a price. */
const BRIEF = {
  en: {
    subject: 'New project',
    body: `Hi Seif,

1. Company or brand:
2. What you need (a website, an app, an AI agent, something else):
3. What it has to achieve:
4. Who it is for:
5. When you would like it live:
6. Links (your current site, Instagram):

Budget, if you have one in mind (optional):
`,
  },
  fr: {
    subject: 'Nouveau projet',
    body: `Bonjour Seif,

1. Entreprise ou marque :
2. Ce qu’il vous faut (un site, une appli, un agent IA, autre chose) :
3. Ce qu’il doit accomplir :
4. Pour qui :
5. Mise en ligne souhaitée :
6. Liens (site actuel, Instagram) :

Budget, si vous en avez un en tête (facultatif) :
`,
  },
}

export const startHref = (l: Lang) =>
  `mailto:${CONTACT.email}?subject=${encodeURIComponent(BRIEF[l].subject)}&body=${encodeURIComponent(BRIEF[l].body.replace(/\n/g, '\r\n'))}`
