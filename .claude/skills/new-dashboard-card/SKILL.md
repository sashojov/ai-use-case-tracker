---
name: new-dashboard-card
description: Use when adding or changing a number, card or table on the manager dashboard, such as hours saved, use cases per status, hours by department or most used AI tools.
---

# New dashboard card

## Where things go

- Page: `src/pages/DashboardPage.jsx`, routed in `src/App.jsx` inside `<ProtectedRoute role="manager" />`, with a link in `src/components/Layout.jsx`.
- Card: one reusable `src/components/StatCard.jsx` (title plus children). Create it with the first card, then reuse it.
- Calculations: pure functions in `src/lib/stats.js`, taking rows and returning the values to show.

## Steps

1. State which rows count before writing code. "Total hours saved per week" counts only status `In use`. If the spec does not say for another card, ask.
2. Read data with the client in `src/lib/supabaseClient.js`. RLS gives managers every row. Never use a `service_role` key.
3. Load the use cases once in the page and pass them to all cards. Do not query once per card.
4. Handle loading, error and empty (no rows) states. An empty total shows 0.
5. Treat a null `hours_saved_per_week` as 0, and label a null department or AI tool "Not set".
6. Show numbers in cards or a simple table. No chart library or other new dependency.
7. Give the user a SQL query for the same number, to run in the Supabase SQL Editor, and ask them to confirm it matches the card.

Then finish with the `ship-feature` skill.

## Limit

Supabase returns at most 1000 rows per request by default. If `use_cases` can grow past that, move the totals into a database function (new migration).
