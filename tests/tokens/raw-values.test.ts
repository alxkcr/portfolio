import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const SRC = fileURLToPath(new URL("../../src", import.meta.url));
const TOKENS = join(SRC, "styles", "tokens.css");

// A hex colour, a colour function, an easing curve, or a number with a length or time unit.
const RAW_VALUE =
  /#[0-9a-f]{3,8}\b|\b(?:rgba?|hsla?|oklch|oklab|lab|lch|color)\(|cubic-bezier\(|(?<![\w-])\d*\.?\d+(?:px|rem|em|ch|vw|vh|vmin|vmax|ms|s|pt)\b/gi;

function styleFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return styleFiles(path);
    return /\.(css|astro)$/.test(entry.name) && path !== TOKENS ? [path] : [];
  });
}

/** The CSS a file contributes: a whole .css file, or the <style> blocks and style="" attributes of an .astro file. */
function stylesIn(path: string): string {
  const source = readFileSync(path, "utf8");
  if (path.endsWith(".css")) return source;
  const blocks = [...source.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]);
  const attributes = [...source.matchAll(/\bstyle="([^"]*)"/g)].map((m) => m[1]);
  return [...blocks, ...attributes].join("\n");
}

test("raw design values appear only in tokens.css", () => {
  const findings = styleFiles(SRC).flatMap((path) =>
    [...stylesIn(path).matchAll(RAW_VALUE)].map((m) => `${relative(SRC, path)}: ${m[0]}`),
  );
  assert.deepEqual(findings, []);
});
