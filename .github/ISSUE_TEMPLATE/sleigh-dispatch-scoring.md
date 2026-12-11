---
name: Complete sleigh dispatch scoring
about: Add order-sensitive bonuses and regression tests to the dispatch API
title: "Complete sleigh dispatch scoring"
assignees: ''
---

## Goal

Complete dispatch scoring in `DispatchScorer` and add regression tests.

Each hyphen-separated token is an action, positive count, and grade:

- `L` loads gifts, `H` hands off a parcel, `R` routes the sleigh, `T` takes off,
  and `S` makes a chimney stop.
- Grades A-E have factors 1.0, 1.2, 1.4, 1.6, and 1.8.
- Score each token as count multiplied by its grade factor.
- Double an `R` route only when its immediately preceding token is `L`.
- Triple an `S` stop only when its immediately preceding token is `T`.
- Reject the whole dispatch if any token is malformed or any value is invalid.

## Acceptance checks

- `L4B-R3A-H2C-T2E-S1D` scores `22.0`.
- `R3A-L4B` scores `7.8`; a later load does not add a route bonus.
- `L12A` scores `12.0`.
- Reject `L0A`, `X1A`, `L1Z`, an empty string, `L1A--R1A`, and `L1Agarbage`.
- Add focused tests and keep the API's 400 validation response for invalid input.

## Checks

- [ ] Tests cover both bonuses, multi-digit counts, and malformed input.
- [ ] `dotnet test` passes.
- [ ] The diff contains no unrelated changes.
