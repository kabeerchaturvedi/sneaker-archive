export type SneakerCategory =
  | 'Lifestyle'
  | 'Running'
  | 'Basketball'
  | 'Skate'
  | 'Collaboration'
  | 'Other';

/** The outfits a pair can be shown styled with, in display order. */
export const LOOKS = ['jeans', 'trousers', 'shorts'] as const;
export type LookKey = (typeof LOOKS)[number];

export interface Sneaker {
  /** Stable, unique id — used as the React key and for the shelf-to-detail transition. */
  id: string;
  brand: string;
  model: string;
  nickname: string;
  /** Release year. `null` while the entry is still a placeholder. */
  year: number | null;
  colourway: string;
  /** Bundled image URL (see `img()` in data/sneakers.ts). Transparent side profile, toe pointing right. */
  image: string;
  /** Optional custom alt text. Falls back to "brand model — colourway". */
  imageAlt?: string;
  category: SneakerCategory;
  description: string;
  /** Styled photos of this pair. Any look without a photo shows a placeholder frame. */
  looks?: Partial<Record<LookKey, string>>;
}
