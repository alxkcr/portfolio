# Copy

Rules for the site's English text. German rules are in [copy-de.md](copy-de.md); banned words and phrases are in [ai-tells.md](ai-tells.md). (rN) is rule N in `docs/research/ui-quality.md` section 9.

## Where these rules apply

| Text | Rules |
| --- | --- |
| Interface text: navigation, headings, labels, links, empty states, the 404, metadata, alt text | Everything in this file |
| Work write-ups, About, the CV | Everything in this file |
| Blog posts in Writing | Alex's voice (below). The interface rules do not apply; the banned-word list in [ai-tells.md](ai-tells.md) applies to anything an agent drafts |

## Voice

Plain and specific, like a careful engineer's notes: it names the stack, the modules, the tests and the decisions, and says exactly what was built and what is not done yet. It states facts in short sentences and lets the work make the case; it never sells (§6, r62).

## Rules

- **Links name the result or the destination**: "Read the Dogear write-up", "Download CV (PDF, English)", "View the repository". Not "Click here", "Learn more" or "Check it out" (r48).
- **One term per concept.** A post is always a post, a write-up always a write-up, Dogear's terms match its README. Use `GLOSSARY.md` terms where it defines them (r49).
- **Sentence case** for all English text: headings, navigation, labels, link text (r50).
- **Name things directly**: "Work", "Writing", "About", not "My work" or "Check out my projects". Interface text uses no "we"; About and write-ups speak as "I", because one person did the work (r51).
- **Errors and missing pages say what happened and where to go**, without jokes: “This page doesn’t exist. Go to the home page or browse the writing.” (r52).
- **Periods, not exclamation marks** (r53).
- **Words, not emoji**, in text, links, headings and lists (r54).
- **Commas, colons and periods carry the sentence.** At most one em dash per page (r55).
- **Lists have as many items as the facts**: two, four or five are fine. Headlines make one claim, not a three-beat slogan (r61).
- **Claims only Alex could make.** Every headline and description names something concrete: Java and Spring, the backend, Dogear's modules and tests, the move from logistics to software. If it would fit any developer's portfolio, rewrite it (r62, overridden).
- **Honest status.** Say what is not done: Dogear's API is not deployed yet, Alex is looking for a first developer role. No claim the reader cannot check against the repo, the ADRs or the CV (r62).
- **Curly quotes** in typeset text: “…” and ’ (r13).
- **The reader's language, not the tooling's**: no HTTP status codes or build errors in visible text (§6).

## Work write-ups

Each write-up follows the same shape: the problem, what was built, the stack, and what was learned or the outcome. Link every claim that can be checked (repository, ADRs, quick start). Diagrams are redrawn in the site's style, with alt text that states what they show (r68).

## About and the CV

- About tells the path from logistics to software in plain sentences, first person, with dates and places where they help.
- The CV is terse: one line per fact, a verb or noun first, no adjectives that grade Alex ("passionate", "highly motivated"). Job titles stay exact (FC Associate; the English CV spells out Fulfillment Center Associate).
- The public CV and every page carry no street address and no phone number. This is a hard rule.

## Blog posts

Posts are written in Alex's own voice: first person, conversational, parenthetical asides, ellipses for pauses, spaced hyphens as dashes, humour. Keep that voice when editing a post, and leave its punctuation and asides alone.

When an agent drafts a post:

- Write in that voice, and keep the facts as concrete as the rest of the site.
- Every word on the banned lists in [ai-tells.md](ai-tells.md) is a finding, as are the banned patterns.
- Mark the post as a draft (`draft: true`) for Alex to review; nothing is published in Alex's name without Alex's approval.

## Examples

| Situation | Write |
| --- | --- |
| Home positioning line | “Backend developer, Java and Spring. Night shifts in logistics in Hamburg; open to junior roles and apprenticeships.” |
| Empty tag page | “No posts with this tag yet.” + “See all writing” |
| CV download links | “CV (PDF, English)”, “Lebenslauf (PDF, Deutsch)” |
| Write-up status line | “The API is not deployed yet. The repository has a quick start for running it locally.” |
| 404 | “This page doesn’t exist.” + “Go to the home page” |

The examples show the rules; they are not approved strings. Write each string for its page.
