/** QR codes for packaging: absolute experience URLs at the highest error correction. */
import QRCode from 'qrcode';
import { PUBLIC_SITE_URL } from 'astro:env/client';
import { experiencePath, stories, type Story } from '../data/stories';

/** Quiet zone in modules; the QR specification asks for at least four. */
const MARGIN = 4;
/** Pixels per module in PNG exports (about 2000 px per code). */
const PNG_SCALE = 44;
const COLORS = { dark: '#000000ff', light: '#ffffffff' };

export type SiteUrl =
  | { ok: true; origin: string; warnings: string[] }
  | { ok: false; reason: string };

/**
 * Printed codes are permanent, so the address must be chosen deliberately.
 * Nothing is inferred from the request or from Vercel's deployment variables.
 */
export function resolveSiteUrl(value = PUBLIC_SITE_URL, development = import.meta.env.DEV): SiteUrl {
  if (!value?.trim()) {
    return { ok: false, reason: 'PUBLIC_SITE_URL is not set. Add your permanent production address and redeploy.' };
  }
  let url: URL;
  try {
    url = new URL(value.trim());
  } catch {
    return { ok: false, reason: 'PUBLIC_SITE_URL is not a valid address. Use the form https://www.yourdomain.com' };
  }
  const host = url.hostname.toLowerCase();
  const local = host === 'localhost' || host.endsWith('.local') || /^[\d.]+$/.test(host) || host.startsWith('[');
  if (url.username || url.password || url.search || url.hash || url.pathname !== '/') {
    return { ok: false, reason: 'PUBLIC_SITE_URL must be only the site address, with no path, query or credentials.' };
  }
  const warnings: string[] = [];
  if (development && (local || url.protocol !== 'https:')) {
    warnings.push('Development address: these codes are for testing only. Do not print them.');
  } else {
    if (url.protocol !== 'https:') return { ok: false, reason: 'PUBLIC_SITE_URL must start with https://' };
    if (local) return { ok: false, reason: 'PUBLIC_SITE_URL points to a local address, which customers cannot open.' };
    if (host.endsWith('.example')) return { ok: false, reason: 'PUBLIC_SITE_URL is still a placeholder domain.' };
  }
  if (host.endsWith('.vercel.app')) {
    // Preview deployments look like project-git-branch-team or project-<hash>-team.
    if (/-git-|-[a-z0-9]{9}-/.test(host)) {
      return { ok: false, reason: 'PUBLIC_SITE_URL looks like a Vercel preview deployment. Use the production domain.' };
    }
    warnings.push(
      'You are using a vercel.app address. Printed codes stop working if the project is renamed or moved, so a domain you own is safer for packaging.',
    );
  }
  return { ok: true, origin: url.origin, warnings };
}

export const destination = (origin: string, story: Story): string => `${origin}${experiencePath(story)}`;

export const qrSvg = (text: string): Promise<string> =>
  QRCode.toString(text, { type: 'svg', errorCorrectionLevel: 'H', margin: MARGIN, color: COLORS, width: 1000 });

export const qrPng = (text: string): Promise<Buffer> =>
  QRCode.toBuffer(text, { errorCorrectionLevel: 'H', margin: MARGIN, color: COLORS, scale: PNG_SCALE });

export const allDestinations = (origin: string) =>
  stories.map((story) => ({ story, url: destination(origin, story) }));
