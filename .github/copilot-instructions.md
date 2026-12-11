# Project guidance

- Keep the API small and follow the existing minimal-API style.
- Dispatch tokens are `ACTION + positive count + grade`, separated by ASCII hyphens. Reject the entire input if any token is invalid.
- Grade factors are A=1.0, B=1.2, C=1.4, D=1.6, and E=1.8. The issue defines the dispatch-order bonuses.
- Add focused xUnit tests for behavior changes. Run `dotnet test` before proposing a change.
- Return a 400 validation problem for invalid API input; do not silently skip malformed tokens.
- Do not commit credentials, secrets, or unrelated files.
