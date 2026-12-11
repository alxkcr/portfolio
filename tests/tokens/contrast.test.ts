import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { contrastRatio, evaluate, markdownTable } from "../../scripts/contrast.ts";

test("the ratio matches WCAG's reference values", () => {
  assert.equal(contrastRatio("#000000", "#ffffff"), 21);
  assert.equal(contrastRatio("#777777", "#ffffff").toFixed(2), "4.48");
});

test("every colour pair meets its WCAG 2.2 AA minimum", () => {
  const failures = evaluate().filter((r) => !r.passes);
  assert.deepEqual(
    failures.map((r) => `${r.foreground} on ${r.background}: ${r.ratio.toFixed(2)}:1`),
    [],
  );
});

test("docs/tokens.md records the current results", () => {
  const doc = readFileSync(new URL("../../docs/tokens.md", import.meta.url), "utf8");
  assert.ok(
    doc.includes(markdownTable()),
    "docs/tokens.md is out of date: run `npm run tokens:contrast` and paste the table",
  );
});
