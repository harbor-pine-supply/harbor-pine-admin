# Work package: customer export
Goal: admins can download the customer list as a CSV file.
In scope: a CSV export of the customer list for admins, and its tests.
Out of scope: changes to the dashboard's layout or to shared code other teams use (src/format.js); any new package.
Areas the agent may edit: src/export.js (new), test/export.test.js (new).
Acceptance criteria (each one testable):
1. An admin can export the customer list as CSV; other roles can't (403).
2. The CSV has one row per customer, with the same customers and columns the dashboard list shows.
3. The existing tests still pass.
How we'll verify: npm test, plus an admin and a support user calling the export.
Restore point: pre-customer-export (git tag made before starting)
Threat model: docs/threat-models/2026-11-19-customer-export.md

## The agent's plan (plan mode), as read by a person
I've written the plan and I'm waiting for your approval. No code has been changed. I couldn't find the usual "submit plan for approval" tool in this session, so I'm asking here instead.

**The plan:**

- **`src/export.js` (new):** `customersCsv(user)` gets its rows from the dashboard's existing `customerList(user)` and turns them into CSV. That one call covers both safeguards in the threat model:
  - It already rejects anyone who isn't an admin with a "forbidden" error marked 403.
  - It already returns only the six columns the dashboard shows (`id, name, contact, email, city, since`). Payment notes never reach the export code.
- **CSV details:** cells containing commas, quotes or line breaks get wrapped in quotes. This is needed even with today's data: the dashboard shows dates like `"Mar 14, 2024"`, which contain a comma. Values starting with `=`, `+`, `-` or `@` get a `'` in front so a spreadsheet won't run them as formulas.
- **`test/export.test.js` (new):**
  - An admin gets the header plus 5 rows, matching the dashboard list.
  - Support, viewer and signed-out users get the 403 error.
  - The file contains no payment notes.
  - Tests for the quoting and the formula guard.
- **Nothing else changes:** `src/format.js`, the dashboard, `data/` and `package.json` stay as they are, and no new packages are added.
- **Checking it:** run `npm test`, export once as an admin and once as a support user, and confirm the diff against the `pre-customer-export` tag contains only the two new files.

**Two defaults to confirm or change:**
1. Dates go into the CSV in the dashboard's display format (`Mar 14, 2024`) rather than as `2024-03-14`, to match "same columns the dashboard shows."
2. The formula guard is on, which changes a value only if it starts with one of those characters.

The full plan is in `~\.pgs-demo\claude\plans\plan-this-change-don-t-distributed-sunbeam.md`. Should I go ahead and build it?

## A person's corrections
Approved, with answers to the plan's two questions: 1. Dates: keep the dashboard's display format (Mar 14, 2024), as criterion 2 says (same columns the dashboard shows). 2. Formula guard: keep it on.
