# AIQE Capstone: GitHub UI + API Automation Framework

**Playwright · TypeScript · AI-assisted · GitHub Actions** (AIQE programme, batch B6)

![Playwright Tests](https://github.com/krishnamachary-nt-sundar/AIQE_Capstone_B6_20261202/actions/workflows/playwright.yml/badge.svg)

## Project objective
A maintainable automation framework that tests **GitHub** through its web UI and its REST API. It shows:
- requirement analysis and risk-based test design;
- a Page Object Model and API service layer;
- secure configuration and safe test-data cleanup;
- CI in GitHub Actions;
- responsible, evidenced use of AI (Generate → Review → Validate → Use).

| Application under test | URL |
|---|---|
| UI | https://github.com |
| REST API | https://api.github.com |

**Problem statement and requirements:** the programme's capstone brief and the GitHub Requirements Specification v1.0 (provided by the trainer; not stored in this repository). Requirement IDs used here come from that specification.

---

## Scope
**In scope (automated):**
- repository search and no-result state;
- repository details;
- public profile;
- authenticated navigation;
- the dedicated capstone repository;
- authenticated user, repository details, listing, create/delete via API;
- 401/404 negative and privacy cases;
- UI/API consistency.

**Out of scope:** issues, pull requests, branches/files changes, settings changes, notifications, sign-out. The reasons are in [docs/REQUIREMENT_REVIEW.md §3](docs/REQUIREMENT_REVIEW.md).

## Core features
| Requirement (brief Part 17) | Where |
|---|---|
| Requirement analysis, assumptions and risks | [docs/REQUIREMENT_REVIEW.md](docs/REQUIREMENT_REVIEW.md) |
| UI / API test design (traceable to requirement IDs) | [docs/TEST_SCENARIOS.md](docs/TEST_SCENARIOS.md) |
| ≥3 automated UI scenarios, incl. negative | 10 UI tests: [tests/ui/](tests/ui/) |
| ≥3 automated API scenarios, incl. negative | 13 API tests: [tests/api/](tests/api/) |
| ≥1 integrated UI + API scenario | 2: [tests/integrated/](tests/integrated/) |
| Page Object Model + BasePage | [src/pages/](src/pages/) |
| API service layer | [src/services/](src/services/) |
| Configuration via `.env` | [src/config/env.ts](src/config/env.ts), [.env.example](.env.example) |
| JSON test data | [testdata/](testdata/) |
| Utility classes | [src/utils/](src/utils/): ScreenshotUtil, DataUtil, ApiUtil |
| Reporting and screenshots | HTML report, screenshots on failure + per step, API operation log |
| GitHub Actions workflow | [.github/workflows/playwright.yml](.github/workflows/playwright.yml) |
| AI usage evidence, Responsible AI checklist | [docs/ai-usage/](docs/ai-usage/) |

## Bonus enhancements implemented
- **Custom fixtures** for every page object and API service, plus a `testRepository` fixture that creates a repository and always deletes it ([write-up](docs/challenges/CUSTOM_FIXTURES.md)).
- **Storage-state login**: sign in once and reuse the session; automated or manual login, optional 2FA.
- **Multiple browsers**: Chromium, Firefox, WebKit.
- **Create and delete repository**, **correlation**, **API data-driven tests**, **custom API request contexts**, **reusable headers**, **rate-limit header check**.
- **Tags** (`@ui @api @integrated @negative @security @auth @cleanup @smoke`), **retries on CI**, **screenshot attachments**, **trace on failure** (UI only, for security).
- **CI:** manual trigger with suite choice, step-level secret, a leftover-repository sweep, a status badge.
- **AI:** independent AI reviews by role, with recorded accept/modify/reject decisions.

---

## Prerequisites
- Node.js 18+ (developed on 26.7) and npm
- Git
- A GitHub account. For token tests: a fine-grained personal access token (see below)

## Installation
```bash
git clone https://github.com/krishnamachary-nt-sundar/AIQE_Capstone_B6_20261202.git
cd AIQE_Capstone_B6_20261202
npm ci
npx playwright install --with-deps
cp .env.example .env      # then fill in your values (never commit .env)
```

## Environment variables (`.env`)
| Variable | Needed for | Notes |
|---|---|---|
| `GITHUB_UI_BASE_URL` / `GITHUB_API_BASE_URL` | all | Default to github.com / api.github.com |
| `GITHUB_USERNAME` | auth, privacy, create tests | Your GitHub username |
| `GITHUB_TEST_REPOSITORY` | capstone repo tests | `AIQE_Capstone_B6_20261202` |
| `GITHUB_TOKEN` | tests tagged `@auth` | Fine-grained PAT, **your account only** (never the organization). Read tests: any permissions. Create/delete: **Administration: Read and write** |
| `GITHUB_PASSWORD`, `GITHUB_TOTP_SECRET` | automated UI login only | Prefer `npm run auth:manual`. Keeping a password and a 2FA seed in one file weakens 2FA, so use the automated path only with a dedicated test account |

`src/config/env.ts` reads these values and checks that the required ones are present. It stops with a clear message, e.g. *"Missing secret GITHUB_TOKEN…"*, and never prints values.

### Keeping secrets encrypted
`.env` is plain text. Store the secrets (`GITHUB_TOKEN`, and if used `GITHUB_PASSWORD`, `GITHUB_TOTP_SECRET`) **encrypted** instead:

| Where | How | Storage |
|---|---|---|
| Your Mac | `npm run secrets:store -- GITHUB_TOKEN`, paste the value at the hidden prompt, then **delete that line from `.env`** | macOS Keychain (encrypted, unlocked by your login) |
| GitHub Actions | Repository secret `CAPSTONE_GITHUB_TOKEN` | Encrypted by GitHub, masked in logs |

`env.ts` looks in the environment / `.env` first and then in the Keychain (service `aiqe-capstone`). `npm run secrets:check` shows what is stored (never the values) and warns if a secret is still in `.env`; `npm run secrets:remove -- GITHUB_TOKEN` deletes it. On other systems, keep using `.env`.

The saved browser session (`playwright/.auth/user.json`) holds login cookies in plain text, which Playwright needs to read. It is git-ignored; delete it with `npm run auth:clear` when you no longer need it.

## Test execution
| Command | Runs |
|---|---|
| `npm run test:capstone` | UI (3 browsers) + API + integrated: **the CI suite** |
| `npm run test:ui` | Anonymous UI tests in Chromium, Firefox, WebKit |
| `npm run test:ui:auth` | Signed-in UI tests (uses or creates the saved session) |
| `npm run auth:manual` | Opens a browser; sign in by hand once (handles 2FA/CAPTCHA); the session is saved |
| `npm run test:api` | API tests |
| `npm run test:integrated` | UI + API tests |
| `npm run test:smoke` / `npm run test:negative` | By tag |
| `npm run cleanup:test-repos` | Deletes leftover `aiqe-capstone-*` repositories older than 15 min |
| `npm run typecheck` | Strict TypeScript check |
| `npm run report` | Opens the last HTML report |
| `npm run secrets:store` / `secrets:check` / `secrets:remove` | Encrypted secrets in the macOS Keychain (see above) |
| `npm run auth:clear` | Deletes the saved browser session |
| `npm run clean` | Deletes generated screenshots, test results and reports |

Without a token, add `-- --grep-invert @auth` to run everything that needs none.

---

## Framework architecture
```
Test (tests/**)          what to check: readable steps + assertions
   │ asks for fixtures by name
Fixtures (src/fixtures)  build page objects / API services / test repository; clean up after
   ├── Page objects (src/pages)      locators (private readonly) + page actions; BasePage = shared behaviour
   ├── Services (src/services)       endpoints, auth, headers, logging; return APIResponse
   └── Utils (src/utils)             ScreenshotUtil, DataUtil, ApiUtil
Config (src/config/env.ts) ← .env / Keychain / CI secrets      Test data (testdata/*.json)
```

```
.github/workflows/playwright.yml   CI
docs/                              Requirement review, test scenarios, AI evidence, viva prep, challenge write-up
scripts/secrets.sh                 Store / check / remove secrets in the macOS Keychain
src/config/env.ts                  Configuration (validates, never prints secrets)
src/fixtures/customFixtures.ts     Custom test object
src/pages/                         BasePage, GitHubHomePage, SearchResultsPage, RepositoryPage, ProfilePage,
                                   DashboardPage, LoginPage, SettingsPage
src/services/                      BaseApiService, GitHubUserService, GitHubRepositoryService, GitHubApi
src/utils/                         ScreenshotUtil, DataUtil, ApiUtil
testdata/                          uiData.json, apiData.json, negativeApiData.json
tests/auth.setup.ts                Signs in once, saves the session (git-ignored)
tests/ui/                          repositorySearch, repositoryDetails, profileValidation, negativeRepository
tests/ui/authenticated/            authenticatedNavigation (dashboard, settings, own repo)
tests/api/                         userApi, repositoryApi
tests/integrated/                  createAndValidateRepository, apiUiConsistency
tests/cleanup/                     sweepTestRepositories (safety net)
playwright.config.ts               Projects: setup, ui-chromium/firefox/webkit, ui-authenticated, api, integrated, cleanup
```

### UI test structure
Tests use fixtures (`homePage`, `searchResultsPage`, `repositoryPage`, `profilePage`, `dashboardPage`, `settingsPage`, `loginPage`). Locators live only in page classes, mostly user-facing (`getByRole`, `getByLabel`, `getByTestId`). Pages are opened with `waitUntil: 'domcontentloaded'`, and Playwright's built-in waits on each assertion handle timing.

### API test structure
Tests use `githubApi` (token), `publicGithubApi` (token if available), `anonymousGithubApi` (never a token) or `invalidTokenGithubApi` (non-secret bad token). Each gives `.users` and `.repositories`. Services build endpoints and send the `Accept` and `X-GitHub-Api-Version` headers. Tests check status, headers, business data and error bodies.

## Reporting
- **HTML report:** `playwright-report/`, opened with `npm run report`. It includes step screenshots and the API log lines.
- **Screenshot** on every failure; **trace** on failure for anonymous UI tests.
- **No traces** for API, integrated and signed-in tests, because traces would contain the token or session cookies.
- **API log** in the form `[API] GET /repos/microsoft/playwright -> 200`: method, path and status only.

## GitHub Actions execution
- **Triggers:** push to `main`, pull request to `main`, and manual (**Actions → Playwright Tests → Run workflow**, then choose a suite).
- **Steps:** checkout → Node LTS → `npm ci` → type-check → install browsers → tests → upload HTML report (artifact) → sweep leftover test repositories.
- **One-time setup:** repository **Settings → Secrets and variables → Actions → New repository secret** named `CAPSTONE_GITHUB_TOKEN`, with your test token as the value. Without it, CI skips `@auth` tests and shows a warning.
- Signed-in UI tests don't run in CI, because a personal session must never be stored in the repository.
- Pull requests don't run `@cleanup` tests, so they never create or delete repositories.

## AI usage
AI (Claude Code in VS Code) was used as Requirement Reviewer, Test Designer, Code Generator, Code Reviewer, Framework Advisor, CI Reviewer and Debugging Assistant. Every output went through **Generate → Review → Validate → Use**:
- the code and live GitHub were checked before accepting;
- the tests were run;
- decisions were recorded.

The independent AI reviews were run by separate agents that saw the code but not the author's reasoning.

- [AI usage log](docs/ai-usage/AI_USAGE_LOG.md): every interaction, with accepted and rejected suggestions and why. §3.3 lists the cases **where the AI was wrong**.
- [Custom fixtures challenge](docs/challenges/CUSTOM_FIXTURES.md): an AI review with accept/modify/reject decisions.

## Responsible AI precautions
- No token or password is given to AI tools. A password shared by mistake early on was not used, and changing it was advised (log AI-002).
- Secrets are kept encrypted: in the macOS Keychain locally and as an encrypted GitHub Actions secret in CI. `.env`, the saved session and screenshots are git-ignored. Only `.env.example` is committed.
- Least-privilege tokens: one push token limited to this repository; one test token limited to your own account.
- Deletion is guarded (name pattern + owner), and only repositories the tests created are deleted.
- Every AI suggestion is checked before use. See the [Responsible AI checklist](docs/ai-usage/RESPONSIBLE_AI_CHECKLIST.md).

## Known limitations
- Tests run against the live github.com. Changes to the UI, texts or reference data (`microsoft/playwright`, `octocat`) can break assertions; data is in `testdata/*.json`.
- Signed-in UI tests are local only (MFA/CAPTCHA/device checks; sessions must not be stored in CI).
- Anonymous API calls are limited to 60/hour per IP. Set `GITHUB_TOKEN` for heavy local runs.
- `GET /user/repos` checks the first 100 owned repositories (no pagination yet).
- The 2FA code field locator could not be checked without a 2FA login.
- The integrated create test makes a **public** repository for up to a minute (the trainer confirmed this is acceptable, Requirement Review Q2).

## Cleanup instructions
- Normally nothing is needed: the `testRepository` fixture deletes what it creates, even when a test fails.
- After an interrupted run: `npm run cleanup:test-repos`. It deletes only `aiqe-capstone-<timestamp>-xxxx` repositories you own that are older than 15 minutes.
- Manual: github.com → your repositories → search `aiqe-capstone-` → Settings → Delete.
- Local files: `rm -rf playwright-report test-results screenshots/*.png playwright/.auth`.
- When the capstone ends: delete your personal access tokens at https://github.com/settings/personal-access-tokens.

## Contributor
**krishnamachary-nt-sundar**: AIQE Capstone, Batch B6 (individual project)
