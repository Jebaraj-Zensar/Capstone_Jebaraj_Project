# Demo and Viva Preparation

Answers are specific to **this** framework. Read each one and open the file it mentions until you can explain it without notes.

## Demo plan (about 12 minutes, brief Part 22)
| # | Show | Say |
|---|---|---|
| 1 | Capstone brief + requirements spec → `docs/REQUIREMENT_REVIEW.md` | Scope, facts vs assumptions, the risks (token leak, wrong-repo deletion) and how they shaped the design |
| 2 | `docs/TEST_SCENARIOS.md` coverage table | Why these scenarios; traceability to FR/API/BR IDs; what was deliberately not automated |
| 3 | Folder tree (README) | Layers: tests → fixtures → pages / services / utils → config + testdata |
| 4 | `tests/ui/repositorySearch.spec.ts` → `SearchResultsPage` / `RepositoryPage` | POM, private readonly locators, user-facing locators, no locators in tests |
| 5 | `npm run test:ui -- --project=ui-chromium --headed` | Live run; then `npm run report` with step screenshots |
| 6 | `tests/api/repositoryApi.spec.ts` → `GitHubRepositoryService` | Service layer; status + fields + business data + error bodies; data-driven 404s |
| 7 | `customFixtures.ts` → `testRepository` | Create → use → guaranteed cleanup; the delete guard |
| 8 | `tests/integrated/createAndValidateRepository.spec.ts` | Correlation: name and URL from the API response drive the UI |
| 9 | `.env.example`, `.gitignore`, `env.ts` | Secrets handling; the clear error when a value is missing |
| 10 | GitHub → Actions run + downloaded report | CI steps, the secret, why signed-in UI tests are local only |
| 11 | `docs/ai-usage/AI_USAGE_LOG.md` §3.3 | Where AI was wrong and how it was caught; accept/reject reasoning |
| 12 | Challenges and what's next | Below |

**Challenges faced → solutions**
| Challenge | Solution |
|---|---|
| GitHub login: 2FA, device checks, organization access | Stored session (`auth:manual`), fine-grained token scoped to your account |
| Repository page never fired `load` within 30 s | `domcontentloaded` + Playwright's built-in waits on assertions (AI-013) |
| Token could leak through traces and reports | Traces off for API, integrated and signed-in projects; method/path/status-only API log |
| Deleting test repositories safely | Fixture teardown + name-pattern + owner guard + sweep |
| AI reviewer suggested a locator that matched nothing | Checked on live GitHub before accepting; rejected |

## Viva questions (brief Part 23)
**Why this UI scenario?** Search → open → validate is the most common visitor journey (FR-SRCH-01, FR-REP-02) and covers many page elements in one flow. The negative ones (no results, invalid URL, private repo hidden) cover the error states and the privacy rule BR-09.

**Why this API scenario?** `GET /user` proves authentication works. `GET /repos` checks the core resource. `POST` + `DELETE` show creating data with cleanup. 401/404 show error handling. Together they cover API-AUTH-01, API-STAT-01 and API-ERR-01.

**Why POM?** Locators and page actions live in one class per page, so a UI change means one edit. Tests read like steps.

**Why BasePage?** Shared behaviour only: `navigateTo` (one wait strategy), `getPageTitle`, `getCurrentURL`, `takeScreenshot`, and the signed-in user check. Feature actions stay in their own pages.

**Why private readonly locators?** *Private*: tests can't reach into the page, so all interaction goes through meaningful methods. *Readonly*: a locator can't be reassigned by mistake after the constructor sets it.

**Why a service layer?** Endpoints, base URL, headers, authentication and logging live in one place. Tests only state the scenario and assert. If GitHub changes an endpoint or header, one file changes.

**Why externalised configuration?** Different users and environments (local vs CI) need different values, and secrets must never be in code. `env.ts` checks required values and fails with a clear message.

**How is the token secured?**
- **Locally:** it's in `.env`, which is git-ignored; only `.env.example` is committed.
- **In CI:** it's the secret `CAPSTONE_GITHUB_TOKEN`, given only to the test steps and masked in logs.
- **Kept out of output:** it never appears in logs (method/path/status only) or traces (off where tokens flow).
- **Least privilege:** the token is fine-grained and limited to your own account.
- **Never shared:** it was never given to AI.

**What is correlation?** Using a value from one response in a later step. Here the `name` and `html_url` from `POST /user/repos` drive both the API read-back and the UI navigation.

**How does the integrated test work?** The `testRepository` fixture creates a uniquely named public repository through the API. The test takes its URL from the response, opens it in the browser, and checks name, owner, visibility, description and default branch (retrying for up to 45 s while GitHub catches up). After the test, the fixture deletes it via the API and logs the result.

**What happens if an API request fails?** Services return the response; tests assert the status with a message (e.g. a 403 on create explains the missing *Administration* permission). Non-JSON bodies give a readable error (`ApiUtil.parseJson`). On CI, retries absorb short glitches. Creates are never blindly retried inside a test, because POST isn't idempotent (API-IDEM-01).

**How is cleanup performed?** In fixture teardown, which runs after the test whether it passed or failed. `deleteTestRepository` refuses any name not matching `aiqe-capstone-<14 digits>-<4 chars>` and any owner other than `GITHUB_USERNAME`. A sweep (`npm run cleanup:test-repos`, also run in CI) removes leftovers older than 15 minutes.

**Why did you accept an AI suggestion?** Example: moving the token from job-level to step-level env in CI (B1). It was a real exposure (`npm ci` runs third-party install scripts), the fix was small, and the run still worked.

**Why did you reject one?** Example: the reviewer's "more robust" About locator matched **0 elements** on live GitHub. Another: it proposed removing `getPageTitle()`, which the brief explicitly asks for.

**How does GitHub Actions run the tests?**
1. On push, PR or manual trigger: checkout → Node LTS → `npm ci` → type-check → install browsers → `npm run test:capstone` with retries and 1 worker.
2. Upload the HTML report.
3. Sweep leftover test repositories.

Without the secret, `@auth` tests are skipped with a warning; PRs skip `@cleanup` tests.

**How would you debug a CI-only failure?**
1. Download the report artifact and read the error, the failure screenshot and (for UI) the trace.
2. Compare the environment: secret present? rate limit (403/429)? different browser version? timing (CI uses 1 worker)?
3. Reproduce locally with `CI=1` and the same suite.
4. Add logging if needed, and fix the cause rather than raising timeouts.

**What would you improve next?**
- Pagination for `/user/repos` (follow the `Link` header).
- The duplicate-name 422 test.
- Run the signed-in UI tests in CI through a dedicated test account.
- Response schema checks if the suite grows.

### Technical quick answers
| Topic | Answer |
|---|---|
| `let` / `const` vs `var` | Block scope vs function scope; `const` can't be reassigned |
| Arrow functions | Shorter syntax; no own `this` |
| Promises / `async`-`await` | Every Playwright call is async; `await` waits for each step in order |
| Destructuring | `async ({ repositoryPage }) =>` picks fixtures out of the test arguments |
| TypeScript `interface` | Describes data shapes, e.g. `GitHubRepository`, `ExpectedRepository` |
| `private` / `readonly` / `protected` | Encapsulation in the page objects; `protected page` is visible to subclasses |
| Playwright fixtures | Values Playwright builds for each test and tears down after; `use()` hands them to the test |
| Web-first assertions | `expect(locator).toBeVisible()` keeps retrying until true or timeout |
| `storageState` | Saved cookies/localStorage; reused to start already signed in |
| Projects | Same tests, different settings (browser, auth, traces); `dependencies` makes `setup` run first |
