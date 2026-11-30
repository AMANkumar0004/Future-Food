/**
 * HTTP Basic authentication for the internal admin routes. Every admin page and
 * download calls `requireAdmin` itself, so no route depends on path matching.
 * Fails closed: without a strong ADMIN_PASSWORD the area stays disabled.
 */
import { createHash, timingSafeEqual } from 'node:crypto';
import { ADMIN_PASSWORD, ADMIN_USER } from 'astro:env/server';

export const MIN_PASSWORD_LENGTH = 12;

export const PRIVATE_HEADERS: Record<string, string> = {
  'Cache-Control': 'private, no-store',
  'X-Robots-Tag': 'noindex, nofollow',
  'Referrer-Policy': 'no-referrer',
  'X-Frame-Options': 'DENY',
  'X-Content-Type-Options': 'nosniff',
};

const digest = (value: string) => createHash('sha256').update(value, 'utf8').digest();

const respond = (status: number, message: string, headers: Record<string, string> = {}) =>
  new Response(message, {
    status,
    headers: { 'Content-Type': 'text/plain; charset=utf-8', ...PRIVATE_HEADERS, ...headers },
  });

/** Returns a response to send when access is refused, or null when allowed. */
export async function requireAdmin(request: Request): Promise<Response | null> {
  if (!ADMIN_PASSWORD || ADMIN_PASSWORD.length < MIN_PASSWORD_LENGTH) {
    return respond(
      503,
      `The admin area is disabled. Set the ADMIN_PASSWORD environment variable (at least ${MIN_PASSWORD_LENGTH} characters) and redeploy.`,
    );
  }
  const header = request.headers.get('authorization') ?? '';
  const [scheme, encoded] = header.split(' ');
  if (scheme?.toLowerCase() === 'basic' && encoded) {
    const decoded = Buffer.from(encoded, 'base64').toString('utf8');
    const split = decoded.indexOf(':');
    if (split >= 0) {
      // Compare both parts in constant time, without short-circuiting.
      const userOk = timingSafeEqual(digest(decoded.slice(0, split)), digest(ADMIN_USER));
      const passOk = timingSafeEqual(digest(decoded.slice(split + 1)), digest(ADMIN_PASSWORD));
      if (userOk && passOk) return null;
    }
    // Slow down repeated guesses.
    await new Promise((resolve) => setTimeout(resolve, 800));
  }
  return respond(401, 'Authentication required.', {
    'WWW-Authenticate': 'Basic realm="FUTURE FOODS admin", charset="UTF-8"',
  });
}
