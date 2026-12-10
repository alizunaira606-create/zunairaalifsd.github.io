/**
 * The enquiry / order flow.
 *
 * A plain state machine over an ordered list of steps. No framework, no
 * backend: the whole session lives in memory (plus a sessionStorage draft so a
 * refresh does not lose the form).
 *
 * Design rules that matter:
 *   • Every value is length-capped and whitespace-collapsed on the way in.
 *   • Validation returns a human message, never throws.
 *   • Optional fields are skippable but still askable.
 *   • Nothing is ever described as "submitted" — the last step only *opens*
 *     WhatsApp with a prepared message.
 */

import { catalogue, catalogueById, offers, PRICE_UNKNOWN } from './catalog.js';

export const ORDER_TYPES = [
  'One-time project',
  'Redesign of existing material',
  'Ongoing / monthly work',
  'Not sure yet',
];

export const CONSENT_TEXT =
  'I agree that the details above may be shared with Zunaira Ali on WhatsApp so she can respond to this enquiry.';

const clean = (v) =>
  String(v ?? '')
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const MULTILINE_MAX = 900;

/** Unique, local-only reference. It identifies the draft, not an order. */
export function makeReference(date = new Date()) {
  const y = String(date.getFullYear()).slice(2);
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `ZA-${y}${m}${d}-${rand}`;
}

/* ── Step definitions ───────────────────────────────────────────────────── */

/**
 * A step: { key, label, hint, type, required, options?, max?, validate?, summary? }
 * `type` drives the input widget the UI renders.
 */
const BASE_STEPS = [
  {
    key: 'name',
    label: 'What is your name?',
    hint: 'First name is enough.',
    type: 'text',
    required: true,
    max: 60,
    validate: (v) => {
      if (v.length < 2) return 'Please write at least 2 characters.';
      if (!/[a-zA-Z\u0600-\u06FF]/.test(v)) return 'That does not look like a name.';
      return null;
    },
  },
  {
    key: 'phone',
    label: 'What WhatsApp number should Zunaira reply to?',
    hint: 'Include the country code, e.g. +92 300 1234567.',
    type: 'tel',
    required: true,
    max: 24,
    validate: (v) => {
      const digits = v.replace(/\D/g, '');
      if (digits.length < 7) return 'That number looks too short.';
      if (digits.length > 15) return 'That number looks too long.';
      return null;
    },
  },
  {
    key: 'email',
    label: 'Your email address?',
    hint: 'Optional — press Skip if you would rather not share it.',
    type: 'email',
    required: false,
    max: 120,
    validate: (v) =>
      v && !/^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/.test(v) ? 'That email address looks incomplete.' : null,
  },
  {
    key: 'country',
    label: 'Which country are you in?',
    hint: 'It helps with printing, delivery and time zones.',
    type: 'text',
    required: true,
    max: 60,
  },
  {
    key: 'service',
    label: 'Which service is this about?',
    hint: 'Pick the closest one — you can add detail later.',
    type: 'choice',
    required: true,
    options: () => catalogue.map((s) => ({ value: s.id, label: s.name })),
    validate: (v) => (catalogueById[v] ? null : 'Please choose a service from the list.'),
  },
  {
    key: 'offer',
    label: 'Would you like it based on one of the offers?',
    hint: 'Optional — or choose “No specific offer”.',
    type: 'choice',
    required: false,
    options: () => [
      ...offers.map((o) => ({ value: o.id, label: o.title })),
      { value: 'none', label: 'No specific offer' },
    ],
  },
  {
    key: 'orderType',
    label: 'What kind of work is this?',
    hint: 'Helps set expectations on scope.',
    type: 'choice',
    required: true,
    options: () => ORDER_TYPES.map((t) => ({ value: t, label: t })),
  },
  {
    key: 'requirements',
    label: 'Describe what you need.',
    hint: 'A few sentences is plenty: what the business does and what the work should achieve.',
    type: 'textarea',
    required: true,
    max: MULTILINE_MAX,
    validate: (v) => (v.length < 10 ? 'A little more detail, please — at least 10 characters.' : null),
  },
  {
    key: 'style',
    label: 'Any style preference?',
    hint: 'e.g. minimal, bold, luxury, playful — or Skip.',
    type: 'text',
    required: false,
    max: 160,
  },
  {
    key: 'audience',
    label: 'Who is the audience?',
    hint: 'e.g. local families, university students, restaurant diners.',
    type: 'text',
    required: false,
    max: 200,
  },
  {
    key: 'deliverables',
    label: 'What should be delivered?',
    hint: 'e.g. 12 posts, 1 logo, a 30-second video.',
    type: 'text',
    required: false,
    max: 200,
  },
  {
    key: 'quantity',
    label: 'Roughly how many pieces?',
    hint: 'A number or range is fine — or Skip.',
    type: 'text',
    required: false,
    max: 60,
  },
  {
    key: 'references',
    label: 'Any references or links?',
    hint: 'Optional — Instagram, a Drive folder, a design you like.',
    type: 'text',
    required: false,
    max: 300,
  },
  {
    key: 'deadline',
    label: 'Do you have a deadline?',
    hint: 'A date or “flexible”. Zunaira will confirm what is realistic.',
    type: 'text',
    required: false,
    max: 80,
  },
  {
    key: 'budget',
    label: 'Any budget range in mind?',
    hint: 'Optional — it helps scope the work honestly. No price is agreed here.',
    type: 'text',
    required: false,
    max: 80,
  },
  {
    key: 'notes',
    label: 'Anything else to add?',
    hint: 'Optional final notes.',
    type: 'textarea',
    required: false,
    max: MULTILINE_MAX,
  },
];

/** Service-specific questions come straight from the catalogue. */
function serviceSteps(serviceId) {
  const service = catalogueById[serviceId];
  if (!service) return [];
  return service.questions.map((q) => ({
    key: `svc_${q.key}`,
    label: q.label,
    hint: q.hint,
    type: 'text',
    required: false,
    max: 200,
    serviceId,
  }));
}

const CONSENT_STEP = {
  key: 'consent',
  label: 'Before we finish',
  hint: CONSENT_TEXT,
  type: 'consent',
  required: true,
};

/** Ordered steps for the current data (service answers change the order). */
export function stepsFor(data) {
  const steps = [];
  for (const step of BASE_STEPS) {
    steps.push(step);
    if (step.key === 'service') {
      const extra = serviceSteps(data.service);
      if (extra.length) steps.push(...extra);
    }
  }
  steps.push(CONSENT_STEP);
  return steps;
}

/* ── Session ────────────────────────────────────────────────────────────── */

export function createSession() {
  return {
    data: {},
    index: 0,
    reference: makeReference(),
    startedAt: Date.now(),
    touched: new Set(),
  };
}

export function currentStep(state) {
  const steps = stepsFor(state.data);
  return steps[Math.min(state.index, steps.length - 1)];
}

export function stepCount(state) {
  return stepsFor(state.data).length;
}

/**
 * Apply a value to the current step.
 * Returns { ok, error?, state?, done? } — never throws.
 */
export function submitStep(state, rawValue) {
  const step = currentStep(state);
  const isSkip = rawValue === null || rawValue === undefined;

  if (isSkip && step.required) {
    return { ok: false, error: `${step.label} is needed before we can continue.` };
  }

  let value = '';
  if (!isSkip) {
    value = step.type === 'textarea' ? clean(rawValue).slice(0, step.max ?? MULTILINE_MAX) : clean(rawValue).slice(0, step.max ?? 200);
    if (step.type === 'consent') value = rawValue ? 'yes' : '';
  }

  if (!isSkip && step.required && !value) {
    return { ok: false, error: 'This one is required — please add something.' };
  }

  if (step.validate) {
    const error = step.validate(value);
    if (error) return { ok: false, error };
  }

  const data = { ...state.data };
  if (isSkip) delete data[step.key];
  else data[step.key] = value;

  return { ok: true, state: { ...state, data, touched: new Set([...state.touched, step.key]) } };
}

/** Advance. Returns { done: true } when the review screen should show. */
export function advance(state) {
  const steps = stepsFor(state.data);
  const nextIndex = state.index + 1;
  if (nextIndex >= steps.length) return { done: true, state };
  return { done: false, state: { ...state, index: nextIndex } };
}

export function goBack(state) {
  if (state.index === 0) return { done: false, state };
  return { done: false, state: { ...state, index: state.index - 1 } };
}

/** Jump to a specific step (used by the review screen's Edit links). */
export function goToStep(state, key) {
  const steps = stepsFor(state.data);
  const idx = steps.findIndex((s) => s.key === key);
  return idx === -1 ? state : { ...state, index: idx };
}

/* ── Review + summary ───────────────────────────────────────────────────── */

const labelFor = (key, value) => {
  if (key === 'service') return catalogueById[value]?.name ?? value;
  if (key === 'offer') return offers.find((o) => o.id === value)?.title ?? value;
  if (key === 'consent') return 'Consent given';
  return value;
};

const SUMMARY_ORDER = [
  'name',
  'phone',
  'email',
  'country',
  'service',
  'offer',
  'orderType',
  'requirements',
  'style',
  'audience',
  'deliverables',
  'quantity',
  'references',
  'deadline',
  'budget',
  'notes',
];

/** Rows for the review card: [{ key, label, value, stepKey }] */
export function summaryRows(state) {
  const steps = stepsFor(state.data);
  const byKey = new Map(steps.map((s) => [s.key, s]));
  const rows = [];

  for (const key of SUMMARY_ORDER) {
    const value = state.data[key];
    if (!value) continue;
    if (key === 'offer' && value === 'none') continue;
    rows.push({
      key,
      label: byKey.get(key)?.label?.replace(/\?$/, '') ?? key,
      value: labelFor(key, value),
      stepKey: key,
    });
  }

  for (const [key, value] of Object.entries(state.data)) {
    if (!key.startsWith('svc_') || !value) continue;
    const step = byKey.get(key);
    rows.push({
      key,
      label: step?.label?.replace(/\?$/, '') ?? key,
      value,
      stepKey: key,
    });
  }

  return rows;
}

/**
 * The WhatsApp message. This is the *only* place the enquiry leaves the page,
 * and it only leaves when the visitor presses Send inside WhatsApp.
 */
export function summaryMessage(state) {
  const { data } = state;
  const lines = [];
  const service = catalogueById[data.service];

  lines.push('Hello Zunaira, I would like to discuss a project.');
  lines.push('');
  lines.push(`Reference: ${state.reference} (chatbot draft — not an order yet)`);
  lines.push('');
  lines.push('— Project —');
  lines.push(`Service: ${service?.name ?? data.service}`);
  if (data.offer && data.offer !== 'none') {
    lines.push(`Offer: ${offers.find((o) => o.id === data.offer)?.title ?? data.offer}`);
  }
  lines.push(`Work type: ${data.orderType}`);
  lines.push(`Price reference: ${service?.price ?? PRICE_UNKNOWN} (to be confirmed)`);
  lines.push('');
  lines.push('— Requirement —');
  lines.push(data.requirements);

  const extras = [];
  if (data.style) extras.push(['Style', data.style]);
  if (data.audience) extras.push(['Audience', data.audience]);
  if (data.deliverables) extras.push(['Deliverables', data.deliverables]);
  if (data.quantity) extras.push(['Quantity', data.quantity]);
  if (data.references) extras.push(['References', data.references]);
  if (data.deadline) extras.push(['Deadline', data.deadline]);
  if (data.budget) extras.push(['Budget indication', data.budget]);

  for (const [key, value] of Object.entries(data)) {
    if (!key.startsWith('svc_') || !value) continue;
    const step = stepsFor(data).find((s) => s.key === key);
    extras.push([step?.label?.replace(/\?$/, '') ?? key, value]);
  }

  if (extras.length) {
    lines.push('');
    lines.push('— Details —');
    extras.forEach(([k, v]) => lines.push(`${k}: ${v}`));
  }

  lines.push('');
  lines.push('— Contact —');
  lines.push(`Name: ${data.name}`);
  lines.push(`WhatsApp: ${data.phone}`);
  if (data.email) lines.push(`Email: ${data.email}`);
  lines.push(`Country: ${data.country}`);
  if (data.notes) lines.push(`Notes: ${data.notes}`);

  lines.push('');
  lines.push('I understand this is an enquiry only and that scope, price and timeline are confirmed by Zunaira.');

  return lines.join('\n');
}

/** Rehydrate a saved draft safely (older drafts may be malformed). */
export function restoreSession(snapshot, { maxAgeMs = 6 * 60 * 60 * 1000 } = {}) {
  if (!snapshot || typeof snapshot !== 'object') return null;
  const { data, index, reference, savedAt } = snapshot;
  if (!data || typeof data !== 'object') return null;
  if (typeof savedAt === 'number' && Date.now() - savedAt > maxAgeMs) return null;

  const safe = {};
  for (const [k, v] of Object.entries(data)) {
    if (typeof v !== 'string') continue;
    if (k.startsWith('svc_')) safe[k] = v.slice(0, 200);
    else if (['requirements', 'notes'].includes(k)) safe[k] = v.slice(0, MULTILINE_MAX);
    else safe[k] = v.slice(0, 320);
  }

  const steps = stepsFor(safe);
  const safeIndex = Number.isInteger(index) ? Math.max(0, Math.min(index, steps.length - 1)) : 0;

  return {
    data: safe,
    index: safeIndex,
    reference: typeof reference === 'string' && /^ZA-\d{6}-[A-Z0-9]{4}$/.test(reference) ? reference : makeReference(),
    startedAt: Date.now(),
    touched: new Set(Object.keys(safe)),
  };
}

export function serialiseSession(state) {
  return { data: state.data, index: state.index, reference: state.reference, savedAt: Date.now() };
}
