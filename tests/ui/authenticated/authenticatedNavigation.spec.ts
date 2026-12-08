import { test } from '../../../src/fixtures/customFixtures';
import { env } from '../../../src/config/env';
import uiData from '../../../testdata/uiData.json';

const capstone = uiData.capstoneRepository;

// Runs in the "ui-authenticated" project, which loads the session saved by tests/auth.setup.ts.
// UI Scenarios 3 and 4: authenticated navigation and dedicated repository validation (FR-AUTH-01, FR-NAV-01, FR-REP-02)
test.describe('Authenticated navigation', { tag: ['@ui', '@auth'] }, () => {
  test('dashboard shows the signed-in user', async ({ dashboardPage }, testInfo) => {
    await dashboardPage.openDashboard();

    await dashboardPage.verifyDashboard(env.username);
    await dashboardPage.takeScreenshot(testInfo, 'dashboard');
  });

  test('signed-in user can open profile settings without being sent to login', async ({ settingsPage }) => {
    await settingsPage.openProfileSettings();

    await settingsPage.verifyProfileSettingsOpenFor(env.username);
  });

  test('dedicated capstone repository shows its name, owner, visibility, README and default branch', async (
    { dashboardPage, repositoryPage },
    testInfo,
  ) => {
    await dashboardPage.openDashboard();
    await dashboardPage.verifyDashboard(env.username);

    await repositoryPage.openRepository(env.username, env.testRepository);
    await repositoryPage.verifyRepositoryDetails({
      owner: env.username,
      name: env.testRepository,
      visibility: capstone.visibility,
      defaultBranch: capstone.defaultBranch,
    });
    await repositoryPage.verifyReadmeContains(capstone.readmeContains);
    await repositoryPage.takeScreenshot(testInfo, 'capstone-repository');
  });
});
