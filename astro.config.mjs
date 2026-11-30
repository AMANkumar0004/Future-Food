// @ts-check
import { existsSync, readdirSync } from 'node:fs';
import { defineConfig, envField } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';
import vercel from '@astrojs/vercel';
import { loadEnv } from 'vite';

// .env files are not applied to this file automatically.
const env = { ...loadEnv(process.env.NODE_ENV ?? 'production', process.cwd(), ''), ...process.env };

// Canonical and Open Graph URLs: your domain if set, otherwise Vercel's production address.
const site =
  env.PUBLIC_SITE_URL ||
  env.SITE_URL ||
  (env.VERCEL_PROJECT_PRODUCTION_URL && `https://${env.VERCEL_PROJECT_PRODUCTION_URL}`) ||
  'https://www.futurefoods.example';

// Which videos exist right now. Restart the dev server after adding one.
const videoDirectory = new URL('./public/videos/', import.meta.url);
const videoFiles = existsSync(videoDirectory)
  ? readdirSync(videoDirectory).filter((name) => /\.(mp4|webm)$/.test(name))
  : [];

// https://astro.build/config
export default defineConfig({
  site,
  // Pages stay static; only the admin routes (prerender = false) run on the server.
  adapter: vercel(),
  integrations: [sitemap({ filter: (page) => !/\/(admin|experience)\//.test(page) })],
  env: {
    schema: {
      PUBLIC_SITE_URL: envField.string({ context: 'client', access: 'public', optional: true }),
      ADMIN_USER: envField.string({ context: 'server', access: 'secret', default: 'admin' }),
      ADMIN_PASSWORD: envField.string({ context: 'server', access: 'secret', optional: true }),
    },
  },
  // The toolbar adds roughly 1 MB of scripts to every page in development.
  devToolbar: { enabled: false },
  vite: {
    plugins: [tailwindcss()],
    define: { __VIDEO_FILES__: JSON.stringify(videoFiles) },
    // Pre-bundle client libraries up front so the first page load doesn't stall.
    optimizeDeps: {
      include: ['gsap', 'gsap/ScrollTrigger', 'swiper', 'swiper/modules'],
    },
  },
});
