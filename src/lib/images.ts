import { config } from './config';

const sample = (name: string) => `/samples/${name}.jpg`;

/** Design photos for the pieces of the database seeder, which come with random picsum.photos images. */
const SAMPLES: Record<string, string[]> = {
  'handmade-tagine': ['tagine', 'tagine-lid', 'tagine-band'],
  'decorative-vase': ['vase', 'vase-band', 'vase-neck'],
  'ceramic-bowl-set': ['bowls'],
  'wool-kilim-runner': ['kilim'],
  'woven-leather-pouf': ['pouf'],
  'traditional-plate': ['plate'],
  'handwoven-cushion-cover': ['cushion'],
};
const STORE_SAMPLES: Record<string, string> = {
  'hassan-pottery': 'potter',
  'fatima-loom-studio': 'loom',
  'atelier-youssef': 'workshop',
};

const CATEGORY_SAMPLES: Record<string, string> = {
  ceramics: 'vase',
  pottery: 'tagine',
  weaving: 'kilim',
  leather: 'pouf',
};

const isSeedPhoto = (url: string) => config.samplePhotos && url.includes('picsum.photos');

/** Uploaded photos come back as "products/images/x.jpg", so they need the storage address in front. */
export function photoUrl(path: string) {
  return /^(https?:|data:|blob:|\/)/.test(path) ? path : `${config.storageUrl}/${path}`;
}

export function productPhotos(slug: string, images: string[] | null | undefined): string[] {
  const photos = Array.isArray(images) ? images : [];
  if (photos.some(isSeedPhoto)) return (SAMPLES[slug] ?? []).map(sample);
  return photos.map(photoUrl);
}

export function storePhoto(slug: string, logo: string | null | undefined): string | null {
  // The seeder saves a full address as logo, and the API puts the storage address in front of it.
  if (config.samplePhotos && (!logo || logo.includes('picsum.photos'))) {
    return STORE_SAMPLES[slug] ? sample(STORE_SAMPLES[slug]) : null;
  }
  return logo ? photoUrl(logo) : null;
}

export function categoryPhoto(slug: string, image: string | null): string | null {
  if (image) return photoUrl(image);
  return CATEGORY_SAMPLES[slug] ? sample(CATEGORY_SAMPLES[slug]) : null;
}
