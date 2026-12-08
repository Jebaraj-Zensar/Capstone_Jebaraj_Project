import { expect } from '@playwright/test';
import { BasePage } from './BasePage';

/** Account settings, e.g. github.com/settings/profile (signed-in users only). */
export class SettingsPage extends BasePage {
  async openProfileSettings(): Promise<void> {
    await this.navigateTo('/settings/profile');
  }

  /** Anonymous visitors are redirected to /login?return_to=...; a valid session stays on the page. */
  async verifyProfileSettingsOpenFor(username: string): Promise<void> {
    await expect(this.page).toHaveURL(/\/settings\/profile$/);
    await this.expectLoggedInAs(username);
  }
}
