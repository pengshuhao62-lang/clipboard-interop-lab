import type { Fixture, FixtureManifest, TestMode, TestResult } from "../fixtures/fixture-schema";
import { loadFixtureManifest } from "../fixtures/fixture-loader";
import { type LocalePreference, localeFromBrowser, resolveLocale, translate } from "./i18n";
import { loadLocalePreference, reportResults, saveLocalePreference } from "./storage";
import type { ExtensionMessage, UiLocale } from "./messages";

const fixtureList = document.querySelector<HTMLDivElement>("#fixture-list")!;
const fixtureCount = document.querySelector<HTMLElement>("#fixture-count")!;
const resultList = document.querySelector<HTMLDivElement>("#results-list")!;
const summary = document.querySelector<HTMLDivElement>("#summary")!;
const status = document.querySelector<HTMLElement>("#run-status")!;
const environment = document.querySelector<HTMLElement>("#environment-value")!;
const localeSelect = document.querySelector<HTMLSelectElement>("#locale-select")!;
const startAllButton = document.querySelector<HTMLButtonElement>("#start-all")!;
const startSelectedButton = document.querySelector<HTMLButtonElement>("#start-selected")!;
const cancelButton = document.querySelector<HTMLButtonElement>("#cancel-run")!;
const clearButton = document.querySelector<HTMLButtonElement>("#clear-results")!;
const exportJsonButton = document.querySelector<HTMLButtonElement>("#export-json")!;
const exportMarkdownButton = document.querySelector<HTMLButtonElement>("#export-markdown")!;

let manifest: FixtureManifest = { schemaVersion: "0.1", fixtures: [] };
let preference: LocalePreference = "auto";
let locale: UiLocale = localeFromBrowser();
let results: TestResult[] = [];
let running = false;

function setText(selector: string, key: Parameters<typeof translate>[1], ...params: Array<string | number>) {
  const node = document.querySelector<HTMLElement>(selector);
  if (node) node.textContent = translate(locale, key, ...params);
}

function applyLocale() {
  document.documentElement.lang = locale === "zh-CN" ? "zh-CN" : "en";
  document.querySelectorAll<HTMLElement>("[data-i18n]").forEach((node) => {
    const key = node.dataset.i18n as Parameters<typeof translate>[1];
    node.textContent = translate(locale, key);
  });
  localeSelect.value = preference;
  renderFixtures();
  renderResults();
}

function renderFixtures() {
  fixtureCount.textContent = translate(locale, "selectedCount", selectedFixtureIds().length) + ` / ${manifest.fixtures.length}`;
  if (!manifest.fixtures.length) {
    fixtureList.textContent = translate(locale, "noFixtures");
    return;
  }
  fixtureList.replaceChildren(...manifest.fixtures.map((fixture) => {
    const label = document.createElement("label");
    label.className = "fixture-item";
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.value = fixture.id;
    checkbox.className = "fixture-checkbox";
    checkbox.addEventListener("change", renderFixtures);
    const body = document.createElement("span");
    const title = document.createElement("span");
    title.className = "fixture-title";
    title.textContent = fixture.title;
    const meta = document.createElement("span");
    meta.className = "fixture-meta";
    meta.textContent = `${fixture.category} · ${fixture.description}`;
    body.append(title, document.createElement("br"), meta);
    label.append(checkbox, body);
    return label;
  }));
}

function selectedFixtureIds(): string[] {
  return Array.from(document.querySelectorAll<HTMLInputElement>(".fixture-checkbox:checked"), (node) => node.value);
}

function setRunning(next: boolean) {
  running = next;
  startAllButton.disabled = next || !manifest.fixtures.length;
  startSelectedButton.disabled = next || !selectedFixtureIds().length;
  cancelButton.disabled = !next;
  status.classList.toggle("running", next);
  status.textContent = translate(locale, next ? "running" : "ready");
}

function renderResults() {
  const counts = results.reduce<Record<string, number>>((all, result) => {
    all[result.status] = (all[result.status] ?? 0) + 1;
    return all;
  }, {});
  summary.replaceChildren(...[
    [translate(locale, "passed"), counts.passed ?? 0],
    [translate(locale, "contentLoss"), counts["content-loss"] ?? 0],
    [translate(locale, "formatChanged"), counts["format-changed"] ?? 0],
    [translate(locale, "permissionBlocked"), counts["permission-blocked"] ?? 0],
    [translate(locale, "automationFailed"), counts["automation-failed"] ?? 0],
    [translate(locale, "testError"), counts["test-error"] ?? 0],
  ].map(([label, value]) => {
    const card = document.createElement("div");
    card.className = "summary-card";
    const strong = document.createElement("strong");
    strong.textContent = String(value);
    const span = document.createElement("span");
    span.textContent = String(label);
    card.append(strong, span);
    return card;
  }));
  exportJsonButton.disabled = !results.length;
  exportMarkdownButton.disabled = !results.length;
  if (!results.length) {
    resultList.textContent = translate(locale, "noResults");
    return;
  }
  resultList.replaceChildren(...results.slice().reverse().map((result) => {
    const item = document.createElement("article");
    item.className = `result-item ${result.status === "passed" ? "pass" : result.status === "permission-blocked" ? "blocked" : "loss"}`;
    const title = document.createElement("div");
    title.className = "result-title";
    title.textContent = `${result.fixtureId} · ${result.mode}`;
    const state = document.createElement("span");
    state.textContent = result.status;
    title.append(state);
    const detail = document.createElement("p");
    detail.className = "result-detail";
    detail.textContent = translate(locale, "details", result.differences.length);
    item.append(title, detail);
    return item;
  }));
}

function downloadReport(format: "json" | "markdown") {
  const data = reportResults(results);
  const content = format === "json" ? JSON.stringify(data, null, 2) : markdownFromReport(data);
  const blob = new Blob([content], { type: format === "json" ? "application/json" : "text/markdown" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `clipboard-interop-lab-${Date.now()}.${format === "json" ? "json" : "md"}`;
  anchor.click();
  URL.revokeObjectURL(url);
}

function markdownFromReport(data: Record<string, unknown>): string {
  const cases = (data.cases as Array<Record<string, unknown>>) ?? [];
  const lines = ["# Clipboard Interop Lab report", "", "| Fixture | Mode | Target | Status | Differences |", "| --- | --- | --- | --- | ---: |"];
  for (const item of cases) lines.push(`| ${item.fixtureId} | ${item.mode} | ${item.target} | ${item.status} | ${(item.differences as unknown[]).length} |`);
  lines.push("", "This report contains hashes and structural observations only; it does not contain clipboard text or image bytes.");
  return lines.join("\n") + "\n";
}

async function runFixtures(ids: string[]) {
  if (running || !ids.length) return;
  if (!window.confirm(translate(locale, "startConfirm"))) return;
  setRunning(true);
  await browser.runtime.sendMessage({ type: "OPEN_TEST_PAGE" } satisfies ExtensionMessage);
  await new Promise((resolve) => setTimeout(resolve, 600));
  for (const fixtureId of ids) {
    if (!running) break;
    await browser.runtime.sendMessage({ type: "EXECUTE_FIXTURE", fixtureId, mode: "async-clipboard-api" } satisfies ExtensionMessage);
    await new Promise((resolve) => setTimeout(resolve, 600));
    await browser.runtime.sendMessage({ type: "EXECUTE_FIXTURE", fixtureId, mode: "keyboard-copy-paste" } satisfies ExtensionMessage);
    await new Promise((resolve) => setTimeout(resolve, 900));
  }
  setRunning(false);
}

browser.runtime.onMessage.addListener((message: ExtensionMessage) => {
  if (message.type === "TEST_RESULT") {
    results.push(message.result);
    renderResults();
  }
  if (message.type === "PAGE_READY") {
    environment.textContent = `Firefox · ${navigator.userAgent.match(/Firefox\/([\d.]+)/)?.[1] ?? "unknown"}`;
  }
});

localeSelect.addEventListener("change", async () => {
  preference = localeSelect.value as LocalePreference;
  locale = resolveLocale(preference);
  await saveLocalePreference(preference);
  applyLocale();
});
document.querySelector<HTMLButtonElement>("#select-all")!.addEventListener("click", () => {
  const shouldSelect = selectedFixtureIds().length !== manifest.fixtures.length;
  document.querySelectorAll<HTMLInputElement>(".fixture-checkbox").forEach((node) => { node.checked = shouldSelect; });
  renderFixtures();
});
startAllButton.addEventListener("click", () => void runFixtures(manifest.fixtures.map((fixture) => fixture.id)));
startSelectedButton.addEventListener("click", () => void runFixtures(selectedFixtureIds()));
cancelButton.addEventListener("click", () => { running = false; setRunning(false); });
clearButton.addEventListener("click", () => {
  if (window.confirm(translate(locale, "clearConfirm"))) { results = []; renderResults(); }
});
exportJsonButton.addEventListener("click", () => downloadReport("json"));
exportMarkdownButton.addEventListener("click", () => downloadReport("markdown"));

const preferencePromise = loadLocalePreference();
preferencePromise.then(async (value) => {
  preference = value;
  locale = resolveLocale(value);
  try { manifest = await loadFixtureManifest(browser.runtime.getURL("fixtures/")); } catch (error) { console.error(error); }
  environment.textContent = `Firefox · ${navigator.userAgent.match(/Firefox\/([\d.]+)/)?.[1] ?? "unknown"}`;
  applyLocale();
  setRunning(false);
});
