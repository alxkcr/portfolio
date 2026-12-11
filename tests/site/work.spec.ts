import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { expect, test, type Page } from "@playwright/test";
import { buildSite, type FixtureBuild } from "./fixture-build.ts";

const CONTENT = fileURLToPath(new URL("../../src/content", import.meta.url));

/** A real content file, read from the repo. */
function source(collection: "work" | "writing", name: string): string {
  return readFileSync(join(CONTENT, collection, name), "utf8");
}

/** The real write-up, approved whatever its file says, so these tests hold while it is back under review. */
function reviewed(name: string): string {
  return source("work", name).replace(/^reviewed: false$/m, "reviewed: true");
}

/** The real write-up as it reads before Alex approves it. */
function unreviewed(name: string): string {
  return source("work", name).replace(/^reviewed: true$/m, "reviewed: false");
}

/** A built page, opened from the fixture's dist/ (content and accessibility only: assets don't load from file://). */
async function open(page: Page, build: FixtureBuild, path: string): Promise<void> {
  await page.goto(pathToFileURL(join(build.dist, path, "index.html")).href);
}

test.describe("reviewed write-ups", () => {
  let build: FixtureBuild;

  test.beforeAll(async ({}, testInfo) => {
    test.setTimeout(120_000);
    build = buildSite(testInfo.outputPath("site"), {
      work: { "dogear.md": reviewed("dogear.md"), "alexkuchar-com.md": reviewed("alexkuchar-com.md") },
      writing: {
        "how-this-site-was-built.md": source("writing", "how-this-site-was-built.md").replace(
          /^draft: true$/m,
          "draft: false",
        ),
      },
    });
    expect(build.ok, build.output).toBe(true);
  });

  test("Work lists the projects in order, each linking to its write-up", async ({ page }) => {
    await open(page, build, "work");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Work");
    const projects = page.getByRole("main").getByRole("listitem");
    await expect(projects.getByRole("heading", { level: 2 })).toHaveText(["Dogear", "alexkuchar.com"]);
    await expect(projects.getByRole("link", { name: "Dogear" })).toHaveAttribute("href", "/work/dogear/");
  });

  test("the Dogear write-up runs problem, what was built, stack, then what was learned", async ({ page }) => {
    await open(page, build, "work/dogear");
    await expect(page.getByRole("main").getByRole("heading", { level: 2 })).toHaveText([
      "The problem",
      "What I built",
      "Stack",
      "What I learned",
    ]);
  });

  test("the Dogear write-up says the API is not deployed yet and carries no draft notice", async ({ page }) => {
    await open(page, build, "work/dogear");
    const main = page.getByRole("main");
    await expect(main).toContainText("The API is not deployed yet.");
    await expect(main).not.toContainText("Draft.");
  });

  test("the Dogear write-up links to the repository, its ADRs and its quick start", async ({ page }) => {
    await open(page, build, "work/dogear");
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

  test("the Dogear write-up shows the architecture as an image with a text alternative", async ({ page }) => {
    await open(page, build, "work/dogear");
    const diagram = page.getByRole("img", { name: "Dogear architecture" });
    await expect(diagram).toBeVisible();
    for (const part of ["Caddy", "PostgreSQL", "Elasticsearch", "Redis", "Cloudflare R2", "Open Library", "SMTP", "Vault"]) {
      await expect(diagram).toHaveAccessibleDescription(new RegExp(part));
    }
  });

  test("the entry for this site links its public repository and the post on how it was built", async ({ page }) => {
    await open(page, build, "work/alexkuchar-com");
    const main = page.getByRole("main");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("alexkuchar.com");
    await expect(main.getByRole("link", { name: "Repository on GitHub" })).toHaveAttribute(
      "href",
      "https://github.com/alxkcr/portfolio",
    );
    await expect(main.getByRole("link", { name: "How this site was built" })).toHaveAttribute(
      "href",
      "/writing/how-this-site-was-built/",
    );
  });
});

test("an unreviewed write-up is left out of the build: no page, not on Work, not on Home", async ({}, testInfo) => {
  test.setTimeout(120_000);
  const build = buildSite(testInfo.outputPath("site"), {
    work: { "dogear.md": unreviewed("dogear.md"), "approved.md": approvedFixture() },
  });
  expect(build.ok, build.output).toBe(true);

  expect(existsSync(join(build.dist, "work", "dogear"))).toBe(false);
  expect(existsSync(join(build.dist, "work", "approved", "index.html"))).toBe(true);
  for (const file of ["work/index.html", "index.html"]) {
    const html = readFileSync(join(build.dist, file), "utf8");
    expect(html, file).not.toContain("/work/dogear/");
    expect(html, file).toContain("/work/approved/");
  }
});

function approvedFixture(): string {
  return [
    "---",
    "title: Approved fixture project",
    "summary: A reviewed project.",
    "order: 2",
    "stack: [Java]",
    "links: {}",
    "reviewed: true",
    "---",
    "",
    "A paragraph of text.",
    "",
  ].join("\n");
}

test("the entry for this site never links to the build post while that post is a draft", async ({}, testInfo) => {
  test.setTimeout(120_000);
  const build = buildSite(testInfo.outputPath("site"), {
    work: { "alexkuchar-com.md": reviewed("alexkuchar-com.md") },
    writing: {
      "how-this-site-was-built.md": source("writing", "how-this-site-was-built.md").replace(/^draft: false$/m, "draft: true"),
    },
  });
  expect(build.ok, build.output).toBe(true);
  const html = readFileSync(join(build.dist, "work", "alexkuchar-com", "index.html"), "utf8");
  expect(html).not.toContain("/writing/how-this-site-was-built/");
});
