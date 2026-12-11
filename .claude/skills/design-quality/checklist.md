# Review checklist

One line per rule; the reference file named in each heading holds the detail. (rN) is rule N in `docs/research/ui-quality.md` section 9. Mark each item pass, fail or not applicable. **H** marks a hard rule; the rest are judgement calls.

## Evidence

- [ ] **H** Screenshots of each changed page at 320 px and desktop width; for CV changes, both PDFs checked (r45)
- [ ] **H** One changed page checked with a screen reader, at 200% zoom, with reduced motion and in grayscale (r46)

## Visual ([visual.md](visual.md))

- [ ] **H** Every color, type, spacing, radius and duration value comes from the tokens stylesheet; no raw hex or px in a component; spacing on the 4/8 grid (r1, r8, r23)
- [ ] One primary focus per page, secondary items quieter (r2)
- [ ] About 12 px around bordered controls, 24 px around others (r4)
- [ ] Deliberate rhythm, not uniform sections; editorial devices only where they have a job (r6)
- [ ] **H** Three families with fixed jobs: Fraunces display, Newsreader text, JetBrains Mono metadata; fonts self-hosted (r7)
- [ ] **H** Body at least 16 px, nothing under 11 px; line height 120–145%; reading column 45–90 characters (r8, r9)
- [ ] Thin weights only at display sizes (r12)
- [ ] **H** 200% zoom and 320 px width without clipping or sideways scroll outside code blocks (r11)
- [ ] **H** Accent only on links and the current page (r14)
- [ ] **H** Contrast 4.5:1 text, 3:1 large text, focus and controls, code highlighting included (r15)
- [ ] **H** Dark only: one value per token, no light theme or theme switch; elevation by lighter surface (r16, r17)
- [ ] Ink background and paper text, not pure black and white; flat fills; white-background images dimmed (r18, r20, r21)

## Motion ([visual.md](visual.md))

- [ ] Each animation has a purpose; frequent interactions get at most a short color change (r22, r28)
- [ ] Durations 100–400 ms, exits shorter; decelerate in, accelerate out; no overshoot (r23, r24, r25)
- [ ] **H** `prefers-reduced-motion` turns movement into fades or instant changes (r26)
- [ ] **H** Input works during animation (r27)

## Interaction and accessibility ([interaction.md](interaction.md))

- [ ] **H** Targets at least 24×24 CSS px, 44 for primary controls (r30)
- [ ] **H** Every state designed: empty listings and the 404 (r32, r34)
- [ ] **H** Skip link, landmarks, one `h1`, headings in order, visible focus (§5)
- [ ] **H** Current page marked with `aria-current`, the accent and a non-color cue (r14, r19)
- [ ] **H** Every link and control has a name stating purpose; link text makes sense out of context; decoration hidden (r44)
- [ ] **H** No meaning by color alone; links in running text underlined (r19)
- [ ] **H** German pages set `lang="de"` (§5)

## Pages ([surfaces.md](surfaces.md))

- [ ] Home states role, stack and what Alex is looking for first; work before writing (r2, r62)
- [ ] Work write-ups follow problem, what was built, stack, what was learned, with links to check the claims
- [ ] **H** Unique title, meta description, canonical URL and preview image per page; alt text written per image (r68)
- [ ] **H** No street address or phone number on any page, PDF or committed file
- [ ] **H** No request to a third-party origin
- [ ] Icon legible at 16 px

## Copy ([copy.md](copy.md), [copy-de.md](copy-de.md))

- [ ] Links name the result or destination (r48)
- [ ] One term per concept, matching `GLOSSARY.md` where it exists (r49)
- [ ] Sentence case; no "we" in interface text (r50, r51)
- [ ] The 404 and empty states say what happened and where to go (r52)
- [ ] **H** No exclamation marks, no emoji outside blog posts (r53, r54)
- [ ] **H** Curly quotes in English, „…“ in German (r13)
- [ ] **H** German pages: Sie or impersonal, never mixed; no em dashes; Durchkopplung (r55, r56, r58)
- [ ] German text fits at 320 px and in the printed PDF (r57)
- [ ] Claims only Alex could make; honest status; no reflexive triplets (r61, r62)
- [ ] Agent-drafted blog posts are marked as drafts

## AI tells ([ai-tells.md](ai-tells.md))

- [ ] **H** No word from the English or German banned lists, in any text an agent wrote, blog drafts included (r59, r60)
- [ ] No visual default from the table left in place (r21, r67, §7)
