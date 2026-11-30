/**
 * Site-wide settings. Everything marked PLACEHOLDER should be replaced
 * with real business details before launch.
 */
export const SITE = {
  name: 'FUTURE FOODS',
  tagline: 'Ancient Grains. Modern Nutrition.',
  description:
    'FUTURE FOODS brings traditional Indian grains such as ragi, bajra and jowar to modern kitchens through organic, wholesome millet flours, breakfast mixes and snacks.',
  locale: 'en_IN',
  ogImage: '/og-image.jpg',
} as const;

export const CONTACT = {
  email: 'hello@futurefoods.example', // PLACEHOLDER
  phone: '+91 00000 00000', // PLACEHOLDER
  address: ['Your Business Address', 'City, State 000000', 'India'], // PLACEHOLDER
  hours: 'Monday to Saturday, 10 am to 6 pm', // PLACEHOLDER
  /**
   * Digits only, with country code (for example "919812345678").
   * While this is empty, WhatsApp buttons explain that the number is not set up.
   */
  whatsapp: '',
} as const;

export const SOCIAL = {
  instagram: 'https://www.instagram.com/', // PLACEHOLDER: your profile URL
  facebook: 'https://www.facebook.com/', // PLACEHOLDER: your page URL
} as const;

/**
 * Optional form endpoints (Formspree, Web3Forms, your own API, etc.).
 * Set them in a `.env` file. Without them, forms validate input and then say
 * clearly that nothing was sent.
 */
export const FORMS = {
  contactEndpoint: import.meta.env.PUBLIC_CONTACT_ENDPOINT ?? '',
  newsletterEndpoint: import.meta.env.PUBLIC_NEWSLETTER_ENDPOINT ?? '',
} as const;

export const NAV_LINKS = [
  { label: 'Home', href: '/' },
  { label: 'Our Products', href: '/products' },
  { label: 'Our Story', href: '/our-story' },
  { label: 'Our Team', href: '/our-story#team' },
  { label: 'Why Millets?', href: '/#why-millets' },
  { label: 'Contact Us', href: '/contact' },
] as const;

export const whatsappLink = (message: string): string =>
  CONTACT.whatsapp ? `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(message)}` : '';
