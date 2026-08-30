import { loadFixtureManifest, getFixture } from "../fixtures/fixture-loader";
import type { Fixture, TestMode, TestResult } from "../fixtures/fixture-schema";
import { clearClipboard, writeAndReadClipboard } from "../clipboard/clipboard-api";
import { installClipboardEventObservers } from "../clipboard/clipboard-events";
import { safeHtmlNodes } from "../clipboard/html-normalizer";
import { readPasteEvent } from "../clipboard/payload-reader";
import { compareObservation, statusForDifferences } from "../comparison/compare";

const controls = document.querySelector<HTMLElement>("#fixture-controls")!;
const source = document.querySelector<HTMLElement>("#source")!;
const textarea = document.querySelector<HTMLTextAreaElement>("#textarea-receiver")!;
const editor = document.querySelector<HTMLElement>("#editor-receiver")!;
const latestResult = document.querySelector<HTMLElement>("#latest-result")!;
const pageStatus = document.querySelector<HTMLElement>("#page-status")!;
const clearButton = document.querySelector<HTMLButtonElement>("#clear-clipboard")!;

let manifest = { schemaVersion: "0.1" as const, fixtures: [] as Fixture[] };
let currentFixture: Fixture | undefined;
let pendingKeyboard: { fixture: Fixture; target: "textarea" | "contenteditable" } | undefined;
let currentRunId = crypto.randomUUID();
const recordedResults: TestResult[] = [];
let selectionLength = 0;
let copyEventFired = false;
let copyEventTypes: string[] = [];
let pasteEventTypes: string[] = [];
let pasteEventTextLength = 0;

function post(message: unknown) {
  window.postMessage({ source: "clipboard-interop-page", message }, "*");
}

function setStatus(value: string) {
  pageStatus.textContent = value;
}

function renderFixture(fixture: Fixture) {
  currentFixture = fixture;
  source.replaceChildren();
  source.replaceChildren(...safeHtmlNodes(fixture.html));
  textarea.value = "";
  editor.replaceChildren();
  selectionLength = 0;
  copyEventFired = false;
  copyEventTypes = [];
  pasteEventTypes = [];
  pasteEventTextLength = 0;
  setStatus(`Fixture ready: ${fixture.id}`);
}

function renderControls() {
  controls.replaceChildren(...manifest.fixtures.map((fixture) => {
    const card = document.createElement("article");
    card.className = "fixture-card";
    const title = document.createElement("strong");
    title.textContent = fixture.title;
    const description = document.createElement("p");
    description.textContent = `${fixture.category}: ${fixture.description}`;
    const apiButton = document.createElement("button");
    apiButton.id = `run-api-${fixture.id}`;
    apiButton.type = "button";
    apiButton.textContent = "Run Clipboard API";
    apiButton.addEventListener("click", () => void runApi(fixture));
    const keyboardButton = document.createElement("button");
    keyboardButton.id = `prepare-keyboard-${fixture.id}`;
    keyboardButton.type = "button";
    keyboardButton.textContent = "Prepare keyboard test";
    keyboardButton.addEventListener("click", () => prepareKeyboard(fixture, fixture.keyboardTarget ?? "contenteditable"));
    card.append(title, description, apiButton, keyboardButton);
    return card;
  }));
}

async function runApi(fixture: Fixture): Promise<TestResult> {
  renderFixture(fixture);
  const id = `${fixture.id}-async-clipboard-api`;
  setStatus(`Running Clipboard API test: ${fixture.id}`);
  try {
    const observation = await writeAndReadClipboard(fixture);
    const differences = compareObservation(fixture, observation, "clipboard-api");
    const result: TestResult = {
      id,
      fixtureId: fixture.id,
      mode: "async-clipboard-api",
      target: "clipboard-api",
      status: statusForDifferences(differences),
      observation,
      differences,
      createdAt: new Date().toISOString(),
    };
    publishResult(result);
    return result;
  } catch (error) {
    const message = error instanceof DOMException && ["NotAllowedError", "SecurityError"].includes(error.name)
      ? "Clipboard access requires a permitted user activation."
      : "Firefox could not complete this Clipboard API operation.";
    const result: TestResult = {
      id,
      fixtureId: fixture.id,
      mode: "async-clipboard-api",
      target: "clipboard-api",
      status: error instanceof DOMException && ["NotAllowedError", "SecurityError"].includes(error.name) ? "permission-blocked" : "test-error",
      differences: [{ code: "CL009", severity: "warning", message }],
      createdAt: new Date().toISOString(),
    };
    publishResult(result);
    return result;
  }
}

function prepareKeyboard(fixture: Fixture, target: "textarea" | "contenteditable") {
  renderFixture(fixture);
  pendingKeyboard = { fixture, target };
  latestResult.removeAttribute("data-result-id");
  latestResult.removeAttribute("data-result-json");
  source.focus();
  const selection = window.getSelection();
  const range = document.createRange();
  range.selectNodeContents(source);
  selection?.removeAllRanges();
  selection?.addRange(range);
  selectionLength = selection?.toString().length ?? 0;
  latestResult.dataset.selectionLength = String(selectionLength);
  setStatus(`Prepared ${fixture.id}. Press Command+C, click the receiver, then press Command+V.`);
}

async function finishKeyboard(target: "textarea" | "contenteditable", event: ClipboardEvent) {
  if (!pendingKeyboard || pendingKeyboard.target !== target) return;
  const { fixture } = pendingKeyboard;
  pendingKeyboard = undefined;
  const observation = await readPasteEvent(event);
  const differences = compareObservation(fixture, observation, target);
  const result: TestResult = {
    id: `${fixture.id}-keyboard-copy-paste-${target}`,
    fixtureId: fixture.id,
    mode: "keyboard-copy-paste",
    target,
    status: statusForDifferences(differences, false),
    observation,
    diagnostics: { selectionLength, copyEventFired, copyEventTypes, pasteEventTypes, pasteEventTextLength },
    differences,
    createdAt: new Date().toISOString(),
  };
  publishResult(result);
}

function publishResult(result: TestResult) {
  recordedResults.push(result);
  latestResult.textContent = JSON.stringify(result, null, 2);
  latestResult.dataset.resultId = result.id;
  latestResult.dataset.resultJson = JSON.stringify(result);
  setStatus(`Finished: ${result.status}`);
  post({ type: "TEST_RESULT", result });
}

installClipboardEventObservers(
  source,
  textarea,
  editor,
  (types) => {
    copyEventFired = true;
    copyEventTypes = types;
    latestResult.dataset.copyTypes = types.join(",");
    post({ type: "CLIPBOARD_OBSERVED", observation: { availableTypes: types, plainTextLength: 0, htmlLength: 0, imagePresent: false, linkCount: 0, tableCount: 0, listCount: 0, activationRequired: true } });
  },
  (target, types, event) => {
    pasteEventTypes = types;
    pasteEventTextLength = event.clipboardData?.getData("text/plain").length ?? 0;
    latestResult.dataset.pasteTarget = target;
    latestResult.dataset.pasteTypes = types.join(",");
    void finishKeyboard(target, event);
  },
);

window.addEventListener("message", (event) => {
  if (event.source !== window || event.data?.source !== "clipboard-interop-extension") return;
  const message = event.data.message as { type?: string; fixtureId?: string; mode?: TestMode };
  if (message.type === "EXTENSION_READY") {
    document.body.dataset.extensionReady = "true";
    document.body.dataset.sidebarUrl = String((event.data.message as { sidebarUrl?: string }).sidebarUrl ?? "");
  }
  if (message.type === "EXECUTE_FIXTURE" && message.fixtureId) {
    const fixture = getFixture(manifest, message.fixtureId);
    if (message.mode === "async-clipboard-api") void runApi(fixture);
    if (message.mode === "keyboard-copy-paste") prepareKeyboard(fixture, fixture.keyboardTarget ?? "contenteditable");
  }
  if (message.type === "CANCEL_RUN") {
    pendingKeyboard = undefined;
    setStatus("Run cancelled.");
  }
});

clearButton.addEventListener("click", () => {
  void clearClipboard().then(() => setStatus("Test clipboard cleared.")).catch(() => setStatus("Firefox blocked clipboard clearing."));
});

loadFixtureManifest("../fixtures/").then((loaded) => {
  manifest = loaded;
  renderControls();
  renderFixture(manifest.fixtures[0]);
  post({ type: "PAGE_READY", runId: currentRunId });
}).catch((error) => {
  setStatus("Could not load the fixture manifest.");
  latestResult.textContent = String(error);
});

export function getPageTestApi() {
  return { runApi, prepareKeyboard, clearClipboard };
}

(window as unknown as { __clipboardInteropLab?: ReturnType<typeof getPageTestApi> }).__clipboardInteropLab = getPageTestApi();
(window as unknown as { __clipboardInteropLabResults?: TestResult[] }).__clipboardInteropLabResults = recordedResults;
