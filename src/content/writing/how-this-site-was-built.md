---
title: "How this site was built"
description: "The decisions behind alexkuchar.com: a static Astro site, a dark design from one tokens file, tests that only look at the built site, a CV printed from its own HTML, no analytics, and the AI agents I planned it with."
pubDate: 2026-12-11
tags: [engineering, web]
draft: false
---

I have no professional software experience to point to yet. What I do have is Dogear - a book-tracking API I've been building in Java and Spring - and a GitHub repo that a hiring manager would have to dig through to appreciate it (and honestly, who has time for that). On top of that, my CV was German-only and described Dogear in terms that were already out of date, and I had nowhere to write about how I actually work.

So… I built this site. This post walks through the decisions behind it, and the reasons for each one. If you're about to interview me: hi, these are all fair game.

Why now? Because I'm applying for junior developer roles and apprenticeships right now, and "here's my GitHub" wasn't cutting it. It went from spec to a working site in about a day - the planning did most of the heavy lifting up front. Fun fact: while I was building this site, I was building Dogear too. Like, both at the same time.

## Static, because there's nothing to run

The site is built with [Astro](https://astro.build) and comes out as plain static files: HTML, CSS, fonts, an RSS feed and two PDFs. No server runtime, no database. Posts are Markdown files in the repo, so writing one means adding a file and pushing a commit - no CMS and no admin panel (which also means no password for me to forget).

Astro checks every post against a schema when it builds. A post needs a title, a description, a date and at least one tag, and tags come from a fixed list in the code:

```ts
export const TAGS = ["engineering", "ai-workflow", "java", "web"] as const;
```

Use a tag that isn't on the list and the build fails. Sounds strict for a personal blog… but the alternative is ending up with `java`, `Java` and `java-spring` about three posts in.

Drafts (this post was one, for a while) show up when I run the site on my own machine and nowhere in the real build: not on the Writing page, not on a tag page, not in the RSS feed.

Hosting is Cloudflare Pages, with a twist: Cloudflare never builds the site. CI builds it, runs every test against that build, and only then uploads the exact files it tested. A push to `main` goes live, and every pull request gets its own preview URL.

## Dark, editorial, and every value in one file

The goal was a site that looks like somebody designed it on purpose, rather than a template with my name swapped in.

Part of that is books. I read a lot (Dogear is literally a book tracker), so I wanted the site to feel like a page from a book rather than yet another SaaS landing page.

So it's dark only: an ink background (`#14130f`) with paper-coloured text (`#e8e4da`), never pure black or pure white. No light mode, no theme switch. There's exactly one accent colour, a muted moss green, and it means one thing: this is a link (or the page you're on). Even the focus ring around a selected link is paper rather than moss, so the green never starts meaning two things.

Every colour, font size, spacing step, radius and animation duration lives in one file, `tokens.css`, named by what it's for (`--color-text-muted`, `--space-section`) instead of what it looks like. Everything else uses those names. And since nobody remembers a rule like that forever… there's a test for it. It scans every other stylesheet and fails if it finds a raw hex colour or a pixel value. A second test checks every text and background pair against the WCAG 2.2 AA contrast minimums, and also fails if the contrast table in the docs no longer matches the actual colours.

The editorial bits each have a job. Thin rules separate sections. The first paragraph of a post opens with a drop cap (look up). The reading column is about 70 characters wide - and yes, there's a test that measures a paragraph on a wide screen and fails if it averages outside 45 to 90 characters per line.

## All serif (well, almost)

Instead of one sans-serif for everything, the site uses three fonts, each with one job:

- Fraunces for headlines
- Newsreader for the text you're reading right now
- JetBrains Mono for dates, tags, code and small labels

So that's two serifs and a mono. Calling it "all serif" is a slight stretch… but the mono only ever shows up for metadata and code, so I'm counting it.

Why serif at all? Same reason as the dark design, really: books are set in serif, and I wanted reading here to feel like reading one.

All three are self-hosted. The font files come from the Fontsource packages, get bundled into the build and are served from alexkuchar.com itself - no Google Fonts. That way, opening a page here doesn't tell anyone else that you did. There's a test for that too: it loads every page and fails if the browser makes a single request to another origin.

One small detail: the fonts are cut down to the Latin character set, which covers the German ä, ö, ü and ß… except the capital ẞ, which lives in a different file. So each font has a second, tiny entry just for that one letter, and your browser only downloads it on a page that actually uses it.

## One test seam: the built site

There are no unit tests for components or helpers. The site is basically "content goes in, HTML comes out", so the HTML that comes out is what gets tested. CI builds the site, serves the output and drives it with Playwright in a real browser. The list of pages is read from the build output, so a new page is covered by every check the moment it exists - I don't have to remember to add it anywhere.

Every page has to:

- pass an axe accessibility scan with no violations
- have no broken internal links
- make no requests to other sites
- have a working skip link and a visible focus indicator
- stay still when reduced motion is turned on
- fit a 320 px wide screen without scrolling sideways

Some rules are about the build itself, so a few tests build the site from tiny fixture posts: one with a tag that isn't on the list and one with a missing field (both builds have to fail), and one draft (which has to appear nowhere in the output).

(Full disclosure: there are two small exceptions. The token checks are plain Node tests that read the stylesheet directly - you don't need a browser to spot a stray hex value. And one test makes sure the patterns the CV tests use to look for a phone number or a street address actually catch a made-up one.)

Dogear's API tests follow the same idea: they run the whole application against real PostgreSQL, Elasticsearch and friends in Testcontainers, instead of poking at its insides.

## The CV is a web page first

Keeping an English PDF and a German PDF in sync by hand is how two versions of one CV end up saying different things. So the CV exists once in the repo, in English and German side by side. That one source renders the [/cv](/cv/) and [/cv/de](/cv/de/) pages, and after the site is built, a small script opens both pages in Playwright's Chromium and prints them to PDF. A print stylesheet does the rest: A4 pages, ink on white instead of the dark screen design, with its own small set of print tokens.

The side effect is that building the site needs a browser, too - one more reason CI does the building and Cloudflare only gets the finished files. A slightly odd requirement for a static site… but a fair trade for never fixing the same typo twice.

Tests check that the CV page links both PDFs, that each PDF has every section of the CV, and that neither the pages nor the PDFs contain a phone number or a street address. Those stay off the public CV, and the original CV with my home address on it is in `.gitignore`, so it never ends up in the public repo.

## No analytics

There are no analytics on this site. No cookies, no tracking scripts.

Why? Honestly… because I hate implementing cookie banners. Tedious, annoying, and nobody has ever enjoyed clicking one either.

The [privacy policy](/datenschutz/) says the same thing (in German, since it's written for German law): the hosting provider's server logs and the emails you send me, and that's it.

## Planned with agents, built with agents

Now the part an interviewer will probably ask about: a lot of the code here was written by AI agents. They didn't start from a blank prompt, though. It went roughly like this:

1. Grilling. Before anything was built, an agent questioned me about the plan, one decision at a time, until every open question had an answer.
2. A spec. The agent turned the answers into one GitHub issue: the problem, 51 user stories, the decisions on platform, design, content, CV and testing, and a list of what's out of scope (comments, a newsletter, search, analytics and a light mode, among others).
3. Tokens. The exact colours, type sizes and spacing were worked out as their own step, contrast checked, before any page used them.
4. Tickets. The agent split the spec into 13 issues, each a thin slice that can be built and tested on its own: the design tokens, a walking skeleton with CI, the Writing section, the CV and so on. It labelled each one for an agent or for me, and I approved the labels - connecting Cloudflare and the domain is mine, since that happens in a dashboard.

Fair warning: the grilling goes deep. Sometimes way too deep… some sessions ran past 80 questions about a single project. But I get why. It's like spending hours drawing a mind map of the whole project, except it takes minutes.

From there, agents picked up tickets in parallel, each on its own branch, and most branches got a code review before they were merged: one pass against the repo's standards and one against what the ticket and the spec actually asked for. You can see it in the git history… quite a few commits are some version of "address review findings".

The other guardrail is a design-quality skill: written rules that every agent follows when it touches the site, adapted from the one in Dogear. Next to the rules for design and copy, it has a list of words that give generated text away - any of them showing up in a draft counts as a finding.

And nothing an agent drafts goes out under my name before I've read it. The Dogear write-up, the About page and this post all started as drafts.

## What's next

A Bookshelf page, eventually: what I'm reading, pulled from Dogear when the site builds and refreshed every night. The plan is already written down in the repo… the API it needs doesn't exist yet. One thing at a time.

The code is public in the [portfolio repository](https://github.com/alxkcr/portfolio), if you want to look around.
