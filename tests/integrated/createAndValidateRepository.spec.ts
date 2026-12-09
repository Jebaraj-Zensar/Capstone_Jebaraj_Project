import { test, expect } from '../../src/fixtures/customFixtures';
import { env } from '../../src/config/env';
import { GitHubError } from '../../src/services/BaseApiService';
import { ApiUtil } from '../../src/utils/ApiUtil';
import negativeApiData from '../../testdata/negativeApiData.json';

// End-to-end (Part 7, recommended flow; WF-01, BR-07):
// create through API -> verify in the UI (Chromium) -> delete through API -> confirm 404.
// If any step fails, the testRepository fixture still deletes the repository afterwards.
test.describe('End-to-end: create, verify and delete a repository', { tag: ['@integrated', '@auth', '@cleanup'] }, () => {
  test('repository created through the API is shown in the UI, then deleted and no longer found', async (
    { testRepository, githubApi, repositoryPage, page },
    testInfo,
  ) => {
    const created = await test.step('1. Create the repository with POST /user/repos', async () => {
      expect(testRepository.createStatus, 'create status').toBe(201);
      const data = testRepository.data!;
      expect(data.name, 'name in the response').toBe(testRepository.name);
      expect(data.owner.login.toLowerCase()).toBe(env.username.toLowerCase());
      expect(testRepository.created, 'created status').toBe(true);
      return data;
    });

    await test.step('2. Verify the repository in the UI and capture a screenshot', async () => {
      // A brand-new repository can take a moment to appear, so retry the open + check.
      await expect(async () => {
        await repositoryPage.navigateTo(new URL(created.html_url).pathname);
        await expect(page).toHaveURL(created.html_url, { timeout: 5_000 });
        await repositoryPage.verifyRepositoryDetails({
          owner: created.owner.login,
          name: created.name,
          visibility: 'Public',
          descriptionContains: testRepository.description,
          defaultBranch: created.default_branch,
        });
      }).toPass({ timeout: 45_000 });
      await repositoryPage.takeScreenshot(testInfo, 'api-created-repository-in-ui');
    });

    await test.step('3. Delete the repository with DELETE /repos/{owner}/{repo}', async () => {
      const deleted = await testRepository.delete();
      expect(deleted.status(), 'delete status').toBe(204);
      expect(testRepository.created, 'created status').toBe(false);
    });

    await test.step('4. Confirm GET /repos/{owner}/{repo} now returns 404', async () => {
      // Deletion can take a moment to reach every GitHub server, so poll briefly.
      await expect
        .poll(async () => (await githubApi.repositories.getRepository(created.owner.login, created.name)).status(), {
          message: 'GET deleted repository',
          timeout: 30_000,
        })
        .toBe(404);
      const response = await githubApi.repositories.getRepository(created.owner.login, created.name);
      const error = await ApiUtil.parseJson<GitHubError>(response);
      expect(error.message).toBe(negativeApiData.notFoundMessage);
    });
  });
});
