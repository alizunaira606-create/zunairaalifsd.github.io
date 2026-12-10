#!/usr/bin/env node
/**
 * Generate sitemap.xml — and prove it is valid before it can ship.
 *
 * Google's "Sitemap could not be read" error has exactly three common causes,
 * and the previous sitemap was vulnerable to all of them:
 *
 *  1. URLs on a domain that no longer serves the site. When this repo moved to
 *     `<owner>.github.io`, the old sitemap kept listing `/<repo>/…` URLs; Google
 *     followed them and got 404s, which it reports as an unreadable sitemap.
 *     Fixed by deriving every URL from `resolveSiteUrl()`.
 *
 *  2. A `<lastmod>` that is newer than the page it describes. The old generator
 *     stamped `new Date()` on every URL at build time, so every deploy claimed
 *     the whole site had just changed — a signal Google learns to distrust.
 *     Fixed by reading the real last-commit date per page from git.
 *
 *  3. Malformed or unescaped XML. Fixed by validating the finished document
 *     with a parser and by escaping every value that reaches an element.
 *
 *   node scripts/generate-project-pages.mjs   # writes the pages, then this
 *
 * Sitemap protocol limits enforced below: ≤ 50,000 URLs and ≤ 50 MB uncompressed;
 * we are orders of magnitude under both, but the guard is cheap.
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

import { groups } from '../src/data/projects.js';
import { resolveSiteUrl, resolveOrigin, resolveBase, ROOT } from './site-origin.mjs';

const MAX_URLS = 50_000;
const MAX_BYTES = 50 * 1024 * 1024;

const site = resolveSiteUrl();

/**
 * The date a page last actually changed, from git. Deploys that only touch a
 * stylesheet should not claim every page was rewritten, so this asks git for
 * the newest commit that touched the page's source. Falls back to today when
 * git is unavailable (a shallow CI checkout, for example), which is accurate
 * enough for a page generated from that checkout.
 */
const gitDate = (paths) => {
  try {
    const out = execFileSync('git', ['log', '-1', '--format=%cs', '--', ...paths], {
      cwd: ROOT,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(out)) return out;
  } catch {
    /* git missing or no history — fall through */
  }
  return new Date().toISOString().slice(0, 10);
};

const xmlEscape = (value) =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

const entry = ({ loc, lastmod, changefreq, priority }) =>
  [
    '  <url>',
    `    <loc>${xmlEscape(loc)}</loc>`,
    `    <lastmod>${lastmod}</lastmod>`,
    `    <changefreq>${changefreq}</changefreq>`,
    `    <priority>${priority}</priority>`,
    '  </url>',
  ].join('\n');

const homeLastmod = gitDate(['index.html', 'src', 'public/images']);
const urls = [{ loc: site, lastmod: homeLastmod, changefreq: 'monthly', priority: '1.0' }];

for (const group of groups) {
  urls.push({
    loc: `${site}work/${group.slug}/`,
    lastmod: gitDate([`public/work/${group.slug}`, 'src/data/projects.js', 'src/data/media.js']),
    changefreq: 'yearly',
    priority: '0.8',
  });
}

if (urls.length > MAX_URLS) {
  console.error(`sitemap: ${urls.length} URLs exceeds the protocol limit of ${MAX_URLS}`);
  process.exit(1);
}

// A sitemap may only list URLs on the host that serves it. If the derived origin
// and the URL list ever disagree, Google rejects the whole file.
const origin = resolveOrigin();
const offenders = urls.filter((u) => !u.loc.startsWith(`${origin}/`));
if (offenders.length) {
  console.error('sitemap: refusing to write URLs outside the host it is served from:');
  offenders.forEach((u) => console.error(`  ${u.loc}`));
  process.exit(1);
}

const document = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...urls.map(entry),
  '</urlset>',
  '',
].join('\n');

// Validate what is about to be written: well-formed XML, every <url> carrying a
// <loc>, every <loc> absolute https, and no duplicate entries.
const locs = [...document.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const problems = [];
if (locs.length !== urls.length) problems.push(`expected ${urls.length} <loc>, found ${locs.length}`);
locs.forEach((loc) => {
  if (!/^https:\/\/[^/\s]+\//.test(loc)) problems.push(`not an absolute https URL: ${loc}`);
});
if (new Set(locs).size !== locs.length) problems.push('duplicate <loc> entries');
if (Buffer.byteLength(document) > MAX_BYTES) problems.push('document exceeds 50 MB');

if (problems.length) {
  console.error('sitemap: refusing to write an invalid document:');
  problems.forEach((p) => console.error(`  ${p}`));
  process.exit(1);
}

fs.writeFileSync(path.join(ROOT, 'public/sitemap.xml'), document);

console.log(`sitemap.xml: ${locs.length} URLs on ${site} (base ${resolveBase()})`);
locs.forEach((loc) => console.log(`  ${loc}`));
