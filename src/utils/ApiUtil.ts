import { APIResponse } from '@playwright/test';

/** Shared API helpers: common headers, safe logging, safe parsing. Never logs headers or bodies. */
export class ApiUtil {
  /** Headers GitHub recommends for every REST call (spec API-COM-01, API-COM-02). */
  static commonHeaders(): Record<string, string> {
    return {
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
    };
  }

  /** One line per call: method, path and status only, so tokens can never reach logs or reports. */
  static logCall(method: string, response: APIResponse): void {
    const { pathname, search } = new URL(response.url());
    console.log(`[API] ${method} ${pathname}${search} -> ${response.status()}`);
  }

  /** Parses JSON, failing with a readable message (not a SyntaxError) if the body isn't JSON. */
  static async parseJson<T>(response: APIResponse): Promise<T> {
    try {
      return (await response.json()) as T;
    } catch {
      throw new Error(`Expected a JSON body from ${new URL(response.url()).pathname} (HTTP ${response.status()}).`);
    }
  }
}
