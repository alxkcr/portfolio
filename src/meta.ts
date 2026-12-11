/**
 * Where the head metadata of a page points: its icon files and its preview
 * image. Imported by the page layout and by
 * the build step that draws the images, so both agree on every path.
 */

/** Icon files by the path they are served at. */
export const ICON_PATHS = {
  svg: "/favicon.svg",
  ico: "/favicon.ico",
  touch: "/apple-touch-icon.png",
} as const;

/** The size of preview images: the 1.91:1 that Open Graph and X expect. A platform's spec, not a design value. */
export const PREVIEW_SIZE = { width: 1200, height: 630 } as const;

/** Preview images live under this path, mirroring the page paths. */
const PREVIEW_DIR = "/previews";

/** The path of the preview image for the page at `pathname`: `/` → `/previews/index.png`, `/work/dogear/` → `/previews/work/dogear.png`. */
export function previewImagePath(pathname: string): string {
  const name = pathname.replace(/^\/+|\/+$/g, "") || "index";
  return `${PREVIEW_DIR}/${name}.png`;
}
