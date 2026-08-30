import type { ClipboardObservation, Difference, Fixture } from "../fixtures/fixture-schema";
import { DifferenceCodes } from "./difference-codes";

export function compareObservation(
  fixture: Fixture,
  observation: ClipboardObservation,
  target: "clipboard-api" | "textarea" | "contenteditable",
): Difference[] {
  const differences: Difference[] = [];
  const expected = fixture.expected;
  if (observation.plainTextSha256 !== expected.plainTextSha256) {
    differences.push({ code: DifferenceCodes.PlainTextChanged, severity: "error", message: "Plain text changed during the clipboard operation." });
  }
  if (target !== "textarea" && observation.htmlSha256 !== expected.htmlSha256) {
    differences.push({ code: DifferenceCodes.HtmlChanged, severity: "error", message: "HTML structure or formatting changed during the clipboard operation." });
  }
  if (observation.linkCount !== expected.linkCount) {
    differences.push({ code: DifferenceCodes.LinkLost, severity: "error", message: "The number of links changed after pasting." });
  }
  if (observation.tableCount !== expected.tableCount) {
    differences.push({ code: DifferenceCodes.TableChanged, severity: "error", message: "The number of tables changed after pasting." });
  }
  if (fixture.imageBase64 && !observation.imagePresent) {
    differences.push({ code: DifferenceCodes.ImageLost, severity: "error", message: "The image was not present after the clipboard operation." });
  }
  if (fixture.expected.imageSha256 && observation.imageSha256 && observation.imageSha256 !== fixture.expected.imageSha256) {
    differences.push({ code: DifferenceCodes.ImageLost, severity: "error", message: "The image bytes changed during the clipboard operation." });
  }
  if (expected.uriListSha256 && observation.uriListSha256 !== expected.uriListSha256) {
    differences.push({ code: DifferenceCodes.MissingMimeType, severity: "warning", message: "The URI list representation was not preserved." });
  }
  return differences;
}

export function statusForDifferences(
  differences: Difference[],
  permissionBlocked = false,
): "passed" | "content-loss" | "format-changed" | "permission-blocked" {
  if (permissionBlocked) return "permission-blocked";
  const contentLossCodes: string[] = [
    DifferenceCodes.PlainTextChanged,
    DifferenceCodes.LinkLost,
    DifferenceCodes.TableChanged,
    DifferenceCodes.ImageLost,
  ];
  if (differences.some((item) => item.severity === "error" && contentLossCodes.includes(item.code))) {
    return "content-loss";
  }
  if (differences.some((item) => item.code === DifferenceCodes.HtmlChanged || item.code === DifferenceCodes.MissingMimeType)) {
    return "format-changed";
  }
  return "passed";
}
