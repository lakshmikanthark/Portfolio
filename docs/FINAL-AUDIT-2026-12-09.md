# lakshmikantha.in: final audit

**Date:** 9 December 2026
**Audited:** the live site at https://lakshmikantha.in, GitHub `lakshmikanthark/Portfolio` (`main` at `4e8fe35`, identical to the live site) and the review branch `production-cleanup` (`126085d`).
**Also used:** every earlier audit in Shared Brain (Nov 2026 Claude audit, 30 Nov ChatGPT audit, 4 Dec source handoff, LK's 4 Dec fact corrections) and the repo's own release notes.

## 1. Verdict

The site is technically strong. Its inner pages score 94 to 100 on Lighthouse, the code is clean, and analytics honours consent. It is **not yet fully production ready** for five reasons:

1. Wording on the live site contradicts facts LK confirmed on 4 Dec (TEA STUDIO, Posterwa, target roles, "LKRK", "The Dual Portfolio").
2. The site has no standalone privacy policy or terms page. A privacy popup exists on the homepage only.
3. Internal files are public: `lakshmikantha.in/README.md` and `lakshmikantha.in/tests/...` are downloadable.
4. The homepage downloads about 6 MB before it is fully ready, mostly the 3D knight and the flame GIF.
5. GitHub Pages cannot send security headers or long cache times.

Items 2 and 3 are fixed on the review branch. Item 1 is drafted and waiting for LK's yes. Items 4 and 5 need decisions (section 6).

| Area | Live today | After the cleanup branch |
|---|---|---|
| Inner pages, Lighthouse (mobile / desktop) | Performance 94 to 100, Accessibility 100, Best practices 100, SEO 100 | Same, plus new pages at 100 / 100 / 100 |
| Homepage weight | 5.97 MB | about 5.5 MB (flame re-encoded without any visual change) |
| Policies | Homepage popup only | Privacy policy, terms of use, security.txt |
| Exposed internal files | README, release notes, tests are public | Only website files are published |
| Repository size | 45 MB, 17 unused files | 24 MB |
| Content accuracy | 6 outdated statements | Fixed (approved by LK 9 Dec) |
| Automated tests | 73 groups pass | 73 groups pass, plus policy-page checks |

## 2. Method

- **Live site:** fetched the homepage, sitemap, robots and policy/security paths on the real domain, and the 5 external project demos.
- **Lighthouse 12:** mobile and desktop runs on all 11 canonical pages plus the 404 page (the live version, served locally from `main`), and on the new privacy and terms pages from the branch. Raw numbers are in `lighthouse-2026-12-09.csv`.
- **Code review:** read every JS file, the stylesheets, all pages, tests, sitemap, robots, llms.txt and the manifest. Ran the full regression suite (60 JS + 7 site + 6 discovery).
- **Browser checks:** screenshots of the changed pages at 390 px and 1440 px wide, horizontal-overflow and console-error checks, and the homepage privacy popup.

## 3. Live site status

| Check | Result |
|---|---|
| Homepage content | Matches GitHub `main` exactly: title, headings, 8 projects, 8 posters, share-image version `identity-20261029` |
| Sitemap | 11 URLs, matches the source |
| `/README.md` | **Public.** Serves the internal release note |
| `/tests/site.test.py` | **Public.** Serves the test file |
| `/privacy/` | Not found (page does not exist yet) |
| `/.well-known/security.txt` | Not found |
| Maison Solenne demo | Loads. Page title still says "Aurevia" (see C6) |
| Yodha, Thirty Mornings demos | Load with real content |
| SEONY, NextMove demos | Load, but content appears only after JavaScript runs, so search engines see mostly empty pages |
| HTTP headers | GitHub Pages fixes `Cache-Control: max-age=600` and cannot add security headers |

## 4. Findings

Severity: **High** = visible problem or legal/accuracy risk; **Medium** = quality or speed issue visitors notice; **Low** = hygiene.
Status: **Fixed** (on the branch), **Drafted** (waiting for LK's yes), **Decision** (needs LK), **Owner** (only LK can do it).

### Content accuracy

| # | Sev | Finding | Where | Status |
|---|---|---|---|---|
| C1 | High | TEA STUDIO described as "Independent web practice". LK rejected this on 4 Dec; working direction is "digital growth studio". | Homepage journey, homepage data, About page | Fixed: "Digital growth studio" on homepage, data and About |
| C2 | High | Posterwa shown as "2023 - ongoing freelance work" with title "Business Operations & Digital Commerce". It has ended, started Sep 2023, and the official title is "Digital Marketing". | Homepage journey and data | Fixed: "Digital Marketing", Sep 2023 - Nov 2026 |
| C3 | High | "Open to Business Analyst and Business Operations roles" in 14 places. LK confirmed a broad, work-first positioning. | Homepage contact, About (3), search data on 10 pages | Fixed: "Open to full-time roles and freelance projects" on all 14 |
| C4 | Medium | "LKRK" listed as an alternate name, and "also known as LK and LKRK". LK asked not to use LKRK publicly. | Search data on every page | Fixed: LKRK removed everywhere, including the About intro and name FAQ |
| C5 | Medium | "The Dual Portfolio" and "This is my dual portfolio" (old positioning). | Homepage search data, About | Fixed |
| C6 | Low | Maison Solenne demo page title is "Maison Solenne, Private residences, Aurevia". LK treats AUREVIA as a legacy label. | Separate `aurevia-solenne` repo | Decision |
| C7 | Medium | Résumé PDF not reviewed against the 4 Dec corrections. | `assets/resume.pdf` | Owner |

### Policies and legal

| # | Sev | Finding | Status |
|---|---|---|---|
| P1 | High | No standalone privacy policy. The site sets cookies after consent and receives personal data by email, so a full notice should be linked from every page. | Fixed: `/privacy/` covers emails, consent-based analytics, cookies and local storage, hosting, purpose, withdrawal, Do Not Track/Global Privacy Control, DPDP Act 2023 rights, children, grievances and the Data Protection Board |
| P2 | Medium | No terms of use. | Fixed: `/terms/` covers ownership, labelled concepts, the creative archive (brand marks do not imply sponsorship), acceptable use, no warranty, no contract from an enquiry, Indian law and Bengaluru courts |
| P3 | Medium | Policy links missing from inner pages. | Fixed: every footer and the homepage privacy popup |
| P4 | Low | No `security.txt`. | Fixed (expires 8 Dec 2027; renew yearly) |
| P5 | Medium | The privacy page says analytics data is kept for "the retention period configured". The real GA4 setting should be stated. | Fixed: states "no more than 14 months", the GA4 maximum for this property type |
| P6 | Low | Policies are a careful draft, not legal advice. | Owner: optional lawyer review |

### Security

| # | Sev | Finding | Status |
|---|---|---|---|
| S1 | Medium | GitHub Pages cannot send HSTS, `X-Content-Type-Options`, `frame-ancestors`, `Permissions-Policy` or a header CSP. A meta-tag CSP exists on every page, but it cannot stop the site being framed. | Decision: put Cloudflare (free) in front, or accept the limit |
| S2 | Medium | Internal README, release notes and tests are publicly downloadable. | Fixed: the Actions deploy publishes website files only. Owner must switch Pages source to GitHub Actions |
| S3 | Pass | Analytics loads only after consent, only on the real domain, never sends form text, and honours Do Not Track and Global Privacy Control. Ad storage and personalisation are denied. | No action |
| S4 | Pass | No secrets, API keys or private data found in the repo. External links use `rel="noopener noreferrer"`. Project popup content is escaped. | No action |
| S5 | Low | Homepage CSP allows `'unsafe-inline'` styles (needed by the current animation code). | Accept |

### Performance

| # | Sev | Finding | Status |
|---|---|---|---|
| F1 | High | The homepage transfers 5.97 MB: 3D knight mesh 2.6 MB, flame GIF 2.0 MB, poster textures 0.8 MB. Its first paint is about 2.0 s on simulated mobile, then the visitor waits behind the loader until the 3D is ready. | (a) Fixed: the flame is now a lossless animated WebP, identical in every pixel of all 68 frames, 2.02 MB to 1.54 MB (lossy versions were rejected because they changed the image). The old GIF is deleted from the repo. Fonts and the 3D mesh now start downloading as the page opens instead of after the scripts run. (b) Decision: show the menu and contact before the 3D finishes (a behaviour change) |
| F2 | Medium | Text jumps on load on three inner pages (layout shift 0.105 to 0.148 on mobile; Google's "good" limit is 0.1). The intro paragraph reflows when the DM Sans font arrives. | Fixed: DM Sans and Teko preloaded on all inner and policy pages. Layout shift is now 0 and mobile performance 100 on the four affected pages |
| F3 | Low | GitHub Pages caches every file for 10 minutes only, so repeat visitors re-check the 6 MB of assets. | Fixed only by S1 (Cloudflare cache rules) |
| F4 | Info | The homepage could not get a fair Lighthouse score here because the cloud browser has no graphics card and draws the 3D in slow software mode. | Owner: run PageSpeed Insights on the real phone/desktop |

### Accessibility

| # | Sev | Finding | Status |
|---|---|---|---|
| A1 | Pass | All 11 inner pages and the new policy pages score 100. Skip links, single H1, 44 px touch targets, keyboard dialogs, reduced-motion support and a no-JavaScript fallback are in place. | No action |
| A2 | Low | The large red handwritten words (#990000 on black) have 2.35:1 contrast; the guideline for large text is 3:1. This is the approved brand colour. | Decision: keep (recommended, decorative display text) or lighten slightly |

### SEO and discovery

| # | Sev | Finding | Status |
|---|---|---|---|
| D1 | Pass | 11 canonical pages, unique titles and descriptions, valid structured data, share cards with real image sizes, sitemap, robots and llms.txt all agree. | No action |
| D2 | Medium | The sitemap `lastmod` dates were 4 Nov or missing. | Fixed: all 11 set to 2026-12-09 |
| D3 | Low | SEONY and NextMove demos are JavaScript-only, so search engines see little content. | Decision, separate repos |
| D4 | Owner | Search Console/Bing sitemap submission and GA4 receipt have never been verified. | Owner, after publishing |

### Code and repository

| # | Sev | Finding | Status |
|---|---|---|---|
| R1 | Medium | 17 unused files (~35 MB) from the Feb 2026 site: `1.png` to `10.png`, `gw.mp4`, `sh.mp4`, `skull.mp4`, `lk.png`, 2 monkey GIFs, `original-15a...mp4`. | Fixed (still in git history) |
| R2 | Low | 5 stale branches: `astro-migration`, `portfolio-launch`, `pre-astro-backup`, `seo-final-nov02`, `seo-upload`. | Approved: archive as tags, then delete. Blocked until the Claude GitHub App is installed |
| R3 | Low | Every update was a manual "Add files via upload" with no checks before going live. | Fixed: `.github/workflows/deploy.yml` runs the 73 tests on every push and pull request, then deploys `main` |
| R4 | Low | The README described a ZIP hand-off that no longer applies. | Fixed: README rewritten; release notes moved to `docs/` |
| R5 | Low | Stale comments in `ui.js` ("ConvertICO", "content.mjs"). | Accept: the file's design fingerprint is protected, so this is not worth touching |
| R6 | Pass | The code is clean: no dead dependencies, no build step, no framework lock-in, the loader falls back to a readable page after 12 s, and errors are handled. | No action |

## 5. What the branch changes

`production-cleanup`, 1 commit, 39 files changed. Design, animation, 3D and homepage layout are untouched (protected fingerprints pass).

- Removed: the 17 unused files and 2 empty placeholder files
- Added: `privacy/index.html`, `terms/index.html`, `.well-known/security.txt`, `.github/workflows/deploy.yml`
- Changed: footers on 10 inner pages (2 links), homepage privacy popup (1 line), README, `tests/site.test.py` (policy checks)
- Moved: `REVIEW-RESULTS.md`, `SEARCH-READINESS.md`, `MEASUREMENT-SETUP.md` into `docs/`

## 6. Action plan, in order

| Step | Who | What |
|---|---|---|
| 1 | LK | Approve the wording table (C1 to C5) and give the Posterwa end month |
| 2 | LK | Install the Claude GitHub App so the branch can be pushed and a pull request opened |
| 3 | Claude | Apply the wording, update tests and sitemap dates, add the font preload (F2), push, open the PR, archive the 5 branches as tags |
| 4 | LK | Review the PR preview, merge, then set Settings > Pages > Source: GitHub Actions |
| 5 | LK | Replace `assets/resume.pdf` if it has the old facts (C7); confirm the GA4 retention period (P5) |
| 6 | LK + Claude | Decide on the flame GIF conversion and early menu (F1), Cloudflare (S1) and the red contrast (A2) |
| 7 | LK | After going live: PageSpeed Insights on real devices, GA4 Realtime check, resubmit the sitemap in Search Console and Bing |

## 7. Limits of this audit

- The homepage 3D, its frame rate and its real loading time need a real device. The cloud browser has no graphics card.
- Live HTTP headers were not read directly. The header findings rely on GitHub Pages' documented, fixed behaviour.
- Analytics receipt, Search Console indexing and real email delivery need LK's accounts.
- The external project demos were checked for loading only, not feature by feature.
- The policies are not legal advice.
