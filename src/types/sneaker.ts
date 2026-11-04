export type SneakerCategory =
  | 'Lifestyle'
  | 'Running'
  | 'Basketball'
  | 'Skate'
  | 'Collaboration'
  | 'Other';

export interface Sneaker {
  /** Stable, unique id — used as the React key and for selection. */
  id: string;
  brand: string;
  model: string;
  nickname: string;
  /** Release year. `null` while the entry is still a placeholder. */
  year: number | null;
  colourway: string;
  /** Bundled image URL (see `img()` in data/sneakers.ts). Transparent, side-profile (lateral) shots, toe pointing right. */
  image: string;
  /** Optional custom alt text. Falls back to "brand model — colourway". */
  imageAlt?: string;
  category: SneakerCategory;
  description: string;
}

export interface SocialLink {
  label: string;
  href: string;
}
