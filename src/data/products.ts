/**
 * SAMPLE CATALOGUE
 * Prices, ratings, review counts, weights and ingredient lists are illustrative
 * placeholders. Replace them with verified product and label information.
 *
 * Images are looked up by file name:
 *   packaging  -> src/assets/packs/<slug>.webp
 *   food photo -> src/assets/photos/<photo>.jpg
 */
export const CATEGORIES = [
  { id: 'flours', label: 'Flours' },
  { id: 'breakfast', label: 'Breakfast' },
  { id: 'snacks', label: 'Snacks' },
  { id: 'healthy-mixes', label: 'Healthy Mixes' },
] as const;

export type CategoryId = (typeof CATEGORIES)[number]['id'];

export type Tone = 'terracotta' | 'olive' | 'gold' | 'forest' | 'beige';

export interface Product {
  slug: string;
  name: string;
  category: CategoryId;
  /** Price in Indian rupees (sample). */
  price: number;
  weight: string;
  /** Sample rating out of 5. */
  rating: number;
  /** Sample review count. */
  reviews: number;
  short: string;
  description: string;
  highlights: string[];
  ingredients: string;
  howToUse: string[];
  photo: string;
  tone: Tone;
  badge?: string;
}

export const products: Product[] = [
  {
    slug: 'ragi-flour',
    name: 'Ragi Flour',
    category: 'flours',
    price: 149,
    weight: '1 kg',
    rating: 4.8,
    reviews: 126,
    short: 'Earthy, deep-toned finger millet flour for rotis, dosas and porridge.',
    description:
      'A finely milled finger millet flour with a warm, nutty flavour. Ragi is naturally rich in calcium and dietary fibre, and it slips easily into everyday cooking, from soft rotis to crisp dosas.',
    highlights: ['Whole finger millet', 'Naturally rich in calcium', 'Source of dietary fibre'],
    ingredients: 'Whole ragi (finger millet).',
    howToUse: [
      'Knead with warm water for soft rotis.',
      'Whisk into dosa or idli batter.',
      'Cook slowly with water or milk for porridge.',
    ],
    photo: 'ragi-ear',
    tone: 'terracotta',
    badge: 'Bestseller',
  },
  {
    slug: 'bajra-flour',
    name: 'Bajra Flour',
    category: 'flours',
    price: 129,
    weight: '1 kg',
    rating: 4.6,
    reviews: 84,
    short: 'Robust pearl millet flour with a rich, toasty character.',
    description:
      'Milled from pearl millet, this flour carries the hearty flavour of a winter kitchen. Bajra is a traditional grain containing fibre and minerals, and it makes wonderfully rustic rotla.',
    highlights: ['Whole pearl millet', 'Contains fibre and minerals', 'Traditional rotla flour'],
    ingredients: 'Whole bajra (pearl millet).',
    howToUse: [
      'Pat into thick rotlas and serve with ghee.',
      'Add to thalipeeth and parathas.',
      'Mill-fresh flavour is best: store cool and use soon after opening.',
    ],
    photo: 'bajra-field',
    tone: 'olive',
  },
  {
    slug: 'jowar-flour',
    name: 'Jowar Flour',
    category: 'flours',
    price: 139,
    weight: '1 kg',
    rating: 4.7,
    reviews: 97,
    short: 'Light, mild sorghum flour for supple bhakris and everyday baking.',
    description:
      'A gentle, versatile flour made from sorghum. Jowar is a whole grain with dietary fibre and a mild sweetness that suits bhakri, flatbreads and home baking.',
    highlights: ['Whole sorghum', 'Contains dietary fibre', 'Mild and versatile'],
    ingredients: 'Whole jowar (sorghum).',
    howToUse: [
      'Knead with hot water for pliable bhakri.',
      'Blend into pancake and cheela batters.',
      'Replace part of the flour in savoury bakes.',
    ],
    photo: 'jowar-head',
    tone: 'gold',
  },
  {
    slug: 'multi-millet-flour',
    name: 'Multi Millet Flour',
    category: 'flours',
    price: 189,
    weight: '1 kg',
    rating: 4.8,
    reviews: 112,
    short: 'A balanced blend of grains for soft, wholesome daily rotis.',
    description:
      'Ragi, bajra, jowar and foxtail millet come together in one everyday flour. It is a simple way to bring a wider mix of grains to the table without changing how you cook.',
    highlights: ['Four-grain blend', 'Easy everyday atta swap', 'No refined flour'],
    ingredients: 'Ragi, jowar, bajra, foxtail millet.',
    howToUse: [
      'Use for rotis and parathas.',
      'Start with a half-and-half mix with your usual atta.',
      'Add warm water gradually while kneading.',
    ],
    photo: 'millet-basket',
    tone: 'forest',
    badge: 'New',
  },
  {
    slug: 'ragi-cookies',
    name: 'Ragi Cookies',
    category: 'snacks',
    price: 120,
    weight: '200 g',
    rating: 4.7,
    reviews: 143,
    short: 'Crisp, buttery cookies with the toasted depth of finger millet.',
    description:
      'Small-batch style cookies that pair ragi with jaggery and butter for a crisp bite and a deep, comforting flavour. Made for chai time.',
    highlights: ['Made with ragi flour', 'Sweetened with jaggery', 'Tea-time favourite'],
    ingredients: 'Ragi flour, whole wheat flour, jaggery, butter, raising agent, salt.',
    howToUse: [
      'Enjoy with chai or milk.',
      'Pack into lunch boxes.',
      'Keep sealed to stay crisp.',
    ],
    photo: 'cookies',
    tone: 'terracotta',
    badge: 'Bestseller',
  },
  {
    slug: 'millet-breakfast-mix',
    name: 'Millet Breakfast Mix',
    category: 'breakfast',
    price: 249,
    weight: '500 g',
    rating: 4.5,
    reviews: 68,
    short: 'A ready-to-cook grain mix for unhurried, satisfying mornings.',
    description:
      'Toasted millet flakes with seeds and dried fruit. Soak it, simmer it, or spoon it over yoghurt for a breakfast that feels considered even on busy days.',
    highlights: ['Millet flakes and seeds', 'Ready in minutes', 'Sweet or savoury friendly'],
    ingredients: 'Jowar flakes, ragi flakes, pumpkin seeds, sunflower seeds, raisins, almonds.',
    howToUse: [
      'Soak in milk for five minutes.',
      'Simmer into a warm bowl.',
      'Layer with curd and fresh fruit.',
    ],
    photo: 'breakfast-mix',
    tone: 'beige',
  },
  {
    slug: 'ragi-malt',
    name: 'Ragi Malt',
    category: 'healthy-mixes',
    price: 220,
    weight: '400 g',
    rating: 4.6,
    reviews: 91,
    short: 'A comforting sprouted ragi drink mix with a hint of cardamom.',
    description:
      'Made from sprouted and roasted ragi, this malt whisks into a warm, mellow drink. A familiar home recipe, kept simple.',
    highlights: ['Sprouted ragi', 'Cardamom warmth', 'No added sugar in this sample recipe'],
    ingredients: 'Sprouted ragi, cardamom.',
    howToUse: [
      'Stir two spoons into cold water until smooth.',
      'Add to simmering milk or water and cook for three to four minutes.',
      'Sweeten to taste.',
    ],
    photo: 'malt',
    tone: 'terracotta',
  },
  {
    slug: 'millet-energy-bars',
    name: 'Millet Energy Bars',
    category: 'snacks',
    price: 280,
    weight: '6 x 35 g',
    rating: 4.5,
    reviews: 77,
    short: 'Chewy grain, date and nut bars for the in-between hours.',
    description:
      'Puffed millets held together with dates, jaggery and nuts. A pocket-sized snack for commutes, trails and long afternoons.',
    highlights: ['Puffed millets', 'Dates and nuts', 'Pack of six'],
    ingredients: 'Puffed jowar, puffed ragi, dates, jaggery, peanuts, almonds, sesame.',
    howToUse: ['Eat straight from the wrapper.', 'Chop over a smoothie bowl.', 'Store away from heat.'],
    photo: 'energy-bars',
    tone: 'gold',
  },
  {
    slug: 'millet-pancake-mix',
    name: 'Millet Pancake Mix',
    category: 'breakfast',
    price: 210,
    weight: '400 g',
    rating: 4.6,
    reviews: 59,
    short: 'Fluffy weekend pancakes with a golden, wholegrain twist.',
    description:
      'A just-add-milk mix built on jowar and ragi for soft pancakes with real grain flavour. Top with fruit, honey or a spoon of nut butter.',
    highlights: ['Jowar and ragi base', 'Just add milk', 'Ready in ten minutes'],
    ingredients: 'Jowar flour, ragi flour, rice flour, jaggery powder, raising agent, salt.',
    howToUse: [
      'Whisk one cup of mix with one cup of milk.',
      'Rest for five minutes.',
      'Cook on a lightly greased pan, flipping once.',
    ],
    photo: 'pancakes',
    tone: 'beige',
  },
  {
    slug: 'millet-pasta',
    name: 'Millet Pasta',
    category: 'snacks',
    price: 165,
    weight: '400 g',
    rating: 4.3,
    reviews: 52,
    short: 'Firm, nutty pasta that holds on to every bit of sauce.',
    description:
      'Millet blended with durum wheat semolina for a pasta with bite and character. Toss with seasonal vegetables or a slow tomato sauce.',
    highlights: ['Millet and semolina blend', 'Holds its shape', 'Family dinner friendly'],
    ingredients: 'Millet flour, durum wheat semolina.',
    howToUse: [
      'Boil in salted water for eight to ten minutes.',
      'Reserve a little cooking water for the sauce.',
      'Toss and serve hot.',
    ],
    photo: 'pasta',
    tone: 'olive',
  },
  {
    slug: 'millet-noodles',
    name: 'Millet Noodles',
    category: 'snacks',
    price: 95,
    weight: '300 g',
    rating: 4.2,
    reviews: 64,
    short: 'Quick-cooking noodles with a spice sachet made for rainy evenings.',
    description:
      'Springy millet noodles with a homestyle spice mix. Add your favourite vegetables and dinner is ready before the kettle cools.',
    highlights: ['Millet-based noodles', 'Spice mix included', 'Cooks in minutes'],
    ingredients: 'Millet flour, wheat flour, salt, spice mix (coriander, cumin, chilli, turmeric).',
    howToUse: [
      'Add noodles and spice mix to boiling water.',
      'Simmer for four to five minutes.',
      'Finish with vegetables and fresh coriander.',
    ],
    photo: 'noodles',
    tone: 'forest',
  },
  {
    slug: 'millet-laddoo-mix',
    name: 'Millet Laddoo Mix',
    category: 'healthy-mixes',
    price: 260,
    weight: '500 g',
    rating: 4.9,
    reviews: 88,
    short: 'Roasted ragi, jaggery and nuts, ready to roll into laddoos.',
    description:
      'The flavour of festive kitchens without the long roasting. Warm a little ghee, fold in the mix and roll while it is still cosy to touch.',
    highlights: ['Roasted ragi base', 'Jaggery sweetness', 'Festive favourite'],
    ingredients: 'Roasted ragi flour, jaggery powder, cashews, almonds, cardamom.',
    howToUse: [
      'Warm three to four spoons of ghee per cup of mix.',
      'Combine thoroughly.',
      'Shape into small rounds while warm.',
    ],
    photo: 'laddoo',
    tone: 'terracotta',
    badge: 'Festive pick',
  },
  {
    slug: 'organic-millet-porridge',
    name: 'Organic Millet Porridge',
    category: 'breakfast',
    price: 230,
    weight: '400 g',
    rating: 4.7,
    reviews: 73,
    short: 'A silky, gently roasted porridge for calm, warm mornings.',
    description:
      'A soft porridge blend of ragi and little millet, roasted for flavour. Cook it creamy with milk or keep it savoury with buttermilk and tempering.',
    highlights: ['Roasted millet blend', 'Smooth texture', 'Sweet or savoury'],
    ingredients: 'Organic ragi, organic little millet, organic green gram.',
    howToUse: [
      'Mix three spoons with a little water.',
      'Cook with milk or water for six to seven minutes, stirring.',
      'Top with fruit, nuts or tempering.',
    ],
    photo: 'porridge',
    tone: 'beige',
  },
  {
    slug: 'millet-granola',
    name: 'Millet Granola',
    category: 'breakfast',
    price: 320,
    weight: '350 g',
    rating: 4.8,
    reviews: 105,
    short: 'Crunchy oven-toasted clusters with millets, nuts and honey.',
    description:
      'Big golden clusters of millet, oats, nuts and seeds, baked slowly until crisp. Good with curd, better straight from the jar.',
    highlights: ['Oven-toasted clusters', 'Nuts and seeds', 'Honey sweetened'],
    ingredients: 'Jowar flakes, ragi flakes, oats, almonds, cashews, raisins, seeds, honey.',
    howToUse: ['Serve with milk or curd.', 'Scatter over fruit.', 'Snack by the handful.'],
    photo: 'granola',
    tone: 'forest',
    badge: 'Bestseller',
  },
  {
    slug: 'millet-crackers',
    name: 'Millet Crackers',
    category: 'snacks',
    price: 135,
    weight: '150 g',
    rating: 4.4,
    reviews: 46,
    short: 'Thin, seeded crackers with a clean snap and savoury finish.',
    description:
      'Baked crackers with millet flour and seeds. Pair with chutney, hung curd or a wedge of cheese, or enjoy them as they are.',
    highlights: ['Baked, not fried', 'Seeded crunch', 'Dip friendly'],
    ingredients: 'Jowar flour, whole wheat flour, sesame, flaxseed, edible oil, salt, spices.',
    howToUse: ['Serve with dips and chutneys.', 'Crumble over soups.', 'Reseal after opening.'],
    photo: 'crackers',
    tone: 'gold',
  },
];

export const categoryLabel = (id: CategoryId): string =>
  CATEGORIES.find((c) => c.id === id)?.label ?? id;

export const formatINR = (value: number): string => `₹${value.toLocaleString('en-IN')}`;

export const getProduct = (slug: string): Product | undefined =>
  products.find((p) => p.slug === slug);

export const relatedProducts = (product: Product, count = 4): Product[] => {
  const same = products.filter((p) => p.category === product.category && p.slug !== product.slug);
  const others = products.filter((p) => p.category !== product.category);
  return [...same, ...others].slice(0, count);
};
