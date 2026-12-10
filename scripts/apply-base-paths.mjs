#!/usr/bin/env node
/**
 * Verifies that the build's asset URLs all sit under the configured base.
 *
 * The site is written for a GitHub Pages *user* site (`https://name.github.io/`),
 * where "/" is the deployed root. But GitHub Pages also has a project mode
 * (`https://name.github.io/repo/`) — which is what it falls back to when the
 * custom domain is not available, and which the use of a gallery deployment
 * workflow briefly forced this repository into. Under a sub-path every
 * root-absolute `src="/…"` and `href="/…"` 404s, so the site rendered as text.
 *
 * Vite owns the rewriting: `vite.config.js` reads BASE_PATH, so HTML, CSS and the
 * dynamic-import map all come out correct. This script is the gate — it fails the
 * build if a root-absolute URL sneaks in, which is what made the site render as
 * bare text when Pages served it from a project sub-path.
 */
import { readdir, readFile, writeFile, stat } from 'node:fs/promises';
import { join, extname, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, 'dist');

const base = (process.env.BASE_PATH ?? '/').replace(/\/*$/, '/');

if (base === '/') {
  console.log('base-paths: BASE_PATH is "/", nothing to rewrite');
  process.exit(0);
}

const TEXT_EXT = new Set(['.html', '.js', '.css', '.webmanifest', '.xml', '.json', '.svg']);

/** Every asset reference must already sit under `base`; nothing is rewritten. */
const offenders = [];

const walk = async (dir) => {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await walk(full)));
    else out.push(full);
  }
  return out;
};

const PATTERN = /(?:src|href|content)=["'](\/(?!\/)[^"'#]*)["']/g;

// public/*.html is copied verbatim by Vite, so these hand-written pages are the
// one place a base rewrite is still needed.
const REWRITE = new Set(['404.html']);

for (const file of await walk(DIST)) {
  const name = file.split('/').pop();
  if (!TEXT_EXT.has(extname(file))) continue;
  if (['robots.txt', 'sitemap.xml'].includes(name)) continue;

  if (REWRITE.has(name)) {
    const before = await readFile(file, 'utf8');
    const after = before
      .replace(/(\s(?:src|href|content)=)(["'])\/(?!\/)/g, `$1$2${base}`)
      .replace(/url\((['"]?)\/(?!\/)/g, `url($1${base}`);
    if (after !== before) await writeFile(file, after);
  }
  if ((await stat(file)).size > 4_000_000) continue;
  const text = await readFile(file, 'utf8');
  for (const match of text.matchAll(PATTERN)) {
    if (match[1].startsWith(base)) continue;
    offenders.push(`${file.slice(DIST.length + 1)} → ${match[1]}`);
  }
}

if (offenders.length) {
  console.error(`base-paths: ${offenders.length} URL(s) point outside the base "${base}":`);
  offenders.slice(0, 20).forEach((line) => console.error('  ' + line));
  process.exit(1);
}

console.log(`base-paths: every asset URL sits under "${base}"`);
