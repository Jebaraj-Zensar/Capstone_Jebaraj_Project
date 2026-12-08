import { test, expect } from '../../src/fixtures/customFixtures';
import { env } from '../../src/config/env';
import { GitHubUser } from '../../src/services/GitHubUserService';
import { ApiUtil } from '../../src/utils/ApiUtil';
import { GitHubError } from '../../src/services/BaseApiService';
import apiData from '../../testdata/apiData.json';
import negativeApiData from '../../testdata/negativeApiData.json';

test.describe('User API', { tag: '@api' }, () => {
  // API Scenario 1 (FR-AUTH-01, API-AUTH-01)
  test('GET /user returns the authenticated user', { tag: '@auth' }, async ({ githubApi }) => {
    const response = await githubApi.users.getAuthenticatedUser();

    expect(response.status()).toBe(200);
    expect(response.ok()).toBeTruthy();
    expect(response.headers()['content-type']).toContain('application/json');
    const user = await ApiUtil.parseJson<GitHubUser>(response);
    for (const field of apiData.requiredUserFields) {
      expect(user, `field "${field}"`).toHaveProperty(field);
    }
    expect(user.login.toLowerCase()).toBe(env.username.toLowerCase());
    expect(user.id).toBeGreaterThan(0);
  });

  // FR-PROF-01: public profile through the API
  test(`GET /users/${apiData.publicUser.login} returns the public profile`, async ({ publicGithubApi }) => {
    const response = await publicGithubApi.users.getUser(apiData.publicUser.login);

    expect(response.status()).toBe(200);
    const user = await ApiUtil.parseJson<GitHubUser>(response);
    expect(user.login).toBe(apiData.publicUser.login);
    expect(user.type).toBe(apiData.publicUser.type);
    expect(user.html_url).toBe(apiData.publicUser.htmlUrl);
    expect(user.public_repos).toBeGreaterThanOrEqual(0);
  });

  // API Scenario 5 (negative): protected endpoint without / with a bad token (FR-AUTH-01, API-STAT-01)
  test('GET /user without a token is rejected with 401', { tag: ['@negative', '@security'] }, async ({ anonymousGithubApi }) => {
    const response = await anonymousGithubApi.users.getAuthenticatedUser();

    expect(response.status()).toBe(401);
    const error = await ApiUtil.parseJson<GitHubError>(response);
    expect(error.message).toBe(negativeApiData.unauthenticatedMessage);
    expect(error.documentation_url).toMatch(/^https:\/\/docs\.github\.com\//);
    expect(error).not.toHaveProperty('login');
  });

  test('GET /user with an invalid token is rejected with 401 Bad credentials', { tag: ['@negative', '@security'] }, async ({ invalidTokenGithubApi }) => {
    const response = await invalidTokenGithubApi.users.getAuthenticatedUser();

    expect(response.status()).toBe(401);
    const error = await ApiUtil.parseJson<GitHubError>(response);
    expect(error.message).toBe(negativeApiData.badCredentialsMessage);
    expect(error.documentation_url).toMatch(/^https:\/\/docs\.github\.com\//);
  });
});
