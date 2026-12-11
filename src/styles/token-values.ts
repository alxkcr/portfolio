/**
 * Reads token values out of tokens.css for code that runs in Node and cannot
 * use CSS custom properties: the contrast check, the icon and the preview
 * images. Node only; it reads the file from disk.
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const TOKENS_PATH = fileURLToPath(new URL("./tokens.css", import.meta.url));

/** The custom properties declared in the first `:root` block, as written. */
export function readTokens(css: string = readFileSync(TOKENS_PATH, "utf8")): Map<string, string> {
  const root = css.match(/:root\s*\{([\s\S]*?)\n\}/);
  if (!root?.[1]) throw new Error("tokens.css has no :root block");
  const tokens = new Map<string, string>();
  for (const [, name, value] of root[1].matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) {
    if (name && value) tokens.set(name, value.trim());
  }
  return tokens;
}

/** Follows var() references until a literal value is reached. */
export function resolveToken(tokens: Map<string, string>, name: string): string {
  const seen = new Set<string>();
  let current = name;
  for (;;) {
    if (seen.has(current)) throw new Error(`Circular reference at ${current}`);
    seen.add(current);
    const value = tokens.get(current);
    if (value === undefined) throw new Error(`Unknown token ${current}`);
    const ref = value.match(/^var\((--[\w-]+)\)$/);
    if (!ref?.[1]) return value;
    current = ref[1];
  }
}

/** A colour token as a lowercase 6-digit hex value. */
export function resolveColour(tokens: Map<string, string>, name: string): string {
  const value = resolveToken(tokens, name);
  if (/^#[0-9a-f]{6}$/i.test(value)) return value.toLowerCase();
  throw new Error(`${name} resolves to ${value}, expected a 6-digit hex colour`);
}

/** A length token in px: px as written, rem at the browser default of 16 px. */
export function resolvePx(tokens: Map<string, string>, name: string): number {
  const value = resolveToken(tokens, name);
  const match = value.match(/^(-?\d*\.?\d+)(px|rem)$/);
  if (!match?.[1]) throw new Error(`${name} resolves to ${value}, expected a px or rem length`);
  return Number(match[1]) * (match[2] === "rem" ? 16 : 1);
}

/** A unitless number token, such as a weight or a stroke width. */
export function resolveNumber(tokens: Map<string, string>, name: string): number {
  const value = resolveToken(tokens, name);
  const number = Number(value);
  if (value === "" || Number.isNaN(number)) throw new Error(`${name} resolves to ${value}, expected a number`);
  return number;
}

/** The first family named in a font-family token, without quotes. */
export function resolveFamily(tokens: Map<string, string>, name: string): string {
  const first = resolveToken(tokens, name).split(",")[0]?.trim().replace(/^["']|["']$/g, "");
  if (!first) throw new Error(`${name} names no font family`);
  return first;
}
