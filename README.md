# Seif Bahgat, portfolio

**The website is launching soon.**

My personal site: four projects built in front of you in 3D, each with its case study, plus my CV. English and
French. Shared by link only for now (see `LAUNCH-CHECKLIST.md`).

It comes in **two versions**, built from the same code, each with its own link:

- **career** (the default): for recruiters, schools and alternance. It has the CV and says what I'm looking for.
- **business**: for companies I build for. No CV and no studies; a "Start a project" email instead.

## Run it

You need Node.js 22 or newer.

```
npm install
npm run dev        # http://localhost:5200, reloads as you edit
npm run build      # the real site, in dist/
npm run preview    # serves dist/ on http://localhost:5201
npm run check      # type check

npm run dev:business      # the business version, http://localhost:5210
npm run build:business    # in dist-business/
npm run preview:business  # serves dist-business/ on http://localhost:5211
```

The phone number is not in the repository. Put it in `contact.local.json` (never committed):
`{ "phone": "+33 6 00 00 00 00" }`. The CV PDFs, which carry it, are made on your computer and not committed either.

## Where to change things

| What | File |
| --- | --- |
| Name, contact details, colours, hidden/launched switch, career/business switch, both site addresses | `src/config/site.ts` |
| The words that differ between the two versions: services, "Start a project" email, hero line (EN + FR) | `src/data/audience.ts` |
| Projects: text, status, what I did, results (EN + FR) | `src/data/projects.ts` |
| Which recordings and stills each project uses, and their descriptions | `src/data/media.ts` |
| CV content, and what I'm looking for (career version only) | `src/data/cv.ts` |
| Every piece of interface text in both languages | `src/i18n.ts` |
| Page layouts (plain HTML in TypeScript) | `src/templates/` |
| Styles | `src/styles/` |
| The 3D scenes | `src/client/scene/` |

Every page is turned into plain HTML at build time (`src/pages.ts` lists them), so the text shows before any
JavaScript runs. The 3D loads afterwards, and people who ask for reduced motion get still images instead of videos.

## Recordings and images

- Client recordings live in `public/media/<project>/` and stay out of git until each client agrees.
  A missing file is never a broken image: the pages only use files that exist.
- After adding stills, run `node scripts/media-variants.mjs`. It makes the smaller copies used on phones.
- Ramses' bust video is rendered from the 3D: `node scripts/render-ramses.mjs` (the previews server must be
  running: `npm run directions`).
- Favicon, home-screen icon and both link-preview images (`og.jpg` for career, `og-business.jpg` for business):
  `node scripts/make-icons.mjs` (needs `npm run directions`).
- CV PDFs (EN + FR): `node scripts/make-cv-pdf.mjs`, with `npm run dev` running.

## Checking

- `node scripts/shots.mjs <url> <out> <width> <height> <mobile 0|1> top "#work"`: screenshots, and it reports any
  sideways scroll or console error.
- `node scripts/a11y-check.mjs <url> <out>`: keyboard order, focus rings and reduced motion.
- `node scripts/record-site.mjs <url> <out.mp4> [width] [height] [mobile 0|1]`: a short screen recording, with
  frame timings and a contact sheet.
- Lighthouse: `npx lighthouse http://localhost:5201/ --form-factor=mobile`.
- `node scripts/ramses-frames.mjs <out.png> "0.2,0.5,1"`: the Ramses bust at a few stages of its build, side by side
  (needs `npm run directions`).
- `node scripts/ramses-switch.mjs <out> [width] [height] [mobile 0|1]`: the home page switching to Ramses, as a
  strip of stills.

## Rules this site follows

- Only true facts. Concepts and pitches are labelled as such; no invented numbers, clients or quotes.
- No photos from the Milk & Pug café, and nothing private from Ramses.
- No CV, studies or "looking for" line on the business version.
- Nothing is deployed or pushed without my OK.
