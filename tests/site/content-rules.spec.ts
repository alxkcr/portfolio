import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "@playwright/test";
import { buildWithPosts, post } from "./fixture-build.ts";

// Each test builds the site from its own fixture content, outside the dist/ the other specs serve.
test.describe.configure({ timeout: 120_000 });

const VALID = {
  title: '"A valid post"',
  description: '"A post with every required field."',
  pubDate: "2026-01-15",
  tags: "[engineering]",
};

test("the build fails when a post uses a tag outside the fixed list", async ({}, testInfo) => {
  const build = buildWithPosts(testInfo.outputPath("site"), {
    "valid.md": post(VALID),
    "bad-tag.md": post({ ...VALID, tags: "[engineering, kotlin]" }),
  });
  expect(build.ok, build.output).toBe(false);
  expect(build.output).toContain("bad-tag data does not match collection schema");
  expect(build.output).toMatch(/tags\.1: Invalid option/);
});

for (const field of ["title", "description", "pubDate", "tags"] as const) {
  test(`the build fails when a post has no ${field}`, async ({}, testInfo) => {
    const build = buildWithPosts(testInfo.outputPath("site"), {
      "valid.md": post(VALID),
      "incomplete.md": post({ ...VALID, [field]: null }),
    });
    expect(build.ok, build.output).toBe(false);
    expect(build.output).toContain("incomplete data does not match collection schema");
    expect(build.output).toMatch(new RegExp(`\\b${field}: Required`));
  });
}

function filesUnder(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true, recursive: true })
    .filter((entry) => entry.isFile())
    .map((entry) => join(entry.parentPath, entry.name));
}

test("a draft appears nowhere in the production build", async ({}, testInfo) => {
  const build = buildWithPosts(testInfo.outputPath("site"), {
    "published-post.md": post({ ...VALID, title: '"Published fixture post"', tags: "[java]" }),
    "draft-post.md": post({ ...VALID, title: '"Draft fixture post"', tags: "[java]", draft: "true" }),
  });
  expect(build.ok, build.output).toBe(true);

  const files = filesUnder(build.dist);
  const mentioning = (text: string) =>
    files.filter((file) => /\.(html|xml|json|txt)$/.test(file) && readFileSync(file, "utf8").includes(text));

  expect(files.some((file) => file.includes("draft-post"))).toBe(false);
  expect(mentioning("Draft fixture post")).toEqual([]);
  expect(mentioning("draft-post")).toEqual([]);
  // The published post is on its page, the Writing index, its tag page and the feed.
  expect(mentioning("Published fixture post").length).toBeGreaterThanOrEqual(4);
});
