/**
 * The site's icon: one leaf whose veins are circuit traces ending in solder
 * points, drawn as a single monoline on a 24-unit grid. The favicon, the
 * touch icon and the preview images all draw it from here.
 *
 * Checked by eye at 16 px and 180 px: at 16 px the outline and the midrib
 * carry the leaf, the traces read as texture; at 180 px each trace and
 * its solder point are distinct. Re-check both sizes after changing a point.
 */

/** The outline, base at bottom left, tip at top right. */
const OUTLINE = "M3 21C3 9 10 2 22 2C22 14 15 21 3 21Z";
/** The midrib: a straight trace from the base towards the tip, ending in a solder point. */
const MIDRIB = "M3 21L15.5 8.5";
/** Two veins, one each side of the midrib and staggered, each a straight trace to a solder point. */
const TRACES = ["M8.5 15.5V11.5", "M12.5 11.5H17"];
const SOLDER_POINTS = [
  { cx: 15.5, cy: 8.5 },
  { cx: 8.5, cy: 11.5 },
  { cx: 17, cy: 11.5 },
];
const SOLDER_RADIUS = 1.5;

/**
 * The tile shapes. Like the path coordinates above, these are the icon's own
 * geometry in grid units, not page design values.
 * - rounded: the favicon; the leaf fills the tile.
 * - full-bleed: the touch icon; platforms crop it to their own rounded
 *   shape, so the leaf is inset to three quarters.
 */
const FULL_BLEED_SCALE = 0.75;
const FULL_BLEED_INSET = (24 * (1 - FULL_BLEED_SCALE)) / 2;
const TILES = {
  rounded: { radius: 5, transform: "" },
  "full-bleed": { radius: 0, transform: ` transform="translate(${FULL_BLEED_INSET} ${FULL_BLEED_INSET}) scale(${FULL_BLEED_SCALE})"` },
} as const;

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
  tile?: { shape: keyof typeof TILES; colour: string };
  /** Rendered size in px; omit to let the SVG scale to its container. */
  size?: number;
}

/** The leaf as a standalone SVG document. */
export function leafSvg({ colour, stroke, tile, size }: LeafOptions): string {
  const dimensions = size === undefined ? "" : ` width="${size}" height="${size}"`;
  const shape = tile ? TILES[tile.shape] : undefined;
  const background = tile && shape ? `<rect width="24" height="24" rx="${shape.radius}" fill="${tile.colour}"/>` : "";
  const transform = shape?.transform ?? "";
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
