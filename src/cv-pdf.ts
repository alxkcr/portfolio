/**
 * Prints a CV page to PDF with Chromium. One function for both places a PDF
 * is made: `npm run build` writes them into dist/ (scripts/cv-pdf.ts), and
 * `astro dev` prints one on request (cvPdfDev below), so the download links
 * work in both. Page size and margins come from the print stylesheet.
 */
import type { AstroIntegration } from "astro";
import type { Browser } from "@playwright/test";
import { CV, CV_LOCALES, CV_PDFS } from "./cv.ts";
import { requestPath } from "./dev-server.ts";
import type { Locale } from "./site.ts";

/** Prints the CV in `lang`, as served from `origin`, to a tagged PDF. */
export async function printCv(browser: Browser, origin: string, lang: Locale): Promise<Buffer> {
  const page = await browser.newPage();
  try {
    const response = await page.goto(origin + CV[lang].path);
    if (!response?.ok()) throw new Error(`${CV[lang].path} answered ${response?.status()}`);
    await page.evaluate(() => document.fonts.ready);
    return await page.pdf({ preferCSSPageSize: true, tagged: true, outline: true });
  } finally {
    await page.close();
  }
}

/** The CV language whose PDF lives at `pathname`, if any. */
export function cvPdfAt(pathname: string): Locale | undefined {
  return CV_LOCALES.find((lang) => CV_PDFS[lang].href === pathname);
}

/** Under `astro dev`, answers the CV PDF links by printing the live CV page. */
export function cvPdfDev(): AstroIntegration {
  return {
    name: "cv-pdf-dev",
    hooks: {
      "astro:server:setup": ({ server, logger }) => {
        let browser: Promise<Browser> | undefined;
        server.httpServer?.on("close", () => void browser?.then((b) => b.close()));

        server.middlewares.use((request, response, next) => {
          const lang = cvPdfAt(requestPath(request.url));
          if (!lang) return next();
          // Loaded only when a PDF is asked for, so dev starts without Chromium.
          browser ??= import("@playwright/test").then(({ chromium }) => chromium.launch());
          browser
            .then((b) => printCv(b, `http://${request.headers.host}`, lang))
            .then((pdf) => {
              response.setHeader("Content-Type", "application/pdf");
              response.end(pdf);
            })
            .catch((error: unknown) => {
              logger.error(`Could not print the ${lang} CV: ${String(error)}`);
              next(error);
            });
        });
      },
    },
  };
}
