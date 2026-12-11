import { expect, test } from "@playwright/test";
import { builtPages } from "./pages.ts";

for (const path of builtPages()) {
  test(`page ${path} makes no request to another origin`, async ({ page, baseURL }) => {
    const origin = new URL(baseURL!).origin;
    const thirdParty: string[] = [];
    page.on("request", (request) => {
      const url = new URL(request.url());
      if (url.protocol !== "data:" && url.protocol !== "blob:" && url.origin !== origin) thirdParty.push(request.url());
    });

    await page.goto(path, { waitUntil: "networkidle" });
    // Fonts load lazily, once text needs them.
    await page.evaluate(() => document.fonts.ready);

    expect(thirdParty).toEqual([]);
  });
}
