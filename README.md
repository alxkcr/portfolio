# alexkuchar.com

The personal site of Alex Kuchar, a backend developer working with Java and Spring. It is a static [Astro](https://astro.build) site, deployed to Cloudflare Pages from `main`.

## Run it

Needs Node 24 or later (`.nvmrc` pins the version CI uses).

```sh
npm install
npm run dev        # http://localhost:4321
```

The postal address on the Impressum and the Datenschutzerklärung is kept out of this repo. The build reads it from `IMPRINT_ADDRESS`, lines separated by ` | `, for example `IMPRINT_ADDRESS="c/o Adressservice GmbH | Musterweg 1 | 20095 Hamburg"`. Put it in a `.env` file (git-ignored) locally, and in the `IMPRINT_ADDRESS` GitHub Actions secret for deploys. Without it, both pages show marked placeholders.

## Check it

```sh
npm run check        # astro check: TypeScript (strict) and .astro files
npm run test:tokens  # token contrast and the no-raw-values rule
npx playwright install chromium   # once
npm run build        # static output in dist/, then the CV PDFs
npm run test:site    # Playwright against the built site
```

`astro build` also writes the favicon, `favicon.ico`, the touch icon and a link preview image for every built page (`dist/previews/`), drawn with Satori and resvg from the tokens (`src/images/`). `build` runs `astro build`, then `build:cv` (`scripts/cv-pdf.ts`), which prints the English and German CV pages to `dist/cv/alex-kuchar-cv.pdf` and `dist/cv/alex-kuchar-lebenslauf.pdf` with Playwright's Chromium. CI deploys this tested output, so Cloudflare never builds the site and needs no Chromium.

`test:site` serves `dist/` with `astro preview` and runs the suite in `tests/site/` against it: every page renders with the contact footer, axe finds no accessibility violations, no internal link is broken, no page requests another origin, every page has a unique title and description, a canonical URL on alexkuchar.com and a preview image that resolves, the icons resolve, the skip link and focus indicator work, nothing moves with reduced motion on, and nothing scrolls sideways at 320 px. It also checks the Writing index, post pages, tag pages and RSS feed, and builds the site from small fixture posts to confirm that an unknown tag or a missing field fails the build and that drafts appear nowhere. The page list is read from `dist/`, so new pages are covered without editing the tests. Build before you run it.

CI (`.github/workflows/ci.yml`) runs all of the above on every pull request and on pushes to `main`. It then uploads the tested `dist/` to Cloudflare Pages: `main` to production, pull requests to preview URLs. See [docs/deploy.md](docs/deploy.md) for the one-time setup.

## How it is put together

| Path | What it holds |
| --- | --- |
| `src/styles/tokens.css` | Every colour, type, spacing, radius and motion value, named by role. The only file with raw values. |
| `src/styles/fonts.css` | Self-hosted Fraunces, Newsreader and JetBrains Mono, Latin subset (covers German). |
| `src/layouts/Base.astro` | Page shell: head metadata (canonical URL, icons, link preview), skip link, header, main, footer. |
| `src/meta.ts` | The paths of the icon files and preview images, shared by the layout and the build step that draws them. |
| `src/icon/seedling.ts` | The seedling emoji icon: the emoji as text for the favicon, the Noto Emoji drawing for the other files. |
| `src/images/` | The build step that draws the icon files and each page's preview image. |
| `src/pages/` | One file per route. |
| `src/cv.ts` | The CV in English and German: one source for `/cv`, `/cv/de` and both PDFs. |
| `src/content/writing/` | Posts, one Markdown file each. |
| `src/writing/` | The Writing collection's schema, the fixed tag list, and helpers for published posts. |
| `docs/tokens.md` | Token reference and recorded WCAG contrast results. |
| `docs/bookshelf-plan.md` | Plan for a future Bookshelf section fed by Dogear. |

The design and copy rules live in the `design-quality` skill (`.claude/skills/design-quality/`). The spec is [issue #1](https://github.com/alxkcr/portfolio/issues/1).

## Write a post

Add `src/content/writing/<slug>.md`; the file name becomes the URL, `/writing/<slug>/`.

```md
---
title: "How this site was built"
description: "One or two sentences for the Writing index, the feed and link previews."
pubDate: 2026-12-11
updatedDate: 2026-12-20 # optional
tags: [engineering, web]
draft: true # optional; drafts show in `npm run dev` and nowhere in the build
---
```

Tags come from the fixed list in `src/writing/tags.ts` (`engineering`, `ai-workflow`, `java`, `web`). An unknown tag or a missing title, description, date or tag fails the build.

## Licence

The code is MIT-licensed. The written content (posts, Work write-ups, About, the CV and the site's copy) is © Alex Kuchar, all rights reserved. See [LICENSE](LICENSE) for what falls under which. The seedling artwork in `src/icon/seedling.ts` is from [Noto Emoji](https://github.com/googlefonts/noto-emoji), © Google LLC, under the Apache License 2.0.
