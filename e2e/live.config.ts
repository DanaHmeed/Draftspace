import { defineConfig } from "@playwright/test";

export default defineConfig({
  testMatch: "deployment.live.ts",
  use: {
    channel: "chrome",
    baseURL: "https://draftspace-three.vercel.app",
    actionTimeout: 15000,
  },
  outputDir: "../.next/live-check",
  timeout: 60000,
  expect: { timeout: 15000 },
});
