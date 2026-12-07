import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests",
  testMatch: "browser.spec.js",
  workers: 1,
  timeout: 60000,
  reporter: "list",
  outputDir: ".local/test-results",
  use: {
    channel: "msedge",
    headless: true,
    viewport: { width: 1500, height: 1000 },
  },
});
