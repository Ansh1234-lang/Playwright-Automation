import { defineConfig, devices } from '@playwright/test';
import 'dotenv/config';
import path from 'node:path';

const laravelAppDir = process.env.LARAVEL_APP_DIR;
const laravelRestartMarker = path.resolve(__dirname, '.playwright-server-restart');

export default defineConfig({
  testDir: './tests',
  timeout: 30_000,
  retries: 0,
  reporter: [['html', { open: 'never' }]],
  ...(laravelAppDir
    ? {
        webServer: {
          command:
            'powershell.exe -NoProfile -ExecutionPolicy Bypass -Command "while ($true) { php artisan optimize:clear; if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }; php artisan serve --host=127.0.0.1 --port=8000; $serveExitCode = $LASTEXITCODE; if (Test-Path $env:PLAYWRIGHT_RESTART_MARKER) { Remove-Item -LiteralPath $env:PLAYWRIGHT_RESTART_MARKER; continue }; exit $serveExitCode }"',
          cwd: laravelAppDir,
          env: { PLAYWRIGHT_RESTART_MARKER: laravelRestartMarker },
          url: 'http://127.0.0.1:8000',
          reuseExistingServer: false,
          timeout: 120_000,
        },
      }
    : {}),
  use: {
    baseURL:'http://127.0.0.1:8000',
    // baseURL: process.env.BASE_URL || 'https://agroexpress.online',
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
      dependencies: ['setup', 'grain-po-setup'],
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