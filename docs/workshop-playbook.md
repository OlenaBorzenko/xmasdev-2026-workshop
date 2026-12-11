# Attendee playbook

Build a small feature, see it in Santa's dispatch dashboard, and take it through
tests and human review. Keep Copilot tool approvals on. This guide is the
source of truth for this project; the presentation PDF uses the older Bootcamp
sample and its controller names do not apply here.

## Before you start

- Install Git, the .NET 10 SDK, and VS Code with an approved Copilot account.
- Work in pairs: one drives, the other checks the evidence. Both need GitHub
  accounts; repository access and Copilot access are separate permissions.
- **Fork** [the workshop repository](https://github.com/OlenaBorzenko/xmasdev-2026-workshop).
  In your fork, enable **Issues** under Settings > General > Features and
  enable workflows from the **Actions** tab. Invite your partner as a
  collaborator if they will review a PR in your fork.
- Clone **your fork**, replacing `YOUR-LOGIN` below:

```sh
git clone https://github.com/YOUR-LOGIN/xmasdev-2026-workshop.git
cd xmasdev-2026-workshop
dotnet restore
dotnet test
```

Expect **9 passing tests**. No Node.js, database, or external Bootcamp project
is needed. If setup is blocked, pair with a working machine; don't report
unrun checks as passing.

## 1. Explore the dashboard and code

```sh
dotnet run --project src/NorthPole.Deliveries.Api --launch-profile http
```

Open the printed URL (normally `http://localhost:5245`). Leave this terminal
running and use another terminal for commands.

- Calculate the default run and expand **Inspect API response**.
- Click **Run all checks**: expect **3 of 4 passed**, with **15.8** rather than
  **22.0** for the Christmas Eve route. The missing bonuses are intentional.
- Load the malformed example and calculate it: expect a **400** response.
- In Ask mode: "Trace the form in `wwwroot/app.js` through `Program.cs` to
  `DispatchScorer.cs` and its tests. Cite files. Don't edit." Verify one claim.

The browser displays API scores; it must not calculate the bonuses itself.
Nine green starter tests do not mean the missing feature is implemented.

## 2. Open the issue and agree on a plan

In **your fork**, choose Issues > New issue > **Complete sleigh dispatch
scoring**. The template supplies the contract and acceptance checks. If Issues
is unavailable, use `docs/workshop/issues/01-sleigh-dispatch-scoring.md` locally.
Attach that file or paste the issue body into Chat if Copilot cannot read GitHub.

Create your branch **before editing**:

```sh
git switch -c feat/dispatch-order-bonuses
```

In Plan mode: "Inspect this issue, implementation, and tests. Propose the
smallest change, files, risks, and verification commands. Don't implement."
Approve only a plan covering both immediate-order bonuses, rejection of the
whole malformed input, and the existing 400 response.

## 3. Add failing tests, then implement

Ask Agent mode for focused xUnit tests in the existing test project first.
Run `dotnet test` and read the failures **before** asking for the implementation.
Besides the issue examples, distinguish immediate order from an earlier action:

| Dispatch | Expected | What it proves |
|---|---:|---|
| `L1A-R1A-R1A` | 4.0 | Only the immediately following route doubles |
| `L1A-H1A-R1A` | 3.0 | A non-adjacent load earns no bonus |
| `T2A-S1D-S1D` | 8.4 | Only the immediately following stop triples |

Implement the approved plan, inspect every changed file, then run `dotnet test`.
All tests must pass, including the original malformed-input cases. Don't
change expected results to match incorrect behavior or let Agent commit/push.

**Restart the API:** stop its terminal with Ctrl+C, rerun the `dotnet run`
command from step 1, and refresh the browser. Plain `dotnet run` does not
automatically reload C# edits. **Run all checks** should now show **4 of 4 passed**.

## 4. Customize and challenge Copilot

The starter already includes instructions, a Reviewer, and a skill; do not
create duplicate copies.

- Review `.github/copilot-instructions.md`. Add one verified convention, such
  as keeping scoring on the server. In a fresh chat, check that Copilot follows it.
- Select **Sleigh Reviewer** and ask it to review the diff against the issue.
  Require an input, expected result, and source location for any finding.
  Its tools are read-only: **you** run the tests.
- Request a regression test using **sleigh-dispatch-regression**. Confirm that
  your client loaded the skill; if unsupported, follow its `SKILL.md` manually
  and label that as a fallback, not successful discovery.

Optional model comparison: use two independent sessions on the **same starter
revision**, prompt, and tests, in separate clean worktrees rather than your
working solution branch. Compare the missing bonus, not a prefix-parsing bug:
`L1Agarbage` is already rejected. Record unknown usage as unknown.

## 5. Take the change through a PR

Commit and push **yourself** after inspecting `git diff`:

```sh
git add src tests .github/copilot-instructions.md
git diff --cached
git commit -m "Add dispatch-order bonuses and regression tests"
git push -u origin feat/dispatch-order-bonuses
```

Open a **draft PR into your fork's `main`**, not the shared workshop `main`.
GitHub may default to the upstream repository: check the base repository.
Link your issue, complete the PR template, and inspect the Actions job logs.
**Build and test** must build and run the new tests; **CodeQL** is a separate
security analysis, not a replacement for tests or proof of zero vulnerabilities.

Rules do **not** copy into forks. As fork owner, use Settings > Rules > Rulesets
to protect `main`: require PRs, **one approval**, resolved threads, and the exact
checks **`build-and-test`** and **`Analyze C#`** (select them after a PR run).
The upstream repository already has these rules. Read the merge box, have
your partner review, and keep the draft open. For an optional merge in your
fork, mark it ready only after green checks and a real second-person approval.
You cannot approve your own PR. Without a reviewer or Actions access, use the
instructor's example and mark review/checks unverified; never bypass the rules.

## 6. Optional demos and one extra feature

- **MCP:** use an approved, read-only connector to read your issue and verify
  its result on GitHub. If unavailable, attach the issue body manually.
- **Hosted agent:** create the **Document the dispatch scoring endpoint** issue
  in your fork. Use a committed, pushed baseline, inspect the diff/checks, and
  stop at a draft PR. Never assume it sees unpublished local work.
- **Admin discussion:** distinguish enterprise policy, organization/team repo
  permissions, Copilot seats, and budgets. With fictional usage data, discuss
  a newly assigned seat versus six weeks of inactivity; do not change real users.

If time allows, create one extra issue: add session-only dispatch history with
a clear button, or improve validation messages and their tests. Keep live
tracking, authentication, and saved deliveries out of the core exercise.

## Facilitator timing and readiness

| Rome time | Activity |
|---|---|
| 09:30-09:50 | Access primer, setup check, dashboard and inline-completion demo |
| 09:50-10:10 | Explain code, issue, prompt, and approved plan |
| 10:10-10:50 | Red tests, implementation, green tests, restart, and visual check |
| 10:50-11:00 | Pair review and responsible-use wrap-up |
| 11:00-11:30 | Coffee |
| 11:30-12:00 | Instructions, Reviewer, skill; optional controlled model comparison |
| 12:00-12:35 | Actions, CodeQL, fork rules, PR, and human review |
| 12:35-13:00 | Optional MCP/cloud demo, access/usage discussion, and questions |

Before class, verify a **fresh clone of published `main`** has `wwwroot`, this
guide, 9 green tests, and the 3/4 dashboard baseline. Publish the dashboard
branch before distributing clone instructions. Rehearse one fork's Actions,
CodeQL, and second-person review; prepare a sample PR if access is blocked.
Use a spare test change for the inline-completion demo, then undo only that demo.

**Slide substitutions:** slides 3, 7, 9, 17, and 31 refer to the old Bootcamp.
Use this repo, `Program.cs`, `DispatchScorer.cs`, and the dashboard instead.
Slides 18-22 also assume a prefix bug or customizations to copy: use the
missing order bonuses and the files already installed here. Actions and
rules are inspected/configured in step 5, not built from scratch.

Done when each pair can show a verified code explanation, a red-to-green test,
4/4 dashboard checks, and a PR with actual check/review evidence (or clearly
label what access prevented them from verifying).
