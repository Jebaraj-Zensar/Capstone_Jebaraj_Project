# Hands-on Challenge: Custom Fixtures Framework Enhancement

**Framework:** Playwright + TypeScript, GitHub UI automation (AIQE Capstone)
**Date:** 2026-12-07
**Result:** `src/fixtures/customFixtures.ts` added (5 fixtures). All UI tests use fixtures. AI review done (0 critical, 3 important, 4 optional; 3 accepted, 1 modified, 3 rejected). 9 of 9 anonymous tests pass in Chromium, Firefox and WebKit (18 of 18 on a repeat run to check for flakiness).

> **Later changes (2026-12-08, capstone completion):** to match the detailed brief, some names changed after this challenge.
> - `SearchPage` → `SearchResultsPage`.
> - `open()` → `navigateTo()` / `openDashboard()` / `openProfileSettings()` / `openLoginPage()`.
> - `attachScreenshot()` → `takeScreenshot()` (via `ScreenshotUtil`).
> - Specs renamed to `repositorySearch`, `profileValidation`, `negativeRepository` and `authenticated/authenticatedNavigation`.
> - `test-data/` → `testdata/`.
>
> The fixtures file grew to include `homePage`, `profilePage`, API service fixtures and `testRepository`. The code snippets below show the state at the time of the challenge.

---

## Step 1: Review of the framework before fixtures

**1. Which page classes existed?**
`BasePage` (abstract), `HomePage` and `LoginPage`.

**2. How were page objects created?**
By hand inside each test, with `new XxxPage(page)`:

```ts
// tests/ui/authenticated/navigate-after-login.spec.ts (before)
import { test, expect } from '@playwright/test';
import { HomePage } from '../../../src/pages/HomePage';

test('dashboard shows the signed-in user', async ({ page }, testInfo) => {
  const home = new HomePage(page);                       // created here
  await home.open('/');
  await home.expectLoggedInAs(env.username);
  await expect(page.getByRole('link', { name: 'Sign in', exact: true })).toHaveCount(0);   // raw locator in the test
  ...
});

test('signed-in user can open profile settings ...', async ({ page }, testInfo) => {
  await page.goto('/settings/profile');
  const settings = new HomePage(page);                   // created again
  ...
});
```

**3. Where was the duplication?**
- The same `new HomePage(page)` line appeared in each test, with a different variable name each time (`home`, `settings`). With more pages and hundreds of tests, every test repeats the same setup lines.
- Each spec imported every page class it used, as well as `test`.
- A raw locator (`Sign in` link) sat in the test instead of in the page object, so dashboard knowledge was spread across files.
- `HomePage` was a vague name; the challenge's `DashboardPage` describes the signed-in home page more clearly.

---

## Steps 3–6: The fixture file

[`src/fixtures/customFixtures.ts`](../../src/fixtures/customFixtures.ts)

```ts
type PageFixtures = {
  loginPage: LoginPage;
  dashboardPage: DashboardPage;
  repositoryPage: RepositoryPage;   // bonus
  searchPage: SearchPage;           // bonus
  settingsPage: SettingsPage;       // added after the AI review
};

export const test = base.extend<PageFixtures>({
  loginPage:      async ({ page }, use) => { await use(new LoginPage(page)); },
  dashboardPage:  async ({ page }, use) => { await use(new DashboardPage(page)); },
  repositoryPage: async ({ page }, use) => { await use(new RepositoryPage(page)); },
  searchPage:     async ({ page }, use) => { await use(new SearchPage(page)); },
  settingsPage:   async ({ page }, use) => { await use(new SettingsPage(page)); },
});

export { expect } from '@playwright/test';
```

How it works: `page` → build the page object → `use(pageObject)` hands it to the test → the test runs → control returns after `use()` (teardown would go there; page objects need none).

---

## Steps 7–9: Tests refactored

| Test file | Before | After |
|---|---|---|
| `tests/ui/authenticated/navigate-after-login.spec.ts` | `new HomePage(page)` ×2, raw `Sign in` locator | `{ dashboardPage }` and `{ settingsPage }` fixtures, `verifyDashboard(username)` / `verifyProfileSettingsOpenFor(username)` |
| `tests/ui/repository-details.spec.ts` (new) | — | `{ repositoryPage }` fixture + JSON test data |
| `tests/ui/search.spec.ts` (new: positive and negative search) | — | `{ searchPage }` fixture + JSON test data |
| `tests/example.spec.ts` | Playwright wizard sample (playwright.dev) | Removed; replaced by real GitHub tests |
| `tests/auth.setup.ts` | `new LoginPage(...)`, `new HomePage(...)` | **Kept as direct creation on purpose**; see note below |

```ts
// After
import { test } from '../../../src/fixtures/customFixtures';

test('dashboard shows the signed-in user', async ({ dashboardPage }, testInfo) => {
  await dashboardPage.open();
  await dashboardPage.verifyDashboard(env.username);
  await dashboardPage.attachScreenshot(testInfo, 'dashboard-signed-in');
});
```

**Why `auth.setup.ts` doesn't use the fixtures:** the setup builds its own browser contexts. One loads the saved session to check whether it is still valid, the other starts a clean login. The fixtures are tied to the test's single default `page`, which can't do both. Forcing fixtures in here would make it harder to read, not easier.

**Step 8 questions**

| Question | Observation |
|---|---|
| Is the test cleaner? | Yes. The test body is only actions and checks; setup lines are gone. |
| Is object creation removed? | Yes. No `new XxxPage(page)` remains in any spec; each page object is built in one place. |
| Is readability improved? | Yes. The test's parameters (`{ dashboardPage }`) show which pages it uses, and names are the same in every test. |

---

## Step 10: Framework comparison

```
Before                                   After
Test                                     Fixtures (src/fixtures/customFixtures.ts)
├── import each page class               ├── create LoginPage
├── new LoginPage(page)                  ├── create DashboardPage
├── new HomePage(page)                   ├── create RepositoryPage
├── raw locators for checks              ├── create SearchPage
└── execute actions                      └── create SettingsPage
                                         Test
                                         ├── ask for fixtures by name
                                         └── execute actions + page-object checks
```

Other improvements made while refactoring:
- **New page objects:** `DashboardPage` (renamed from `HomePage`, with `verifyDashboard`), `RepositoryPage` and `SearchPage`.
- **Test data:** moved into [`test-data/ui-test-data.json`](../../test-data/ui-test-data.json).
- **Faster navigation:** `BasePage.open()` now waits for `domcontentloaded`. GitHub's repository page often doesn't fire `load` within 30 s; the web-first assertions already wait for the elements they need.
- **Type-checking:** added `tsconfig.json` (strict) and an `npm run typecheck` script. The whole project type-checks cleanly.
- **Locators checked first:** every new locator was checked on live github.com before use (each matched exactly one element).

---

## Execution evidence

![Execution report](evidence/custom-fixtures-execution-report.png)

`npx playwright test --project=chromium --project=firefox --project=webkit` → **9 passed**. With `--repeat-each=2` → **18 passed, 0 flaky**.

The two logged-in tests (`chromium-authenticated`) have been refactored and type-check, but they haven't run yet. They need the GitHub login to be set up first: put `GITHUB_PASSWORD` in `.env`, or run `npm run auth:manual`.

---

## Step 13: Bonus fixtures

Three extra fixtures, each used in a real test (`settingsPage` in the logged-in spec, added after review finding #2):
- **`repositoryPage`** in `repository-details.spec.ts`: checks the name, link, Public/Private label and About description of `microsoft/playwright`.
- **`searchPage`** in `search.spec.ts`: a positive search (`playwright` lists `microsoft/playwright`) and a negative one (a term with no matches shows "Your search did not match any repositories").

---

## Step 11–12: AI review and human-in-the-loop decisions

**How the review was done:** a separate AI reviewer agent (Claude) was given the challenge's exact Step 11 prompt ("Act as a Senior Playwright Test Architect… Critical / Important / Optional… 3 strengths, 3 improvements… do not overengineer") and the code to read. It was not given the author's reasoning, so the review wouldn't just confirm it. It was told not to open `.env`.

**Verdict from the reviewer:** "The fixture file is clean and correct for its scope. There are no Critical findings." The meaningful risks were in the code behind the fixtures.

**3 strengths it found**
1. The fixtures follow the standard pattern, are test-scoped and lazy, with a fresh page object per test on that test's own `page`, and no shared state.
2. There's one import point: `test` and `expect` are both exported from `customFixtures.ts`.
3. Authentication is done properly: one login in a setup project, the session saved and reused while valid, and no login inside the fixtures.

**Findings and decisions**

Each finding was checked against the code, and where possible against live GitHub, before deciding. The decisions below were **AI-proposed** and confirmed by me on 2026-12-09 in the "My decision" column.

| # | Level | Finding | Checked? | Proposed | What was done / why | My decision |
|---|---|---|---|---|---|---|
| 1 | Important | `LoginPage.login`: `waitForLoadState` after clicking Sign in returns at once, so the 2FA / device-check branches may be skipped and the test times out with a confusing error | ✅ Real: the current page is already loaded | **ACCEPT** | Replaced with `waitForURL` (leave `/login` and `/session`), with a clear error if still on the form (wrong credentials or CAPTCHA). The 2FA branch now waits for the code field or the "authenticator app" link | ✅ Agree: ACCEPT |
| 2 | Important | Settings test used raw `page.goto` plus `dashboardPage` to assert on the settings page, which is misleading | ✅ Real | **MODIFY** | The reviewer's first option (`dashboardPage.open('/settings/profile')`) wouldn't work because of finding 6. Used its second option instead: a small `SettingsPage` and `settingsPage` fixture | ✅ Agree: MODIFY |
| 3 | Important | The About-description locator uses `following-sibling::p[1]`, which is brittle | ✅ **Suggested fix was wrong**: the proposed `.BorderGrid-cell` locator matched **0 elements** on live github.com (tested on `microsoft/playwright` and `octocat/Hello-World`); the current locator matched 1 on both | **REJECT** | Kept the current locator. The risk of a GitHub markup change is real but accepted, and a failure would be loud, not silent | ✅ Agree: REJECT |
| 4 | Optional | A failing test attaches no screenshot or trace (manual screenshots run only at the end; traces only on retry, and there are no local retries) | ✅ Real | **ACCEPT** | `screenshot: 'only-on-failure'`, `trace: 'retain-on-failure'` in `playwright.config.ts`. A config change only, no code | ✅ Agree: ACCEPT |
| 5 | Optional | The `loginPage` fixture isn't used by any spec | ✅ True | **REJECT** (removal) | The challenge requires a LoginPage fixture, and it costs nothing because fixtures are lazy. Kept for future negative-login tests | ✅ Agree: keep the fixture |
| 6 | Optional | `DashboardPage.open()` / `LoginPage.open()` override `BasePage.open(path)` without the path, so `open('/x')` quietly goes elsewhere | ✅ Real (the same problem came up while refactoring) | **ACCEPT** | `DashboardPage` no longer overrides it; `LoginPage.open(path = '/login')` and `SettingsPage.open(path = '/settings/profile')` keep the parameter | ✅ Agree: ACCEPT |
| 7 | Optional | `data.repository as ExpectedRepository` hides JSON typos; use `satisfies` | ✅ Checked | **REJECT** | `satisfies` doesn't compile on a JSON import (`"Public"` is typed as `string`). A typo such as `"public"` would make `toHaveText` fail loudly, so nothing is silently hidden | ✅ Agree: REJECT |

**Result after the changes:** `npm run typecheck` passes, and the 9 anonymous tests still pass in all 3 browsers.

**Lesson for the viva:** the AI's diagnosis was right in 6 of 7 cases. But one suggested fix (#3) would have broken a passing test, and another (#2, first option) wouldn't have worked. Checking each suggestion against the real page and the code before accepting is the point of human-in-the-loop review.

---

## Step 14: What other fixtures would be useful? (AI recommendations for my evaluation)

| Suggested fixture | Problem solved | Needed? | Value | Complexity | AI suggestion | **My decision** |
|---|---|---|---|---|---|---|
| `githubApi` (API service layer built on Playwright's `request` with the token header) | API tests and the combined scenario need an authenticated client; avoids repeating base URL and headers | Yes: the capstone requires API automation | High | Low | Add when the API layer is built | ✅ Added (`githubApi` and related API fixtures) |
| `testRepository` (create a repo via API → give it to the test → delete it in teardown after `use()`) | The combined UI+API scenario must always clean up, even when the test fails | Yes: the combined scenario | High | Medium | Add with the combined scenario | ✅ Added; cleanup verified (201 → 204) on 2026-12-09 |
| `testData` fixture | Loading JSON | No: `import data from '...json'` is already one line | Low | Low | Don't add | ✅ Agree: not added |
| Login as a worker-scoped fixture (instead of the setup project) | Logging in once | No: the setup project + `storageState` is the approach Playwright recommends and already works | Low | Medium | Don't add | ✅ Agree: not added |
| Auto screenshot fixture | Screenshot after every test | No: the config option `screenshot: 'only-on-failure'` does this with no code | Low | Low | Use config instead | ✅ Agree: config option used |

---

## Self-review and mock interview answers (viva prep)

1. **What are Playwright fixtures?** Ready-made objects that Playwright builds before a test and passes in as parameters, such as `page`, `context`, `browser` and `request`. Each test gets its own fresh instances.
2. **Why use custom fixtures?** To set up our own objects (page objects, API clients, test data) in one place, so tests just ask for them by name.
3. **What problem do they solve?** Repeated `new XxxPage(page)` lines and setup/cleanup code copied into many tests. Ours removed every page-object creation from the specs.
4. **What is dependency injection?** A test declares what it needs (`{ dashboardPage }`) and something else (the Playwright runner) creates and supplies it. The test doesn't build its own dependencies.
5. **Fixtures vs creating page objects in tests?** Same objects, but they're built in one place, only when a test asks for them, and torn down automatically. Changing a constructor touches one file instead of every test.
6. **What is `use()`?** It hands the fixture's value to the test and waits until the test finishes. Code before `use()` is setup; code after it is teardown (for example, deleting a test repository).
7. **Advantages?** Less repeated code, consistent names, easier reading, one place to change, built-in cleanup, and fixtures are only built when a test needs them.
8. **When to avoid them?** For one-off objects used in a single test; when logic would end up hidden in fixtures, making tests hard to understand; or, like our `auth.setup.ts`, when a test needs several browser contexts that a single-page fixture can't provide.
9. **Can API services be fixtures?** Yes. A fixture can wrap Playwright's `request` with the base URL and token (the `githubApi` idea above), and can even create and delete test data around a test.
10. **How to review fixtures with AI?** Give the AI the fixture file and its context, with a structured prompt (readability, naming, risks, and so on). Then judge every suggestion yourself (**Accept / Modify / Reject**), check it against the code and run the tests before accepting anything, and record the decisions, as below.
