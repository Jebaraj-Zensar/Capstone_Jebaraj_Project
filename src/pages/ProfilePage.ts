import { expect, Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { DataUtil } from '../utils/DataUtil';

/** A public user profile, e.g. github.com/octocat */
export class ProfilePage extends BasePage {
  private readonly profileHeading: Locator;
  private readonly repositoriesTab: Locator;
  private readonly followersLink: Locator;
  private readonly followingLink: Locator;

  constructor(page: Page) {
    super(page);
    this.profileHeading = page.getByRole('heading', { level: 1 });
    this.repositoriesTab = page.getByRole('link', { name: /^Repositories\b/ }).first();
    this.followersLink = page.getByRole('link', { name: /\bfollowers?$/ }).first();
    this.followingLink = page.getByRole('link', { name: /\bfollowing$/ }).first();
  }

  async openProfile(username: string): Promise<void> {
    await this.navigateTo(`/${username}`);
  }

  async verifyProfile(username: string): Promise<void> {
    await expect(this.page).toHaveURL(new RegExp(`/${DataUtil.escapeRegExp(username)}$`, 'i'));
    await expect(this.page).toHaveTitle(new RegExp(`^${DataUtil.escapeRegExp(username)}\\b`, 'i'));
    await expect(this.profileHeading).toContainText(username);
  }

  /** The Repositories tab shows a count, e.g. "Repositories 8". Returns that count. */
  async getRepositoryCount(): Promise<number> {
    await expect(this.repositoriesTab).toBeVisible();
    return Number((await this.repositoriesTab.innerText()).replace(/\D/g, ''));
  }

  async verifyFollowSection(): Promise<void> {
    await expect(this.followersLink).toBeVisible();
    await expect(this.followingLink).toBeVisible();
  }
}
