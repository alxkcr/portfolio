import { expect, test, type APIRequestContext, type Page } from "@playwright/test";
import { builtPages, UNKNOWN_PATH } from "./pages.ts";

const SITE = "https://alexkuchar.com";
/** The size link previews are drawn at: 1.91:1, as Open Graph and X expect. */
const PREVIEW_SIZE = { width: 1200, height: 630 };
/** Printed as the German PDF and not linked, so it is the one page kept out of search results. */
const GERMAN_CV = "/cv/de/";

interface Metadata {
  title: string;
  description: string | null;
  canonical: string | null;
  robots: string | null;
  ogTitle: string | null;
  ogDescription: string | null;
  ogUrl: string | null;
  ogImage: string | null;
  ogImageAlt: string | null;
  twitterCard: string | null;
}

async function metadataOf(page: Page, path: string): Promise<Metadata> {
  await page.goto(path);
  return page.evaluate(() => {
    const meta = (selector: string) => document.head.querySelector(selector)?.getAttribute("content") ?? null;
    return {
      title: document.title,
      description: meta('meta[name="description"]'),
      canonical: document.head.querySelector('link[rel="canonical"]')?.getAttribute("href") ?? null,
      robots: meta('meta[name="robots"]'),
      ogTitle: meta('meta[property="og:title"]'),
      ogDescription: meta('meta[property="og:description"]'),
      ogUrl: meta('meta[property="og:url"]'),
      ogImage: meta('meta[property="og:image"]'),
      ogImageAlt: meta('meta[property="og:image:alt"]'),
      twitterCard: meta('meta[name="twitter:card"]'),
    };
  });
}

/** Width and height from a PNG's IHDR chunk, or null if the bytes are not a PNG. */
function pngSize(bytes: Buffer): { width: number; height: number } | null {
  const signature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  if (bytes.length < 24 || !bytes.subarray(0, 8).equals(signature)) return null;
  return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) };
}

/** Fetches a URL on alexkuchar.com from the local server instead. */
async function fetchFromSite(request: APIRequestContext, url: string) {
  const { pathname, search } = new URL(url);
  return request.get(pathname + search);
}

test("every page has its own title, description, canonical URL and preview image", async ({ page, request }) => {
  const titles = new Map<string, string>();
  const descriptions = new Map<string, string>();
  const images = new Map<string, string>();
  const problems: string[] = [];

  for (const path of builtPages()) {
    const m = await metadataOf(page, path);

    if (titles.has(m.title)) problems.push(`${path}: title "${m.title}" also on ${titles.get(m.title)}`);
    titles.set(m.title, path);

    if (!m.description?.trim()) problems.push(`${path}: no meta description`);
    else {
      if (descriptions.has(m.description)) problems.push(`${path}: description also on ${descriptions.get(m.description)}`);
      descriptions.set(m.description, path);
    }

    // Only the German CV, a print source, stays out of search results.
    if (path !== GERMAN_CV && m.robots?.includes("noindex")) problems.push(`${path}: marked noindex`);

    if (path === UNKNOWN_PATH) {
      // The 404 page answers any address, so it names no address as its own.
      if (m.canonical !== null) problems.push(`${path}: 404 page has canonical ${m.canonical}`);
      if (m.ogUrl !== null) problems.push(`${path}: 404 page has og:url ${m.ogUrl}`);
    } else {
      const expected = new URL(path, SITE).href;
      if (m.canonical !== expected) problems.push(`${path}: canonical ${m.canonical}, expected ${expected}`);
      if (m.ogUrl !== expected) problems.push(`${path}: og:url ${m.ogUrl}, expected ${expected}`);
      if (m.canonical && (await fetchFromSite(request, m.canonical)).status() !== 200)
        problems.push(`${path}: canonical ${m.canonical} does not resolve`);
    }

    if (!m.ogTitle?.trim()) problems.push(`${path}: no og:title`);
    if (m.ogDescription !== m.description) problems.push(`${path}: og:description differs from the meta description`);
    if (m.twitterCard !== "summary_large_image") problems.push(`${path}: twitter:card is ${m.twitterCard}`);
    if (!m.ogImageAlt?.trim() || /^(image|picture|photo) of/i.test(m.ogImageAlt))
      problems.push(`${path}: og:image:alt "${m.ogImageAlt}"`);

    if (!m.ogImage?.startsWith(`${SITE}/`)) {
      problems.push(`${path}: og:image ${m.ogImage} is not an absolute URL on ${SITE}`);
      continue;
    }
    if (images.has(m.ogImage)) problems.push(`${path}: preview image also used by ${images.get(m.ogImage)}`);
    images.set(m.ogImage, path);
    const image = await fetchFromSite(request, m.ogImage);
    const size = image.ok() ? pngSize(await image.body()) : null;
    if (!image.ok()) problems.push(`${path}: og:image ${m.ogImage} answers ${image.status()}`);
    else if (!size) problems.push(`${path}: og:image ${m.ogImage} is not a PNG`);
    else if (size.width !== PREVIEW_SIZE.width || size.height !== PREVIEW_SIZE.height)
      problems.push(`${path}: og:image is ${size.width}×${size.height}`);
  }

  expect(problems).toEqual([]);
});

test("the German CV is left out of search results and points at itself", async ({ page }) => {
  const m = await metadataOf(page, GERMAN_CV);
  expect(m.robots).toContain("noindex");
  expect(m.canonical).toBe(`${SITE}${GERMAN_CV}`);
});

test("the favicon and touch icon resolve", async ({ page, request }) => {
  await page.goto("/");
  const icons = await page.evaluate(() =>
    [...document.head.querySelectorAll<HTMLLinkElement>('link[rel~="icon"], link[rel="apple-touch-icon"]')].map((l) => ({
      rel: l.rel,
      type: l.type,
      href: new URL(l.href).pathname,
    })),
  );

  const svg = icons.find((i) => i.rel === "icon" && i.type === "image/svg+xml");
  expect(svg, "an SVG favicon").toBeDefined();
  const svgResponse = await request.get(svg!.href);
  expect(svgResponse.status()).toBe(200);
  expect(svgResponse.headers()["content-type"]).toContain("image/svg+xml");
  expect(await svgResponse.text()).toContain("<svg");

  const touch = icons.find((i) => i.rel === "apple-touch-icon");
  expect(touch, "a touch icon").toBeDefined();
  const touchResponse = await request.get(touch!.href);
  expect(touchResponse.status()).toBe(200);
  expect(pngSize(await touchResponse.body())).toEqual({ width: 180, height: 180 });

  // Feed readers and other tools ask for /favicon.ico without reading the page.
  const ico = await request.get("/favicon.ico");
  expect(ico.status()).toBe(200);
  expect([...(await ico.body()).subarray(0, 4)]).toEqual([0, 0, 1, 0]);
});
