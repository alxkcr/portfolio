import { expect, test } from "@playwright/test";
import { builtPages } from "./pages.ts";

for (const path of builtPages()) {
  test(`page ${path}: the first Tab reaches a visible skip link that moves focus to the content`, async ({ page }) => {
    await page.goto(path);
    await page.keyboard.press("Tab");

    const skipLink = page.getByRole("link", { name: "Skip to content" });
    await expect(skipLink).toBeFocused();
    await expect(skipLink).toBeInViewport();
    const outline = await skipLink.evaluate((el) => {
      const style = getComputedStyle(el);
      return { style: style.outlineStyle, width: parseFloat(style.outlineWidth) };
    });
    expect(outline.style).not.toBe("none");
    expect(outline.width).toBeGreaterThan(0);

    await page.keyboard.press("Enter");
    await expect(page.getByRole("main")).toBeFocused();
  });
}

test("every focusable element shows a focus indicator", async ({ page }) => {
  for (const path of builtPages()) {
    await page.goto(path);
    const focusable = await page.locator("a[href], button, input, select, textarea, [tabindex='0']").count();
    for (let i = 0; i < focusable; i++) {
      await page.keyboard.press("Tab");
      const indicator = await page.evaluate(() => {
        const el = document.activeElement as HTMLElement;
        const style = getComputedStyle(el);
        return {
          name: el.textContent?.trim() ?? el.tagName,
          visible: style.outlineStyle !== "none" && parseFloat(style.outlineWidth) > 0,
        };
      });
      expect(indicator.visible, `${path}: “${indicator.name}” has no focus outline`).toBe(true);
    }
  }
});
