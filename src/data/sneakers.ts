import type { Sneaker, SocialLink } from '../types/sneaker';

/**
 * THE COLLECTION
 * ------------------------------------------------------------------
 * To add a pair:
 *   1. Drop a transparent, side-profile image into src/assets/sneakers/
 *      (WebP or PNG, toe pointing right, ~1200px wide).
 *   2. Add an entry below with `image` set to the file name.
 *      Order here = order on the shelf.
 *
 * Entry 01 uses the real product photo; its product facts are public
 * release info, but the description is yours to write.
 * Entries 02–07 are placeholders (tonal variants of the same photo)
 * so the shelf has enough pairs to show the effect.
 */

const files = import.meta.glob<string>('../assets/sneakers/*.{webp,png,jpg,jpeg,avif}', {
  eager: true,
  import: 'default',
});

/** Resolves a file name in src/assets/sneakers/ to its bundled URL. */
function img(fileName: string): string {
  const url = files[`../assets/sneakers/${fileName}`];
  if (!url) throw new Error(`Sneaker image not found: src/assets/sneakers/${fileName}`);
  return url;
}

const placeholder = (n: number, tone: string, file: string): Sneaker => ({
  id: `placeholder-${n}`,
  brand: 'Brand',
  model: `Placeholder ${String(n).padStart(2, '0')}`,
  nickname: tone,
  year: null,
  colourway: `${tone} (placeholder)`,
  image: img(file),
  imageAlt: `Placeholder sneaker in a ${tone.toLowerCase()} tone`,
  category: 'Other',
  description: 'Placeholder entry. Replace the image and these details with a pair from your collection.',
});

export const sneakers: Sneaker[] = [
  {
    id: 'yeezy-350-v2-static-black',
    brand: 'Adidas',
    model: 'Yeezy Boost 350 V2',
    nickname: 'Static Black',
    year: 2018,
    colourway: 'Black / Black / Black (Non-Reflective)',
    image: img('yeezy-350-v2-static-black.webp'),
    category: 'Lifestyle',
    description:
      'Placeholder — write your own story for this pair: where you found it, why it matters, how it wears.',
  },
  placeholder(2, 'Bone', 'placeholder-02-bone.webp'),
  placeholder(3, 'Slate', 'placeholder-03-slate.webp'),
  placeholder(4, 'Clay', 'placeholder-04-clay.webp'),
  placeholder(5, 'Olive', 'placeholder-05-olive.webp'),
  placeholder(6, 'Sand', 'placeholder-06-sand.webp'),
  placeholder(7, 'Dusk', 'placeholder-07-dusk.webp'),
];

/** Replace the hrefs with your real profiles. */
export const socialLinks: SocialLink[] = [
  { label: 'Instagram', href: '#' },
  { label: 'X', href: '#' },
  { label: 'Email', href: '#' },
];

export const ESTABLISHED_YEAR = 2026;
