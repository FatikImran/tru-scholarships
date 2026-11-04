import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests", fullyParallel: true, workers: 2,
  use: { baseURL: "http://127.0.0.1:3000", browserName: "chromium", channel: "msedge" },
  webServer: { command: "node node_modules/next/dist/bin/next dev --webpack --hostname 127.0.0.1", url: "http://127.0.0.1:3000", reuseExistingServer: true, timeout: 120000 },
});
