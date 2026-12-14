import { defineConfig, devices } from '@playwright/test';

// The suite's own port, and its own server each run: a dev server left running serves a module it
// has hot-updated under a second address, and a spec's in-page import then reaches another instance
// than the page's.
const PORT = 5273;
const url = `http://localhost:${PORT}`;

export default defineConfig({
  testDir: 'e2e',
  timeout: 60_000,
  use: {
    ...devices['Desktop Chrome'],
    baseURL: url,
    screenshot: 'only-on-failure',
    contextOptions: { reducedMotion: 'no-preference' },
  },
  reporter: 'list',
  workers: process.env.CI ? 1 : 4,
  retries: 0,
  forbidOnly: !!process.env.CI,
  webServer: { command: `npm run dev -- --port ${PORT}`, url, reuseExistingServer: false },
});
