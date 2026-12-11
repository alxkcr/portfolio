import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { builtPages } from "./pages.ts";

for (const path of builtPages()) {
  test.describe(`page ${path}`, () => {
    test("renders with a title, a headline and the contact footer", async ({ page }) => {
      await page.goto(path);
      await expect(page).toHaveTitle(/Alex Kuchar/);
      await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
      const footer = page.getByRole("contentinfo");
      await expect(footer.getByRole("link", { name: "hello@alexkuchar.com" })).toHaveAttribute(
        "href",
        "mailto:hello@alexkuchar.com",
      );
      await expect(footer.getByRole("link", { name: "GitHub" })).toHaveAttribute("href", "https://github.com/alxkcr");
      await expect(footer.getByRole("link", { name: "LinkedIn" })).toHaveAttribute(
        "href",
        "https://www.linkedin.com/in/alexkuchar/",
      );
    });

    test("has no axe accessibility violations", async ({ page }) => {
      await page.goto(path);
      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"])
        .analyze();
      expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
    });
  });
}

test.describe("at 320 px wide", () => {
  test.use({ viewport: { width: 320, height: 640 } });

  for (const path of builtPages()) {
    test(`page ${path} does not scroll sideways`, async ({ page }) => {
      await page.goto(path);
      await page.evaluate(() => document.fonts.ready);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }
});
