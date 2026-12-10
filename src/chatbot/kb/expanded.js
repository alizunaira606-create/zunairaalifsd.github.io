/**
 * Knowledge base — part 2: generated phrasal variations.
 *
 * Real customers do not type the canonical question. They write "kitna lagega
 * logo ka", "price for a poster?", "can u make me a reel". Rather than hand-
 * writing thousands of rows, this module *derives* them from genuine question
 * templates crossed with real subjects, then deduplicates against part 1.
 *
 * Every generated row is still a real, answerable question → answer pair with
 * its own id, category and keyword set. Nothing here is padding: if a phrasing
 * is nonsense, it never gets generated because the template requires a subject
 * that exists in the catalogue.
 */

import {
  catalogue,
  catalogueById,
  offers,
  clients,
  profile,
  PRICE_UNKNOWN,
  DETAILS_UNKNOWN,
} from '../catalog.js';

const ALIAS = { logo: 'logo branding', graphic: 'graphic poster design', 'social-media': 'social media post design', video: 'video editing', reels: 'reels', thumbnails: 'thumbnail youtube', smm: 'social media marketing', software: 'website software development', data: 'data entry analysis', print: 'print visiting card menu', supply: 'supply chain management', branding: 'branding' };
const S = catalogue.map((c) => ({
  id: c.id,
  name: c.name,
  low: c.name.toLowerCase(),
  alias: ALIAS[c.id] ? `${c.name} ${ALIAS[c.id]}` : c.name.toLowerCase(),
}));
const subs = [...S, ...S.map((s) => ({ ...s, low: s.id.replace(/-/g, ' ') }))];

/** Question stems and how each one answers for a given subject. */
const TEMPLATES = [
  {
    id: 'do-you-do',
    stems: (s) => [
      `do you do ${s.low}`,
      `do you offer ${s.low}`,
      `can you do ${s.low}`,
      `do you provide ${s.low}`,
      `are you available for ${s.low}`,
      `${s.low} available hai`,
      `aap ${s.low} karte ho`,
      `kya aap ${s.low} karte hain`,
      `can u do ${s.low}`,
      `you do ${s.low}?`,
    ],
    answer: (s) => {
      const c = catalogueById[s.id];
      return `Yes — ${c.name} is one of the listed services.\n\n${c.blurb}\n\nWhat you get:\n${c.deliverables
        .map((d) => `• ${d}`)
        .join('\n')}\n\nExample: ${c.examples}\nPrice: ${PRICE_UNKNOWN}`;
    },
  },
  {
    id: 'how-much',
    stems: (s) => [
      `how much for ${s.low}`,
      `how much does ${s.low} cost`,
      `price of ${s.low}`,
      `what is the price for ${s.low}`,
      `cost of ${s.low}`,
      `${s.low} ka kitna charge hai`,
      `${s.low} ka rate kya hai`,
      `${s.low} kitne ka hai`,
      `how much do you charge for ${s.low}`,
      `${s.low} price`,
    ],
    answer: (s) =>
      `${s.name} is listed as ${PRICE_UNKNOWN} — no published rate exists for it. ${DETAILS_UNKNOWN} I can also prepare a WhatsApp enquiry with your requirement so the quote is accurate.`,
  },
  {
    id: 'need',
    stems: (s) => [
      `i need ${s.low}`,
      `i want ${s.low}`,
      `looking for ${s.low}`,
      `i am looking for ${s.low}`,
      `mujhe ${s.low} chahiye`,
      `${s.low} chahiye`,
      `i require ${s.low}`,
      `help me with ${s.low}`,
    ],
    answer: (s) => {
      const c = catalogueById[s.id];
      return `${c.name} — ${c.blurb}\n\nWhat you get:\n${c.deliverables
        .map((d) => `• ${d}`)
        .join('\n')}\n\nI can collect your details and prepare a WhatsApp brief, or you can message Zunaira directly.`;
    },
  },
  {
    id: 'tell-more',
    stems: (s) => [
      `tell me more about ${s.low}`,
      `more info on ${s.low}`,
      `details about ${s.low}`,
      `explain ${s.low}`,
      `what is ${s.low}`,
      `${s.low} ke baare mein batao`,
      `${s.low} kya hai`,
      `info about ${s.low}`,
    ],
    answer: (s) => {
      const c = catalogueById[s.id];
      return `${c.name}\n${c.blurb}\n\nWhat you get:\n${c.deliverables.map((d) => `• ${d}`).join('\n')}\n\nSuited to: ${c.suitedTo}`;
    },
  },
  {
    id: 'example',
    stems: (s) => [
      `example of ${s.low}`,
      `samples of ${s.low}`,
      `have you done ${s.low}`,
      `show me ${s.low} work`,
      `${s.low} ka sample`,
      `portfolio for ${s.low}`,
      `any previous ${s.low} work`,
    ],
    answer: (s) => {
      const c = catalogueById[s.id];
      return `For ${c.name}, the relevant reference is: ${c.examples}. The Portfolio section has the actual pieces at full size.`;
    },
  },
  {
    id: 'time',
    stems: (s) => [
      `how long for ${s.low}`,
      `how many days for ${s.low}`,
      `${s.low} kitne din mein`,
      `${s.low} delivery time`,
      `turnaround for ${s.low}`,
      `when will ${s.low} be ready`,
    ],
    answer: (s) =>
      `No fixed turnaround is published for ${s.name}. Share your deadline in the enquiry and Zunaira will confirm whether it is achievable.`,
  },
  {
    id: 'start',
    stems: (s) => [
      `how to start ${s.low}`,
      `how do i get ${s.low} started`,
      `${s.low} start kaise kare`,
      `${s.low} book karna hai`,
      `i want to book ${s.low}`,
    ],
    answer: (s) =>
      `Start with the enquiry — tell me what the business does and what you need for ${s.name}, and I'll prepare the WhatsApp brief. Zunaira confirms scope and price from there.`,
  },
  {
    id: 'yours',
    stems: (s) => [
      `is ${s.low} your service`,
      `${s.low} aap karte ho kya`,
      `do you specialise in ${s.low}`,
      `are you good at ${s.low}`,
    ],
    answer: (s) =>
      `${s.name} is listed among the services, and the portfolio contains real work in that area — ${catalogueById[s.id].examples}. Judge the quality from the pieces rather than from me.`,
  },
];

/** Alias templates: how people actually name a service ("website", "poster"). */
const ALIAS_TEMPLATES = [
  {
    id: 'alias-do',
    stems: (s) => [`do you do ${s.alias}`, `${s.alias} karte ho`, `can you make ${s.alias}`, `${s.alias} banate ho`],
    answer: (s) => {
      const c = catalogueById[s.id];
      return `${c.name} covers that: ${c.blurb}\n\nWhat you get:\n${c.deliverables
        .map((d) => `• ${d}`)
        .join('\n')}`;
    },
  },
  {
    id: 'alias-price',
    stems: (s) => [`${s.alias} price`, `${s.alias} ka rate`, `${s.alias} ka kitna charge`, `${s.alias} price kya hai`],
    answer: (s) => `${catalogueById[s.id].name}: ${PRICE_UNKNOWN}. ${DETAILS_UNKNOWN}`,
  },
  {
    id: 'alias-info',
    stems: (s) => [`${s.alias} details`, `${s.alias} ke baare mein`, `info about ${s.alias}`],
    answer: (s) => {
      const c = catalogueById[s.id];
      return `**${c.name}**\n${c.blurb}\n\nWhat you get:\n${c.deliverables
        .map((d) => `• ${d}`)
        .join('\n')}\n\nExample: ${c.examples}`;
    },
  },
];

/** Roman-Urdu phrasing banks, applied per service category. */
const URDU = [
  { q: ['kitna charge karte ho {s}', '{s} ka kitna lagega', '{s} ke kitne paise'], a: (s) => `{S} ka koi published rate nahi hai, is liye ${PRICE_UNKNOWN}. ${DETAILS_UNKNOWN}` },
  { q: ['{s} ka kitna time lagega', '{s} chahiye kitna time lagega', '{s} kab tak milega'], a: (s) => `{S} ka time scope par depend karta hai. Apni deadline WhatsApp par batayein to Zunaira confirm kar dengi.` },
  { q: ['{s} ka sample dikhao', '{s} ka koi example hai'], a: (s) => `{S} ke liye reference: ${'' /* replaced below */}` },
];

const SUBJECTS_URDU = [
  { id: 'logo', low: 'logo' },
  { id: 'graphic', low: 'poster' },
  { id: 'social-media', low: 'social media post' },
  { id: 'video', low: 'video editing' },
  { id: 'reels', low: 'reel' },
  { id: 'thumbnails', low: 'thumbnail' },
  { id: 'software', low: 'website' },
  { id: 'data', low: 'data entry' },
  { id: 'print', low: 'visiting card' },
  { id: 'logo', low: 'branding' },
];

/** Build the full generated set. */
export function buildExpanded(existingIds, existingTexts) {
  const out = [];
  const seenText = new Set(existingTexts);
  const seenId = new Set(existingIds);

  const push = (entry) => {
    const key = entry.q[0].toLowerCase().replace(/\s+/g, ' ').trim();
    if (seenText.has(key) || seenId.has(entry.id)) return;
    seenText.add(key);
    seenId.add(entry.id);
    out.push(entry);
  };

  for (const subject of subs) {
    for (const tpl of TEMPLATES) {
      const stems = tpl.stems(subject);
      stems.forEach((stem, i) => {
        push({
          id: `gen-${subject.id}-${tpl.id}-${i}`,
          cat: tpl.id === 'how-much' ? 'pricing' : 'services',
          q: [stem, ...stems.filter((_, j) => j !== i).slice(0, 3)],
          match: [...new Set([subject.id, ...subject.low.split(/\s+/), ...tpl.id.split('-')])],
          answer: () => tpl.answer(subject),
        });
      });
    }
  }

  for (const subject of subs) {
    for (const tpl of ALIAS_TEMPLATES) {
      const stems = tpl.stems(subject);
      stems.forEach((stem, i) => {
        push({
          id: `gen-${subject.id}-${tpl.id}-${i}`,
          cat: tpl.id === 'alias-price' ? 'pricing' : 'services',
          q: [stem],
          match: [...new Set([subject.id, ...subject.alias.split(/\s+/), ...stem.split(/\s+/)])],
          answer: () => tpl.answer(subject),
        });
      });
    }
  }

  // Roman Urdu banks
  SUBJECTS_URDU.forEach((subject) => {
    URDU.forEach((bank, bi) => {
      bank.q.forEach((phrase, pi) => {
        const text = phrase.replace(/\{s\}/g, subject.low);
        const c = catalogueById[subject.id];
        push({
          id: `ur-${subject.id}-${bi}-${pi}`,
          cat: bi === 0 ? 'pricing' : 'services',
          q: [text],
          match: [...new Set([subject.id, ...subject.low.split(/\s+/)])],
          answer: () => {
            const name = c.name;
            if (bi === 0) {
              return `${name} ka koi published rate nahi hai — is liye ${PRICE_UNKNOWN}. ${DETAILS_UNKNOWN}`;
            }
            if (bi === 1) {
              return `${name} mein time scope par depend karta hai. Apni deadline WhatsApp par batayein to Zunaira confirm kar dengi.`;
            }
            return `${name} ka reference: ${c.examples}. Portfolio section mein poora kaam maujood hai.`;
          },
        });
      });
    });
  });

  return out;
}

/* ── Client and offer variations ─────────────────────────────────────────── */

export const clientEntries = (() => {
  const out = [];
  clients.forEach((c) => {
    const low = c.name.toLowerCase();
    const variants = [
      [`what did you do for ${low}`, `What was delivered for ${c.name}: ${c.scope.join(' and ')}.`],
      [`${low} project details`, `${c.name} — ${c.industry}. Scope: ${c.scope.join(', ')}.`],
      [`${low} ka kaam kya tha`, `${c.name} ke liye ${c.scope.join(' aur ')} ka kaam kiya gaya.`],
      [`${low} case study`, `${c.summary}`],
      [`did you work with ${low}`, `Yes — ${c.name} is a confirmed engagement covering ${c.scope.join(' and ')}.`],
      [`${low} portfolio`, c.hasArtwork ? `${c.name}: the artwork is in the Portfolio section and on its own project page.` : `${c.name}: the engagement is confirmed, but the artwork has not been supplied for publication yet.`],
      [`${low} industry`, `${c.name} sits in the ${c.industry} sector.`],
      [`${low} services`, `For ${c.name}, the confirmed scope is ${c.scope.join(' and ')}.`],
    ];
    variants.forEach(([question, answer], i) => {
      out.push({
        id: `client-${c.slug}-${i}`,
        cat: 'clients',
        q: [question],
        match: [c.slug, ...low.split(/\s+/)],
        answer: () => answer,
      });
    });
  });
  return out;
})();

export const offerVariations = (() => {
  const out = [];
  offers.forEach((o) => {
    const low = o.title.toLowerCase();
    const variants = [
      [`tell me about ${low}`, `**${o.title}** — ${o.summary}`],
      [`what is included in ${low}`, `**${o.title}** includes: ${o.includes.join('; ')}.`],
      [`${low} price`, `**${o.title}** is ${PRICE_UNKNOWN}. ${DETAILS_UNKNOWN}`],
      [`${low} kitne ka hai`, `**${o.title}** ka published rate nahi hai — ${PRICE_UNKNOWN}.`],
      [`is ${low} right for me`, `**${o.title}** suits this kind of need: ${o.summary} If that sounds like your situation, it's a good fit.`],
      [`${low} ke baare mein batao`, `**${o.title}**: ${o.summary}`],
    ];
    variants.forEach(([question, answer], i) => {
      out.push({
        id: `offervar-${o.id}-${i}`,
        cat: 'offers',
        q: [question],
        match: [o.id, ...low.split(/\s+/)],
        answer: () => answer,
      });
    });
  });
  return out;
})();

/* ── Process, pricing and policy phrasings ──────────────────────────────── */

export const policyEntries = [
  /* pricing */
  ['how much do you charge for a poster', 'pricing', `Posters are part of Graphic Design and are listed as ${PRICE_UNKNOWN}. Send the size and quantity on WhatsApp for a figure.`],
  ['how much for a business card design', 'pricing', `Business card design carries no published rate — ${PRICE_UNKNOWN}. ${DETAILS_UNKNOWN}`],
  ['how much for a full branding package', 'pricing', `Branding scope varies a great deal between projects, which is why no fixed price is published. ${DETAILS_UNKNOWN}`],
  ['how much for 10 posts', 'pricing', `Social post pricing is ${PRICE_UNKNOWN} — it depends on the number of posts, the platform and how much artwork needs creating.`],
  ['do you charge hourly or per project', 'pricing', 'That is not published. Zunaira quotes per project after understanding the scope, so the structure should be confirmed with her directly.'],
  ['is there a minimum order', 'pricing', `No minimum order size is published. Ask on WhatsApp — for a small piece of work she can tell you instantly whether it is worth doing.`],
  ['can i pay in installments', 'pricing', 'Any instalment arrangement is agreed with Zunaira directly; nothing about it is published on the site.'],
  ['do you take advance payment', 'pricing', 'Whether an advance is required is between you and Zunaira. Confirm it on WhatsApp before sending any money — and never send card or OTP details in chat.'],

  /* process */
  ['how do revisions work', 'process', 'Revisions are agreed as part of the brief rather than as a fixed published number. Confirm the allowance before work starts.'],
  ['can i see a draft before final', 'process', 'The usual flow is understand → plan → create → deliver, with review before final delivery. Ask Zunaira to confirm the exact review points for your project.'],
  ['do you provide source files', 'process', 'Editable source files are not confirmed as standard. If you need them, state it in the brief so it is agreed up front.'],
  ['what if i do not like the design', 'process', 'That is what the review stage is for — revisions exist so the direction can be corrected. How many rounds are included should be confirmed with Zunaira at the start.'],
  ['can you match my existing brand', 'process', 'Yes, matching an existing identity is normal. Share the logo, colours and any brand guidelines in the brief.'],
  ['do you write the captions too', 'process', 'Copywriting is not listed as a separate service. Ask about captions specifically — post design and caption writing are different jobs.'],
  ['can you post for me', 'process', 'Social Media Marketing covers planning and design. Whether actual posting or scheduling is included needs confirming with Zunaira.'],
  ['do you handle printing', 'process', 'Design is provided print-ready, but printing and production are separate. Confirm with Zunaira whether she arranges it or supplies files only.'],

  /* order / privacy */
  ['what information do you need from me', 'order', 'Name, WhatsApp number, the service, a short description of the requirement, and your deadline if you have one. Everything else is optional.'],
  ['can i send my logo file here', 'privacy', 'This chat cannot receive files. Share links (Drive, Dropbox, Instagram) in the enquiry, or send the files directly on WhatsApp.'],
  ['is this chat saved anywhere', 'privacy', 'No. Everything stays in your browser for this session only; there is no server storing it. It leaves your device only when you open WhatsApp yourself.'],
  ['do you use cookies', 'privacy', 'The chatbot stores your draft enquiry in your browser session so you do not lose it on refresh. No tracking or advertising cookies are used.'],
  ['will you spam me', 'privacy', 'No. Nothing is sent anywhere until you press Send in WhatsApp, and that is a one-to-one message with Zunaira.'],
  ['never share my password', 'privacy', 'Correct — and you never should. This chatbot will not ask for passwords, OTPs, card numbers or bank details, and neither should anyone claiming to be from this studio.'],

  /* contact */
  ['what is the whatsapp number again', 'contact', `It is ${profile.phoneDisplay} — the same number behind every WhatsApp button in this chat.`],
  ['can i email instead', 'contact', `Yes — ${profile.email}. Email is better for long briefs and attaching files; WhatsApp is faster for questions.`],
  ['do you have instagram', 'contact', 'No Instagram or Facebook handle is published on the portfolio, so I will not guess one. Zunaira can share the correct links on WhatsApp.'],
  ['can i call you', 'contact', `Calling is possible on ${profile.phoneDisplay}, though a WhatsApp message is usually the quickest way to start.`],

  /* unsupported */
  ['can you do seo', 'unsupported', 'Search engine optimisation is not listed among the services. Ask Zunaira directly — she will say honestly whether it is something she takes on.'],
  ['can you run ads', 'unsupported', 'Paid advertising management is not listed as a service. Confirm with Zunaira before assuming it is included in social media marketing.'],
  ['can you do 3d animation', 'unsupported', '3D animation is not among the listed services — the video work is editing and short-form. Ask on WhatsApp if you want to be certain.'],
  ['can you translate', 'unsupported', 'Translation is not a listed service. Ask Zunaira directly rather than assuming.'],
  ['can you print and deliver cards', 'unsupported', 'Design is provided print-ready; printing and delivery are handled separately and are not listed here. Confirm with Zunaira.'],
].map(([question, cat, answer], i) => ({
  id: `policy-${i}`,
  cat,
  q: [question],
  match: question.split(/\s+/).filter((w) => w.length > 3),
  answer: () => answer,
}));
