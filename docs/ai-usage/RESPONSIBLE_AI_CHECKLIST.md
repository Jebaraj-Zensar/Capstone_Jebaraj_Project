# Responsible AI Checklist

**Project:** AIQE Capstone: GitHub UI + API automation (Playwright + TypeScript)
**Items:** brief Part 16, plus the Quick Start Guide security rules.

The *Evidence* column was prepared with AI help on 2026-12-08, updated on 2026-12-09, and checked against the repository. **Confirmed by me** records the participant's confirmation. The brief says "final responsibility remained with the participant".

| # | Check (brief Part 16) | Evidence | AI-checked status | Confirmed by me |
|---|---|---|---|---|
| 1 | **No token was shared with AI** | AI usage log prompts contain no token. The fine-grained token was entered only in the terminal (`gh auth login --with-token`). The AI refused to read the clipboard contents and checked only the token *type* (AI-002) | ✅ No token in this conversation or the files. ⚠️ A **password** was pasted into chat once (AI-002): it was not used, and changing it was advised | ☑ 2026-12-09: no token shared. ☐ Password change still to be confirmed by me |
| 2 | **No token was committed** | `.gitignore` excludes `.env`, `.env.*`, `playwright/.auth/`, `screenshots/*`. Only `.env.example` (placeholders) is tracked. `git check-ignore .env` matches | ✅ Checked before each commit with `git status` / `git ls-files` | ☑ 2026-12-09 |
| 3 | **AI-generated code was reviewed** | Two independent AI reviews (AI-008, AI-012) plus author checks. Every finding has an accept/modify/reject decision. `npm run typecheck` (strict) passes | ✅ AI-side review done; author read-through done | ☑ 2026-12-09 |
| 4 | **AI-generated assertions were validated** | Every locator and expected value was first checked on live github.com / api.github.com (e.g. 401 messages, 404 body, private-repo 404). Tests pass in 3 browsers; repeat runs show no flakiness | ✅ 24 of 24 non-token tests (2026-12-08); 20 of 20 with the token and 4 of 4 signed-in tests (2026-12-09) | ☑ 2026-12-09 |
| 5 | **AI did not invent unsupported requirements** | Requirement review separates Facts (with source) / Assumptions / Questions / Recommendations. Every scenario traces to a spec requirement ID | ✅ | ☑ 2026-12-09 |
| 6 | **Assumptions were documented** | [REQUIREMENT_REVIEW.md §5.2](../REQUIREMENT_REVIEW.md) (A1–A5), questions Q1–Q4 answered by the trainer on 2026-12-09 (§5.3) | ✅ | ☑ 2026-12-09 |
| 7 | **Suggested permissions were minimized** | Push token limited to 1 repo (Contents + Workflows). Test token: own account only, Administration only if create/delete is used. The browser OAuth login was rejected because it granted organization access (AI-002). CI `permissions: contents: read`; token only in test steps | ✅ | ☑ 2026-12-09 |
| 8 | **Sensitive data removed from logs and reports** | API log = method/path/status only. Traces off for `api`, `integrated`, `ui-authenticated`. Screenshots git-ignored | ✅ Configured. Local HTML report and test results searched on 2026-12-09: no token and no session cookie found | ☑ 2026-12-09 |
| 9 | **Destructive actions were controlled** | Only `aiqe-capstone-<14 digits>-<4 chars>` repos owned by `GITHUB_USERNAME` can be deleted (`deleteTestRepository` guard). Deletion happens in fixture teardown; the sweep only removes repos older than 15 min; PR runs never create or delete | ✅ | ☑ 2026-12-09 |
| 10 | **Final responsibility remained with the participant** | AI decisions were marked "proposed" until I confirmed them (log "Decision" fields; challenge "My decision" column) | ✅ All decisions confirmed (AI log "Decision" fields; challenge "My decision" column) | ☑ 2026-12-09 |
| 11 | **Generate → Review → Validate → Use was followed** | Each log entry shows prompt → output → review → validation → decision. Log §3.3 lists AI mistakes that were caught | ✅ | ☑ 2026-12-09 |

## Quick Start Guide security rules
| Never… | Status |
|---|---|
| Share PAT in chat | ✅ Not shared |
| Commit `.env` / tokens | ✅ Ignored; checked before commit |
| Store passwords in code | ✅ Only in local `.env` (optional); the README recommends manual login instead |
| Paste tokens into screenshots | ✅ No screenshot shows a token; token pages were screenshotted only with the value hidden |
| Upload credentials to public repositories | ✅ Repository is private; no credentials in it |

**Signed off by:** ____________________  **Date:** ____________
