/* Portfolio data model. See ./README.md for how to add a real project. */

export type Lang = 'en' | 'ar';
/** Text in both languages. Both are required for a published project. */
export type Localized<T = string> = { en: T; ar: T };

export type Sector = 'hospitality' | 'education' | 'healthcare' | 'workplace';

export interface Media {
  /** Path under /public, e.g. "/portfolio/cafe-name/after-01.jpg" */
  src: string;
  /** Describe what is in the picture, in both languages. Required. */
  alt: Localized;
  /** Intrinsic size in pixels: prevents layout shift while loading. */
  width: number;
  height: number;
  caption?: Localized;
}

export interface Project {
  /** URL segment: /en/work/<slug> and /ar/work/<slug>. Lowercase, hyphens. */
  slug: string;
  /** Only "published" projects appear on the public site. */
  status: 'draft' | 'published';
  /** Marks the structural placeholders. Never set this on a real project. */
  placeholder?: boolean;
  sector: Sector;

  title: Localized;
  /** One or two sentences, used on cards and as the page description. */
  summary: Localized;
  business?: Localized;
  location?: Localized;
  year?: number;

  /** Paragraphs. */
  story?: Localized<string[]>;
  vision?: Localized<string[]>;
  meaning?: Localized<string[]>;

  /** Main image used on the portfolio grid and at the top of the project. */
  cover?: Media;
  /** The approved design preview / concept. */
  preview?: Media[];
  before?: Media[];
  process?: Media[];
  after?: Media[];
  /** Optional before/after slider: two photos taken from the same position. */
  compare?: { before: Media; after: Media };
  /** Optional reveal video. Keep it short and encode MP4 (H.264) at least. */
  video?: { mp4: string; webm?: string; poster?: string; width: number; height: number; title: Localized };
  /** Optional, and only with the client's written permission to publish it. */
  testimonial?: { quote: Localized; name?: Localized; role?: Localized };
}
