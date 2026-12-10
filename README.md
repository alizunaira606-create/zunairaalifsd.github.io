# Zunaira Ali | Creative Portfolio & Digital Studio

<p align="center">
  <strong>CREATIVE THINKING. DIGITAL CRAFT. MEANINGFUL EXPERIENCES.</strong>
</p>

<p align="center">
  A premium 3D interactive portfolio showcasing the creative work, professional services, digital solutions, and technical capabilities of <strong>Zunaira Ali</strong>.
</p>

<p align="center">
  <a href="https://alizunaira606-create.github.io/">Live Portfolio</a> •
  <a href="mailto:alizunaira606@gmail.com">Email</a> •
  <a href="https://github.com/zunairaalifsd">GitHub</a>
</p>

---

## About Zunaira Ali

**Zunaira Ali** is a multidisciplinary creative professional working across social media marketing, graphic design, video editing, content creation, and software development.

Her work combines creative direction, visual communication, digital marketing, and practical technology to help businesses establish a distinctive digital presence.

Her professional interests and capabilities also extend to supply chain management, data entry, and statistical analysis, bringing a combination of creative and analytical thinking to digital projects.

The portfolio represents her creative identity, professional services, selected client engagements, and digital work.

### Professional Expertise

- Social Media Marketing & Management
- Social Media Content Creation
- Graphic Design & Visual Communication
- Video Editing & Reels Production
- Brand Identity & Creative Direction
- Website & Software Development
- Digital Content Strategy
- Supply Chain Management
- Data Entry & Data Management
- Statistical Analysis

---

## Live Portfolio

<https://alizunaira606-create.github.io/>

The portfolio is designed as an immersive digital experience rather than a conventional template-based personal website.

Its visual identity combines:

- Cinematic 3D water environments.
- Realistic glass and liquid materials.
- Interactive water ripples.
- Floating particles and atmospheric lighting.
- Glassmorphism interface elements.
- Smooth transitions and motion effects.
- Responsive layouts and accessible navigation.
- An integrated service enquiry assistant.

The primary objective is to present creative work through a distinctive, modern, and technically optimized experience.

---

## Services & Creative Solutions

### 1. Social Media Marketing & Management

Helping businesses develop and maintain a professional social media presence.

Services include:

- Social media page management.
- Content planning and creative direction.
- Social media post design.
- Promotional campaign creatives.
- Brand consistency and visual identity.
- Reels and short-form content.
- Business-focused social media content.
- Platform-specific creative materials.

### 2. Graphic Design & Branding

Creating professional visual identities and marketing materials.

Services include:

- Custom logo design.
- Complete brand identity.
- Social media post designs.
- Instagram and Facebook creatives.
- YouTube thumbnails.
- Business cards.
- Flyers and brochures.
- Promotional banners.
- Posters and advertisements.
- Marketing and branding materials.

### 3. Video Editing & Content Production

Creating engaging visual content for digital platforms.

Services include:

- Social media video editing.
- Instagram Reels editing.
- Short-form promotional videos.
- YouTube video editing.
- Video transitions and effects.
- Text animations and motion graphics.
- Promotional video content.
- Social media video covers.

### 4. Software & Website Development

Developing digital solutions and customized software for practical business requirements.

Services include:

- Website development.
- Custom website functionality.
- Business-oriented digital solutions.
- Web interface development.
- Frontend and backend implementation.
- Software customization.

### 5. Data & Analytical Services

Supporting administrative and analytical workflows.

Services include:

- Professional data entry.
- Data organization and cleaning.
- Spreadsheet management.
- Statistical data analysis.
- Data reporting.
- Supply chain-related data management.

**Pricing policy:** Service prices depend on the actual project scope and requirements. Where a confirmed price is unavailable, enquiries are handled through WhatsApp rather than displaying invented prices.

---

## Selected Client Engagements

The following organizations and businesses have confirmed professional engagements.

| Client | Professional Engagement |
|---|---|
| Future Shine School | Social media marketing and software development |
| Lerrey | Social media marketing and software development |
| Rozzey Cafe | Social media marketing and software development |

Each engagement is represented according to the confirmed scope of work.

Artwork, screenshots, deliverables, and case studies are published only when the relevant materials are available and approved for presentation.

---

## Technology & Creative Stack

This portfolio uses a lightweight web architecture with a dedicated 3D rendering layer.

| Technology | Purpose |
|---|---|
| HTML5 | Semantic page structure |
| CSS3 | Visual design and responsive styling |
| JavaScript | Application logic and interactions |
| Three.js | Real-time 3D rendering |
| WebGL | GPU-accelerated graphics |
| GLSL | Custom visual shaders |
| Vite | Development and production build |
| GSAP / CSS Animation | Motion and transitions where implemented |
| SVG | Scalable visual assets |
| WebP / AVIF | Optimized image delivery |
| GitHub Actions | Automated deployment |

---

## Project Architecture

```text
.
├── index.html
│
├── src/
│   ├── main.js
│   │
│   ├── data/
│   │   ├── profile.js
│   │   ├── projects.js
│   │   └── media.js
│   │
│   ├── components/
│   │   ├── Navigation
│   │   ├── Hero
│   │   ├── Gallery
│   │   ├── Lightbox
│   │   ├── Videos
│   │   ├── ContactForm
│   │   └── Loader
│   │
│   ├── three/
│   │   ├── SceneManager
│   │   ├── water.js
│   │   ├── glass.js
│   │   ├── particles.js
│   │   ├── beams.js
│   │   ├── shaders.js
│   │   └── quality.js
│   │
│   ├── styles/
│   │   ├── design-tokens
│   │   ├── glass-system
│   │   ├── components
│   │   ├── sections
│   │   └── responsive
│   │
│   └── chatbot/
│       ├── catalog.js
│       ├── engine.js
│       ├── flow.js
│       ├── wa.js
│       ├── ui.js
│       ├── chatbot.css
│       └── kb/
│           ├── entries.js
│           ├── expanded.js
│           └── index.js
│
├── public/
│   ├── images/
│   │   └── work/
│   └── work/
│
├── scripts/
│   ├── media manifest generator
│   ├── project page generator
│   └── smoke tests
│
├── .github/
│   └── workflows/
│       └── deploy.yml
│
├── package.json
├── vite.config.js
├── robots.txt
├── sitemap.xml
└── 404.html
```

---

## 3D Water & Glass Rendering Engine

The portfolio's visual environment is powered by actual Three.js geometry and custom GLSL shaders rather than relying entirely on static gradients or decorative CSS effects.

### Water Rendering

`water.js`

- 30 × 30 subdivided plane geometry.
- Summed sine-wave displacement.
- Fractal Brownian Motion noise.
- Surface normal reconstruction using finite differences.
- Fresnel reflectivity.
- Directional specular highlights.
- Domain-warped caustic effects.
- Interactive water ripples using raycasting.

### Glass Rendering

`glass.js`

- Procedurally displaced icosphere geometry.
- Three-dimensional fractal noise.
- Schlick Fresnel reflection.
- IOR 1.5 refraction model.
- Chromatic dispersion.
- Internal caustic effects.
- Transparent glass-inspired visual materials.

### Particle Environment

`particles.js`

- GPU-friendly particle attributes.
- Marine snow-inspired floating particles.
- Multiple particle sizes and motion characteristics.
- Reduced CPU overhead through vertex attributes.

### Cinematic Lighting

`beams.js`

- Additive light shafts.
- Shader-driven shimmer.
- Atmospheric illumination.
- Layered visual depth.

### Performance Management

`quality.js`

The rendering system uses device-aware quality settings to balance visual fidelity and performance.

The implementation includes:

- WebGL capability detection.
- Hardware-aware quality tiers.
- Device pixel ratio limits.
- Geometry and particle limits.
- Frame-rate controls.
- Visibility-based animation suspension.
- Reduced-motion support.
- Graceful fallback when WebGL is unavailable.

Three.js is dynamically imported after the initial page render so that the primary content does not depend on the 3D rendering layer.

---

## Interactive Portfolio Assistant

The portfolio includes an integrated WhatsApp-style studio assistant designed to help visitors understand available services and prepare project enquiries.

It is a deterministic, browser-based assistant rather than an external AI API integration.

### Assistant Capabilities

- Service catalogue navigation.
- Service descriptions.
- Project requirement collection.
- Enquiry qualification.
- Multi-turn conversation context.
- English and Roman Urdu question handling.
- Common spelling variation handling.
- Contextual answers.
- Project enquiry summaries.
- WhatsApp message generation.
- Contact and enquiry guidance.

### Internal Architecture

| Component | Responsibility |
|---|---|
| `catalog.js` | Services, offers and project information |
| `entries.js` | Core knowledge-base entries |
| `expanded.js` | Language variations and aliases |
| `index.js` | Deduplication and knowledge indexing |
| `engine.js` | Text normalization and matching |
| `flow.js` | Enquiry workflow and validation |
| `wa.js` | WhatsApp URL generation |
| `ui.js` | Chat interface and interactions |

### Honest Enquiry Handling

The assistant follows explicit information and communication rules:

- No invented prices.
- No fabricated discounts.
- No false delivery promises.
- No invented testimonials.
- No false project confirmations.
- No collection of passwords, OTPs, or payment-card details.
- Unknown service information is directed to WhatsApp.

Where pricing is unavailable, the assistant displays **Price on request**.

The enquiry process prepares a WhatsApp message. The visitor must still review and send that message themselves.

No backend submission or payment confirmation is falsely claimed.

---

## Content Integrity & Portfolio Transparency

The project follows a clear content-integrity policy.

- Published artwork represents Zunaira's own work.
- Stock imagery is not presented as original client work.
- No fictional clients or testimonials are introduced.
- No invented business results or marketing statistics are published.
- Confirmed client engagements are distinguished from unpublished deliverables.
- Missing video files are not presented as playable videos.
- Missing social media URLs are not guessed.
- Unconfirmed prices are not displayed as actual offers.

### Video Content

Where original video files have not yet been supplied, the relevant cards display their available artwork and an explicit source-availability notice.

To publish a video:

1. Add an MP4 or WebM file to `public/videos/`.
2. Configure its source in `src/components/Videos.js`.
3. Verify the media path and playback.
4. Rebuild the production website.

### Client Artwork

Future Shine School and Lerrey engagements are confirmed, but unpublished artwork is not replaced with unrelated imagery.

The same content-integrity principle applies to other client work.

---

## Updating Portfolio Content

The website uses centralized content files to reduce duplicated information.

### Profile Information

Edit:

`src/data/profile.js`

This file is the primary source for profile details, contact information, services, and related portfolio content.

### Projects & Artwork

Edit:

`src/data/projects.js`

Add artwork files to:

`public/images/work/`

Generate optimized image manifests:

```bash
npm run media
```

### Client Project Pages

Update the project groups and run:

```bash
npm run projects
```

The project-page generator creates individual crawlable client pages and updates the sitemap.

### Services, Offers & Pricing

Edit:

`src/chatbot/catalog.js`

This catalogue controls the information used by the assistant and related service presentation.

Set an actual confirmed price where available. Leave the price as `null` when the service requires a quotation.

---

## SEO & Search Engine Optimization

The portfolio includes technical SEO elements intended to make its content discoverable and understandable by search engines.

### On-Page SEO

- Unique page titles.
- Meta descriptions.
- Canonical URLs.
- Open Graph metadata.
- Twitter/X social metadata.
- Semantic HTML.
- Descriptive image alt text.
- Internal navigation.
- Mobile-friendly presentation.

### Structured Data

The homepage includes structured data for:

- `Person`
- `WebSite`
- `CollectionPage`

Individual client project pages use:

- `CreativeWorkSeries`

All structured data must reflect real information and match the visible page content.

### Technical SEO

- `robots.txt`
- `sitemap.xml`
- Custom `404.html`
- Crawlable HTML project pages.
- Correct GitHub Pages base URL.
- Optimized images.
- Responsive layouts.
- Production build validation.

### Personal Brand Search Intent

The portfolio is designed to establish a consistent professional identity around:

- Zunaira Ali
- Social Media Marketing
- Social Media Management
- Graphic Design
- Video Editing
- Content Creation
- Brand Identity Design
- Website Development

Search visibility depends on Google's crawling, indexing, relevance, and ranking systems. No particular search position is guaranteed.

---

## Local Development

### Requirements

- Node.js.
- npm.
- A modern browser with WebGL support for the full 3D experience.

### Installation

```bash
git clone https://github.com/zunairaalifsd/zunairaalifsd.github.io.git

cd zunairaalifsd.github.io

npm install
```

### Development Server

```bash
npm run dev
```

Default development address:

```text
http://localhost:5173
```

### Production Build

```bash
npm run build
```

### Production Preview

```bash
npm run preview
```

### Tests

```bash
npm test
```

### Regenerate Media Manifest

```bash
npm run media
```

### Regenerate Project Pages

```bash
npm run projects
```

---

## Automated Deployment

The portfolio uses GitHub Actions for automated production deployment.

Workflow:

`.github/workflows/deploy.yml`

Deployment process:

1. Install project dependencies.
2. Generate project pages.
3. Build the production website.
4. Execute the configured smoke tests.
5. Publish the production output to GitHub Pages.

### GitHub Pages Setup

Repository → Settings → Pages → Build and deployment.

Select:

**Source: GitHub Actions**

The Vite configuration uses:

```js
base: '/'
```

This configuration is intended for deployment at the GitHub Pages domain root.

---

## Performance & Quality Verification

The following figures are the project's reported verification results, not independent measurements performed by this README.

| Check | Reported Result |
|---|---|
| Browser console errors | 0 |
| Failed requests | 0 |
| CLS | 0.0000 |
| First Contentful Paint | 640 ms |
| DOMContentLoaded | 55 ms |
| Critical JavaScript | 17 kB gzip |
| Three.js | 117 kB gzip, lazy-loaded |
| Mobile horizontal overflow | None at 390 px |
| Automated assertions | 85/85 passing |
| Production HTTP checks | 37/37 passing |
| Assistant free-text questions | 75/75 answered |
| Assistant knowledge-base entries | 991 KB |
| Assistant phrasings | 1,296 |
| Assistant console errors | 0 |

The reported verification also covers:

- Four generated project pages.
- Custom 404 page.
- WhatsApp enquiry flow.
- Duplicate IDs.
- Missing image alt attributes.
- Unnamed interactive controls.
- Heading hierarchy.
- Responsive layout.

For reproducible verification, run the build and test commands against the current repository version before treating these figures as current production results.

---

## Contact & Project Enquiries

For professional enquiries, collaborations, creative projects, design requirements, and software development requests:

**Zunaira Ali**

- Email: [alizunaira606@gmail.com](mailto:alizunaira606@gmail.com)
- WhatsApp: [+92 329 1137241](https://wa.me/923291137241)
- GitHub: [github.com/zunairaalifsd](https://github.com/zunairaalifsd)
- Portfolio: [Visit the Live Website](https://alizunaira606-create.github.io/)

Service availability, project scope, pricing, and delivery requirements are discussed individually.

---

## Project Philosophy

A digital portfolio should do more than display images and descriptions.

It should communicate creative identity, demonstrate real capabilities, present work transparently, and make professional communication straightforward.

This project brings together visual design, 3D graphics, web development, and practical business communication in one cohesive digital experience.

**Creative vision meets technical execution.**

---

<p align="center">
  <strong>ZUNAI​RA ALI</strong>
  <br>
  Creative Portfolio • Digital Design • Social Media • Software Development
  <br><br>
  <a href="https://alizunaira606-create.github.io/">Explore the Portfolio</a>
</p>
