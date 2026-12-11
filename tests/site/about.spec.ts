import { expect, test } from "@playwright/test";

test("About tells the path from logistics to backend development", async ({ page }) => {
  await page.goto("/about");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  const main = page.getByRole("main");
  await expect(main).toContainText("logistics");
  await expect(main).toContainText("FC Associate");
  await expect(main).toContainText("Amazon sortation center");
  await expect(main).toContainText("backend");
  await expect(main).toContainText("Java and Spring");
  await expect(main).toContainText("Dogear");
  await expect(main).toContainText("read");
});

test("About names Alex’s languages", async ({ page }) => {
  await page.goto("/about");
  const main = page.getByRole("main");
  await expect(main).toContainText("German");
  await expect(main).toContainText("Russian");
  await expect(main).toContainText("C1");
});

test("About leaves out the metal construction apprenticeship", async ({ page }) => {
  const response = await page.goto("/about");
  expect(response?.ok()).toBe(true);
  const text = (await page.getByRole("main").textContent()) ?? "";
  expect(text).not.toMatch(/metal|Metallbau|Alubau/i);
});

test("About links to the CV and every contact channel", async ({ page }) => {
  await page.goto("/about");
  const main = page.getByRole("main");
  await expect(main.locator('a[href="/cv"]')).toHaveCount(1);
  await expect(main.locator('a[href="mailto:hello@alexkuchar.com"]')).toHaveCount(1);
  await expect(main.locator('a[href="https://github.com/alxkcr"]')).toHaveCount(1);
  await expect(main.locator('a[href="https://www.linkedin.com/in/alexkuchar/"]')).toHaveCount(1);
  await expect(main).toContainText("find me on LinkedIn and GitHub.");
});

// Remove this test with the draft note once Alex has approved the copy.
test("About is marked as a draft for Alex’s review", async ({ page }) => {
  await page.goto("/about");
  await expect(page.getByRole("main").getByText("Draft", { exact: false }).first()).toBeVisible();
});
