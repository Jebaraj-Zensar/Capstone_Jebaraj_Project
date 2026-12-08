import { APIResponse } from '@playwright/test';
import { BaseApiService } from './BaseApiService';

export interface GitHubUser {
  login: string;
  id: number;
  type: string;
  html_url: string;
  public_repos: number;
  created_at: string;
}

export class GitHubUserService extends BaseApiService {
  /** GET /user: the user the token belongs to (requires authentication). */
  async getAuthenticatedUser(): Promise<APIResponse> {
    return this.get('/user');
  }

  /** GET /users/{username}: any public profile. */
  async getUser(username: string): Promise<APIResponse> {
    return this.get(`/users/${encodeURIComponent(username)}`);
  }
}
