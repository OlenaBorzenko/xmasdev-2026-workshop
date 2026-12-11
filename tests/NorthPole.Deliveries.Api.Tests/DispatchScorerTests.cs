using System.Globalization;
using NorthPole.Deliveries.Api;

namespace NorthPole.Deliveries.Api.Tests;

public class DispatchScorerTests
{
    [Theory]
    [InlineData("L4B", "4.8")]
    [InlineData("R3A-L4B", "7.8")]
    [InlineData("L12A", "12.0")]
    public void ScoresValidTokens(string dispatch, string expectedScore)
    {
        var parsed = DispatchScorer.TryScore(dispatch, out var score);

        Assert.True(parsed);
        Assert.Equal(decimal.Parse(expectedScore, CultureInfo.InvariantCulture), score);
    }

    [Theory]
    [InlineData("")]
    [InlineData("L0A")]
    [InlineData("X1A")]
    [InlineData("L1Z")]
    [InlineData("L1A--R1A")]
    [InlineData("L1Agarbage")]
    public void RejectsInvalidDispatches(string dispatch)
    {
        var parsed = DispatchScorer.TryScore(dispatch, out var score);

        Assert.False(parsed);
        Assert.Equal(0m, score);
    }
}
