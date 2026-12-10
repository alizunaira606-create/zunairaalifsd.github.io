/**
 * The one place that decides which absolute origin this site is published at.
 *
 * The project has moved host more than once, and every generated file that
 * hard-coded an origin broke on the next move: canonical tags, Open Graph,
 * JSON-LD, robots.txt and — most painfully — sitemap.xml, which Google then
 * refused to read because it listed URLs on a domain that no longer answered.
 *
 * So nothing hard-codes an origin any more. Both the post-build rewriter and
 * the sitemap generator call `resolveOrigin()` and get the same answer:
 *
 *   SITE_URL             explicit override, e.g. a custom domain
 *   GITHUB_REPOSITORY    "owner/name" → https://<owner>.github.io
 *   otherwise            the origin committed in src/data/profile.js
 *
 * The caller appends the Pages base exactly once — a repository named
 * `<owner>.github.io` is a user site at the domain root, so its base is "/".
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export const stripSlash = (url) => String(url).replace(/\/*$/, '');

/** The origin recorded in the source, used by plain local builds. */
export const fallbackOrigin = () => {
  const source = fs.readFileSync(path.join(ROOT, 'src/data/profile.js'), 'utf8');
  const match = /siteUrl:\s*'([^']+)'/.exec(source);
  if (!match) throw new Error('site-origin: could not read siteUrl from src/data/profile.js');
  return stripSlash(match[1]);
};

/** Scheme + host + port only; never includes the Pages base or a trailing slash. */
export const resolveOrigin = () => {
  if (process.env.SITE_URL) return stripSlash(process.env.SITE_URL);

  const repo = process.env.GITHUB_REPOSITORY; // "owner/name"
  if (repo) {
    const [owner] = repo.split('/');
    if (owner) return `https://${owner}.github.io`;
  }

  return fallbackOrigin();
};

/** The Pages base, normalised to "/…/" with a leading and trailing slash. */
export const resolveBase = () =>
  (process.env.BASE_PATH ?? '/').replace(/^\/+/, '/').replace(/\/*$/, '/');

/** The absolute URL the site is published at, always ending in a slash. */
export const resolveSiteUrl = () => `${resolveOrigin()}${resolveBase()}`;

export { ROOT };
