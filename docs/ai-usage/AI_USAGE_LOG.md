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
| **AI role** | Requirement Reviewer · Test Designer · Code Generator · Code Reviewer · Framework Advisor · Debugging Assistant |
| **Decision** | Accepted as-is · Accepted with changes · Rejected |
| **Status** | Pending · Reviewed · Validated · Used |

---

## 2. AI tools used

| Tool | Version / model | Used for | Access notes |
|---|---|---|---|
| Claude Code (VS Code extension) | Claude Opus 5.5 | Setting up the log, framework design, code generation and review | Local workspace only; no tokens shared |
| _add others (e.g. GitHub Copilot, ChatGPT)_ | | | |

---

## 3. Summary (keep updated)

### 3.1 Coverage by phase

| Phase | Entries | Accepted as-is | Accepted with changes | Rejected |
|---|---|---|---|---|
| P1 Analyze Requirements | 1 | 0 | 0 | 0 |
| P2 Design Test Scenarios | 0 | 0 | 0 | 0 |
| P3 Build Framework | 1 | 0 | 0 | 0 |
| P4 UI Automation | 0 | 0 | 0 | 0 |
| P5 API Automation | 0 | 0 | 0 | 0 |
| P6 Combined UI+API | 0 | 0 | 0 | 0 |
| P7 Review with AI | 0 | 0 | 0 | 0 |
| P8 CI (GitHub Actions) | 0 | 0 | 0 | 0 |
| P9 Documentation | 0 | 0 | 0 | 0 |
| P10 Presentation / Viva | 0 | 0 | 0 | 0 |

### 3.2 Coverage by AI role (all six roles required by the brief)

| AI role | Used? | Entry IDs |
|---|---|---|
| Requirement Reviewer | ☐ | |
| Test Designer | ☐ | |
| Code Generator | ☐ | |
| Code Reviewer | ☐ | |
| Framework Advisor | ☑ | AI-001, AI-002 |
| Debugging Assistant | ☐ | |

### 3.3 Where AI was wrong or needed correcting

Your strongest viva evidence. List every case where you caught and fixed an AI mistake.

| Entry | What the AI got wrong | How it was caught | Fix applied |
|---|---|---|---|
| | | | |

---

## 4. Entries

### AI-001 — Set up AI usage tracking for the capstone

| Field | Detail |
|---|---|
| **Date** | 2026-12-03 |
| **Phase** | P1 Analyze Requirements |
| **AI role** | Framework Advisor |
| **Tool** | Claude Code (Claude Opus 5.5) |
| **Input given to AI** | `CapstoneProject_GitHub_UI_API.docx` (capstone brief, no secrets) |
| **Prompt** | "Can you please help me to track the AI usage for this capstone project end-to-end as AI usage evidence and documentation purpose." |
| **AI output** | Read the brief. Created `docs/ai-usage/AI_USAGE_LOG.md` (this log, with a phase/role structure based on the brief's Implementation Approach and AI Usage Guidelines), `docs/ai-usage/RESPONSIBLE_AI_CHECKLIST.md` and the `docs/ai-usage/evidence/` folder. |
| **Review (human)** | Pending: check that the phases and roles match the brief, and that the template fields are enough for the evaluators. |
| **Validation** | Pending: compare against the "AI Usage Evidence" and "Responsible AI Checklist" deliverables in the brief. |
| **Decision** | Pending |
| **Changes made by me** | |
| **Evidence** | `docs/ai-usage/` |
| **Status** | Pending |

### AI-002 — Set up the git repository "AIQE_Capstone_B6_20261202" and make the first commit

| Field | Detail |
|---|---|
| **Date** | 2026-12-03 |
| **Phase** | P3 Build Framework |
| **AI role** | Framework Advisor |
| **Tool** | Claude Code (Claude Opus 5.5) |
| **Input given to AI** | Project folder (brief + `docs/ai-usage/`); no secrets |
| **Prompt** | "Can you please create a repository with the name "AIQE_Capstone_B6_20261202" for this project, commit the code with message "first commit" and push the code to server." |
| **AI output** | Ran `git init` (branch `main`) and added a `.gitignore` that excludes `.env`, `node_modules/`, Playwright reports and test results. Made the commit "first commit". The GitHub CLI (`gh`) was not installed, so the AI could not create the remote repository itself. It walked me through installing `gh` and logging in with a **fine-grained personal access token limited to this one repository**, then pushed the commit. |
| **Responsible AI notes** | (1) I shared my GitHub password in the chat by mistake. The AI refused to use it, told me to change it, and pointed out that GitHub doesn't accept passwords for git anyway. (2) The AI advised against the browser login, because it would have given access to all repositories including the QE-CoE organization. A token scoped to one repository (Contents + Workflows: read/write) was used instead. (3) The token value was never shared with the AI. |
| **Review (human)** | Pending: confirm the password was changed; check `.gitignore` covers secrets (`.env`). |
| **Validation** | Pending: open the repo on GitHub and confirm the files are there and there is no `.env`. |
| **Decision** | Pending |
| **Changes made by me** | Created the private repository on github.com myself and scoped the token to it. |
| **Evidence** | `.gitignore`; commit "first commit"; https://github.com/krishnamachary-nt-sundar/AIQE_Capstone_B6_20261202 (private) |
| **Status** | Pending |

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
| **Changes made by me** | <what you changed and why; if rejected, why> |
| **Evidence** | <file paths, commit SHA, CI run URL, screenshot in docs/ai-usage/evidence/> |
| **Status** | Pending / Reviewed / Validated / Used |
```

### Suggested entries to plan for (so every phase and role is covered)

Use the next free AI-0XX number when you log one; the numbers below are only placeholders.

| Planned ID | Phase | AI role | Example prompt idea |
|---|---|---|---|
| AI-002 | P1 | Requirement Reviewer | Review the brief for gaps, ambiguities and testable acceptance criteria |
| AI-003 | P2 | Test Designer | Design UI, API and combined scenarios with positive and negative cases |
| AI-004 | P3 | Framework Advisor | Propose folder structure: POM, BasePage, service layer, env.ts, JSON data, utils |
| AI-005 | P3 | Code Generator | Generate BasePage, env.ts, ScreenshotUtil, DataUtil |
| AI-006 | P4 | Code Generator | Generate page objects and UI specs (search, profile, repo details) |
| AI-007 | P5 | Code Generator | Generate the GitHub API service layer and API specs |
| AI-008 | P6 | Code Generator | Create repo via API → verify in UI → delete via API |
| AI-009 | P4–P6 | Debugging Assistant | Diagnose a flaky locator / 401 / rate-limit failure |
| AI-010 | P7 | Code Reviewer | Review the whole framework for maintainability, assertions and secret handling |
| AI-011 | P8 | Code Generator | Create the GitHub Actions workflow with report upload |
| AI-012 | P9 | Code Generator | Draft the README; check it against the actual repo |
| AI-013 | P10 | Requirement Reviewer | Mock viva questions on framework design and responsible AI |
