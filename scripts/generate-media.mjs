#!/usr/bin/env node
/**
 * Regenerate src/data/media.js from the files actually present in
 * public/images/work.
 *
 * Keeping this generated means image dimensions can never drift out of sync
 * with the artwork on disk — which is what prevents layout shift. Run it after
 * exporting new derivatives:
 *
 *   node scripts/generate-media.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIR = path.join(ROOT, 'public/images/work');

/** Read just enough of a WebP/AVIF header to get the intrinsic size. */
function readSize(file) {
  const buf = fs.readFileSync(file);
  const ext = path.extname(file);

  if (ext === '.webp') {
    // RIFF....WEBP + VP8 / VP8L / VP8X chunk
    const fourCC = buf.toString('ascii', 12, 16);
    if (fourCC === 'VP8X') {
      const w = 1 + buf.readUIntLE(24, 3);
      const h = 1 + buf.readUIntLE(27, 3);
      return { w, h };
    }
    if (fourCC === 'VP8L') {
      const b0 = buf[21];
      const b1 = buf[22];
      const b2 = buf[23];
      const b3 = buf[24];
      const w = 1 + (((b1 & 0x3f) << 8) | b0);
      const h = 1 + (((b3 & 0x0f) << 10) | (b2 << 2) | ((b1 & 0xc0) >> 6));
      return { w, h };
    }
    if (fourCC === 'VP8 ') {
      const w = buf.readUInt16LE(26) & 0x3fff;
      const h = buf.readUInt16LE(28) & 0x3fff;
      return { w, h };
    }
  }

  if (ext === '.avif') {
    // ispe box carries the display size.
    const idx = buf.indexOf('ispe');
    if (idx > -1) {
      return { w: buf.readUInt32BE(idx + 8), h: buf.readUInt32BE(idx + 12) };
    }
  }

  throw new Error(`Cannot read dimensions from ${file}`);
}

const files = fs.readdirSync(DIR).filter((f) => /\.(webp|avif)$/.test(f));
const groups = new Map();

for (const file of files) {
  const match = file.match(/^(.+)-(\d+)\.(webp|avif)$/);
  if (!match) continue;
  const [, slug, width, format] = match;
  if (!groups.has(slug)) groups.set(slug, { widths: new Set(), avif: new Set(), size: null });
  const entry = groups.get(slug);
  if (format === 'webp') entry.widths.add(Number(width));
  else entry.avif.add(Number(width));
  // The largest webp defines the intrinsic box.
  if (format === 'webp' && (!entry.size || Number(width) > entry.sizeWidth)) {
    entry.size = readSize(path.join(DIR, file));
    entry.sizeWidth = Number(width);
  }
}

const out = {};
for (const [slug, entry] of [...groups.entries()].sort(([a], [b]) => a.localeCompare(b))) {
  if (!entry.size) continue;
  out[slug] = {
    w: entry.size.w,
    h: entry.size.h,
    widths: [...entry.widths].sort((a, b) => b - a),
    avif: [...entry.avif].sort((a, b) => b - a),
  };
}

const header = `// ─────────────────────────────────────────────────────────────────────────────
// GENERATED FILE — do not edit by hand.
// Run \`node scripts/generate-media.mjs\` after adding or re-exporting artwork in
// public/images/work. Dimensions come from the files themselves so <img> can
// always reserve the correct space and the layout never shifts.
// ─────────────────────────────────────────────────────────────────────────────

`;

const body = `export const media = ${JSON.stringify(out, null, 2)};

/** Resolve a derivative URL, respecting the Vite base path. */
export const assetUrl = (slug, width, format = 'webp') =>
  \`\${import.meta.env.BASE_URL}images/work/\${slug}-\${width}.\${format}\`;

/** Build a srcset string for one derivative family. */
export const srcSet = (slug, format = 'webp') =>
  (format === 'avif' ? media[slug].avif : media[slug].widths)
    .map((width) => \`\${assetUrl(slug, width, format)} \${width}w\`)
    .join(', ');
`;

fs.writeFileSync(path.join(ROOT, 'src/data/media.js'), header + body);
console.log(`media.js written with ${Object.keys(out).length} entries.`);
