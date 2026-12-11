import { expect, test } from "@playwright/test";
import { builtPages, UNKNOWN_PATH } from "./pages.ts";

const SECTIONS = [
  { name: "Work", href: "/work/" },
  { name: "Writing", href: "/writing/" },
  { name: "About", href: "/about/" },
  { name: "CV", href: "/cv/" },
];

/** The section a path belongs to, if any. */
function sectionOf(path: string) {
  return SECTIONS.find(({ href }) => path === href.slice(0, -1) || path.startsWith(href));
}

for (const path of builtPages()) {
  test(`page ${path} has the main navigation, marking where the reader is`, async ({ page }) => {
    await page.goto(path);
    const nav = page.getByRole("navigation", { name: "Main" });
    const links = nav.getByRole("link");
    await expect(links).toHaveText(SECTIONS.map(({ name }) => name));

    const current = path === UNKNOWN_PATH ? undefined : sectionOf(path);
    for (const { name, href } of SECTIONS) {
      const link = nav.getByRole("link", { name, exact: true });
      await expect(link).toHaveAttribute("href", href);
      if (name !== current?.name) await expect(link).not.toHaveAttribute("aria-current");
      else await expect(link).toHaveAttribute("aria-current", path === href || path === href.slice(0, -1) ? "page" : "true");
    }
  });
}
