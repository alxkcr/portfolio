/**
 * The site's icon: one leaf whose veins are circuit traces ending in solder
 * points, drawn as a single monoline on a 24-unit grid. The favicon, the
 * touch icon and the preview images all draw it from here.
 *
 * Checked by eye at 16 px and 180 px: at 16 px the outline and the midrib
 * carry the leaf, the two traces read as texture; at 180 px each trace and
 * its solder point are distinct. Re-check both sizes after changing a point.
 */

/** The outline, base at bottom left, tip at top right. */
const OUTLINE = "M3 21C3 9 10 2 22 2C22 14 15 21 3 21Z";
/** The midrib: a straight trace from the base towards the tip. */
const MIDRIB = "M3 21L16.5 7.5";
/** Two veins, one each side of the midrib and staggered, each a straight trace to a solder point. */
const TRACES = ["M8.5 15.5V11.5", "M13 11H17.5"];
const SOLDER_POINTS = [
  { cx: 8.5, cy: 11.5 },
  { cx: 17.5, cy: 11 },
];
const SOLDER_RADIUS = 1.5;

/** Corner radius of the favicon's tile, in grid units. */
const TILE_RADIUS = 5;
/** Scale of the leaf on a full-bleed tile, which platforms crop to their own rounded shape. */
const FULL_BLEED_SCALE = 0.75;

export interface LeafOptions {
  /** Colour of the leaf, a hex value from the tokens. */
  colour: string;
  /** Stroke width in grid units (the icon grid is 24 units). */
  stroke: number;
  /**
   * The tile behind the leaf: `rounded` for the favicon, `full-bleed` for the
   * touch icon (the platform rounds the corners, so the leaf is inset), or
   * none for a leaf drawn straight onto another surface.
   */
  tile?: { shape: "rounded" | "full-bleed"; colour: string };
  /** Rendered size in px; omit to let the SVG scale to its container. */
  size?: number;
}

/** The leaf as a standalone SVG document. */
export function leafSvg({ colour, stroke, tile, size }: LeafOptions): string {
  const dimensions = size === undefined ? "" : ` width="${size}" height="${size}"`;
  const background =
    tile?.shape === "rounded"
      ? `<rect width="24" height="24" rx="${TILE_RADIUS}" fill="${tile.colour}"/>`
      : tile?.shape === "full-bleed"
        ? `<rect width="24" height="24" fill="${tile.colour}"/>`
        : "";
  const inset = (24 * (1 - FULL_BLEED_SCALE)) / 2;
  const transform = tile?.shape === "full-bleed" ? ` transform="translate(${inset} ${inset}) scale(${FULL_BLEED_SCALE})"` : "";
  const lines = [OUTLINE, MIDRIB, ...TRACES].map((d) => `<path d="${d}"/>`).join("");
  const points = SOLDER_POINTS.map(({ cx, cy }) => `<circle cx="${cx}" cy="${cy}" r="${SOLDER_RADIUS}"/>`).join("");
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"${dimensions}>` +
    background +
    `<g${transform}>` +
    `<g fill="none" stroke="${colour}" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round">${lines}</g>` +
    `<g fill="${colour}">${points}</g>` +
    `</g></svg>`
  );
}
