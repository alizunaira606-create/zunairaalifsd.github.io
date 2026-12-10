import { icons } from './icons.js';
import { profile, services, whatsappLink, mailtoLink } from '../data/profile.js';
import { $, $$, copyText } from '../lib/dom.js';

/**
 * Contact section.
 *
 * There is no backend (GitHub Pages is static). The form therefore *composes* a
 * message and hands it to WhatsApp or the visitor's mail client — it never
 * pretends a submission reached a server.
 */
export function mountContact(root) {
  // ── Channel links + copy buttons ────────────────────────────────────────
  const introMessage =
    'Hello Zunaira, I found your portfolio and would like to talk about a project.';
  const wa = $('[data-contact-whatsapp]', root);
  if (wa) wa.href = whatsappLink(introMessage);
  const waSecondary = $('[data-contact-whatsapp-secondary]', root);
  if (waSecondary) waSecondary.href = whatsappLink(introMessage);

  const mail = $('[data-contact-mail]', root);
  if (mail) mail.href = `mailto:${profile.email}`;

  const tel = $('[data-contact-phone]', root);
  if (tel) tel.href = `tel:+${profile.phoneIntl}`;

  $$('[data-copy]', root).forEach((button) => {
    button.addEventListener('click', async () => {
      const value = button.dataset.copy;
      const ok = await copyText(value);
      button.dataset.copied = ok ? 'true' : 'false';
      button.setAttribute('aria-live', 'polite');
      const original = button.getAttribute('aria-label').replace(/^(Copy|Copied)/, '');
      button.setAttribute('aria-label', `${ok ? 'Copied' : 'Could not copy'} — ${original.trim()}`);
      window.setTimeout(() => {
        delete button.dataset.copied;
        button.setAttribute('aria-label', `Copy ${original.trim()}`);
      }, 2000);
    });
  });

  // ── The form ────────────────────────────────────────────────────────────
  const form = $('[data-contact-form]', root);
  if (!form) return;

  const select = form.querySelector('[name="service"]');
  if (select) {
    const options = services.map((s) => s.title).concat(['Multiple services', 'Something else']);
    select.innerHTML =
      '<option value="">Choose a service…</option>' +
      options.map((label) => `<option value="${label}">${label}</option>`).join('');
  }

  const status = form.querySelector('[data-form-status]');
  const setStatus = (message, tone = 'ok') => {
    if (!status) return;
    status.textContent = message;
    status.dataset.tone = tone;
    status.classList.add('is-visible');
  };

  const showError = (field, message) => {
    const errorId = `${field.name}-error`;
    let errorNode = form.querySelector(`#${errorId}`);
    if (!errorNode) {
      errorNode = document.createElement('span');
      errorNode.id = errorId;
      errorNode.className = 'field__error';
      field.insertAdjacentElement('afterend', errorNode);
    }
    errorNode.textContent = message;
    field.setAttribute('aria-invalid', 'true');
    field.setAttribute('aria-describedby', errorId);
  };

  const clearError = (field) => {
    const errorNode = form.querySelector(`#${field.name}-error`);
    if (errorNode) errorNode.textContent = '';
    field.removeAttribute('aria-invalid');
    field.removeAttribute('aria-describedby');
  };

  const validate = () => {
    let valid = true;
    const required = ['name', 'service', 'message'];

    $$('[name]', form).forEach((field) => clearError(field));

    required.forEach((name) => {
      const field = form.elements[name];
      if (!field) return;
      if (!field.value.trim()) {
        showError(field, 'This field is required.');
        valid = false;
      }
    });

    const email = form.elements.email;
    if (email && email.value.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.value.trim())) {
      showError(email, 'Please enter a valid email address.');
      valid = false;
    }

    const message = form.elements.message;
    if (message && message.value.trim().length > 0 && message.value.trim().length < 12) {
      showError(message, 'A sentence or two is enough — just a little more detail please.');
      valid = false;
    }

    if (!valid) {
      const firstInvalid = form.querySelector('[aria-invalid="true"]');
      firstInvalid?.focus();
      setStatus('Please check the highlighted fields before composing your message.', 'warn');
    }

    return valid;
  };

  /** Build the plain-text brief used by both channels. */
  const compose = () => {
    const data = new FormData(form);
    const get = (key) => (data.get(key) ?? '').toString().trim();

    const lines = [
      'Hello Zunaira,',
      '',
      "I'd like to discuss a project.",
      '',
      `Name: ${get('name')}`,
    ];
    if (get('business')) lines.push(`Business / Brand: ${get('business')}`);
    if (get('email')) lines.push(`Email: ${get('email')}`);
    if (get('phone')) lines.push(`WhatsApp: ${get('phone')}`);
    lines.push(`Service needed: ${get('service')}`);
    lines.push('', 'Project details:', get('message'));
    if (get('links')) lines.push('', `Reference links: ${get('links')}`);
    if (get('notes')) lines.push('', `Anything else: ${get('notes')}`);
    lines.push('', '— Sent from your portfolio contact form');

    return lines.join('\n');
  };

  const subjectFor = () => {
    const service = form.elements.service?.value || 'Creative project';
    const name = form.elements.name?.value?.trim();
    return name ? `${service} — enquiry from ${name}` : `${service} — portfolio enquiry`;
  };

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!validate()) return;

    const body = compose();
    // WhatsApp is the primary channel; open it with the composed brief.
    window.open(whatsappLink(body), '_blank', 'noopener,noreferrer');
    setStatus(
      'Your brief has been composed and WhatsApp has opened in a new tab. Press send there to reach Zunaira — nothing is stored on this website.'
    );
  });

  const emailButton = form.querySelector('[data-form-email]');
  emailButton?.addEventListener('click', () => {
    if (!validate()) return;
    window.location.href = mailtoLink(subjectFor(), compose());
    setStatus(
      'Your email draft has been prepared in your own mail app. Nothing has been sent from this website — press send there when you are ready.'
    );
  });

  const copyButton = form.querySelector('[data-form-copy]');
  copyButton?.addEventListener('click', async () => {
    if (!validate()) return;
    const ok = await copyText(compose());
    setStatus(
      ok
        ? 'Your brief has been copied to the clipboard. Paste it into WhatsApp, email or wherever suits you.'
        : 'Copying was blocked by your browser. Select the text in the fields and copy it manually.',
      ok ? 'ok' : 'warn'
    );
  });

  // Clear the error state as soon as the visitor fixes a field.
  form.addEventListener('input', (event) => {
    const field = event.target;
    if (field instanceof HTMLElement && field.hasAttribute('aria-invalid')) clearError(field);
  });
}
