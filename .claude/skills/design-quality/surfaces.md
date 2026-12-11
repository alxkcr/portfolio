# Pages, metadata and the icon

What each page of the site needs on top of [visual.md](visual.md), [interaction.md](interaction.md) and [copy.md](copy.md). (rN) is rule N in `docs/research/ui-quality.md` section 9.

## Home

- The first screen states the role, the stack and what Alex is looking for (backend developer, Java and Spring, open to junior roles and apprenticeships), with links to the CV and to contact. It is set like the rest of the site, not as a centered hero (r2, r62, r67).
- Selected work comes before latest writing (r2).

## Work

- Each write-up follows problem → what was built → stack → what was learned, with links to the repository, ADRs and quick start ([copy.md](copy.md)).
- Diagrams are SVG drawn in the site's tokens and fonts, readable at 320 px, with alt text that says what they show (r16, r68).
- The Work index is a list a new project joins by adding one entry; its layout does not assume a fixed number of projects (r6).

## Writing

- Post pages show date, reading time and tags in the mono family; the body sits in the reading column (r7, r9).
- The drop cap marks the first paragraph of a post and nowhere else.
- Code blocks use token colors for highlighting and scroll sideways instead of wrapping or overflowing the page (r11, r15).
- Tag pages and the Writing index have an empty state ([interaction.md](interaction.md)).

## CV

- The HTML page is the source; the English and German PDFs are printed from it with the print stylesheet. A change to the CV checks the page and both PDFs (r45).
- The print stylesheet takes its values from tokens like every other style (r1).
- The contact block shows Hamburg, the email address, LinkedIn and GitHub. No street address, no phone number, on the page, in the PDFs or in the repository.

## Impressum and Datenschutzerklärung

- Written in German, linked from the footer as "Imprint" and "Privacy" ([copy-de.md](copy-de.md)).
- They use the same layout and tokens as every other page.

## 404

- Designed like any other page, with links back to Home and Writing ([interaction.md](interaction.md)).

## Metadata and previews

- Each page has its own title, meta description, canonical URL and social preview image; none is copied from another page or left at a default (r68).
- Preview images are generated per page at build time in the site's fonts and colors.
- Alt text is written per image and never starts with "image of" (r68).
- Nothing on any page requests a third-party origin: no font services, analytics or embedded trackers.

## Icon

- The circuit-vein leaf: one leaf, veins drawn as circuit traces ending in solder-point dots, monoline, in a token color.
- It stays legible at 16 px as a favicon and serves as the touch icon; check it at both sizes before merging a change to it.
