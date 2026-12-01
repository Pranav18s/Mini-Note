import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',

  reporter: 'html',

  use: {
    baseURL: 'http://localhost:3000',
    browserName: 'chromium',
    headless: true,
  },

  webServer: {
    command: 'npm run dev --workspace=apps/web',
    url: 'http://localhost:3000',
    reuseExistingServer: !process.env.CI,
    timeout: 120000,
  },
});