import { test, expect } from '../../src/fixtures/customFixtures';
import { GitHubRepository } from '../../src/services/GitHubRepositoryService';
import { ApiUtil } from '../../src/utils/ApiUtil';
import apiData from '../../testdata/apiData.json';

// Integrated scenario (Part 7, alternative flow; BR-07): the same repository through API and UI must agree.
// Needs no token and creates nothing, so it can always run.
test.describe('Integrated UI + API', { tag: '@integrated' }, () => {
  test(`${apiData.publicRepository.fullName}: API details match the UI`, async ({ publicGithubApi, repositoryPage, page }, testInfo) => {
    const { owner, name } = apiData.publicRepository;

    // API: read the repository and capture its details.
    const response = await publicGithubApi.repositories.getRepository(owner, name);
    expect(response.status()).toBe(200);
    const apiRepo = await ApiUtil.parseJson<GitHubRepository>(response);

    // UI: open the URL the API returned (correlation), then compare.
    await repositoryPage.navigateTo(new URL(apiRepo.html_url).pathname);
    await expect(page).toHaveURL(apiRepo.html_url);
    await repositoryPage.verifyRepositoryDetails({
      owner: apiRepo.owner.login,
      name: apiRepo.name,
      visibility: apiRepo.private ? 'Private' : 'Public',
      descriptionContains: apiRepo.description?.slice(0, 40),
      defaultBranch: apiRepo.default_branch,
    });
    await repositoryPage.takeScreenshot(testInfo, 'api-ui-consistency');
  });
});
