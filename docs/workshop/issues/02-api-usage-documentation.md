## Goal

Create `docs/api-usage.md` with a request and response example for
`POST /api/dispatch/score`.

## Acceptance checks

- Show a valid request such as `{"dispatch":"L4B"}` and its response:
  `{"dispatch":"L4B","score":4.8}`.
- Show that malformed input is rejected with a 400 validation problem.
- Keep the documentation concise and consistent with the API behavior.
