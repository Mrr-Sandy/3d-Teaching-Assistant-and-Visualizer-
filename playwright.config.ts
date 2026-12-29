import { defineConfig } from '@playwright/test'
export default defineConfig({
  testDir: 'tests',
  outputDir: '.agent-workflow/artifacts/playwright/reports',
  testMatch: '**/*.spec.ts',
  workers: 2,
  fullyParallel: true,
  use: {
    baseURL: 'http://127.0.0.1:4181',
    channel: process.env.SLATE_BROWSER || undefined,
    viewport: { width: 1366, height: 768 },
    screenshot: 'only-on-failure',
    actionTimeout: 5000,
  },
  webServer: {
    command: 'npm run preview -- --host 127.0.0.1 --port 4181 --strictPort',
    url: 'http://127.0.0.1:4181',
  },
})
