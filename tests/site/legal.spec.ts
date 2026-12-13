import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { buildWithPosts, post } from "./fixture-build.ts";
import { builtPages } from "./pages.ts";

for (const path of builtPages()) {
  test(`page ${path} links the Impressum and the Datenschutzerklärung from the footer`, async ({ page }) => {
    await page.goto(path);
    const footer = page.getByRole("contentinfo");

    await footer.getByRole("link", { name: "Imprint" }).click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Impressum");

    await page.goto(path);
    await footer.getByRole("link", { name: "Privacy" }).click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Datenschutzerklärung");
  });
}

const LEGAL_PAGES = ["/impressum/", "/datenschutz/"];

for (const path of LEGAL_PAGES) {
  test(`${path} is marked as German, its English footer as English`, async ({ page }) => {
    await page.goto(path);
    await expect(page.locator("html")).toHaveAttribute("lang", "de");
    await expect(page.getByRole("contentinfo")).toHaveAttribute("lang", "en");
  });

  test(`${path} follows German typography: „…“ quotes, no em dash`, async ({ page }) => {
    await page.goto(path);
    const text = await page.getByRole("main").innerText();
    expect(text).not.toContain("—");
    expect(text).not.toMatch(/["”]/);
    // „ opens and “ closes, so the two come in pairs.
    expect(text.split("„").length).toBe(text.split("“").length);
  });
}

test("the Impressum names the provider under § 5 DDG", async ({ page }) => {
  await page.goto("/impressum/");
  const main = page.getByRole("main");
  await expect(main).toContainText("§ 5 DDG");
  await expect(main).toContainText("§ 18 Abs. 2 MStV");
  await expect(main.getByRole("link", { name: "hello@alexkuchar.com" })).toHaveAttribute(
    "href",
    "mailto:hello@alexkuchar.com",
  );
  await expect(main).not.toContainText("TMG");
});

test("the Datenschutzerklärung covers hosting logs, email, fonts and the absence of cookies and analytics", async ({ page }) => {
  await page.goto("/datenschutz/");
  const main = page.getByRole("main");
  await expect(main.getByRole("heading", { level: 2, name: "Hosting und Server-Logfiles" })).toBeVisible();
  await expect(main).toContainText("Cloudflare");
  await expect(main).toContainText("IP-Adresse");
  await expect(main.getByRole("heading", { level: 2, name: "Kontakt per E-Mail" })).toBeVisible();
  await expect(main).toContainText("Mailserver, den ich selbst betreibe");
  await expect(main.getByRole("heading", { level: 2, name: "Schriftarten" })).toBeVisible();
  await expect(main).toContainText("keine Verbindung zu Google Fonts");
  await expect(main).toContainText("keine Cookies und keine Analysewerkzeuge");
  await expect(main).toContainText("Art. 6 Abs. 1 lit. f DSGVO");
  await expect(main).toContainText("Art. 77 DSGVO");
  await expect(main.getByRole("heading", { level: 2, name: "Widerspruchsrecht" })).toBeVisible();
});

const FIXTURE_POST = {
  "post.md": post({ title: "A post", description: "About it.", pubDate: "2026-01-01", tags: "[engineering]" }),
};

test("the postal address comes from IMPRINT_ADDRESS at build time, never from the repo", async ({}, testInfo) => {
  test.setTimeout(120_000);
  const address = "c/o Beispiel Adressservice GmbH | Musterweg 1 | 20095 Hamburg";
  const build = buildWithPosts(testInfo.outputPath("site"), FIXTURE_POST, { IMPRINT_ADDRESS: address });
  expect(build.ok, build.output).toBe(true);

  for (const file of ["impressum/index.html", "datenschutz/index.html"]) {
    const html = readFileSync(join(build.dist, file), "utf8");
    for (const line of address.split(" | ")) expect(html, file).toContain(line);
    expect(html, file).not.toContain("[Straße und Hausnummer]");
  }
  // With the address in place, neither page has anything left to mark as a placeholder.
  for (const file of ["impressum/index.html", "datenschutz/index.html"]) {
    const main = readFileSync(join(build.dist, file), "utf8").split("<main")[1]?.split("</main>")[0] ?? "";
    expect(main, file).not.toContain("Platzhalter");
    expect(main.replace(/<[^>]*>/g, ""), file).not.toMatch(/\[[^\]]+\]/);
  }
});

test("without IMPRINT_ADDRESS the legal pages show marked placeholders", async ({}, testInfo) => {
  test.setTimeout(120_000);
  const build = buildWithPosts(testInfo.outputPath("site"), FIXTURE_POST, { IMPRINT_ADDRESS: "" });
  expect(build.ok, build.output).toBe(true);

  for (const file of ["impressum/index.html", "datenschutz/index.html"]) {
    const html = readFileSync(join(build.dist, file), "utf8");
    expect(html, file).toContain("[Straße und Hausnummer]");
    expect(html, file).toContain("Platzhalter");
  }
});
