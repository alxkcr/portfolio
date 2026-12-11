/**
 * Writes the site's images into the build: the icon files, and one preview
 * image for every built page.
 *
 * The page layout names each page's preview image in its `og:image` tag; once
 * the pages are built, this reads that tag with the page's `og:title`,
 * description and language from every HTML file in the output and draws the
 * image at that path. Every page that is built gets its image, and nothing
 * else does: drafts left out of a production build get none.
 *
 * Under `astro dev` the icons are served from memory; preview images exist
 * only in a build.
 */
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import type { AstroIntegration } from "astro";
import { iconFiles } from "./icons.ts";
import { createPreviewRenderer, type PreviewContent } from "./preview.ts";
import { requestPath } from "../dev-server.ts";
import { SITE_URL } from "../site.ts";

function htmlFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return htmlFiles(path);
    return entry.name.endsWith(".html") ? [path] : [];
  });
}

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };

function decodeEntities(text: string): string {
  return text.replace(/&(#x[0-9a-f]+|#\d+|\w+);/gi, (whole, name: string) => {
    if (name[0] === "#") {
      const code = name[1]?.toLowerCase() === "x" ? parseInt(name.slice(2), 16) : parseInt(name.slice(1), 10);
      return String.fromCodePoint(code);
    }
    return ENTITIES[name.toLowerCase()] ?? whole;
  });
}

/** The `content` of each `<meta>` in the page's head, keyed by its `name` or `property`. */
function metaTags(html: string): Map<string, string> {
  const end = html.indexOf("</head>");
  if (end === -1) throw new Error("page has no </head>");
  const head = html.slice(0, end);
  const tags = new Map<string, string>();
  for (const [tag] of head.matchAll(/<meta\s[^>]*>/gi)) {
    const attributes = new Map([...tag.matchAll(/([\w:-]+)="([^"]*)"/g)].map(([, name, value]) => [name!, decodeEntities(value!)]));
    const key = attributes.get("property") ?? attributes.get("name");
    const content = attributes.get("content");
    if (key && content !== undefined) tags.set(key, content);
  }
  return tags;
}

/** What a built page asks its preview image to show, and where the image goes. */
function previewRequest(html: string, file: string): { pathname: string; content: PreviewContent } {
  const meta = metaTags(html);
  const image = meta.get("og:image");
  const title = meta.get("og:title");
  const description = meta.get("description");
  if (!image || !title || !description) throw new Error(`${file} lacks og:image, og:title or a description`);
  const url = new URL(image);
  if (url.origin !== SITE_URL) throw new Error(`${file}: og:image ${image} is not on ${SITE_URL}`);
  const lang = html.match(/<html[^>]*\slang="([^"]+)"/)?.[1] ?? "en";
  return { pathname: url.pathname, content: { title, description, lang } };
}

export function siteImages(): AstroIntegration {
  return {
    name: "site-images",
    hooks: {
      "astro:server:setup": ({ server }) => {
        const icons = iconFiles();
        server.middlewares.use((request, response, next) => {
          const icon = icons.get(requestPath(request.url));
          if (!icon) return next();
          response.setHeader("Content-Type", icon.type);
          response.end(icon.body);
        });
      },

      "astro:build:done": async ({ dir, logger }) => {
        const out = fileURLToPath(dir);
        const write = (pathname: string, body: Buffer) => {
          const target = join(out, ...pathname.split("/"));
          mkdirSync(dirname(target), { recursive: true });
          writeFileSync(target, body);
        };

        for (const [pathname, { body }] of iconFiles()) write(pathname, body);

        const render = createPreviewRenderer();
        const written = new Set<string>();
        for (const file of htmlFiles(out)) {
          const { pathname, content } = previewRequest(readFileSync(file, "utf8"), file);
          if (written.has(pathname)) throw new Error(`Two pages share the preview image ${pathname}`);
          written.add(pathname);
          write(pathname, await render(content));
        }
        logger.info(`Drew the icons and ${written.size} preview images`);
      },
    },
  };
}
