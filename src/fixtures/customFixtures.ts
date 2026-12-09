import { test as base, expect, APIRequestContext, APIResponse, PlaywrightWorkerArgs } from '@playwright/test';
import { env } from '../config/env';
import { LoginPage } from '../pages/LoginPage';
import { DashboardPage } from '../pages/DashboardPage';
import { GitHubHomePage } from '../pages/GitHubHomePage';
import { SearchResultsPage } from '../pages/SearchResultsPage';
import { RepositoryPage } from '../pages/RepositoryPage';
import { ProfilePage } from '../pages/ProfilePage';
import { SettingsPage } from '../pages/SettingsPage';
import { createGitHubApi, GitHubApi } from '../services/GitHubApi';
import { GitHubRepository } from '../services/GitHubRepositoryService';
import { ApiUtil } from '../utils/ApiUtil';
import { DataUtil } from '../utils/DataUtil';
import negativeApiData from '../../testdata/negativeApiData.json';

/** Page objects that tests can ask for by name instead of creating them. */
type PageFixtures = {
  loginPage: LoginPage;
  dashboardPage: DashboardPage;
  homePage: GitHubHomePage;
  searchResultsPage: SearchResultsPage;
  repositoryPage: RepositoryPage;
  profilePage: ProfilePage;
  settingsPage: SettingsPage;
};

/** A repository created for one test and deleted again after it (even if the test fails). */
export interface TestRepository {
  owner: string;
  name: string;
  description: string;
  createStatus: number;
  data?: GitHubRepository;
  /** True while the repository exists: set when it is created, false once it is deleted. */
  created: boolean;
  /** Deletes the repository now (as a test step) and sets `created` to false on HTTP 204. */
  delete(): Promise<APIResponse>;
}

type ApiFixtures = {
  /** Services using GITHUB_TOKEN from .env (fails with a clear message if it is missing). */
  githubApi: GitHubApi;
  /** For public, read-only endpoints. Sends the token when one is configured (higher rate limit), else none. */
  publicGithubApi: GitHubApi;
  /** Never sends a token: for "unauthenticated" negative and privacy tests. */
  anonymousGithubApi: GitHubApi;
  /** Services sending a deliberately invalid token (not a secret), for negative tests. */
  invalidTokenGithubApi: GitHubApi;
  testRepository: TestRepository;
};

async function newApiContext(playwright: PlaywrightWorkerArgs['playwright'], token?: string): Promise<APIRequestContext> {
  return playwright.request.newContext({
    baseURL: env.apiBaseUrl,
    extraHTTPHeaders: {
      ...ApiUtil.commonHeaders(),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
}

/**
 * Custom test object: Playwright's built-in fixtures (page, request, ...) plus our page objects
 * and API services. Each fixture is created only when a test asks for it, fresh for every test.
 */
export const test = base.extend<PageFixtures & ApiFixtures>({
  // ---------- UI page objects ----------
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  dashboardPage: async ({ page }, use) => {
    await use(new DashboardPage(page));
  },
  homePage: async ({ page }, use) => {
    await use(new GitHubHomePage(page));
  },
  searchResultsPage: async ({ page }, use) => {
    await use(new SearchResultsPage(page));
  },
  repositoryPage: async ({ page }, use) => {
    await use(new RepositoryPage(page));
  },
  profilePage: async ({ page }, use) => {
    await use(new ProfilePage(page));
  },
  settingsPage: async ({ page }, use) => {
    await use(new SettingsPage(page));
  },

  // ---------- API services ----------
  githubApi: async ({ playwright }, use) => {
    const context = await newApiContext(playwright, env.token);
    await use(createGitHubApi(context));
    await context.dispose();
  },
  publicGithubApi: async ({ playwright }, use) => {
    // Anonymous calls are limited to 60/hour per IP (shared on CI runners), so use the token when available.
    const context = await newApiContext(playwright, env.hasToken ? env.token : undefined);
    await use(createGitHubApi(context));
    await context.dispose();
  },
  anonymousGithubApi: async ({ playwright }, use) => {
    const context = await newApiContext(playwright);
    await use(createGitHubApi(context));
    await context.dispose();
  },
  invalidTokenGithubApi: async ({ playwright }, use) => {
    const context = await newApiContext(playwright, negativeApiData.invalidToken);
    await use(createGitHubApi(context));
    await context.dispose();
  },

  // ---------- Test data with guaranteed cleanup ----------
  testRepository: async ({ githubApi }, use) => {
    const owner = env.username;
    const name = DataUtil.uniqueRepositoryName();
    const description = `Temporary AIQE capstone test repository ${DataUtil.timestamp()}. Safe to delete.`;

    // Setup: create the repository (public, with a README so the UI has content).
    const response = await githubApi.repositories.createRepository(name, { description, isPrivate: false, autoInit: true });
    const data = response.ok() ? await ApiUtil.parseJson<GitHubRepository>(response) : undefined;

    const repository: TestRepository = {
      owner,
      name,
      description,
      createStatus: response.status(),
      data,
      created: response.status() === 201 && data !== undefined,
      async delete() {
        if (!data) throw new Error(`Cannot delete ${owner}/${name}: it was not created (HTTP ${response.status()}).`);
        const deleted = await githubApi.repositories.deleteTestRepository(data.owner.login, data.name, owner);
        if (deleted.status() === 204) repository.created = false;
        console.log(`[CLEANUP] ${data.full_name} -> ${deleted.status() === 204 ? 'deleted' : `NOT deleted (HTTP ${deleted.status()})`}`);
        return deleted;
      },
    };

    await use(repository);

    // Teardown: runs after the test, pass or fail. Deletes the repository only if the test didn't already.
    if (repository.created) {
      const deleted = await repository.delete();
      expect(deleted.status(), `cleanup: delete ${data!.full_name}`).toBe(204);
    }
  },
});

export { expect };
