/**
 * Shopping bag stored in localStorage, plus the drawer and toast that show it.
 * Any element with `data-add-to-cart="<slug>"` adds that product.
 */
import { formatINR } from '../data/products';
import { whatsappLink } from '../consts';
import { readCatalogue, type CatalogueItem } from './catalogue';

const STORAGE_KEY = 'ff_cart_v1';
const MAX_QTY = 20;

export type CartState = Record<string, number>;

const catalogue = readCatalogue();
const bySlug = new Map<string, CatalogueItem>(catalogue.map((p) => [p.slug, p]));

/** Read the bag, ignoring anything malformed or no longer in the catalogue. */
function load(): CartState {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}');
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
    const clean: CartState = {};
    for (const [slug, qty] of Object.entries(raw)) {
      if (bySlug.has(slug) && Number.isInteger(qty) && (qty as number) > 0) {
        clean[slug] = Math.min(qty as number, MAX_QTY);
      }
    }
    return clean;
  } catch {
    return {};
  }
}

let state: CartState = load();

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage can be unavailable (private mode, full quota); keep the in-memory bag.
  }
  render();
}

export function setQuantity(slug: string, qty: number) {
  if (!bySlug.has(slug)) return;
  const next = { ...state };
  if (qty <= 0) delete next[slug];
  else next[slug] = Math.min(Math.floor(qty), MAX_QTY);
  state = next;
  save();
}

export function addToCart(slug: string, qty = 1) {
  const product = bySlug.get(slug);
  if (!product) return;
  const current = state[slug] ?? 0;
  if (current >= MAX_QTY) {
    toast(`You can add up to ${MAX_QTY} of each product.`);
    return;
  }
  setQuantity(slug, current + qty);
  toast(`${product.name} added to your bag`, true);
}

const count = () => Object.values(state).reduce((sum, qty) => sum + qty, 0);
const subtotal = () =>
  Object.entries(state).reduce((sum, [slug, qty]) => sum + (bySlug.get(slug)?.price ?? 0) * qty, 0);

/* ------------------------------------------------------------------ UI */

const $ = <T extends Element = HTMLElement>(selector: string) => document.querySelector<T>(selector);

const drawer = $<HTMLDialogElement>('#cart-drawer');
const list = $<HTMLUListElement>('[data-cart-list]');
const template = $<HTMLTemplateElement>('#cart-line-template');

function render() {
  const total = count();

  document.querySelectorAll<HTMLElement>('[data-cart-count]').forEach((badge) => {
    const changed = badge.textContent !== String(total);
    badge.textContent = String(total);
    badge.hidden = total === 0;
    if (changed && total > 0) {
      badge.animate?.(
        [{ transform: 'scale(1)' }, { transform: 'scale(1.5)' }, { transform: 'scale(1)' }],
        { duration: 420, easing: 'ease-out' },
      );
    }
  });
  document.querySelectorAll<HTMLElement>('[data-cart-trigger]').forEach((button) => {
    button.setAttribute('aria-label', `Open shopping bag, ${total} item${total === 1 ? '' : 's'}`);
  });

  if (!drawer || !list || !template) return;

  const empty = total === 0;
  drawer.querySelector<HTMLElement>('[data-cart-empty]')!.hidden = !empty;
  drawer.querySelector<HTMLElement>('[data-cart-footer]')!.hidden = empty;
  list.hidden = empty;
  drawer.querySelector('[data-cart-heading-count]')!.textContent = String(total);
  drawer.querySelector('[data-cart-subtotal]')!.textContent = formatINR(subtotal());

  // Remember focus so keyboard users keep their place after a re-render.
  const active = document.activeElement as HTMLElement | null;
  const focusKey =
    active && list.contains(active)
      ? { slug: active.closest<HTMLElement>('[data-line]')?.dataset.line, action: active.dataset.action }
      : null;

  list.replaceChildren(
    ...Object.entries(state).map(([slug, qty]) => {
      const product = bySlug.get(slug)!;
      const node = template.content.firstElementChild!.cloneNode(true) as HTMLLIElement;
      node.dataset.line = slug;
      const img = node.querySelector('img')!;
      img.src = product.image;
      node.classList.add(`tone-${product.tone}`);
      const link = node.querySelector<HTMLAnchorElement>('[data-line-name]')!;
      link.textContent = product.name;
      link.href = product.url;
      node.querySelector('[data-line-weight]')!.textContent = product.weight;
      node.querySelector('[data-line-price]')!.textContent = formatINR(product.price * qty);
      node.querySelector('[data-line-qty]')!.textContent = String(qty);
      node.querySelectorAll<HTMLButtonElement>('button[data-action]').forEach((button) => {
        const action = button.dataset.action!;
        const verb =
          action === 'increase' ? 'Increase quantity of' : action === 'decrease' ? 'Decrease quantity of' : 'Remove';
        button.setAttribute('aria-label', `${verb} ${product.name}`);
        if (action === 'increase') button.disabled = qty >= MAX_QTY;
      });
      return node;
    }),
  );

  if (focusKey) {
    const target =
      list.querySelector<HTMLElement>(
        `[data-line="${focusKey.slug}"] [data-action="${focusKey.action}"]:not(:disabled)`,
      ) ?? drawer.querySelector<HTMLElement>('[data-close]');
    target?.focus();
  }
}

let toastTimer: number | undefined;

export function toast(message: string, withBagLink = false) {
  const el = $('[data-toast]');
  if (!el) return;
  el.querySelector('[data-toast-message]')!.textContent = message;
  el.querySelector<HTMLElement>('[data-toast-action]')!.hidden = !withBagLink;
  el.dataset.visible = 'true';
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => delete el.dataset.visible, 3600);
}

function openDrawer() {
  if (!drawer || drawer.open) return;
  delete $('[data-toast]')?.dataset.visible;
  drawer.querySelector<HTMLElement>('[data-checkout-note]')!.hidden = true;
  drawer.showModal();
}

function checkout() {
  const lines = Object.entries(state).map(([slug, qty]) => {
    const p = bySlug.get(slug)!;
    return `• ${p.name} (${p.weight}) x ${qty} = ${formatINR(p.price * qty)}`;
  });
  const link = whatsappLink(
    `Hello FUTURE FOODS, I would like to order:\n${lines.join('\n')}\nSubtotal: ${formatINR(subtotal())}`,
  );
  if (link) {
    window.open(link, '_blank', 'noopener');
    return;
  }
  drawer!.querySelector<HTMLElement>('[data-checkout-note]')!.hidden = false;
}

document.addEventListener('click', (event) => {
  const target = event.target as HTMLElement;

  const add = target.closest<HTMLElement>('[data-add-to-cart]');
  if (add) {
    const source = add.dataset.quantityFrom
      ? document.querySelector<HTMLInputElement>(add.dataset.quantityFrom)
      : null;
    const qty = source ? Math.max(1, Math.min(MAX_QTY, Math.floor(Number(source.value)) || 1)) : 1;
    addToCart(add.dataset.addToCart!, qty);
    return;
  }

  if (target.closest('[data-cart-trigger]')) {
    openDrawer();
    return;
  }

  const action = target.closest<HTMLElement>('[data-cart-list] [data-action]');
  if (action) {
    const slug = action.closest<HTMLElement>('[data-line]')!.dataset.line!;
    const qty = state[slug] ?? 0;
    if (action.dataset.action === 'increase') setQuantity(slug, qty + 1);
    if (action.dataset.action === 'decrease') setQuantity(slug, qty - 1);
    if (action.dataset.action === 'remove') setQuantity(slug, 0);
    return;
  }

  if (target.closest('[data-checkout]')) checkout();
});

// Keep tabs, and pages restored from the back/forward cache, in step.
window.addEventListener('storage', (event) => {
  if (event.key === STORAGE_KEY || event.key === null) {
    state = load();
    render();
  }
});
window.addEventListener('pageshow', (event) => {
  if (event.persisted) {
    state = load();
    render();
  }
});

render();
