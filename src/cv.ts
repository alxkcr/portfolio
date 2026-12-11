/**
 * The CV, in English and German: one source for the CV pages and both PDFs.
 *
 * The English page is public at /cv; the German page at /cv/de exists to be
 * printed as the German PDF. When one language changes, change the other in
 * the same commit so the two PDFs never diverge.
 *
 * Contact details come from CONTACT in site.ts. Never add a street address,
 * postcode or phone number here: tests/site/cv.spec.ts fails on them.
 */

import { DOGEAR_URL, type Locale } from "./site.ts";

export interface Entry {
  title: string;
  /** Where the title links to, e.g. a repository. */
  href?: string;
  /** Employer, school or project kind, and the city. */
  place?: string;
  dates?: string;
  lines: readonly string[];
}

export interface Section {
  id: string;
  heading: string;
  /** Dated entries (projects, jobs, schools) or a plain list (skills, languages). */
  entries?: readonly Entry[];
  items?: readonly string[];
}

export interface Cv {
  lang: Locale;
  /** The page's route; the PDF is printed from it. */
  path: string;
  pageTitle: string;
  description: string;
  role: string;
  location: string;
  contactLabel: string;
  downloadsLabel: string;
  /**
   * Shown on the page and in the PDF while the text awaits Alex's review.
   * Delete it once Alex has approved the wording.
   */
  draftNote?: string;
  sections: readonly Section[];
}

/** The two PDFs, printed from the CV pages after `astro build` by scripts/cv-pdf.ts. */
export const CV_PDFS: Record<Locale, { href: string; label: string }> = {
  en: { href: "/cv/alex-kuchar-cv.pdf", label: "CV (PDF, English)" },
  de: { href: "/cv/alex-kuchar-lebenslauf.pdf", label: "Lebenslauf (PDF, Deutsch)" },
};

/** The CV's languages, in the order its download links list them. */
export const CV_LOCALES = Object.keys(CV_PDFS) as Locale[];

export const CV: Record<Locale, Cv> = {
  en: {
    lang: "en",
    path: "/cv",
    pageTitle: "CV",
    description:
      "CV of Alex Kuchar, backend developer in Hamburg working with Java and Spring: Dogear, experience, education and skills, with English and German PDFs.",
    role: "Backend developer, Java and Spring",
    location: "Hamburg",
    contactLabel: "Contact",
    downloadsLabel: "Downloads",
    draftNote: "Draft, waiting for review",
    sections: [
      {
        id: "projects",
        heading: "Projects",
        entries: [
          {
            title: "Dogear",
            href: DOGEAR_URL,
            place: "Open-source book tracker, REST API, not deployed yet",
            lines: [
              "Modular monolith of seven feature modules; Spring Modulith verifies their boundaries in CI.",
              "Search that tolerates typos: Elasticsearch with fuzzy, edge-n-gram and phonetic matching.",
              "Restartable Spring Batch job that imports the 20,000 most popular books from Open Library’s data dumps.",
              "API tests against PostgreSQL, Elasticsearch, S3, Mailpit and Vault in Testcontainers.",
              "Committed OpenAPI contract; CI fails the build when the API drifts from it.",
              "Secrets in HashiCorp Vault; sign-in with JWTs and rotating refresh tokens.",
              "Architecture Decision Records for every major choice, with the alternatives that were rejected.",
              "Stack: Java 25, Spring Boot 4.2, Spring Modulith, Spring Batch, PostgreSQL, Flyway, Elasticsearch, Vault, Testcontainers, GitHub Actions.",
            ],
          },
        ],
      },
      {
        id: "experience",
        heading: "Experience",
        entries: [
          {
            title: "Fulfillment Center Associate (FC Associate)",
            place: "Amazon sortation center, Hamburg",
            dates: "Oct 2026 – present",
            lines: ["Sorting parcels, loading the conveyor, scanning with handheld terminals and ring scanners."],
          },
          {
            title: "Apprentice in metal construction (construction technology)",
            place: "H+S Alubau, Hamburg",
            dates: "Aug 2024 – Aug 2025",
            lines: ["Hands-on metalworking in a skilled-trade workshop."],
          },
        ],
      },
      {
        id: "education",
        heading: "Education",
        entries: [
          {
            title: "Stadtteilschule Fischbek-Falkenberg",
            place: "Secondary school, Hamburg",
            dates: "Oct 2018 – Jun 2024",
            lines: ["Extended first general school-leaving certificate (ESA)."],
          },
          {
            title: "Grundschule am Johannisland",
            place: "Primary school, Hamburg",
            dates: "Aug 2014 – Jul 2018",
            lines: [],
          },
        ],
      },
      {
        id: "skills",
        heading: "Skills",
        items: [
          "Java: Spring Boot, Spring Modulith, Spring Batch, JUnit, Testcontainers",
          "C#: .NET, EF Core, xUnit",
          "TypeScript and JavaScript: Node.js, React",
          "Data: SQL, PostgreSQL, Flyway, Elasticsearch",
          "Tools: Git, GitHub Actions, Docker, HashiCorp Vault",
          "Systems: Windows, Linux, macOS",
        ],
      },
      {
        id: "languages",
        heading: "Languages",
        items: ["German: native", "Russian: native", "English: C1"],
      },
    ],
  },
  de: {
    lang: "de",
    path: "/cv/de",
    pageTitle: "Lebenslauf",
    description:
      "Lebenslauf von Alex Kuchar, Backend-Entwickler in Hamburg mit Java und Spring: Dogear, Berufserfahrung, Schulbildung und Kenntnisse.",
    role: "Backend-Entwickler, Java und Spring",
    location: "Hamburg",
    contactLabel: "Kontakt",
    downloadsLabel: "Zum Herunterladen",
    draftNote: "Entwurf, wartet auf Prüfung",
    sections: [
      {
        id: "projekte",
        heading: "Projekte",
        entries: [
          {
            title: "Dogear",
            href: DOGEAR_URL,
            place: "Open-Source-Buchtracker, REST-API, noch nicht in Betrieb",
            lines: [
              "Modularer Monolith aus sieben Fachmodulen; Spring Modulith prüft ihre Grenzen in der CI.",
              "Suche, die Tippfehler verzeiht: Elasticsearch mit Fuzzy-, Edge-N-Gram- und phonetischem Abgleich.",
              "Wiederaufsetzbarer Spring-Batch-Job, der die 20.000 beliebtesten Bücher aus den Datenexporten von Open Library importiert.",
              "API-Tests gegen PostgreSQL, Elasticsearch, S3, Mailpit und Vault in Testcontainers.",
              "OpenAPI-Vertrag im Repository; die CI bricht den Build ab, sobald die API davon abweicht.",
              "Zugangsdaten in HashiCorp Vault; Anmeldung mit JWTs und rotierenden Refresh-Tokens.",
              "Architecture Decision Records zu jeder größeren Entscheidung, mit den verworfenen Alternativen.",
              "Technik: Java 25, Spring Boot 4.2, Spring Modulith, Spring Batch, PostgreSQL, Flyway, Elasticsearch, Vault, Testcontainers, GitHub Actions.",
            ],
          },
        ],
      },
      {
        id: "berufserfahrung",
        heading: "Berufserfahrung",
        entries: [
          {
            title: "FC Associate",
            place: "Amazon-Sortierzentrum, Hamburg",
            dates: "Oktober 2026 – heute",
            lines: ["Sortieren von Sendungen, Beladen des Förderbands, Arbeit mit Handscannern und Fingerscannern."],
          },
          {
            title: "Ausbildung Metallbau (Konstruktionstechnik)",
            place: "H+S Alubau, Hamburg",
            dates: "August 2024 – August 2025",
            lines: ["Praktische Erfahrung in der Metallverarbeitung und im handwerklich-technischen Arbeitsumfeld."],
          },
        ],
      },
      {
        id: "schulbildung",
        heading: "Schulbildung",
        entries: [
          {
            title: "Stadtteilschule Fischbek-Falkenberg",
            place: "Hamburg",
            dates: "Oktober 2018 – Juni 2024",
            lines: ["Abschluss: Erweiterter erster allgemeinbildender Schulabschluss (ESA)."],
          },
          {
            title: "Grundschule am Johannisland",
            place: "Hamburg",
            dates: "August 2014 – Juli 2018",
            lines: [],
          },
        ],
      },
      {
        id: "kenntnisse",
        heading: "Kenntnisse",
        items: [
          "Java: Spring Boot, Spring Modulith, Spring Batch, JUnit, Testcontainers",
          "C#: .NET, EF Core, xUnit",
          "TypeScript und JavaScript: Node.js, React",
          "Daten: SQL, PostgreSQL, Flyway, Elasticsearch",
          "Werkzeuge: Git, GitHub Actions, Docker, HashiCorp Vault",
          "Betriebssysteme: Windows, Linux, macOS",
        ],
      },
      {
        id: "staerken",
        heading: "Stärken",
        items: [
          "Eigenständiges Einarbeiten",
          "Schnelle Auffassungsgabe",
          "Ausdauer bei der Fehlersuche",
          "Teamfähigkeit",
        ],
      },
      {
        id: "sprachen",
        heading: "Sprachen",
        items: ["Deutsch: Muttersprache", "Russisch: Muttersprache", "Englisch: C1"],
      },
    ],
  },
};
