import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

/** github.com home page and its global header search. */
export class GitHubHomePage extends BasePage {
  private readonly searchButton: Locator;
  private readonly searchInput: Locator;

  constructor(page: Page) {
    super(page);
    this.searchButton = page.getByRole('button', { name: /Search or jump to/i });
    this.searchInput = page.getByRole('combobox', { name: /Search/i });
  }

  async openHomePage(): Promise<void> {
    await this.navigateTo('/');
  }

  /** Types a query into the header search and submits it, like a user would. */
  async searchFor(term: string): Promise<void> {
    await this.searchButton.click();
    await this.searchInput.fill(term);
    await this.searchInput.press('Enter');
    await this.page.waitForURL(/\/search\?/);
  }
}
