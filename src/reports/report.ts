import { mkdir, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import type { TestResult } from "../fixtures/fixture-schema";

export type RunReport = {
  schemaVersion: "0.1";
  project: "Clipboard Interop Lab";
  browser: { name: "Firefox"; version: string };
  platform: { name: "macOS"; version: string; architecture: string };
  summary: Record<string, number>;
  cases: TestResult[];
};

export function buildReport(results: TestResult[], browserVersion: string, osVersion: string, architecture: string): RunReport {
  const summary: Record<string, number> = {
    total: results.length,
    passed: 0,
    content_loss: 0,
    format_changed: 0,
    permission_blocked: 0,
    automation_failed: 0,
    test_error: 0,
    manual_review: 0,
  };
  for (const result of results) {
    const key = result.status.replaceAll("-", "_");
    summary[key] = (summary[key] ?? 0) + 1;
  }
  return {
    schemaVersion: "0.1",
    project: "Clipboard Interop Lab",
    browser: { name: "Firefox", version: browserVersion },
    platform: { name: "macOS", version: osVersion, architecture },
    summary,
    cases: results,
  };
}

export function markdownReport(report: RunReport): string {
  const lines = [
    "# Clipboard Interop Lab report",
    "",
    `Browser: Firefox ${report.browser.version}`,
    `Platform: ${report.platform.name} ${report.platform.version} (${report.platform.architecture})`,
    "",
    "This report contains hashes and structural observations only. It does not contain clipboard text or image bytes.",
    "",
    "## Summary",
    "",
    "| Status | Cases |",
    "| --- | ---: |",
  ];
  for (const [key, value] of Object.entries(report.summary)) lines.push(`| ${key.replaceAll("_", " ")} | ${value} |`);
  lines.push("", "## Cases", "", "| Fixture | Mode | Target | Status | Differences |", "| --- | --- | --- | --- | ---: |");
  for (const result of report.cases) lines.push(`| ${result.fixtureId} | ${result.mode} | ${result.target} | ${result.status} | ${result.differences.length} |`);
  lines.push("", "## Limitations", "", "- This v0.1.0 report covers Firefox Desktop on macOS only.", "- Clipboard permissions, focus, user activation, and receiver behavior can affect results.", "- An automated result is not a universal statement about every Firefox version or webpage.", "");
  return lines.join("\n");
}

export async function writeRunReport(report: RunReport, jsonPath: string, markdownPath: string): Promise<void> {
  await mkdir(dirname(jsonPath), { recursive: true });
  await mkdir(dirname(markdownPath), { recursive: true });
  await writeFile(jsonPath, JSON.stringify(report, null, 2) + "\n", "utf8");
  await writeFile(markdownPath, markdownReport(report), "utf8");
}
