// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';

// https://astro.build/config
export default defineConfig({
  // Set SITE_URL to the real domain when deploying; it drives canonical and Open Graph URLs.
  site: process.env.SITE_URL ?? 'https://www.futurefoods.example',
  integrations: [sitemap()],
  // The toolbar adds roughly 1 MB of scripts to every page in development.
  devToolbar: { enabled: false },
  vite: {
    plugins: [tailwindcss()],
    // Pre-bundle client libraries up front so the first page load doesn't stall.
    optimizeDeps: {
      include: ['gsap', 'gsap/ScrollTrigger', 'swiper', 'swiper/modules'],
    },
  },
});
