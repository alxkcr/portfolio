import { type APIRequestContext, expect, test } from "@playwright/test";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";

test("the CV page shows Hamburg, email, LinkedIn and GitHub as contact", async ({ page }) => {
  await page.goto("/cv");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Alex Kuchar");
  const contact = page.getByRole("main").getByRole("list", { name: "Contact" });
  await expect(contact).toContainText("Hamburg");
  await expect(contact.getByRole("link", { name: "hello@alexkuchar.com" })).toHaveAttribute(
    "href",
    "mailto:hello@alexkuchar.com",
  );
  await expect(contact.getByRole("link", { name: /linkedin/i })).toHaveAttribute(
    "href",
    "https://www.linkedin.com/in/alexkuchar/",
  );
  await expect(contact.getByRole("link", { name: /github/i })).toHaveAttribute("href", "https://github.com/alxkcr");
});

/** The text of a PDF the site serves, with whitespace collapsed. */
async function pdfText(request: APIRequestContext, path: string): Promise<string> {
  const response = await request.get(path);
  expect(response.status(), path).toBe(200);
  expect(response.headers()["content-type"]).toBe("application/pdf");
  const pdf = await getDocument({ data: new Uint8Array(await response.body()) }).promise;
  const pages: string[] = [];
  for (let n = 1; n <= pdf.numPages; n++) {
    const content = await (await pdf.getPage(n)).getTextContent();
    pages.push(content.items.map((item) => ("str" in item ? item.str : "")).join(" "));
  }
  return pages.join(" ").replace(/\s+/g, " ");
}

const PDFS = {
  en: {
    page: "/cv",
    link: "CV (PDF, English)",
    expected: [
      "Alex Kuchar",
      "Hamburg",
      "hello@alexkuchar.com",
      "linkedin.com/in/alexkuchar",
      "github.com/alxkcr",
      "Projects",
      "Dogear",
      "github.com/alxkcr/dogear",
      "Spring Modulith",
      "Experience",
      "Fulfillment Center Associate",
      "Amazon sortation center",
      "Apprentice in metal construction",
      "Education",
      "Skills",
      "Languages",
      "Russian: native",
      "English: C1",
    ],
    absent: ["Strengths", "Stärken", "Goodreads"],
  },
  de: {
    page: "/cv/de",
    link: "Lebenslauf (PDF, Deutsch)",
    expected: [
      "Alex Kuchar",
      "Hamburg",
      "hello@alexkuchar.com",
      "linkedin.com/in/alexkuchar",
      "github.com/alxkcr",
      "Projekte",
      "Dogear",
      "github.com/alxkcr/dogear",
      "Spring Modulith",
      "Berufserfahrung",
      "FC Associate",
      "Amazon-Sortierzentrum",
      "Ausbildung Metallbau",
      "Schulbildung",
      "Kenntnisse",
      "Stärken",
      "Sprachen",
      "Russisch: Muttersprache",
      "Englisch: C1",
    ],
    absent: ["Goodreads"],
  },
} as const;

for (const [lang, pdf] of Object.entries(PDFS)) {
  test(`the CV page links the ${lang} PDF, which has every section of the CV`, async ({ page, request }) => {
    await page.goto("/cv");
    const href = await page.getByRole("link", { name: pdf.link }).getAttribute("href");
    expect(href).toMatch(/\.pdf$/);
    // Section labels are set in capitals, so compare without case.
    const text = (await pdfText(request, href!)).toLowerCase();
    for (const phrase of pdf.expected) expect(text, `${href} lacks “${phrase}”`).toContain(phrase.toLowerCase());
    for (const phrase of pdf.absent) expect(text, `${href} has “${phrase}”`).not.toContain(phrase.toLowerCase());
  });
}

// Generic shapes of a phone number and a street address; the CV must never carry Alex's.
const PHONE = /(?:\+|\b00)\d{1,3}[\s/().-]*\d(?:[\s/().-]*\d){6,}|\b0\d{2,5}[\s/-]*\d{4,}/;
const STREET =
  /\b[\p{L}-]*(?:straße|strasse|str\.|weg|allee|gasse|platz|damm|ring|bogen|chaussee|ufer|stieg|twiete)\s+\d+\s?[a-z]?\b/iu;
const POSTCODE = /\b\d{5}\s+\p{Lu}\p{Ll}+/u;

test("the patterns catch a made-up phone number, street address and postcode", () => {
  expect("+49 151 23456789").toMatch(PHONE);
  expect("0151 23456789").toMatch(PHONE);
  expect("Musterstraße 12a").toMatch(STREET);
  expect("Beispielweg 3").toMatch(STREET);
  expect("20095 Hamburg").toMatch(POSTCODE);
  expect("imports the 20,000 most popular books").not.toMatch(PHONE);
});

for (const [lang, pdf] of Object.entries(PDFS)) {
  test(`the ${lang} CV page and PDF carry no phone number or street address`, async ({ page, request }) => {
    await page.goto("/cv");
    const href = await page.getByRole("link", { name: pdf.link }).getAttribute("href");
    const pdfContent = await pdfText(request, href!);
    await page.goto(pdf.page);
    const pageContent = await page.locator("body").innerText();
    for (const [where, text] of [
      [href!, pdfContent],
      [page.url(), pageContent],
    ]) {
      expect(text, `${where} has a phone number`).not.toMatch(PHONE);
      expect(text, `${where} has a street address`).not.toMatch(STREET);
      expect(text, `${where} has a postcode`).not.toMatch(POSTCODE);
    }
  });
}
