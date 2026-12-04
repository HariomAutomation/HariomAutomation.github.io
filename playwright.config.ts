import fs from 'node:fs';
import { defineConfig, devices } from '@playwright/test';

const PORT = Number(process.env.PORT || 4174);
const BASE_URL = process.env.BASE_URL || `http://127.0.0.1:${PORT}`;
const SYSTEM_CHROME_PATH = '/usr/bin/google-chrome';

function getBrowserLaunchOptions() {
  if (!process.env.CI && process.env.PLAYWRIGHT_USE_BUNDLED !== 'true' && fs.existsSync(SYSTEM_CHROME_PATH)) {
    return { executablePath: SYSTEM_CHROME_PATH };
  }
  return {};
}

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: [
    ['list'],
    ['html', { outputFolder: 'playwright-report', open: 'never' }]
  ],
  use: {
    baseURL: BASE_URL,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure'
  },
  webServer: {
    command: 'node scripts/serve-static.mjs',
    url: `${BASE_URL}/`,
    reuseExistingServer: !process.env.CI,
    timeout: 30_000
  },
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        launchOptions: getBrowserLaunchOptions()
      }
    }
  ]
});
