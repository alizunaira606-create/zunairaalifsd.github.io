/**
 * The matching engine.
 *
 * Deliberately *not* an LLM. It is a transparent scorer:
 *
 *   1. normalise the input (lowercase, strip punctuation, transliterate Roman
 *      Urdu spellings, fold common typos)
 *   2. score every KB entry on token overlap, exact-phrase hits, whole-query
 *      similarity and keyword matches
 *   3. apply context bonuses so a follow-up like "and the price?" attaches to
 *      the service we were just discussing
 *   4. return the best entry, or a handover response if nothing clears the bar
 *
 * Because it is deterministic, every answer can be traced to a KB row — which
 * is what makes it safe for quotation enquiries.
 */

import { kb } from './kb/index.js';
import { catalogue } from './catalog.js';

/* ── Normalisation ──────────────────────────────────────────────────────── */

/** Roman Urdu → English token folding, so "kitna" and "price" meet. */
const URDU_MAP = {
  kitna: 'how much price cost',
  kitne: 'how much price cost',
  kitni: 'how much',
  paise: 'price money',
  paisay: 'price money',
  rate: 'price',
  kya: 'what',
  kia: 'what',
  hai: 'is',
  hain: 'are',
  ka: 'of',
  ke: 'of',
  ki: 'of',
  chahiye: 'need want',
  chahiya: 'need',
  karna: 'do make',
  karte: 'do',
  karti: 'do',
  karteho: 'do',
  ho: 'are',
  kaise: 'how',
  kese: 'how',
  kahan: 'where',
  kab: 'when',
  mujhe: 'me i',
  aap: 'you',
  ap: 'you',
  banate: 'make',
  banao: 'make',
  bana: 'make',
  dikhao: 'show',
  batao: 'tell',
  batayein: 'tell',
  bata: 'tell',
  sakte: 'can',
  sakta: 'can',
  hoga: 'will',
  lagega: 'cost take',
  lagegi: 'cost take',
  milega: 'get',
  milegi: 'get',
  din: 'days',
  waqt: 'time',
  time: 'time',
  kaam: 'work',
  kam: 'work',
  sample: 'example',
  bhai: 'brother',
  plz: 'please',
  pls: 'please',
  thx: 'thanks',
  thanx: 'thanks',
  u: 'you',
  ur: 'your',
  r: 'are',
  n: 'and',
  design: 'design',
  designing: 'design',
  designer: 'design',
  poster: 'poster graphic',
  banners: 'banner',
  cards: 'card',
  videos: 'video',
  reels: 'reel reels',
  thumbnails: 'thumbnail',
  logos: 'logo',
  prices: 'price',
  costs: 'cost',
  rates: 'price',
  websites: 'website',
  apps: 'app',
  menu: 'menu print',
  menus: 'menu print',
};

const STOP = new Set([
  'a', 'an', 'the', 'is', 'are', 'am', 'do', 'does', 'did', 'can', 'could', 'would',
  'i', 'me', 'my', 'we', 'you', 'your', 'it', 'this', 'that', 'to', 'for', 'of', 'on',
  'in', 'at', 'and', 'or', 'if', 'be', 'have', 'has', 'with', 'about', 'please', 'just',
  'also', 'any', 'how', 'what', 'when', 'where', 'who', 'which', 'want', 'need', 'get',
  'make', 'like', 'from', 'there', 'here', 'some', 'more', 'tell', 'show', 'give',
]);

/** Common misspellings mapped onto their intended token. */
const TYPO = {
  desgin: 'design', desing: 'design', desgn: 'design', designe: 'design',
  pric: 'price', prce: 'price', prise: 'price', prie: 'price',
  vide: 'video', vidio: 'video', vido: 'video', vdieo: 'video',
  logo: 'logo', logoo: 'logo', lgo: 'logo',
  pakage: 'package', packge: 'package', pkg: 'package',
  websit: 'website', wbsite: 'website', webiste: 'website',
  quot: 'quote', qoute: 'quote', quatation: 'quotation', qoutation: 'quotation',
  thumnail: 'thumbnail', thumbnal: 'thumbnail', thumbnil: 'thumbnail',
  editng: 'editing', edting: 'editing', editting: 'editing',
  brandng: 'branding', braning: 'branding', barnding: 'branding',
  insta: 'instagram', fb: 'facebook', ig: 'instagram',
  whatapp: 'whatsapp', whatsap: 'whatsapp', watsp: 'whatsapp',
  contect: 'contact', conatct: 'contact', cantact: 'contact',
  buisness: 'business', busines: 'business', buisnesss: 'business',
};

export function normalise(text) {
  if (typeof text !== 'string') return { raw: '', tokens: [], phrase: '' };
  const raw = text.slice(0, 500);
  let s = raw
    .toLowerCase()
    .replace(/[\u2018\u2019\u201c\u201d]/g, "'")
    .replace(/[^a-z0-9'\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  // Latin-script languages (Roman Urdu, Hinglish, SMS English) drop the final
  // "e". Re-inserting it before mapping recovers "karte"→"karta", "banae"→…
  const words = s.split(' ').filter(Boolean);
  const expanded = [];
  const addWord = (w, depth = 0) => {
    const folded = TYPO[w] ?? w;
    if (URDU_MAP[folded]) {
      expanded.push(folded);
      URDU_MAP[folded].split(' ').forEach((t) => {
        if (t && t !== folded) expanded.push(t);
      });
      return;
    }
    if (!depth && /[bcdfghjklmnpqrstvwxz]{2,}e$/.test(folded) === false && /e$/.test(folded)) {
      const withE = folded.slice(0, -1) + 'e';
      const bare = folded.slice(0, -1);
      const target = URDU_MAP[withE] ? withE : URDU_MAP[bare] ? bare : null;
      if (target) {
        addWord(target, 1);
        return;
      }
    }
    expanded.push(folded);
  };
  words.forEach((w) => addWord(w));

  // Deduplicate while preserving order (repeated tokens add no signal).
  const seenTok = new Set();
  const tokens = expanded.filter((t) => {
    if (t.length < 2 || STOP.has(t) || seenTok.has(t)) return false;
    seenTok.add(t);
    return true;
  });
  return { raw, tokens, phrase: expanded.join(' ') };
}

/* ── Scoring ────────────────────────────────────────────────────────────── */

const tokenSet = (tokens) => new Set(tokens);

// Pre-tokenise the KB once at module load — this is the whole reason matching
// stays instant with ~900 entries.
const INDEX = kb.map((entry) => {
  const qTexts = entry.q.map((q) => normalise(q));
  const qTokens = new Set(qTexts.flatMap((t) => t.tokens));
  const qPhrases = qTexts.map((t) => t.phrase);
  const matchTokens = new Set(
    (entry.match ?? []).flatMap((m) => normalise(String(m)).tokens)
  );
  return { entry, qTokens, qPhrases, matchTokens, primary: qTexts[0]?.phrase ?? '', qTokenMass: 0 };
});

/**
 * Inverse document frequency over the KB.
 *
 * Without this, "design" (in hundreds of entries) counts as much as "logo" (in
 * a handful), so "logo design price" drifts to the generic Graphic Design row.
 * Weighting rare tokens fixes that ordering without any hand-tuned list.
 */
const IDF = (() => {
  const df = new Map();
  INDEX.forEach((row) => {
    row.qTokens.forEach((t) => df.set(t, (df.get(t) ?? 0) + 1));
  });
  const total = INDEX.length;
  const map = new Map();
  df.forEach((count, token) => {
    map.set(token, Math.log(1 + total / count));
  });
  return map;
})();

const idf = (token) => IDF.get(token) ?? Math.log(1 + INDEX.length);

/**
 * Every token that names a concrete subject. If a follow-up contains none of
 * these ("and the price?"), it is genuinely vague and context should decide.
 */
const SUBJECT_TOKENS = (() => {
  const set = new Set();
  const add = (text) => normalise(text).tokens.forEach((t) => set.add(t));
  catalogue.forEach((service) => {
    add(service.name);
    add(service.id.replace(/-/g, ' '));
    service.deliverables.forEach(add);
    service.questions.forEach((q) => add(q.label));
  });
  return set;
})();

const namesSubject = (tokens) => [...tokens].some((t) => SUBJECT_TOKENS.has(t));

// Cache each row's total token weight once.
INDEX.forEach((row) => {
  let mass = 0;
  row.qTokens.forEach((t) => {
    mass += idf(t);
  });
  row.qTokenMass = mass || 1;
});

/**
 * Score one query against the index.
 * Returns a sorted list; the caller takes [0] if it clears `threshold`.
 */
export function search(query, { context = null, limit = 5 } = {}) {
  const { tokens, phrase } = normalise(query);
  if (!tokens.length && !phrase) return [];

  const qs = tokenSet(tokens);

  // A stopword-free fingerprint, so "what is included in the logo design"
  // and "Logo & Brand Identity" style phrasings can be compared on substance.
  const fingerprint = (toks) => [...toks].sort().join(' ');

  const results = [];
  // An exact phrasing must always win — context bonuses must never promote a
  // vaguer entry above the question the customer literally typed.
  const exact = [];

  for (const row of INDEX) {
    let score = 0;

    if (phrase && row.qPhrases.includes(phrase)) {
      exact.push(row.entry);
      continue;
    }

    let shared = 0;
    let sharedWeight = 0;
    row.qTokens.forEach((t) => {
      if (qs.has(t)) {
        shared += 1;
        sharedWeight += idf(t);
      }
    });

    if (shared) {
      // Whole-query containment: every meaningful word the customer typed is
      // present in this entry's question. That is the strongest non-exact signal.
      const contained = shared === qs.size && qs.size >= 2;
      if (contained) score += 46;

      const queryMass = [...qs].reduce((sum, t) => sum + idf(t), 0) || 1;
      score += (sharedWeight / queryMass) * 64;
      score += (sharedWeight / Math.max(row.qTokenMass, 1)) * 18;

      if (fingerprint(qs) === fingerprint(row.qTokens)) score += 30;

      let kwHits = 0;
      row.matchTokens.forEach((t) => {
        if (qs.has(t)) kwHits += 1;
      });
      score += Math.min(kwHits, 3) * 7;
    }

    // Typo tolerance, only as a last resort so it never outranks real overlap.
    if (score < 12) {
      let soft = 0;
      row.qTokens.forEach((t) => {
        if (t.length < 5) return;
        qs.forEach((q) => {
          if (q.length < 5 || q === t) return;
          if (t.slice(0, 4) === q.slice(0, 4)) soft += 1;
        });
      });
      score += Math.min(soft, 3) * 4;
    }

    if (score <= 0) continue;

    if (context?.lastId && row.entry.id === context.lastId) score -= 30;

    results.push({ entry: row.entry, score, row });
  }

  if (exact.length) {
    return exact.slice(0, limit).map((entry) => ({ entry, score: 200 }));
  }

  results.sort((a, b) => b.score - a.score || a.entry.id.localeCompare(b.entry.id));

  // Context is a tie-breaker, not a trump card. It only applies when the query
  // itself was vague ("and the price?"), so a specific question like "how much
  // for a logo" is never hijacked by whatever service was open before.
  const best = results.length ? results[0].score : 0;
  // A one- or two-word follow-up ("and the price?") carries almost no intent of
  // its own, so context decides. A longer, self-contained question does not
  // need it and is left alone.
  if (context && best < 120 && !namesSubject(qs)) {
    // Carry the *intent* of the best match (how-much, time, example, …) onto
    // the service that is already open, so "and the price?" asks about the
    // price of that service rather than of an arbitrary one.
    const intent = /^gen-[a-z-]+?-(how-much|alias-price|time|need|do-you-do|tell-more|example|start|yours|alias-do|alias-info)-/.exec(
      results[0]?.entry.id ?? ''
    )?.[1];
    results.forEach((r) => {
      if (context.cat && r.entry.cat === context.cat) r.score += 10;
      if (context.serviceId) {
        // "gen-" ids use the service slug; hyphenated slugs are also prefixed.
    const own =
      r.entry.id.startsWith(`gen-${context.serviceId}-`) ||
      r.entry.id.includes(`-${context.serviceId}-`);
        if (own && (!intent || r.entry.id.includes(`-${intent}-`))) r.score += 60;
        else if (own) r.score += 12;
        else if (r.entry.id.includes(context.serviceId)) r.score += 16;
      }
    });
    results.sort((a, b) => b.score - a.score || a.entry.id.localeCompare(b.entry.id));
  }

  return results.slice(0, limit).map(({ entry, score }) => ({ entry, score }));
}

/**
 * Best single answer, or null when nothing is confident enough.
 * `threshold` is intentionally high: a wrong confident answer is worse than an
 * honest handover to WhatsApp.
 */
export function answerFor(query, options = {}) {
  const { threshold = 28 } = options;
  const hits = search(query, options);
  if (!hits.length) return null;
  if (hits[0].score < threshold) return null;
  // Too close to call → still answer, but flag low confidence for the UI.
  const ambiguous = hits.length > 1 && hits[1].score >= hits[0].score * 0.92;
  return { ...hits[0], ambiguous, alternatives: hits.slice(1, 4) };
}

/* ── Suggested follow-ups ───────────────────────────────────────────────── */

/** Context-aware chips shown after an answer. */
export function followUpsFor(entry) {
  if (!entry) return ['Explore services', 'View offers', 'Contact on WhatsApp'];
  switch (entry.cat) {
    case 'pricing':
      return ['Request a quotation', 'See the offers', 'Which service fits?', 'Contact on WhatsApp'];
    case 'services':
    case 'offers':
      return ['Price for this', 'Request a quotation', 'Start an enquiry', 'See the portfolio'];
    case 'portfolio':
    case 'clients':
      return ['View the portfolio', 'Which service is this?', 'Request a quotation', 'Hire Zunaira'];
    case 'process':
      return ['Start an enquiry', 'Contact on WhatsApp', 'See the offers'];
    case 'contact':
      return ['Start an enquiry', 'View offers', 'See the services'];
    case 'privacy':
      return ['Start an enquiry', 'Contact on WhatsApp'];
    case 'unsupported':
      return ['Contact on WhatsApp', 'See what is offered'];
    default:
      return ['Explore services', 'View offers', 'Request a quotation', 'Contact on WhatsApp'];
  }
}

export const kbSize = kb.length;
