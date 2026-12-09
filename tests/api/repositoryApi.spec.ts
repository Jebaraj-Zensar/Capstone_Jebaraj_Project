import { test, expect } from '../../src/fixtures/customFixtures';
import { env } from '../../src/config/env';
import { GitHubRepository } from '../../src/services/GitHubRepositoryService';
import { ApiUtil } from '../../src/utils/ApiUtil';
import { GitHubError } from '../../src/services/BaseApiService';
import { DataUtil } from '../../src/utils/DataUtil';
import apiData from '../../testdata/apiData.json';
import negativeApiData from '../../testdata/negativeApiData.json';


function expectRequiredFields(repository: object): void {
  for (const field of apiData.requiredRepositoryFields) {
    expect(repository, `field "${field}"`).toHaveProperty(field);
  }
}

test.describe('Repository API', { tag: '@api' }, () => {
  // API Scenario 2 (FR-REP-02, API-RATE-01)
  test(`GET /repos/${apiData.publicRepository.fullName} returns the repository details`, async ({ publicGithubApi }) => {
    const expected = apiData.publicRepository;
    const response = await publicGithubApi.repositories.getRepository(expected.owner, expected.name);

    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('application/json');
    expect(Number(response.headers()['x-ratelimit-limit']), 'rate-limit header').toBeGreaterThan(0);
    const repo = await ApiUtil.parseJson<GitHubRepository>(response);
    expectRequiredFields(repo);
    expect(repo.name).toBe(expected.name);
    expect(repo.owner.login).toBe(expected.owner);
    expect(repo.full_name).toBe(expected.fullName);
    expect(repo.private).toBe(false);
    expect(repo.visibility).toBe(expected.visibility);
    expect(repo.default_branch).toBe(expected.defaultBranch);
    expect(repo.html_url).toBe(expected.htmlUrl);
  });

  test('GET dedicated capstone repository returns its private details', { tag: '@auth' }, async ({ githubApi }) => {
    const response = await githubApi.repositories.getRepository(env.username, env.testRepository);

    expect(response.status()).toBe(200);
    const repo = await ApiUtil.parseJson<GitHubRepository>(response);
    expectRequiredFields(repo);
    expect(repo.name).toBe(env.testRepository);
    expect(repo.owner.login.toLowerCase()).toBe(env.username.toLowerCase());
    expect(repo.private).toBe(true);
    expect(repo.visibility).toBe(apiData.capstoneRepository.visibility);
    expect(repo.default_branch).toBe(apiData.capstoneRepository.defaultBranch);
  });

  // List public repositories (FR-REP-02, API-PAGE-01)
  test('GET /repositories lists public repositories', async ({ publicGithubApi }) => {
    const response = await publicGithubApi.repositories.listPublicRepositories();

    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('application/json');
    const repos = await ApiUtil.parseJson<GitHubRepository[]>(response);
    expect(Array.isArray(repos), 'body is an array').toBe(true);
    expect(repos.length).toBeGreaterThan(0);
    for (const repo of repos) {
      expect(repo, 'each entry has id, name, full_name, owner and html_url').toMatchObject({
        id: expect.any(Number),
        name: expect.any(String),
        full_name: expect.any(String),
        owner: { login: expect.any(String) },
        html_url: expect.stringMatching(/^https:\/\/github\.com\//),
      });
      expect(repo.private, `${repo.full_name} is public`).toBe(false);
    }
  });

  // API Scenario 3 (FR-REP-02, API-PAGE-01)
  test('GET /user/repos lists the dedicated capstone repository', { tag: '@auth' }, async ({ githubApi }) => {
    const perPage = 100;
    const response = await githubApi.repositories.listRepositories(perPage);

    expect(response.status()).toBe(200);
    const repos = await ApiUtil.parseJson<GitHubRepository[]>(response);
    expect(Array.isArray(repos)).toBe(true);
    expect(repos.length).toBeGreaterThan(0);
    expect(repos.length).toBeLessThanOrEqual(perPage);
    repos.forEach(expectRequiredFields);
    expect(repos.map((r) => r.name)).toContain(env.testRepository);
  });

  // API Scenario 4 + cleanup (FR-REP-01, FR-REP-04). The testRepository fixture deletes the repository afterwards.
  test('POST /user/repos creates a uniquely named test repository', { tag: ['@auth', '@cleanup'] }, async ({ testRepository, githubApi }) => {
    expect(
      testRepository.createStatus,
      'create status (403 means the token lacks "Administration: Read and write" or access to all your repositories)',
    ).toBe(201);
    const created = testRepository.data!;
    expectRequiredFields(created);
    expect(DataUtil.isTestRepositoryName(created.name)).toBe(true);
    expect(created.name).toBe(testRepository.name);
    expect(created.owner.login.toLowerCase()).toBe(env.username.toLowerCase());
    expect(created.private).toBe(false);
    expect(created.visibility).toBe('public');
    expect(created.default_branch).toBe('main');
    expect(created.description).toBe(testRepository.description);
    expect(created.html_url).toBe(`https://github.com/${created.full_name}`);

    // Correlation: read back the repository using the name captured from the create response.
    const readBack = await githubApi.repositories.getRepository(created.owner.login, created.name);
    expect(readBack.status()).toBe(200);
    expect((await ApiUtil.parseJson<GitHubRepository>(readBack)).id).toBe(created.id);
  });

  // API Scenario 5 (negative, data-driven): API-STAT-01, API-ERR-01
  for (const missing of negativeApiData.missingRepositories) {
    test(`GET ${missing.case} returns 404 with an error body`, { tag: '@negative' }, async ({ publicGithubApi }) => {
      const response = await publicGithubApi.repositories.getRepository(missing.owner, missing.name);

      expect(response.status()).toBe(404);
      const error = await ApiUtil.parseJson<GitHubError>(response);
      expect(Object.keys(error)).toEqual(expect.arrayContaining(['message', 'documentation_url']));
      expect(error.message).toBe(negativeApiData.notFoundMessage);
      expect(error.documentation_url).toMatch(/^https:\/\/docs\.github\.com\//);
    });
  }

  // Security: BR-03, BR-09, NFR-PRIV-01
  test('private capstone repository is hidden (404) from an anonymous client', { tag: ['@negative', '@security'] }, async ({ anonymousGithubApi }) => {
    const response = await anonymousGithubApi.repositories.getRepository(env.username, env.testRepository);

    expect(response.status()).toBe(404);
    const error = await ApiUtil.parseJson<GitHubError>(response);
    expect(error.message).toBe(negativeApiData.notFoundMessage);
    expect(error).not.toHaveProperty('full_name');
  });
});
