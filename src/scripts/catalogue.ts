/** Slim product list embedded in every page by MainLayout, for client scripts. */
import type { Tone } from '../data/products';

export interface CatalogueItem {
  slug: string;
  name: string;
  short: string;
  category: string;
  price: number;
  weight: string;
  tone: Tone;
  image: string;
  url: string;
}

export function readCatalogue(): CatalogueItem[] {
  try {
    return JSON.parse(document.getElementById('ff-catalogue')?.textContent ?? '[]') as CatalogueItem[];
  } catch {
    return [];
  }
}
