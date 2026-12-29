import { defineConfig, devices } from '@playwright/test';

const CLIENT_PORT = Number(process.env.E2E_CLIENT_PORT) || 5173;
const BACKEND_PORT = Number(process.env.E2E_BACKEND_PORT) || 5050;

process.env.E2E_CLIENT_URL = `http://localhost:${CLIENT_PORT}`;
process.env.E2E_BACKEND_URL = `http://localhost:${BACKEND_PORT}`;
process.env.VITE_API_URL = process.env.E2E_BACKEND_URL;

export default defineConfig({
  testDir: './e2e/tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  // CI uses sharding (3 shards × 2 workers each) for speed.
  // Locally, run single-worker to avoid resource-contention flakiness on dev hardware.
  workers: process.env.CI ? 2 : 1,
  timeout: 45_000,
  expect: { timeout: 12_000 },
  reporter: [
    ['html', { open: 'never', outputFolder: 'e2e-report' }],
    ['list'],
    ['json', { outputFile: 'e2e-results.json' }],
  ],
  use: {
    baseURL: `http://localhost:${CLIENT_PORT}`,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    actionTimeout: 10_000,
    // The real app sends this on every API request (see client/src/services/api.js) —
    // the server uses it as a lightweight CSRF guard on a couple of routes.
    // Set here so both browser-driven tests and raw `request`-fixture API tests
    // match real client behavior instead of looking like a forged cross-site request.
    extraHTTPHeaders: { 'X-Requested-With': 'XMLHttpRequest' },
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },
    // Mobile WebKit — primary Safari risk surface (sticky bars, overflow scroll)
    {
      name: 'Mobile Safari',
      use: { ...devices['iPhone 14'] },
    },
  ],
  webServer: [
    {
      command: 'node e2e/scripts/start-test-backend.mjs',
      port: BACKEND_PORT,
      timeout: 90_000,
      reuseExistingServer: false,
      stdout: 'pipe',
      stderr: 'pipe',
    },
    {
      command: `npx vite --mode test --port ${CLIENT_PORT} --strictPort`,
      cwd: './client',
      port: CLIENT_PORT,
      timeout: 60_000,
      reuseExistingServer: false,
      stdout: 'pipe',
      stderr: 'pipe',
    },
  ],
});
