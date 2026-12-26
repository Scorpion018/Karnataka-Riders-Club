import { defineConfig, devices } from '@playwright/test';

// Browser tests for the website. Run "npm run build" first (npm run test:e2e does that).
// Uses the locally installed Google Chrome by default. Set PW_CHANNEL=chromium to use the
// browser from "npm run e2e:install", or PW_CHANNEL=msedge for Microsoft Edge.
const PORT = Number(process.env.E2E_PORT) || 4175;
const channel = process.env.PW_CHANNEL || 'chrome';

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  timeout: 45_000,
  expect: { timeout: 10_000 },
  reporter: [['list']],
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], channel } },
    { name: 'mobile', use: { ...devices['Pixel 7'], channel } },
  ],
  webServer: {
    command: 'npx tsx scripts/static/preview.ts',
    env: { STATIC_PORT: String(PORT) },
    url: `http://localhost:${PORT}/data/settings.json`,
    timeout: 60_000,
    reuseExistingServer: false,
  },
});
