import type { Sneaker, SocialLink } from '../types/sneaker';

/**
 * THE COLLECTION
 * ------------------------------------------------------------------
 * To add a pair:
 *   1. Drop a transparent, side-profile image into /public/sneakers/
 *      (WebP or PNG, ~1200px wide, toe pointing right).
 *   2. Add an entry below. Order here = order in the carousel.
 *
 * Entry 01 uses the real product photo; its product facts are public
 * release info, but the description is yours to write.
 * Entries 02 and 03 are placeholders (tonal variants of the same photo).
 */
export const sneakers: Sneaker[] = [
  {
    id: 'yeezy-350-v2-static-black',
    brand: 'Adidas',
    model: 'Yeezy Boost 350 V2',
    nickname: 'Static Black',
    year: 2018,
    colourway: 'Black / Black / Black (Non-Reflective)',
    image: 'sneakers/yeezy-350-v2-static-black.webp',
    category: 'Lifestyle',
    description:
      'Placeholder — write your own story for this pair: where you found it, why it matters, how it wears.',
  },
  {
    id: 'placeholder-02',
    brand: 'Brand',
    model: 'Model Name',
    nickname: 'Nickname',
    year: null,
    colourway: 'Colourway',
    image: 'sneakers/placeholder-02.webp',
    imageAlt: 'Placeholder sneaker in a light bone tone',
    category: 'Other',
    description: 'Placeholder entry. Replace the image and these details with a pair from your collection.',
  },
  {
    id: 'placeholder-03',
    brand: 'Brand',
    model: 'Model Name',
    nickname: 'Nickname',
    year: null,
    colourway: 'Colourway',
    image: 'sneakers/placeholder-03.webp',
    imageAlt: 'Placeholder sneaker in a slate grey tone',
    category: 'Other',
    description: 'Placeholder entry. Replace the image and these details with a pair from your collection.',
  },
];

/** Replace the hrefs with your real profiles. */
export const socialLinks: SocialLink[] = [
  { label: 'Instagram', href: '#' },
  { label: 'X', href: '#' },
  { label: 'Email', href: '#' },
];

export const ESTABLISHED_YEAR = 2026;
