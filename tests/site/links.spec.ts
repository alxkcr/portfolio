import { expect, test } from "@playwright/test";
import { builtPages } from "./pages.ts";

test("no internal link, stylesheet, script or image on any page is broken", async ({ page, request, baseURL }) => {
  const origin = new URL(baseURL!).origin;
  const broken: string[] = [];
  const checked = new Map<string, number>();

  for (const path of builtPages()) {
    await page.goto(path);
    const targets = await page.evaluate(() =>
      [
        ...[...document.querySelectorAll<HTMLAnchorElement>("a[href]")].map((a) => a.href),
        ...[...document.querySelectorAll<HTMLLinkElement>("link[href]")].map((l) => l.href),
        ...[...document.querySelectorAll<HTMLScriptElement>("script[src]")].map((s) => s.src),
        ...[...document.querySelectorAll<HTMLImageElement>("img[src]")].map((i) => i.src),
      ],
    );

    for (const target of targets) {
      const url = new URL(target);
      if (url.origin !== origin) continue;

      if (url.hash && url.pathname === new URL(page.url()).pathname) {
        const id = decodeURIComponent(url.hash.slice(1));
        if ((await page.locator(`[id="${id}"]`).count()) === 0) broken.push(`${path} → ${url.hash} (no such id)`);
        continue;
      }

      const key = url.pathname + url.search;
      if (!checked.has(key)) checked.set(key, (await request.get(key)).status());
      const status = checked.get(key)!;
      if (status >= 400) broken.push(`${path} → ${key} (${status})`);
    }
  }

  expect(broken).toEqual([]);
});
