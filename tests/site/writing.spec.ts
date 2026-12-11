import { expect, test, type Page } from "@playwright/test";
import { builtPages } from "./pages.ts";

interface ListedPost {
  title: string;
  path: string;
  datetime: string;
}

/** The posts a list on the current page shows, in order. */
async function listedPosts(page: Page, listName: string | RegExp): Promise<ListedPost[]> {
  const items = page.getByRole("list", { name: listName, exact: true }).getByRole("listitem");
  const posts: ListedPost[] = [];
  for (const item of await items.all()) {
    const link = item.getByRole("heading").getByRole("link");
    posts.push({
      title: (await link.textContent())!.trim(),
      path: new URL((await link.getAttribute("href"))!, "http://site").pathname,
      datetime: (await item.locator("time").getAttribute("datetime"))!,
    });
  }
  return posts;
}

async function writingIndex(page: Page): Promise<ListedPost[]> {
  await page.goto("/writing/");
  return listedPosts(page, "Posts");
}

const TAG_PAGES = builtPages().filter((path) => path.startsWith("/writing/tags/"));

test("the Writing index lists posts newest first, each with its date and reading time", async ({ page }) => {
  const posts = await writingIndex(page);
  expect(posts.length).toBeGreaterThan(0);

  const dates = posts.map((post) => post.datetime);
  expect(dates).toEqual([...dates].sort().reverse());

  for (const item of await page.getByRole("list", { name: "Posts", exact: true }).getByRole("listitem").all()) {
    await expect(item).toContainText(/\d+ min read/);
  }
});

test("a post page shows its title, date, reading time and tags", async ({ page }) => {
  const [latest] = await writingIndex(page);
  await page.goto(latest!.path);

  const article = page.getByRole("article");
  await expect(article.getByRole("heading", { level: 1 })).toHaveText(latest!.title);
  await expect(article.locator("time").first()).toHaveAttribute("datetime", latest!.datetime);
  await expect(article).toContainText(/\d+ min read/);

  const tags = article.getByRole("list", { name: "Tags" }).getByRole("link");
  expect(await tags.count()).toBeGreaterThan(0);
  for (const tag of await tags.all()) {
    expect(TAG_PAGES).toContain(await tag.getAttribute("href"));
  }
});

test("each tag page lists exactly the posts that carry its tag, newest first", async ({ page }) => {
  expect(TAG_PAGES.length).toBeGreaterThan(0);

  // Which posts carry which tag, read from the post pages themselves.
  const tagged = new Map<string, ListedPost[]>(TAG_PAGES.map((path) => [path, []]));
  for (const post of await writingIndex(page)) {
    await page.goto(post.path);
    for (const tag of await page.getByRole("article").getByRole("list", { name: "Tags" }).getByRole("link").all()) {
      tagged.get((await tag.getAttribute("href"))!)!.push(post);
    }
  }

  for (const [path, expected] of tagged) {
    await page.goto(path);
    const heading = (await page.getByRole("heading", { level: 1 }).textContent())!.trim();
    if (expected.length === 0) {
      await expect(page.getByRole("main")).toContainText("No posts with this tag yet.");
      await expect(page.getByRole("main").getByRole("link", { name: "See all writing" })).toHaveAttribute("href", "/writing/");
    } else {
      expect(await listedPosts(page, `Posts tagged ${heading}`), path).toEqual(expected);
    }
  }
});

test("the RSS feed is valid and lists exactly the posts on the Writing index", async ({ page, request }) => {
  const posts = await writingIndex(page);

  const response = await request.get("/rss.xml");
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toMatch(/xml/);
  const xml = await response.text();

  const feed = await page.evaluate((source) => {
    const doc = new DOMParser().parseFromString(source, "application/xml");
    const text = (el: Element, name: string) => el.querySelector(`:scope > ${name}`)?.textContent?.trim() ?? "";
    const channel = doc.querySelector("rss > channel");
    return {
      parseError: doc.querySelector("parsererror")?.textContent ?? null,
      version: doc.documentElement.getAttribute("version"),
      channel: channel && { title: text(channel, "title"), link: text(channel, "link"), description: text(channel, "description") },
      items: [...doc.querySelectorAll("rss > channel > item")].map((item) => ({
        title: text(item, "title"),
        link: text(item, "link"),
        guid: text(item, "guid"),
        pubDate: text(item, "pubDate"),
        description: text(item, "description"),
      })),
    };
  }, xml);

  expect(feed.parseError).toBeNull();
  expect(feed.version).toBe("2.0");
  expect(feed.channel?.title).toBeTruthy();
  expect(feed.channel?.link).toBe("https://alexkuchar.com/");
  expect(feed.channel?.description).toBeTruthy();

  expect(feed.items.map((item) => ({ title: item.title, path: new URL(item.link).pathname }))).toEqual(
    posts.map((post) => ({ title: post.title, path: post.path })),
  );
  for (const [i, item] of feed.items.entries()) {
    expect(new URL(item.link).origin).toBe("https://alexkuchar.com");
    expect(item.guid).toBe(item.link);
    expect(item.description).toBeTruthy();
    expect(new Date(item.pubDate).toISOString().slice(0, 10)).toBe(posts[i]!.datetime);
  }
});

test("every page links the RSS feed from its footer and announces it to feed readers", async ({ page }) => {
  for (const path of builtPages()) {
    await page.goto(path);
    await expect(page.getByRole("contentinfo").getByRole("link", { name: "RSS" }), path).toHaveAttribute("href", "/rss.xml");
    await expect(page.locator('head link[rel="alternate"][type="application/rss+xml"]'), path).toHaveAttribute("href", "/rss.xml");
  }
});

/** The paragraphs of a post's text: every paragraph in the article except the date line. */
const bodyParagraphs = (page: Page) =>
  page.getByRole("article").locator("p").filter({ hasNot: page.locator("time") });

test.describe("a post's body", () => {
  test.beforeEach(async ({ page }) => {
    const [latest] = await writingIndex(page);
    await page.goto(latest!.path);
    await page.evaluate(() => document.fonts.ready);
  });

  test("code blocks are syntax-highlighted in several colours and scroll inside themselves", async ({ page }) => {
    // Not every post has code, so look through all of them for the blocks there are.
    let blocks = 0;
    for (const post of await writingIndex(page)) {
      await page.goto(post.path);
      for (const block of await page.getByRole("article").locator("pre").all()) {
        blocks++;
        await expect(block).toBeVisible();
        const colours = await block.evaluate((pre) => new Set([...pre.querySelectorAll("span")].map((s) => getComputedStyle(s).color)).size);
        expect(colours).toBeGreaterThanOrEqual(3);
        await expect(block).toHaveCSS("overflow-x", "auto");
        await expect(block).toHaveCSS("font-family", /JetBrains Mono/);
      }
    }
    expect(blocks).toBeGreaterThan(0);
  });

  test("only the first paragraph opens with a drop cap", async ({ page }) => {
    const dropCap = (index: number) =>
      bodyParagraphs(page).nth(index).evaluate((p) => {
        const letter = getComputedStyle(p, "::first-letter");
        // Chromium sets the drop cap with `initial-letter`; other engines float a larger letter.
        const initial = letter.getPropertyValue("initial-letter");
        return {
          family: letter.fontFamily,
          raised: (initial !== "" && initial !== "normal") || parseFloat(letter.fontSize) > parseFloat(getComputedStyle(p).fontSize),
        };
      });

    const first = await dropCap(0);
    expect(first.family).toMatch(/Fraunces/);
    expect(first.raised).toBe(true);
    expect((await dropCap(1)).raised).toBe(false);
  });

  test("reading text runs 45 to 90 characters per line on a wide screen", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    const perLine = await bodyParagraphs(page).nth(1).evaluate((p) => {
      // Average character width of this paragraph's own text, in its own font.
      const text = p.textContent!;
      const probe = document.createElement("span");
      probe.textContent = text;
      probe.style.whiteSpace = "nowrap";
      p.append(probe);
      const charWidth = probe.getBoundingClientRect().width / text.length;
      probe.remove();
      return p.getBoundingClientRect().width / charWidth;
    });
    expect(perLine).toBeGreaterThanOrEqual(45);
    expect(perLine).toBeLessThanOrEqual(90);
  });
});
