import { expect, test } from "@playwright/test";

test("Home states the role Alex is looking for", async ({ page }) => {
  await page.goto("/");
  const headline = page.getByRole("heading", { level: 1 });
  await expect(headline).toContainText("backend developer");
  await expect(headline).toContainText("Java and Spring");
  const main = page.getByRole("main");
  await expect(main).toContainText("logistics");
  await expect(main).toContainText("junior developer roles and apprenticeships");
});
