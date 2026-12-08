import { defineConfig, devices } from '@playwright/test';

// Loads .env (git-ignored) and exposes typed settings. See src/config/env.ts.
import { env, AUTH_STATE_FILE } from './src/config/env';

const isCI = !!process.env.CI;

/** Anonymous UI specs: everything under tests/ui except the signed-in ones. */
const anonymousUi = {
  testMatch: /tests[\\/]ui[\\/].*\.spec\.ts$/,
  testIgnore: /tests[\\/]ui[\\/]authenticated[\\/]/,
};

/**
 * See https://playwright.dev/docs/test-configuration.
 */
export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: isCI,
  /* Retry on CI only: live github.com can be briefly slow. */
  retries: isCI ? 2 : 0,
  /* One worker on CI keeps us well inside GitHub's rate limits. */
  workers: isCI ? 1 : undefined,
  reporter: isCI
    ? [['list'], ['html', { open: 'never' }], ['github']]
    : [['list'], ['html', { open: 'never' }]],

  use: {
    baseURL: env.uiBaseUrl,
    /* Keep a trace of any failing UI test (open with: npx playwright show-trace). */
    trace: 'retain-on-failure',
    /* Screenshot of any failing test, attached to the HTML report. */
    screenshot: 'only-on-failure',
  },

  projects: [
    // Signs in once and saves the session (tests/auth.setup.ts).
    { name: 'setup', testMatch: /auth\.setup\.ts$/ },

    // Anonymous UI tests in all three browsers.
    { name: 'ui-chromium', ...anonymousUi, use: { ...devices['Desktop Chrome'] } },
    { name: 'ui-firefox', ...anonymousUi, use: { ...devices['Desktop Firefox'] } },
    { name: 'ui-webkit', ...anonymousUi, use: { ...devices['Desktop Safari'] } },

    // Signed-in UI tests: reuse the saved session, no login per test.
    {
      name: 'ui-authenticated',
      testMatch: /tests[\\/]ui[\\/]authenticated[\\/].*\.spec\.ts$/,
      // Traces OFF: a trace of a signed-in page would contain the session cookies.
      use: { ...devices['Desktop Chrome'], storageState: AUTH_STATE_FILE, trace: 'off' },
      dependencies: ['setup'],
    },

    // API tests: no browser. Traces are OFF because they record request headers (the token).
    { name: 'api', testMatch: /tests[\\/]api[\\/].*\.spec\.ts$/, use: { trace: 'off' } },

    // Safety net: deletes leftover aiqe-capstone-* repositories (e.g. from a cancelled run). Run on demand / in CI.
    { name: 'cleanup', testMatch: /tests[\\/]cleanup[\\/].*\.spec\.ts$/, use: { trace: 'off' } },

    // UI + API tests: traces OFF for the same reason (they use the API token).
    {
      name: 'integrated',
      testMatch: /tests[\\/]integrated[\\/].*\.spec\.ts$/,
      use: { ...devices['Desktop Chrome'], trace: 'off' },
    },
  ],
});
