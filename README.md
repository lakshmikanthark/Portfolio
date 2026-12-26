# lakshmikantha.in

Personal portfolio of Lakshmikantha R K (LK), Bengaluru. Static HTML, CSS and vanilla JavaScript with a WebGL2 scene. No build step and no production dependencies.

## Structure

| Path | What it is |
|---|---|
| `index.html` | Homepage: 13 scroll chapters, embedded portfolio data, dialogs |
| `about/`, `services/`, `work/`, `notes/` | Eleven canonical pages listed in `sitemap.xml` and `llms.txt` |
| `privacy/`, `terms/` | Privacy policy and terms of use (`noindex`, linked from every footer) |
| `assets/css/` | `site.css` (homepage), `about.css` (all other pages) |
| `assets/js/` | `loader.js`, `scene.js`, `motion.js`, `videos.js`, `ui.js` (homepage); `settings.js` + `analytics.js` (consent-gated GA4, every page); `contact.js`, `workflow-demo.js`, `web-vitals.js` |
| `assets/knight.json.gz`, `assets/knight.json` | 3D knight mesh (compressed + fallback). Keep both |
| `assets/previews/` | Eight project preview recordings |
| `assets/media/` | Images, fonts, poster artwork, Briefspindle demo |
| `assets/resume.pdf` | Résumé. Replace this file to update every résumé link |
| `.well-known/security.txt` | Security contact (update `Expires` yearly) |
| `CNAME`, `8aebd4d...txt`, `robots.txt`, `sitemap.xml`, `site.webmanifest`, favicons | Domain, ownership verification, discovery |
| `tests/` | Regression suite (not published) |
| `docs/` | Release review, search readiness and analytics setup notes (not published) |

## Preview locally

```sh
python3 -m http.server 8080
```

Open http://localhost:8080. Opening the HTML file directly does not reproduce hosting. Analytics never loads outside `lakshmikantha.in`.

## Test

```sh
node --test tests/*.test.cjs
python3 -B tests/site.test.py
python3 -B tests/discovery.test.py   # needs Pillow: pip install pillow
```

The suite protects the approved design: original animation code, media, fonts and floor geometry are fingerprinted in `tests/animation-baseline.json`. A failing fingerprint means a protected file changed.

## Deploy

`.github/workflows/deploy.yml` runs the tests on every push to `main`, then publishes only website files to GitHub Pages. Markdown, `tests/`, `docs/` and `.github/` are never published.

One-time setup: repository **Settings > Pages > Build and deployment > Source: GitHub Actions**. The custom domain and DNS stay as they are.

## Licence

All rights reserved, see `LICENSE`. Fonts (SIL OFL 1.1) and web-vitals (Apache 2.0) keep their own licences in `assets/licenses/`.

## Rules for changes

- The design, layout and animation are approved. Do not redesign.
- Keep project labels truthful: concepts, demonstrations and self-initiated work stay labelled as such.
- After publishing, check the real-domain routes, résumé download, email links, Analytics preferences and GA4 Realtime.

## Docs

- [Release review](docs/REVIEW-RESULTS.md)
- [Search readiness](docs/SEARCH-READINESS.md)
- [Analytics setup](docs/MEASUREMENT-SETUP.md)
- [Final audit, 9 Dec 2026](docs/FINAL-AUDIT-2026-12-09.md) and [Lighthouse results](docs/lighthouse-2026-12-09.csv)
