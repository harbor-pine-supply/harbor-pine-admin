# Threat model: customer export (one page)

What are we working on? A CSV download of the customer list, for admins.

| Crossing (from → to) | Data or control that crosses | What can go wrong | Guard | Owner |
|---|---|---|---|---|
| User → app | Request, sign-in | Wrong person gets the data | Role check on the export, with a test for a non-admin | Engineering |
| App → file | Customer records | Internal fields (payment notes) end up in the file | Export only the columns the dashboard shows | Engineering |
| Agent → repo | Code change | Unreviewed change, or changes outside the package | Plan approved by a person; review before merge | Tech lead |

Did we do a good enough job? Re-check this page when the package is done.
