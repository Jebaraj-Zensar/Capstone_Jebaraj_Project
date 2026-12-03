# Responsible AI Checklist

**Project:** Playwright + TypeScript Framework for GitHub UI/API Automation
Tick an item only when it is true, and point to the proof. Recheck it before each submission or demo.

## 1. Secrets and access

| # | Check | Done | Evidence |
|---|---|---|---|
| 1.1 | No GitHub personal access token or `.env` value was pasted into any AI tool | ☐ | All prompts in `AI_USAGE_LOG.md` show `<REDACTED>` where needed |
| 1.2 | `.env` is listed in `.gitignore` and was never committed | ☐ | `.gitignore`; `git log --all -- .env` returns nothing |
| 1.3 | A `.env.example` with placeholder values only is committed | ☐ | `.env.example` |
| 1.4 | CI reads the token from GitHub Actions secrets, not from the code | ☐ | `.github/workflows/*.yml` uses `${{ secrets.… }}` |
| 1.5 | The token has the smallest scope needed (e.g. `repo` only for create/delete) | ☐ | Token settings screenshot (with the token value hidden) |
| 1.6 | Test reports and screenshots don't expose tokens or private data | ☐ | Checked the report output |

## 2. Review of AI-generated code (HITL)

| # | Check | Done | Evidence |
|---|---|---|---|
| 2.1 | Every AI-generated file was read line by line before committing | ☐ | Log entries marked "Reviewed" |
| 2.2 | Locators were checked against the live GitHub DOM, not taken on trust | ☐ | |
| 2.3 | Assertions are meaningful (status codes, fields, business data), not just "not null" | ☐ | |
| 2.4 | No hard-coded waits, credentials or URLs; config comes from `env.ts` | ☐ | |
| 2.5 | AI-suggested dependencies were checked: they exist, are maintained and are needed | ☐ | `package.json` |
| 2.6 | Code matches the framework design (POM, BasePage, service layer), not one-off scripts | ☐ | |

## 3. Validation of AI-generated test scenarios

| # | Check | Done | Evidence |
|---|---|---|---|
| 3.1 | Each AI-suggested scenario was compared against the requirement brief | ☐ | Requirement Review doc |
| 3.2 | Negative cases (unsuccessful search, failed API request) are included and correct | ☐ | |
| 3.3 | Expected results were confirmed by hand on github.com / api.github.com | ☐ | |
| 3.4 | Tests pass locally and in CI, and were run more than once to check for flakiness | ☐ | Report / CI run link |

## 4. Transparency

| # | Check | Done | Evidence |
|---|---|---|---|
| 4.1 | All AI usage is recorded in `AI_USAGE_LOG.md` | ☐ | |
| 4.2 | Cases where AI was wrong are documented (log section 3.3) | ☐ | |
| 4.3 | The README has an "AI-Assisted Development" section linking to this folder | ☐ | |
| 4.4 | I can explain every line of the framework without AI help (viva readiness) | ☐ | |
| 4.5 | Test repositories created during runs are deleted (cleanup in the combined scenario) | ☐ | |

**Signed off by:** ____________________  **Date:** ____________
