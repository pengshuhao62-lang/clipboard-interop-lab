import { describe, expect, it } from "vitest";
import { buildReport, markdownReport } from "../src/reports/report";
import type { TestResult } from "../src/fixtures/fixture-schema";

const result: TestResult = {
  id: "fixture-async",
  fixtureId: "fixture-01",
  mode: "async-clipboard-api",
  target: "clipboard-api",
  status: "passed",
  differences: [],
  createdAt: "2026-08-31T00:00:00.000Z",
};

describe("reports", () => {
  it("contains environment and status counts", () => {
    const report = buildReport([result], "154.0.1", "15.5", "arm64");
    expect(report.summary.total).toBe(1);
    expect(report.summary.passed).toBe(1);
    expect(report.browser.version).toBe("154.0.1");
    expect(markdownReport(report)).toContain("Firefox 154.0.1");
  });
});
