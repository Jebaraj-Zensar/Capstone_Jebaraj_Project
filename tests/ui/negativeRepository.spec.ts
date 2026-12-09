import { test, expect } from '../../src/fixtures/customFixtures';
import { env } from '../../src/config/env';
import uiData from '../../testdata/uiData.json';

const { search, invalidRepository } = uiData;

// UI Scenario 5: negative cases (FR-SRCH-01 no-result state, FR-REP-02, BR-03 / NFR-PRIV-01)
test.describe('Negative repository scenarios', { tag: ['@ui', '@negative'] }, () => {
  test('search for a non-existent repository lands on the search page with 0 results', async (
    { homePage, searchResultsPage },
    testInfo,
  ) => {
    await homePage.openHomePage();
    await homePage.searchFor(search.noMatchTerm);

    await searchResultsPage.verifyOnSearchPageFor(search.noMatchTerm);
    expect(await searchResultsPage.getResultCount(), 'repository results').toBe(0);
    await searchResultsPage.verifyNoResults();
    await searchResultsPage.takeScreenshot(testInfo, 'no-results');
  });

  test('invalid repository URL shows "Page not found" and no repository details', async ({ repositoryPage }, testInfo) => {
    const response = await repositoryPage.openRepository(invalidRepository.owner, invalidRepository.name);

    await repositoryPage.verifyRepositoryNotFound(response);
    await repositoryPage.takeScreenshot(testInfo, 'invalid-repository');
  });

  test('private capstone repository is not disclosed to an anonymous visitor', { tag: '@security' }, async ({ repositoryPage }) => {
    const response = await repositoryPage.openRepository(env.username, env.testRepository);

    // GitHub answers 404 (not 403) so a private repository's existence is not revealed (BR-09).
    await repositoryPage.verifyRepositoryNotFound(response);
  });
});
