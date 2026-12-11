# Interaction, states and accessibility

(rN) is rule N in `docs/research/ui-quality.md` section 9; the verification table is in its section 5 (the Web column applies).

## States

The site is static, so pages do not load data at runtime. The states that remain are designed like any other page (r32, overridden).

- **Empty.** A listing with nothing in it (Writing before the first published post, a tag with no posts) says what belongs here and links to where the reader can go instead (r34, overridden).
- **Missing.** An unknown URL renders the designed 404 page: it says the page does not exist and links back to Home and Writing (§4, r52).
- **Downloads.** A link to a file names the file type and language, such as "CV (PDF, English)", so the reader knows what opens (r48).

## Navigation

- Every page has a skip link as the first focusable element, landmarks (`header`, `nav`, `main`, `footer`), one `h1`, and headings in order (§5, WCAG 1.3.1, 2.4.1).
- The current page in the navigation carries `aria-current="page"`, the accent, and a non-color cue (r14, r19).
- Focus is always visible: a focus ring from tokens that reaches 3:1 against the background (r15, WCAG 2.4.7).
- Link text names the destination and makes sense out of context; two links with the same text go to the same place (r44, WCAG 2.4.4).
- The footer on every page links email, GitHub, LinkedIn, RSS, Imprint and Privacy.

## Accessibility baseline

| Requirement | Rule | How to check |
| --- | --- | --- |
| WCAG 2.2 AA contrast | r15 | Contrast checker on every token pair; the axe scan in CI |
| 200% zoom and 320 px reflow without clipping | r11 | Browser zoom to 200%; viewport at 320 CSS px |
| Accessible name on every link and control | r44 | Screen reader (VoiceOver on macOS) and the axe scan |
| Targets at least 24×24 CSS px, 44 for primary controls | r30 | Inspect computed sizes, including padding |
| Reduced motion becomes a fade | r26 | Emulate `prefers-reduced-motion: reduce` in devtools |
| No meaning by color alone | r19 | Grayscale filter |

- Names state purpose and result, not the control type ("Download CV (PDF, English)", not "Download button"). Decorative images and ornaments are hidden from assistive technology, and a drop cap still reads as part of its word; meaningful images such as the architecture diagram have alt text that says what the diagram shows (r44, r68).
- Small icon links meet the target size through padding, not through a larger icon (r30).
- Each German page sets `lang="de"` on `html`; a German passage inside an English page is marked with `lang="de"` (§5, WCAG 3.1.2).
- Before merge, check one changed page with a screen reader, at 200% zoom, with reduced motion and in grayscale (r46).
