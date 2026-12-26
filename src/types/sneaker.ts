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
  /** Manufacturer style code, e.g. "555088-134". Shown in the enlarged view when set. */
  styleCode?: string;
  /** Release date as you'd say it, e.g. "March 2021". Falls back to `year` when not set. */
  released?: string;
  /** Bundled image URL (see `img()` in data/sneakers.ts). Transparent side profile, toe pointing right. */
  image: string;
  /** Optional custom alt text. Falls back to "brand model — colourway". */
  imageAlt?: string;
  category: SneakerCategory;
  description: string;
  /** A single styled, worn-in POV photo of this pair. Shown in the enlarged view; a frame is shown when absent. */
  pov?: string;
  /** Styled photos of this pair. Any look without a photo shows a placeholder frame. */
  looks?: Partial<Record<LookKey, string>>;
}
