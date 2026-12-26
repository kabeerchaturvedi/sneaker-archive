# The Sneaker Archive

**Live site: [kabeerchaturvedi.com/sneaker-archive](https://kabeerchaturvedi.com/sneaker-archive/)**

A personal sneaker gallery. Five pairs stand on an oak shelf; hover a pair to see its name, click it to enlarge it and see how it styles with jeans, trousers or shorts.

Built with React, TypeScript, Vite, Framer Motion, SCSS modules and Lucide icons.

## Run it locally

Requires Node 20 or newer.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # type-checks, then builds to dist/
npm run preview  # serves the production build
npm run lint
```

## Put it on GitHub

```bash
# create an empty repo on github.com first (no README or .gitignore), then:
git remote add origin https://github.com/<your-username>/the-sneaker-archive.git
git branch -M main
git push -u origin main
```

## Deploy

**GitHub Pages (used for the live site):** `.github/workflows/deploy.yml` builds and publishes the site on every push to `master`. It needs Settings → Pages → Source set to **GitHub Actions** once. `vite.config.ts` uses a relative `base`, so the site works from a sub-path or its own domain.

**Vercel:** import the GitHub repo at vercel.com/new and keep the defaults. `vercel.json` already sets the framework (Vite), build command and output folder (`dist`).

**Netlify:** build command `npm run build`, publish directory `dist`.

## Add or replace a pair

1. Put a transparent side-profile photo (toe pointing right, about 1200px wide, WebP or PNG) in `src/assets/sneakers/`.
2. Put its styled photos (worn with jeans, trousers and shorts; portrait 3:4) in `src/assets/looks/`.
3. Edit `src/data/sneakers.ts`. The order of the array is the order on the shelf.

```ts
{
  id: 'nike-dunk-low-panda',            // unique and stable
  brand: 'Nike',
  model: 'Dunk Low',
  nickname: 'Panda',
  year: 2021,
  colourway: 'White / Black',
  image: img('sneakers/nike-dunk-low-panda.webp'),
  category: 'Lifestyle',
  description: 'Your story for this pair.',
  looks: {
    jeans: img('looks/dunk-panda-jeans.webp'),
    trousers: img('looks/dunk-panda-trousers.webp'),
    shorts: img('looks/dunk-panda-shorts.webp'),
  },
}
```

Any look without a photo shows a "Styled photo coming soon" frame. Pairs 02–05 are placeholders (recoloured copies of the Yeezy photo); replace or delete them.

## How it works

| Piece | File |
| --- | --- |
| Shelf layout, wall light, "View" cursor chip, scroll entrances | `components/ShoeShelf` |
| A pair on the shelf: hover lift and tilt, name card | `components/SneakerCard` |
| Enlarged view: background reveal, float, spotlight, slides between pairs, looks | `components/SneakerDetail` |
| Open / move / close choreography | `components/Hero/Hero.tsx` |
| Letter-by-letter and word-by-word reveals | `components/SplitText` |
| Odometer counters | `components/RollingNumber` |
| Magnetic links and buttons | `components/Magnetic` |
| Parallax dot grid | `components/BackgroundGrid` |
| Pointer tilt and spotlight values | `hooks/usePointerTilt.ts` |

**The shelf-to-detail flight.** A pair's shelf image and its enlarged image share a Framer Motion `layoutId`, so the shoe flies between them. That link is switched off while you move between pairs, so they slide sideways instead of flying up from the shelf. Before closing, `Hero` switches the link back on for the pair on view, waits a frame, then closes, so whichever pair you ended on flies back to its own spot.

**Performance.** Pointer-driven effects run on motion values, so moving the mouse never re-renders React. Nothing animates continuously on the page: the float runs only while the enlarged view is open.

**Accessibility.** Every pair is a button with a descriptive label. The enlarged view is a modal dialog: focus moves into it and is trapped there, Esc closes it, ← / → move between pairs, and focus returns to the pair on close. Split text keeps a plain copy for screen readers. With reduced motion turned on, the float, tilt, parallax and wipes are off and transitions become short fades.

**Touch.** No hover effects; names are lettered onto the shelf, shelves hold two or three pairs, and you swipe to move between pairs in the enlarged view.

## Structure

```
src/
  assets/       sneakers/ (pair photos), looks/ (styled photos), textures/ (oak)
  components/   BackgroundGrid, Hero, Magnetic, Navbar, RollingNumber,
                ShoeShelf, SneakerCard, SneakerDetail, SplitText
  data/         sneakers.ts
  hooks/        useMediaQuery.ts, usePointerTilt.ts
  styles/       global.scss
  types/        sneaker.ts
  App.tsx
  main.tsx
```

`INLINE_ASSETS=1 npm run build` inlines all images into the bundle (handy for single-file previews; not needed for deployment).
