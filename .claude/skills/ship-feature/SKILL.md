---
name: ship-feature
description: Use when starting or finishing a feature in this repo (new branch, verification, commit, pull request, merge, live check). Covers the workflow from an up-to-date main to a verified deploy.
---

# Ship a feature

Rules are in `CLAUDE.md`. This is the order to apply them.

## Start

1. Check `git status`. If there are uncommitted changes, ask before switching branches.
2. `git switch main`, `git pull --ff-only`, `git switch -c feature/<name>`.

## Build

3. Make small commits with messages that say what changed.
4. If the database changes:
   - add the next numbered file in `supabase/migrations/`, never edit an applied one
   - explain the options before writing a trigger or policy
   - extend `supabase/tests/security_checks.sql`
   - ask the user to run both in the Supabase SQL Editor, and wait for the result

## Verify

5. `npm run build` and `npm run lint` pass.
6. Test the changed flows in a real browser without changing real Supabase data:
   - use `playwright-core` installed outside the repo, with the installed Edge or Chrome
   - intercept `/auth/v1/` and `/rest/v1/` requests and return simulated responses
   - reuse a dev server that is already running; do not stop one you did not start
7. Never print the values in `.env`.
8. Update `CLAUDE.md` if the structure or rules changed.

## Pull request

9. `git push -u origin feature/<name>`.
10. `gh pr create --base main`, with a body listing what changed, how it was tested, and what was not tested.
11. Give the user the link and stop. Merge only when they say so.

## Merge and check

12. `gh pr merge <number> --merge`. Never merge locally or push to `main`.
13. `git switch main`, `git pull --ff-only`.
14. Netlify deploys automatically. Once it has, check that https://ai-use-case-tracker-sashojov.netlify.app loads without errors and the new page survives a refresh.
