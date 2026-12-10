# AI Usage Evidence Log

**Project:** Playwright + TypeScript Framework for GitHub UI/API Automation, AI, and CI
**Application under test:** https://github.com (UI) · https://api.github.com (API)
**Required workflow for every AI output:** Generate → Review → Validate → Use

This log records each time AI was used on the capstone: what was asked, what came back, how a person reviewed and checked it, and what was finally used. AI-generated output is not assumed to be correct. Every entry must show the human review (HITL).

---

## 1. How to use this log

1. **Log the interaction when it happens**, not at the end of the project. Copy the template in section 5.
2. **Never paste secrets** (GitHub tokens, `.env` values) into a prompt or into this log. Write `<REDACTED>` instead.
3. Fill in **Review** and **Validation** only after you have actually done them. Leave them as `Pending` until then.
4. Link the **evidence**: the file or commit where the output ended up, a test run, or a screenshot in `docs/ai-usage/evidence/`.
5. Update the summary tables in section 3 whenever you add an entry.

### Allowed values

| Field | Values |
|---|---|
| **Phase** | P1 Analyze Requirements · P2 Design Test Scenarios · P3 Build Framework · P4 UI Automation · P5 API Automation · P6 Combined UI+API · P7 Review with AI · P8 CI (GitHub Actions) · P9 Documentation · P10 Presentation / Viva |
| **AI role** | Requirement Reviewer · Test Designer · Code Generator · Code Reviewer · Framework Advisor · Debugging Assistant · CI Reviewer |
| **Decision** | Accepted as-is · Accepted with changes · Rejected |
| **Status** | Pending · Reviewed · Validated · Used |

---

## 2. AI tools used

| Tool | Version / model | Used for | Access notes |
|---|---|---|---|
| Claude Code (VS Code extension) | Claude Opus 5.5 | Setting up the log, framework design, code generation and review | Local workspace only; no tokens shared |
| Claude independent reviewer agents (started from Claude Code) | Claude | Code, framework and CI reviews (AI-008, AI-012). Given the code but not the author's reasoning, so the review isn't anchored | Told not to open `.env` |

---

## 3. Summary (keep updated)

### 3.1 Coverage by phase

| Phase | Entries | Accepted as-is | Accepted with changes | Rejected |
|---|---|---|---|---|
| P1 Analyze Requirements | 2 | 1 | 1 | 0 |
| P2 Design Test Scenarios | 1 | 1 | 0 | 0 |
| P3 Build Framework | 4 | 3 | 1 | 0 |
| P4 UI Automation | 5 | 2 | 3 | 0 |
| P5 API Automation | 3 | 1 | 2 | 0 |
| P6 Combined UI+API | 3 | 1 | 2 | 0 |
| P7 Review with AI | 2 | 0 | 2 | 0 |
| P8 CI (GitHub Actions) | 2 | 1 | 1 | 0 |
| P9 Documentation | 1 | 0 | 1 | 0 |
| P10 Presentation / Viva | 0 | 0 | 0 | 0 |

### 3.2 Coverage by AI role (the six roles in the summary brief, plus CI Reviewer from the detailed brief)

| AI role | Used? | Entry IDs |
|---|---|---|
| Requirement Reviewer | ☑ | AI-005, AI-009 |
| Test Designer | ☑ | AI-010, AI-015 |
| Code Generator | ☑ | AI-003, AI-004, AI-006, AI-007, AI-011, AI-015 |
| Code Reviewer | ☑ | AI-008 |
| CI Reviewer | ☑ | AI-012 |
| Framework Advisor | ☑ | AI-001, AI-002, AI-006, AI-007, AI-012, AI-014 |
| Debugging Assistant | ☑ | AI-013, AI-014 |

### 3.3 Where AI was wrong or needed correcting

Your strongest viva evidence. List every case where you caught and fixed an AI mistake.

| Entry | What the AI got wrong | How it was caught | Fix applied |
|---|---|---|---|
| AI-008 | The reviewer suggested replacing the About-description locator with `.BorderGrid-cell:has(About) p`, saying it was "more robust" | Tested on live github.com before accepting: **0 matches** on two repositories (the current locator matched 1 on both) | Suggestion rejected; current locator kept |
| AI-008 | The reviewer's first fix for the settings test (`dashboardPage.open('/settings/profile')`) wouldn't have worked: `DashboardPage.open()` ignored the path (its own finding #6) | Read the code before applying | Used its alternative instead (`SettingsPage` fixture) and fixed `open()` |
| AI-008 | Suggested `satisfies` for JSON test data | Checked the types: `"Public"` in a JSON import is a `string`, so `satisfies` wouldn't compile | Rejected |
| AI-007 | AI's `tsconfig.json` used `moduleResolution: "node"`, removed in TypeScript 7 | `npx tsc --noEmit` failed | Switched to `module: preserve` / `moduleResolution: bundler` |
| AI-011 | AI imported a type `Playwright` that `@playwright/test` doesn't export | Type-check failed | Used `PlaywrightWorkerArgs['playwright']` |
| AI-011 | A bulk edit for review finding A4 also escaped regex characters inside a **URL** (`/${escapeRegExp(username)}`) and escaped one name **twice** | Read the diff before running tests | Reverted those two spots; escaping kept only inside `RegExp` |
| AI-011 | `tsconfig.json` included a non-existent `test-data` folder after the data moved to `testdata/` | Independent review finding A7, confirmed with grep | Fixed the path |
| AI-012 | The reviewer suggested removing `getPageTitle()` / `getCurrentURL()` as unused | Checked against the brief: Part 4 explicitly suggests them for BasePage | Rejected; kept |
| AI-014 | The AI tried to set the repository secret itself, piping the token from `.env` | Claude Code's safety check blocked it | I set the secret myself; the AI only gave the command |
| AI-012 | The reviewer suggested `vars.GITHUB_USERNAME` instead of `github.repository_owner` | Owner = the personal account for this repository; an extra variable adds setup and nothing else | Rejected |

---

## 4. Entries

### AI-001 — Set up AI usage tracking for the capstone

| Field | Detail |
|---|---|
| **Date** | 2026-12-03 |
| **Phase** | P1 Analyze Requirements | 2 | 1 | 1 | 0 |
| **AI role** | Framework Advisor |
| **Tool** | Claude Code (Claude Opus 5.5) |
| **Input given to AI** | `CapstoneProject_GitHub_UI_API.docx` (capstone brief, no secrets; now in `Artifacts/`) |
| **Prompt** | "Can you please help me to track the AI usage for this capstone project end-to-end as AI usage evidence and documentation purpose." |
| **AI output** | Read the brief. Created `docs/ai-usage/AI_USAGE_LOG.md` (this log, with a phase/role structure based on the brief's Implementation Approach and AI Usage Guidelines), `docs/ai-usage/RESPONSIBLE_AI_CHECKLIST.md` and the `docs/ai-usage/evidence/` folder. |
| **Review (human)** | Checked the phases and roles against the brief's Implementation Approach and AI Usage Guidelines. The template was later extended with the Part 15 fields (accepted/rejected suggestions, reason, final implementation, responsible AI consideration) |
| **Validation** | Compared against the brief's deliverables: the AI usage log and the Responsible AI checklist both exist and are filled in |
| **Decision** | Accepted with changes |
| **Changes made by me** | Asked for the Part 15 fields to be added after reading the detailed brief |
| **Evidence** | `docs/ai-usage/` |
| **Status** | Used |

### AI-002 — Set up the git repository "AIQE_Capstone_B6_20261202" and make the first commit

| Field | Detail |
|---|---|
| **Date** | 2026-12-03 |
| **Phase** | P3 Build Framework | 4 | 3 | 1 | 0 |
| **AI role** | Framework Advisor |
| **Tool** | Claude Code (Claude Opus 5.5) |
| **Input given to AI** | Project folder (brief + `docs/ai-usage/`); no secrets |
| **Prompt** | "Can you please create a repository with the name "AIQE_Capstone_B6_20261202" for this project, commit the code with message "first commit" and push the code to server." |
| **AI output** | Ran `git init` (branch `main`) and added a `.gitignore` that excludes `.env`, `node_modules/`, Playwright reports and test results. Made the commit "first commit". The GitHub CLI (`gh`) was not installed, so the AI could not create the remote repository itself. It walked me through installing `gh` and logging in with a **fine-grained personal access token limited to this one repository**, then pushed the commit. |
| **Responsible AI notes** | (1) I shared my GitHub password in the chat by mistake. The AI refused to use it, told me to change it, and pointed out that GitHub doesn't accept passwords for git anyway. (2) The AI advised against the browser login, because it would have given access to all repositories including the QE-CoE organization. A token scoped to one repository (Contents + Workflows: read/write) was used instead. (3) The token value was never shared with the AI. |
| **Review (human)** | `.gitignore` checked: `.env`, `.env.*`, `playwright/.auth/` and screenshots are excluded; only `.env.example` is tracked. Password change: see the Responsible AI checklist, item 1 |
| **Validation** | 2026-12-09: `git ls-files` on `main` contains no `.env`, no session file and no screenshots; the repository on GitHub shows the project files |
| **Decision** | Accepted with changes |
| **Changes made by me** | Created the private repository on github.com myself and scoped the token to it. |
| **Evidence** | `.gitignore`; commit "first commit"; https://github.com/krishnamachary-nt-sundar/AIQE_Capstone_B6_20261202 (private) |
| **Status** | Used |

### AI-003 — Set up the Playwright project with the default wizard options

| Field | Detail |
|---|---|
| **Date** | 2026-12-03 |
| **Phase** | P3 Build Framework | 4 | 3 | 1 | 0 |
| **AI role** | Code Generator |
| **Tool** | Claude Code (Claude Opus 5.5) |
| **Input given to AI** | Project folder; no secrets |
| **Prompt** | "Can you please help me to initialize a new playwright project here by following the default options in the npx init playwright wizard?" |
| **AI output** | Ran `npm init playwright@latest -- --quiet` (wizard defaults: TypeScript, `tests/` folder, no GitHub Actions workflow, browsers installed). This created `package.json`, `package-lock.json`, `playwright.config.ts` and `tests/example.spec.ts`, with `@playwright/test` 1.65.2. The existing `.gitignore` (which excludes `.env`) was kept. |
| **Review (human)** | Checked `playwright.config.ts` and the versions (`@playwright/test` 1.65.2). The wizard's `example.spec.ts` was later replaced by real tests (AI-007) |
| **Validation** | AI ran `npx playwright test`: **6 passed** (2 example tests × Chromium, Firefox, WebKit). The config has been the base of every later run |
| **Decision** | Accepted as-is |
| **Changes made by me** | — |
| **Evidence** | `package.json`, `playwright.config.ts`, `tests/example.spec.ts`; test run output above |
| **Status** | Used |

### AI-004 — Write the README and move the problem statement into Artifacts/

| Field | Detail |
|---|---|
| **Date** | 2026-12-03 |
| **Phase** | P9 Documentation | 1 | 0 | 1 | 0 |
| **AI role** | Code Generator |
| **Tool** | Claude Code (Claude Opus 5.5) |
| **Input given to AI** | Capstone brief, current project files; no secrets |
| **Prompt** | (#4) "Since, it is a capstone project which is created to implement the learning of AIQE using playwright in the GitHub application, I will request to track all the AI usage as well as created the required ReadMe file which can be helpful for reference purpose." (#5) "I have created a folder with name Artifacts where I have kept the Capstone project problem statement." Follow-up: "do the 4 and 5" |
| **AI output** | Found that no `Artifacts/` folder existed in the project; created it and moved the brief there with `git mv` (keeps its git history). Wrote `README.md`: overview, tech stack, setup, secrets handling with a fine-grained token, run commands, current and planned project structure, planned scenarios, an AI-assisted development section linking to `docs/ai-usage/`, and a progress table against the required deliverables. Planned items are clearly marked as planned, not done. |
| **Review (human)** | README rewritten on 2026-12-08 to the brief's Part 20 structure; versions and commands match `package.json` |
| **Validation** | 2026-12-09: every relative link in `README.md` points to a file or folder that exists |
| **Decision** | Accepted with changes |
| **Changes made by me** | README rewritten to the detailed brief (Part 20) once it was available |
| **Evidence** | `README.md`. The `Artifacts/` folder was later removed from the repository at my request (2026-12-10); the Word files remain in the git history |
| **Status** | Used |

### AI-005 — Check the project against the GitHub Quick Start Guide

| Field | Detail |
|---|---|
| **Date** | 2026-12-03 |
| **Phase** | P3 Build Framework | 4 | 3 | 1 | 0 |
| **AI role** | Requirement Reviewer |
| **Tool** | Claude Code (Claude Opus 5.5) |
| **Input given to AI** | The "GitHub Quick Start Guide" text (no secrets) |
| **Prompt** | Pasted the full GitHub Quick Start Guide with no extra instruction. |
| **AI output** | Checked the project against the guide's Capstone Readiness Checklist. Installed `dotenv` and turned on its loading in `playwright.config.ts`. Created `.env.example` (placeholders, committed) and a local `.env` (git-ignored; `GITHUB_TOKEN` left as a placeholder for me to fill in). Created `.github/workflows/`. Updated the README's configuration section to the guide's variable names. Flagged that the current token cannot create or delete repositories (needed later for the combined scenario). |
| **Review (human)** | Variable names follow the Quick Start Guide; the trainer confirmed they are acceptable (Requirement Review Q3, 2026-12-09) |
| **Validation** | AI checked: `git check-ignore` confirms `.env` is ignored and `.env.example` is tracked; dotenv loads all 5 variables; `npx playwright test` still passes 6 out of 6 |
| **Decision** | Accepted as-is |
| **Changes made by me** | — |
| **Evidence** | `.env.example`, `playwright.config.ts`, `.github/workflows/`, `README.md` |
| **Status** | Used |

### AI-006 — Automate the GitHub UI login

| Field | Detail |
|---|---|
| **Date** | 2026-12-03 |
| **Phase** | P4 UI Automation | 5 | 2 | 3 | 0 |
| **AI role** | Code Generator + Framework Advisor |
| **Tool** | Claude Code (Claude Opus 5.5) |
| **Input given to AI** | Project files; no credentials (password and token were **not** given to the AI) |
| **Prompt** | "I want to automate the login" |
| **AI output** | Checked the live github.com/login page first; each locator (`Username or email address`, `Password`, `Sign in` button) matched exactly 1 element. Built: `src/config/env.ts` (typed config with a clear error for missing values), `BasePage` (navigation, logged-in check via `<meta name="user-login">`, screenshots), `HomePage`, `LoginPage` (sign-in, optional 2FA TOTP via `otpauth`, and clear errors for email device verification or 2FA without a secret), and `tests/auth.setup.ts`. The setup signs in once, saves the session to `playwright/.auth/user.json` (git-ignored) and reuses it while valid; `npm run auth:manual` signs in by hand for accounts that can't be automated. Added `chromium-authenticated` and `setup` projects to `playwright.config.ts` and a "Navigate after authentication" spec (2 tests). New dependencies: `otpauth`. |
| **Design choice (why)** | Logging in once and reusing the session instead of logging in in every test: faster, and avoids GitHub's rate limits and new-device email checks, which would make tests flaky. |
| **Review (human)** | Read `LoginPage.ts` and `auth.setup.ts`. Chose `npm run auth:manual` (sign in by hand once) for the main account instead of storing the password and 2FA seed |
| **Validation** | 2026-12-09: signed in with `npm run auth:manual`; the session was saved to the git-ignored `playwright/.auth/user.json`; `ui-authenticated` **4 of 4 passed** (setup + dashboard, settings, private capstone repository). The automated 2FA path (`#app_totp`) is not used and remains unvalidated |
| **Decision** | Accepted with changes |
| **Changes made by me** | Used manual sign-in instead of the automated password login |
| **Evidence** | `src/`, `tests/auth.setup.ts`, `tests/ui/authenticated/navigate-after-login.spec.ts`, `playwright.config.ts` |
| **Status** | Used |

### AI-007 — Custom Fixtures challenge: build fixtures and refactor tests

| Field | Detail |
|---|---|
| **Date** | 2026-12-07 |
| **Phase** | P4 UI Automation | 5 | 2 | 3 | 0 |
| **AI role** | Code Generator + Framework Advisor |
| **Tool** | Claude Code (Claude Opus 5.5) |
| **Input given to AI** | The "Hands-on Challenge: Custom Fixtures Framework Enhancement" brief (pasted); project files; no secrets |
| **Prompt** | Pasted the full Custom Fixtures challenge with no extra instruction. |
| **AI output** | Reviewed the framework (Step 1). Created `src/fixtures/customFixtures.ts` with `loginPage`, `dashboardPage`, `repositoryPage`, `searchPage` (and later `settingsPage`). Renamed `HomePage` to `DashboardPage` (`verifyDashboard`). New `RepositoryPage`, `SearchPage` and `test-data/ui-test-data.json`. Refactored the logged-in spec and added `repository-details.spec.ts` and `search.spec.ts` (positive and negative), replacing the wizard's `example.spec.ts`. Added `tsconfig.json` (strict) and `npm run typecheck`. `BasePage.open` now waits for `domcontentloaded`. Wrote `docs/challenges/CUSTOM_FIXTURES.md` (observations, before/after, comparison, extra-fixture evaluation, viva answers). |
| **Review (human)** | Read `customFixtures.ts` and the specs; the Step 14 decisions are confirmed in the write-up ("My decision" column) |
| **Validation** | AI checked every new locator on live github.com first (each matched 1 element). `npm run typecheck` passes. **9 of 9 passed** in Chromium, Firefox and WebKit; **18 of 18** with `--repeat-each=2` (no flakiness). Logged-in tests: on 2026-12-09 they ran and passed (4 of 4). Problem found and fixed: TypeScript 7 rejected `moduleResolution: node`, switched to `bundler` |
| **Decision** | Accepted with changes |
| **Changes made by me** | — |
| **Evidence** | `src/fixtures/customFixtures.ts`, `tests/ui/`, `docs/challenges/CUSTOM_FIXTURES.md`, `docs/challenges/evidence/custom-fixtures-execution-report.png` |
| **Status** | Used |

### AI-008 — Custom Fixtures challenge: independent AI review (Step 11) and triage (Step 12)

| Field | Detail |
|---|---|
| **Date** | 2026-12-07 |
| **Phase** | P7 Review with AI | 2 | 0 | 2 | 0 |
| **AI role** | Code Reviewer |
| **Tool** | Claude Code: a separate reviewer agent (Claude), given the code only, not the author's reasoning |
| **Input given to AI** | `src/fixtures/customFixtures.ts`, pages, specs, config (`.env` excluded on purpose) |
| **Prompt** | The challenge's Step 11 prompt, word for word: "Act as a Senior Playwright Test Architect. I have implemented Custom Fixtures. Review… Readability, Naming, Reusability, Maintainability, Playwright Best Practices, Risks, Improvement Opportunities. Categorize findings as Critical / Important / Optional. Provide 3 Strengths, 3 Improvements. Do not overengineer the framework." |
| **AI output** | 0 Critical, 3 Important, 4 Optional findings; 3 strengths. Full table in `docs/challenges/CUSTOM_FIXTURES.md` (Steps 11–12). |
| **Review (human)** | Each finding was checked against the code and live GitHub before deciding: **ACCEPT** 3 (#1, #4, #6); **MODIFY** 1 (#2 → `SettingsPage` fixture); **REJECT** 3 (#3 wrong locator, #5 keep `loginPage`, #7 `satisfies` doesn't compile). Decisions confirmed in the "My decision" column |
| **Validation** | After applying: `npm run typecheck` passes; 9 anonymous tests still pass in 3 browsers. |
| **Decision** | Accepted with changes |
| **Changes made by me** | — |
| **Evidence** | `docs/challenges/CUSTOM_FIXTURES.md`; `LoginPage.ts`, `SettingsPage.ts`, `playwright.config.ts` |
| **Status** | Used |

### AI-009 — Requirement review from the detailed brief and the GitHub requirements specification

| Field | Detail |
|---|---|
| **Date** | 2026-12-08 |
| **Phase** | P1 Analyze Requirements | 2 | 1 | 1 | 0 |
| **AI role** | Requirement Reviewer |
| **Tool** | Claude Code (Claude Opus 5.5) |
| **Input given to AI** | The 4 Word files now in `Artifacts/` (detailed brief, Requirements Specification v1.0, summary brief, Quick Start Guide); no secrets |
| **Prompt** | "Read these word files and try to complete it". The AI then applied the brief's Part 1 prompt: "Act as a Senior Quality Engineer… Identify ambiguities, missing acceptance criteria, assumptions, risks, dependencies… Do not invent missing requirements. Clearly separate Facts, Assumptions, Questions, Recommendations." |
| **AI output** | `docs/REQUIREMENT_REVIEW.md`: objective, in/out of scope (with requirement IDs), preconditions, 10 Facts (each with a source; F5–F9 checked live with curl/Playwright), 5 Assumptions, 4 Questions, 4 Recommendations, 7 Risks, 11 acceptance criteria, authentication, test data, cleanup, automation opportunities |
| **Accepted suggestions** | Scope, facts F1–F10, assumptions A1–A5, recommendations R1–R4, risks and acceptance criteria |
| **Rejected suggestions** | — |
| **Reason** | — |
| **Final implementation** | `docs/REQUIREMENT_REVIEW.md` |
| **Responsible AI consideration** | Facts limited to what the documents say or what was observed live; anything else is labelled Assumption or Question |
| **Review (human)** | Scope and assumptions confirmed. Questions Q1–Q4 asked and answered by the trainer on 2026-12-09; A3 (temporary public repository) confirmed |
| **Validation** | Live checks done by the AI: anonymous 404 for the private repo, 401 messages, the rate-limit header, repository page elements |
| **Decision** | Accepted as-is |
| **Evidence** | `docs/REQUIREMENT_REVIEW.md` |
| **Status** | Used |

### AI-010 — Test scenario design

| Field | Detail |
|---|---|
| **Date** | 2026-12-08 |
| **Phase** | P2 Design Test Scenarios | 1 | 1 | 0 | 0 |
| **AI role** | Test Designer |
| **Tool** | Claude Code (Claude Opus 5.5) |
| **Input given to AI** | The requirement review and the brief's Part 2 minimums |
| **Prompt** | Brief Part 14 Test Designer prompt: "Generate positive, negative and boundary test scenarios for GitHub repository search, repository validation and repository REST API operations. Group the scenarios as: UI, API, Integrated, Security and Configuration, Cleanup." |
| **AI output** | `docs/TEST_SCENARIOS.md`: 9 UI, 12 API, 2 integrated, 6 security/config, 2 cleanup, 4 CI scenarios, each traced to requirement IDs, with a minimum-coverage table and automation status |
| **Accepted suggestions** | All automated scenarios; the three not-automated ones with their recorded reasons |
| **Rejected suggestions** | Not automated, with reasons recorded: UI-09 sign-out (would end the shared saved session), API-11 pagination bounds and API-12 duplicate name (candidates for later) |
| **Reason** | Brief: "Quality is more important than feature count"; "avoid destructive account-level UI operations" |
| **Final implementation** | `docs/TEST_SCENARIOS.md` |
| **Responsible AI consideration** | No scenario relies on behaviour that wasn't documented or observed |
| **Review (human)** | Checked the coverage table against the brief's Part 2 / Part 17 minimums and the trace to requirement IDs |
| **Validation** | Each automated scenario links to the spec that implements it; the coverage table was checked against the brief's Part 2 / Part 17 numbers |
| **Decision** | Accepted as-is |
| **Evidence** | `docs/TEST_SCENARIOS.md` |
| **Status** | Used |

### AI-011 — Complete the framework: pages, API service layer, utilities, test data, tests, CI

| Field | Detail |
|---|---|
| **Date** | 2026-12-08 |
| **Phase** | P4 UI · P5 API · P6 Combined · P8 CI |
| **AI role** | Code Generator |
| **Tool** | Claude Code (Claude Opus 5.5) |
| **Input given to AI** | Brief Parts 3–13, project code; no secrets (`.env` values never read: only "set / placeholder" was checked) |
| **Prompt** | "Read these word files and try to complete it" |
| **AI output** | **Pages:** BasePage reworked to the brief (navigateTo, getPageTitle, getCurrentURL, takeScreenshot; private readonly locators), new GitHubHomePage, SearchResultsPage, ProfilePage, extended RepositoryPage. **Services:** BaseApiService, GitHubUserService, GitHubRepositoryService (guarded delete), GitHubApi. **Utils:** ScreenshotUtil, DataUtil, ApiUtil. **Fixtures:** API fixtures and `testRepository` (create + guaranteed cleanup). **Data:** `testdata/uiData.json`, `apiData.json`, `negativeApiData.json`. **Tests:** 8 UI, 12 API, 2 integrated, 1 cleanup sweep. **Config:** projects per layer, traces off where tokens or cookies flow, scripts per Part 12. **CI:** `.github/workflows/playwright.yml` |
| **Accepted suggestions** | The framework as built, after the changes from the independent review (AI-012) |
| **Rejected suggestions** | — |
| **Reason** | — |
| **Final implementation** | `src/`, `tests/`, `testdata/`, `playwright.config.ts`, `.github/workflows/playwright.yml` |
| **Responsible AI consideration** | Every locator and expected value checked live first. The invalid token in test data is a made-up, non-secret string. Repositories are only created under your own account and deleted by guarded cleanup. API logs never include headers. Traces are off wherever tokens or cookies flow |
| **Review (human)** | Read the code to be explained in the viva: pages, services, fixtures, the `testRepository` cleanup guard and the workflow |
| **Validation** | `npm run typecheck` passes. 2026-12-08: **24 of 24** non-token tests passed. 2026-12-09, with the test token: **20 of 20** passed (API, integrated, cleanup, Chromium UI), including create (201) → UI check → delete (204); **4 of 4** signed-in UI tests passed. No token appeared in any log |
| **Decision** | Accepted with changes |
| **Evidence** | `docs/evidence/capstone-run-report.png`; commits on `main` |
| **Status** | Used |

### AI-012 — Independent Framework Advisor and CI Reviewer review

| Field | Detail |
|---|---|
| **Date** | 2026-12-08 |
| **Phase** | P7 Review with AI · P8 CI |
| **AI role** | Framework Advisor + CI Reviewer |
| **Tool** | Separate Claude reviewer agent, given the code only, not the author's reasoning |
| **Input given to AI** | Framework code and workflow (`.env` excluded) |
| **Prompt** | Brief Part 14 prompts, word for word: "Act as a Senior Automation Architect. Review my Playwright UI framework, API Service Layer, configuration, test data and utility structure. Suggest: High-Priority, Medium-Priority, Future Enhancements, Security Risks, Unnecessary Complexity. Do not overengineer." **and** "Review the GitHub Actions workflow. Check: Security, Secret Handling, Dependency Installation, Playwright Browser Installation, Test Execution, Report Upload, Failure Handling, Maintainability." |
| **AI output** | 12 framework findings (A1–A12) + 10 CI findings (B1–B10), 3 strengths each |
| **Accepted suggestions** | **A1** `.env` overrides shell variables · **A3** traces off for signed-in tests (cookies) · **A4** escape data in regexes · **A7** wrong tsconfig folder · **A8** one shared `GitHubError` type · **A9** encode path segments · **A10** meaningless `>= 0` assertion replaced · **B1** token only in test steps, not `npm ci` · **B6** unique artifact name per attempt · **B8** type-check before browser install · removed unused `env.has`; derived the name pattern from the prefix |
| **Accepted with changes** | **A2** password + 2FA seed in one file: documented "prefer `auth:manual`; automated login only with a test account" (code kept) · **A5** >100 repos: added `affiliation=owner` (full pagination left as a known limitation) · **A6 + B5** orphaned repos: a `cleanup` project + CI sweep step (repos older than 15 min only), and push runs are no longer cancelled · **A12** rate limit: `publicGithubApi` sends the token when available; new `anonymousGithubApi` for no-auth tests · **B2/B3/B4** PRs skip `@cleanup`; runs without the secret skip `@auth` with a warning |
| **Rejected suggestions** | Remove `getPageTitle`/`getCurrentURL` (the brief asks for them) · don't save screenshots to `/screenshots` (the brief's ScreenshotUtil builds paths) · A11 merge UI/API capstone data (different casing per channel is clearer) · B2 protected environment (single-owner private repo; overkill) · B6 pin actions to SHAs + Dependabot (Playwright's own template uses tags; overkill here) · B7 fixed Node version (`lts/*` matches the template) · B9 `vars.GITHUB_USERNAME` · B10 job summary (optional) |
| **Reason** | Each finding was checked against the code first. Accepted where it fixed a real defect or a security gap; rejected where it conflicted with the brief or added setup without solving a real problem ("do not overengineer") |
| **Final implementation** | Changes in `src/config/env.ts`, `src/pages/*`, `src/services/*`, `src/fixtures/customFixtures.ts`, `playwright.config.ts`, `tests/cleanup/`, `.github/workflows/playwright.yml`, `README.md` |
| **Responsible AI consideration** | Most accepted items are security fixes: token exposure to dependency scripts, cookies in traces, orphaned public repositories |
| **Review (human)** | Accept/reject decisions confirmed as listed above |
| **Validation** | After the changes: type-check passes; 24 of 24 non-token tests pass; workflow YAML valid |
| **Decision** | Accepted with changes |
| **Evidence** | This entry; commit history |
| **Status** | Used |

### AI-013 — Debugging: repository page timeout (2026-12-07)

| Field | Detail |
|---|---|
| **Date** | 2026-12-07 (recorded 2026-12-08) |
| **Phase** | P4 UI Automation | 5 | 2 | 3 | 0 |
| **AI role** | Debugging Assistant |
| **Tool** | Claude Code (Claude Opus 5.5) |
| **Input given to AI** | Failure: `page.goto: Timeout 30000ms exceeded … navigating to "https://github.com/microsoft/playwright", waiting until "load"` |
| **Prompt** | (During AI-007.) Brief Part 14 style: likely root cause, evidence, debugging steps, safe resolution, prevention |
| **AI output** | **Root cause:** GitHub's repository page keeps loading assets, so the `load` event comes late or never within 30 s, although the content is usable much earlier. **Evidence:** the same navigation succeeded at once with `waitUntil: 'domcontentloaded'`, and the elements were found. **Resolution:** `BasePage.navigateTo` waits for `domcontentloaded`; assertions use Playwright's built-in waiting. **Prevention:** one central navigation method in BasePage |
| **Accepted suggestions** | `domcontentloaded` + web-first assertions |
| **Rejected suggestions** | Raising the navigation timeout (it would hide the cause and slow every test) |
| **Reason** | Fixes the cause, not the symptom |
| **Final implementation** | `src/pages/BasePage.ts` → `navigateTo()` |
| **Responsible AI consideration** | The first possible cause wasn't assumed: checked by re-running with the other wait strategy |
| **Review (human)** | Confirmed the cause by re-running with the other wait strategy |
| **Validation** | All repository-page tests pass in 3 browsers; repeat runs show no flakiness |
| **Decision** | Accepted as-is |
| **Evidence** | `src/pages/BasePage.ts` |
| **Status** | Used |

### AI-014 — Test token, full validation and CI hardening

| Field | Detail |
|---|---|
| **Date** | 2026-12-09 |
| **Phase** | P5 API · P6 Combined · P8 CI |
| **AI role** | Framework Advisor + Debugging Assistant |
| **Tool** | Claude Code (Claude Opus 5.5) |
| **Input given to AI** | Screenshots of GitHub settings pages (no token values visible); trainer answers to Q1–Q4. The token itself was never given to the AI |
| **Prompt** | "can i complete the rest of the part?" and follow-ups ("I remeber creating the Key so how to check it?", "complete these also") |
| **AI output** | Walked through creating a **second** fine-grained token (`AIQE_Capstone_PAT`: own account only, Administration read/write) instead of regenerating the push token, which would have broken `git push`. Checked the token only by length, prefix and a `GET /user` call, never printing it. Ran the full suite. Recorded the trainer's answers. CI run 48244450968 hung for 20+ minutes in "Install Playwright browsers" (about 1 minute normally): the AI cancelled it and added `timeout-minutes: 10` to that step |
| **Accepted suggestions** | Separate test token with minimum scope; step timeout for the browser install |
| **Rejected suggestions** | — |
| **Reason** | Least privilege, and a stuck download should fail fast rather than hold the job for 30 minutes |
| **Final implementation** | `.github/workflows/playwright.yml`; `CAPSTONE_GITHUB_TOKEN` repository secret; `docs/REQUIREMENT_REVIEW.md` §5.3 |
| **Responsible AI consideration** | The AI tried to set the repository secret itself by piping the token from `.env`; Claude Code's safety check **blocked** that action. I ran the command myself instead, so the secret was set by me, and its value was never displayed. A local check confirmed no token or session cookie in the HTML report |
| **Review (human)** | Checked the token settings on the GitHub page before generating it (owner = my account, not the organisation) |
| **Validation** | Local: 20 of 20 (API, integrated, cleanup, Chromium UI) and 4 of 4 signed-in UI tests passed. **CI run 48247473379: success, 29 passed in 1.1 min** with the token tests included; 2 test repositories created and deleted; sweep found 0 leftovers. Run: https://github.com/krishnamachary-nt-sundar/AIQE_Capstone_B6_20261202/actions/runs/48247473379 |
| **Decision** | Accepted as-is |
| **Changes made by me** | Created the token and set the secret myself |
| **Evidence** | Test run output; `gh secret list` shows `CAPSTONE_GITHUB_TOKEN`; commit history |
| **Status** | Used |

### AI-015 — Add the trainer's scenario list; keep secrets encrypted; remove generated files

| Field | Detail |
|---|---|
| **Date** | 2026-12-09 |
| **Phase** | P4 UI · P5 API · P6 Combined · P3 Build Framework |
| **AI role** | Test Designer + Code Generator |
| **Tool** | Claude Code (Claude Opus 5.5) |
| **Input given to AI** | The scenario list (UI, API, E2E) pasted into chat; project code. No secrets |
| **Prompt** | "Keep the keys encripted and also try to remove unwanted files" and, with the pasted scenario list, "do it do these?" |
| **AI output** | **Gap analysis** of the list against the existing tests, then: UI-10 open a repository directly + Code tab; UI-11 profile → Repositories tab → `Hello-World` → URL; UI-01 result count > 0; UI-03 now types into the search box and checks the search URL and "0 results"; API-13 `GET /repositories`; INT-01 rewritten as 4 named steps with a `created` flag (true → false), deletion as a test step and a 404 check afterwards. **Secrets:** `env.ts` reads `GITHUB_TOKEN` / `GITHUB_PASSWORD` / `GITHUB_TOTP_SECRET` from the macOS Keychain when they are not in `.env`; `scripts/secrets.sh` (store/check/remove, value never shown). **Clean-up:** deleted 28 MB of generated screenshots and old reports; `npm run clean` and `npm run auth:clear`; VS Code hides `node_modules` |
| **Accepted suggestions** | All of the above |
| **Rejected suggestions** | Merging the `@types/node` `.d.ts` files (third-party package files; `npm ci` would restore them). Encrypting the saved browser session (Playwright must read it as plain text; it is git-ignored and can be deleted with `auth:clear`) |
| **Reason** | Covers every item of the list without duplicating existing tests; the fixture keeps its safety-net delete so a failing step never leaves a repository behind |
| **Final implementation** | `src/pages/SearchResultsPage.ts`, `ProfilePage.ts`, `RepositoryPage.ts`; `src/services/GitHubRepositoryService.ts`; `src/fixtures/customFixtures.ts`; `tests/ui/repositoryDetails.spec.ts` (new), `repositorySearch`, `profileValidation`, `negativeRepository`; `tests/api/repositoryApi.spec.ts`; `tests/integrated/createAndValidateRepository.spec.ts`; `src/config/env.ts`; `scripts/secrets.sh`; `package.json`; `.vscode/settings.json` |
| **Responsible AI consideration** | Every new locator and expected value was checked on live GitHub first (throwaway script: search URL, "0 results" heading, profile → Hello-World, `/repositories` shape). Keychain lookups never print values or errors |
| **Review (human)** | Gap analysis checked against the pasted list |
| **Validation** | `npm run typecheck` passes. **36 of 36** passed (UI × 3 browsers, API, integrated); new UI tests repeated (16 of 16, Chromium + WebKit); cleanup sweep found 0 leftovers. E2E: POST 201 → UI → DELETE 204 → GET 404 |
| **Decision** | Accepted as-is |
| **Changes made by me** | — |
| **Evidence** | Test run output; commit history |
| **Status** | Used |

<!-- Add new entries below, newest last. -->

---

## 5. Entry template (copy for each new interaction)

```markdown
### AI-0XX — <short title>

| Field | Detail |
|---|---|
| **Date** | YYYY-MM-DD |
| **Phase** | P? <phase name> |
| **AI role** | <Requirement Reviewer / Test Designer / Code Generator / Code Reviewer / Framework Advisor / Debugging Assistant> |
| **Tool** | <tool + model> |
| **Input given to AI** | <files / context shared; confirm no secrets> |
| **Prompt** | "<exact prompt, secrets replaced with <REDACTED>>" |
| **AI output** | <summary of what it produced; link files> |
| **Review (human)** | <what you checked: correctness, locators, assertions, security, fit with framework design> |
| **Validation** | <how you proved it works: test run command + result, CI run link, manual check> |
| **Decision** | Accepted as-is / Accepted with changes / Rejected |
| **Accepted suggestions** | <which AI suggestions were used> |
| **Rejected suggestions** | <which were not used> |
| **Reason** | <why accepted / rejected> |
| **Final implementation** | <what ended up in the project> |
| **Responsible AI consideration** | <secrets, permissions, privacy, destructive actions, invented requirements> |
| **Changes made by me** | <what you changed and why; if rejected, why> |
| **Evidence** | <file paths, commit SHA, CI run URL, screenshot in docs/ai-usage/evidence/> |
| **Status** | Pending / Reviewed / Validated / Used |
```
