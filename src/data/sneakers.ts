import type { Sneaker } from '../types/sneaker';

/**
 * THE SHELF
 * ------------------------------------------------------------------
 * Each pair sits in its own display box on the wall. To add or
 * replace a pair:
 *   1. Drop a transparent side-profile cutout (toe pointing right)
 *      into src/assets/sneakers/.
 *   2. Optionally drop a worn POV photo into src/assets/looks/ — it
 *      shows on the right when the pair is opened.
 *   3. Add an entry below. Order here = order on the wall.
 *
 * Product facts (style codes, release dates) are public release info.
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

/** Looks up an optional POV photo; returns undefined when the file isn't present. */
function pov(slug: string): string | undefined {
  return files[`../assets/looks/${slug}.webp`];
}

export const sneakers: Sneaker[] = [
  {
    id: 'yeezy-350-onyx',
    brand: 'adidas',
    model: 'Yeezy Boost 350 V2',
    nickname: 'Onyx',
    year: 2022,
    colourway: 'Onyx / Onyx / Onyx',
    styleCode: 'HQ4540',
    released: 'June 2022',
    image: img('sneakers/yeezy-350-onyx.webp'),
    category: 'Lifestyle',
    description: 'Write your own story for this pair.',
    pov: pov('yeezy-350-onyx'),
  },
  {
    id: 'jordan-1-university-blue',
    brand: 'Nike',
    model: 'Air Jordan 1 High',
    nickname: 'University Blue',
    year: 2021,
    colourway: 'White / University Blue / Black',
    styleCode: '555088-134',
    released: 'March 2021',
    image: img('sneakers/jordan-1-university-blue.webp'),
    category: 'Basketball',
    description: 'Write your own story for this pair.',
    pov: pov('jordan-1-university-blue'),
  },
  {
    id: 'air-max-720-black',
    brand: 'Nike',
    model: 'Air Max 720',
    nickname: 'Black Mesh',
    year: 2019,
    colourway: 'Black / Black / Anthracite',
    styleCode: 'AO2924-007',
    released: 'April 2019',
    image: img('sneakers/air-max-720-black.webp'),
    category: 'Lifestyle',
    description: 'Write your own story for this pair.',
    pov: pov('air-max-720-black'),
  },
  {
    id: 'nimbus-27-black',
    brand: 'ASICS',
    model: 'Gel-Nimbus 27',
    nickname: 'Black Graphite Grey',
    year: 2025,
    colourway: 'Black / Graphite Grey',
    styleCode: '1011B958-001',
    released: '2025',
    image: img('sneakers/nimbus-27-black.webp'),
    category: 'Running',
    description: 'Write your own story for this pair.',
    pov: pov('nimbus-27-black'),
  },
  {
    id: 'puma-magmax-nitro2',
    brand: 'PUMA',
    model: 'MagMax Nitro 2',
    nickname: 'Vibrant Silver / Lux Lime',
    year: 2025,
    colourway: 'Vibrant Silver / Lux Lime',
    styleCode: '312125-04',
    released: '2025',
    image: img('sneakers/puma-magmax-nitro2.webp'),
    category: 'Running',
    description: 'Write your own story for this pair.',
    pov: pov('puma-magmax-nitro2'),
  },
  {
    id: 'af1-black',
    brand: 'Nike',
    model: "Air Force 1 Low '07",
    nickname: 'Triple Black',
    year: 2021,
    colourway: 'Black / Black',
    styleCode: 'CW2288-001',
    released: '2021',
    image: img('sneakers/af1-black.webp'),
    category: 'Lifestyle',
    description: 'Write your own story for this pair.',
    pov: pov('af1-black'),
  },
  {
    id: 'ozweego-black',
    brand: 'adidas',
    model: 'Ozweego',
    nickname: 'Core Black',
    year: 2019,
    colourway: 'Core Black / Carbon',
    styleCode: 'EE6999',
    released: 'August 2019',
    image: img('sneakers/ozweego-black.webp'),
    category: 'Lifestyle',
    description: 'Write your own story for this pair.',
    pov: pov('ozweego-black'),
  },
  {
    id: 'vans-oldskool-black',
    brand: 'Vans',
    model: 'Old Skool',
    nickname: 'Black / White',
    year: 2017,
    colourway: 'Black / True White',
    styleCode: 'VN000D3HY28',
    released: '2017',
    image: img('sneakers/vans-oldskool-black.webp'),
    category: 'Skate',
    description: 'Write your own story for this pair.',
    pov: pov('vans-oldskool-black'),
  },
  {
    id: 'converse-chuck70-black',
    brand: 'Converse',
    model: 'Chuck 70 Hi',
    nickname: 'Black',
    year: 2018,
    colourway: 'Black / Egret',
    styleCode: '162050C',
    released: '2018',
    image: img('sneakers/converse-chuck70-black.webp'),
    category: 'Lifestyle',
    description: 'Write your own story for this pair.',
    pov: pov('converse-chuck70-black'),
  },
  {
    id: 'yeezy-380-onyx',
    brand: 'adidas',
    model: 'Yeezy Boost 380',
    nickname: 'Onyx',
    year: 2020,
    colourway: 'Onyx / Onyx / Onyx',
    styleCode: 'FZ1270',
    released: 'December 2020',
    image: img('sneakers/yeezy-380-onyx.webp'),
    category: 'Lifestyle',
    description: 'Write your own story for this pair.',
    pov: pov('yeezy-380-onyx'),
  },
];
