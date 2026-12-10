/**
 * Chatbot UI.
 *
 * Vanilla DOM only. Two rules are enforced everywhere:
 *
 *   1. Never set innerHTML from a value that contains user input or KB text —
 *      everything is built with createElement/createTextNode. The only inline
 *      markup understood is the tiny **bold** / • bullet subset produced by our
 *      own content module, parsed into real nodes.
 *   2. Every control does something real. No decorative buttons.
 */

import './chatbot.css';
import { el, trapFocus } from '../lib/dom.js';
import { answerFor, search } from './engine.js';
import { catalogue, catalogueById, offers, profile } from './catalog.js';
import { kbStats } from './kb/index.js';
import {
  createSession,
  currentStep,
  stepCount,
  submitStep,
  advance,
  goBack,
  goToStep,
  summaryRows,
  summaryMessage,
  serialiseSession,
  restoreSession,
  CONSENT_TEXT,
} from './flow.js';
import { waLink, openWa } from './wa.js';

const DRAFT_KEY = 'za-chat-draft-v1';
const LANG_KEY = 'za-chat-lang';
const MAX_INPUT = 400;

/* ── Icons ─────────────────────────────────────────────────────────────── */

const WA_PATH =
  'M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.76-1.66-2.06-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.01-1.04 2.47s1.06 2.87 1.21 3.07c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.62.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35zM12 21.5a9.5 9.5 0 0 1-4.85-1.32l-.35-.2-3.6.94.96-3.51-.23-.36A9.5 9.5 0 1 1 12 21.5zM12 1C5.93 1 1 5.93 1 12c0 1.94.51 3.83 1.48 5.5L1 23l5.64-1.48A10.94 10.94 0 0 0 12 23c6.07 0 11-4.93 11-11S18.07 1 12 1z';

const icon = (paths, { size = 24, fill = false, stroke = !fill } = {}) => {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  if (fill) {
    svg.setAttribute('fill', 'currentColor');
  } else {
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '1.8');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
  }
  svg.setAttribute('width', String(size));
  svg.setAttribute('height', String(size));
  const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  p.setAttribute('d', paths);
  svg.append(p);
  return svg;
};

const ICONS = {
  wa: () => icon(WA_PATH, { fill: true }),
  close: () => icon('M6 6l12 12M18 6L6 18'),
  reset: () => icon('M3 12a9 9 0 1 0 3-6.7M3 4v5h5'),
  send: () => icon('M4 12l16-8-6 8 6 8-16-8z', { fill: true }),
  down: () => icon('M6 9l6 6 6-6'),
};

/* ── Text rendering (safe) ─────────────────────────────────────────────── */

/**
 * Parse the tiny markup subset our content emits into DOM nodes.
 * `**bold**` → <strong>, leading `• ` → list item, blank line → paragraph break.
 * Everything else is inserted as text, so a hostile string cannot inject HTML.
 */
function richText(input) {
  const frag = document.createDocumentFragment();
  const blocks = String(input).split(/\n{2,}/);

  blocks.forEach((block, bi) => {
    if (bi) frag.append(document.createElement('br'));
    const lines = block.split('\n');
    let list = null;

    const appendLine = (line, target) => {
      const parts = line.split(/\*\*(.+?)\*\*/g);
      parts.forEach((part, i) => {
        if (!part) return;
        if (i % 2 === 1) {
          const strong = document.createElement('strong');
          strong.textContent = part;
          target.append(strong);
        } else {
          target.append(document.createTextNode(part));
        }
      });
    };

    lines.forEach((line, li) => {
      const bullet = /^\s*[•\-*]\s+(.*)$/.exec(line);
      if (bullet) {
        if (!list) {
          list = document.createElement('ul');
          frag.append(list);
        }
        const item = document.createElement('li');
        appendLine(bullet[1], item);
        list.append(item);
        return;
      }
      list = null;
      const p = document.createElement('span');
      appendLine(line, p);
      if (li) frag.append(document.createElement('br'));
      frag.append(p);
    });
  });

  return frag;
}

const timeNow = (lang) =>
  new Date().toLocaleTimeString(lang === 'ur' ? 'en-PK' : undefined, {
    hour: '2-digit',
    minute: '2-digit',
  });

/* ── Copy (bilingual UI chrome) ────────────────────────────────────────── */

const COPY = {
  en: {
    launcher: 'Chat with the studio',
    title: 'Zunaira Ali · Creative Studio',
    sub: 'Assistant · replies instantly',
    placeholder: 'Ask about services or an order…',
    welcome:
      "Hi! Welcome to Zunaira Ali's Creative Studio. I'm an assistant built into this site — not a person, and not a general AI. I can explain the services, show the client work, and prepare a WhatsApp message for you. What would you like to do?",
    disclaimer: 'Rule-based assistant · details confirmed by Zunaira on WhatsApp',
    clear: 'Clear conversation',
    close: 'Close chat',
    send: 'Send message',
    typing: 'Typing',
    opening: 'Opening WhatsApp…',
    needsForm: 'Let me take a few details so the message is complete.',
  },
  ur: {
    launcher: 'Studio se baat karein',
    title: 'Zunaira Ali · Creative Studio',
    sub: 'Assistant · foran jawab',
    placeholder: 'Services ya order poochhein…',
    welcome:
      'Assalam o alaikum! Zunaira Ali ke Creative Studio mein khush aamdeed. Main is site mein lagi ek assistant hoon — insaan nahi, aur general AI bhi nahi. Main services, client work batati hoon aur aap ke liye WhatsApp message tayyar karti hoon. Aap kya karna chahenge?',
    disclaimer: 'Rule-based assistant · tafseel Zunaira WhatsApp par confirm karengi',
    clear: 'Baat cheet saaf karein',
    close: 'Chat band karein',
    send: 'Message bhejein',
    typing: 'Typing',
    opening: 'WhatsApp khul raha hai…',
    needsForm: 'Kuch tafseel le loon taake message mukammal ho.',
  },
};

/** Crude but useful Roman-Urdu detector for the language toggle. */
const URDU_HINTS =
  /(kya|kia|kaise|kese|kitna|kitne|chahiye|chahiya|karna|karte|karti|mujhe|aap|hai|hain|nahi|nahin|batao|batayein|banate|banao|dikhao|kahan|kab|acha|theek|shukriya|salam|alaikum|bhai|yaar|kaam|paisay|paise|rate)/i;

export function detectLang(text) {
  return URDU_HINTS.test(String(text)) ? 'ur' : 'en';
}

/* ── Main mount ────────────────────────────────────────────────────────── */

export function mountChatbot(root = document.querySelector('#site-chatbot')) {
  if (!root) return null;

  const state = {
    open: false,
    lang: (() => {
      try {
        const saved = localStorage.getItem(LANG_KEY);
        return saved === 'ur' ? 'ur' : 'en';
      } catch {
        return 'en';
      }
    })(),
    busy: false,
    messages: [],
    ctx: { lastId: null, cat: null, serviceId: null },
    form: null, // null | { session }
    reviewed: false,
    queue: [], // messages typed while the assistant is still replying
  };

  const copy = () => COPY[state.lang];

  /* ── Shell ───────────────────────────────────────────────────────────── */

  const launcher = el('button', {
    class: 'cb__launcher',
    type: 'button',
    'aria-expanded': 'false',
    'aria-controls': 'cb-panel',
    title: 'Open the studio assistant (rule-based, not a person)',
  });
  launcher.append(
    el('span', { class: 'cb__launcher-icon' }, [ICONS.wa()]),
    el('span', { class: 'cb__launcher-label', text: copy().launcher }),
    el('span', { class: 'cb__launcher-dot', 'aria-hidden': 'true' })
  );

  const headTitle = el('h2', { class: 'cb__head-title', id: 'cb-title', text: copy().title });
  const headSub = el('p', { class: 'cb__head-sub' });
  headSub.append(el('i', { 'aria-hidden': 'true' }), document.createTextNode(copy().sub));

  const langBtn = el('button', {
    class: 'cb__iconbtn',
    type: 'button',
    'aria-label': 'Switch language between English and Roman Urdu',
    title: 'English / Roman Urdu',
  });
  langBtn.append(el('span', { text: state.lang === 'ur' ? 'EN' : 'اردو', style: 'font-size:0.68rem;font-weight:700;letter-spacing:0.02em' }));

  const clearBtn = el('button', {
    class: 'cb__iconbtn',
    type: 'button',
    'aria-label': copy().clear,
    title: copy().clear,
  });
  clearBtn.append(ICONS.reset());

  const closeBtn = el('button', {
    class: 'cb__iconbtn',
    type: 'button',
    'aria-label': copy().close,
    title: copy().close,
  });
  closeBtn.append(ICONS.close());

  const progress = el('div', { class: 'cb__progress', hidden: true, 'aria-hidden': 'true' });
  const progressBar = el('i');
  progress.append(progressBar);

  const body = el('div', { class: 'cb__body', id: 'cb-log', role: 'log', 'aria-live': 'polite', 'aria-relevant': 'additions' });

  const input = el('textarea', {
    rows: '1',
    'aria-label': copy().placeholder,
    placeholder: copy().placeholder,
    maxlength: String(MAX_INPUT),
    autocomplete: 'off',
    enterkeyhint: 'send',
  });

  const sendBtn = el('button', {
    class: 'cb__send',
    type: 'submit',
    'aria-label': copy().send,
    title: copy().send,
  });
  sendBtn.append(ICONS.send());

  const disclaimer = el('p', { class: 'cb__disclaimer' });
  const disclaimerLead = el('span');
  const disclaimerTail = el('span', { class: 'cb__disclaimer-tail' });
  disclaimer.append(disclaimerLead, disclaimerTail);
  const setDisclaimer = () => {
    disclaimerLead.textContent =
      state.lang === 'ur'
        ? `Rule-based assistant · ${kbStats.total} jawab`
        : `Rule-based assistant · ${kbStats.total} answers`;
    disclaimerTail.textContent =
      state.lang === 'ur' ? ' · tafseel WhatsApp par' : ' · details confirmed on WhatsApp';
  };
  setDisclaimer();

  const composer = el('form', { class: 'cb__composer' }, [input, sendBtn]);
  const foot = el('div', { class: 'cb__foot' }, [composer, disclaimer]);

  const head = el('div', { class: 'cb__head' }, [
    el('div', { class: 'cb__avatar', 'aria-hidden': 'true', text: 'ZA' }),
    el('div', { class: 'cb__head-text' }, [headTitle, headSub]),
    el('div', { class: 'cb__head-actions' }, [langBtn, clearBtn, closeBtn]),
  ]);

  const panel = el('section', {
    class: 'cb__panel',
    id: 'cb-panel',
    role: 'dialog',
    'aria-modal': 'false',
    'aria-labelledby': 'cb-title',
    hidden: true,
  }, [head, progress, body, foot]);

  root.classList.add('cb');
  root.append(launcher, panel);

  let releaseTrap = null;

  /* ── Message primitives ──────────────────────────────────────────────── */

  const scrollToEnd = () => {
    requestAnimationFrame(() => {
      body.scrollTop = body.scrollHeight;
    });
  };

  const push = (node) => {
    body.append(node);
    scrollToEnd();
  };

  const stamp = () =>
    el('span', { class: 'cb__time', text: timeNow(state.lang) });

  const bubbleFor = (text, role) => {
    const wrap = el('div', { class: `cb__msg cb__msg--${role}` });
    if (role === 'bot') wrap.append(el('span', { class: 'cb__mini', 'aria-hidden': 'true', text: 'ZA' }));
    const bubble = el('div', { class: 'cb__bubble' });
    bubble.append(richText(text), stamp());
    wrap.append(bubble);
    return wrap;
  };

  const showTyping = () => {
    const wrap = el('div', { class: 'cb__msg cb__msg--bot', dataset: { typing: 'true' } });
    wrap.append(el('span', { class: 'cb__mini', 'aria-hidden': 'true', text: 'ZA' }));
    const bubble = el('div', { class: 'cb__bubble' });
    const dots = el('span', { class: 'cb__typing' });
    dots.append(el('span'), el('span'), el('span'));
    bubble.append(dots);
    wrap.append(bubble);
    push(wrap);
    return wrap;
  };

  /** Respond after a short, honest "typing" pause. */
  /**
   * Anything sent while the assistant is still composing is queued rather than
   * dropped. Dropping it silently was a real bug: a quick typist lost messages.
   */
  const drainQueue = () => {
    if (state.busy || !state.queue.length) return;
    const next = state.queue.shift();
    window.setTimeout(() => handleUserInput(next), 0);
  };

  const respond = (payload, { delay = 380 } = {}) => {
    state.busy = true;
    setBusy(true);
    const typing = showTyping();
    window.setTimeout(() => {
      typing.remove();
      state.busy = false;
      setBusy(false);
      renderReply(payload);
      drainQueue();
    }, Math.min(delay, 900));
  };

  const setBusy = (busy) => {
    sendBtn.disabled = busy || input.value.trim().length === 0;
  };

  /* ── Reply rendering ─────────────────────────────────────────────────── */

  /**
   * `payload` shapes:
   *   string                        → plain bot bubble
   *   { text, chips?, cards?, wa?, form? }
   * chips   : [{ label, action }]
   * cards   : [{ title, meta, price, action }]
   * wa      : { label, url }
   * form    : 'next' | 'review'
   */
  const renderReply = (payload) => {
    if (!payload) return;
    if (typeof payload === 'string') payload = { text: payload };

    if (payload.text) push(bubbleFor(payload.text, 'bot'));

    if (payload.form === 'next' || payload.form === 'review') {
      renderForm();
      return;
    }

    if (payload.cards?.length) {
      const grid = el('div', { class: 'cb__cards' });
      payload.cards.forEach((card) => {
        const btn = el('button', { class: 'cb__card', type: 'button' });
        btn.append(el('span', { class: 'cb__card-title', text: card.title }));
        if (card.meta) btn.append(el('span', { class: 'cb__card-meta', text: card.meta }));
        if (card.price) btn.append(el('span', { class: 'cb__card-price', text: card.price }));
        btn.addEventListener('click', () => card.action());
        grid.append(btn);
      });
      push(grid);
    }

    if (payload.chips?.length) {
      const chips = el('div', { class: 'cb__chips' });
      payload.chips.forEach((chip) => {
        const btn = el('button', { class: 'cb__chip', type: 'button', text: chip.label });
        btn.addEventListener('click', () => chip.action());
        chips.append(btn);
      });
      push(chips);
    }

    if (payload.wa?.url) {
      const link = el('a', {
        class: 'cb__wa',
        href: payload.wa.url,
        target: '_blank',
        rel: 'noopener noreferrer',
        'aria-label': `Open WhatsApp: ${payload.wa.label}`,
      });
      link.append(ICONS.wa(), el('span', { text: payload.wa.label }));
      link.addEventListener('click', (event) => {
        // Keep a keyboard-accessible anchor, but route through openWa so a
        // blocked popup still lands on WhatsApp.
        event.preventDefault();
        openWa(payload.wa.url);
      });
      push(link);
    }

    scrollToEnd();
  };

  const chips = (labels) =>
    labels.map((label) => ({
      label,
      action: () => handleUserInput(label),
    }));

  const standardChips = () =>
    chips(['Services & prices', 'View offers', 'Start an enquiry', 'Contact on WhatsApp']);

  /* ── Actions ─────────────────────────────────────────────────────────── */

  const showServices = () => {
    respond({
      text: `Here is everything the studio offers. Every service is ${'Price on request'} — tap one to see what it includes.\n\nPrices aren't published anywhere on the site, so I won't guess one.`,
      cards: catalogue.map((s) => ({
        title: s.name,
        meta: s.blurb.length > 96 ? `${s.blurb.slice(0, 95).trimEnd()}…` : s.blurb,
        price: 'Price on request',
        action: () => openService(s.id),
      })),
      chips: chips(['View offers', 'Request a quotation', 'Contact on WhatsApp']),
    });
  };

  const openService = (id) => {
    const s = catalogueById[id];
    if (!s) return;
    state.ctx = { lastId: `detail-${id}`, cat: 'services', serviceId: id };
    push(bubbleFor(s.name, 'user'));
    respond({
      text: `**${s.name}**\n${s.blurb}\n\nWhat you get:\n${s.deliverables
        .map((d) => `• ${d}`)
        .join('\n')}\n\nSuited to: ${s.suitedTo}\nExample: ${s.examples}\n\nPrice: Price on request — no published rate exists, so I will not invent one.`,
      chips: chips(['Price for this', 'Start an enquiry for this', 'See similar offers', 'Contact on WhatsApp']),
    });
  };

  const showOffers = () => {
    respond({
      text: 'Current offers. Each one is a starting point, not a fixed package — scope and price are confirmed by Zunaira on WhatsApp.',
      cards: offerList.map((o) => ({
        title: o.title,
        meta: o.summary,
        price: 'Price on request',
        action: () => {
          push(bubbleFor(o.title, 'user'));
          state.ctx = { lastId: `offervar-${o.id}-0`, cat: 'offers', serviceId: o.serviceId };
          respond({
            text: `**${o.title}**\n${o.summary}\n\nIncluded:\n${o.includes
              .map((i) => `• ${i}`)
              .join('\n')}\n\nPrice: Price on request\n\nI can build an enquiry around this offer so Zunaira sees exactly what you want.`,
            chips: chips([`Enquire about ${o.title}`, 'View all offers', 'Contact on WhatsApp']),
          });
        },
      })),
      chips: chips(['View all services', 'Request a quotation', 'Contact on WhatsApp']),
    });
  };

  const showPortfolio = () => {
    state.ctx = { lastId: 'portfolio', cat: 'portfolio', serviceId: null };
    respond({
      text: 'The Portfolio section on this page has every published piece at full size, grouped by client. The client work below is what has actually been delivered — nothing is listed as a sample or a concept.',
      cards: [
        {
          title: 'Browse the portfolio',
          meta: 'Scrolls to the Gallery section on this page.',
          action: () => {
            document.querySelector('#work')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            close();
          },
        },
        ...['rozzey', 'flameson'].map((slug) => ({
          title: slug === 'rozzey' ? 'Rozzey Cafe' : 'Flames On',
          meta: 'Open the dedicated project page.',
          action: () => {
            window.location.href = `work/${slug}/`;
          },
        })),
      ],
      chips: chips(['Which services were used?', 'Start an enquiry', 'Contact on WhatsApp']),
    });
  };

  const showContact = () => {
    const url = waLink(
      "Hello Zunaira, I'm contacting you from the chatbot on your portfolio website. I'd like to know more about your services."
    );
    respond({
      text: `The fastest route is WhatsApp: ${profile.phoneDisplay}. Email is ${profile.email} — better for long briefs or attachments.`,
      wa: { label: 'Open WhatsApp with a prepared message', url },
      chips: chips(['Start an enquiry here', 'Hire Zunaira directly', 'View offers']),
    });
  };

  /* ── Form ────────────────────────────────────────────────────────────── */

  const startForm = (serviceId = null) => {
    push(bubbleFor('I want to start an enquiry', 'user'));
    const session = createSession();
    if (serviceId) session.data.service = serviceId;
    state.form = { session };
    state.reviewed = false;
    progress.hidden = false;
    respond({
      text: `Happy to help. I'll ask a few short questions, then build a WhatsApp message you can send. Nothing is submitted from this page — you stay in control of what gets sent.`,
      form: 'next',
      delay: 300,
    });
  };

  const endForm = () => {
    state.form = null;
    state.reviewed = false;
    progress.hidden = true;
    progressBar.style.width = '0%';
    // The review card is a DOM node, so clearing state alone would leave a
    // filled form sitting in the transcript as if it were still live.
    body.querySelectorAll('[data-form]').forEach((node) => node.remove());
    try {
      sessionStorage.removeItem(DRAFT_KEY);
    } catch {
      /* storage may be blocked — the form still works in memory */
    }
  };

  const saveDraft = () => {
    if (!state.form) return;
    try {
      sessionStorage.setItem(DRAFT_KEY, JSON.stringify(serialiseSession(state.form.session)));
    } catch {
      /* private mode, quota, or storage disabled — ignore */
    }
  };

  const renderForm = () => {
    body.querySelectorAll('[data-form]').forEach((n) => n.remove());
    if (!state.form) return;

    const session = state.form.session;
    const steps = stepCount(session);
    const idx = Math.min(session.index, steps - 1);
    const pct = state.reviewed ? 100 : Math.round((idx / steps) * 100);
    progress.hidden = false;
    progressBar.style.width = `${pct}%`;

    const card = el('div', { class: 'cb__form', dataset: { form: 'true' } });

    if (state.reviewed) {
      renderReview(card, session);
      push(card);
      scrollToEnd();
      return;
    }

    const step = currentStep(session);
    card.append(
      el('div', { class: 'cb__form-step', text: `Step ${idx + 1} of ${steps} · ${step.required ? 'required' : 'optional'}` })
    );
    // The question itself — without this the card is only a hint and a box.
    card.append(el('p', { class: 'cb__form-q', text: step.label }));
    if (step.hint) card.append(el('p', { class: 'cb__form-hint', text: step.hint }));

    const errorSlot = el('p', { class: 'cb__error', hidden: true, role: 'alert' });
    const showError = (msg) => {
      errorSlot.textContent = msg;
      errorSlot.hidden = false;
    };

    const commit = (value) => {
      const result = submitStep(session, value);
      if (!result.ok) {
        showError(result.error);
        return false;
      }
      state.form.session = result.state;
      saveDraft();
      const next = advance(result.state);
      if (next.done) {
        state.reviewed = true;
      } else {
        state.form.session = next.state;
      }
      if (state.form?.session) {
        try {
          sessionStorage.setItem(
            DRAFT_KEY,
            JSON.stringify({ ...serialiseSession(state.form.session), reviewed: state.reviewed })
          );
        } catch {
          /* ignore */
        }
      }
      renderForm();
      return true;
    };

    const skip = () => {
      if (step.required) {
        showError(`${step.label.replace(/\?$/, '')} is needed before we can continue.`);
        return;
      }
      commit(null);
    };

    const nav = (extra = []) => {
      const row = el('div', { class: 'cb__row' });
      if (session.index > 0) {
        const back = el('button', { class: 'cb__btn cb__btn--ghost', type: 'button', text: 'Back' });
        back.addEventListener('click', () => {
          state.form.session = goBack(state.form.session);
          saveDraft();
          renderForm();
        });
        row.append(back);
      }
      extra.forEach((b) => row.append(b));
      return row;
    };

    if (step.type === 'choice') {
      const opts = step.options();
      const list = el('div', { class: 'cb__chips cb__chips--flush' });
      opts.forEach((opt) => {
        const btn = el('button', { class: 'cb__chip', type: 'button', text: opt.label });
        btn.addEventListener('click', () => commit(opt.value));
        list.append(btn);
      });
      card.append(list);
      card.append(nav());
    } else if (step.type === 'consent') {
      const label = el('label', { class: 'cb__check' });
      const box = el('input', { type: 'checkbox' });
      label.append(box, el('span', { text: CONSENT_TEXT }));
      card.append(label, errorSlot);
      const conf = el('button', { class: 'cb__btn cb__btn--primary', type: 'button', text: 'Review the enquiry' });
      conf.addEventListener('click', () => {
        if (!box.checked) {
          showError('Please tick the box so the message can include your consent.');
          return;
        }
        commit(true);
      });
      card.append(nav([conf]));
    } else {
      const isTextarea = step.type === 'textarea';
      const field = el(isTextarea ? 'textarea' : 'input', {
        class: isTextarea ? 'cb__textarea' : 'cb__input',
        type: isTextarea ? null : step.type === 'tel' ? 'tel' : step.type === 'email' ? 'email' : 'text',
        maxlength: String(step.max ?? 200),
        // The hint already sits above the field; repeating it inside is noise.
        placeholder: /email/i.test(step.key) ? 'name@example.com' : /phone/i.test(step.key) ? '+92 300 1234567' : 'Type your answer…',
        'aria-label': step.label.replace(/\?$/, ''),
        autocomplete: step.key === 'name' ? 'name' : step.key === 'phone' ? 'tel' : step.key === 'email' ? 'email' : step.key === 'country' ? 'country-name' : 'off',
      });

      const submitField = () => {
        // Ctrl/Cmd+Enter inside a textarea also submits.
        const value = field.value;
        if (commit(value)) field.value = '';
      };

      field.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' && !event.shiftKey && !isTextarea) {
          event.preventDefault();
          submitField();
        }
        if (event.key === 'Enter' && (event.metaKey || event.ctrlKey) && isTextarea) {
          event.preventDefault();
          submitField();
        }
      });

      const next = el('button', {
        class: 'cb__btn cb__btn--primary',
        type: 'button',
        text: step.required ? 'Continue' : 'Save & continue',
      });
      next.addEventListener('click', submitField);

      const extras = [next];
      if (!step.required) {
        const skipBtn = el('button', { class: 'cb__btn cb__btn--ghost', type: 'button', text: 'Skip' });
        skipBtn.addEventListener('click', skip);
        extras.push(skipBtn);
      }

      card.append(field, errorSlot, nav(extras));
      push(card);
      requestAnimationFrame(() => field.focus({ preventScroll: true }));
      scrollToEnd();
      return;
    }

    push(card);
    scrollToEnd();
  };

  const renderReview = (card, session) => {
    card.append(el('div', { class: 'cb__form-step', text: 'Review your enquiry' }));
    card.append(
      el('p', {
        class: 'cb__form-hint',
        text: 'Nothing has been sent yet. Check the details, then open WhatsApp — you still press Send there yourself.',
      })
    );

    const rows = summaryRows(session);
    const list = el('div', { class: 'cb__review' });
    rows.forEach((row) => {
      const wrap = el('div', { class: 'cb__review-row' });
      wrap.append(
        el('span', { class: 'cb__review-key', text: row.label }),
        el('span', { class: 'cb__review-val', text: row.value })
      );
      const edit = el('button', {
        class: 'cb__review-edit',
        type: 'button',
        text: 'Edit',
        'aria-label': `Edit ${row.label}`,
      });
      edit.addEventListener('click', () => {
        state.form.session = goToStep(state.form.session, row.stepKey);
        state.reviewed = false;
        renderForm();
      });
      wrap.append(edit);
      list.append(wrap);
    });
    card.append(list);

    card.append(
      el('p', {
        class: 'cb__form-step',
        text: `Reference ${session.reference}`,
        style: 'margin-top:0.35rem',
      })
    );
    card.append(
      el('p', {
        class: 'cb__note',
        text: 'This reference only identifies your draft on this page. It is not an order number, and no booking exists until Zunaira replies on WhatsApp.',
      })
    );

    const waUrl = waLink(summaryMessage(session));

    const row = el('div', { class: 'cb__row', style: 'margin-top:0.6rem' });
    const sendLink = el('a', {
      class: 'cb__btn cb__btn--wa',
      href: waUrl,
      target: '_blank',
      rel: 'noopener noreferrer',
    });
    sendLink.append(ICONS.wa(), el('span', { text: 'Open WhatsApp' }));
    sendLink.addEventListener('click', (event) => {
      event.preventDefault();
      openWa(waUrl);
    });

    const copyBtn = el('button', { class: 'cb__btn', type: 'button', text: 'Copy message' });
    copyBtn.addEventListener('click', async () => {
      const text = summaryMessage(session);
      try {
        await navigator.clipboard.writeText(text);
        copyBtn.textContent = 'Copied';
      } catch {
        const area = document.createElement('textarea');
        area.value = text;
        area.setAttribute('readonly', '');
        area.style.cssText = 'position:fixed;top:-9999px;opacity:0';
        document.body.append(area);
        area.select();
        const ok = document.execCommand('copy');
        area.remove();
        copyBtn.textContent = ok ? 'Copied' : 'Press Ctrl+C';
      }
      window.setTimeout(() => {
        copyBtn.textContent = 'Copy message';
      }, 2200);
    });

    const editBtn = el('button', { class: 'cb__btn cb__btn--ghost', type: 'button', text: 'Edit details' });
    editBtn.addEventListener('click', () => {
      state.reviewed = false;
      state.form.session = goToStep(state.form.session, 'name');
      renderForm();
    });

    const cancelBtn = el('button', { class: 'cb__btn cb__btn--ghost', type: 'button', text: 'Discard' });
    cancelBtn.addEventListener('click', () => {
      endForm();
      push(bubbleFor('Enquiry cancelled. Nothing was sent — ask me anything else.', 'bot'));
      renderReply({ text: '', chips: standardChips() });
    });

    row.append(sendLink, copyBtn, editBtn, cancelBtn);
    card.append(row);

    card.append(
      el('p', {
        class: 'cb__note',
        text: 'The message opens pre-filled in WhatsApp. If you close WhatsApp without pressing Send, Zunaira receives nothing.',
      })
    );
  };

  /* ── Input handling ──────────────────────────────────────────────────── */

  const addUserMessage = (text) => {
    push(bubbleFor(text, 'user'));
  };

  /** Commands that are not KB lookups. */
  const runCommand = (text) => {
    const t = text.toLowerCase().trim();

    if (/^(restart|start over|shuru|dobara)$/.test(t)) {
      resetConversation();
      return true;
    }
    if (/^(start an enquiry|start enquiry|request a quote|request a quotation|place an order|start an order|book (a )?project|enquiry)$/.test(t)) {
      startForm();
      return true;
    }
    if (/^(view offers|offers|show offers|package|packages)$/.test(t)) {
      showOffers();
      return true;
    }
    if (/^(view all services|services|show services|explore services|explore all services|what do you offer)$/.test(t)) {
      showServices();
      return true;
    }
    if (/^(view portfolio|portfolio|show portfolio|see the portfolio)$/.test(t)) {
      showPortfolio();
      return true;
    }
    if (/^(hire zunaira|hire zunaira directly|hire)$/.test(t)) {
      hireDirect();
      return true;
    }
    if (/^(cancel form|stop form|discard)/.test(t) && state.form) {
      endForm();
      respond({ text: 'Enquiry discarded. Nothing was sent.', chips: standardChips() });
      return true;
    }
    return false;
  };

  const hireDirect = () => {
    const url = waLink(
      "Hello Zunaira, I'd like to hire you / collaborate on a project. I found you through your portfolio website and would like to discuss the details."
    );
    respond({
      text: 'This opens WhatsApp with a short message already written — you can edit it before sending. It is a direct conversation with Zunaira, not an automated request.',
      wa: { label: 'Open WhatsApp to hire directly', url },
      chips: chips(['Start a detailed enquiry', 'View offers']),
    });
  };

  const handleUserInput = (raw) => {
    const text = String(raw ?? '').slice(0, MAX_INPUT).trim();
    if (!text) return;

    // Show the message straight away, then wait a turn if the assistant is busy.
    addUserMessage(text);
    input.value = '';
    autoGrow();

    if (state.busy) {
      state.queue.push(text);
      return;
    }

    setBusy(true);

    if (runCommand(text)) {
      state.busy = false;
      setBusy(false);
      drainQueue();
      return;
    }

    const result = answerFor(text, { context: state.ctx });

    if (!result) {
      // Honest handover. This is the only path that admits not knowing.
      const suggestions = search(text, { limit: 3 });
      state.ctx = { lastId: null, cat: null, serviceId: null };
      respond({
        text:
          `I don't have a verified answer for that, and I would rather say so than guess. ${'\n\n'}Two options: ask me about the services, offers, client work or process — or send the question straight to Zunaira on WhatsApp.`,
        chips: [
          ...(suggestions.length
            ? suggestions.map((s) => ({
                label: `Ask: ${s.entry.q[0].slice(0, 46)}`,
                action: () => handleUserInput(s.entry.q[0]),
              }))
            : []),
          ...chips(['View all services', 'Contact on WhatsApp']),
        ],
      });
      return;
    }

    const { entry, ambiguous } = result;
    state.ctx = {
      lastId: entry.id,
      cat: entry.cat,
      serviceId: entry.id.startsWith('detail-')
        ? entry.id.slice(7)
        : entry.id.startsWith('service-')
          ? entry.id.slice(8)
          : entry.id === 'offers'
            ? null
            : state.ctx.serviceId,
    };

    // A KB row must never be able to break the conversation.
    let answer;
    try {
      answer = typeof entry.answer === 'function' ? entry.answer() : entry.answer;
    } catch {
      answer = 'I could not load that answer. Zunaira can help directly on WhatsApp.';
    }

    // Categories where an honest answer is "ask Zunaira" always carry a real
    // WhatsApp button, not just a chip — the requirement is a CTA next to every
    // unverified answer.
    const needsWhatsApp = ['pricing', 'unsupported', 'contact', 'order'].includes(entry.cat);
    const payload = { text: answer };

    if (needsWhatsApp) {
      const topic = state.ctx.serviceId ? catalogueById[state.ctx.serviceId]?.waTopic : null;
      payload.wa = {
        label: topic ? `Ask Zunaira about ${topic}` : 'Ask Zunaira on WhatsApp',
        url: waLink(
          topic
            ? `Hello Zunaira, I was reading about ${topic} in the chatbot on your portfolio website and would like the details and a quotation.`
            : "Hello Zunaira, I was using the chatbot on your portfolio website and would like to ask a question about your services and pricing."
        ),
      };
    }

    if (entry.cat === 'pricing' || entry.cat === 'unsupported' || (ambiguous && !state.reviewed)) {
      payload.chips = chips(['Request a quotation', 'View offers', 'Contact on WhatsApp']);
    } else {
      payload.chips = chips(followUpLabels(entry));
    }
    respond(payload);
  };

  const followUpLabels = (entry) => {
    switch (entry.cat) {
      case 'pricing':
        return ['Request a quotation', 'View offers', 'Contact on WhatsApp'];
      case 'services':
      case 'offers':
        return ['Price for this', 'Start an enquiry', 'View all services', 'Contact on WhatsApp'];
      case 'portfolio':
      case 'clients':
        return ['View portfolio', 'Start an enquiry', 'Contact on WhatsApp'];
      case 'process':
        return ['Start an enquiry', 'View offers', 'Contact on WhatsApp'];
      case 'contact':
        return ['Start an enquiry', 'View offers'];
      case 'privacy':
        return ['Start an enquiry', 'Contact on WhatsApp'];
      case 'order':
        return ['Start an enquiry', 'Contact on WhatsApp'];
      default:
        return ['View all services', 'View offers', 'Contact on WhatsApp'];
    }
  };

  /* ── Composer behaviour ──────────────────────────────────────────────── */

  const autoGrow = () => {
    input.style.height = 'auto';
    input.style.height = `${Math.min(input.scrollHeight, 96)}px`;
  };

  input.addEventListener('input', () => {
    autoGrow();
    setBusy(state.busy);
  });

  input.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      handleUserInput(input.value);
    }
  });

  composer.addEventListener('submit', (event) => {
    event.preventDefault();
    handleUserInput(input.value);
  });

  /* ── Welcome ─────────────────────────────────────────────────────────── */

  const ACTIONS = [
    ['Explore All Services', () => showServices()],
    ['View Offers', () => showOffers()],
    ['Graphic Design', () => openService('graphic')],
    ['Social Media Marketing', () => openService('smm')],
    ['Video Editing', () => openService('video')],
    ['Software Development', () => openService('software')],
    ['Data Entry & Analysis', () => openService('data')],
    ['Supply Chain Management', () => openService('supply-chain')],
    ['View Portfolio', () => showPortfolio()],
    ['Hire Zunaira', () => hireDirect()],
    ['Request a Custom Quote', () => startForm()],
    ['Place an Order', () => startForm()],
  ];

  const renderWelcome = () => {
    body.textContent = '';
    push(bubbleFor(copy().welcome, 'bot'));

    const grid = el('div', { class: 'cb__actions' });
    ACTIONS.forEach(([label, action]) => {
      const btn = el('button', { class: 'cb__action', type: 'button', text: label });
      btn.addEventListener('click', action);
      grid.append(btn);
    });
    push(grid);
  };

  const resetConversation = () => {
    endForm();
    state.ctx = { lastId: null, cat: null, serviceId: null };
    state.busy = false;
    state.queue = [];
    setBusy(false);
    renderWelcome();
    try {
      sessionStorage.removeItem(DRAFT_KEY);
    } catch {
      /* ignore */
    }
  };

  /* ── Language ────────────────────────────────────────────────────────── */

  const applyLang = () => {
    const c = copy();
    headTitle.textContent = c.title;
    headSub.textContent = '';
    headSub.append(el('i', { 'aria-hidden': 'true' }), document.createTextNode(c.sub));
    launcher.querySelector('.cb__launcher-label').textContent = c.launcher;
    input.setAttribute('aria-label', c.placeholder);
    input.setAttribute('placeholder', c.placeholder);
    sendBtn.setAttribute('aria-label', c.send);
    clearBtn.setAttribute('aria-label', c.clear);
    clearBtn.setAttribute('title', c.clear);
    closeBtn.setAttribute('aria-label', c.close);
    closeBtn.setAttribute('title', c.close);
    if (state.open) window.setTimeout(() => input.focus({ preventScroll: true }), 60);
    langBtn.firstChild.textContent = state.lang === 'ur' ? 'EN' : 'اردو';
    setDisclaimer();
    try {
      localStorage.setItem(LANG_KEY, state.lang);
    } catch {
      /* ignore */
    }
  };

  langBtn.addEventListener('click', () => {
    state.lang = state.lang === 'en' ? 'ur' : 'en';
    applyLang();
    const note = state.lang === 'ur'
      ? 'Interface Roman Urdu par set hai. Aap Roman Urdu mein likh sakte hain — jaise “logo ka kitna charge hai” — aur main samajh jaungi. Jawab English mein aayenge taake tafseel saaf rahe.'
      : 'Interface is back in English. Type in English or Roman Urdu — the assistant understands both.';
    renderReply({ text: note });
  });

  /* ── Open / close ────────────────────────────────────────────────────── */

  const open = () => {
    if (state.open) return;
    state.open = true;
    root.classList.add('is-open');
    panel.hidden = false;
    launcher.setAttribute('aria-expanded', 'true');

    if (!body.childElementCount) {
      restoreDraftReply();
    }

    releaseTrap = trapFocus(panel);
    window.setTimeout(() => input.focus({ preventScroll: true }), 120);
  };

  const close = () => {
    if (!state.open) return;
    state.open = false;
    root.classList.remove('is-open');
    panel.hidden = true;
    launcher.setAttribute('aria-expanded', 'false');
    releaseTrap?.();
    releaseTrap = null;
    launcher.focus({ preventScroll: true });
  };

  const restoreDraftReply = () => {
    let draft = null;
    try {
      const raw = sessionStorage.getItem(DRAFT_KEY);
      if (raw) draft = JSON.parse(raw);
    } catch {
      draft = null;
    }

    const restored = draft ? restoreSession(draft) : null;
    renderWelcome();

    if (restored && Object.keys(restored.data).length) {
      state.form = { session: restored };
      state.reviewed = Boolean(draft?.reviewed);
      progress.hidden = false;
      push(
        bubbleFor(
          `I kept your unfinished enquiry (reference ${restored.reference}) so you can pick up where you left off.`,
          'bot'
        )
      );
      renderForm();
    }
  };

  launcher.addEventListener('click', open);
  closeBtn.addEventListener('click', close);

  clearBtn.addEventListener('click', () => {
    resetConversation();
    renderReply({
      text: 'Cleared. Everything from this conversation is gone from the page and from your browser storage.',
      chips: standardChips(),
    });
  });

  panel.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      event.stopPropagation();
      close();
    }
  });

  // Opening with the keyboard shortcut is a nicety, not the only route.
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && state.open) close();
  });

  // Persist a draft whenever the page is being left.
  window.addEventListener('pagehide', saveDraft);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') saveDraft();
  });

  setBusy(false);

  return { open, close, reset: resetConversation, element: root };
}
