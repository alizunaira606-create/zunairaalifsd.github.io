# Zunaira Ali — Creative Portfolio

A 3D water-glass portfolio for **Zunaira Ali**, social media content creator, graphic
designer and video editor. Built as a static site and deployed to GitHub Pages at
<https://zunairaalifsd.github.io/>.

Every piece of artwork shown is Zunaira's own work. Nothing on the site is stock
imagery, and no client, statistic or testimonial has been invented.

---

## What is in here

| Path | Purpose |
| --- | --- |
| `index.html` | The page shell: semantic markup, SEO metadata, JSON-LD. All crawlable copy lives here. |
| `src/main.js` | Boot sequence — mounts sections, then lazy-loads the 3D scene. |
| `src/data/` | **Content lives here.** `profile.js` (contact, services, skills), `projects.js` (artwork + clients), `media.js` (generated image manifest). |
| `src/components/` | Navigation, hero, gallery, lightbox, videos, contact form, loader. |
| `src/three/` | The WebGL layer: `SceneManager`, `water.js`, `glass.js`, `particles.js`, `beams.js`, `shaders.js`. |
| `src/styles/` | Design tokens, glass system, components, sections, responsive rules. |
| `src/chatbot/` | The studio assistant: catalogue data, knowledge base, matching engine, enquiry flow, WhatsApp link builder, UI + styles. |
| `public/images/work/` | Optimised artwork derivatives (AVIF + WebP at 3 widths). |
| `public/work/` | Generated per-client project pages (`work/<client>/index.html`). |
| `scripts/` | Asset manifest generator, project-page generator, jsdom smoke test. |
| `.github/workflows/deploy.yml` | Build + deploy to GitHub Pages. |

---

## Local development

```bash
npm install
npm run dev          # http://localhost:5173
```

Other scripts:

```bash
npm run build        # regenerate project pages, then build to dist/
npm run preview      # serve the production build
npm test             # 35-assertion boot test of dist/ in jsdom
npm run media        # rebuild src/data/media.js from files on disk
npm run projects     # regenerate work/<client>/ pages + sitemap
```

---

## The 3D layer

The background is real Three.js geometry shaded with hand-written GLSL — not CSS
gradients pretending to be water.

- **`water.js`** — a 30×30 plane displaced by summed sine waves plus fBm noise.
  The fragment shader rebuilds the surface normal from finite differences, then
  composites Fresnel reflectivity, two directional specular lobes and a
  domain-warped caustic field. Clicking empty space raises a real ripple at the
  point where the ray hits the plane.
- **`glass.js`** — an icosphere displaced by 3D fBm. The shader does Schlick
  Fresnel at IOR 1.5, a refracted-transmission lookup, chromatic dispersion
  confined to the silhouette, and an internal caustic pool.
- **`particles.js`** — marine snow; every per-particle property is a vertex
  attribute, so the CPU never touches the buffer after setup.
- **`beams.js`** — additive light shafts with shader-driven shimmer.

**Performance guards** (`three/quality.js`): devices are tiered high/medium/low by
WebGL support, core count, memory and pointer type; each tier caps DPR, geometry
segments, particle count and frame rate. The loop pauses when the tab is hidden
or the hero scrolls away, and the whole scene fades out past the hero so it never
competes with body copy. `prefers-reduced-motion` drops to the low tier.

**Graceful degradation:** three.js is a *dynamic* import after first paint. If
WebGL is missing or the import fails, the canvas is removed and the CSS backdrop
carries the visual identity — the site is fully usable with no 3D at all.

---

## Content rules this site follows

These are deliberate, not oversights:

- **Videos** — no edited video files have been supplied yet. Each card shows the
  real poster artwork plus an explicit "awaiting source" note. There is no play
  button that opens nothing. Drop an MP4/WebM into `public/videos/`, set `src` on
  the entry in `src/components/Videos.js`, and the same card becomes a real
  player.
- **Future Shine School / Lerrey** — the engagements are confirmed, so they are
  listed with their scope. No artwork has been supplied for publication, so the
  pages say exactly that instead of substituting stock imagery.
- **Testimonials and statistics** — omitted entirely, because none were supplied.
  There are no invented performance metrics, awards or ratings anywhere.
- **Social handles** — Instagram/Facebook URLs were not provided, so those links
  are absent rather than guessed.
- **Contact form** — GitHub Pages is static, so the form composes a message and
  opens WhatsApp or the visitor's mail client. It never claims a server received
  anything.

---

## Updating content

**Add artwork:** export to `public/images/work/` as `<slug>-1600.webp`,
`<slug>-800.webp` and `<slug>-420.webp`, run `npm run media`, then add an entry to
`pieces` in `src/data/projects.js`.

**Change contact details:** `src/data/profile.js` is the single source of truth —
`index.html`, the footer, the form and the WhatsApp/email links all read from it.

**Add a project page:** add the client to `groups` in `src/data/projects.js` and
run `npm run projects`. The sitemap regenerates automatically.

**Update services, offers or prices:** everything the assistant may say about work
comes from `src/chatbot/catalog.js`. Set a `price` on a service or offer there and
it appears in the cards, the answers and the WhatsApp message automatically — no
engine change. Leaving it `null` renders **Price on request** plus a WhatsApp
route, which is the current, honest state.

---

## The assistant (chatbot)

A floating WhatsApp-style assistant, mounted into `#site-chatbot` after first paint
by a dynamic `import()` in `src/main.js`. It is **rule-based, not an AI model**: a
deterministic scorer over a knowledge base, with no API, no backend and no data
leaving the browser until the visitor presses Send in WhatsApp.

| File | Role |
| --- | --- |
| `catalog.js` | Single source of truth for services, offers, client work, and the WhatsApp message templates. |
| `kb/entries.js` | Hand-written core Q&As, plus rows generated from the catalogue. |
| `kb/expanded.js` | Phrasal variations: English, Roman Urdu, aliases and common misspellings. |
| `kb/index.js` | Deduplicated KB + category counts. |
| `engine.js` | Normalisation (Roman Urdu folding, typo map), TF-IDF-style scoring, multi-turn context. |
| `flow.js` | The enquiry state machine: steps, validation, summary, draft restore. |
| `wa.js` | The only place `wa.me` URLs are built — `encodeURIComponent`, length cap, scheme check. |
| `ui.js` + `chatbot.css` | Panel, messages, quick replies, cards, form, review. |

**What it will not do:** invent a price, discount, deadline, guarantee or result.
Where the data has no value it says *Price on request*, and offers a WhatsApp
message instead. It never claims an enquiry was submitted, paid or confirmed —
the last step only opens WhatsApp with a prepared message, and the visitor still
presses Send. No passwords, OTPs or card details are ever requested.

Answer count is real and printed in the panel footer; `npm test` asserts it stays
above 500 distinct entries with no duplicate questions.

---

## SEO & deployment

- Unique title/description, canonical URL, Open Graph and Twitter cards.
- JSON-LD: `Person`, `WebSite`, `CollectionPage` on the homepage; `CreativeWorkSeries`
  on each project page.
- `robots.txt`, `sitemap.xml`, a custom `404.html`, and per-project crawlable HTML
  so the work exists outside the JavaScript gallery.
- `base: '/'` in `vite.config.js` (this is a GitHub **user** site at the domain root).
- Deploy: `.github/workflows/deploy.yml` builds, runs the smoke test, and publishes
  `dist/` with `actions/deploy-pages`.

**One-time setup:** repository → Settings → Pages → Build and deployment →
Source: **GitHub Actions**. Nothing else is required.

---

## Verified

Run against the production build in headless Chromium:

- 0 console errors, 0 failed requests
- CLS **0.0000**, FCP **640 ms**, DOMContentLoaded **55 ms**
- Critical JS **17 kB** gzip; three.js (117 kB gzip) lazy-loaded off the critical path
- No horizontal overflow at 390 px; audited for missing alt text, unnamed controls,
  heading-order jumps and duplicate IDs — all clean
- `npm test` — 85/85 assertions passing (site + assistant)
- On the production build served over HTTP: 37/37 checks, including all four
  project pages, the custom 404, and a full enquiry through to the WhatsApp link
- Assistant: 991 KB entries / 1,296 phrasings, 75/75 free-text questions
  answered, 0 console errors, no numeric price anywhere in a transcript
