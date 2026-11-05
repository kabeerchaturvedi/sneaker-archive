import type { Sneaker } from '../types/sneaker';

/**
 * THE SHELF
 * ------------------------------------------------------------------
 * To add or replace a pair:
 *   1. Drop a transparent side-profile image (toe pointing right) into
 *      src/assets/sneakers/.
 *   2. Drop its styled photos — the pair worn with jeans, trousers and
 *      shorts — into src/assets/looks/ (portrait 3:4 works best).
 *   3. Add an entry below. Order here = order on the shelf.
 *
 * Entry 01 uses the real product photo; its product facts are public
 * release info. Entries 02–05 are placeholders (tonal variants of the
 * same photo) until your own pairs are photographed.
 */

const files = import.meta.glob<string>('../assets/{sneakers,looks}/*.{webp,png,jpg,jpeg,avif}', {
  eager: true,
  import: 'default',
});

/** Resolves a path inside src/assets/ (e.g. "sneakers/x.webp") to its bundled URL. */
function img(path: string): string {
  const url = files[`../assets/${path}`];
  if (!url) throw new Error(`Image not found: src/assets/${path}`);
  return url;
}

const placeholder = (n: number, tone: string, file: string): Sneaker => ({
  id: `placeholder-${n}`,
  brand: 'Brand',
  model: `Placeholder ${String(n).padStart(2, '0')}`,
  nickname: tone,
  year: null,
  colourway: `${tone} (placeholder)`,
  image: img(`sneakers/${file}`),
  imageAlt: `Placeholder sneaker in a ${tone.toLowerCase()} tone`,
  category: 'Other',
  description: 'Placeholder entry. Replace with a pair from your collection.',
});

export const sneakers: Sneaker[] = [
  {
    id: 'yeezy-350-v2-static-black',
    brand: 'Adidas',
    model: 'Yeezy Boost 350 V2',
    nickname: 'Static Black',
    year: 2018,
    colourway: 'Black / Black / Black (Non-Reflective)',
    image: img('sneakers/yeezy-350-v2-static-black.webp'),
    category: 'Lifestyle',
    description: 'Write your own story for this pair.',
    // looks: {
    //   jeans: img('looks/yeezy-static-black-jeans.webp'),
    //   trousers: img('looks/yeezy-static-black-trousers.webp'),
    //   shorts: img('looks/yeezy-static-black-shorts.webp'),
    // },
  },
  placeholder(2, 'Bone', 'placeholder-02-bone.webp'),
  placeholder(3, 'Slate', 'placeholder-03-slate.webp'),
  placeholder(4, 'Clay', 'placeholder-04-clay.webp'),
  placeholder(5, 'Olive', 'placeholder-05-olive.webp'),
];
