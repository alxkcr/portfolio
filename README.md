# alexkuchar.com

The personal site of Alex Kuchar, a backend developer working with Java and Spring. It is a static [Astro](https://astro.build) site, deployed to Cloudflare Pages from `main`.

## Run it

Needs Node 24 or later (`.nvmrc` pins the version CI uses).

```sh
npm install
npm run dev        # http://localhost:4321
```

## Check it

```sh
npm run check        # astro check: TypeScript (strict) and .astro files
npm run test:tokens  # token contrast and the no-raw-values rule
npx playwright install chromium   # once
npm run build        # static output in dist/, then the CV PDFs
npm run test:site    # Playwright against the built site
```

`build` runs `astro build`, then `build:cv` (`scripts/cv-pdf.ts`), which prints the English and German CV pages to `dist/cv/alex-kuchar-cv.pdf` and `dist/cv/alex-kuchar-lebenslauf.pdf` with Playwright's Chromium. A host that builds the site therefore needs Chromium too.

`test:site` serves `dist/` with `astro preview` and runs the suite in `tests/site/` against it: every page renders with the contact footer, axe finds no accessibility violations, no internal link is broken, no page requests another origin, the skip link and focus indicator work, nothing moves with reduced motion on, and nothing scrolls sideways at 320 px. The page list is read from `dist/`, so new pages are covered without editing the tests. Build before you run it.

CI (`.github/workflows/ci.yml`) runs all of the above on every pull request and on pushes to `main`.

## How it is put together

| Path | What it holds |
| --- | --- |
| `src/styles/tokens.css` | Every colour, type, spacing, radius and motion value, named by role. The only file with raw values. |
| `src/styles/fonts.css` | Self-hosted Fraunces, Newsreader and JetBrains Mono, Latin subset (covers German). |
| `src/layouts/Base.astro` | Page shell: skip link, header, main, footer. |
| `src/pages/` | One file per route. |
| `src/cv.ts` | The CV in English and German: one source for `/cv`, `/cv/de` and both PDFs. |
| `docs/tokens.md` | Token reference and recorded WCAG contrast results. |
| `docs/bookshelf-plan.md` | Plan for a future Bookshelf section fed by Dogear. |

The design and copy rules live in the `design-quality` skill (`.claude/skills/design-quality/`). The spec is [issue #1](https://github.com/alxkcr/portfolio/issues/1).

## Licence

The code is MIT-licensed. The written content (posts, Work write-ups, About, the CV and the site's copy) is © Alex Kuchar, all rights reserved. See [LICENSE](LICENSE) for what falls under which.
