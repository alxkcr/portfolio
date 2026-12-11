/**
 * The Shiki theme for code blocks in posts. Every colour is a token from
 * tokens.css, so highlighting follows the palette and its contrast checks;
 * Shiki writes these var() references into each token's inline style.
 */
import type { ShikiConfig } from "astro";

type Theme = Exclude<NonNullable<ShikiConfig["theme"]>, string>;

const color = (role: string) => `var(--color-code-${role})`;

export const codeTheme: Theme = {
  name: "alexkuchar-tokens",
  type: "dark",
  colors: {
    "editor.foreground": color("text"),
    "editor.background": "var(--color-surface)",
  },
  tokenColors: [
    {
      scope: ["comment", "punctuation.definition.comment", "string.quoted.docstring.multi"],
      settings: { foreground: color("comment"), fontStyle: "italic" },
    },
    {
      scope: ["keyword", "storage.type", "storage.modifier", "variable.language", "punctuation.definition.annotation"],
      settings: { foreground: color("keyword") },
    },
    {
      scope: ["string", "string.quoted", "string.template", "string.regexp", "markup.inline.raw", "markup.fenced_code"],
      settings: { foreground: color("string") },
    },
    {
      scope: [
        "entity.name.function",
        "support.function",
        "meta.function-call",
        "entity.name.type",
        "entity.name.class",
        "support.class",
        "support.type",
        "entity.other.inherited-class",
        "storage.type.annotation",
        "entity.name.tag",
      ],
      settings: { foreground: color("entity") },
    },
    {
      scope: ["constant", "constant.numeric", "constant.language", "variable.other.constant", "entity.other.attribute-name"],
      settings: { foreground: color("constant") },
    },
  ],
};
