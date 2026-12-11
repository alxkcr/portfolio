/**
 * WCAG 2.2 contrast for the colour tokens in src/styles/tokens.css.
 *
 * Run `npm run tokens:contrast` to print the results table that
 * docs/tokens.md records; tests/tokens/contrast.test.ts fails when a pair
 * drops below its minimum or the recorded table is out of date.
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const TOKENS_PATH = fileURLToPath(
  new URL("../src/styles/tokens.css", import.meta.url),
);

/** Minimum ratios from WCAG 2.2: 1.4.3 (text), 1.4.11 (non-text). */
const MINIMUM = { text: 4.5, nonText: 3, decorative: 0 } as const;
export type Requirement = keyof typeof MINIMUM;

export interface Pair {
  foreground: string;
  background: string;
  requirement: Requirement;
  use: string;
}

/** Every colour pair the site draws. Add a row when a new pair appears. */
export const PAIRS: readonly Pair[] = [
  { foreground: "--color-text", background: "--color-bg", requirement: "text", use: "Body text and headings" },
  { foreground: "--color-text", background: "--color-surface", requirement: "text", use: "Text in code blocks and panels" },
  { foreground: "--color-text-muted", background: "--color-bg", requirement: "text", use: "Dates, tags, captions, footer" },
  { foreground: "--color-text-muted", background: "--color-surface", requirement: "text", use: "Muted text in panels" },
  { foreground: "--color-accent", background: "--color-bg", requirement: "text", use: "Links, current page" },
  { foreground: "--color-accent", background: "--color-surface", requirement: "text", use: "Links in panels" },
  { foreground: "--color-accent-hover", background: "--color-bg", requirement: "text", use: "Hovered links" },
  { foreground: "--color-accent-hover", background: "--color-surface", requirement: "text", use: "Hovered links in panels" },
  { foreground: "--color-selection-text", background: "--color-selection-bg", requirement: "text", use: "Selected text" },
  { foreground: "--color-focus", background: "--color-bg", requirement: "nonText", use: "Focus indicator" },
  { foreground: "--color-focus", background: "--color-surface", requirement: "nonText", use: "Focus indicator in panels" },
  { foreground: "--color-rule", background: "--color-bg", requirement: "nonText", use: "Rules that carry meaning" },
  { foreground: "--color-rule", background: "--color-surface", requirement: "nonText", use: "Rules that carry meaning in panels" },
  { foreground: "--color-rule-subtle", background: "--color-bg", requirement: "decorative", use: "Decorative section rules (exempt)" },
  { foreground: "--print-text", background: "--print-paper", requirement: "text", use: "CV PDFs: text and links" },
  { foreground: "--print-text-muted", background: "--print-paper", requirement: "text", use: "CV PDFs: dates, labels, contact" },
  { foreground: "--print-rule", background: "--print-paper", requirement: "nonText", use: "CV PDFs: section rules" },
  { foreground: "--color-code-text", background: "--color-surface", requirement: "text", use: "Code: plain text and punctuation" },
  { foreground: "--color-code-comment", background: "--color-surface", requirement: "text", use: "Code: comments" },
  { foreground: "--color-code-keyword", background: "--color-surface", requirement: "text", use: "Code: keywords" },
  { foreground: "--color-code-string", background: "--color-surface", requirement: "text", use: "Code: strings" },
  { foreground: "--color-code-entity", background: "--color-surface", requirement: "text", use: "Code: types and functions" },
  { foreground: "--color-code-constant", background: "--color-surface", requirement: "text", use: "Code: numbers and constants" },
];

/** Reads the custom properties declared in the first `:root` block. */
export function readTokens(css: string = readFileSync(TOKENS_PATH, "utf8")): Map<string, string> {
  const root = css.match(/:root\s*\{([\s\S]*?)\n\}/);
  if (!root?.[1]) throw new Error("tokens.css has no :root block");
  const tokens = new Map<string, string>();
  for (const [, name, value] of root[1].matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) {
    if (name && value) tokens.set(name, value.trim());
  }
  return tokens;
}

/** Follows var() references until a hex colour is reached. */
export function resolveColour(tokens: Map<string, string>, name: string): string {
  const seen = new Set<string>();
  let current = name;
  for (;;) {
    if (seen.has(current)) throw new Error(`Circular reference at ${current}`);
    seen.add(current);
    const value = tokens.get(current);
    if (value === undefined) throw new Error(`Unknown token ${current}`);
    const ref = value.match(/^var\((--[\w-]+)\)$/);
    if (ref?.[1]) {
      current = ref[1];
      continue;
    }
    if (/^#[0-9a-f]{6}$/i.test(value)) return value.toLowerCase();
    throw new Error(`${name} resolves to ${value}, expected a 6-digit hex colour`);
  }
}

function relativeLuminance(hex: string): number {
  const channel = (offset: number): number => {
    const c = parseInt(hex.slice(offset, offset + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5);
}

export function contrastRatio(a: string, b: string): number {
  const [lighter, darker] = [relativeLuminance(a), relativeLuminance(b)].sort((x, y) => y - x) as [number, number];
  return (lighter + 0.05) / (darker + 0.05);
}

export interface Result extends Pair {
  foregroundHex: string;
  backgroundHex: string;
  ratio: number;
  passes: boolean;
}

export function evaluate(tokens: Map<string, string> = readTokens()): Result[] {
  return PAIRS.map((pair) => {
    const foregroundHex = resolveColour(tokens, pair.foreground);
    const backgroundHex = resolveColour(tokens, pair.background);
    const ratio = contrastRatio(foregroundHex, backgroundHex);
    // WCAG compares the unrounded ratio: 4.49:1 fails 4.5:1.
    return { ...pair, foregroundHex, backgroundHex, ratio, passes: ratio >= MINIMUM[pair.requirement] };
  });
}

const REQUIREMENT_LABEL: Record<Requirement, string> = {
  text: "4.5:1 text",
  nonText: "3:1 non-text",
  decorative: "none (decorative)",
};

export function markdownTable(results: Result[] = evaluate()): string {
  const rows = results.map(
    (r) =>
      `| \`${r.foreground}\` ${r.foregroundHex} | \`${r.background}\` ${r.backgroundHex} | ${r.use} | ${REQUIREMENT_LABEL[r.requirement]} | ${(Math.floor(r.ratio * 100) / 100).toFixed(2)}:1 | ${r.passes ? "pass" : "FAIL"} |`,
  );
  return [
    "| Foreground | Background | Used for | Minimum | Ratio | Result |",
    "| --- | --- | --- | --- | --- | --- |",
    ...rows,
  ].join("\n");
}

if (import.meta.url === `file://${process.argv[1]}`) {
  console.log(markdownTable());
}
