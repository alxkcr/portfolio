import { readdirSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const DIST = fileURLToPath(new URL("../../dist", import.meta.url));

/** An address that no page exists at; the server answers it with 404.html. */
export const UNKNOWN_PATH = "/this-page-does-not-exist";

function htmlFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return htmlFiles(path);
    return entry.name.endsWith(".html") ? [path] : [];
  });
}

/**
 * Every page in the build, as the path a visitor requests. Read from dist/
 * so a new page is covered by every site-wide test without editing a list.
 */
export function builtPages(): string[] {
  return htmlFiles(DIST)
    .map((file) => relative(DIST, file).split(sep).join("/"))
    .map((file) => {
      if (file === "404.html") return UNKNOWN_PATH;
      if (file === "index.html") return "/";
      if (file.endsWith("/index.html")) return `/${file.slice(0, -"index.html".length)}`;
      return `/${file.slice(0, -".html".length)}`;
    })
    .sort();
}
