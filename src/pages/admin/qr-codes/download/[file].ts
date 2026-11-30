/** /admin/qr-codes/download/<slug>.png, <slug>.svg or all.zip */
import type { APIRoute } from 'astro';
import { strToU8, zipSync, type Zippable } from 'fflate';
import { getStory } from '../../../../data/stories';
import { PRIVATE_HEADERS, requireAdmin } from '../../../../lib/admin-auth';
import { allDestinations, destination, qrPng, qrSvg, resolveSiteUrl } from '../../../../lib/qr';

export const prerender = false;

const text = (status: number, message: string) =>
  new Response(message, { status, headers: { 'Content-Type': 'text/plain; charset=utf-8', ...PRIVATE_HEADERS } });

const file = (body: Uint8Array | string, type: string, name: string) =>
  new Response(typeof body === 'string' ? body : new Uint8Array(body), {
    headers: {
      'Content-Type': type,
      'Content-Disposition': `attachment; filename="${name}"`,
      ...PRIVATE_HEADERS,
    },
  });

const csvCell = (value: string) => `"${value.replace(/"/g, '""')}"`;

export const GET: APIRoute = async ({ request, params }) => {
  const denied = await requireAdmin(request);
  if (denied) return denied;

  const site = resolveSiteUrl();
  if (!site.ok) return text(409, site.reason);

  if (params.file === 'all.zip') {
    const entries: Zippable = {};
    const rows = [['Product', 'Destination URL', 'PNG file', 'SVG file']];
    for (const { story, url } of allDestinations(site.origin)) {
      const png = `png/${story.slug}.png`;
      const svg = `svg/${story.slug}.svg`;
      entries[png] = [new Uint8Array(await qrPng(url)), { level: 0 }]; // already compressed
      entries[svg] = strToU8(await qrSvg(url));
      rows.push([story.name, url, png, svg]);
    }
    entries['destinations.csv'] = strToU8(rows.map((row) => row.map(csvCell).join(',')).join('\r\n') + '\r\n');
    return file(zipSync(entries), 'application/zip', 'future-foods-qr-codes.zip');
  }

  const match = /^([a-z0-9-]+)\.(png|svg)$/.exec(params.file ?? '');
  const story = match && getStory(match[1]!);
  if (!match || !story) return text(404, 'Unknown QR code.');

  const url = destination(site.origin, story);
  return match[2] === 'png'
    ? file(await qrPng(url), 'image/png', `qr-${story.slug}.png`)
    : file(await qrSvg(url), 'image/svg+xml; charset=utf-8', `qr-${story.slug}.svg`);
};
