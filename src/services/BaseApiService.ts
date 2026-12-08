import { APIRequestContext, APIResponse } from '@playwright/test';
import { ApiUtil } from '../utils/ApiUtil';

/** Error body GitHub returns for failed requests (API-ERR-01). */
export interface GitHubError {
  message: string;
  documentation_url: string;
  status?: string;
}

type QueryParams = Record<string, string | number | boolean>;

/**
 * Sends requests through a Playwright APIRequestContext that already carries the
 * base URL, common headers and (for authenticated contexts) the token.
 * Services return the raw APIResponse so tests decide what to assert.
 */
export abstract class BaseApiService {
  constructor(protected readonly request: APIRequestContext) {}

  protected async get(endpoint: string, params?: QueryParams): Promise<APIResponse> {
    const response = await this.request.get(endpoint, { params });
    ApiUtil.logCall('GET', response);
    return response;
  }

  protected async post(endpoint: string, data: unknown): Promise<APIResponse> {
    const response = await this.request.post(endpoint, { data });
    ApiUtil.logCall('POST', response);
    return response;
  }

  protected async delete(endpoint: string): Promise<APIResponse> {
    const response = await this.request.delete(endpoint);
    ApiUtil.logCall('DELETE', response);
    return response;
  }
}
