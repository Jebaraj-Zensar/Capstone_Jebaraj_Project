# Test Scenarios and Test Cases

Derived from [REQUIREMENT_REVIEW.md](REQUIREMENT_REVIEW.md). Requirement IDs refer to the GitHub Requirements Specification v1.0.
Prepared with AI as Test Designer (AI usage log AI-010). **Human review: ☐ pending**

**Status legend**
- ✅ Automated and passing (2026-12-08 run).
- 🔑 Automated; runs once `GITHUB_TOKEN` is in `.env` / CI secret.
- 🔐 Automated; runs with a saved signed-in session (local only).
- 📝 Designed, not automated.

**Type legend:** P = positive · N = negative · B = boundary · S = security/configuration · C = cleanup

## Minimum coverage check (brief Part 2 and Part 17)
| Requirement | Needed | Designed | Automated |
|---|---|---|---|
| UI scenarios identified | ≥ 5 | 11 | 10 |
| API scenarios identified | ≥ 5 | 13 | 11 |
| Negative scenarios | ≥ 2 | 9 | 9 |
| Correlation example | 1 | 2 | 2 (INT-01, API-06) |
| Integrated UI + API | 1 | 2 | 2 |
| Configuration / security | 1 | 6 | 5 |
| Cleanup | 1 | 2 | 2 |
| Automated UI / API (min 3 each, incl. 1 negative each) | 3 / 3 | — | 10 UI / 11 API ✅ |

---

## UI scenarios
| ID | Type | Scenario | Steps (summary) | Expected result | Req. IDs | Automated in | Status |
|---|---|---|---|---|---|---|---|
| UI-01 | P | Public repository search | Open github.com → header search "playwright" → open `microsoft/playwright` | On the search page; result count > 0; expected result listed; repo page shows name, owner, URL, Public, description, `main`, README, Code/Issues/Pull requests/Actions tabs | FR-SRCH-01, FR-REP-02, FR-BR-01 | `tests/ui/repositorySearch.spec.ts` | ✅ 3 browsers |
| UI-02 | P | Public user profile | Open github.com/octocat | Username in title and heading, profile URL, Repositories tab with count, followers/following | FR-PROF-01 | `tests/ui/profileValidation.spec.ts` | ✅ 3 browsers |
| UI-03 | N | Search with no matches | Home page → type a non-existent name in the header search → Enter | Lands on `/search?q=<term>&type=repositories`; 0 results; "Your search did not match any repositories"; no results list | FR-SRCH-01 | `tests/ui/negativeRepository.spec.ts` | ✅ 3 browsers |
| UI-04 | N | Invalid repository URL | Open `octocat/<non-existing>` | HTTP 404, "Page not found", no repository header | FR-REP-02 | `tests/ui/negativeRepository.spec.ts` | ✅ 3 browsers |
| UI-05 | N, S | Private repo hidden from anonymous visitor | Open the private capstone repo logged out | HTTP 404 "Page not found" (existence not revealed) | BR-03, BR-09, NFR-PRIV-01 | `tests/ui/negativeRepository.spec.ts` | ✅ 3 browsers |
| UI-06 | P | Authenticated dashboard | Open github.com with saved session | Signed in as the configured user; no "Sign in" link | FR-AUTH-01, FR-NAV-01 | `tests/ui/authenticated/authenticatedNavigation.spec.ts` | 🔐 |
| UI-07 | P | Protected page with session | Open /settings/profile | Stays on settings (no redirect to login) | FR-AUTH-01 | same | 🔐 |
| UI-08 | P | Dedicated capstone repository | Dashboard → open own capstone repo | Name, owner, Private, `main`, README contains "AIQE Capstone" | FR-REP-02, FR-NAV-01 | same | 🔐 |
| UI-09 | N | Sign out | Sign out → reopen /settings/profile | Redirected to login | FR-AUTH-02 | — | 📝 (would end the shared saved session; low value vs risk) |
| UI-10 | P | Open public repository details | Open github.com/microsoft/playwright directly | Name, owner, URL, Public; **Code** tab present | FR-REP-02 | `tests/ui/repositoryDetails.spec.ts` | ✅ 3 browsers |
| UI-11 | P | Profile → owner's repository | Open github.com/octocat → Repositories tab → click `Hello-World` | URL `?tab=repositories`, then `github.com/octocat/Hello-World`; repository header matches | FR-PROF-01, FR-NAV-01 | `tests/ui/profileValidation.spec.ts` | ✅ 3 browsers |

## API scenarios
| ID | Type | Scenario | Request | Expected result | Req. IDs | Automated in | Status |
|---|---|---|---|---|---|---|---|
| API-01 | P | Authenticated user | `GET /user` (token) | 200, JSON, `login` = configured user, `id` > 0, required fields | FR-AUTH-01, API-AUTH-01 | `tests/api/userApi.spec.ts` | 🔑 |
| API-02 | P | Public user | `GET /users/octocat` | 200, login, type, html_url, public_repos ≥ 0 | FR-PROF-01 | `tests/api/userApi.spec.ts` | ✅ |
| API-03 | P | Public repository details | `GET /repos/microsoft/playwright` | 200, JSON, name/owner/full_name/visibility/default_branch/html_url, rate-limit header present | FR-REP-02, API-RATE-01 | `tests/api/repositoryApi.spec.ts` | ✅ |
| API-04 | P | Own private repository | `GET /repos/{me}/AIQE_Capstone_B6_20261202` (token) | 200, private = true, visibility private, `main` | FR-REP-02, BR-03 | `tests/api/repositoryApi.spec.ts` | 🔑 |
| API-05 | P | List my repositories | `GET /user/repos?per_page=100` | 200, array, 0 < length ≤ 100, required fields, contains capstone repo | API-PAGE-01 | `tests/api/repositoryApi.spec.ts` | 🔑 |
| API-06 | P, C | Create test repository + correlation + cleanup | `POST /user/repos` → `GET` by captured name → `DELETE` | 201 with name/owner/public/`main`/description/URL; read-back id matches; delete 204 | FR-REP-01, FR-REP-04 | `tests/api/repositoryApi.spec.ts` (+ `testRepository` fixture) | 🔑 |
| API-07 | N, S | No token on protected endpoint | `GET /user` (no auth) | 401 "Requires authentication", documentation_url, no user data | FR-AUTH-01, API-STAT-01 | `tests/api/userApi.spec.ts` | ✅ |
| API-08 | N, S | Invalid token | `GET /user` (bad token) | 401 "Bad credentials", documentation_url | API-AUTH-01, API-STAT-01 | `tests/api/userApi.spec.ts` | ✅ |
| API-09 | N | Missing resources (data-driven ×3) | `GET /repos/...`: non-existing repo, non-existing owner, invalid name | 404 "Not Found", body has message + documentation_url | API-STAT-01, API-ERR-01 | `tests/api/repositoryApi.spec.ts` | ✅ ×3 |
| API-10 | N, S | Private repo, anonymous client | `GET /repos/{me}/AIQE_Capstone_B6_20261202` (no auth) | 404 (concealed), no repository fields | BR-09, NFR-PRIV-01 | `tests/api/repositoryApi.spec.ts` | ✅ |
| API-11 | B | Pagination bounds | `GET /user/repos?per_page=1`, `=100`, `=101` | 1 item; ≤ 100 items; capped at 100 | API-PAGE-01 | — | 📝 |
| API-12 | N | Duplicate repository name | `POST /user/repos` with an existing name | 422, no second repository created | FR-REP-01, BR-04 | — | 📝 (needs the create token; next candidate) |
| API-13 | P | List public repositories | `GET /repositories` | 200, JSON array, length > 0; each entry has id/name/full_name/owner/html_url and is public | FR-REP-02, API-PAGE-01 | `tests/api/repositoryApi.spec.ts` | ✅ |

## Integrated UI + API scenarios
| ID | Type | Scenario | Flow | Expected result | Req. IDs | Automated in | Status |
|---|---|---|---|---|---|---|---|
| INT-01 | P, C | Create → verify in UI → delete → confirm gone | 1. API create (201, name checked, created = true) → 2. capture `html_url`, UI (Chromium) open it, check name/owner/Public/description/`main`, screenshot → 3. API delete (204, created = false) → 4. API GET returns 404 | UI matches API; repo deleted; 404 afterwards. The fixture still deletes it if any step fails | WF-01, BR-07, FR-REP-01/04 | `tests/integrated/createAndValidateRepository.spec.ts` | 🔑 |
| INT-02 | P | API vs UI consistency (alternative flow) | API `GET microsoft/playwright` → UI open returned `html_url` → compare | Name, owner, visibility, description, default branch equal | BR-07 | `tests/integrated/apiUiConsistency.spec.ts` | ✅ |

## Authentication, configuration and security scenarios
| ID | Scenario | Expected result | How it's covered | Status |
|---|---|---|---|---|
| SEC-01 | Missing `GITHUB_TOKEN` | Tests needing it fail with "Missing environment variable GITHUB_TOKEN. Set it in .env" | `src/config/env.ts`; seen in the 2026-12-08 run | ✅ |
| SEC-02 | `.env` never committed | `git check-ignore .env` matches; only `.env.example` tracked | `.gitignore` | ✅ |
| SEC-03 | Token not in logs/traces/reports | API logs show method/path/status only; traces off for `api` and `integrated` projects | `ApiUtil.logCall`, `playwright.config.ts` | ✅ |
| SEC-04 | CI uses a secret, not code | Workflow reads `secrets.CAPSTONE_GITHUB_TOKEN`; warns if missing | `.github/workflows/playwright.yml` | ✅ |
| SEC-05 | Saved session never committed | `playwright/.auth/` git-ignored | `.gitignore` | ✅ |
| SEC-06 | Least-privilege token | Push token limited to 1 repo; test token limited to own account | Token settings (manual check) | 📝 manual |

## Cleanup scenarios
| ID | Scenario | Expected result | Covered by |
|---|---|---|---|
| CLN-01 | Test-created repository is deleted even if the test fails | Fixture teardown deletes it; `[CLEANUP] … -> deleted`; failed delete fails the test | `testRepository` fixture (API-06, INT-01) |
| CLN-02 | Cleanup refuses anything it didn't create | `deleteTestRepository` throws for a non-matching name or another owner | `GitHubRepositoryService.deleteTestRepository` |

## CI execution scenarios
| ID | Scenario | Expected result | Status |
|---|---|---|---|
| CI-01 | Push to `main` | Workflow runs type-check + `test:capstone`, uploads HTML report | ✅ configured (first run after push) |
| CI-02 | Manual run with suite choice | Run Workflow → choose capstone/ui/api/integrated/smoke | ✅ configured |
| CI-03 | Pull request to `main` | Same checks on the PR | ✅ configured |
| CI-04 | Secret missing | Warning annotation; token tests fail with the clear config message | ✅ configured |
