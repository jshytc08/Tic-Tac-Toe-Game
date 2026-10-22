import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  use: { baseURL: "http://127.0.0.1:42871", browserName: "chromium" },
  webServer: {
    command: "npm run preview -- --port 42871 --strictPort",
    url: "http://127.0.0.1:42871",
    reuseExistingServer: false,
  },
});
