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
