import dotenv from 'dotenv';
import { execFileSync } from 'child_process';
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

/** Keychain service name under which `npm run secrets:store` saves the secrets (macOS only). */
export const KEYCHAIN_SERVICE = 'aiqe-capstone';
const keychainCache = new Map<string, string | undefined>();

/**
 * Reads a secret from the macOS Keychain, where it is stored encrypted.
 * Used when the variable is not set in the environment or .env, so secrets need not sit in a
 * plain-text file. In CI (Linux) the value comes from the encrypted GitHub Actions secret instead.
 */
function fromKeychain(name: string): string | undefined {
  if (process.platform !== 'darwin') return undefined;
  if (!keychainCache.has(name)) {
    let value: string | undefined;
    try {
      value = execFileSync('security', ['find-generic-password', '-s', KEYCHAIN_SERVICE, '-a', name, '-w'], {
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'ignore'], // never echo Keychain errors or values
      }).trim() || undefined;
    } catch {
      value = undefined; // not stored in the Keychain
    }
    keychainCache.set(name, value);
  }
  return keychainCache.get(name);
}

/** A secret: environment / .env first (CI), otherwise the macOS Keychain. */
function optionalSecret(name: string): string | undefined {
  return optional(name) ?? fromKeychain(name);
}

function requiredSecret(name: string): string {
  const value = optionalSecret(name);
  if (!value) {
    throw new Error(
      `Missing secret ${name}. Store it encrypted with "npm run secrets:store -- ${name}" (macOS Keychain) or set it in .env.`,
    );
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
  /** Email or username accepted by GitHub's sign-in form. */
  get loginEmail() { return optional('GITHUB_LOGIN_EMAIL') ?? this.username; },
  get password() { return requiredSecret('GITHUB_PASSWORD'); },
  get token() { return requiredSecret('GITHUB_TOKEN'); },
  get testRepository() { return required('GITHUB_TEST_REPOSITORY'); },
  /** Base32 secret of the authenticator app; only needed if the account uses 2FA. */
  get totpSecret() { return optionalSecret('GITHUB_TOTP_SECRET'); },
  /** True when a real token is configured (used to send it on public read-only calls too). */
  get hasToken() { return optionalSecret('GITHUB_TOKEN') !== undefined; },
};

/** Where the logged-in browser session is saved (git-ignored via /playwright/.auth/). */
export const AUTH_STATE_FILE = path.resolve(__dirname, '../../playwright/.auth/user.json');
