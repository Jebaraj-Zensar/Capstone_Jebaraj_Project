import { Locator, Page } from '@playwright/test';
import { TOTP, Secret } from 'otpauth';
import { BasePage } from './BasePage';

export class LoginPage extends BasePage {
  private readonly usernameInput: Locator;
  private readonly passwordInput: Locator;
  private readonly signInButton: Locator;
  private readonly totpInput: Locator;
  private readonly useAuthenticatorAppLink: Locator;

  constructor(page: Page) {
    super(page);
    this.usernameInput = page.getByLabel('Username or email address');
    this.passwordInput = page.getByLabel('Password', { exact: true });
    this.signInButton = page.getByRole('button', { name: 'Sign in', exact: true });
    this.totpInput = page.locator('#app_totp, input[name="app_otp"]');
    this.useAuthenticatorAppLink = page.getByRole('link', { name: /authenticator app/i });
  }

  async openLoginPage(): Promise<void> {
    await this.navigateTo('/login');
  }

  /**
   * Sign in with username + password, and a TOTP code if the account has 2FA.
   * Fails with a clear message when GitHub asks for something automation can't answer
   * (email device verification, passkey or GitHub Mobile approval).
   */
  async login(
    loginIdentifier: string,
    password: string,
    totpSecret?: string,
    expectedUsername = loginIdentifier,
  ): Promise<void> {
    await this.openLoginPage();
    await this.usernameInput.fill(loginIdentifier);
    await this.passwordInput.fill(password);
    await this.signInButton.click();

    // Wait until GitHub has actually left the sign-in form before deciding what comes next
    // (waitForLoadState would return at once, because the current page is already loaded).
    try {
      await this.page.waitForURL((u) => !/^\/(login|session)$/.test(u.pathname), { timeout: 15_000 });
    } catch {
      throw new Error(
        'Still on the sign-in page after submitting. Check GITHUB_USERNAME / GITHUB_PASSWORD in .env, or GitHub may be showing a CAPTCHA (use "npm run auth:manual").',
      );
    }

    const url = this.page.url();
    if (url.includes('/sessions/verified-device')) {
      throw new Error(
        'GitHub asked for an email device-verification code. Run "npm run auth:manual" once to sign in by hand; the saved session is then reused.',
      );
    }

    if (url.includes('/sessions/two-factor')) {
      if (!totpSecret) {
        throw new Error(
          'This account uses 2FA. Set GITHUB_TOTP_SECRET in .env, or run "npm run auth:manual" to sign in by hand.',
        );
      }
      // GitHub may open on passkey / GitHub Mobile instead of the code field: switch to the app code.
      await this.totpInput.or(this.useAuthenticatorAppLink).first().waitFor();
      if (!(await this.totpInput.isVisible())) {
        await this.useAuthenticatorAppLink.click();
      }
      const code = new TOTP({ secret: Secret.fromBase32(totpSecret.replace(/\s/g, '')) }).generate();
      await this.totpInput.fill(code); // GitHub submits automatically after 6 digits
    }

    await this.expectLoggedInAs(expectedUsername);
  }
}
