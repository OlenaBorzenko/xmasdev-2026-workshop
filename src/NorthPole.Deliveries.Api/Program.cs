using NorthPole.Deliveries.Api;

var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();

app.UseDefaultFiles();
app.UseStaticFiles();

app.MapGet("/health", () => Results.Ok(new { status = "ok" }));

app.MapPost("/api/dispatch/score", (ScoreDispatchRequest request) =>
{
    if (!DispatchScorer.TryScore(request.Dispatch, out var score))
    {
        return Results.ValidationProblem(new Dictionary<string, string[]>
        {
            ["dispatch"] = ["Use action, positive count, and grade tokens separated by hyphens."]
        });
    }

    return Results.Ok(new DispatchScoreResponse(request.Dispatch!, score));
});

app.Run();

public sealed record ScoreDispatchRequest(string? Dispatch);

public sealed record DispatchScoreResponse(string Dispatch, decimal Score);
