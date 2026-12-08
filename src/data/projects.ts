// The four projects. Only real facts: no invented numbers or results.
// Each text has an English and a French version.

export type Lang = 'en' | 'fr'
export type T = { en: string; fr: string }
export type Slug = 'ramses' | 'rvrs' | 'byzahdeh' | 'milk-and-pug'

export type Project = {
  slug: Slug
  name: string
  status: 'live' | 'soon' | 'pitch'
  statusText: T
  kind: T
  year: string
  line: T
  problem: T
  did: T[]
  stack: string[]
  before?: { intro: T; fixed: T[] }
  numbers?: { label: T; from?: number; to: number; unit?: string; better: 'up' | 'down' }[]
  numbersNote?: T
  extra?: { title: T; text: T; status: T }
  result: T
  next: T
  note?: T
}

export const PROJECTS: Project[] = [
  {
    slug: 'ramses',
    name: 'Ramses',
    status: 'live',
    statusText: { en: 'Live, used daily', fr: 'En service, utilisé chaque jour' },
    kind: { en: 'Personal AI agent', fr: 'Agent IA personnel' },
    year: '2026',
    line: {
      en: 'My personal AI agent. It plans my days, keeps me on track and runs 24/7 on my own server in Paris.',
      fr: 'Mon agent IA personnel. Il planifie mes journées, me garde sur les rails et tourne 24 h/24 sur mon propre serveur à Paris.',
    },
    problem: {
      en: 'Studies, training, client projects and planning, all at the same time. To-do apps only know what you type into them. I wanted an assistant that comes to me first, remembers what matters and acts on it.',
      fr: 'Les études, le sport, les projets clients et l’organisation, tout en même temps. Une appli de tâches ne sait que ce qu’on y tape. Je voulais un assistant qui vienne à moi le premier, retienne ce qui compte et agisse.',
    },
    did: [
      {
        en: 'An agent loop in Python: an AI model reads the message, chooses among 10 tools, runs them and repeats, up to 6 rounds, before it answers.',
        fr: 'Une boucle d’agent en Python : un modèle d’IA lit le message, choisit parmi 10 outils, les lance et recommence, jusqu’à 6 tours, avant de répondre.',
      },
      {
        en: 'Tools on a SQLite database for tasks, training and reminders, plus a long-term memory that survives restarts.',
        fr: 'Des outils sur une base SQLite pour les tâches, l’entraînement et les rappels, plus une mémoire à long terme qui survit aux redémarrages.',
      },
      {
        en: 'It reaches out first: a plan every morning at 08:00, a weekly review every Sunday at 18:00 (three questions, then the week’s top three priorities), and reminders checked every minute.',
        fr: 'Il prend les devants : un plan chaque matin à 8 h, un bilan chaque dimanche à 18 h (trois questions, puis les trois priorités de la semaine) et des rappels vérifiés chaque minute.',
      },
      {
        en: 'A private Telegram bot, locked to my chat. Prompt caching is on, and every call gets a cost estimate.',
        fr: 'Un bot Telegram privé, verrouillé sur ma conversation. La mise en cache des prompts est activée et chaque appel reçoit une estimation de coût.',
      },
      {
        en: 'Runs 24/7 on my own cloud server: Vultr, Paris, Ubuntu.',
        fr: 'Il tourne 24 h/24 sur mon propre serveur cloud : Vultr, Paris, Ubuntu.',
      },
    ],
    stack: ['Python', 'LLM API', 'Telegram bot', 'SQLite', 'Vultr, Ubuntu'],
    result: {
      en: 'Live, and I use it every day.',
      fr: 'En service, et je m’en sers chaque jour.',
    },
    next: {
      en: 'Connecting my calendar and Gmail, so it can plan around real events and draft replies.',
      fr: 'Le brancher à mon agenda et à Gmail, pour qu’il planifie autour des vrais rendez-vous et prépare des réponses.',
    },
    note: {
      en: 'The chat shown here is an example. Ramses’ real conversations and memory stay private.',
      fr: 'La conversation montrée ici est un exemple. Les vraies conversations et la mémoire de Ramses restent privées.',
    },
  },
  {
    slug: 'rvrs',
    name: 'RVRS',
    status: 'soon',
    statusText: { en: 'Launching soon', fr: 'Lancement bientôt' },
    kind: { en: 'Website and app', fr: 'Site et appli' },
    year: '2025–2026',
    line: {
      en: 'Website and app for RVRS: smash burgers, speciality coffee and music in NewGiza and Sahel, Egypt.',
      fr: 'Site et appli pour RVRS : smash burgers, café de spécialité et musique à NewGiza et Sahel, en Égypte.',
    },
    problem: {
      en: 'RVRS had Instagram and Talabat, but no website. The brand is burgers, brews and beats, so the site had to feel like the place, work in English and Arabic, and be easy on a phone held in one hand.',
      fr: 'RVRS avait Instagram et Talabat, mais pas de site. La marque, c’est burgers, cafés et musique : le site devait donner la sensation du lieu, fonctionner en anglais et en arabe, et se prendre en main d’une seule main sur un téléphone.',
    },
    did: [
      {
        en: 'A custom React site built like a vinyl record: Side A for the food in brushed steel, Side B for the coffee in a night look with orange print.',
        fr: 'Un site React sur mesure pensé comme un vinyle : face A pour la cuisine en acier brossé, face B pour le café dans une ambiance de nuit imprimée en orange.',
      },
      {
        en: 'A 3D counter in about 3,460 lines of hand-written WebGL2, with no 3D library. Drag it to turn it; tap a dish and it comes apart into labelled layers.',
        fr: 'Un comptoir en 3D écrit à la main en WebGL2, environ 3 460 lignes, sans bibliothèque 3D. On le fait tourner du doigt ; on touche un plat et il se décompose en couches légendées.',
      },
      {
        en: 'A receipt menu that prints line by line: 17 sections, 92 items, with Cairo and Sahel prices.',
        fr: 'Un menu en ticket de caisse qui s’imprime ligne à ligne : 17 rubriques, 92 articles, avec les prix du Caire et de Sahel.',
      },
      {
        en: 'Full English and Egyptian Arabic, right to left. A Spotify tracklist, Talabat ordering, and the branches laid out as tour dates.',
        fr: 'Anglais et arabe égyptien complets, de droite à gauche. Une tracklist Spotify, la commande Talabat et les adresses présentées comme des dates de tournée.',
      },
      {
        en: '“Drop the needle”: a house beat made live in the browser, so no licensed music is needed.',
        fr: '« Drop the needle » : un beat house généré en direct dans le navigateur, sans musique sous licence.',
      },
    ],
    stack: ['React 19', 'TypeScript', 'WebGL2', 'GSAP', 'Lenis', 'Vite'],
    before: {
      intro: {
        en: 'The before is my own first version, approved on 14 November. Version 2 fixed what testing showed:',
        fr: 'L’avant, c’est ma propre première version, validée le 14 novembre. La version 2 a corrigé ce que les tests ont montré :',
      },
      fixed: [
        { en: 'On phones, the navigation and the order button were out of reach.', fr: 'Sur téléphone, la navigation et le bouton de commande étaient hors de portée.' },
        { en: '422 KB of JavaScript and fonts that blocked the first paint.', fr: '422 Ko de JavaScript et des polices qui bloquaient le premier affichage.' },
        { en: 'Keyboard focus escaped the menu dialog.', fr: 'Le focus clavier s’échappait de la fenêtre du menu.' },
        { en: 'The 3D froze the page for 2.1 s at start.', fr: 'La 3D figeait la page 2,1 s au démarrage.' },
      ],
    },
    numbers: [
      { label: { en: 'Performance', fr: 'Performance' }, from: 49, to: 82, better: 'up' },
      { label: { en: 'Accessibility', fr: 'Accessibilité' }, from: 93, to: 100, better: 'up' },
      { label: { en: 'SEO', fr: 'SEO' }, from: 83, to: 100, better: 'up' },
      { label: { en: 'Total blocking time', fr: 'Temps de blocage total' }, from: 3220, to: 310, unit: 'ms', better: 'down' },
    ],
    numbersNote: {
      en: 'Lighthouse, mobile, lab test on my machine, version 1 against version 2.',
      fr: 'Lighthouse, mobile, test en laboratoire sur ma machine, version 1 contre version 2.',
    },
    extra: {
      title: { en: 'The RVRS app', fr: 'L’appli RVRS' },
      status: { en: 'In progress', fr: 'En cours' },
      text: {
        en: 'Expo and React Native, in English and Arabic. Flip the record to change the whole app, tear off your receipt to share it, a counter that tilts with the phone, and a demo loyalty card. Not in the stores yet.',
        fr: 'Expo et React Native, en anglais et en arabe. On retourne le disque pour changer toute l’appli, on détache son ticket pour le partager, un comptoir qui s’incline avec le téléphone et une carte de fidélité de démonstration. Pas encore sur les stores.',
      },
    },
    result: {
      en: 'Version 2 is online as a preview. RVRS is preparing the launch.',
      fr: 'La version 2 est en ligne en aperçu. RVRS prépare le lancement.',
    },
    next: {
      en: 'The launch, then the app.',
      fr: 'Le lancement, puis l’appli.',
    },
  },
  {
    slug: 'byzahdeh',
    name: 'ByZahdeh',
    status: 'pitch',
    statusText: { en: 'Pitch, in progress', fr: 'Proposition en cours' },
    kind: { en: 'Website', fr: 'Site web' },
    year: '2026',
    line: {
      en: 'Website pitch for a takeaway charcoal grill and butcher opening in Amman, with orders sent straight to WhatsApp.',
      fr: 'Proposition de site pour un grill au charbon à emporter et une boucherie qui ouvre à Amman, avec les commandes envoyées directement sur WhatsApp.',
    },
    problem: {
      en: 'A new grill with no website yet. In Amman, people order on WhatsApp, so the site had to make that effortless, in English and in Jordanian Arabic.',
      fr: 'Un nouveau grill, encore sans site. À Amman, on commande sur WhatsApp : le site devait rendre ça évident, en anglais comme en arabe jordanien.',
    },
    did: [
      {
        en: 'The concept, “Ignite”: one evening at the charcoal grill, from cold coals to the meal.',
        fr: 'Le concept, « Ignite » : une soirée au grill, des braises froides jusqu’au repas.',
      },
      {
        en: 'A 3D grill where a kebab cooks from raw to seared as you scroll. Drag to spin it, and the coals glow under your pointer.',
        fr: 'Un grill en 3D où une brochette passe de crue à grillée au fil du défilement. On la fait tourner du doigt et les braises rougissent sous le pointeur.',
      },
      {
        en: 'A menu by cut, grilled or marinated. Orders go straight to WhatsApp and are paid on pickup.',
        fr: 'Une carte par morceau, grillé ou mariné. Les commandes partent directement sur WhatsApp et se paient au retrait.',
      },
      {
        en: 'A gathering calculator for 2 to 60 people, a big-order form, a printable QR menu, and a fire sound that stays off until you turn it on.',
        fr: 'Un calculateur de quantités pour 2 à 60 personnes, un formulaire de grosse commande, un menu QR imprimable et un son de feu coupé par défaut.',
      },
      {
        en: 'Bilingual: English, and a full Jordanian-Arabic version, right to left.',
        fr: 'Bilingue : l’anglais, et une version complète en arabe jordanien, de droite à gauche.',
      },
    ],
    stack: ['HTML, CSS, JavaScript', 'three.js', 'GSAP', 'Lenis'],
    before: {
      intro: {
        en: 'The before is my own first prototype, from 26 November. The business had no site before.',
        fr: 'L’avant, c’est mon premier prototype, du 26 novembre. L’entreprise n’avait pas de site.',
      },
      fixed: [],
    },
    result: {
      en: 'The pitch was finished on 5 December 2026. Nothing is signed yet.',
      fr: 'La proposition a été terminée le 5 décembre 2026. Rien n’est encore signé.',
    },
    next: {
      en: 'Presenting it to ByZahdeh. Their feedback decides the rest.',
      fr: 'La présenter à ByZahdeh. Leur retour décidera de la suite.',
    },
    note: {
      en: 'The ByZahdeh logo is not my work.',
      fr: 'Le logo de ByZahdeh n’est pas de moi.',
    },
  },
  {
    slug: 'milk-and-pug',
    name: 'Milk & Pug',
    status: 'pitch',
    statusText: { en: 'Concept, pitch demo', fr: 'Concept, démo de pitch' },
    kind: { en: 'Web app', fr: 'Appli web' },
    year: '2026',
    line: {
      en: 'A concept I built to pitch a brunch café in Vieux-Lyon: book a table on a 3D floor plan, then pay at the table by QR code.',
      fr: 'Un concept construit pour un brunch du Vieux-Lyon : réserver sa table sur un plan en 3D, puis payer à table par QR code.',
    },
    problem: {
      en: 'A pitch, to show a brunch café what its own site could do: book a table in a few taps, and pay at the table without queueing at the counter.',
      fr: 'Une proposition, pour montrer à un café-brunch ce que son site pourrait faire : réserver en quelques gestes, et payer à table sans faire la queue au comptoir.',
    },
    did: [
      {
        en: 'A 3D pancake stack you can spin, with blueberries on tap and a sweet or savoury switch.',
        fr: 'Une pile de pancakes en 3D qu’on fait tourner, avec des myrtilles au toucher et un choix sucré ou salé.',
      },
      {
        en: 'A 10-second 3D walk into the café.',
        fr: 'Une entrée de dix secondes dans le café, en 3D.',
      },
      {
        en: 'Booking in 6 steps, with the table picked on a 3D model of the café or on a floor plan.',
        fr: 'Une réservation en 6 étapes, avec la table choisie sur le café en 3D ou sur un plan.',
      },
      {
        en: 'A QR scan-to-pay demo: pay your part, split equally, or pay for everyone.',
        fr: 'Une démo de paiement par QR : payer sa part, partager à parts égales ou tout régler.',
      },
      {
        en: 'Every page prerendered. Fully mocked: no real bookings or payments.',
        fr: 'Toutes les pages prérendues. Entièrement simulé : aucune vraie réservation ni aucun vrai paiement.',
      },
    ],
    stack: ['React 19', 'React Three Fiber', 'GSAP', 'Lenis', 'Tailwind'],
    numbers: [
      { label: { en: 'Performance', fr: 'Performance' }, to: 99, better: 'up' },
      { label: { en: 'Accessibility', fr: 'Accessibilité' }, to: 100, better: 'up' },
      { label: { en: 'Best practices', fr: 'Bonnes pratiques' }, to: 100, better: 'up' },
    ],
    numbersNote: {
      en: 'Lighthouse, mobile, lab test on my machine.',
      fr: 'Lighthouse, mobile, test en laboratoire sur ma machine.',
    },
    result: {
      en: 'A working demo, built to be shown. It’s a concept: nothing is signed.',
      fr: 'Une démo fonctionnelle, faite pour être montrée. C’est un concept : rien n’est signé.',
    },
    next: {
      en: 'Showing it to the café.',
      fr: 'La montrer au café.',
    },
    note: {
      en: 'The café’s own photos are left out on purpose.',
      fr: 'Les photos du café sont volontairement absentes.',
    },
  },
]

export const projectBySlug = (s: string) => PROJECTS.find((p) => p.slug === s)
