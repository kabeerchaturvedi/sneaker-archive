# The Sneaker Archive

A personal sneaker gallery built with React, TypeScript, Vite, Framer Motion, SCSS and Lucide.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # type-checks, then builds to dist/
npm run preview  # serves the production build
```

## Deploy to Vercel

Push to GitHub, import the repo in Vercel, and keep the defaults (framework: Vite, output: `dist`). `vercel.json` already sets these.

## Add a pair

1. Export a **transparent, side-profile (lateral) photo** with the toe pointing right. About 1200px wide WebP works best. Keep every pair at the same scale and lighting.
2. Put it in `src/assets/sneakers/`.
3. Add an entry to `src/data/sneakers.ts` with `image: img('your-file.webp')`. The order of the array is the order on the shelf.

```ts
{
  id: 'nike-dunk-low-panda',          // unique, stable
  brand: 'Nike',
  model: 'Dunk Low',
  nickname: 'Panda',
  year: 2021,
  colourway: 'White / Black',
  image: img('nike-dunk-low-panda.webp'),
  category: 'Lifestyle',
  description: 'Your story for this pair.',
}
```

Entries 02–07 are placeholders (tonal variants of the Yeezy photo). Replace or delete them. Social links and the established year live in the same file.

## How the shelf works

Modelled on a clothing-rack portfolio: every pair is on the shelf at once.

- At rest each pair is turned edge-on (`rotateY` ≈ 70–84°), so it shows as a narrow sliver.
- The pair under the cursor (or the selected one) turns to face the viewer while its slot widens, so the neighbours slide apart.
- `shelfGeometry()` in `SneakerCarousel.tsx` sizes the featured pair and the slivers to fit the screen and the collection size. Add pairs and the slivers get thinner.
- Hover only reacts to real pointer movement plus a 90ms dwell, so the shelf reflowing under a still cursor never causes flicker. The detail panel follows after a 180ms pause.
- `Hero` owns `selectedIndex` and `hoveredIndex`; the active pair is `hovered ?? selected`.
- Input: hover, click/tap, ← / → keys (wrap around), prev/next buttons, mouse drag and touch swipe.
- `prefers-reduced-motion` turns off the float and marquee and shortens transitions.

`INLINE_ASSETS=1 npm run build` inlines the images into the bundle (used for the single-file preview).

## Structure

```
src/
  components/  Navbar, Hero, SneakerCarousel, SneakerCard, SneakerInfo, Footer
  data/        sneakers.ts
  hooks/       useElementWidth.ts, useDebouncedValue.ts
  assets/      sneakers/ (pair images)
  types/       sneaker.ts
  styles/      global.scss
  App.tsx
  main.tsx
```
