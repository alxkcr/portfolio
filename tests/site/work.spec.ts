import { expect, test } from "@playwright/test";
import { builtPages } from "./pages.ts";

test("Work lists the projects in order, each linking to its write-up", async ({ page }) => {
  await page.goto("/work/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Work");

  const projects = page.getByRole("main").getByRole("listitem");
  await expect(projects.getByRole("heading", { level: 2 })).toHaveText(["Dogear", "alexkuchar.com"]);

  await projects.getByRole("link", { name: "Dogear" }).click();
  await expect(page).toHaveURL("/work/dogear/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Dogear");
});

test.describe("the Dogear write-up", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/work/dogear/");
  });

  test("runs problem, what was built, stack, then what was learned", async ({ page }) => {
    await expect(page.getByRole("main").getByRole("heading", { level: 2 })).toHaveText([
      "The problem",
      "What I built",
      "Stack",
      "What I learned",
    ]);
  });

  test("says the API is not deployed yet", async ({ page }) => {
    await expect(page.getByRole("main")).toContainText("The API is not deployed yet.");
  });

  test("is marked as a draft for review", async ({ page }) => {
    await expect(page.getByRole("main")).toContainText("Draft. This write-up has not been reviewed yet");
  });

  test("links to the repository, its ADRs and its quick start", async ({ page }) => {
    const main = page.getByRole("main");
    await expect(main.getByRole("link", { name: "Repository on GitHub" })).toHaveAttribute(
      "href",
      "https://github.com/alxkcr/dogear",
    );
    await expect(main.getByRole("link", { name: "ADR index" })).toHaveAttribute(
      "href",
      "https://github.com/alxkcr/dogear/blob/main/docs/adr/README.md",
    );
    await expect(main.getByRole("link", { name: "ADR 0001" }).first()).toHaveAttribute(
      "href",
      "https://github.com/alxkcr/dogear/blob/main/docs/adr/0001-modular-monolith.md",
    );
    await expect(main.getByRole("link", { name: "quick start" })).toHaveAttribute(
      "href",
      "https://github.com/alxkcr/dogear#quick-start",
    );
  });

  test("shows the architecture as an image with a text alternative", async ({ page }) => {
    const diagram = page.getByRole("img", { name: "Dogear architecture" });
    await expect(diagram).toBeVisible();
    for (const part of ["Caddy", "PostgreSQL", "Elasticsearch", "Redis", "Cloudflare R2", "Open Library", "SMTP", "Vault"]) {
      await expect(diagram).toHaveAccessibleDescription(new RegExp(part));
    }
  });
});

test("the entry for this site links its public repository", async ({ page }) => {
  await page.goto("/work/alexkuchar-com/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("alexkuchar.com");
  await expect(page.getByRole("main").getByRole("link", { name: "Repository on GitHub" })).toHaveAttribute(
    "href",
    "https://github.com/alxkcr/portfolio",
  );
});

test("the entry for this site links to the post on how it was built, whenever that post is in the build", async ({ page }) => {
  const POST = "/writing/how-this-site-was-built/";
  await page.goto("/work/alexkuchar-com/");
  const link = page.getByRole("main").getByRole("link", { name: "How this site was built" });

  // The post is a draft until Alex publishes it; a draft has no page, so the entry must not link to it.
  if (builtPages().includes(POST)) await expect(link).toHaveAttribute("href", POST);
  else await expect(link).toHaveCount(0);
});
