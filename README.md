# FUTURE FOODS

**Ancient Grains. Modern Nutrition.** A static website for a millet-based food brand, built with Astro, Tailwind CSS, TypeScript, GSAP, Swiper and Lucide icons.

## Commands

| Command           | Action                                        |
| :---------------- | :-------------------------------------------- |
| `npm install`     | Install dependencies (Node 22.23.4 or newer)  |
| `npm run dev`     | Start the dev server at `localhost:4321`      |
| `npm run check`   | Type-check `.astro` and `.ts` files           |
| `npm run build`   | Build the site into `dist/`                   |
| `npm run videos:check` | Report and validate the product videos |
| `npm run videos:prepare -- <slug> <file>` | Encode a master video for the web |
| `npm run videos:storyboards` | Regenerate `docs/STORYBOARDS.md` |

`astro preview` is not supported by the Vercel adapter. Use `npm run dev` locally, or a Vercel preview deployment to check a production build.

## Pages

| Route              | Content                                                  |
| :----------------- | :------------------------------------------------------- |
| `/`                | Hero, products, millets, story, process, team, reviews, contact |
| `/products`        | All products with category filters, search and sorting   |
| `/products/<slug>` | Product detail                                           |
| `/our-story`       | Brand story, values, team and process                    |
| `/contact`         | Contact form and FAQs                                    |
| `/credits`         | Photo attribution (required by the image licences)       |
| `/experience/<slug>` | QR destination: one "From Farm to Food" video, nothing else |
| `/admin/qr-codes`  | Password-protected QR code previews, downloads and print sheet |
| `404`              | Custom not-found page                                    |

## From Farm to Food

Every product card has **Watch the Story**, which opens a video popup. The same video has its own page for the QR code on the packet.

**No videos or audio are included yet**, so each story shows a "still being filmed" state. See [docs/VIDEOS.md](docs/VIDEOS.md) for how to add them and [docs/STORYBOARDS.md](docs/STORYBOARDS.md) for the shooting plan.

## Environment variables

| Variable | Needed for |
| :--- | :--- |
| `PUBLIC_SITE_URL` | Canonical URLs and the QR codes. Your permanent production address. |
| `ADMIN_PASSWORD` | `/admin/qr-codes` (12+ characters; disabled without it). |
| `ADMIN_USER` | Admin sign-in name, default `admin`. |
| `PUBLIC_CONTACT_ENDPOINT`, `PUBLIC_NEWSLETTER_ENDPOINT` | Sending the forms. |

On Vercel add them under **Settings → Environment Variables** and redeploy.

## Structure

```text
docs/           video guide and storyboards
public/         videos/ and audio/ (empty until you add files)
scripts/        video encoding and checking
src/
  assets/       photos/ (openly licensed) and packs/ (packaging concepts)
  components/   reusable Astro components
  data/         products.ts, testimonials.ts, team.ts, photo-credits.json
  layouts/      MainLayout.astro
  lib/          image lookup helpers
  pages/        routes
  scripts/      animations, cart, navigation/search, form handling
  styles/       global.css (theme colours, fonts, shared classes)
  consts.ts     contact details, social links, navigation, form endpoints
```

## Before you launch

Everything below is placeholder or sample content.

- [ ] **Contact and social details:** edit `src/consts.ts`. Add `CONTACT.whatsapp` (digits with country code) to switch on the WhatsApp buttons and WhatsApp checkout.
- [ ] **Domain:** set `PUBLIC_SITE_URL`. It drives canonical links, Open Graph tags, `robots.txt`, the sitemap and the printed QR codes.
- [ ] **Videos and QR codes:** add real videos, then scan a printed proof of every code before ordering packaging.
- [ ] **Forms:** set `PUBLIC_CONTACT_ENDPOINT` and `PUBLIC_NEWSLETTER_ENDPOINT` (see `.env.example`). Without them the forms validate input and tell the visitor that nothing was sent.
- [ ] **Products:** prices, ratings, review counts, weights, ingredients and usage notes in `src/data/products.ts`.
- [ ] **Claims:** substantiate "organic", "100% natural" and the other claims, and add any licence details your business must display.
- [ ] **Reviews and team:** replace `src/data/testimonials.ts` and `src/data/team.ts`.
- [ ] **Policies:** the FAQ, shipping and returns answers in `src/pages/contact.astro`. Add privacy and terms pages before collecting personal data.
- [ ] **Imagery:** swap the packaging concepts and representative photos for your own product photography.

There is no payment system or order backend. The shopping bag is stored in the visitor's browser (`localStorage`).

## Images

- Product images are looked up by name: `src/assets/packs/<slug>.webp` for the pack and `src/assets/photos/<photo>.jpg` for the food photograph.
- Photos come from Wikimedia Commons and Openverse sources under CC0, CC BY and CC BY-SA licences. Keep `src/data/photo-credits.json` accurate when you change them. CC BY-SA photos used inside the packaging images and `public/og-image.jpg` keep their share-alike terms.
