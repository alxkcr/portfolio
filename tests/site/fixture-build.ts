import { spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { stripVTControlCharacters } from "node:util";

const REPO = fileURLToPath(new URL("../..", import.meta.url));

export interface FixtureBuild {
  /** Whether `astro build` exited successfully. */
  ok: boolean;
  /** Everything the build printed, for asserting on its error message. */
  output: string;
  /** Where the built site was written. */
  dist: string;
}

/**
 * Builds the real site (its config, pages and content schema) with the given
 * posts as the only Writing content. `root` is a fresh directory, such as
 * Playwright's testInfo.outputPath(); `posts` maps file names to Markdown;
 * `env` adds environment variables to the build.
 */
export function buildWithPosts(
  root: string,
  posts: Record<string, string>,
  env: Record<string, string> = {},
): FixtureBuild {
  const contentDir = join(root, "src", "content", "writing");
  mkdirSync(contentDir, { recursive: true });
  for (const [name, markdown] of Object.entries(posts)) writeFileSync(join(contentDir, name), markdown);

  // The fixture root borrows src/ and public/ from the repo, so only the content differs.
  writeFileSync(
    join(root, "astro.config.mjs"),
    [
      `import site from ${JSON.stringify(join(REPO, "astro.config.mjs"))};`,
      `export default { ...site, srcDir: ${JSON.stringify(join(REPO, "src"))}, publicDir: ${JSON.stringify(join(REPO, "public"))} };`,
    ].join("\n"),
  );

  const dist = join(root, "dist");
  const result = spawnSync("npx", ["astro", "build", "--root", root, "--outDir", dist], {
    cwd: REPO,
    encoding: "utf8",
    env: { ...process.env, ...env, ASTRO_TELEMETRY_DISABLED: "1" },
  });
  return { ok: result.status === 0, output: stripVTControlCharacters(`${result.stdout}\n${result.stderr}`), dist };
}

/** A post's Markdown with the given frontmatter fields; `null` leaves a field out. */
export function post(fields: Record<string, string | null>, body = "A paragraph of text."): string {
  const lines = Object.entries(fields)
    .filter(([, value]) => value !== null)
    .map(([key, value]) => `${key}: ${value}`);
  return ["---", ...lines, "---", "", body, ""].join("\n");
}
