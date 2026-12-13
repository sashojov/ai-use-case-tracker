# CLAUDE.md

## Purpose

AI Use-Case Tracker. Employees log AI use cases; a manager reviews them and sees a dashboard.

## Stack

- Vite + React (JavaScript), react-router-dom, Tailwind CSS v4 (`@tailwindcss/vite`), supabase-js
- Supabase Auth and Postgres
- Hosted on Netlify, auto-deploys from `main`

## Folder structure

```
src/pages/             route-level screens
src/components/        reusable UI components
src/lib/               shared code (supabaseClient.js)
supabase/migrations/   numbered SQL migration files
supabase/tests/        SQL security checks (run in the SQL Editor, rolled back)
supabase/seeds/        demo data scripts (run by hand, not migrations)
public/_redirects      Netlify SPA fallback: /* /index.html 200
.claude/skills/        project skills for Claude Code
```

Create a folder when its first file is needed.

## Environment

Set in `.env` (never committed); names are listed in `.env.example`:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`

## Auth and routing

- `AuthProvider` holds the session and profile; read them with `useAuth()` from `src/lib/auth.js`.
- Routes are in `src/App.jsx`. `GuestRoute` wraps login and sign-up; `ProtectedRoute` wraps signed-in pages, with `role="manager"` for manager pages.
- Route guards only shape the UI. Data access is enforced by RLS.
- The login page shows the demo manager login on purpose (required by the spec). Never show any other password.
- Managers can read every row, so "my" screens must also filter by `user_id`.

## Dashboard

Calculations are in `src/lib/stats.js`. Hours saved count only `In use`; AI tool usage counts every status except `Rejected`.

## Database tables

Table names and columns are fixed. Do not rename them. Columns may be added.

- `departments`: `id` uuid pk, `name` text
- `profiles`: `id` uuid pk (references `auth.users`), `full_name` text, `department_id` uuid (references `departments`), `role` text (`employee` | `manager`, default `employee`), `created_at` timestamptz
- `use_cases`: `id` uuid pk, `user_id` uuid (references `profiles`), `title` text required, `problem` text required, `ai_tool` text (`ChatGPT` | `Claude` | `Copilot` | `Gemini` | `Other`), `department_id` uuid (references `departments`), `hours_saved_per_week` numeric >= 0, `status` text (`Idea` | `Testing` | `In use` | `Rejected`, default `Idea`), `manager_comment` text, `created_at` timestamptz, `updated_at` timestamptz (set by trigger)

## Security model

- RLS is on for every table.
- Not logged in: can only read `departments` (the sign-up form needs it).
- Employees: read their own profile and update its `full_name` and `department_id`; select, insert, update and delete only their own `use_cases`; never set `status` or `manager_comment`. New rows are always `Idea` with no comment.
- Managers: also read all profiles and use cases, and change only `status` and `manager_comment` on others' rows.
- Column rules are enforced by the trigger `private.guard_use_case()`. It skips manual edits in the Supabase dashboard.
- Policies check the role with `private.is_manager()` (security definer) to avoid RLS recursion. Never query `profiles` directly inside a `profiles` policy.
- Sign-up creates the profile from the `full_name` and `department_id` metadata. The role is never read from metadata.
- After any schema or policy change, run `supabase/tests/security_checks.sql` and extend it to cover the change.

## Roles

- `employee`: the default.
- `manager`: set only by hand in Supabase.

## Commands

- `npm install`: install dependencies
- `npm run dev`: start the dev server
- `npm run build`: production build
- `npm run preview`: serve the production build locally

## Skills

In `.claude/skills/`:

- `ship-feature`: start a feature branch, verify it, open a pull request, merge and check the live site.
- `new-dashboard-card`: add a number or table to the manager dashboard.

## Rules for Claude Code

1. Security lives in the database (RLS + triggers), never only in the UI.
2. Use only the anon/publishable key in the frontend. Never write or ask for the `service_role` key.
3. Every schema change is a new numbered SQL file in `supabase/migrations/`. Never edit an applied migration.
4. Work on a `feature/<name>` branch and merge into `main` through a GitHub pull request. Never commit or merge to `main` locally. Small commits with clear messages.
5. Ask before adding new dependencies. Explain options before writing triggers or policies.
6. Run `npm run build` before saying a task is done.
7. Update this file when the structure or rules change.
