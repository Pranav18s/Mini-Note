
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',

  // Prevent accidental test.only in CI
  forbidOnly: !!process.env.CI,

  // Retry failed tests twice in CI
  retries: process.env.CI ? 2 : 0,

  // Use one worker in CI for stability
  workers: process.env.CI ? 1 : undefined,

  reporter: [
    ['html', {
      outputFolder: 'playwright-report',
      open: 'never',
    }],
  ],

  use: {
    baseURL: 'http://localhost:3000',
    browserName: 'chromium',
    headless: true,

    // Keep debugging information when a test fails
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },

  webServer: {
    command: 'npm run dev --workspace=apps/web',
    url: 'http://localhost:3000',
    reuseExistingServer: !process.env.CI,
    timeout: 120000,
  },
});
