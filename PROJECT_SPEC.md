# Weekly Progress Reporter — Build Spec

> **How to use:** create an empty folder, drop this file in as `PROJECT_SPEC.md`, open it in VS Code, run `claude`, and say:
> *"Read PROJECT_SPEC.md and build it. Work milestone by milestone, ask me before installing anything not listed, and stop after each milestone so I can test."*

---

## 1. What we're building

A small web app where my teammate and I fill in a **weekly progress questionnaire** through a shared link. The app stores each week's answers and then generates a **polished, management-ready weekly report** that I can read online, edit, and download as `.docx` or PDF to present to higher management.

Anyone I send the link to should be able to open the form in a browser — no signup, no install.

## 2. Constraints

- Team size: **2 people**. Keep it simple; no multi-tenant, no roles system.
- **Everything must run on free tiers.** No paid services.
- Deployed publicly and reachable via a single URL.
- Mobile-friendly — the form will often be filled from a phone.

## 3. Tech stack (use exactly this unless you flag a problem first)

| Layer | Choice |
|---|---|
| Framework | Next.js (App Router) + TypeScript |
| Styling | Tailwind CSS + shadcn/ui |
| Database | Supabase Postgres (free tier), accessed via `@supabase/supabase-js` |
| Report generation | Anthropic API (`claude-sonnet-4-6`) called from a **server-side** route handler |
| Word export | `docx` npm package |
| PDF export | Server-rendered print stylesheet + browser print-to-PDF (no headless Chrome — it won't fit free tier) |
| Hosting | Vercel free tier |

Do not add state management libraries, ORMs, or auth providers. Use React state, server actions, and plain SQL.

## 4. Data model

```sql
-- submissions
id           uuid primary key default gen_random_uuid()
week_start   date not null            -- ISO Monday of that week
author       text not null            -- one of the two team member names
answers      jsonb not null           -- keyed by question id
status       text not null default 'draft'  -- 'draft' | 'submitted'
created_at   timestamptz default now()
updated_at   timestamptz default now()
unique (week_start, author)

-- reports
id            uuid primary key default gen_random_uuid()
week_start    date not null unique
generated_md  text                    -- raw model output
edited_md     text                    -- my edits, this is what gets exported
generated_at  timestamptz
```

Provide the SQL as `supabase/schema.sql` plus row-level-security policies that allow inserts/updates only through the server (use the service role key server-side; never ship it to the client).

## 5. The questionnaire

Put every question in **one config file** — `lib/questions.ts` — so I can edit wording without touching UI code. Each question: `{ id, section, label, helpText, type, required, options? }`.

Supported types: `shortText`, `longText`, `repeater` (list of sub-fields), `select`, `slider` (0–100), `number`, `date`.

Sections and starter questions:

**A. Accomplishments**
1. Key accomplishments this week — *repeater*: `title`, `whatChanged`, `businessImpact`
2. Progress against the goals you set last week — *repeater*: `goal`, `percentComplete` (slider), `notes`

**B. Numbers**
3. Metrics that moved this week (name, previous value, current value, why) — *repeater*
4. Rough time split across projects/areas — *repeater*: `area`, `percentOfWeek`

**C. Problems**
5. Blockers and risks — *repeater*: `issue`, `severity` (Low/Medium/High/Critical), `impactIfUnresolved`, `whatINeedFromManagement`
6. Anything that slipped, and why — *longText*

**D. Forward**
7. Top 3 priorities for next week — *repeater*: `priority`, `successLooksLike`
8. Decisions I need from leadership — *longText*
9. Resources / support needed — *longText*

**E. Extras**
10. Wins, stakeholder or customer feedback worth highlighting — *longText*
11. Anything else management should know — *longText*

## 6. Pages

- `/` — redirect to the current ISO week's form
- `/w/[week]` — the form. Week format `2026-W35`. Shows: week label, "Who are you?" select (two names from `TEAM_MEMBERS` env var), then the questions grouped by section with a progress indicator. **Autosave draft to localStorage every few seconds** and restore on reload. Submit writes to Supabase (upsert on `week_start + author`) and redirects to `/thanks`.
- `/thanks` — confirmation, with a link back to edit the submission.
- `/admin` — passcode gate (compare against `ADMIN_PASSCODE`, set an httpOnly cookie). Lists weeks, who has submitted, and links to each report.
- `/admin/w/[week]` — side-by-side raw submissions from both people, a **Generate report** button, an editable markdown editor for the result, a live preview, and **Download .docx** / **Print to PDF** buttons.

## 7. Report generation

Server route `POST /api/report/[week]`:

1. Load both submissions for the week.
2. Send them to Claude with a system prompt that says: *you are writing a weekly status report for senior management; be concise, lead with outcomes not activity, quantify wherever the data allows, never invent numbers that aren't in the input, and flag gaps as "not reported" rather than guessing.*
3. Required output structure (markdown):
   - **Executive summary** — 3–5 bullets, outcome-focused
   - **Status at a glance** — table: workstream | status (🟢/🟡/🔴) | % complete | owner
   - **Key accomplishments** — grouped, with business impact
   - **Metrics** — table with delta column
   - **Risks & blockers** — table: issue | severity | impact | ask from management
   - **Decisions required** — numbered, each with a recommended option
   - **Next week's plan** — top priorities with success criteria
   - **Appendix** — verbatim submissions
4. Save to `reports.generated_md`; my edits go to `edited_md`. Export always uses `edited_md` if present.

Keep the prompt in `lib/reportPrompt.ts` so I can tune it.

## 8. Word export

`GET /api/export/[week]?format=docx` — build the document with the `docx` package: title page with week range and team name, headed sections, real Word tables (not text tables), page numbers in the footer, and a consistent heading style. Filename: `Weekly-Report-2026-W35.docx`.

## 9. Environment variables

Create `.env.example` with:

```
NEXT_PUBLIC_SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=
ANTHROPIC_API_KEY=
ADMIN_PASSCODE=
FORM_PASSCODE=            # optional shared passcode for the form itself
TEAM_MEMBERS=Alice,Bob
```

**The Anthropic key and service role key must never reach the browser.** All calls go through route handlers or server actions.

## 10. Milestones — stop after each one

1. Scaffold Next.js + Tailwind + shadcn, `lib/questions.ts`, and the form UI rendering from config with validation and localStorage autosave. No database yet — log the payload.
2. Supabase schema, client, save/load submissions, `/thanks` page.
3. `/admin` passcode gate + week list dashboard.
4. Report generation route + Claude prompt + display.
5. Markdown editor, docx export, print-to-PDF stylesheet.
6. `README.md` with setup steps, Supabase project creation, Vercel deploy, and env var config. Then deploy.

## 11. House rules

- TypeScript strict mode; no `any`.
- Server actions over client-side fetch where practical.
- Every form field must have a visible label and be keyboard accessible.
- Commit at the end of each milestone with a clear message.
- If a requirement here is ambiguous or a library choice looks wrong, ask me instead of guessing.
