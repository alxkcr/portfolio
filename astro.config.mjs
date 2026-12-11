// @ts-check
import { defineConfig } from "astro/config";
import { codeTheme } from "./src/styles/code-theme.ts";
import { siteImages } from "./src/images/integration.ts";
import { cvPdfDev } from "./src/cv-pdf.ts";
import { SITE_URL } from "./src/site.ts";

export default defineConfig({
  site: SITE_URL,
  output: "static",
  trailingSlash: "ignore",
  integrations: [siteImages(), cvPdfDev()],
  markdown: {
    shikiConfig: { theme: codeTheme },
  },
});
