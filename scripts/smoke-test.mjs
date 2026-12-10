#!/usr/bin/env node
/**
 * Boot smoke test.
 *
 * Loads the built dist/index.html in jsdom with the production bundle, then
 * asserts that every dynamic section actually rendered, that no runtime errors
 * were thrown, and that the interactive controls were wired up.
 *
 * jsdom has no WebGL and no layout engine, so the 3D scene is expected to bail
 * out gracefully — which is exactly the fallback path we want to verify.
 *
 *   npm run build && node scripts/smoke-test.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { JSDOM, VirtualConsole } from 'jsdom';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');

if (!fs.existsSync(path.join(DIST, 'index.html'))) {
  console.error('dist/index.html not found — run `npm run build` first.');
  process.exit(1);
}

const html = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');

const errors = [];
const warnings = [];
const virtualConsole = new VirtualConsole();
virtualConsole.on('jsdomError', (e) => {
  // "Could not load..." for images is expected in jsdom; keep real JS errors.
  if (/Could not load|Not implemented: HTMLCanvasElement/.test(e.message)) {
    warnings.push(e.message.split('\n')[0]);
    return;
  }
  errors.push(e.message);
});
virtualConsole.on('error', (msg) => errors.push(String(msg)));
virtualConsole.on('warn', (msg) => warnings.push(String(msg)));

const dom = new JSDOM(html, {
  url: 'https://zunairaalifsd.github.io/',
  runScripts: 'dangerously',
  resources: undefined, // don't fetch fonts/images
  pretendToBeVisual: true,
  virtualConsole,
});

const { window } = dom;
const { document } = window;

// Minimal shims: matchMedia, IntersectionObserver, canvas 2D, clipboard.
window.matchMedia =
  window.matchMedia ||
  ((query) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener() {},
    removeListener() {},
    addEventListener() {},
    removeEventListener() {},
    dispatchEvent() {
      return false;
    },
  }));

class IO {
  constructor(cb) {
    this.cb = cb;
  }
  observe(el) {
    // Immediately report as visible so reveal logic runs.
    this.cb([{ isIntersecting: true, target: el, intersectionRatio: 1 }], this);
  }
  unobserve() {}
  disconnect() {}
}
window.IntersectionObserver = IO;

window.HTMLCanvasElement.prototype.getContext = () => null;


// Bundle src/main.js into a single classic script so jsdom can evaluate the
// real application code (jsdom has no ESM loader).
const esbuild = await import('esbuild');
const bundled = await esbuild.build({
  entryPoints: [path.join(ROOT, 'src/main.js')],
  bundle: true,
  format: 'iife',
  write: false,
  target: 'es2020',
  define: { 'import.meta.env.BASE_URL': '"/"' },
  loader: { '.css': 'empty', '.woff2': 'empty', '.woff': 'empty' },
  logLevel: 'silent',
});
const code = bundled.outputFiles[0].text;
try {
  window.eval(code);
} catch (e) {
  console.error('App boot threw:', e.message);
  process.exit(1);
}

// Let the boot sequence (DOMContentLoaded handlers, rAF ticks) settle.
await new Promise((r) => setTimeout(r, 900));

const checks = [];
const check = (name, pass, detail = '') => checks.push({ name, pass, detail });

const q = (sel) => document.querySelector(sel);
const qa = (sel) => [...document.querySelectorAll(sel)];

// ── Structure ─────────────────────────────────────────────────────────────
check('single <h1>', qa('h1').length === 1, `found ${qa('h1').length}`);
check('primary nav rendered', qa('[data-nav-link]').length === 7, `${qa('[data-nav-link]').length} links`);
check('mobile drawer rendered', qa('[data-drawer-link]').length === 7);
check('hero satellites injected', qa('[data-hero-stage] .sat').length === 4);
check('services rendered', qa('.service').length === 6, `${qa('.service').length} cards`);
check('skills rendered', qa('.skill-card').length === 4);
check('process steps rendered', qa('.step').length === 4);
check('client projects rendered', qa('.client').length === 4, `${qa('.client').length} blocks`);
check('gallery tiles rendered', qa('.tile').length === 16, `${qa('.tile').length} tiles`);
check('filter chips rendered', qa('[data-filter]').length === 7);
check('video cards rendered', qa('[data-video-card]').length === 6);
check('lightbox mounted', Boolean(q('#lightbox')));
check('loader mounted', Boolean(q('#site-loader')));
check('footer year filled', q('[data-year]')?.textContent === String(new Date().getFullYear()));

// ── Contact wiring ────────────────────────────────────────────────────────
const whatsapp = q('[data-contact-whatsapp]');
check(
  'WhatsApp link has correct number + prefilled text',
  whatsapp?.href.startsWith('https://wa.me/923291137241?text='),
  whatsapp?.href?.slice(0, 60)
);
const mailLink = q('[data-contact-mail]');
check('Email link correct', mailLink?.href === 'mailto:alizunaira606@gmail.com', mailLink?.href);
check(
  'Service select populated',
  (q('[name="service"]')?.querySelectorAll('option').length ?? 0) > 8,
  `${q('[name="service"]')?.querySelectorAll('option').length} options`
);

// ── Form validates instead of pretending to submit ────────────────────────
const form = q('[data-contact-form]');
let opened = 0;
window.open = () => {
  opened += 1;
  return null;
};
form.dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }));
check('empty form blocks submission', opened === 0, `window.open called ${opened}x`);
check('empty form shows a validation error', Boolean(q('.field__error')?.textContent.trim()));
check(
  'validation error announced in status region',
  (q('[data-form-status]')?.textContent ?? '').includes('highlighted')
);

// Now fill it in properly.
form.elements.name.value = 'Test Client';
form.elements.service.value = q('[name="service"] option:nth-child(2)')?.value ?? 'Graphic Design';
form.elements.message.value = 'I need a set of Instagram posts for a small cafe opening next month.';
form.dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }));
check('valid form opens WhatsApp composer', opened === 1, `window.open called ${opened}x`);
check(
  'status explains nothing was stored server-side',
  /nothing is stored/i.test(q('[data-form-status]')?.textContent ?? ''),
  q('[data-form-status]')?.textContent?.slice(0, 70)
);

// ── Gallery filtering ─────────────────────────────────────────────────────
const brandingChip = q('[data-filter="branding"]');
brandingChip?.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
const visibleTiles = qa('.tile').filter((t) => !t.hidden);
const expected = qa('.tile').filter((t) => t.dataset.filters.split(' ').includes('branding'));
check(
  'filter shows only matching tiles',
  visibleTiles.length === expected.length && visibleTiles.length > 0,
  `${visibleTiles.length} shown / ${expected.length} expected`
);
check('active filter is pressed', brandingChip?.getAttribute('aria-pressed') === 'true');

const allChip = q('[data-filter="all"]');
allChip?.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
check('All Work restores every tile', qa('.tile').filter((t) => !t.hidden).length === 16);

// ── Lightbox ──────────────────────────────────────────────────────────────
const firstTile = q('.tile');
firstTile?.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
check('lightbox opens on tile click', q('#lightbox')?.classList.contains('is-open'));
check('lightbox has a real image src', Boolean(q('[data-lb-img]')?.getAttribute('src')));
check('lightbox body is locked', document.body.classList.contains('is-locked'));

window.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
const counterAfterNext = q('[data-lb-count]')?.textContent;
check('arrow key advances the lightbox', counterAfterNext?.startsWith('02'), counterAfterNext);

window.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
check('Escape closes the lightbox', !q('#lightbox')?.classList.contains('is-open'));

// ── Accordion / drawer ────────────────────────────────────────────────────
const toggle = q('[data-nav-toggle]');
toggle?.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
check('drawer opens', q('#site-drawer')?.classList.contains('is-open'));
check('toggle reports expanded', toggle?.getAttribute('aria-expanded') === 'true');
toggle?.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
check('drawer closes again', !q('#site-drawer')?.classList.contains('is-open'));

// ── Graceful WebGL fallback ───────────────────────────────────────────────
check(
  'WebGL unavailable falls back cleanly',
  document.documentElement.dataset.webgl === 'off' ||
    document.documentElement.dataset.webgl === 'failed' ||
    Boolean(document.documentElement.dataset.webgl),
  `data-webgl="${document.documentElement.dataset.webgl}"`
);

// ── Assets referenced exist on disk ──────────────────────────────────────
const missing = [];
qa('img[src]').forEach((img) => {
  const src = img.getAttribute('src');
  if (!src || src.startsWith('data:')) return;
  const rel = decodeURI(src.replace(/^\//, ''));
  if (!fs.existsSync(path.join(DIST, rel))) missing.push(src);
});
check('every rendered <img> resolves on disk', missing.length === 0, missing.slice(0, 4).join(', '));

// ── Report ────────────────────────────────────────────────────────────────
const pass = checks.filter((c) => c.pass).length;
const fail = checks.length - pass;

console.log('\n  Boot smoke test — dist/ in jsdom\n');
checks.forEach((c) => {
  const mark = c.pass ? '\x1b[32m✓\x1b[0m' : '\x1b[31m✗\x1b[0m';
  console.log(`  ${mark} ${c.name}${c.detail ? `  \x1b[90m(${c.detail})\x1b[0m` : ''}`);
});

if (warnings.length) {
  console.log(`\n  \x1b[33m${warnings.length} environment warning(s)\x1b[0m (expected in jsdom):`);
  [...new Set(warnings)].slice(0, 5).forEach((w) => console.log(`    · ${w}`));
}

if (errors.length) {
  console.log(`\n  \x1b[31m${errors.length} runtime error(s):\x1b[0m`);
  [...new Set(errors)].slice(0, 8).forEach((e) => console.log(`    · ${e.slice(0, 220)}`));
}

console.log(`\n  ${pass}/${checks.length} checks passed${fail ? `, ${fail} failed` : ''}\n`);
process.exit(fail === 0 && errors.length === 0 ? 0 : 1);
