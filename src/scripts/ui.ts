/** Navigation, dialogs, search, back-to-top and small page chrome. */
import { formatINR } from '../data/products';
import { readCatalogue } from './catalogue';

const $ = <T extends Element = HTMLElement>(selector: string) => document.querySelector<T>(selector);
const $$ = <T extends Element = HTMLElement>(selector: string) => [...document.querySelectorAll<T>(selector)];

/* ---- Navbar and back-to-top react to scroll ---------------------------- */
const header = $('[data-header]');
const toTop = $('[data-to-top]');

function onScroll() {
  const y = window.scrollY;
  if (header) header.dataset.scrolled = String(y > 32);
  if (toTop) {
    const show = y > window.innerHeight * 0.9;
    toTop.dataset.visible = String(show);
    toTop.tabIndex = show ? 0 : -1;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    toTop.style.setProperty('--progress', String(max > 0 ? Math.min(1, y / max) : 0));
  }
}

let ticking = false;
window.addEventListener(
  'scroll',
  () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      onScroll();
      ticking = false;
    });
  },
  { passive: true },
);
onScroll();

toTop?.addEventListener('click', () => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  $('#main')?.focus({ preventScroll: true });
});

/* ---- Active section in the navigation ---------------------------------- */
const path = window.location.pathname.replace(/\/+$/, '') || '/';
const navLinks = $$<HTMLAnchorElement>('[data-nav-link]');

function markActive(hash = '') {
  navLinks.forEach((link) => {
    const url = new URL(link.href);
    const linkPath = url.pathname.replace(/\/+$/, '') || '/';
    const samePage = linkPath === path || (linkPath === '/products' && path.startsWith('/products/'));
    const current = samePage && url.hash === hash;
    if (current) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
}

const spied = navLinks
  .map((link) => new URL(link.href))
  .filter((url) => url.hash && (url.pathname.replace(/\/+$/, '') || '/') === path)
  .map((url) => document.getElementById(url.hash.slice(1)))
  .filter((el): el is HTMLElement => el !== null);

markActive();
if (spied.length) {
  const visible = new Set<string>();
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) visible.add(entry.target.id);
        else visible.delete(entry.target.id);
      });
      const [first] = visible;
      markActive(first ? `#${first}` : '');
    },
    { rootMargin: '-45% 0px -45% 0px' },
  );
  new Set(spied).forEach((section) => observer.observe(section));
}

/* ---- Dialogs (mobile menu, search, bag) -------------------------------- */
document.addEventListener('click', (event) => {
  const target = event.target as HTMLElement;

  const opener = target.closest<HTMLElement>('[data-open]');
  if (opener) {
    const dialog = document.getElementById(opener.dataset.open!) as HTMLDialogElement | null;
    if (dialog && !dialog.open) {
      $$<HTMLDialogElement>('dialog[open]').forEach((d) => d.close());
      dialog.showModal();
    }
    return;
  }

  if (target.closest('[data-close]')) {
    target.closest('dialog')?.close();
    return;
  }

  // Click on the backdrop closes the dialog.
  if (target instanceof HTMLDialogElement) {
    const r = target.getBoundingClientRect();
    const { clientX: x, clientY: y } = event;
    if (x < r.left || x > r.right || y < r.top || y > r.bottom) target.close();
    return;
  }

  // Same-page anchors inside a dialog need it closed before scrolling.
  const link = target.closest<HTMLAnchorElement>('dialog a[href]');
  if (link) link.closest('dialog')?.close();
});

const menu = $<HTMLDialogElement>('#mobile-menu');
const menuButton = $('[data-open="mobile-menu"]');
if (menu && menuButton) {
  new MutationObserver(() => menuButton.setAttribute('aria-expanded', String(menu.open))).observe(menu, {
    attributes: true,
    attributeFilter: ['open'],
  });
  window.matchMedia('(min-width: 1180px)').addEventListener('change', (e) => {
    if (e.matches && menu.open) menu.close();
  });
}

/* ---- Product search ---------------------------------------------------- */
const search = $<HTMLDialogElement>('#search-dialog');
const input = $<HTMLInputElement>('[data-search-input]');
const results = $<HTMLUListElement>('[data-search-results]');
const status = $('[data-search-status]');
const resultTemplate = $<HTMLTemplateElement>('#search-result-template');
const catalogue = readCatalogue();

function runSearch() {
  if (!input || !results || !resultTemplate || !status) return;
  const query = input.value.trim().toLowerCase();
  const terms = query.split(/\s+/).filter(Boolean);
  const matches = catalogue.filter((p) => {
    const haystack = `${p.name} ${p.short} ${p.category}`.toLowerCase();
    return terms.every((t) => haystack.includes(t));
  });
  const shown = query ? matches : matches.slice(0, 6);

  results.replaceChildren(
    ...shown.map((p) => {
      const node = resultTemplate.content.firstElementChild!.cloneNode(true) as HTMLLIElement;
      node.querySelector('a')!.href = p.url;
      const thumb = node.querySelector<HTMLElement>('[data-thumb]')!;
      thumb.classList.add(`tone-${p.tone}`);
      thumb.querySelector('img')!.src = p.image;
      node.querySelector('[data-name]')!.textContent = p.name;
      node.querySelector('[data-meta]')!.textContent = `${p.category} · ${p.weight}`;
      node.querySelector('[data-price]')!.textContent = formatINR(p.price);
      return node;
    }),
  );

  status.textContent = !query
    ? 'Popular picks'
    : matches.length
      ? `${matches.length} product${matches.length === 1 ? '' : 's'} found`
      : `Nothing matches “${input.value.trim()}”. Try ragi, flour or snacks.`;
}

input?.addEventListener('input', runSearch);
$('[data-search-form]')?.addEventListener('submit', (event) => {
  event.preventDefault();
  results?.querySelector<HTMLAnchorElement>('a')?.click();
});
if (search) {
  new MutationObserver(() => {
    if (search.open) {
      runSearch();
      input?.focus();
      input?.select();
    }
  }).observe(search, { attributes: true, attributeFilter: ['open'] });
}

/* ---- WhatsApp button without a configured number ----------------------- */
$$('[data-whatsapp-missing]').forEach((button) => {
  button.addEventListener('click', () => {
    const note = document.getElementById(button.getAttribute('aria-controls') ?? '');
    if (!note) return;
    note.hidden = !note.hidden;
    button.setAttribute('aria-expanded', String(!note.hidden));
  });
});
document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  $$('[data-whatsapp-missing][aria-expanded="true"]').forEach((b) => (b as HTMLButtonElement).click());
});
