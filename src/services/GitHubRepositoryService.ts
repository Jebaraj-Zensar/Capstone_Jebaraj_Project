import { APIResponse } from '@playwright/test';
import { BaseApiService } from './BaseApiService';
import { DataUtil } from '../utils/DataUtil';

export interface GitHubRepository {
  id: number;
  name: string;
  full_name: string;
  private: boolean;
  visibility: string;
  default_branch: string;
  html_url: string;
  description: string | null;
  owner: { login: string };
}

export interface CreateRepositoryOptions {
  description?: string;
  isPrivate?: boolean;
  autoInit?: boolean;
}

export class GitHubRepositoryService extends BaseApiService {
  /** GET /repos/{owner}/{repo} */
  async getRepository(owner: string, repo: string): Promise<APIResponse> {
    return this.get(`/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`);
  }

  /** GET /repositories: all public repositories on GitHub, in the order they were created. `since` = last id seen. */
  async listPublicRepositories(since?: number): Promise<APIResponse> {
    return this.get('/repositories', since === undefined ? undefined : { since });
  }

  /** GET /user/repos: repositories owned by the authenticated user (first page; most recently updated first). */
  async listRepositories(perPage = 100): Promise<APIResponse> {
    return this.get('/user/repos', { per_page: perPage, sort: 'updated', affiliation: 'owner' });
  }

  /** POST /user/repos: creates a repository under the authenticated user. */
  async createRepository(name: string, options: CreateRepositoryOptions = {}): Promise<APIResponse> {
    return this.post('/user/repos', {
      name,
      description: options.description,
      private: options.isPrivate ?? false,
      auto_init: options.autoInit ?? true,
    });
  }

  /**
   * DELETE /repos/{owner}/{repo}, with safety checks (capstone cleanup rules):
   * only a repository created by the tests (aiqe-capstone-<timestamp>-xxxx naming)
   * and only under the expected owner can ever be deleted.
   */
  async deleteTestRepository(owner: string, repo: string, expectedOwner: string): Promise<APIResponse> {
    if (!DataUtil.isTestRepositoryName(repo)) {
      throw new Error(`Refusing to delete "${owner}/${repo}": not a test repository name.`);
    }
    if (owner.toLowerCase() !== expectedOwner.toLowerCase()) {
      throw new Error(`Refusing to delete "${owner}/${repo}": owner is not "${expectedOwner}".`);
    }
    return this.delete(`/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`);
  }
}
