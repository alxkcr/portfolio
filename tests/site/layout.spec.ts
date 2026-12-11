import { expect, test } from "@playwright/test";
import { builtPages } from "./pages.ts";

/** Listings and articles: their rows must run the width of the page, like the header, not a narrow column. */
const WIDE_PAGES = builtPages().filter(
  (path) => path === "/writing/" || path.startsWith("/writing/tags/") || /^\/writing\/(?!tags\/)[^/]+\/$/.test(path),
);

test("there are Writing pages to check", () => {
  expect(WIDE_PAGES.length).toBeGreaterThan(2);
});

for (const path of WIDE_PAGES) {
  test(`at 1280 px, the content rows of ${path} span the page like the header`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto(path);
    const header = await page.getByRole("banner").boundingBox();
    const rows = page.locator("main .label-row");
    // Only a tag page with no posts has no rows; its empty-state line is enough there.
    const listsPosts = (await page.getByRole("list", { name: /^Posts/ }).count()) > 0;
    if (listsPosts || !path.startsWith("/writing/tags/")) expect(await rows.count()).toBeGreaterThan(0);
    for (const row of await rows.all()) {
      const box = await row.boundingBox();
      expect(box?.width).toBeCloseTo(header!.width, 0);
    }
  });
}
