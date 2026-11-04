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

1. Export a **transparent, side-profile (lateral) photo** with the toe pointing right. About 1200px wide WebP works best.
2. Put it in `public/sneakers/`.
3. Add an entry to `src/data/sneakers.ts`. The order of the array is the order in the carousel.

```ts
{
  id: 'nike-dunk-low-panda',          // unique, stable
  brand: 'Nike',
  model: 'Dunk Low',
  nickname: 'Panda',
  year: 2021,
  colourway: 'White / Black',
  image: 'sneakers/nike-dunk-low-panda.webp',
  category: 'Lifestyle',
  description: 'Your story for this pair.',
}
```

Entries 02 and 03 are placeholders (tonal variants of the Yeezy photo). Replace or delete them. Social links and the established year live in the same file.

## How the carousel works

- `Hero` owns the selected index and passes it to `SneakerCarousel` and `SneakerInfo`.
- Each `SneakerCard` gets its signed circular distance from the selection (`0` = featured, `±1` = neighbours) and animates to a pose for that distance. This keeps wrap-around seamless at any collection size.
- Cards scale from their base, so every pair sits on the same shelf line.
- The featured pair floats and tilts slightly with the pointer (fine pointers only). Neighbours are scaled down, faded and turned in perspective.
- Input: prev/next buttons, ← / → keys, mouse drag, touch swipe, and clicking a neighbour.
- `prefers-reduced-motion` turns off the float, tilt and marquee and shortens transitions.

## Structure

```
src/
  components/  Navbar, Hero, SneakerCarousel, SneakerCard, SneakerInfo, Footer
  data/        sneakers.ts
  hooks/       useMediaQuery.ts
  types/       sneaker.ts
  styles/      global.scss
  App.tsx
  main.tsx
```
