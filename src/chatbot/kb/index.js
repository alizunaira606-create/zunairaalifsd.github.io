/**
 * Knowledge base assembly.
 *
 * Combines the hand-written core entries with the generated phrasal variations
 * and deduplicates them, then exposes the flat list plus per-category views.
 *
 * `kbStats` reports the true, measured number of distinct entries — the UI shows
 * this figure rather than a marketing number.
 */

import { coreEntries, offerEntries, serviceEntries } from './entries.js';
import {
  buildExpanded,
  clientEntries,
  offerVariations,
  policyEntries,
} from './expanded.js';

const base = [...coreEntries, ...offerEntries, ...serviceEntries];

const textOf = (entry) => entry.q[0].toLowerCase().replace(/\s+/g, ' ').trim();

const expanded = buildExpanded(
  base.map((e) => e.id),
  base.map(textOf)
);

const all = [...base, ...expanded, ...clientEntries, ...offerVariations, ...policyEntries];

// Final safety net: one entry per canonical question text.
const seen = new Set();
export const kb = [];
for (const entry of all) {
  const key = textOf(entry);
  if (seen.has(key)) continue;
  seen.add(key);
  kb.push(entry);
}

/** Category metadata for the browse UI. */
export const kbCategories = [
  { id: 'general', label: 'General & Profile' },
  { id: 'services', label: 'Services' },
  { id: 'pricing', label: 'Pricing' },
  { id: 'portfolio', label: 'Portfolio' },
  { id: 'clients', label: 'Client Projects' },
  { id: 'offers', label: 'Offers & Packages' },
  { id: 'process', label: 'Process & Delivery' },
  { id: 'order', label: 'Orders' },
  { id: 'contact', label: 'Contact & Hiring' },
  { id: 'privacy', label: 'Privacy' },
  { id: 'unsupported', label: 'Not Offered' },
];

/** Counts per category, and the honest total. */
export const kbStats = (() => {
  const counts = Object.fromEntries(kbCategories.map((c) => [c.id, 0]));
  kb.forEach((e) => {
    counts[e.cat] = (counts[e.cat] ?? 0) + 1;
  });
  return { total: kb.length, counts };
})();

/** Every distinct alias across the KB — used by the test suite. */
export const kbDistinctQuestions = (() => {
  const set = new Set();
  kb.forEach((e) => e.q.forEach((q) => set.add(q.toLowerCase().replace(/\s+/g, ' ').trim())));
  return set;
})();
