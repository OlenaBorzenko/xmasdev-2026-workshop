# Implementation plan: Complete sleigh dispatch scoring

GitHub issue: [#1 — Complete sleigh dispatch scoring](https://github.com/OlenaBorzenko/xmasdev-2026-workshop/issues/1)

## Goal

Complete dispatch scoring by applying bonuses based on the immediately
preceding token, while preserving whole-input validation and the API's existing
400 response for invalid dispatches.

## Implementation steps

1. **Add focused regression tests** in
   `tests/NorthPole.Deliveries.Api.Tests/DispatchScorerTests.cs` before changing
   the scorer. Add these cases to the valid-score tests:

   | Dispatch | Expected | Purpose |
   | --- | ---: | --- |
   | `L4B-R3A-H2C-T2E-S1D` | `22.0` | Verify both bonuses in the issue's combined example. |
   | `L1A-R1A` | `3.0` | Verify a route doubles immediately after a load. |
   | `L1A-R1A-R1A` | `4.0` | Verify only the first route gets the load bonus. |
   | `L1A-H1A-R1A` | `3.0` | Verify a non-adjacent load does not bonus a route. |
   | `T2A-S1D` | `6.8` | Verify a stop triples immediately after takeoff. |
   | `T2A-S1D-S1D` | `8.4` | Verify only the first stop gets the takeoff bonus. |
   | `T2A-H1A-S1D` | `4.6` | Verify a non-adjacent takeoff does not bonus a stop. |

   The existing tests already cover `R3A-L4B` → `7.8`, multi-digit `L12A` →
   `12.0`, and the issue's malformed-input examples. Keep those cases in place;
   in particular, retain the assertion that invalid input returns a zero score.
2. **Update `DispatchScorer.TryScore`** in
   `src/NorthPole.Deliveries.Api/DispatchScorer.cs`. Keep the existing token,
   action, count, and grade validation. While processing tokens from left to
   right, remember the previous token's action and apply the bonus to the
   current token's score only:
   - `R` gets a 2× multiplier when the previous action is `L`.
   - `S` gets a 3× multiplier when the previous action is `T`.
   Update the remembered action after each valid token so only the immediately
   preceding token can qualify.
3. **Preserve invalid-input behavior.** Any malformed token must still reject
   the complete dispatch, return `false`, and leave the score at zero. Keep the
   existing API validation response in
   `src/NorthPole.Deliveries.Api/Program.cs`; do not skip malformed tokens or
   alter the endpoint contract.
4. **Run verification** with `dotnet test`. Confirm the new bonus tests and all
   existing tests pass. Manually compare the scorer's behavior with the issue's
   acceptance cases:
   - `L4B-R3A-H2C-T2E-S1D` → `22.0`
   - `R3A-L4B` → `7.8` (the later load does not bonus the earlier route)
   - `L12A` → `12.0`
   - Reject `L0A`, `X1A`, `L1Z`, an empty string, `L1A--R1A`, and `L1Agarbage`.
5. **Review the final diff** to confirm it is limited to the scorer, focused
   tests, and this plan, with no unrelated changes.

## Completion criteria

- Both bonuses depend on the immediately preceding action, not any earlier
  matching action.
- All issue acceptance cases behave as specified.
- Invalid dispatches continue to produce the API's 400 validation response.
- `dotnet test` passes.
