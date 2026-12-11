import { defineConfig, devices } from "@playwright/test";

// PORT lets several checkouts run the suite side by side.
const PORT = Number(process.env["PORT"] ?? 4321);

/**
 * The one test seam: the built site. `npm run build` first, then this config
 * serves dist/ with `astro preview` and drives it in a browser.
 */
export default defineConfig({
  testDir: "tests/site",
  fullyParallel: true,
  forbidOnly: !!process.env["CI"],
  retries: process.env["CI"] ? 1 : 0,
  reporter: process.env["CI"] ? [["list"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "retain-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    // --ignore-lock keeps the server in the foreground: Astro otherwise
    // backgrounds `astro preview` when it detects a coding agent, and
    // Playwright would see the process exit.
    command: `npx astro preview --port ${PORT} --ignore-lock`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env["CI"],
  },
});
