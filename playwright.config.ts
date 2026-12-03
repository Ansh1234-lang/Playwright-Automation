import { defineConfig, devices } from '@playwright/test';
import 'dotenv/config';

export default defineConfig({
  testDir: './tests',
  timeout: 30_000,
  retries: 0,
  reporter: [['html', { open: 'never' }]],
  use: {
    baseURL: 'https://agroexpress.online',
    // baseURL:'http://192.168.1.34:8000',
    storageState: '.auth/purchase-executive.json',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'setup',
      testMatch: /auth\.setup\.spec\.ts/,
      grepInvert: /save authenticated session: Purchase Executive 2$/,
      use: {
        ...devices['Desktop Chrome'],
        storageState: { cookies: [], origins: [] },
      },
    },
    {
      name: 'grain-po-setup',
      testMatch: /auth\.setup\.spec\.ts/,
      grep: /save authenticated session: Purchase Executive 2$/,
      use: {
        ...devices['Desktop Chrome'],
        storageState: { cookies: [], origins: [] },
      },
    },
    {
      name: 'chromium',
      testIgnore: [/auth\.setup\.spec\.ts/, /\.security-guard\.spec\.ts$/],
      dependencies: ['grain-po-setup'],
      use: {
        ...devices['Desktop Chrome'],
        storageState: '.auth/purchase-executive.json',
      },
    },
    {
      name: 'security-guard',
      testMatch: /\.security-guard\.spec\.ts$/,
      dependencies: ['setup', 'grain-po-setup'],
      use: {
        ...devices['Desktop Chrome'],
        storageState: '.auth/security-guard.json',
      },
    },
  ],
});