# Visual design and motion

Rules for layout, type, color and motion. (rN) is rule N in `docs/research/ui-quality.md` section 9; "overridden" marks a rule the portfolio replaces, listed in the note at the top of the research.

## Layout and spacing

- Take every spacing, radius and size from the tokens stylesheet. Spacing steps are multiples of 4; layout and component spacing uses multiples of 8. A literal number in a style is a missing token: add the token or use an existing one (r1).
- Give each page one primary focus, placed first. Group secondary items and make them quieter through size, weight or color (r2).
- Leave room around links and controls so they are easy to hit and tell apart: about 12 px around a bordered control, about 24 px around one without a border (r4).
- Vary rhythm on purpose: a large headline, then tight metadata; a dense list, then an open section. Sections that all share one size and gap read as templated (r6).
- Use the editorial devices only for their job: a thin rule separates two sections that would otherwise run together; small caps label a group; the drop cap marks where a post begins; the narrow column carries reading text. If removing one loses nothing, remove it.
- Choose corner radius per component role, from tokens (§7 counter-moves).

## Typography

- Three families, each with a fixed job: Fraunces for display, Newsreader for reading text, JetBrains Mono for dates, tags, reading time, code and small labels. One family per paragraph; mono never carries running prose (r7, overridden).
- Fonts are self-hosted and subset to Latin plus German characters; nothing loads from a third-party font service.
- Sizes come from the named scale in tokens. Body text is at least 16 px; nothing goes below 11 px (r8).
- Body line height is 120–145% of the size. Reading text runs 45–90 characters per line (r9).
- At 200% zoom and at 320 px width nothing clips or overlaps, and nothing scrolls sideways except code blocks; rows reflow into stacked layouts (r11).
- Thin and light weights appear only at display sizes (r12).
- Curly quotes and apostrophes in typeset text: “…” and ’ in English, „…“ in German (r13).
- Show hierarchy with weight, size and color, and keep it intact when text grows (§1).

## Color

- One moss accent. It marks links and the current page in the navigation, and nothing else: no accent headings, buttons, borders or icons (r14, overridden).
- Text pairs reach 4.5:1, or 3:1 at 24 px (18.5 px bold) and above. Focus indicators, control boundaries and meaningful icons reach 3:1 against their neighbors. 4.49:1 fails (r15).
- Use color by role token (background, surface, text, muted text, accent, rule), never by hex value in a component (r14, r16).
- The site is dark only: an ink background (around #14130f) and paper text (around #e8e4da), not pure black and pure white. Each token has one value; there is no light theme, no `prefers-color-scheme` branch and no theme switch (r16, r20, overridden).
- Show elevation with a lighter surface, not a shadow (r17).
- Images with a white background (screenshots, third-party diagrams) are slightly dimmed so they do not glow; diagrams drawn for the site use the token colors instead (r18).
- Fills are flat. Accent, links, headings and backgrounds carry a single color (r21).
- Pair every color-coded state with a non-color cue: links in running text are underlined, the current page carries `aria-current` and a shape or weight change as well as the accent (r19).
- Syntax highlighting in code blocks uses colors from tokens, each pair at 4.5:1 against the code background (r15).

## Motion

- Every animation has a stated purpose: feedback, orientation or continuity. Motion without one comes out, including scroll-triggered reveals (r22).
- Durations come from tokens: about 100 ms for feedback such as a link hover, 200–300 ms for larger changes, 400 ms at most. Exits are shorter than entrances (r23).
- Entering motion decelerates, exiting motion accelerates; movement is never linear (r24). Material's standard curves are listed in §3.
- Opacity and color transitions settle without overshoot (r25).
- Under `prefers-reduced-motion: reduce`, every movement becomes a fade or an instant change. Write it as a CSS media query so it follows the setting live (r26, §3).
- Input works during every animation; nothing makes the reader wait for motion to finish (r27).
- Frequent interactions (link hovers, page navigation) get at most a short color change (r28, overridden).
