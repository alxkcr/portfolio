// @ts-check
import { defineConfig } from "astro/config";
import { codeTheme } from "./src/styles/code-theme.ts";

export default defineConfig({
  site: "https://alexkuchar.com",
  output: "static",
  trailingSlash: "ignore",
  markdown: {
    shikiConfig: { theme: codeTheme },
  },
});
