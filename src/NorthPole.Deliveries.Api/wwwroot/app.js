"use strict";

const scenarios = [
  { name: "Christmas Eve express", dispatch: "L4B-R3A-H2C-T2E-S1D", expected: 22 },
  { name: "Route before loading", dispatch: "R3A-L4B", expected: 7.8 },
  { name: "A bigger bag of gifts", dispatch: "L12A", expected: 12 },
  { name: "No gift left half-parsed", dispatch: "L1Agarbage", expected: null }
];
const actions = { L: "Load", H: "Handoff", R: "Route", T: "Takeoff", S: "Chimney" };
const input = document.querySelector("#dispatch-input");
const form = document.querySelector("#dispatch-form");
const scoreButton = document.querySelector("#score-button");
const checksButton = document.querySelector("#run-checks");
const preview = document.querySelector("#token-preview");
const resultCard = document.querySelector(".result-card");
const resultMessage = document.querySelector("#result-message");
const resultTitle = document.querySelector("#result-title");
const resultValue = document.querySelector("#result-value");
const resultUnit = document.querySelector("#result-unit");
const responseDetails = document.querySelector("#response-details");
const responseJson = document.querySelector("#response-json");
const responseStatus = document.querySelector("#response-status");
const summary = document.querySelector("#checks-summary");
const status = document.querySelector("#api-status");
const refreshButton = document.querySelector("#refresh-status");
const historyList = document.querySelector("#history-list");
const historyEmpty = document.querySelector("#history-empty");
const historyStorageStatus = document.querySelector("#history-storage-status");
const clearHistoryButton = document.querySelector("#clear-history");
const scenarioRows = [];
const formatScore = (score) => score.toLocaleString("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const historyKey = "north-pole-dispatch-history";

function storageUnavailable() {
  historyStorageStatus.textContent = "History storage is unavailable. Changes may not persist after reload.";
  historyStorageStatus.hidden = false;
}

function validHistoryEntry(entry) {
  return entry && typeof entry === "object"
    && typeof entry.dispatch === "string"
    && entry.dispatch.split("-").every(token => {
      const match = /^([LHRTS])([0-9]+)([A-E])$/.exec(token);
      return match && match[0] === token && Number(match[2]) > 0 && Number(match[2]) <= 2147483647;
    })
    && typeof entry.score === "number" && Number.isFinite(entry.score) && entry.score > 0
    && typeof entry.timestamp === "string" && Number.isFinite(Date.parse(entry.timestamp));
}

function loadHistory() {
  let saved;
  try {
    saved = localStorage.getItem(historyKey);
  } catch {
    storageUnavailable();
    return [];
  }
  try {
    const entries = JSON.parse(saved);
    return Array.isArray(entries) ? entries.filter(validHistoryEntry) : [];
  } catch {
    return [];
  }
}

let history = loadHistory();

function renderHistory() {
  historyList.replaceChildren();
  historyEmpty.hidden = history.length > 0;
  const highest = history.reduce((max, entry) => Math.max(max, entry.score), -Infinity);
  for (const entry of history) {
    const row = document.createElement("li");
    row.className = "history-row";
    const dispatch = document.createElement("code");
    dispatch.textContent = entry.dispatch;
    const score = document.createElement("span");
    score.className = "history-score";
    score.textContent = `${formatScore(entry.score)} points`;
    if (entry.score === highest) {
      row.classList.add("history-row-highest");
      score.textContent += " · Highest score";
    }
    const timestamp = document.createElement("time");
    timestamp.dateTime = entry.timestamp;
    timestamp.textContent = new Date(entry.timestamp).toLocaleString();
    row.append(dispatch, score, timestamp);
    historyList.append(row);
  }
}

function addHistory(result) {
  history.unshift({ dispatch: result.body.dispatch, score: result.body.score, timestamp: new Date().toISOString() });
  try {
    localStorage.setItem(historyKey, JSON.stringify(history));
    historyStorageStatus.hidden = true;
  } catch {
    storageUnavailable();
  }
  renderHistory();
}

clearHistoryButton.addEventListener("click", () => {
  history = [];
  try {
    localStorage.removeItem(historyKey);
    historyStorageStatus.hidden = true;
  } catch {
    storageUnavailable();
  }
  renderHistory();
});

function renderPreview() {
  preview.replaceChildren();
  const tokens = input.value.split("-");
  for (const token of tokens.slice(0, 12)) {
    const chip = document.createElement("span");
    chip.className = "token";
    const action = actions[token[0]];
    const code = document.createElement("b");
    code.textContent = token.length > 14 ? `${token.slice(0, 14)}…` : token || "(empty)";
    chip.append(code, document.createTextNode(` · ${action || "Unknown"}`));
    if (!action) chip.classList.add("token-unknown");
    preview.append(chip);
  }
  if (tokens.length > 12) {
    const more = document.createElement("span");
    more.className = "token-more";
    more.textContent = `+${tokens.length - 12} more tokens`;
    preview.append(more);
  }
}

function setBusy(busy) {
  input.disabled = busy;
  scoreButton.disabled = busy;
  checksButton.disabled = busy;
  for (const { button } of scenarioRows) button.disabled = busy;
}

async function requestScore(dispatch) {
  const response = await fetch("/api/dispatch/score", {
    method: "POST",
    headers: { "Content-Type": "application/json", "Accept": "application/json" },
    body: JSON.stringify({ dispatch }),
    signal: AbortSignal.timeout(10000)
  });
  if (!response.ok && response.status !== 400) {
    throw new Error(`The API returned HTTP ${response.status}. Check the server logs and try again.`);
  }
  const body = await response.json();
  if (response.status === 400 && body?.errors && Array.isArray(body.errors.dispatch)
      && body.errors.dispatch.length > 0 && body.errors.dispatch.every(message => typeof message === "string")) {
    return { rejected: true, body, status: response.status };
  }
  if (!response.ok || typeof body?.score !== "number" || !Number.isFinite(body.score) || body.dispatch !== dispatch) {
    throw new Error("The API returned an unexpected response. Inspect the score endpoint before continuing.");
  }
  return { rejected: false, body, status: response.status };
}

function errorMessage(error) {
  if (error.name === "TimeoutError") return "The API took too long to respond. Check that the server is running and try again.";
  if (error instanceof TypeError) return "Could not reach the API. Check the connection and that the server is running, then try again.";
  if (error instanceof SyntaxError) return "The API response was not valid JSON. Check the server logs and try again.";
  return error.message || "The request failed. Check the server logs before trying again.";
}

function showResponse(result) {
  resultCard.dataset.state = result.rejected ? "error" : "ready";
  resultTitle.textContent = result.rejected ? "Dispatch rejected" : "Your dispatch score";
  resultValue.textContent = result.rejected ? "400" : formatScore(result.body.score);
  resultUnit.textContent = result.rejected ? "validation problem · no partial score" : "dispatch points";
  resultMessage.textContent = result.rejected
    ? result.body.errors.dispatch.join(" ")
    : `The API scored "${result.body.dispatch}" at ${formatScore(result.body.score)} points. Compare it with the acceptance checks below.`;
  responseStatus.textContent = ` · HTTP ${result.status}`;
  responseJson.textContent = JSON.stringify(result.body, null, 2);
  responseDetails.hidden = false;
}

function showError(error) {
  resultCard.dataset.state = "error";
  resultTitle.textContent = "We couldn't check this run";
  resultValue.textContent = "—";
  resultUnit.textContent = "no score available";
  resultMessage.textContent = errorMessage(error);
  responseDetails.hidden = true;
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  setBusy(true);
  resultCard.dataset.state = "ready";
  scoreButton.textContent = "Checking with the API…";
  resultTitle.textContent = "Checking your dispatch…";
  resultValue.textContent = "—";
  resultUnit.textContent = "waiting for the API";
  resultMessage.textContent = "Waiting for the score endpoint.";
  responseDetails.hidden = true;
  try {
    const result = await requestScore(input.value);
    showResponse(result);
    if (!result.rejected) addHistory(result);
  } catch (error) {
    showError(error);
  } finally {
    scoreButton.textContent = "Calculate dispatch ↗";
    setBusy(false);
  }
});

for (const scenario of scenarios) {
  const row = document.createElement("div");
  row.className = "scenario-row";
  const label = document.createElement("div");
  label.className = "scenario-label";
  const name = document.createElement("span");
  name.className = "scenario-name";
  name.textContent = scenario.name;
  const dispatch = document.createElement("code");
  dispatch.className = "scenario-dispatch";
  dispatch.textContent = scenario.dispatch;
  label.append(name, dispatch);
  const expected = document.createElement("div");
  expected.className = "scenario-outcome";
  const caption = document.createElement("small");
  caption.textContent = "EXPECTED";
  expected.append(caption, document.createTextNode(scenario.expected === null ? "400 · rejected" : `${formatScore(scenario.expected)} points`));
  const check = document.createElement("span");
  check.className = "check-status";
  check.textContent = "Not checked";
  const button = document.createElement("button");
  button.type = "button";
  button.className = "load-button";
  button.textContent = "Load";
  button.setAttribute("aria-label", `Load ${scenario.name}`);
  button.addEventListener("click", () => {
    input.value = scenario.dispatch;
    renderPreview();
    resultTitle.textContent = "New run loaded";
    resultValue.textContent = "—";
    resultUnit.textContent = "dispatch points";
    resultCard.dataset.state = "ready";
    resultMessage.textContent = "Calculate this dispatch to request a new score.";
    responseDetails.hidden = true;
    input.focus();
  });
  row.append(label, expected, check, button);
  document.querySelector("#scenario-list").append(row);
  scenarioRows.push({ scenario, button, check });
}

checksButton.addEventListener("click", async () => {
  setBusy(true);
  checksButton.textContent = "Checking…";
  summary.textContent = "Running acceptance examples against the API…";
  let passed = 0;
  let mismatched = 0;
  let errors = 0;
  for (const { check } of scenarioRows) {
    check.textContent = "Waiting…";
    check.removeAttribute("data-state");
  }
  try {
    for (const { scenario, check } of scenarioRows) {
      check.textContent = "Checking…";
      try {
        const result = await requestScore(scenario.dispatch);
        const matches = scenario.expected === null
          ? result.rejected
          : !result.rejected && Math.abs(result.body.score - scenario.expected) < 0.000001;
        if (matches) passed++;
        else mismatched++;
        check.dataset.state = matches ? "pass" : "mismatch";
        const actual = result.rejected ? "400 rejected" : formatScore(result.body.score);
        check.textContent = `${matches ? "Pass" : "Mismatch"} · ${actual}`;
        check.title = `API result: ${actual}`;
      } catch (error) {
        errors++;
        check.dataset.state = "error";
        check.textContent = "API error";
        check.title = errorMessage(error);
        showError(error);
      }
    }
    summary.textContent = `${passed} of ${scenarios.length} passed · ${mismatched} mismatched · ${errors} API errors. ${mismatched ? "Inspect the scoring logic; don't change the expected result to match it." : errors ? "Restore API access, then rerun the checks." : "All acceptance examples match. Run the xUnit suite too!"}`;
  } finally {
    checksButton.textContent = "Run all checks →";
    setBusy(false);
  }
});

async function checkHealth() {
  refreshButton.disabled = true;
  status.textContent = "Connecting to API…";
  status.removeAttribute("data-state");
  try {
    const response = await fetch("/health", { signal: AbortSignal.timeout(5000), cache: "no-store" });
    if (!response.ok || (await response.json()).status !== "ok") throw new Error("Health check failed.");
    status.dataset.state = "online";
    status.textContent = "● API connected";
  } catch {
    status.dataset.state = "offline";
    status.textContent = "● API unavailable · retry ↻";
  } finally {
    refreshButton.disabled = false;
  }
}

input.addEventListener("input", renderPreview);
refreshButton.addEventListener("click", checkHealth);
renderHistory();
renderPreview();
checkHealth();
