import { defineConfig } from "@playwright/test";
export default defineConfig({
  testMatch: "workspace.pw.ts",
  timeout: 60000,
  expect: { timeout: 12000 },
  use: {
    channel: "chrome",
    baseURL: "http://127.0.0.1:3194",
    actionTimeout: 10000,
  },
  outputDir: "../.next/playwright",
  webServer: {
    command: "node node_modules/next/dist/bin/next start -H 127.0.0.1 -p 3194",
    cwd: process.cwd(),
    url: "http://127.0.0.1:3194/login",
  },
});
