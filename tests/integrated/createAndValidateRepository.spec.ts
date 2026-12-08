import { test, expect } from '../../src/fixtures/customFixtures';
import { env } from '../../src/config/env';

// Integrated scenario (Part 7, recommended flow; WF-01, BR-07):
// create through API -> capture name and URL -> validate in UI -> delete through API (fixture teardown).
test.describe('Integrated UI + API', { tag: ['@integrated', '@auth', '@cleanup'] }, () => {
  test('repository created through the API is shown correctly in the UI, then deleted', async (
    { testRepository, repositoryPage, page },
    testInfo,
  ) => {
    // 1. API setup (the testRepository fixture created it and will delete it after the test).
    expect(testRepository.createStatus, 'create repository through the API').toBe(201);
    const created = testRepository.data!;

    // 2. Correlation: the UI test uses the name and URL captured from the API response.
    const repoPath = new URL(created.html_url).pathname;

    // 3. UI validation. A brand-new repository can take a moment to appear, so retry the open + check.
    await expect(async () => {
      await repositoryPage.navigateTo(repoPath);
      await expect(page).toHaveURL(created.html_url, { timeout: 5_000 });
      await repositoryPage.verifyRepositoryDetails({
        owner: created.owner.login,
        name: created.name,
        visibility: 'Public',
        descriptionContains: testRepository.description,
        defaultBranch: created.default_branch,
      });
    }).toPass({ timeout: 45_000 });
    expect(created.owner.login.toLowerCase()).toBe(env.username.toLowerCase());
    await repositoryPage.takeScreenshot(testInfo, 'api-created-repository-in-ui');
  });
});
