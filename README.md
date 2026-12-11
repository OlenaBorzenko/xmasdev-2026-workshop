# North Pole Deliveries

A small ASP.NET Core API used in the Santa's Engineering workshop. The starter
builds and its tests pass; the dispatch-order bonuses are intentionally left for
the workshop exercise.

## Run locally

Requires the .NET 10 SDK.

```sh
dotnet restore
dotnet test
dotnet run --project src/NorthPole.Deliveries.Api
```

Open the URL printed by `dotnet run` (normally `http://localhost:5245`) to use
the Christmas dispatch dashboard. The same .NET process serves both the UI and
API; there is no Node.js setup, database, or external service to configure.

Load a sample dispatch, calculate its score, inspect the JSON response, or run
all four acceptance examples. The starter shows **3 of 4 passing**: the Christmas
Eve route returns **15.8** rather than **22.0** until attendees implement the
order bonuses. This is intentional; the existing xUnit suite remains green.
The village illustration is decorative, not a live delivery map.

### Verify dispatch history

With the dashboard open:

1. Calculate `L1A`, then `L12A` twice. All three runs appear with timestamps;
   both `L12A` runs are marked as the highest score.
2. Reload the page and confirm the runs and highlights remain. Calculate
   `L1Agarbage` and confirm the rejected run is not added.
3. Run the acceptance checks and confirm they do not add runs. Select **Clear
   history**, confirm the empty message appears, and reload to check it remains.
4. In the browser console, set `localStorage.setItem("north-pole-dispatch-history", "{")`
   and reload. The dashboard should remain usable with an empty history.
   If browser storage is blocked, calculations should still work and the history
   panel should warn that changes may not persist.

## Workshop

Follow the concise [attendee playbook](docs/workshop-playbook.md). It covers the
Copilot exercises, issue workflow, tests, pull request review, and the optional
administration discussion. The supplied [presentation PDF](Santas%20Engineering%20Workshop.pdf)
is the only presentation file tracked in this repository. It predates this
project and still references the external Bootcamp application; follow the
playbook's project-specific steps and slide substitutions instead.

## Repository checks

Pull requests run the build and test workflow. CodeQL runs as a separate
security analysis. The repo contains issue templates, Copilot instructions, a
read-only reviewer agent, and a regression-testing skill. The active `main`
ruleset requires a pull request, one approval, resolved review threads, and
both build/test and CodeQL checks; it also blocks force-pushes and deletion.

Workshop issue seed text is in `docs/workshop/issues/`. The matching issue
templates are available from GitHub's **New issue** page.
