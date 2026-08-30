import { execFile } from "node:child_process";
import { mkdir, readFile, readdir } from "node:fs/promises";
import { promisify } from "node:util";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import { Builder, By, Key, until, type WebDriver, type WebElement } from "selenium-webdriver";
import firefox from "selenium-webdriver/firefox.js";
import type { Fixture, FixtureManifest, TestResult } from "../fixtures/fixture-schema";
import { startStaticServer, type LocalServer } from "./local-server";
import { buildReport, writeRunReport } from "../reports/report";

const execFileAsync = promisify(execFile);
const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const firefoxBinary = "/Applications/Firefox.app/Contents/MacOS/firefox";

function geckodriverPath(): string {
  return process.env.GECKODRIVER ?? resolve(projectRoot, "..", ".tools", "clipboard-interop-lab", "geckodriver");
}

async function packageExtension(): Promise<string> {
  const webExt = resolve(projectRoot, "node_modules", ".bin", "web-ext");
  const artifacts = resolve(projectRoot, "artifacts");
  await mkdir(artifacts, { recursive: true });
  const filename = "clipboard-interop-lab-0.1.0.xpi";
  await execFileAsync(webExt, ["build", "--source-dir", "dist", "--artifacts-dir", artifacts, "--filename", filename, "--overwrite-dest"], { cwd: projectRoot });
  const entries = await readdir(artifacts);
  const archive = entries.find((entry) => entry === filename || entry.endsWith(".xpi"));
  if (!archive) throw new Error("web-ext did not produce an extension archive");
  return resolve(artifacts, archive);
}

async function waitForResult(driver: WebDriver, resultId: string): Promise<TestResult> {
  const element = await driver.findElement(By.id("latest-result"));
  await driver.wait(async () => (await element.getAttribute("data-result-id")) === resultId, 15000, `Timed out waiting for ${resultId}`);
  return JSON.parse(await element.getText()) as TestResult;
}

async function runApiCase(driver: WebDriver, fixture: Fixture): Promise<TestResult> {
  const button = await driver.findElement(By.id(`run-api-${fixture.id}`));
  await button.click();
  return waitForResult(driver, `${fixture.id}-async-clipboard-api`);
}

async function runKeyboardCase(driver: WebDriver, fixture: Fixture): Promise<TestResult> {
  const target = fixture.keyboardTarget ?? "contenteditable";
  const prepare = await driver.findElement(By.id(`prepare-keyboard-${fixture.id}`));
  await prepare.click();
  const source = await driver.findElement(By.id("source"));
  await driver.executeScript(`const source = document.getElementById("source"); const selection = window.getSelection(); const range = document.createRange(); range.selectNodeContents(source); selection.removeAllRanges(); selection.addRange(range); source.focus();`);
  await driver.actions({ bridge: true }).keyDown(Key.META).sendKeys("c").keyUp(Key.META).perform();
  const receiver = await driver.findElement(By.id(target === "textarea" ? "textarea-receiver" : "editor-receiver"));
  await receiver.click();
  await driver.actions({ bridge: true }).keyDown(Key.META).sendKeys("v").keyUp(Key.META).perform();
  const result = await waitForResult(driver, `${fixture.id}-keyboard-copy-paste-${target}`);
  if (result.diagnostics) console.log(`${fixture.id} keyboard diagnostics: ${JSON.stringify(result.diagnostics)}`);
  return result;
}

function automationFailure(fixture: Fixture, mode: "async-clipboard-api" | "keyboard-copy-paste", message: string): TestResult {
  return {
    id: `${fixture.id}-${mode}-automation-failed`,
    fixtureId: fixture.id,
    mode,
    target: mode === "async-clipboard-api" ? "clipboard-api" : (fixture.keyboardTarget ?? "contenteditable"),
    status: "automation-failed",
    differences: [{ code: "CL010", severity: "warning", message }],
    createdAt: new Date().toISOString(),
  };
}

async function run() {
  const dist = resolve(projectRoot, "dist");
  const manifestPath = resolve(dist, "fixtures", "manifest.json");
  const manifest = JSON.parse(await readFile(manifestPath, "utf8")) as FixtureManifest;
  const driverPath = geckodriverPath();
  const driverBinary = await import("node:fs/promises").then(({ access }) => access(driverPath).then(() => true).catch(() => false));
  if (!driverBinary) throw new Error(`geckodriver is unavailable at ${driverPath}`);
  const extension = await packageExtension();
  const server = await startStaticServer(dist);
  const profile = resolve(projectRoot, "lab", "profiles", `run-${Date.now()}`);
  await mkdir(profile, { recursive: true });
  let driver: WebDriver | undefined;
  const results: TestResult[] = [];
  try {
    const options = new firefox.Options().setBinary(firefoxBinary).setProfile(profile).addArguments("-no-remote").addExtensions(extension);
    driver = await new Builder().forBrowser("firefox").setFirefoxOptions(options).setFirefoxService(new firefox.ServiceBuilder(driverPath)).build();
    const activeDriver = driver;
    await activeDriver.manage().setTimeouts({ implicit: 1000, pageLoad: 30000, script: 30000 });
    await activeDriver.get(`${server.url}/test-pages/index.html`);
    await activeDriver.wait(until.elementLocated(By.id("fixture-controls")), 15000);
    const documentRoot = await activeDriver.findElement(By.css("html"));
    let extensionReady = false;
    try {
      await activeDriver.wait(async () => (await documentRoot.getAttribute("data-clipboard-interop-extension-ready")) === "true", 3000, "Extension content script was not observed by the page");
      extensionReady = true;
    } catch {
      console.warn("Extension readiness marker was not observed; continuing with page-level clipboard cases.");
    }
    const sidebarUrl = await documentRoot.getAttribute("data-clipboard-interop-sidebar-url");
    const testPageHandle = await activeDriver.getWindowHandle();
    if (extensionReady && sidebarUrl) {
      await activeDriver.switchTo().newWindow("tab");
      await activeDriver.get(sidebarUrl);
      await activeDriver.wait(until.elementLocated(By.id("fixture-list")), 15000);
      await activeDriver.wait(async () => (await activeDriver.findElements(By.css(".fixture-checkbox"))).length === manifest.fixtures.length, 15000, "Sidebar did not render all fixtures");
      await activeDriver.executeScript(`const select = document.getElementById("locale-select"); select.value = "zh-CN"; select.dispatchEvent(new Event("change", { bubbles: true }));`);
      await activeDriver.wait(async () => (await activeDriver.findElement(By.css("h1")).getText()).includes("剪贴板"), 5000, "Sidebar locale switch failed");
      await activeDriver.close();
      await activeDriver.switchTo().window(testPageHandle);
    }
    for (const fixture of manifest.fixtures) {
      try { results.push(await runApiCase(activeDriver, fixture)); } catch (error) { results.push(automationFailure(fixture, "async-clipboard-api", String(error))); }
      try { results.push(await runKeyboardCase(activeDriver, fixture)); } catch (error) { results.push(automationFailure(fixture, "keyboard-copy-paste", String(error))); }
    }
    try { await (await activeDriver.findElement(By.id("clear-clipboard"))).click(); } catch { /* cleanup is best effort and never changes the report */ }
  } finally {
    if (driver) await driver.quit().catch(() => undefined);
    await server.close();
  }
  const browserVersion = await getFirefoxVersion();
  const osVersion = await getMacOSVersion();
  const report = buildReport(results, browserVersion, osVersion, process.arch);
  await mkdir(resolve(projectRoot, "lab", "runs"), { recursive: true });
  await writeRunReport(report, resolve(projectRoot, "lab", "runs", "run.json"), resolve(projectRoot, "lab", "runs", "run.md"));
  console.log(`Completed ${results.length} Firefox clipboard cases.`);
}

async function getFirefoxVersion(): Promise<string> {
  try {
    const { stdout } = await execFileAsync(firefoxBinary, ["--version"]);
    return stdout.trim().replace(/^Mozilla Firefox\s+/, "");
  } catch { return "unknown"; }
}

async function getMacOSVersion(): Promise<string> {
  try {
    const { stdout } = await execFileAsync("sw_vers", ["-productVersion"]);
    return stdout.trim();
  } catch {
    return process.platform;
  }
}

run().catch((error) => { console.error(`Firefox benchmark failed: ${error instanceof Error ? error.message : String(error)}`); process.exitCode = 2; });
