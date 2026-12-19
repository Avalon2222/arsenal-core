/**
 * The ADFA STONES mark: a keystone (the top stone that locks an arch) with a Didone "A" cut in.
 * All shapes sit in a 64 × 64 box, the same grid as the favicon tile.
 */
export const KEYSTONE_PATH = "M14.41 13.82A86 86 0 0 1 49.59 13.82L41.61 51.99A47 47 0 0 0 22.39 51.99Z";

export const KEYSTONE_A_PATH =
  "M32.73 23.61 38.8 39.29Q39.17 40.19 39.61 40.53Q40.05 40.86 40.42 40.89V41.39Q39.77 41.34 38.86 41.33Q37.95 41.31 37 41.31Q35.9 41.31 34.95 41.33Q34 41.34 33.4 41.39V40.89Q34.67 40.84 35.02 40.45Q35.38 40.06 34.88 38.79L30.47 26.91L30.92 26.36L26.92 36.74Q26.45 37.99 26.35 38.79Q26.25 39.59 26.48 40.04Q26.7 40.49 27.23 40.68Q27.75 40.86 28.52 40.89V41.39Q27.72 41.34 26.97 41.33Q26.22 41.31 25.47 41.31Q24.92 41.31 24.44 41.33Q23.95 41.34 23.57 41.39V40.89Q24.12 40.76 24.66 40.24Q25.2 39.71 25.7 38.41L31.42 23.61Q31.72 23.64 32.07 23.64Q32.42 23.64 32.73 23.61ZM34.9 34.19V34.69H27.45L27.7 34.19Z";

/** Gold used across the brand, top to bottom of the gradient. */
export const GOLD_STOPS = ["#f8dc96", "#f2c66d", "#d6a64c"] as const;

const NAVY = "#070a12";

/**
 * A standalone SVG of the mark, for places that need a data URI (favicon, share image).
 * `frame` adds the navy tile with the thin gold border; `fullBleed` drops the rounded corners.
 */
export function keystoneSvg({ frame = false, fullBleed = false }: { frame?: boolean; fullBleed?: boolean } = {}) {
  const [top, mid, bottom] = GOLD_STOPS;
  const tile = frame
    ? fullBleed
      ? `<rect width="64" height="64" fill="${NAVY}"/>`
      : `<rect width="64" height="64" rx="14" fill="${NAVY}"/><rect x="3" y="3" width="58" height="58" rx="11.5" fill="none" stroke="${mid}" stroke-opacity=".45" stroke-width="2"/>`
    : "";
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">` +
    `<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset=".5" stop-color="${mid}"/><stop offset="1" stop-color="${bottom}"/></linearGradient></defs>` +
    `${tile}<path fill="url(#g)" d="${KEYSTONE_PATH}"/><path fill="${NAVY}" d="${KEYSTONE_A_PATH}"/></svg>`
  );
}

export function keystoneDataUri(options?: Parameters<typeof keystoneSvg>[0]) {
  return `data:image/svg+xml;base64,${Buffer.from(keystoneSvg(options)).toString("base64")}`;
}
