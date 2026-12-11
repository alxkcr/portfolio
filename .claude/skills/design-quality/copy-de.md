# German copy

The site is in English. German appears in three places only: the Impressum, the Datenschutzerklärung and the German CV. These rules cover those three; everything in [copy.md](copy.md) that is not about English applies as well. (rN) is rule N in `docs/research/ui-quality.md` section 9.

## Rules

- **Register.** The Impressum and the Datenschutzerklärung are formal: address the reader with „Sie“, or write impersonally. The German CV addresses no one. Never mix du and Sie on one page (r56, overridden).
- **Write German, not translated English.** Start from what a German speaker would write in that document, then check it says the same thing as the English source. Word order, sentence length and verb choice may differ (§7). The German CV follows German CV conventions and keeps the „Stärken“ section the English CV drops.
- **Quotation marks** are „…“ (low opening, high closing) (r13).
- **Dashes.** The Gedankenstrich is an en dash with spaces ( – ). Em dashes are wrong in German (r55).
- **Plain German words** in place of anglicisms that have one: „Funktionen“ not „Features“, „Inhalte“ not „Content“. English compounds follow Durchkopplung: „E-Mail-Adresse“, „Spring-Boot-Anwendung“ (r58).
- **Length.** German runs longer than English, most for short labels. Check headings and the CV's columns at real length at 320 px and in the printed PDF; let the layout wrap, never truncate (r57).
- **Capitalization** follows German grammar: nouns keep their capital, everything else follows the sentence (r50).
- **Language markup.** Each German page sets `lang="de"` on `html` (§5, WCAG 3.1.2).
- **Placeholders.** Until Alex fills in the real details, the Impressum's personal data is a placeholder marked so clearly that nobody mistakes it for real data, such as „[Straße und Hausnummer]“.

## Examples

| Situation | Write |
| --- | --- |
| Datenschutzerklärung, analytics | „Diese Website verwendet keine Cookies und keine Analysewerkzeuge.“ |
| Datenschutzerklärung, contact | „Wenn Sie mir eine E-Mail schreiben, verarbeite ich Ihre Adresse und Ihre Nachricht, um Ihnen zu antworten.“ |
| German CV, current job | „FC Associate, Amazon-Sortierzentrum, Hamburg“ |
| German CV download link | „Lebenslauf (PDF, Deutsch)“ |

The examples show the rules; they are not approved strings, and the legal pages need Alex's review before launch.
