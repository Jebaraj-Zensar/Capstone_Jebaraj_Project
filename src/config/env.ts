import dotenv from 'dotenv';
import path from 'path';

// Load .env from the project root (git-ignored). In CI, values come from GitHub Actions secrets.
// override: .env wins over variables already exported in the shell (e.g. another GITHUB_TOKEN).
// CI has no .env file, so there the workflow's environment variables are used.
dotenv.config({ path: path.resolve(__dirname, '../../.env'), quiet: true, override: true });

const PLACEHOLDERS = new Set(['', 'your_username', 'your_pat_token', 'your_password', 'your_totp_secret']);

function optional(name: string): string | undefined {
  const value = process.env[name]?.trim();
  return value && !PLACEHOLDERS.has(value) ? value : undefined;
}

function required(name: string): string {
  const value = optional(name);
  if (!value) {
    throw new Error(`Missing environment variable ${name}. Set it in .env (see .env.example).`);
  }
  return value;
}

/**
 * Single source of configuration for the framework.
 * Getters are lazy, so a test only fails on a missing variable it actually uses.
 */
export const env = {
  get uiBaseUrl() { return optional('GITHUB_UI_BASE_URL') ?? 'https://github.com'; },
  get apiBaseUrl() { return optional('GITHUB_API_BASE_URL') ?? 'https://api.github.com'; },
  get username() { return required('GITHUB_USERNAME'); },
  get password() { return required('GITHUB_PASSWORD'); },
  get token() { return required('GITHUB_TOKEN'); },
  get testRepository() { return required('GITHUB_TEST_REPOSITORY'); },
  /** Base32 secret of the authenticator app; only needed if the account uses 2FA. */
  get totpSecret() { return optional('GITHUB_TOTP_SECRET'); },
  /** True when a real token is configured (used to send it on public read-only calls too). */
  get hasToken() { return optional('GITHUB_TOKEN') !== undefined; },
};

/** Where the logged-in browser session is saved (git-ignored via /playwright/.auth/). */
export const AUTH_STATE_FILE = path.resolve(__dirname, '../../playwright/.auth/user.json');
