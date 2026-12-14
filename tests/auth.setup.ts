import { test as setup } from '@playwright/test';
import fs from 'fs';
import path from 'path';
import { env, AUTH_STATE_FILE } from '../src/config/env';
import { DashboardPage } from '../src/pages/DashboardPage';
import { LoginPage } from '../src/pages/LoginPage';

/**
 * Signs in to GitHub once and saves the browser session to playwright/.auth/user.json.
 * Authenticated tests load that file instead of logging in every time, which is faster
 * and avoids GitHub's login rate limits and new-device checks.
 *
 * Modes:
 *  - default:            reuse the saved session if still valid, otherwise log in with .env credentials
 *  - AUTH_MODE=manual:   open a browser and wait for you to sign in by hand (handles 2FA, passkeys,
 *                        email verification). Run with: npm run auth:manual
 */
setup('authenticate to GitHub', async ({ browser }) => {
  fs.mkdirSync(path.dirname(AUTH_STATE_FILE), { recursive: true });
  const manual = process.env.AUTH_MODE === 'manual';
  const username = env.username;

  // 1. Reuse an existing session if GitHub still accepts it.
  if (!manual && fs.existsSync(AUTH_STATE_FILE)) {
    const context = await browser.newContext({ baseURL: env.uiBaseUrl, storageState: AUTH_STATE_FILE });
    const page = new DashboardPage(await context.newPage());
    await page.openDashboard();
    const reused = await page.isLoggedIn();
    if (reused) await context.storageState({ path: AUTH_STATE_FILE });
    await context.close();
    if (reused) return;
  }

  const context = await browser.newContext({ baseURL: env.uiBaseUrl });
  const loginPage = new LoginPage(await context.newPage());

  if (manual) {
    // 2a. Hand over to the person: sign in yourself, the test waits up to 5 minutes.
    setup.setTimeout(6 * 60_000);
    await loginPage.openLoginPage();
    console.log(`\n>>> Sign in as "${username}" in the opened browser (including 2FA). Waiting up to 5 minutes...\n`);
    await loginPage.expectLoggedInAs(username, 5 * 60_000);
  } else {
    // 2b. Fully automated login from .env.
    await loginPage.login(env.loginEmail, env.password, env.totpSecret, username);
  }

  await context.storageState({ path: AUTH_STATE_FILE });
  await context.close();
});
