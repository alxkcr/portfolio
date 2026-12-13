/**
 * The link preview of a page: a card in the site's colours and fonts with the
 * seedling, the site name, the page title and its description, drawn with Satori
 * and rasterised to PNG. Every value comes from tokens.css.
 */
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { Resvg } from "@resvg/resvg-js";
import satori, { type Font, type FontWeight } from "satori";
import { seedlingSvg } from "../icon/seedling.ts";
import { PREVIEW_SIZE } from "../meta.ts";
import { SITE_URL } from "../site.ts";
import { readTokens, resolveColor, resolveFamily, resolveNumber, resolvePx, resolveToken } from "../styles/token-values.ts";

export interface PreviewContent {
  title: string;
  description: string;
  /** Language of the title and description, so Satori breaks and hyphenates them correctly. */
  lang: string;
}

const require = createRequire(import.meta.url);

/**
 * Satori reads TTF, OTF and WOFF, not the WOFF2 variable fonts the pages use,
 * so the cards use the static WOFF cuts of the same families. Latin covers
 * German.
 */
function fontFile(path: string): Buffer {
  return readFileSync(require.resolve(path));
}

/** An `em` token (tracking) as px at the given font size. */
function emToPx(value: string, fontSize: number): number {
  const match = value.match(/^(-?\d*\.?\d+)em$/);
  if (!match?.[1]) throw new Error(`Expected an em value, got ${value}`);
  return Number(match[1]) * fontSize;
}

/** An element in the shape Satori reads (that of a React element), without needing React. */
type CardElement = { type: string; props: Record<string, unknown> };

function element(type: string, style: Record<string, unknown>, children?: unknown, attributes: Record<string, unknown> = {}): CardElement {
  return { type, props: { style, children, ...attributes } };
}

/** Creates a renderer that draws preview PNGs; fonts and tokens are read once. */
export function createPreviewRenderer(tokens: Map<string, string> = readTokens()): (content: PreviewContent) => Promise<Buffer> {
  const { width, height } = PREVIEW_SIZE;
  const margin = resolvePx(tokens, "--preview-margin");
  const contentWidth = width - 2 * margin;
  const iconSize = resolvePx(tokens, "--preview-icon");
  const labelSize = resolvePx(tokens, "--preview-text-label");
  const titleSize = resolvePx(tokens, "--preview-text-title");
  const descriptionSize = resolvePx(tokens, "--preview-text-description");
  const gap = resolvePx(tokens, "--preview-gap");
  const gapInline = resolvePx(tokens, "--preview-gap-inline");

  const display = resolveFamily(tokens, "--font-display");
  const text = resolveFamily(tokens, "--font-text");
  const mono = resolveFamily(tokens, "--font-mono");
  const light = resolveNumber(tokens, "--weight-light") as FontWeight;
  const regular = resolveNumber(tokens, "--weight-regular") as FontWeight;

  const fonts: Font[] = [
    { name: display, data: fontFile(`@fontsource/fraunces/files/fraunces-latin-${light}-normal.woff`), weight: light, style: "normal" },
    { name: text, data: fontFile(`@fontsource/newsreader/files/newsreader-latin-${regular}-normal.woff`), weight: regular, style: "normal" },
    { name: mono, data: fontFile(`@fontsource/jetbrains-mono/files/jetbrains-mono-latin-${regular}-normal.woff`), weight: regular, style: "normal" },
  ];

  const seedling = seedlingSvg({
    color: resolveColor(tokens, "--color-icon"),
    stroke: resolveNumber(tokens, "--stroke-icon"),
    size: iconSize,
  });
  const iconSrc = `data:image/svg+xml;base64,${Buffer.from(seedling).toString("base64")}`;

  const color = {
    bg: resolveColor(tokens, "--color-bg"),
    text: resolveColor(tokens, "--color-text"),
    muted: resolveColor(tokens, "--color-text-muted"),
    rule: resolveColor(tokens, "--color-rule-subtle"),
  };

  return async ({ title, description, lang }) => {
    const card = element(
      "div",
      {
        width,
        height,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: margin,
        boxSizing: "border-box",
        backgroundColor: color.bg,
      },
      [
        element(
          "div",
          {
            display: "flex",
            width: contentWidth,
            alignItems: "center",
            gap: gapInline,
            paddingBottom: gap,
            borderBottom: `${resolveToken(tokens, "--border-hairline")} solid ${color.rule}`,
          },
          [
            element("img", { width: iconSize, height: iconSize }, undefined, { src: iconSrc, width: iconSize, height: iconSize }),
            element(
              "div",
              {
                fontFamily: mono,
                fontSize: labelSize,
                letterSpacing: emToPx(resolveToken(tokens, "--tracking-label"), labelSize),
                color: color.text,
              },
              // Uppercased here: Satori's text-transform fails on some locales.
              new URL(SITE_URL).host.toUpperCase(),
            ),
          ],
        ),
        element("div", { display: "flex", flexDirection: "column", gap, width: contentWidth }, [
          element(
            "div",
            {
              fontFamily: display,
              fontWeight: light,
              fontSize: titleSize,
              lineHeight: Number(resolveToken(tokens, "--leading-display")),
              letterSpacing: emToPx(resolveToken(tokens, "--tracking-display"), titleSize),
              color: color.text,
              display: "block",
              lineClamp: 2,
            },
            title,
          ),
          element(
            "div",
            {
              fontFamily: text,
              fontWeight: regular,
              fontSize: descriptionSize,
              lineHeight: Number(resolveToken(tokens, "--leading-body")),
              color: color.muted,
              display: "block",
              lineClamp: 3,
            },
            description,
          ),
        ]),
      ],
      { lang },
    );

    // Satori types its input as a React node; CardElement is that shape without React.
    const svg = await satori(card as unknown as Parameters<typeof satori>[0], { width, height, fonts });
    return new Resvg(svg, { fitTo: { mode: "width", value: width } }).render().asPng();
  };
}
