---
title: alexkuchar.com
summary: This site. A static Astro site with every design value in one tokens file, tested in a browser against the built output.
order: 2
stack: [Astro, TypeScript, Playwright, axe-core, Cloudflare Pages]
links:
  repo: https://github.com/alxkcr/portfolio
reviewed: false
post: how-this-site-was-built
---

## The problem

I have no professional software experience to point to yet. Dogear is the strongest evidence of what I can do, but it is a repository a hiring manager has to dig through. I needed one place that explains it, holds my CV and has room for writing about how I work.

## What I built

A static Astro site with no server runtime and no analytics. Every color, type size, spacing, radius and duration lives in one tokens file. One test fails if a raw value appears in any other stylesheet, and another checks every color pair against the WCAG 2.2 AA contrast minimums. The fonts are self-hosted, so no page makes a request to another site.

The other tests drive the built site in a browser with Playwright. They read the list of pages from the build output, so a new page is covered without editing a test. Every page has to pass an axe accessibility scan, have no broken internal links, make no request to another origin, have a working skip link and a visible focus indicator, stay still with reduced motion on, and fit a 320 px screen without scrolling sideways.

## Stack

Astro, TypeScript in strict mode, Playwright with axe-core, GitHub Actions for CI and Cloudflare Pages for hosting. The fonts are Fraunces, Newsreader and JetBrains Mono, served from the site itself.

## Outcome

The site is still being built, one GitHub issue at a time, and the code is public in the [portfolio repository](https://github.com/alxkcr/portfolio).
