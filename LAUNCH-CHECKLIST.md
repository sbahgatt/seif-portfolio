# Launch checklist

The site has two modes, set by `SITE_MODE` when it's built:

- **hidden** (the default, for now): shared by link only. Every page has `noindex`, Netlify sends
  `X-Robots-Tag: noindex`, `robots.txt` blocks everything, and there is no sitemap.
- **launched**: open to search engines. The build writes an open `robots.txt` and a `sitemap.xml`, and removes the
  noindex tag and header.

Nothing below happens without Seif's OK. Seif creates the Netlify account and the sites himself.

There are two sites, from the same repository (see the README):

| Site | Netlify environment variables | Address |
| --- | --- | --- |
| Career (the one on the CV) | nothing to add | `seifbahgat.netlify.app` |
| Business | `SITE_AUDIENCE = business`, `SITE_URL = https://<its address>` | to choose, e.g. `seifbahgat-work.netlify.app` |

Both use the same build command and folder (`npm run build`, `dist/`, already in `netlify.toml`). Never put
`SITE_AUDIENCE` in `netlify.toml`: it would apply to both sites. To drag a folder onto Netlify instead, use `dist/`
for the career site and `dist-business/` (after `npm run build:business`) for the business site.

## Now: the hidden link for the CV

1. [ ] Contact details filled in `src/config/site.ts`, then the CV PDFs regenerated:
   `node scripts/make-cv-pdf.mjs`.
2. [ ] Each client has said yes to being shown (RVRS, ByZahdeh, Milk & Pug). Until then their recordings stay in
   `public/media/`, out of git.
3. [ ] Seif creates the two Netlify sites and confirms both addresses (`seifbahgat.netlify.app` was free on
   5 Dec 2026). If either differs from `src/config/site.ts`, set `SITE_URL` in that site's environment variables
   (and update `src/config/site.ts`).
4. [ ] Deploy by dragging the `dist/` folder onto Netlify (after `npm run build`). It includes what the repository
   leaves out on purpose: the client recordings, the phone number and the CV PDFs. A build from the Git repository
   would miss them (the pages then show fewer images and no phone number, never broken ones).
5. [ ] Check both live links: open them on a phone, check `/robots.txt` says `Disallow: /`, and that the page source
   has `<meta name="robots" content="noindex, nofollow">`. On the business site, `/cv/` must show the 404 page.
6. [ ] Only then make the QR code for the CV, pointing to the confirmed address. That address must keep working for
   as long as CVs carrying it are out there.

## Later: launching on a real domain

1. [ ] Buy the domain and add it to the Netlify site.
2. [ ] In Netlify's environment variables: `SITE_MODE = launched` and `SITE_URL = https://your-domain` (also change
   `SITE_MODE` in `netlify.toml`, or remove it there so the environment variable wins).
3. [ ] Keep the Netlify address working and redirecting to the domain, so the QR codes on old CVs still land.
4. [ ] Redeploy, then check:
   - `/robots.txt` says `Allow: /` and points to `/sitemap.xml`;
   - `/sitemap.xml` lists the 12 pages (EN + FR) on the career site, 10 on the business site;
   - the page source has no `noindex`, and the response has no `X-Robots-Tag` header.
5. [ ] Submit the sitemap in Google Search Console.
6. [ ] Run Lighthouse on mobile: SEO should now be 100 (in hidden mode it reads 69 on purpose, because of the noindex).

To try launched mode on your own machine: `SITE_MODE=launched npm run build`, then `npm run preview`. Build again
without it afterwards.
