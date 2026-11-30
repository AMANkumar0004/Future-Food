/**
 * SAMPLE TESTIMONIALS — illustrative only, not real customers.
 * Replace with genuine, consented customer reviews before launch.
 */
export interface Testimonial {
  name: string;
  location: string;
  rating: number;
  review: string;
  product: string;
  /** Avatar colours */
  avatar: { bg: string; fg: string };
}

export const testimonials: Testimonial[] = [
  {
    name: 'Sample Customer A',
    location: 'Pune',
    rating: 5,
    review:
      'The ragi flour makes our rotis soft and full of flavour. It feels like the grain my grandmother used to talk about, finally easy to bring home.',
    product: 'Ragi Flour',
    avatar: { bg: '#B9573A', fg: '#F7F1E3' },
  },
  {
    name: 'Sample Customer B',
    location: 'Bengaluru',
    rating: 5,
    review:
      'Millet granola has taken over our breakfast table. Proper crunchy clusters, not too sweet, and the jar never lasts the week.',
    product: 'Millet Granola',
    avatar: { bg: '#E3A72F', fg: '#12261A' },
  },
  {
    name: 'Sample Customer C',
    location: 'Jaipur',
    rating: 4,
    review:
      'I wanted an easy way to cook more traditional grains. The multi millet flour blends in so naturally that nobody at home needed convincing.',
    product: 'Multi Millet Flour',
    avatar: { bg: '#8A9A5B', fg: '#12261A' },
  },
  {
    name: 'Sample Customer D',
    location: 'Hyderabad',
    rating: 5,
    review:
      'Crisp ragi cookies with real depth. They are my chai companion now, and the packaging looks lovely on the shelf.',
    product: 'Ragi Cookies',
    avatar: { bg: '#1F3D2B', fg: '#E3A72F' },
  },
];
