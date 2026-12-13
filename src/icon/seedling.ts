/**
 * The site's icon: a seedling drawn like a circuit. The stem is a trace that
 * rises from a solder point and carries two leaves, a single monoline on a
 * 24-unit grid. The favicon, the touch icon and the preview images all draw
 * it from here.
 *
 * Checked by eye at 16 px and 180 px: at 16 px the two leaves and the stem
 * read as a seedling and the solder point as its root; at 180 px each leaf
 * outline is distinct. Re-check both sizes after changing a point.
 */

/** The stem: a straight trace from the solder point up to the higher leaf. */
const STEM = "M12 20.5V10.5";
/** Two leaves, staggered: the larger one up and to the right, the smaller lower on the left. */
const LEAVES = ["M12 10.5C12 6 15.5 2.5 21 2.5C21 8 17.5 10.5 12 10.5Z", "M12 14.5C12 11 9 8.5 4 8.5C4 12.5 7 14.5 12 14.5Z"];
/** The solder point the stem grows from. */
const SOLDER_POINTS = [{ cx: 12, cy: 20.5 }];
const SOLDER_RADIUS = 1.75;

/**
 * The tile shapes. Like the path coordinates above, these are the icon's own
 * geometry in grid units, not page design values.
 * - rounded: the favicon; the seedling fills the tile.
 * - full-bleed: the touch icon; platforms crop it to their own rounded
 *   shape, so the seedling is inset to three quarters.
 */
const FULL_BLEED_SCALE = 0.75;
const FULL_BLEED_INSET = (24 * (1 - FULL_BLEED_SCALE)) / 2;
const TILES = {
  rounded: { radius: 5, transform: "" },
  "full-bleed": { radius: 0, transform: ` transform="translate(${FULL_BLEED_INSET} ${FULL_BLEED_INSET}) scale(${FULL_BLEED_SCALE})"` },
} as const;

export interface SeedlingOptions {
  /** Colour of the seedling, a hex value from the tokens. */
  color: string;
  /** Stroke width in grid units (the icon grid is 24 units). */
  stroke: number;
  /**
   * The tile behind the seedling: `rounded` for the favicon, `full-bleed` for the
   * touch icon (the platform rounds the corners, so the seedling is inset), or
   * none for a seedling drawn straight onto another surface.
   */
  tile?: { shape: keyof typeof TILES; color: string };
  /** Rendered size in px; omit to let the SVG scale to its container. */
  size?: number;
}

/** The seedling as a standalone SVG document. */
export function seedlingSvg({ color, stroke, tile, size }: SeedlingOptions): string {
  const dimensions = size === undefined ? "" : ` width="${size}" height="${size}"`;
  const shape = tile ? TILES[tile.shape] : undefined;
  const background = tile && shape ? `<rect width="24" height="24" rx="${shape.radius}" fill="${tile.color}"/>` : "";
  const transform = shape?.transform ?? "";
  const lines = [STEM, ...LEAVES].map((d) => `<path d="${d}"/>`).join("");
  const points = SOLDER_POINTS.map(({ cx, cy }) => `<circle cx="${cx}" cy="${cy}" r="${SOLDER_RADIUS}"/>`).join("");
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"${dimensions}>` +
    background +
    `<g${transform}>` +
    `<g fill="none" stroke="${color}" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round">${lines}</g>` +
    `<g fill="${color}">${points}</g>` +
    `</g></svg>`
  );
}
