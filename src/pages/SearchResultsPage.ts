import { expect, Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { DataUtil } from '../utils/DataUtil';

/** GitHub repository search results (github.com/search?type=repositories). */
export class SearchResultsPage extends BasePage {
  private readonly resultsList: Locator;
  private readonly resultLinks: Locator;
  private readonly noResultsMessage: Locator;
  private readonly zeroResultsHeading: Locator;

  constructor(page: Page) {
    super(page);
    this.resultsList = page.getByTestId('results-list');
    this.resultLinks = this.resultsList.getByRole('heading', { level: 3 }).getByRole('link');
    this.noResultsMessage = page.getByText('Your search did not match any repositories');
    this.zeroResultsHeading = page.getByRole('heading', { name: /\b0 results\b/i });
  }

  /** Opens the results page directly by URL (used where the header search itself isn't under test). */
  async openRepositorySearch(term: string): Promise<void> {
    await this.navigateTo(`/search?q=${encodeURIComponent(term)}&type=repositories`);
  }

  private resultLink(fullName: string): Locator {
    return this.resultLinks.filter({ hasText: new RegExp(`^${DataUtil.escapeRegExp(fullName)}$`, 'i') }).first();
  }

  async verifyResultListed(fullName: string): Promise<void> {
    await expect(this.resultLink(fullName)).toBeVisible();
  }

  async openResult(fullName: string): Promise<void> {
    await this.resultLink(fullName).click();
    await this.page.waitForURL(new RegExp(`/${DataUtil.escapeRegExp(fullName)}$`, 'i'));
  }

  /** The browser is on the repository search page for this term (?q=<term>&type=repositories). */
  async verifyOnSearchPageFor(term: string): Promise<void> {
    await expect(this.page).toHaveURL(/\/search\?/);
    const url = new URL(this.page.url());
    expect(url.searchParams.get('q'), 'search term in the URL').toBe(term);
    expect(url.searchParams.get('type'), 'search type in the URL').toBe('repositories');
  }

  /** Number of repository results shown on the current page (0 when nothing matched). */
  async getResultCount(): Promise<number> {
    await expect(this.resultLinks.first().or(this.noResultsMessage)).toBeVisible();
    return this.resultLinks.count();
  }

  async verifyNoResults(): Promise<void> {
    await expect(this.noResultsMessage).toBeVisible();
    await expect(this.zeroResultsHeading).toBeVisible();
    await expect(this.resultsList).toHaveCount(0);
  }
}
