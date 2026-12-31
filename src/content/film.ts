import type { Lang } from "../lib/i18n.ts";

/**
 * The short film on /how-it-works. One file per language; a language without a film simply
 * has no film section. `marks` holds the second each of the six stages starts at.
 */
export type Film = { src: string; poster: string; seconds: number; marks: number[] };

export const FILMS: Partial<Record<Lang, Film>> = {
  id: { src: "/video/alur-kerja-id.mp4", poster: "/video/alur-kerja-id.jpg", seconds: 57, marks: [9.8, 17, 27.7, 32.9, 35.9, 41.8] },
};
