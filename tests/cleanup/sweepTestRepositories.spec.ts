import { test, expect } from '../../src/fixtures/customFixtures';
import { env } from '../../src/config/env';
import { GitHubRepository } from '../../src/services/GitHubRepositoryService';
import { ApiUtil } from '../../src/utils/ApiUtil';
import { DataUtil } from '../../src/utils/DataUtil';

/** Skip anything younger than this, so a test that is still running elsewhere keeps its repository. */
const MIN_AGE_MINUTES = 15;

interface OwnedRepository extends GitHubRepository {
  created_at: string;
}

// Safety net for the cleanup rules (brief Part 5): if a run was killed before fixture teardown,
// delete leftover test repositories. The same guard applies: test-name pattern + owner check.
test('delete leftover aiqe-capstone-* test repositories', { tag: '@cleanup' }, async ({ githubApi }) => {
  const response = await githubApi.repositories.listRepositories(100);
  expect(response.status()).toBe(200);
  const repositories = await ApiUtil.parseJson<OwnedRepository[]>(response);

  const cutoff = Date.now() - MIN_AGE_MINUTES * 60_000;
  const leftovers = repositories.filter(
    (repo) => DataUtil.isTestRepositoryName(repo.name) && Date.parse(repo.created_at) < cutoff,
  );
  console.log(`[CLEANUP] ${leftovers.length} leftover test repositories found`);

  for (const repo of leftovers) {
    const deleted = await githubApi.repositories.deleteTestRepository(repo.owner.login, repo.name, env.username);
    console.log(`[CLEANUP] ${repo.full_name} -> ${deleted.status() === 204 ? 'deleted' : `NOT deleted (HTTP ${deleted.status()})`}`);
    expect(deleted.status(), `delete ${repo.full_name}`).toBe(204);
  }
});
