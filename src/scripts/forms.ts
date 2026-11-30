/**
 * Front-end validation and honest submission feedback for every
 * `form[data-form]`. A request is only sent when `data-endpoint` is set.
 */
type Field = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function validate(field: Field): string {
  const value = field.value.trim();
  const label = field.dataset.label ?? 'This field';

  if (field instanceof HTMLInputElement && field.type === 'checkbox') {
    return field.required && !field.checked ? `Please tick ${label.toLowerCase()}.` : '';
  }
  if (field.required && !value) return `${label} is required.`;
  if (!value) return '';
  if (field.type === 'email' && !EMAIL.test(value)) return 'Enter a valid email, such as name@example.com.';
  if (field.type === 'tel') {
    const digits = value.replace(/\D/g, '');
    if (!/^[+\d\s()-]+$/.test(value) || digits.length < 10 || digits.length > 15) {
      return 'Enter a phone number with 10 to 15 digits.';
    }
  }
  const min = Number(field.dataset.min);
  if (min && value.length < min) return `${label} needs at least ${min} characters.`;
  return '';
}

function show(field: Field, message: string) {
  field.setAttribute('aria-invalid', String(Boolean(message)));
  const error = document.getElementById(`${field.id}-error`);
  if (error) error.textContent = message;
}

function setStatus(form: HTMLFormElement, tone: 'success' | 'info' | 'error' | '', message = '') {
  const box = form.querySelector<HTMLElement>('[data-form-status]');
  if (!box) return;
  box.hidden = !tone;
  box.dataset.tone = tone;
  box.querySelector('[data-form-message]')!.textContent = message;
  const mail = box.querySelector<HTMLAnchorElement>('[data-form-mailto]');
  if (mail) mail.hidden = true;
}

function offerEmail(form: HTMLFormElement, data: FormData) {
  const mail = form.querySelector<HTMLAnchorElement>('[data-form-mailto]');
  const to = form.dataset.mailto;
  if (!mail || !to) return;
  const subject = String(data.get('subject') ?? 'Website enquiry');
  const body = `${data.get('message') ?? ''}\n\nName: ${data.get('name') ?? ''}\nPhone: ${data.get('phone') ?? ''}\nEmail: ${data.get('email') ?? ''}`;
  mail.href = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  mail.hidden = false;
}

document.querySelectorAll<HTMLFormElement>('form[data-form]').forEach((form) => {
  const fields = [...form.querySelectorAll<Field>('input, textarea, select')].filter(
    (f) => f.name && f.name !== 'company_website',
  );
  const submit = form.querySelector<HTMLButtonElement>('[type="submit"]')!;
  const submitLabel = submit.querySelector('[data-submit-label]');
  const idleText = submitLabel?.textContent ?? '';
  form.noValidate = true;

  fields.forEach((field) => {
    field.addEventListener('blur', () => {
      if (field.value.trim() || field.getAttribute('aria-invalid') === 'true') show(field, validate(field));
    });
    field.addEventListener('input', () => {
      setStatus(form, '');
      if (field.getAttribute('aria-invalid') === 'true') show(field, validate(field));
    });
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (submit.disabled) return;
    setStatus(form, '');

    let firstInvalid: Field | undefined;
    fields.forEach((field) => {
      const message = validate(field);
      show(field, message);
      if (message && !firstInvalid) firstInvalid = field;
    });
    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }

    const data = new FormData(form);
    if (data.get('company_website')) return; // honeypot: silently drop bots
    data.delete('company_website');

    const endpoint = form.dataset.endpoint;
    if (!endpoint) {
      setStatus(form, 'info', form.dataset.unconfigured ?? 'This form is not connected yet, so nothing was sent.');
      offerEmail(form, data);
      return;
    }

    submit.disabled = true;
    if (submitLabel) submitLabel.textContent = 'Sending…';
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: data,
        signal: AbortSignal.timeout(15000),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      form.reset();
      fields.forEach((f) => f.removeAttribute('aria-invalid'));
      setStatus(form, 'success', form.dataset.success ?? 'Thank you. Your details were sent.');
    } catch {
      setStatus(form, 'error', 'We could not send this just now. Please check your connection and try again.');
      offerEmail(form, data);
    } finally {
      submit.disabled = false;
      if (submitLabel) submitLabel.textContent = idleText;
    }
  });
});
