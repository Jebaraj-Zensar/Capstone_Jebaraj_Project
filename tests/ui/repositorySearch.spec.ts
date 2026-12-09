import { test, expect } from '../../src/fixtures/customFixtures';
import uiData from '../../testdata/uiData.json';

const { search } = uiData;
const expected = search.expectedRepository;
const fullName = `${expected.owner}/${expected.name}`;

// UI Scenario 1: public repository search (FR-SRCH-01, FR-REP-02)
test.describe('Public repository search', { tag: ['@ui', '@smoke'] }, () => {
  test(`searching "${search.term}" from the header finds and opens ${fullName}`, async (
    { homePage, searchResultsPage, repositoryPage },
    testInfo,
  ) => {
    await homePage.openHomePage();
    await homePage.searchFor(search.term);

    await searchResultsPage.verifyOnSearchPageFor(search.term);
    expect(await searchResultsPage.getResultCount(), 'matching repositories displayed').toBeGreaterThan(0);
    await searchResultsPage.verifyResultListed(fullName);
    await searchResultsPage.takeScreenshot(testInfo, 'search-results');
    await searchResultsPage.openResult(fullName);

    await repositoryPage.verifyRepositoryDetails(expected);
    await repositoryPage.verifyNavigationTabs(search.expectedTabs);
    await repositoryPage.verifyReadmeContains(search.readmeContains);
    await repositoryPage.takeScreenshot(testInfo, 'repository-page');
  });
});
