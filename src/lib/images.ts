import type { ImageMetadata } from 'astro';

type Modules = Record<string, { default: ImageMetadata }>;

const photos: Modules = import.meta.glob<{ default: ImageMetadata }>('../assets/photos/*.jpg', {
  eager: true,
});
const packs: Modules = import.meta.glob<{ default: ImageMetadata }>('../assets/packs/*.webp', {
  eager: true,
});

function lookup(modules: Modules, path: string): ImageMetadata {
  const found = modules[path];
  if (!found) throw new Error(`Image not found: ${path.replace('../', 'src/')}`);
  return found.default;
}

/** Food or field photograph from src/assets/photos. */
export const photo = (name: string): ImageMetadata =>
  lookup(photos, `../assets/photos/${name}.jpg`);

/** Transparent packaging mock-up from src/assets/packs. */
export const pack = (slug: string): ImageMetadata =>
  lookup(packs, `../assets/packs/${slug}.webp`);
