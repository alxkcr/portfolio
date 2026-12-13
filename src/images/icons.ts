/**
 * The site's icon files, drawn from the seedling in the token colours:
 * an SVG favicon, a favicon.ico for clients that ask for it without reading
 * the page (feed readers, for one), and the 180 px touch icon.
 */
import { Resvg } from "@resvg/resvg-js";
import { seedlingSvg } from "../icon/seedling.ts";
import { ICON_PATHS } from "../meta.ts";
import { readTokens, resolveColor, resolveNumber } from "../styles/token-values.ts";

/** The touch icon's size: iOS asks for 180 × 180. */
const TOUCH_SIZE = 180;
/** Sizes packed into favicon.ico. */
const ICO_SIZES = [16, 32] as const;

function png(svg: string, size: number): Buffer {
  return new Resvg(svg, { fitTo: { mode: "width", value: size } }).render().asPng();
}

/** An ICO file holding PNG images, which every browser since IE 11 reads. */
function ico(images: { size: number; data: Buffer }[]): Buffer {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // type: icon
  header.writeUInt16LE(images.length, 4);
  let offset = 6 + 16 * images.length;
  const entries = images.map(({ size, data }) => {
    const entry = Buffer.alloc(16);
    entry.writeUInt8(size % 256, 0); // width; 0 means 256
    entry.writeUInt8(size % 256, 1); // height
    entry.writeUInt8(0, 2); // no palette
    entry.writeUInt8(0, 3); // reserved
    entry.writeUInt16LE(1, 4); // colour planes
    entry.writeUInt16LE(32, 6); // bits per pixel
    entry.writeUInt32LE(data.length, 8);
    entry.writeUInt32LE(offset, 12);
    offset += data.length;
    return entry;
  });
  return Buffer.concat([header, ...entries, ...images.map((i) => i.data)]);
}

/** Every icon file, keyed by the path it is served at. */
export function iconFiles(tokens: Map<string, string> = readTokens()): Map<string, { body: Buffer; type: string }> {
  const color = resolveColor(tokens, "--color-icon");
  const tileColor = resolveColor(tokens, "--color-icon-tile");
  const stroke = resolveNumber(tokens, "--stroke-icon");

  const favicon = seedlingSvg({ color, stroke, tile: { shape: "rounded", color: tileColor } });
  const touch = seedlingSvg({ color, stroke, tile: { shape: "full-bleed", color: tileColor } });

  return new Map([
    [ICON_PATHS.svg, { body: Buffer.from(favicon), type: "image/svg+xml" }],
    [ICON_PATHS.ico, { body: ico(ICO_SIZES.map((size) => ({ size, data: png(favicon, size) }))), type: "image/x-icon" }],
    [ICON_PATHS.touch, { body: png(touch, TOUCH_SIZE), type: "image/png" }],
  ]);
}
