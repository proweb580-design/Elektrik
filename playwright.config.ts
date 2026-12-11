import { defineConfig } from "@playwright/test";

// Uses the Microsoft Edge already installed on Windows (no browser download). Run `npm run build` first.
const PORT = 3100;
const mobile = { isMobile: true, hasTouch: true };

export default defineConfig({
  testDir: "tests/e2e",
  timeout: 60_000,
  fullyParallel: true,
  workers: 4,
  reporter: [["list"]],
  use: { baseURL: `http://127.0.0.1:${PORT}`, channel: "msedge", trace: "off" },
  projects: [
    { name: "iphone", use: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, ...mobile } },
    { name: "android", use: { viewport: { width: 412, height: 915 }, deviceScaleFactor: 2.6, ...mobile } },
    { name: "tablet", use: { viewport: { width: 820, height: 1180 }, deviceScaleFactor: 2, ...mobile } },
    { name: "laptop", use: { viewport: { width: 1366, height: 768 } } },
    { name: "desktop", use: { viewport: { width: 1920, height: 1080 } } },
  ],
  // Fresh in-memory PostgreSQL (PGlite) per run, schema applied, then the production server.
  webServer: {
    command: `npx pglite-server --port=5434 --max-connections=10 --include-database-url --run "node scripts/e2e-server.mjs ${PORT}"`,
    url: `http://127.0.0.1:${PORT}/ru`,
    timeout: 120_000,
    reuseExistingServer: false,
    env: { TELEGRAM_BOT_TOKEN: "", TELEGRAM_CHAT_ID: "" },
  },
});
