import { test, expect } from '../../src/fixtures/customFixtures';
import uiData from '../../testdata/uiData.json';

const { username } = uiData.profile;

// UI Scenario 2: public user profile (FR-PROF-01)
test.describe('Public user profile', { tag: ['@ui', '@smoke'] }, () => {
  test(`profile of ${username} shows username, URL, repositories and followers`, async ({ profilePage }, testInfo) => {
    await profilePage.openProfile(username);

    await profilePage.verifyProfile(username);
    expect(await profilePage.getRepositoryCount(), 'public repositories on the Repositories tab').toBeGreaterThan(0);
    await profilePage.verifyFollowSection();
    await profilePage.takeScreenshot(testInfo, 'profile');
  });
});
