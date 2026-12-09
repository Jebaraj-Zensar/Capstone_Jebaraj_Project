import { test, expect } from '../../src/fixtures/customFixtures';
import uiData from '../../testdata/uiData.json';

const { username, repository } = uiData.profile;

// UI Scenario 2: public user profile (FR-PROF-01)
test.describe('Public user profile', { tag: ['@ui', '@smoke'] }, () => {
  test(`profile of ${username} shows username, URL, repositories and followers`, async ({ profilePage }, testInfo) => {
    await profilePage.openProfile(username);

    await profilePage.verifyProfile(username);
    expect(await profilePage.getRepositoryCount(), 'public repositories on the Repositories tab').toBeGreaterThan(0);
    await profilePage.verifyFollowSection();
    await profilePage.takeScreenshot(testInfo, 'profile');
  });

  test(`from the ${username} profile, open the ${repository} repository and verify the URL`, async (
    { profilePage, repositoryPage, page },
    testInfo,
  ) => {
    await profilePage.openProfile(username);
    await profilePage.openRepositoriesTab();
    await expect(page).toHaveURL(new RegExp(`/${username}\\?tab=repositories$`, 'i'));

    await profilePage.openOwnedRepository(repository);
    await expect(page).toHaveURL(`https://github.com/${username}/${repository}`);
    await repositoryPage.verifyRepositoryDetails({ owner: username, name: repository, visibility: 'Public' });
    await repositoryPage.takeScreenshot(testInfo, 'profile-repository');
  });
});
