import { expect, test } from "@playwright/test";

const CONTACT_LINKS = [
  { name: "GitHub", href: "https://github.com/alxkcr" },
  { name: "LinkedIn", href: "https://www.linkedin.com/in/alexkuchar/" },
  { name: "RSS feed", href: "/rss.xml" },
  { name: "Email hello@alexkuchar.com", href: "mailto:hello@alexkuchar.com" },
];

for (const width of [320, 1280]) {
  test(`at ${width} px the footer puts Imprint and Privacy first, the contact icons after, the copyright below`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/");
    const footer = page.getByRole("contentinfo");

    const legal = await footer.getByRole("list", { name: "Legal" }).boundingBox();
    const contact = await footer.getByRole("list", { name: "Contact" }).boundingBox();
    const copyright = await footer.getByText(/^©/).boundingBox();
    if (!legal || !contact || !copyright) throw new Error("footer part not rendered");

    // Left to right on one line where it fits, else stacked in the same order.
    if (width >= 1280) {
      expect(legal.x).toBeLessThan(contact.x);
      expect(contact.x + contact.width).toBeGreaterThan(legal.x + legal.width);
    } else {
      expect(legal.y).toBeLessThanOrEqual(contact.y);
    }
    expect(copyright.y).toBeGreaterThanOrEqual(Math.max(legal.y + legal.height, contact.y + contact.height));
  });
}

test("the contact links are icons, in order, each with an accessible name", async ({ page }) => {
  await page.goto("/");
  const links = page.getByRole("contentinfo").getByRole("list", { name: "Contact" }).getByRole("link");

  await expect(links).toHaveCount(CONTACT_LINKS.length);
  for (const [i, { name, href }] of CONTACT_LINKS.entries()) {
    const link = links.nth(i);
    await expect(link).toHaveAccessibleName(name);
    await expect(link).toHaveAttribute("href", href);
    await expect(link.locator("svg")).toBeVisible();
    await expect(link).toHaveText("");

    // Target size of at least 24 by 24 CSS px (WCAG 2.5.8).
    const box = await link.boundingBox();
    expect(box?.width).toBeGreaterThanOrEqual(24);
    expect(box?.height).toBeGreaterThanOrEqual(24);
  }
});
