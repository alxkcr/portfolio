import { pathToFileURL } from "node:url";
import { join } from "node:path";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { buildWithPosts, post } from "./fixture-build.ts";

/** The intro: the region named by the positioning headline. */
const intro = (page: Page) => page.getByRole("region", { name: /backend developer/ });

const section = (page: Page, name: string) => page.getByRole("region", { name, exact: true });

/** Title and address of each linked heading inside `scope`, in order. */
async function linkedHeadings(scope: Locator): Promise<{ title: string; path: string }[]> {
  const links = scope.getByRole("heading").getByRole("link");
  return Promise.all(
    (await links.all()).map(async (link) => ({
      title: (await link.textContent())!.trim(),
      path: new URL((await link.getAttribute("href"))!, "http://site").pathname,
    })),
  );
}

test("Home states the role Alex is looking for", async ({ page }) => {
  await page.goto("/");
  const headline = page.getByRole("heading", { level: 1 });
  await expect(headline).toContainText("backend developer");
  await expect(headline).toContainText("Java and Spring");
  const main = page.getByRole("main");
  await expect(main).toContainText("I work in logistics in Hamburg.");
  await expect(main).toContainText("I’m open to junior developer roles and apprenticeships.");
});

test("Home runs from the positioning line to selected work, then latest writing", async ({ page }) => {
  await page.goto("/");
  const headings = page.getByRole("main").getByRole("heading", { level: 1 }).or(page.getByRole("main").getByRole("heading", { level: 2 }));
  await expect(headings).toHaveText([/backend developer/, "Selected work", "Latest writing"]);
});

test("the intro links to the CV, both CV PDFs, About and every contact channel", async ({ page }) => {
  await page.goto("/");
  const links = intro(page).getByRole("link");
  const expected: [string | RegExp, string][] = [
    ["Read the CV", "/cv/"],
    ["CV (PDF, English)", "/cv/alex-kuchar-cv.pdf"],
    ["Lebenslauf (PDF, Deutsch)", "/cv/alex-kuchar-lebenslauf.pdf"],
    ["hello@alexkuchar.com", "mailto:hello@alexkuchar.com"],
    ["GitHub", "https://github.com/alxkcr"],
    ["LinkedIn", "https://www.linkedin.com/in/alexkuchar/"],
  ];
  for (const [name, href] of expected) {
    await expect(links.filter({ hasText: name })).toHaveAttribute("href", href);
  }
  await expect(intro(page).getByRole("link", { name: /logistics/ })).toHaveAttribute("href", "/about/");
});

test("selected work comes from the Work collection, in the Work index order", async ({ page }) => {
  await page.goto("/work/");
  const workIndex = await linkedHeadings(page.getByRole("main").getByRole("listitem"));
  expect(workIndex.length).toBeGreaterThan(0);

  await page.goto("/");
  expect(await linkedHeadings(section(page, "Selected work"))).toEqual(workIndex.slice(0, 3));
  await expect(section(page, "Selected work").getByRole("link", { name: "See all work" })).toHaveAttribute("href", "/work/");
});

test("latest writing lists the newest published posts and links to Writing", async ({ page }) => {
  await page.goto("/writing/");
  const writingIndex = await linkedHeadings(page.getByRole("list", { name: "Posts", exact: true }));
  expect(writingIndex.length).toBeGreaterThan(0);

  await page.goto("/");
  const latest = section(page, "Latest writing");
  expect(await linkedHeadings(latest)).toEqual(writingIndex.slice(0, 3));
  await expect(latest.getByRole("listitem").first()).toContainText(/\d+ min read/);
  await expect(latest.getByRole("link", { name: "See all writing" })).toHaveAttribute("href", "/writing/");
});

test.describe("built from fixture posts", () => {
  test.describe.configure({ timeout: 120_000 });

  test("Home shows the three newest published posts, never a draft, and says when there is no work", async ({ page }, testInfo) => {
    const fields = (title: string, pubDate: string, draft?: boolean) => ({
      title: `"${title}"`,
      description: '"A fixture post."',
      pubDate,
      tags: "[engineering]",
      draft: draft ? "true" : null,
    });
    const build = buildWithPosts(testInfo.outputPath("site"), {
      "oldest.md": post(fields("Oldest fixture post", "2026-01-01")),
      "older.md": post(fields("Older fixture post", "2026-02-01")),
      "newer.md": post(fields("Newer fixture post", "2026-03-01")),
      "newest.md": post(fields("Newest fixture post", "2026-04-01")),
      "draft.md": post(fields("Draft fixture post", "2026-05-01", true)),
    });
    expect(build.ok, build.output).toBe(true);

    // The built file is enough to read Home's content; its styles don't load from file://.
    await page.goto(pathToFileURL(join(build.dist, "index.html")).href);
    expect((await linkedHeadings(section(page, "Latest writing"))).map((p) => p.title)).toEqual([
      "Newest fixture post",
      "Newer fixture post",
      "Older fixture post",
    ]);
    await expect(page.getByRole("main")).not.toContainText("Draft fixture post");
    // The fixture site has no Work entries, so Selected work shows its empty state.
    await expect(section(page, "Selected work")).toContainText("No projects yet.");
  });
});
