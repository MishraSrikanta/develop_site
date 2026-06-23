/**
 * Curated default image library (Unsplash CDN). Used as the starting images for
 * Gallery / Image / Card / Hero so new sections look real out of the box.
 * images.unsplash.com is whitelisted in the exported next.config.
 */
const BASES = [
  "https://images.unsplash.com/photo-1780995173877-3c5d1c63fcdb", // red houses on a rocky coast
  "https://images.unsplash.com/photo-1779885129513-c4df2e8f503e", // vintage Canon film camera
  "https://images.unsplash.com/photo-1781186992124-54dffff0b79c", // glowing red triangle of light
  "https://images.unsplash.com/photo-1781375707105-e1ad94a1e958", // ship with red lifeboats
  "https://images.unsplash.com/photo-1781730655571-852c8f64f198", // vibrant orange sunset
  "https://images.unsplash.com/photo-1769031185750-17e50e35eb73", // misty mountains
  "https://images.unsplash.com/photo-1780254865251-9907e022add9", // boulangerie beneath a cliff village
  "https://images.unsplash.com/photo-1777899768036-ecac73c551d2", // additional
];

export const ASSET_IMAGES = BASES;

/** Build a sized, cropped URL for image #i (wraps around the library). */
export function asset(i: number, w = 1200, h = 800): string {
  const base = BASES[((i % BASES.length) + BASES.length) % BASES.length];
  return `${base}?auto=format&fit=crop&q=80&w=${w}&h=${h}`;
}

/** A random image from the library — used when inserting a new image section. */
export function randomAsset(w = 1200, h = 800): string {
  return asset(Math.floor(Math.random() * BASES.length), w, h);
}

/** Which prop holds the image for each image-bearing block type. */
export const IMAGE_PROP_BY_TYPE: Record<string, string> = {
  image: "src",
  "el-image": "src",
  "el-card": "image",
  "hero-split": "image",
};
