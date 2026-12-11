/**
 * Prints the English and German CV pages of the built site to PDF.
 *
 * Runs after `astro build` (see the `build` script): serves dist/ on a free
 * local port, opens each CV page in Chromium and writes the PDF next to it in
 * dist/, at the path the CV page links to. Page size and margins come from
 * the print stylesheet.
 */
import { chromium } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { CV, CV_PDFS, type Locale } from "../src/cv.ts";

const DIST = fileURLToPath(new URL("../dist", import.meta.url));

const TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css",
  ".js": "text/javascript",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".woff2": "font/woff2",
};

/** The file in dist/ that answers a request path, the way a static host resolves it. */
function fileFor(pathname: string): string {
  const path = normalize(decodeURIComponent(pathname));
  return extname(path) ? join(DIST, path) : join(DIST, path, "index.html");
}

// A minimal static server rather than `astro preview`: it binds a free port, so
// the build never collides with a preview or test server already running.
const server = createServer(async (request, response) => {
  const file = fileFor(new URL(request.url ?? "/", "http://localhost").pathname);
  try {
    const body = await readFile(file);
    response.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream" });
    response.end(body);
  } catch {
    response.writeHead(404).end();
  }
});

await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
const origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
const browser = await chromium.launch();

try {
  for (const lang of Object.keys(CV) as Locale[]) {
    const page = await browser.newPage();
    const response = await page.goto(origin + CV[lang].path);
    if (!response?.ok()) throw new Error(`${CV[lang].path} answered ${response?.status()}; run astro build first`);
    await page.evaluate(() => document.fonts.ready);
    const out = join(DIST, CV_PDFS[lang].href);
    await page.pdf({ path: out, preferCSSPageSize: true, tagged: true, outline: true });
    console.log(`cv-pdf: ${CV[lang].path} → dist${CV_PDFS[lang].href}`);
    await page.close();
  }
} finally {
  await browser.close();
  server.close();
}
