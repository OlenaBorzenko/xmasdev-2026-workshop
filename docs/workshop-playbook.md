# Attendee playbook

Use this guide with the **North Pole Deliveries** repository. Work in a branch
or training fork, keep Copilot tool approvals on, and review every suggested
change yourself.

## Before the workshop

- Install the .NET 10 SDK, Git, and VS Code with an approved Copilot account.
- Clone the repository and run `dotnet restore` and `dotnet test`.
- Sign in to GitHub. Use a fork if you do not have write access to this public
  repository; the instructor may approve fork PR Actions runs. Direct branch
  pushes require instructor-granted Write access, not organization-admin access.
- Pair up: one person drives, the other checks Copilot's claims and the diff.

## 1. Explore, don't edit yet

Open `Program.cs` and `DispatchScorer.cs`. In Copilot Chat, ask for a
source-backed explanation of the score endpoint, its input validation, and the
current tests. Ask for file references, then verify one claim yourself.

## 2. Turn the issue into a plan

Open the **Complete sleigh dispatch scoring** issue. Ask Copilot to inspect the
issue, implementation, and tests and propose the smallest plan. Check that the
plan covers immediate token order, whole-input rejection, focused tests, and
the existing 400 response. Do not approve unrelated refactors.

## 3. Implement and test

Create a working branch, for example:

```sh
git switch -c feat/dispatch-order-bonuses
```

Ask Agent mode to implement the approved plan. Review the tests before the
implementation if practical. Run:

```sh
dotnet test
```

Confirm the score for `L4B-R3A-H2C-T2E-S1D` is `22.0`, `R3A-L4B` is `7.8`,
and malformed inputs such as `L1Agarbage` are rejected. Inspect every changed
file. Do not let an agent commit or push for you.

## 4. Add reusable Copilot guidance

Review `.github/copilot-instructions.md`. Try the Sleigh Reviewer agent against
the change; it is read-only and should cite an example, not claim to have run
tests. Try the regression skill for a test-focused request and check whether
your Copilot client discovers it. These files guide Copilot; CI and repository
permissions enforce checks.

## 5. Open and review a pull request

Push your branch and open a PR linked to the issue. Inspect the diff, the
Build and test check, and the CodeQL result. Request human review. Keep the PR
as a draft until its checks and review are ready.

Inspect the active **Protect main for workshop** ruleset in repository settings.
It requires a pull request, one approval, resolved review threads, and the
**build-and-test** and **Analyze C#** checks; it blocks force-pushes and branch
deletion. Rulesets are GitHub settings, not files that travel with a fork.
Never bypass a failing required check during the exercise.

## 6. Optional hosted-agent and admin discussion

For the hosted-agent exercise, use the **Document the dispatch scoring
endpoint** issue and a committed, pushed baseline. Inspect its proposed diff
and checks; stop at a draft PR. If hosted execution is unavailable, review a
prepared example and label it as such.

Discuss who should receive Copilot access, which policies apply, what usage
evidence is available, and when to review an inactive seat. Use fictional
examples only; do not change real users, tenant policy, billing, schedules, or
auto-merge settings.

## Completion checklist

- [ ] Explain the endpoint using evidence from the source.
- [ ] Add tests and implement both order-sensitive bonuses.
- [ ] Run and inspect the test results and diff.
- [ ] Trace the issue to a reviewed PR and its required checks.
- [ ] Explain one limit of the Reviewer or hosted-agent evidence.
