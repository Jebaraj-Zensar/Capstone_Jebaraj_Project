import { test } from '../../src/fixtures/customFixtures';
import uiData from '../../testdata/uiData.json';

const expected = uiData.repositoryDetails;

// UI Scenario: open a public repository directly by URL (FR-REP-02)
test.describe('Public repository details', { tag: ['@ui', '@smoke'] }, () => {
  test(`${expected.owner}/${expected.name} shows its name and the Code tab`, async ({ repositoryPage }, testInfo) => {
    await repositoryPage.openRepository(expected.owner, expected.name);

    await repositoryPage.verifyRepositoryDetails(expected);
    await repositoryPage.verifyCodeTabExists();
    await repositoryPage.takeScreenshot(testInfo, 'repository-details');
  });
});
