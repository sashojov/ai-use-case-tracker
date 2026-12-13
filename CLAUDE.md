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
public/_redirects      Netlify SPA fallback: /* /index.html 200
.claude/skills/        project skills for Claude Code
```

Create a folder when its first file is needed.

## Environment

Set in `.env` (never committed); names are listed in `.env.example`:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`

## Database tables

Table names are fixed. Do not rename them.

- `departments`
- `profiles`
- `use_cases`

Columns: **not recorded yet.** They come from the project spec, which is not in this repo. Get the spec from the user before writing a migration or code that depends on columns. Do not guess them.

## Roles

- `employee`: the default.
- `manager`: set only by hand in Supabase.

## Commands

- `npm install`: install dependencies
- `npm run dev`: start the dev server
- `npm run build`: production build
- `npm run preview`: serve the production build locally

## Rules for Claude Code

1. Security lives in the database (RLS + triggers), never only in the UI.
2. Use only the anon/publishable key in the frontend. Never write or ask for the `service_role` key.
3. Every schema change is a new numbered SQL file in `supabase/migrations/`. Never edit an applied migration.
4. Work on a feature branch, never commit directly to `main`. Small commits with clear messages.
5. Ask before adding new dependencies. Explain options before writing triggers or policies.
6. Run `npm run build` before saying a task is done.
7. Update this file when the structure or rules change.
