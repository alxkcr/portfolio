---
name: design-quality
description: "The alexkuchar.com portfolio's design and copy standard: visual design, motion, accessibility, page states, metadata, interface text, Work write-ups, About, the CV, and the German legal pages. Use for any UI work on the site, for writing or drafting any text on it (blog drafts included), and for reviewing changes that touch them."
---

# Design quality

The portfolio is itself a work sample: it should look and read like something a person designed on purpose. Most tells of generated UI are **defaults**: a value nobody chose (an indigo accent, one sans for everything, a centered hero over three cards, "Elevate your career"). Every rule here replaces a default with a decision. When you notice you are reaching for a default, stop and make the decision.

Rule numbers such as (r14) point to section 9 of `docs/research/ui-quality.md`; (§3) points to a research section. The research holds the sources. It was written for Dogear, an app; where a rule here differs from the research, this skill wins, and the note at the top of the research lists every override. The spec is issue #1.

## Direction

- Dark only, no theme switch: an ink background with paper text, never pure black or pure white (r20, overridden).
- Three families, each with one job: a serif for display (Fraunces), a serif for text (Newsreader), a mono for metadata such as dates, tags, code and small labels (JetBrains Mono) (r7, overridden).
- One moss accent, for links and the current page only (r14, overridden).
- The icon is a single leaf whose veins are circuit traces with solder-point dots, monoline, legible at favicon size.
- Every color, type, spacing, radius and duration value comes from the one tokens stylesheet; a raw hex or px value in a component is a finding (r1, r8, r23).
- Editorial devices appear only where they have a job: thin rules between sections, small-caps labels, a drop cap on a post's first paragraph, a narrow reading column. Used as decoration, each one is a default (r6).

## Building UI

1. Read the reference for each surface you touch:
   - [visual.md](visual.md): any page or component. Layout, type, color, motion.
   - [interaction.md](interaction.md): navigation, links, listings, empty states, and the accessibility baseline.
   - [surfaces.md](surfaces.md): what each page needs: Home, Work, Writing, CV, legal pages, 404, metadata and the icon.
   - [copy.md](copy.md): interface text, Work write-ups, About and the CV, plus the rules for blog posts. [copy-de.md](copy-de.md) as well for the Impressum, the Datenschutzerklärung and the German CV.
   - [ai-tells.md](ai-tells.md): every time, before you call the work done.
2. Design every state a page can reach up front: content, empty listing, and the 404 for a missing route (r32).
3. When you change the CV, change the English and German content in the same change (r49).
4. Walk [checklist.md](checklist.md). The work is done when every applicable item passes and the pull request carries screenshots of each changed page at 320 px and desktop width (r45).

## Reviewing UI changes

Reviews of a diff that touches the site's pages, components, styles or content add a **Design** axis next to Standards and Spec.

1. Read the diff and the pull request's screenshots. Missing screenshots of a changed page is a finding (r45).
2. Walk every item of [checklist.md](checklist.md) against the diff; read the reference file behind any item that applies.
3. Report each finding with file and line, the rule number, and the change that fixes it. Mark it **hard** (tokens, accessibility baseline, contrast, banned words, private data) or **judgement** (visual tells and rhythm, which are heuristics per §7).
