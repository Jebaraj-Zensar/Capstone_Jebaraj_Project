import { expect, Locator, Page, Response, TestInfo } from '@playwright/test';
import { ScreenshotUtil } from '../utils/ScreenshotUtil';

/**
 * Behaviour shared by every GitHub page object. Feature-specific actions
 * (search, profile checks, ...) belong in their own page classes, not here.
 */
export abstract class BasePage {
  private readonly signedInUserMeta: Locator;

  constructor(protected readonly page: Page) {
    // GitHub renders <meta name="user-login"> on every page: the username when signed in, empty otherwise.
    this.signedInUserMeta = page.locator('meta[name="user-login"]');
  }

  /** Navigate to a path relative to baseURL. Returns the response so callers can check the HTTP status. */
  async navigateTo(path = '/'): Promise<Response | null> {
    // GitHub pages keep loading assets long after the content is usable; web-first assertions do the waiting.
    return this.page.goto(path, { waitUntil: 'domcontentloaded' });
  }

  async getPageTitle(): Promise<string> {
    return this.page.title();
  }

  getCurrentURL(): string {
    return this.page.url();
  }

  async takeScreenshot(testInfo: TestInfo, step: string): Promise<string> {
    return ScreenshotUtil.capture(this.page, testInfo, step);
  }

  async getLoggedInUser(): Promise<string> {
    return (await this.signedInUserMeta.getAttribute('content')) ?? '';
  }

  async isLoggedIn(): Promise<boolean> {
    return (await this.getLoggedInUser()) !== '';
  }

  async expectLoggedInAs(username: string, timeout = 15_000): Promise<void> {
    await expect(this.signedInUserMeta).toHaveAttribute('content', username, { ignoreCase: true, timeout });
  }
}
