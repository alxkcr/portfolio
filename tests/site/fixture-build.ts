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

/** Markdown files by name, for each content collection the fixture replaces. */
export interface FixtureContent {
  writing?: Record<string, string>;
  work?: Record<string, string>;
}

/**
 * Builds the real site (its config, pages and content schemas) with the given
 * content as the only content: a collection left out is empty. `root` is a
 * fresh directory, such as Playwright's testInfo.outputPath(); `env` adds
 * environment variables to the build.
 */
export function buildSite(root: string, content: FixtureContent, env: Record<string, string> = {}): FixtureBuild {
  for (const collection of ["writing", "work"] as const) {
    const dir = join(root, "src", "content", collection);
    mkdirSync(dir, { recursive: true });
    for (const [name, markdown] of Object.entries(content[collection] ?? {})) writeFileSync(join(dir, name), markdown);
  }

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

/** Builds the real site with `posts` (file name to Markdown) as the only Writing content. */
export function buildWithPosts(
  root: string,
  posts: Record<string, string>,
  env: Record<string, string> = {},
): FixtureBuild {
  return buildSite(root, { writing: posts }, env);
}

/** A post's Markdown with the given frontmatter fields; `null` leaves a field out. */
export function post(fields: Record<string, string | null>, body = "A paragraph of text."): string {
  const lines = Object.entries(fields)
    .filter(([, value]) => value !== null)
    .map(([key, value]) => `${key}: ${value}`);
  return ["---", ...lines, "---", "", body, ""].join("\n");
}
