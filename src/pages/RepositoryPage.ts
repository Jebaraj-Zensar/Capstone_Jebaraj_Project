import { expect, Locator, Page, Response } from '@playwright/test';
import { BasePage } from './BasePage';
import { DataUtil } from '../utils/DataUtil';

export interface ExpectedRepository {
  owner: string;
  name: string;
  visibility: string; // "Public" or "Private", as shown on the page
  descriptionContains?: string;
  defaultBranch?: string;
}

/** A repository's main page, e.g. github.com/microsoft/playwright */
export class RepositoryPage extends BasePage {
  private readonly repoNameLink: Locator;
  private readonly visibilityLabel: Locator;
  private readonly aboutDescription: Locator;
  private readonly repositoryTabs: Locator;
  private readonly readme: Locator;

  constructor(page: Page) {
    super(page);
    this.repoNameLink = page.getByTestId('repo-name-link');
    this.visibilityLabel = page.getByTestId('repo-visibility-label');
    this.aboutDescription = page
      .getByRole('heading', { name: 'About', exact: true })
      .locator('xpath=following-sibling::p[1]');
    this.repositoryTabs = page.getByRole('navigation', { name: 'Repository' }).first();
    this.readme = page.locator('article.markdown-body').first();
  }

  async openRepository(owner: string, name: string): Promise<Response | null> {
    return this.navigateTo(`/${owner}/${name}`);
  }

  private ownerLink(owner: string): Locator {
    return this.page.getByRole('link', { name: owner, exact: true }).first();
  }

  private branchButton(branch: string): Locator {
    return this.page.getByRole('button', { name: new RegExp(`^${DataUtil.escapeRegExp(branch)} branch`, 'i') }).first();
  }

  /** Name, owner, URL, visibility, and (when given) description and default branch. */
  async verifyRepositoryDetails(expected: ExpectedRepository): Promise<void> {
    const fullName = `${expected.owner}/${expected.name}`;
    await expect(this.page).toHaveURL(new RegExp(`/${DataUtil.escapeRegExp(fullName)}$`, 'i'));
    await expect(this.page).toHaveTitle(new RegExp(`${DataUtil.escapeRegExp(fullName)}\\b`, 'i'));
    await expect(this.repoNameLink).toHaveText(expected.name);
    await expect(this.repoNameLink).toHaveAttribute('href', new RegExp(`^/${DataUtil.escapeRegExp(fullName)}$`, 'i'));
    await expect(this.ownerLink(expected.owner)).toBeVisible();
    await expect(this.visibilityLabel).toHaveText(expected.visibility);
    if (expected.descriptionContains) {
      await expect(this.aboutDescription).toContainText(expected.descriptionContains);
    }
    if (expected.defaultBranch) {
      await expect(this.branchButton(expected.defaultBranch)).toBeVisible();
    }
  }

  async verifyNavigationTabs(tabs: string[]): Promise<void> {
    for (const tab of tabs) {
      await expect(this.repositoryTabs.getByRole('link', { name: new RegExp(`^${DataUtil.escapeRegExp(tab)}\\b`) })).toBeVisible();
    }
  }

  async verifyCodeTabExists(): Promise<void> {
    await this.verifyNavigationTabs(['Code']);
  }

  async verifyReadmeContains(text: string): Promise<void> {
    await expect(this.readme).toContainText(text);
  }

  /** Invalid repository URL: HTTP 404, "Page not found" and no repository header rendered. */
  async verifyRepositoryNotFound(response: Response | null): Promise<void> {
    expect(response?.status(), 'HTTP status of the repository page').toBe(404);
    await expect(this.page).toHaveTitle(/Page not found/i);
    await expect(this.repoNameLink).toHaveCount(0);
  }
}
