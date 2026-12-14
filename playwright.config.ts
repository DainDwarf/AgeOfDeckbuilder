import { defineConfig, devices } from '@playwright/test';

// The suite starts its own server each run, so it takes a port of its own: Playwright refuses to
// start on a port a dev server left running holds.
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
