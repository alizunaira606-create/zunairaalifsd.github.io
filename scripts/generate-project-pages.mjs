#!/usr/bin/env node
/**
 * Generate static, crawlable project pages — one per client engagement.
 *
 * The gallery on the homepage is JavaScript-driven, which is fine for browsing
 * but weaker for search: Google can render it, yet a real URL per project with
 * its own title, description, canonical and structured data is strictly better.
 * These pages are plain HTML with no framework, so they load instantly, work in
 * any browser, and give every piece of work its own address.
 *
 *   node scripts/generate-project-pages.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { pieces, groups } from '../src/data/projects.js';
import { media } from '../src/data/media.js';
import { profile, whatsappLink, defaultWhatsAppMessage } from '../src/data/profile.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'public/work');
const SITE = profile.siteUrl.replace(/\/$/, '');

// Asset/root links inside the generated pages follow the same base as the app,
// so these pages keep working if Pages serves the site from a project sub-path.
const BASE = process.env.BASE_PATH?.replace(/\/*$/, '/') || '/';

const esc = (s) =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const srcset = (slug) =>
  media[slug].widths.map((w) => `${BASE}images/work/${slug}-${w}.webp ${w}w`).join(', ');

const buildPage = (group, artwork) => {
  const hero = artwork[0];
  const heroAsset = hero ? media[hero.slug] : null;

  const cards = artwork
    .map((piece) => {
      const asset = media[piece.slug];
      if (!asset) return '';
      return `
        <figure class="piece">
          <img src="${BASE}images/work/${piece.slug}-${asset.widths[1] ?? asset.widths[0]}.webp"
               srcset="${srcset(piece.slug)}"
               sizes="(max-width: 700px) 92vw, 44vw"
               width="${asset.w}" height="${asset.h}"
               alt="${esc(piece.alt)}" loading="lazy" decoding="async" />
          <figcaption>
            <span class="piece__kind">${esc(piece.kind)}</span>
            <h3>${esc(piece.title)}</h3>
            <p>${esc(piece.description)}</p>
          </figcaption>
        </figure>`;
    })
    .join('');

  const scope = group.scope.map((s) => `<li>${esc(s)}</li>`).join('');

  const structured = {
    '@context': 'https://schema.org',
    '@type': 'CreativeWorkSeries',
    name: `${group.name} — ${group.industry}`,
    description: group.summary,
    url: `${SITE}/work/${group.slug}/`,
    creator: {
      '@type': 'Person',
      name: profile.name,
      url: `${SITE}/`,
    },
    hasPart: artwork.map((p) => ({
      '@type': 'CreativeWork',
      name: p.title,
      description: p.description,
      image: `${SITE}/images/work/${p.slug}-${media[p.slug].widths[0]}.webp`,
    })),
  };

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${esc(group.name)} — ${esc(group.industry)} project | Zunaira Ali</title>
    <meta name="description" content="${esc(group.summary.slice(0, 155))}" />
    <link rel="canonical" href="${SITE}/work/${group.slug}/" />
    <meta name="theme-color" content="#03080d" />

    <meta property="og:type" content="article" />
    <meta property="og:title" content="${esc(group.name)} — ${esc(group.industry)} project" />
    <meta property="og:description" content="${esc(group.summary.slice(0, 180))}" />
    <meta property="og:url" content="${SITE}/work/${group.slug}/" />
    ${heroAsset ? `<meta property="og:image" content="${SITE}/images/work/${hero.slug}-${heroAsset.widths[0]}.webp" />` : ''}
    <meta name="twitter:card" content="summary_large_image" />

    <link rel="icon" href="${BASE}favicon.svg" type="image/svg+xml" />
    <script type="application/ld+json">${JSON.stringify(structured)}</script>

    <style>
      :root {
        --ink: #03080d; --aqua: #52e5d0; --cyan: #48c9e8; --violet: #9675ff;
        --text: #f3fafc; --muted: #a9bcc8; --line: rgba(255,255,255,.11);
        --font: ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif;
      }
      * { box-sizing: border-box; }
      body {
        margin: 0; background: var(--ink); color: var(--text);
        font-family: var(--font); line-height: 1.7;
        -webkit-font-smoothing: antialiased;
      }
      a { color: inherit; }
      a:focus-visible { outline: 2px solid var(--aqua); outline-offset: 3px; border-radius: 4px; }
      .wrap { width: 100%; max-width: 1180px; margin-inline: auto; padding-inline: clamp(1.1rem, 4vw, 2.6rem); }
      .top {
        position: sticky; top: 0; z-index: 10;
        background: rgba(4,12,19,.82); backdrop-filter: blur(16px);
        border-bottom: 1px solid var(--line);
      }
      .top__in { display: flex; align-items: center; justify-content: space-between; gap: 1rem; padding-block: .7rem; }
      .brand { display: inline-flex; align-items: center; gap: .6rem; text-decoration: none; font-weight: 600; font-size: .95rem; }
      .mark {
        display: grid; place-items: center; width: 38px; height: 38px; border-radius: 50%;
        font-size: .8rem; color: #04181c; font-weight: 700;
        background: conic-gradient(from 200deg, var(--aqua), var(--cyan) 32%, var(--violet) 64%, var(--aqua));
      }
      .btn {
        display: inline-flex; align-items: center; gap: .45rem; min-height: 42px;
        padding: .55rem 1.15rem; border-radius: 999px; font-size: .85rem; font-weight: 500;
        text-decoration: none; border: 1px solid rgba(255,255,255,.18); background: rgba(255,255,255,.05);
      }
      .btn--primary {
        border-color: rgba(82,229,208,.45); color: #04181c; font-weight: 600;
        background: linear-gradient(105deg, rgba(82,229,208,.92), rgba(72,201,232,.85) 46%, rgba(84,139,255,.8));
      }
      header.hero { padding-block: clamp(2.6rem, 6vw, 4.5rem) clamp(1.4rem, 3vw, 2rem); }
      .eyebrow {
        display: inline-block; font-size: .7rem; letter-spacing: .22em; text-transform: uppercase;
        color: var(--aqua); margin: 0 0 .9rem;
      }
      h1 {
        font-size: clamp(2rem, 5.2vw, 3.4rem); line-height: 1.04; letter-spacing: -.035em;
        margin: 0 0 1rem; max-width: 22ch; font-weight: 600;
      }
      .summary { color: var(--muted); font-size: clamp(.95rem, 1.2vw, 1.08rem); max-width: 62ch; margin: 0 0 1.4rem; }
      .scope { display: flex; flex-wrap: wrap; gap: .4rem; list-style: none; padding: 0; margin: 0 0 1.6rem; }
      .scope li {
        font-size: .72rem; padding: .3rem .7rem; border-radius: 999px;
        border: 1px solid rgba(82,229,208,.3); background: rgba(82,229,208,.07); color: var(--aqua);
      }
      .pieces {
        display: grid; gap: 1rem; grid-template-columns: repeat(auto-fit, minmax(min(100%, 320px), 1fr));
        padding-bottom: clamp(3rem, 6vw, 5rem);
      }
      .piece {
        margin: 0; border-radius: 18px; overflow: hidden; border: 1px solid var(--line);
        background: rgba(255,255,255,.03); display: flex; flex-direction: column;
      }
      .piece img { width: 100%; height: auto; display: block; background: #04101a; }
      .piece figcaption { padding: 1rem 1.1rem 1.2rem; }
      .piece__kind { font-size: .64rem; letter-spacing: .18em; text-transform: uppercase; color: var(--aqua); }
      .piece h3 { font-size: 1.02rem; margin: .35rem 0 .5rem; line-height: 1.3; font-weight: 600; }
      .piece p { margin: 0; font-size: .84rem; color: var(--muted); line-height: 1.68; }
      .note {
        border: 1px dashed rgba(82,229,208,.32); border-radius: 18px; padding: 1.4rem 1.5rem;
        background: rgba(82,229,208,.045); margin-bottom: 2rem;
      }
      .note strong { display: block; font-size: .68rem; letter-spacing: .2em; text-transform: uppercase; color: var(--aqua); margin-bottom: .5rem; font-weight: 500; }
      .note p { margin: 0; color: var(--muted); font-size: .88rem; max-width: 64ch; }
      .cta {
        border: 1px solid var(--line); border-radius: 26px; padding: clamp(1.5rem, 4vw, 2.6rem);
        margin-bottom: clamp(2.6rem, 6vw, 4rem);
        background: linear-gradient(150deg, rgba(255,255,255,.07), rgba(4,12,19,.5));
      }
      .cta h2 { font-size: clamp(1.35rem, 3vw, 2rem); margin: 0 0 .7rem; letter-spacing: -.02em; }
      .cta p { color: var(--muted); margin: 0 0 1.3rem; font-size: .93rem; max-width: 54ch; }
      .row { display: flex; flex-wrap: wrap; gap: .6rem; }
      footer { border-top: 1px solid var(--line); padding-block: 1.6rem 2.4rem; }
      footer .wrap { display: flex; flex-wrap: wrap; gap: .8rem; justify-content: space-between; font-size: .78rem; color: #7d94a3; }
      footer a { color: var(--muted); text-decoration: none; }
      footer a:hover { color: var(--aqua); }
      @media (prefers-reduced-motion: reduce) { * { transition: none !important; animation: none !important; } }
    </style>
  </head>
  <body>
    <div class="top">
      <div class="wrap top__in">
        <a class="brand" href="${BASE}"><span class="mark" aria-hidden="true">ZA</span> Zunaira Ali</a>
        <a class="btn btn--primary" href="${whatsappLink(defaultWhatsAppMessage)}" target="_blank" rel="noopener noreferrer">Discuss a project</a>
      </div>
    </div>

    <header class="hero">
      <div class="wrap">
        <p class="eyebrow">${esc(group.industry)} · Project</p>
        <h1>${esc(group.name)}</h1>
        <p class="summary">${esc(group.summary)}</p>
        <ul class="scope" aria-label="Scope of work">${scope}</ul>
      </div>
    </header>

    <main class="wrap">
      ${
        artwork.length
          ? `<div class="pieces">${cards}</div>`
          : `<div class="note">
               <strong>Artwork not published yet</strong>
               <p>
                 The engagement is confirmed and the scope is listed above, but the designs for this
                 client have not been supplied for publication. Nothing has been substituted in
                 their place — no stock imagery and no invented campaign results.
               </p>
             </div>`
      }

      <section class="cta">
        <h2>Need something like this?</h2>
        <p>
          I work on social media design, brand identity, menus and print, and video editing for
          cafés, schools and small brands. Tell me what you are building and I'll tell you honestly
          what will work.
        </p>
        <div class="row">
          <a class="btn btn--primary" href="${BASE}#contact">Start a conversation</a>
          <a class="btn" href="${BASE}#work">See all selected work</a>
          <a class="btn" href="${BASE}">Back to the portfolio</a>
        </div>
      </section>
    </main>

    <footer>
      <div class="wrap">
        <span>© ${new Date().getFullYear()} Zunaira Ali · ${esc(group.name)} project</span>
        <span>
          <a href="mailto:${profile.email}">${profile.email}</a> ·
          <a href="https://wa.me/${profile.phoneIntl}">${profile.phoneDisplay}</a>
        </span>
      </div>
    </footer>
  </body>
</html>
`;
};

fs.mkdirSync(OUT, { recursive: true });

let written = 0;
const urls = [];

for (const group of groups) {
  const artwork = pieces.filter((p) => p.group === group.tone);
  const dir = path.join(OUT, group.slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), buildPage(group, artwork));
  urls.push(`/work/${group.slug}/`);
  written += 1;
  console.log(`  ✓ work/${group.slug}/  (${artwork.length} pieces)`);
}

// Regenerate the sitemap so it always lists exactly the pages that exist.
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${SITE}/</loc>
    <lastmod>${new Date().toISOString().slice(0, 10)}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>1.0</priority>
  </url>
${urls
  .map(
    (u) => `  <url>
    <loc>${SITE}${u}</loc>
    <lastmod>${new Date().toISOString().slice(0, 10)}</lastmod>
    <changefreq>yearly</changefreq>
    <priority>0.8</priority>
  </url>`
  )
  .join('\n')}
</urlset>
`;
fs.writeFileSync(path.join(ROOT, 'public/sitemap.xml'), sitemap);

console.log(`\n${written} project pages written to work/`);
console.log(`sitemap.xml updated with ${urls.length + 1} URLs`);
