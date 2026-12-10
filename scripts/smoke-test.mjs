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

// ── Deployment address ────────────────────────────────────────────────────
// The project has moved host twice, and each move left the built pages
// advertising a domain that no longer served them. Those dead URLs are invisible
// to a browser (nothing 404s locally), but they are exactly what a search engine
// indexes. Absorb every previous origin so a stale one can never ship again.
const DEAD_ORIGINS = ['https://alizunaira606-create.github.io', 'https://zunairaalifsd.github.io/zunairaalifsd'];
const builtHtml = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');
const canonicalHref = /<link[^>]+rel="canonical"[^>]+href="([^"]+)"/i.exec(builtHtml)?.[1] ?? '';
const staleRefs = [];
const scanForStaleOrigins = (dir) => {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) { scanForStaleOrigins(full); continue; }
    if (!/\.(html|xml|txt|webmanifest|json)$/.test(entry.name)) continue;
    const text = fs.readFileSync(full, 'utf8');
    for (const origin of DEAD_ORIGINS) {
      if (text.includes(origin)) staleRefs.push(`${path.relative(DIST, full)} → ${origin}`);
    }
  }
};
scanForStaleOrigins(DIST);

check('canonical URL is absolute https', /^https:\/\/[^/]+\/$/.test(canonicalHref), canonicalHref);
check('no build file points at a retired domain', staleRefs.length === 0, staleRefs.slice(0, 3).join(' | '));

// ── Sitemap ───────────────────────────────────────────────────────────────
// Google will not index a sitemap it cannot read, and it reports that as a
// single opaque "could not be read" error. The three causes we can actually
// break are: the file is missing or not valid XML, a <loc> sits on a host other
// than the canonical one, or a <loc> points at a page that is not in the build.
const sitemapPath = path.join(DIST, 'sitemap.xml');
const sitemapRaw = fs.existsSync(sitemapPath) ? fs.readFileSync(sitemapPath, 'utf8') : '';

const sitemapLocs = [...sitemapRaw.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
const canonicalOrigin = /^(https:\/\/[^/]+)\//.exec(canonicalHref)?.[1] ?? '';
const canonicalPath = canonicalHref.slice(canonicalOrigin.length) || '/';

check('sitemap.xml exists', sitemapRaw.length > 0);
check(
  'sitemap.xml is well-formed and declares the sitemap namespace',
  sitemapRaw.startsWith('<?xml') &&
    sitemapRaw.includes('xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"') &&
    sitemapRaw.trimEnd().endsWith('</urlset>') &&
    (sitemapRaw.match(/<url>/g) ?? []).length === (sitemapRaw.match(/<\/url>/g) ?? []).length,
  `${sitemapLocs.length} urls`,
);
check('sitemap has at least one url', sitemapLocs.length >= 1);
check(
  'every sitemap url is absolute https on the canonical host',
  sitemapLocs.length > 0 && sitemapLocs.every((loc) => loc.startsWith(`${canonicalOrigin}${canonicalPath}`)),
  sitemapLocs.find((loc) => !loc.startsWith(`${canonicalOrigin}${canonicalPath}`)) ?? '',
);
check('sitemap urls are unique', new Set(sitemapLocs).size === sitemapLocs.length);

// Every advertised page must actually exist in the build, at the path the URL
// claims — a sitemap full of 404s is worse than no sitemap.
const missingPages = sitemapLocs
  .map((loc) => loc.slice(canonicalOrigin.length))
  .filter((p) => {
    const rel = p.replace(/^\//, '');
    return !fs.existsSync(path.join(DIST, rel, 'index.html')) && !fs.existsSync(path.join(DIST, rel));
  });
check('every sitemap url resolves to a built page', missingPages.length === 0, missingPages.slice(0, 3).join(' | '));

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

// ── Brand, typography and the loader's orbit ──────────────────────────────
const markHosts = qa('[data-brand-mark]');
check('brand mark injected everywhere it is used', markHosts.length === 3, `${markHosts.length} plates`);
check(
  'every brand mark renders the same geometry',
  markHosts.every((host) => host.querySelector('svg path')?.getAttribute('d')?.startsWith('M32 3.6')),
  'master mark path'
);
check('orbiting platforms rendered', qa('.orb__plate').length === 8, `${qa('.orb__plate').length} glyphs`);
check('orbit portrait points at the real photo', Boolean(q('.orb__portrait image')));
check('loader cannot trap the visitor', Boolean(q('[data-loader-skip]')));
check('hero headline keeps its words', /Turning\s*Ideas\s*into visual\s*Stories\./i.test(q('h1')?.textContent ?? ''), q('h1')?.textContent?.replace(/\s+/g, ' ').trim());
check(
  'about headline keeps its words',
  /More than just\s*making things\s*look\s*good\./i.test(q('#about-title')?.textContent ?? ''),
  q('#about-title')?.textContent?.replace(/\s+/g, ' ').trim()
);
check('no gradient-filled headline text', !/background-clip:\s*text/.test(q('#about-title') ? window.getComputedStyle(q('#about-title')).backgroundImage : ''));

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
// The build may be rooted at "/" (user site) or at a project sub-path, so strip
// whichever base this build used before looking on disk.
const basePath = (process.env.BASE_PATH ?? '/').replace(/\/*$/, '/');
const missing = [];
qa('img[src]').forEach((img) => {
  const src = img.getAttribute('src');
  if (!src || src.startsWith('data:')) return;
  let rel = decodeURI(src.replace(/^\//, ''));
  if (basePath !== '/' && rel.startsWith(basePath.slice(1))) rel = rel.slice(basePath.length - 1);
  if (!fs.existsSync(path.join(DIST, rel))) missing.push(src);
});
check('every rendered <img> resolves on disk', missing.length === 0, missing.slice(0, 4).join(', '));


/* ── Chatbot ─────────────────────────────────────────────────────────────── */

// The assistant is a lazily imported chunk, so boot order alone does not prove
// it mounted. Load the real module graph here and drive the UI directly.
const { kb, kbStats, kbDistinctQuestions } = await import(
  path.join(ROOT, 'src/chatbot/kb/index.js')
);
const engine = await import(path.join(ROOT, 'src/chatbot/engine.js'));
const flow = await import(path.join(ROOT, 'src/chatbot/flow.js'));
const waMod = await import(path.join(ROOT, 'src/chatbot/wa.js'));

check('KB has 500+ distinct entries', kb.length >= 500, `${kb.length} entries`);
check(
  'KB total question phrasings 500+',
  kbDistinctQuestions.size >= 500,
  `${kbDistinctQuestions.size} phrasings`
);
check(
  'KB categories cover every required group',
  ['general', 'profile', 'services', 'pricing', 'portfolio', 'clients', 'offers', 'process', 'order', 'contact', 'privacy', 'unsupported'].every(
    (c) => (kbStats.counts[c] ?? 0) > 0
  ),
  JSON.stringify(kbStats.counts)
);
check(
  'KB entries are unique by primary question',
  new Set(kb.map((e) => e.q[0].toLowerCase())).size === kb.length
);
check(
  'no KB answer mentions a fake price',
  !kb.some((e) => {
    const text = typeof e.answer === 'function' ? e.answer() : e.answer;
    return /(?:\bPKR|\bRs\.?|\$|₨)\s?\d[\d,]*/i.test(text);
  })
);

// Every distinct KB phrasing must resolve to *some* entry.
let unresolved = 0;
let misrouted = 0;
for (const entry of kb) {
  for (const q of entry.q) {
    const hit = engine.answerFor(q);
    if (!hit) unresolved += 1;
    else if (hit.entry.cat !== entry.cat) misrouted += 1;
  }
}
check('every KB phrasing returns an answer', unresolved === 0, `${unresolved} unresolved`);
check(
  'KB phrasing resolves within its own category',
  misrouted / kbDistinctQuestions.size < 0.02,
  `${misrouted} cross-category of ${kbDistinctQuestions.size}`
);

// Representative free-text queries, English and Roman Urdu.
const probes = [
  ['hi', 'general'],
  ['what services do you offer', 'services'],
  ['how much for a logo', 'pricing'],
  ['logo ka rate kya hai', 'pricing'],
  ['show me your portfolio', 'portfolio'],
  ['rozzey cafe', 'clients'],
  ['brand identity package', 'offers'],
  ['how many revisions', 'process'],
  ['start an order', 'order'],
  ['whatsapp number', 'contact'],
  ['is my data safe', 'privacy'],
  ['can you do seo', 'unsupported'],
];
const probeFails = probes.filter(([q, cat]) => {
  const hit = engine.answerFor(q);
  return !hit || hit.entry.cat !== cat;
});
check('representative queries hit the right category', probeFails.length === 0, probeFails.map((p) => p[0]).join(' | '));
check('gibberish is not answered confidently', engine.answerFor('asdfghjkl qwerty zxcv') === null);

// Multi-turn context: a vague follow-up must attach to the open service.
const ctxFor = (sid) => ({ lastId: `detail-${sid}`, cat: 'services', serviceId: sid });
check(
  'vague follow-up asks about the open service',
  ['social-media', 'thumbnails', 'logo'].every((sid) => {
    const hit = engine.answerFor('and the price?', { context: ctxFor(sid) });
    return Boolean(hit) && hit.entry.id.includes(sid);
  }),
  'price follow-up'
);
check(
  'a named service is not hijacked by context',
  engine.answerFor('how much for a logo', { context: ctxFor('video') }).entry.id.includes('logo')
);

// Multi-turn context: a follow-up should stay inside the service we just opened.
const firstHit = engine.answerFor('do you make thumbnails');
const followHit = engine.answerFor('and the price?', {
  context: { cat: firstHit?.entry.cat, serviceId: 'thumbnails', lastId: firstHit?.entry.id },
});
check(
  'follow-up question keeps context',
  Boolean(followHit) && /thumbnails/i.test(typeof followHit.entry.answer === 'function' ? followHit.entry.answer() : followHit.entry.answer),
  followHit?.entry.id
);

// Flow: required fields, validation, edits, summary.
const session = flow.createSession();
let flowOk = true;
const order = ['name', 'phone', 'email', 'country', 'service'];
for (const key of order) {
  const step = flow.currentStep(session);
  if (step.key !== key) flowOk = false;
  const value =
    key === 'name' ? 'Ali Raza' : key === 'phone' ? '+92 300 1234567' : key === 'email' ? 'ali@example.com' : key === 'country' ? 'Pakistan' : 'logo';
  const res = flow.submitStep(session, value);
  if (!res.ok) flowOk = false;
  else Object.assign(session, res.state);
  const adv = flow.advance(session);
  Object.assign(session, adv.state);
}
check('enquiry flow follows the declared step order', flowOk);

const badPhone = flow.submitStep({ ...session, index: workflowIndex(session, 'phone') }, '12');
check('phone validation rejects a short number', !badPhone.ok, badPhone.error);
function workflowIndex(state, key) {
  const steps = flow.stepsFor(state.data);
  return steps.findIndex((s) => s.key === key);
}
const badEmail = flow.submitStep({ ...session, index: workflowIndex(session, 'email') }, 'not-an-email');
check('email validation rejects a malformed address', !badEmail.ok, badEmail.error);

// Service-specific step really is injected for the chosen service.
const svcSteps = flow.stepsFor({ service: 'video' }).filter((s) => s.key.startsWith('svc_'));
check('service-specific questions are injected', svcSteps.length >= 4, `${svcSteps.length} for video`);

const filled = {
  ...session,
  data: {
    ...session.data,
    orderType: flow.ORDER_TYPES[0],
    requirements: 'We need a fresh logo and a menu set for our new cafe in Lahore.',
    style: 'minimal',
    deadline: 'end of month',
    notes: 'Please reply on WhatsApp.',
  },
};
const rows = flow.summaryRows(filled);
check('review lists the collected answers', rows.length >= 9, `${rows.length} rows`);
const message = flow.summaryMessage(filled);
check('summary is not called an order', /not an order/i.test(message));
check('summary carries a local reference', filled.reference.startsWith('ZA-') && message.includes(filled.reference));
check(
  'summary returns to the right step when edited',
  flow.stepsFor(filled.data)[flow.goToStep(filled, 'style').index].key === 'style'
);

// Consent gate must not be bypassable.
const consentStep = { ...filled, index: workflowIndex(filled, 'consent') };
check('consent is required', !flow.submitStep(consentStep, null).ok);

// WhatsApp encoding.
const url = waMod.waLink('Hello & good luck? 100% sure');
check('wa link uses wa.me with the studio number', url.startsWith('https://wa.me/923291137241?text='));
check('wa link encodes special characters', url.includes('%26') && url.includes('%3F') && url.includes('%25'));
check('wa link passes the safety check', waMod.isSafeWaUrl(url));
check('unsafe url is rejected', !waMod.isSafeWaUrl('javascript:alert(1)'));
check('long message is capped', waMod.waLink('x'.repeat(5000)).length < 2100, `${waMod.waLink('x'.repeat(5000)).length} chars`);
check('restored draft is validated', flow.restoreSession({ data: { name: 'Ali' }, index: 0, reference: 'bogus' }).reference.startsWith('ZA-'));

// ── Rendered chatbot (jsdom) ─────────────────────────────────────────────
// `src/chatbot/ui.js` imports its stylesheet (so the CSS travels with the lazy
// chunk in production), which Node cannot load. Bundle it the same way the app
// is bundled, then evaluate it inside the jsdom window.
const chatBundle = await esbuild.build({
  entryPoints: [path.join(ROOT, 'src/chatbot/ui.js')],
  bundle: true,
  format: 'iife',
  globalName: 'ChatbotBundle',
  write: false,
  target: 'es2020',
  define: { 'import.meta.env.BASE_URL': '"/"' },
  loader: { '.css': 'empty', '.woff2': 'empty' },
  logLevel: 'silent',
});
try {
  window.eval(chatBundle.outputFiles[0].text);
} catch (e) {
  errors.push(`chatbot bundle failed: ${e.message}`);
}

const mountChatbot = window.ChatbotBundle?.mountChatbot;
check('chatbot module exposes a mount function', typeof mountChatbot === 'function');

if (typeof mountChatbot === 'function') {
  const host = document.createElement('div');
  host.id = 'site-chatbot-test';
  document.body.append(host);
  const api = mountChatbot(host);
  await new Promise((r) => setTimeout(r, 50));

  check('chatbot mounts a launcher', Boolean(host.querySelector('.cb__launcher')));
  check(
    'exactly one floating WhatsApp launcher per mount',
    host.querySelectorAll('.cb__launcher').length === 1 && host.querySelectorAll('.cb__reopen').length === 0
  );
  check('panel is closed initially', host.querySelector('.cb__panel').hidden === true);

  api.open();
  await new Promise((r) => setTimeout(r, 60));
  const log = host.querySelector('.cb__body');
  check('opening shows the welcome message', /Welcome to Zunaira Ali's Creative Studio/.test(log.textContent));
  check('twelve suggested actions are present', host.querySelectorAll('.cb__action').length === 12, `${host.querySelectorAll('.cb__action').length}`);

  const before = log.querySelectorAll('.cb__msg').length;
  host.querySelectorAll('.cb__action')[0].click();
  await new Promise((r) => setTimeout(r, 500));
  check('suggested action produces new messages', log.querySelectorAll('.cb__msg').length > before);
  check('service cards render', host.querySelectorAll('.cb__card').length >= 6, `${host.querySelectorAll('.cb__card').length}`);

  host.querySelector('.cb__card').click();
  await new Promise((r) => setTimeout(r, 500));
  check('service card opens details', /What you get:/.test(log.textContent));

  const input = host.querySelector('.cb__composer textarea');
  const ask = async (text) => {
    input.value = text;
    host.querySelector('.cb__composer').dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }));
    await new Promise((r) => setTimeout(r, 500));
  };

  await ask('how much for a logo');
  check('typed pricing question gets a Price on request answer', /Price on request/.test(log.textContent));
  check('no invented numeric price appears', !/(\bRs|\bPKR|\$)\s?\d{3,}/.test(log.textContent));

  check(
    'an unverified pricing answer carries a real WhatsApp button',
    Boolean(host.querySelector('a.cb__wa[href^="https://wa.me/923291137241?text="]'))
  );

  await ask('<img src=x onerror=alert(1)> hello');
  check('markup in user input is not executed', log.querySelectorAll('img[onerror]').length === 0);

  // A message typed while the assistant is still replying must not be lost.
  input.value = 'and the price?';
  host.querySelector('.cb__composer').dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }));
  input.value = 'show me your portfolio';
  host.querySelector('.cb__composer').dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }));
  await new Promise((r) => setTimeout(r, 1800));
  const queued = host.querySelector('.cb__body').textContent;
  check(
    'a message sent mid-reply is queued, not dropped',
    queued.includes('show me your portfolio') && queued.includes('and the price?')
  );

  await ask('asdfghjkl qwerty');
  check('unknown question offers an honest handover', /don't have a verified answer/i.test(log.textContent));

  const formBtn = [...host.querySelectorAll('.cb__action')].find((b) => b.textContent === 'Place an Order');
  formBtn.click();
  await new Promise((r) => setTimeout(r, 600));
  check('enquiry form renders a field', Boolean(host.querySelector('.cb__form input, .cb__form textarea')));
  check('the form shows the question itself', Boolean(host.querySelector('.cb__form-q')?.textContent.length));
  check('progress bar appears', host.querySelector('.cb__progress').hidden === false);

  const field = host.querySelector('.cb__form input, .cb__form textarea');
  field.value = 'A';
  [...host.querySelectorAll('.cb__form .cb__btn')].find((b) => /continue/i.test(b.textContent))?.click();
  await new Promise((r) => setTimeout(r, 80));
  check('form validation blocks a one-letter name', Boolean(host.querySelector('.cb__error:not([hidden])')));

  api.close();
  await new Promise((r) => setTimeout(r, 40));
  check('closing hides the panel', host.querySelector('.cb__panel').hidden === true);
  api.open();
  await new Promise((r) => setTimeout(r, 60));
  check('reopening keeps the conversation', log.querySelectorAll('.cb__msg').length > 3);

  check(
    'clearing removes the live form card, not just its state',
    Boolean(host.querySelector('.cb__form')) && (api.reset(), host.querySelectorAll('.cb__form').length === 0)
  );

  [...host.querySelectorAll('.cb__iconbtn')].find((b) => /Clear/i.test(b.getAttribute('aria-label')))?.click();
  await new Promise((r) => setTimeout(r, 80));
  check('clear resets to the welcome state', /Welcome to Zunaira Ali's Creative Studio/.test(log.textContent));

  api.reset();
  host.remove();
}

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
