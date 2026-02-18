import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  timeout: 30_000,
  retries: 1,
  use: {
    baseURL: process.env.BASE_URL || "http://localhost:80",
    headless: true,
  },
  reporter: [["list"], ["html", { open: "never" }]],
});
