/**
 * "From Farm to Food": one video story per product.
 *
 * This file is the single source of truth for video pages, the website popup,
 * QR codes and the encoding script. It must stay free of imports so that
 * `node scripts/prepare-video.mjs` can load it directly.
 *
 * NOTHING HERE IS FILMED YET. A story becomes "ready" only when
 *   public/videos/<id>.mp4 exists, or `remote.mp4` is set to a hosted file.
 * Until then visitors see a "coming soon" state. See docs/VIDEOS.md.
 */

/** Audio stems expected in public/audio/. They are mixed into the MP4 at encode time. */
export type Stem = 'soft-cinematic-music' | 'ambient-farm' | 'harvesting-sounds' | 'grain-processing';

export interface MixLayer {
  stem: Stem;
  /** Level in decibels relative to the source file. */
  gain: number;
  /** When the layer starts and ends, in seconds. */
  from: number;
  to: number;
}

export interface Beat {
  from: number;
  to: number;
  /** What the camera shows. */
  shot: string;
  /** Natural sound that belongs to this shot. */
  sound: string;
}

export interface Story {
  /** Also the file name in public/videos/. */
  id: string;
  /** URL segment: /experience/<slug>. Printed in QR codes, so never rename after printing. */
  slug: string;
  /** Matching product in src/data/products.ts. */
  productSlug: string;
  name: string;
  /** Video title shown in the player. */
  title: string;
  videoDescription: string;
  closingLine: string;
  /** Planned length in seconds (10 to 20). */
  duration: number;
  videoFormat: { width: 1920; height: 1080; aspectRatio: '16:9'; fps: 24 | 30; codec: 'H.264' };
  /**
   * 'brand' = genuine footage of your own farms, partners or facility.
   * 'demonstration' = stock or generated footage; the player labels it as such.
   */
  footage: 'brand' | 'demonstration';
  /** Optional hosted files (CDN, Vercel Blob, etc.). Takes priority over public/videos/. */
  remote?: { mp4: string; webm?: string };
  audio: MixLayer[];
  storyboard: Beat[];
}

const FORMAT: Story['videoFormat'] = { width: 1920, height: 1080, aspectRatio: '16:9', fps: 30, codec: 'H.264' };

/** Music throughout, field ambience early, then the work sounds for later shots. */
function mix(options: { farm?: number; harvest?: [number, number]; processing?: [number, number] } = {}): MixLayer[] {
  const { farm = 6, harvest, processing } = options;
  const layers: MixLayer[] = [
    { stem: 'soft-cinematic-music', gain: -14, from: 0, to: 15 },
    { stem: 'ambient-farm', gain: -10, from: 0, to: farm },
  ];
  if (harvest) layers.push({ stem: 'harvesting-sounds', gain: -8, from: harvest[0], to: harvest[1] });
  if (processing) layers.push({ stem: 'grain-processing', gain: -8, from: processing[0], to: processing[1] });
  return layers;
}

type Shot = [shot: string, sound: string];

/** Five three-second beats make a fifteen-second story. */
const beats = (...shots: [Shot, Shot, Shot, Shot, Shot]): Beat[] =>
  shots.map(([shot, sound], i) => ({ from: i * 3, to: i * 3 + 3, shot, sound }));

type StoryInput = Pick<Story, 'slug' | 'name' | 'title' | 'videoDescription' | 'closingLine' | 'audio' | 'storyboard'> &
  Partial<Pick<Story, 'productSlug' | 'footage' | 'remote' | 'duration'>>;

const story = ({ slug, productSlug = slug, duration = 15, footage = 'demonstration', ...rest }: StoryInput): Story => ({
  id: slug,
  slug,
  productSlug,
  duration,
  footage,
  videoFormat: FORMAT,
  ...rest,
});

export const stories: Story[] = [
  story({
    slug: 'ragi-flour',
    name: 'Ragi Flour',
    title: 'From Red Earth to Fine Flour',
    videoDescription: 'Finger millet moves from breezy fields through harvest and cleaning to the mill.',
    closingLine: 'Deep, earthy and made for everyday kitchens.',
    audio: mix({ farm: 7, harvest: [3, 6.5], processing: [6, 12] }),
    storyboard: beats(
      ['Wide shot of ragi fields moving in the breeze at first light.', 'Wind through the crop, distant birds.'],
      ['Farmers harvesting ragi ear heads in warm sunlight.', 'Footsteps and the snip of sickles.'],
      ['Close-up of harvested grain being winnowed and cleaned.', 'Grain rustling in a winnowing tray.'],
      ['Macro shot of fine ragi flour falling from the mill.', 'Soft mill hum and pouring flour.'],
      ['The Ragi Flour pack on a wooden table with FUTURE FOODS branding.', 'Music resolves.'],
    ),
  }),
  story({
    slug: 'bajra-flour',
    name: 'Bajra Flour',
    title: 'Strength of the Dry Season',
    videoDescription: 'Pearl millet stands tall in dry country before becoming a rustic flour for rotla.',
    closingLine: 'A winter kitchen favourite, milled for today.',
    audio: mix({ farm: 6, harvest: [3, 7], processing: [6, 10] }),
    storyboard: beats(
      ['Low-angle shot of tall bajra spikes against a wide sky.', 'Dry wind and a calling bird.'],
      ['Hands cutting and bundling bajra heads.', 'Sickle cuts and rustling stalks.'],
      ['Threshed grey-green grain poured into a sack.', 'A heavy, steady grain pour.'],
      ['Flour being patted by hand into a round rotla.', 'Rhythmic clapping of dough.'],
      ['Hot rotla beside the Bajra Flour pack.', 'Griddle crackle fading into music.'],
    ),
  }),
  story({
    slug: 'jowar-flour',
    name: 'Jowar Flour',
    title: 'The Gentle Giant',
    videoDescription: 'Full sorghum heads are gathered, cleaned and milled into a soft flour for bhakri.',
    closingLine: 'Mild, supple and ready for your griddle.',
    audio: mix({ farm: 6, harvest: [3, 6], processing: [6, 12] }),
    storyboard: beats(
      ['Drifting aerial view over golden-green jowar fields.', 'Open-field wind.'],
      ['A farmer lifting a full jowar head to the light.', 'Leaves brushing, footsteps on soil.'],
      ['Pearly grains sieved over a cane tray.', 'Sieve shaking and grain ticking.'],
      ['Warm water kneaded into jowar flour.', 'Water pour and soft kneading.'],
      ['Puffed bhakri and the Jowar Flour pack in window light.', 'Quiet kitchen, music resolves.'],
    ),
  }),
  story({
    slug: 'multi-millet-flour',
    name: 'Multi Millet Flour',
    title: 'Many Grains, One Table',
    videoDescription: 'Several millets come together in measured streams to make one everyday flour.',
    closingLine: 'Variety, folded into your daily roti.',
    audio: mix({ farm: 4, processing: [3, 11] }),
    storyboard: beats(
      ['Four millet crops shown in a slow sequence of field close-ups.', 'Layered birdsong and breeze.'],
      ['Bowls of ragi, jowar, bajra and foxtail millet arranged from above.', 'Wooden bowls set down gently.'],
      ['Four grain streams pouring into one vessel.', 'Overlapping grain pours.'],
      ['The blend turning to flour in slow motion.', 'Soft milling.'],
      ['A stack of rotis beside the Multi Millet Flour pack.', 'Music swells softly.'],
    ),
  }),
  story({
    slug: 'ragi-cookies',
    name: 'Ragi Cookies',
    title: 'Baked for Chai Time',
    videoDescription: 'Ragi flour and jaggery become crisp cookies, shared with a cup of tea.',
    closingLine: 'A crisp little pause in your day.',
    audio: mix({ farm: 3, processing: [3, 9] }),
    storyboard: beats(
      ['Backlit ragi ears swaying close to camera.', 'Light wind.'],
      ['Jaggery crumbled and butter folded into ragi flour.', 'Crumbling and a wooden spoon.'],
      ['Dough shaped by hand and set on a tray.', 'Gentle taps on metal.'],
      ['Cookies darkening and crackling in the oven.', 'Oven warmth and a faint crackle.'],
      ['A cookie snapped beside chai and the Ragi Cookies box.', 'A clean snap, cup on saucer.'],
    ),
  }),
  story({
    slug: 'millet-breakfast-mix',
    name: 'Millet Breakfast Mix',
    title: 'Good Mornings Start Early',
    videoDescription: 'Toasted millet flakes and seeds make their way into an unhurried breakfast bowl.',
    closingLine: 'Begin the day with something wholesome.',
    audio: mix({ farm: 5, processing: [5, 11] }),
    storyboard: beats(
      ['Sunrise over a millet field with mist lifting.', 'Dawn chorus.'],
      ['Millet flakes toasting in a wide pan.', 'Dry toasting and a stirring spatula.'],
      ['Seeds, raisins and almonds tumbling in slow motion.', 'Light patter of nuts and seeds.'],
      ['Milk poured over the bowl by a bright window.', 'Creamy pour and a spoon.'],
      ['The finished bowl with the Millet Breakfast Mix pack.', 'Morning calm, music resolves.'],
    ),
  }),
  story({
    slug: 'ragi-malt',
    name: 'Ragi Malt',
    title: 'A Warm Cup of Home',
    videoDescription: 'Sprouted and roasted ragi is whisked into a mellow, comforting drink.',
    closingLine: 'Comfort, one warm cup at a time.',
    audio: mix({ farm: 3, processing: [3, 10] }),
    storyboard: beats(
      ['Water poured over ragi grains in an earthen bowl.', 'Water splash and soak.'],
      ['Macro time-lapse of ragi sprouting on cloth.', 'Soft music, faint rustle.'],
      ['Sprouted ragi roasting until fragrant, then milled.', 'Roasting stir and mill hum.'],
      ['Malt whisked into simmering milk with cardamom.', 'Whisk and gentle simmer.'],
      ['Steam rising from a cup beside the Ragi Malt tin.', 'Cup set down, music resolves.'],
    ),
  }),
  story({
    slug: 'millet-energy-bars',
    name: 'Millet Energy Bars',
    title: 'Packed for the Journey',
    videoDescription: 'Puffed millets, dates and nuts are pressed into bars made for busy days.',
    closingLine: 'Take the field with you.',
    audio: mix({ farm: 3, processing: [3, 10] }),
    storyboard: beats(
      ['Footsteps along a path between millet fields.', 'Footsteps, birds and breeze.'],
      ['Millet grains puffing in a hot pan.', 'Lively popping.'],
      ['Dates, jaggery and nuts folded through the puffs.', 'Sticky stir and chopping.'],
      ['The slab pressed and sliced into even bars.', 'Press and crisp knife cuts.'],
      ['A bar slipped into a backpack, then the Energy Bars box.', 'Wrapper rustle, music lifts.'],
    ),
  }),
  story({
    slug: 'millet-pancake-mix',
    name: 'Millet Pancake Mix',
    title: 'Slow Sunday Stacks',
    videoDescription: 'A simple millet mix becomes golden pancakes on a relaxed morning.',
    closingLine: 'Make weekends a little more golden.',
    audio: mix({ farm: 3, processing: [3, 8] }),
    storyboard: beats(
      ['Jowar heads glowing in early sun.', 'Morning birds.'],
      ['The mix poured into a bowl in a soft cloud.', 'Dry pour.'],
      ['Milk whisked into a smooth batter.', 'Whisk against ceramic.'],
      ['Batter bubbling on a pan, then flipped.', 'Sizzle and flip.'],
      ['A stack with fruit and honey beside the Pancake Mix pack.', 'Honey drizzle, music resolves.'],
    ),
  }),
  story({
    slug: 'millet-pasta',
    name: 'Millet Pasta',
    title: 'An Old Grain, A New Shape',
    videoDescription: 'Millet flour and semolina are shaped into pasta and tossed for a family meal.',
    closingLine: 'Tradition, twirled for tonight.',
    audio: mix({ farm: 3, processing: [3, 9] }),
    storyboard: beats(
      ['Hands running through ripe millet heads.', 'Grain brushing, soft wind.'],
      ['A well of flour and semolina brought together into dough.', 'Kneading on wood.'],
      ['Pasta shapes emerging and settling on drying trays.', 'Quiet machine rhythm.'],
      ['Pasta tossed with tomatoes and herbs in a pan.', 'Boil, sizzle and toss.'],
      ['A served bowl with the Millet Pasta box.', 'Fork on bowl, music resolves.'],
    ),
  }),
  story({
    slug: 'millet-noodles',
    name: 'Millet Noodles',
    title: 'Rainy Evening, Ready Bowl',
    videoDescription: 'Millet noodles go from fine strands to a steaming bowl as rain falls outside.',
    closingLine: 'Quick to cook, lovely to share.',
    audio: mix({ farm: 4, processing: [3, 10] }),
    storyboard: beats(
      ['Monsoon clouds rolling over green millet fields.', 'Rain beginning on leaves.'],
      ['Dough pressed into long, fine strands.', 'Press and soft stretch.'],
      ['Strands hung to dry in even rows.', 'Light movement of air.'],
      ['Noodles lowered into a bubbling pot with spices and vegetables.', 'Rolling boil.'],
      ['Chopsticks lifting noodles beside the Millet Noodles box.', 'Rain outside, music resolves.'],
    ),
  }),
  story({
    slug: 'millet-laddoo-mix',
    name: 'Millet Laddoo Mix',
    title: 'Rolled for Celebration',
    videoDescription: 'Roasted ragi, jaggery and nuts become festive laddoos shared at home.',
    closingLine: 'Sweetness made for sharing.',
    audio: mix({ farm: 3, processing: [3, 12] }),
    storyboard: beats(
      ['A courtyard at golden hour with grain drying in the sun.', 'Evening birds, distant bells.'],
      ['Ragi flour roasting slowly in a heavy pan.', 'Slow, sandy stir.'],
      ['Ghee spooned in and jaggery folded through.', 'Ghee sizzle.'],
      ['Warm mixture rolled between palms into rounds.', 'Soft rolling, bangles chiming.'],
      ['A plate of laddoos with a lamp and the Laddoo Mix pack.', 'Music warms and resolves.'],
    ),
  }),
  story({
    slug: 'millet-porridge',
    productSlug: 'organic-millet-porridge',
    name: 'Millet Porridge',
    title: 'Gentle Beginnings',
    videoDescription: 'Roasted millets simmer slowly into a silky bowl for a calm morning.',
    closingLine: 'Warm, simple and quietly satisfying.',
    audio: mix({ farm: 5, processing: [5, 12] }),
    storyboard: beats(
      ['Dew on millet leaves in cool morning light.', 'Quiet birdsong and droplets.'],
      ['Grains rinsed by hand in a brass vessel.', 'Swirling water.'],
      ['Millets roasting and turning aromatic.', 'Dry roasting.'],
      ['Porridge thickening as it is stirred.', 'Gentle bubbling and ladle.'],
      ['A topped bowl beside the Millet Porridge pack.', 'Spoon rests, music resolves.'],
    ),
  }),
  story({
    slug: 'millet-granola',
    name: 'Millet Granola',
    title: 'Clusters of Sunshine',
    videoDescription: 'Millet flakes, nuts and honey are baked into golden clusters.',
    closingLine: 'Crunch that begins in the field.',
    audio: mix({ farm: 3, harvest: [0, 3], processing: [3, 12] }),
    storyboard: beats(
      ['Sheaves of millet gathered in late afternoon sun.', 'Bundles lifted and tied.'],
      ['Flakes, almonds and seeds scattered into a bowl.', 'Mixed grain patter.'],
      ['Honey ribboning over the mixture.', 'Slow pour and fold.'],
      ['Golden clusters broken apart on a baking tray.', 'Crisp crunch.'],
      ['Granola over curd and fruit with the Millet Granola pack.', 'Spoon crunch, music lifts.'],
    ),
  }),
  story({
    slug: 'millet-crackers',
    name: 'Millet Crackers',
    title: 'The Perfect Snap',
    videoDescription: 'Seeded millet dough is rolled thin and baked into crisp crackers.',
    closingLine: 'Thin, seeded and ready to share.',
    audio: mix({ farm: 3, processing: [3, 12] }),
    storyboard: beats(
      ['A breeze crossing a ripening jowar field.', 'Wind and rustle.'],
      ['Flour, sesame and flaxseed mixed into dough.', 'Seeds scattering.'],
      ['Dough rolled paper-thin and cut into squares.', 'Rolling pin and cutter.'],
      ['Crackers browning at the edges in the oven.', 'Oven hum and light crackle.'],
      ['A cracker snapped over chutney beside the Crackers box.', 'Sharp snap, music resolves.'],
    ),
  }),
];

export const getStory = (slug: string): Story | undefined => stories.find((s) => s.slug === slug);
export const storyForProduct = (productSlug: string): Story | undefined =>
  stories.find((s) => s.productSlug === productSlug);

export const experiencePath = (story: Pick<Story, 'slug'>): string => `/experience/${story.slug}`;

export const CLOSING = {
  heading: 'GOOD FOOD. BETTER FUTURE.',
  message: 'Thank you for discovering the story behind your food.',
} as const;
