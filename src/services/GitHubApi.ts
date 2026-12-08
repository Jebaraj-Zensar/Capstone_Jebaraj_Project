import { APIRequestContext } from '@playwright/test';
import { GitHubRepositoryService } from './GitHubRepositoryService';
import { GitHubUserService } from './GitHubUserService';

/** The services a test can use, all sharing one request context (authenticated or anonymous). */
export interface GitHubApi {
  users: GitHubUserService;
  repositories: GitHubRepositoryService;
}

export function createGitHubApi(request: APIRequestContext): GitHubApi {
  return {
    users: new GitHubUserService(request),
    repositories: new GitHubRepositoryService(request),
  };
}
