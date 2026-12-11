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

The API listens on the URL printed by `dotnet run`.

## Workshop

Follow the concise [attendee playbook](docs/workshop-playbook.md). It covers the
Copilot exercises, issue workflow, tests, pull request review, and the optional
administration discussion. The supplied [presentation PDF](Santas%20Engineering%20Workshop.pdf)
is the only presentation file tracked in this repository.

## Repository checks

Pull requests run the build and test workflow. CodeQL runs as a separate
security analysis. The repo contains issue templates, Copilot instructions, a
read-only reviewer agent, and a regression-testing skill. The active `main`
ruleset requires a pull request, one approval, resolved review threads, and
both build/test and CodeQL checks; it also blocks force-pushes and deletion.

Workshop issue seed text is in `docs/workshop/issues/`. The matching issue
templates are available from GitHub's **New issue** page.
