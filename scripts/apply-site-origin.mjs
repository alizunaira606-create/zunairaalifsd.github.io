#!/usr/bin/env node
/**
 * Points the built site's canonical URLs at the domain it is actually served from.
 *
 * The absolute origin appears in `index.html` (canonical, Open Graph, Twitter,
 * JSON-LD), in `robots.txt` and in `sitemap.xml`, and search engines treat those
 * as the address of record. Hard-coding one is correct right up until the
 * repository is renamed or transferred — which has now happened twice, and each
 * time left the whole site telling Google it lived somewhere it did not.
 *
 * So the origin is derived at build time instead:
 *
 *   - `SITE_URL` wins when it is set (useful for a custom domain).
 *   - Otherwise GitHub Actions tells us the repository and the Pages base, and
 *     the origin becomes `https://<owner>.github.io/<base>` — the exact URL the
 *     deploy is being published to.
 *   - Local builds fall back to the value committed in the source.
 *
 * A repository named `<owner>.github.io` is a user site and sits at the domain
 * root, so its base is empty and the origin is just `https://<owner>.github.io`.
 *
 * Runs after `vite build`, so it also covers the `public/` files Vite copies
 * verbatim.
 */
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join, extname, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, 'dist');

/** The origin committed in the source, used when nothing better is known. */
const FALLBACK_ORIGIN = 'https://zunairaalifsd.github.io';

const trim = (url) => url.replace(/\/*$/, '');

/**
 * The scheme-and-host only. The Pages base is appended exactly once, by the
 * caller — appending it here as well produced origin/base/base during testing.
 */
const resolveOrigin = () => {
  if (process.env.SITE_URL) return trim(process.env.SITE_URL);

  const repo = process.env.GITHUB_REPOSITORY; // "owner/name"
  if (repo) {
    const [owner] = repo.split('/');
    if (owner) return trim(`https://${owner}.github.io`);
  }

  return FALLBACK_ORIGIN;
};

const origin = resolveOrigin();
const base = (process.env.BASE_PATH ?? '/').replace(/\/*$/, '/');
const canonical = trim(origin + base);

const TEXT_EXT = new Set(['.html', '.xml', '.txt', '.json', '.webmanifest', '.js', '.css']);

const walk = async (dir) => {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await walk(full)));
    else out.push(full);
  }
  return out;
};

const KNOWN = /https:\/\/(?:alizunaira606-create|zunairaalifsd)\.github\.io(?:\/zunairaalifsd(?:\.github\.io)?)?/g;

let touched = 0;
for (const file of await walk(DIST)) {
  if (!TEXT_EXT.has(extname(file))) continue;

  const before = await readFile(file, 'utf8');
  if (!before.includes('github.io')) continue;

  // Every previous origin — of which there have been several — collapses onto
  // the one this build will actually be served from.
  const after = before.replace(KNOWN, canonical);

  if (after !== before) {
    await writeFile(file, after);
    touched += 1;
  }
}

console.log(`site-origin: ${canonical} (rewrote ${touched} file${touched === 1 ? '' : 's'})`);
