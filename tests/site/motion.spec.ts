import { expect, test } from "@playwright/test";
import { builtPages } from "./pages.ts";

test.use({ reducedMotion: "reduce" });

// With reduced motion, only instant changes and fades (colour, opacity) remain.
const FADE_PROPERTIES = new Set(["color", "opacity", "background-color", "border-color", "outline-color", "text-decoration-color"]);

test("with reduced motion on, nothing on any page moves", async ({ page }) => {
  for (const path of builtPages()) {
    await page.goto(path);
    await page.keyboard.press("Tab");
    const moving = await page.evaluate((fades) => {
      const seconds = (value: string) => Math.max(...value.split(",").map((v) => parseFloat(v) * (v.trim().endsWith("ms") ? 0.001 : 1)));
      return [...document.querySelectorAll<HTMLElement>("*")].flatMap((el) => {
        const style = getComputedStyle(el);
        const transitions = style.transitionProperty.split(",").map((p) => p.trim());
        const movingTransition =
          seconds(style.transitionDuration) > 0 && transitions.some((p) => !fades.includes(p));
        const animation = style.animationName !== "none" && seconds(style.animationDuration) > 0;
        return movingTransition || animation ? [`${el.tagName.toLowerCase()}.${el.className}`] : [];
      });
    }, [...FADE_PROPERTIES]);
    expect(moving, path).toEqual([]);
  }
});
