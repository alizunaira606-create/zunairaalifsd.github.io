/**
 * WhatsApp link construction.
 *
 * Kept separate so the encoding rules live in exactly one place: every link in
 * the chatbot goes through `waLink`, which encodes the text with
 * `encodeURIComponent`, converts newlines for the wa.me query string, and caps
 * the total length so extremely long messages do not break in older clients.
 */

import { whatsappLink } from '../data/profile.js';

/** WhatsApp's practical pre-filled-text ceiling is around 2 000 characters. */
const MAX_TEXT = 1800;

/** Conservative international number, matching `profile.whatsapp`. */
export const WA_NUMBER = '923291137241';

export function normaliseNumber(number = WA_NUMBER) {
  const digits = String(number).replace(/\D/g, '');
  return digits.startsWith('0') ? `92${digits.slice(1)}` : digits;
}

/**
 * Build a wa.me URL.
 * @param {string} text  message body (plain text, may contain newlines)
 * @returns {string} absolute https URL
 */
export function waLink(text) {
  let body = String(text ?? '').replace(/\r\n/g, '\n').trim();
  if (body.length > MAX_TEXT) body = `${body.slice(0, MAX_TEXT - 1).trimEnd()}…`;
  return whatsappLink(body);
}

/** Safe attribute value for href — quoted strings only, no javascript: URLs. */
export function isSafeWaUrl(url) {
  return typeof url === 'string' && /^https:\/\/wa\.me\/\d{6,15}(\?|$)/.test(url);
}

/**
 * Open a wa.me link. Uses a new tab so the conversation on the site is not lost;
 * falls back to `location.assign` when popups are blocked.
 */
export function openWa(url) {
  if (!isSafeWaUrl(url)) return false;
  const win = window.open(url, '_blank', 'noopener,noreferrer');
  if (!win) window.location.assign(url);
  return true;
}
