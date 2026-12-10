#!/usr/bin/env node
/**
 * Generates every brand asset from the single source of truth in
 * `src/components/brandmark.js`.
 *
 *   public/brand/mark.svg             master mark, transparent, scalable
 *   public/favicon.svg                the same mark on the site's dark plate
 *   public/images/brand/favicon-32.png
 *   public/images/brand/apple-touch-icon.png  (180x180, opaque — iOS ignores alpha)
 *   public/images/brand/icon-512.png         (manifest / install)
 *
 * Run with `npm run brand`. The build does not depend on it: the generated files
 * are committed, and this script exists so they can never drift from the code
 * that renders the mark in the page.
 *
 * PNG rendering needs `sharp`; if it is not installed the SVG outputs are still
 * written and the script exits cleanly, printing what it skipped.
 */
import { mkdir, writeFile, access } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { markSvg } from '../src/components/brandmark.js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const PLATE = '#04121c';

const write = async (rel, data) => {
  const target = resolve(root, rel);
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, data);
  console.log(`  wrote ${rel}`);
};

/** The mark, optionally on the site's rounded dark plate. */
const iconSvg = ({ plate = true, inset = 0 } = {}) => {
  const inner = markSvg({ id: 'icon' })
    .replace(/^<svg[^>]*>/, '')
    .replace(/<\/svg>$/, '');
  const scale = (64 - inset * 2) / 64;
  const body = inset
    ? `  <g transform="translate(${inset} ${inset}) scale(${scale})">\n${inner}  </g>\n`
    : inner;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">
${plate ? `  <rect width="64" height="64" rx="14" fill="${PLATE}"/>\n` : ''}${body}</svg>
`;
};

const makeSvg = async () => {
  console.log('brand assets');
  await write('public/brand/mark.svg', markSvg({ id: 'master' }));
  // Favicon: on a plate, because a browser tab is not a dark page — the arc
  // gradients need a surface to sit on at 16px.
  await write('public/favicon.svg', iconSvg({ plate: true, inset: 4 }));
};

const makePngs = async () => {
  let sharp;
  try {
    ({ default: sharp } = await import('sharp'));
  } catch {
    console.log('  sharp not installed — skipped the PNG icons (SVGs are written)');
    return;
  }

  const renders = [
    ['public/images/brand/apple-touch-icon.png', 180, iconSvg({ plate: true, inset: 6 })],
    ['public/images/brand/icon-512.png', 512, iconSvg({ plate: true, inset: 6 })],
    ['public/images/brand/favicon-32.png', 32, iconSvg({ plate: true, inset: 3 })],
  ];

  for (const [rel, size, svg] of renders) {
    const png = await sharp(Buffer.from(svg)).resize(size, size).png({ compressionLevel: 9 }).toBuffer();
    const target = resolve(root, rel);
    await mkdir(dirname(target), { recursive: true });
    await writeFile(target, png);
    console.log(`  wrote ${rel} (${size}×${size}, ${(png.length / 1024).toFixed(1)} kB)`);
  }
};

await makeSvg();
await makePngs();
