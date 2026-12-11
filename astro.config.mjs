// @ts-check
import { defineConfig } from "astro/config";
import { codeTheme } from "./src/styles/code-theme.ts";
import { siteImages } from "./src/images/integration.ts";
import { SITE_URL } from "./src/meta.ts";

export default defineConfig({
  site: SITE_URL,
  output: "static",
  trailingSlash: "ignore",
  integrations: [siteImages()],
  markdown: {
    shikiConfig: { theme: codeTheme },
  },
});
