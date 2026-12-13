# AI tells and what to do instead

Each tell is a **default** that shipped because nobody decided otherwise. Single tells are weak evidence and many appear in human work too (§7), so read this as a list of defaults to replace, each with the decision the portfolio makes instead. Run it over every change before calling it done, and over every review.

The word lists are hard rules (r59, r60): a listed word in any text an agent writes or drafts, blog drafts included, is a finding. The visual tells are judgement calls, except where [checklist.md](checklist.md) marks the rule **H**.

## Visual

| Default | The portfolio's decision | Rule |
| --- | --- | --- |
| Indigo or purple accent; gradients on buttons, headlines or backgrounds | One moss accent for links and the current page, flat fills | r14, r21 |
| One sans (Inter, system-ui) for everything | Fraunces for display, Newsreader for text, JetBrains Mono for metadata, each with a fixed job | r7 |
| Centered hero, generic headline, three equal cards with line icons | A left-set positioning line naming role and stack, then selected work, then writing; sections sized by content | r2, r67 |
| Same radius and soft shadow on every surface | Radius per component role; elevation by a lighter surface | r17, §7 |
| Even sections, identical spacing everywhere | Deliberate rhythm: large headline, tight mono metadata | r6 |
| Fade-in on scroll for every section | Motion only for feedback, orientation or continuity | r22 |
| Emoji as icons or bullets; glassmorphism; 3D blobs | The seedling emoji as the site icon and nowhere else; flat ink surfaces | r54, §7 |
| Generated illustrations or photos, no real work shown | Real diagrams drawn in the site's style, real code, links to the repository | r67 |
| Bento grids; a dark hero section bolted onto a light page | One dark page throughout; layout from content | §7 |
| Rules, small caps and drop caps sprinkled for "editorial" flavour | Each device used only where it has a job | r6 |
| Skill bars with percentages, a wall of technology logos, "Hi, I'm Alex 👋" | The stack named in text, per project, with what was built in it | r54, r62 |
| Scaffold alt text, default social image, boilerplate meta description | Written per page; a preview image generated per page | r68 |

## English copy

**Banned words** (r59, §7): unlock, seamless(ly), elevate, supercharge, dive in, delve, journey (and "my coding journey"), empower, effortless(ly), revolutionize, tapestry, testament, crucial, pivotal, robust, game-changer, curated (unless a person curated it). For a portfolio, add: passionate, leverage (no source; a decision for this site). The research vocabulary list adds: underscore, showcasing, intricate, notably, fostering, ensuring, valuable insights.

**Banned patterns**, each with the replacement:

| Pattern | Write instead | Rule |
| --- | --- | --- |
| "serves as", "boasts", "features" | "is", "has" | §7 |
| "stands as", "plays a vital role", "setting the stage for" | The concrete fact | §7 |
| "not only … but also", "it's not X, it's Y" | One direct statement | §7 |
| Three-item lists and three-beat slogans by reflex | As many items as the facts | r61 |
| Em dashes as rhythm; bold for emphasis in running text | Commas, colons, periods; plain text | r55, §7 |
| -ing clauses claiming meaning ("highlighting its importance") | Cut the clause | §7 |
| Synonyms for one concept across pages | One term per concept | r49 |
| "Crafting elegant solutions", "Building the future, one line at a time" | A claim only Alex could make | r62 |
| "Let's build something together!", "Here's what you need to know", "Oops!" | Say the next step plainly | r48, r52, r53 |
| Superlatives and hedges ("highly skilled", "might be a great fit") | A concrete, checkable claim | r62, §7 |

In blog posts the punctuation and rhythm rows give way to Alex's voice (spaced hyphens, asides); the banned words and the other patterns still apply to agent drafts.

## German copy

Applies to the Impressum, the Datenschutzerklärung and the German CV.

**Banned words and phrases** (r60): „Entdecke …“ as a headline opener, „Tauche ein“, „nahtlos“, „Erlebe …“, „Hebe … auf das nächste Level“, „eine Vielzahl von“, „perfekt geeignet“, „optimal abgestimmt“, „revolutionieren“, „optimiert“, „umfassend“, „zuverlässig“ as filler, „nicht nur …, sondern auch“, „mehr als nur …“, „mehr als ein X – es ist ein Y“, „nicht einfach X“.

**Banned patterns**, each with the replacement:

| Pattern | Write instead | Rule |
| --- | --- | --- |
| Em dashes (—) | En dash with spaces ( – ) or a comma | r55 |
| "…" or “…” | „…“ | r13 |
| Calqued English phrasing | What a German speaker would write in that document | r60, §7 |
| „Features“, „Content“, „Skills“ where German has a word | „Funktionen“, „Inhalte“, „Kenntnisse“ | r58 |
| du and Sie mixed on one page | Sie, or impersonal | r56 |
| Explaining why something matters | State the fact | §7 |

## What replaces the defaults

- Concrete nouns from the work: modules, endpoints, tests, ADRs, Spring, Elasticsearch, the sortation center.
- Short declarative sentences that end in a period.
- Real facts in every page and mockup: real project names, real dates, real links.
- A visible decision behind every value: a token name, a rule number, or a reason in the pull request.
