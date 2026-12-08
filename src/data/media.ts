// Where each project's recordings live. Client media sits in public/media/ (kept out of git until each client
// says yes); Ramses' renders are my own and live in public/ramses/.
// Every file is optional: the templates only use what exists (see hasPublic), so a missing recording never
// shows up as a broken image or a 404.
import type { Slug, T } from './projects'

export type Media = {
  dir: string
  loopDesktop: string
  posterDesktop: string
  loopPhone: string
  posterPhone: string
  /** Ramses only: the bust building itself, a 4:5 card for phones and the case hero. */
  loopBust: string
  posterBust: string
  walk: string
  /** Walkthrough poster candidates, best first. */
  posterWalk: string[]
  before: string
  after: string
}

export const media = (slug: Slug): Media => {
  const d = slug === 'ramses' ? '/ramses' : `/media/${slug}`
  return {
    dir: d,
    loopDesktop: `${d}/loop-desktop`,
    posterDesktop: `${d}/poster-desktop.webp`,
    loopPhone: `${d}/loop-phone`,
    posterPhone: `${d}/poster-phone.webp`,
    loopBust: `${d}/loop-bust`,
    posterBust: `${d}/poster-bust.webp`,
    walk: `${d}/walkthrough-desktop`,
    posterWalk: [`${d}/still-hero-desktop.webp`, `${d}/poster-walkthrough.webp`, `${d}/poster-walkthrough-desktop.webp`],
    before: `${d}/before-desktop.webp`,
    after: `${d}/still-hero-desktop.webp`,
  }
}

/** Stills for the case-study gallery: each one says what it shows. An .avif twin is used when it exists. */
export type Still = { file: string; alt: T; phone?: boolean }

export const STILLS: Partial<Record<Slug, Still[]>> = {
  rvrs: [
    {
      file: 'still-layers-desktop.webp',
      alt: {
        en: 'The Firecracker burger pulled apart into labelled 3D layers, next to its menu card.',
        fr: 'Le burger Firecracker séparé en couches 3D légendées, à côté de sa fiche menu.',
      },
    },
    {
      file: 'still-sideb-desktop.webp',
      alt: {
        en: 'Side B: the same site in its night look, orange print on black and purple.',
        fr: 'Face B : le même site en version nuit, impression orange sur noir et violet.',
      },
    },
    {
      file: 'still-receipt-desktop.webp',
      alt: {
        en: 'The full menu printed as a paper receipt over the page.',
        fr: 'Le menu complet imprimé comme un ticket de caisse, par-dessus la page.',
      },
    },
    {
      file: 'still-layers-phone.webp',
      phone: true,
      alt: {
        en: 'On a phone: the burger in 3D layers, with its menu card sliding up from the bottom.',
        fr: 'Sur téléphone : le burger en couches 3D, avec sa fiche menu qui monte du bas.',
      },
    },
  ],
  byzahdeh: [
    {
      file: 'still-seared-desktop.webp',
      alt: {
        en: 'The kebab seared on the 3D grill after scrolling, over glowing coals and rising smoke.',
        fr: 'La brochette grillée sur le grill 3D après le défilement, au-dessus des braises et de la fumée.',
      },
    },
    {
      file: 'still-tags-desktop.webp',
      alt: {
        en: 'Real local meat: a butcher’s tag for each cut, swinging on a rail.',
        fr: 'Real local meat : une étiquette de boucher par morceau, qui se balance sur un rail.',
      },
    },
    {
      file: 'still-calculator-desktop.webp',
      alt: {
        en: 'The gathering calculator set to 60 people: about 21 kg of meat, drawn as trays of skewers.',
        fr: 'Le calculateur réglé sur 60 personnes : environ 21 kg de viande, dessinés en plateaux de brochettes.',
      },
    },
    {
      file: 'still-calculator-phone.webp',
      phone: true,
      alt: {
        en: 'On a phone: the same calculator, set with one thumb on the slider.',
        fr: 'Sur téléphone : le même calculateur, réglé du pouce sur le curseur.',
      },
    },
  ],
  'milk-and-pug': [
    {
      file: 'still-tour-desktop.webp',
      alt: {
        en: 'Inside the 3D café during the 10-second tour: guests at their tables, pendant lamps and a pug.',
        fr: 'Dans le café en 3D pendant la visite de dix secondes : des clients à table, des suspensions et un carlin.',
      },
    },
    {
      file: 'still-table-desktop.webp',
      alt: {
        en: 'Booking, step 4: the café in 3D from above, with the chosen table lit in mustard.',
        fr: 'Réservation, étape 4 : le café en 3D vu d’en haut, avec la table choisie en moutarde.',
      },
    },
    {
      file: 'still-404-desktop.webp',
      alt: {
        en: 'The 404 page: “Myrtillo a mangé cette page.”, with the pug drawn beside a torn ticket.',
        fr: 'La page 404 : « Myrtillo a mangé cette page. », avec le carlin dessiné près d’un ticket déchiré.',
      },
    },
    {
      file: 'still-hero-phone.webp',
      phone: true,
      alt: {
        en: 'On a phone: the pancake stack under the headline, with the sweet or savoury switch.',
        fr: 'Sur téléphone : la pile de pancakes sous le titre, avec le choix sucré ou salé.',
      },
    },
  ],
}

/** The media files of every project that the 3D screens may load, as "slug/file" (used to avoid 404s). */
export const SCREEN_FILES = ['loop-desktop.webm', 'loop-desktop.mp4', 'poster-desktop.webp', 'loop-phone.webm', 'loop-phone.mp4', 'poster-phone.webp']
