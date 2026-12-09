# Requirement Review: GitHub UI + API Automation Capstone

| | |
|---|---|
| **Project** | AIQE Capstone B6: Playwright + TypeScript framework for GitHub UI and REST API |
| **Sources** | [Capstone brief (detailed)](../Artifacts/CapstoneProject_GitHub_Detailed_SunilBansal.docx) · [GitHub Requirements Specification v1.0](../Artifacts/GitHub_Application_Requirements_Specification_UI_API.docx) · [Capstone summary](../Artifacts/CapstoneProject_GitHub_UI_API.docx) · [Quick Start Guide](../Artifacts/GitHub_QuickStartGuide.docx) |
| **Prepared** | 2026-12-08 |
| **Prepared with** | AI as Requirement Reviewer (Claude), using the Part 1 prompt ("separate Facts, Assumptions, Questions, Recommendations; do not invent requirements"). See AI usage log AI-009 |
| **Human review** | ☐ Pending. Read every row; anything marked *Assumption* or *Question* needs your confirmation |

Requirement IDs (FR-, API-, BR-, NFR-, WF-) refer to the GitHub Requirements Specification.

---

## 1. Business objective
Show, on a real public SaaS product (GitHub), that a quality engineer can:
- turn requirements into risk-based test scenarios;
- automate them through the UI and REST API in a maintainable Playwright framework;
- handle credentials securely;
- run the tests in CI;
- use AI responsibly, with human review and evidence.

The framework must be explainable in a demo and viva (brief Parts 22–24).

## 2. Features in scope (for automation)
| Area | Requirement IDs | Channel |
|---|---|---|
| Public repository search and no-result state | FR-SRCH-01 | UI |
| View repository: name, owner, visibility, default branch, README, tabs | FR-REP-02, FR-CONT-01, FR-BR-01 | UI, API |
| Public user profile | FR-PROF-01 | UI, API |
| Authenticated session and navigation | FR-AUTH-01, FR-NAV-01 | UI (stored session), API (token) |
| Create and delete a test repository | FR-REP-01, FR-REP-04, WF-01 | API (+ UI check) |
| List the user's repositories | FR-REP-02, API-PAGE-01 | API |
| API status codes, error bodies, headers, versioning | API-COM-01/02, API-STAT-01, API-ERR-01, API-RATE-01 | API |
| Privacy of private resources | BR-03, BR-09, NFR-PRIV-01 | UI, API |
| UI/API consistency of the same resource | BR-07 | Integrated |

## 3. Features out of scope
- **Copied from the specification §2:** enterprise administration, billing, Marketplace, Codespaces / Copilot / Packages / Discussions / Projects / Advanced Security, the Git transport protocol, mobile/desktop clients.
- **Excluded for this capstone (risk or effort), to be confirmed:**
  - updating profile or repository settings (FR-PROF-02, FR-REP-03);
  - forks (FR-REP-05);
  - file create/update/delete (FR-CONT-02/03);
  - branches create/compare/delete (FR-BR-02..04);
  - issues and pull requests (FR-ISS-*, FR-PR-*);
  - notifications (FR-NOTIF-01);
  - sign-out (FR-AUTH-02).

  The brief lists several of these as *bonus* only, and the brief also says "avoid destructive account-level UI operations".

## 4. Preconditions
- A GitHub account (organization email) and a dedicated **private** repository `AIQE_Capstone_B6_20261202` with a README on `main`.
- A fine-grained personal access token in `.env` (never committed). The required permissions are in §9.
- For signed-in UI tests: a saved browser session (`npm run auth:manual`) or `GITHUB_PASSWORD` (+ TOTP secret) in `.env`.
- Node.js 18+, Playwright browsers installed, internet access to github.com and api.github.com.

## 5. Facts, assumptions, questions, recommendations

### 5.1 Facts (stated in the sources or observed on the live product on 2026-12-07/08)
| # | Fact | Source |
|---|---|---|
| F1 | At least 3 UI and 3 API scenarios must be automated, including ≥1 negative UI, ≥1 negative API and ≥1 integrated scenario | Brief Part 17 |
| F2 | Test design must identify ≥5 UI and ≥5 API scenarios, including ≥2 negative, 1 correlation, 1 integrated, 1 configuration/security and 1 cleanup scenario | Brief Part 2 |
| F3 | Repositories created by tests must be under your own account, uniquely named (`aiqe-capstone-<timestamp>`), and only those may be deleted, after checking owner and name | Brief Part 5 |
| F4 | GitHub may require MFA, CAPTCHA, SSO or device verification; a stored Playwright session is an approved alternative and must not be committed | Brief Part 3, Spec §4 |
| F5 | Anonymous API calls are limited to **60 requests/hour** (header `X-RateLimit-Limit: 60` observed) | Live API, API-RATE-01 |
| F6 | An anonymous request for a **private** repository returns **404 "Not Found"**, not 403 | Live API and UI, BR-09 |
| F7 | `GET /user` without a token returns **401 "Requires authentication"**; with an invalid token, **401 "Bad credentials"** | Live API, API-STAT-01 |
| F8 | GitHub error bodies contain `message`, `documentation_url` and `status` | Live API, API-ERR-01 |
| F9 | The repository page shows name, visibility label, About description, the default-branch button, README and the Code / Issues / Pull requests / Actions tabs | Live UI, FR-REP-02 |
| F10 | GitHub Actions secret names cannot start with `GITHUB_` | GitHub Actions rules |

### 5.2 Assumptions (to confirm)
| # | Assumption | Impact if wrong |
|---|---|---|
| A1 | Public reference data stays stable: `microsoft/playwright` (default branch `main`, the description text) and user `octocat` | Assertions fail. Data lives only in `testdata/*.json`, so a change is a one-line fix |
| A2 | A brand-new public repository appears in the UI within ~45 s | The integrated test fails. It retries for 45 s |
| A3 | Creating and deleting a short-lived **public** test repository under your own account is acceptable to the programme (**confirmed by the trainer, Q2**) | If not, use the alternative integrated scenario (API vs UI comparison of an existing repository) |
| A4 | The API version `2022-11-28` stays supported | Requests may need a newer `X-GitHub-Api-Version` |
| A5 | UI labels and layout can change while the behaviour stays the same (Spec §4) | Locators may need updating. They are kept in page classes only |

### 5.3 Questions for the trainer / product owner
Answered by the trainer on 2026-12-09.

| # | Question | Trainer's answer | Effect on the project |
|---|---|---|---|
| Q1 | Do the signed-in UI tests need to run in CI, or is a local run plus evidence enough? (A session can't be stored in the repo safely) | A local run plus evidence is enough | No change. `ui-authenticated` runs locally after `npm run auth:manual`; CI skips it |
| Q2 | May a temporary **public** repository be created, or must test repositories be private? | Either is acceptable | No change. Assumption A3 is confirmed |
| Q3 | Are config names `GITHUB_USERNAME` / `GITHUB_TEST_REPOSITORY` (Quick Start Guide) acceptable instead of `GITHUB_USER_ID` / `GITHUB_TEST_REPO` (brief Part 8)? | Acceptable | No change |
| Q4 | Is `src/config/env.ts` acceptable instead of a root-level `config/env.ts` (brief Part 13 says "structure may be adjusted")? | Acceptable | No change |

### 5.4 Recommendations
| # | Recommendation |
|---|---|
| R1 | Use two tokens with minimum scope: a **push token** limited to the capstone repo (Contents + Workflows), and a **test token** (`AIQE_Capstone_PAT`, own account only, never the organization) with Administration: read/write, needed only for create/delete |
| R2 | Do cleanup in a fixture's teardown so it runs even when the test fails. Guard deletion with the name pattern **and** an owner check |
| R3 | Keep API traces off: Playwright traces record request headers, which would include the token |
| R4 | Run 1 worker with retries in CI to stay inside rate limits and absorb live-site slowness |

## 6. Risks
| # | Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|---|
| RK1 | Token leaks (chat, commit, logs, report, trace) | Medium | High | `.env` git-ignored, `.env.example` only; API logs show method/path/status only; API/integrated traces off; CI secret masked; a password shared in chat early on was not used and its rotation was advised (AI-002) |
| RK2 | Cleanup deletes the wrong repository | Low | **Critical** | `deleteTestRepository` refuses any name not matching `aiqe-capstone-<14 digits>-<4 chars>` or any owner other than `GITHUB_USERNAME` |
| RK3 | Orphaned test repositories when a run is killed mid-test | Low | Low | Unique prefix makes them easy to find; manual cleanup steps in README |
| RK4 | Rate limiting (60/h anonymous, secondary limits) | Medium | Medium | Token used in CI; 1 worker; retries |
| RK5 | Live site changes (locators, texts, reference data) | Medium | Medium | User-facing locators; locators only in page classes; data in JSON |
| RK6 | Login blocked by MFA / CAPTCHA / device verification | High | Medium | Stored session (`npm run auth:manual`); signed-in tests not run in CI |
| RK7 | AI suggestions accepted without checking | Medium | High | Generate → Review → Validate → Use; every suggestion checked against code or live site; rejections recorded (AI log §3.3) |

## 7. Testable acceptance criteria
| # | Criterion | Requirement IDs |
|---|---|---|
| AC1 | Searching "playwright" lists `microsoft/playwright`; opening it shows name, owner, URL, Public label, description, `main` branch, README and the Code/Issues/Pull requests/Actions tabs | FR-SRCH-01, FR-REP-02 |
| AC2 | A search with no matches shows "Your search did not match any repositories" and no results list | FR-SRCH-01 |
| AC3 | An invalid repository URL returns HTTP 404, "Page not found", and no repository header | FR-REP-02, BR-09 |
| AC4 | The private capstone repository returns 404 to anonymous UI and API clients | BR-03, BR-09, NFR-PRIV-01 |
| AC5 | `GET /user` with a valid token returns 200, JSON, `login` = configured user, `id` > 0 and the required fields | FR-AUTH-01, API-AUTH-01 |
| AC6 | `GET /user` with no token or an invalid token returns 401 with the documented message and `documentation_url`, and no user data | FR-AUTH-01, API-STAT-01, API-ERR-01 |
| AC7 | `GET /repos/{owner}/{repo}` returns name, owner, full name, visibility, default branch and URL matching the test data | FR-REP-02 |
| AC8 | `GET /user/repos` returns an array (≤ per_page) that includes the capstone repository | API-PAGE-01 |
| AC9 | `POST /user/repos` returns 201 with the requested name, owner, visibility, `main` and URL; the repository can be read back by the captured name; it is deleted (204) afterwards | FR-REP-01, FR-REP-04 |
| AC10 | For a repository created through the API, the UI shows the same name, owner, visibility and description | BR-07, WF-01 |
| AC11 | No secret value appears in the repository, logs, reports or traces | API-AUTH-01, NFR-SEC-03 |

## 8. Authentication requirements
| Channel | Mechanism | Where it lives |
|---|---|---|
| API | Fine-grained PAT, header `Authorization: Bearer <token>` | `.env` → `GITHUB_TOKEN`; CI secret `CAPSTONE_GITHUB_TOKEN` |
| UI | Stored browser session (`playwright/.auth/user.json`), created by `npm run auth:manual` or by automated login from `.env` | git-ignored; never used in CI |
| Negative | No token; a deliberately invalid, non-secret token string | `testdata/negativeApiData.json` |

## 9. Test data requirements
- **Non-secret data in JSON:** `testdata/uiData.json`, `apiData.json`, `negativeApiData.json` (public repo, user, search terms, invalid inputs, expected texts).
- **Secrets and per-person values in `.env`:** username, token, capstone repository name, optional password and TOTP secret.
- **Generated data:** `DataUtil.uniqueRepositoryName()` → `aiqe-capstone-<yyyyMMddHHmmss>-<4 chars>`.
- **Token permissions:**
  - Read-only API tests: no token, or any token.
  - `GET /user` and `/user/repos`: any fine-grained token for your account.
  - Create and delete: **Administration: Read and write**, with access to your account's repositories.

## 10. Cleanup requirements
1. Only repositories created by the current test are deleted, by the `testRepository` fixture after the test (pass or fail).
2. Before deleting, check the name against the test pattern and the owner against `GITHUB_USERNAME`. Anything else is refused with an error.
3. Log the result (`[CLEANUP] owner/name -> deleted`). A failed delete fails the test.
4. Manual fallback: delete any leftover `aiqe-capstone-*` repositories from github.com/settings/repositories (see README).

## 11. Automation opportunities
| | Opportunity | Chosen? |
|---|---|---|
| UI | Header search → result → repository details | ✅ |
| UI | Public profile | ✅ |
| UI | Negative: no results, invalid URL, private repo hidden | ✅ |
| UI | Signed-in dashboard, settings, own capstone repository | ✅ (local, needs a session) |
| UI | Branch selector, file listing, Issues/PR/Actions tab content, logout | Bonus / later |
| API | `GET /user`, `/users/{u}`, `/repos/{o}/{r}`, `/user/repos` | ✅ |
| API | `POST /user/repos` + `DELETE /repos/{o}/{r}` | ✅ |
| API | Negative: 401 ×2, 404 data-driven ×3, private 404 | ✅ |
| API | Contents, issues, PATCH repository, rate-limit endpoint | Bonus / later |
| UI + API | Create via API → check in UI → delete via API | ✅ |
| UI + API | Read via API → compare in UI (no token needed) | ✅ |
