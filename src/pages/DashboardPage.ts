import { expect, Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

/** github.com home when signed in: the personal dashboard (the "AuthenticatedHomePage"). */
export class DashboardPage extends BasePage {
  private readonly signInLink: Locator;

  constructor(page: Page) {
    super(page);
    this.signInLink = page.getByRole('link', { name: 'Sign in', exact: true });
  }

  async openDashboard(): Promise<void> {
    await this.navigateTo('/');
  }

  /** The dashboard belongs to `username` and no "Sign in" link is offered. */
  async verifyDashboard(username: string): Promise<void> {
    await this.expectLoggedInAs(username);
    await expect(this.signInLink).toHaveCount(0);
  }
}
