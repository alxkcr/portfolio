import { expect, test } from "@playwright/test";
import { UNKNOWN_PATH } from "./pages.ts";

test("an unknown address shows the 404 page with a way home", async ({ page }) => {
  const response = await page.goto(UNKNOWN_PATH);
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("This page doesn’t exist");
  await page.getByRole("main").getByRole("link", { name: "Go to the home page" }).click();
  await expect(page).toHaveURL("/");
});
