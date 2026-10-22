import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./pages-tests",
  use: {
    baseURL: "http://127.0.0.1:42872/Tic-Tac-Toe-Game/",
    browserName: "chromium",
  },
  webServer: {
    command: "node scripts/serve-pages.js",
    url: "http://127.0.0.1:42872/Tic-Tac-Toe-Game/",
    reuseExistingServer: false,
  },
});
