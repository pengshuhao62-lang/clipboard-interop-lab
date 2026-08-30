import { describe, expect, it } from "vitest";
import { compareObservation, statusForDifferences } from "../src/comparison/compare";
import { DifferenceCodes } from "../src/comparison/difference-codes";
import type { ClipboardObservation, Fixture } from "../src/fixtures/fixture-schema";

const fixture: Fixture = {
  id: "test-01",
  category: "rich-text",
  title: "Test fixture",
  description: "Synthetic fixture",
  plainText: "Hello",
  html: "<p><strong>Hello</strong></p>",
  expected: {
    plainTextSha256: "plain",
    htmlSha256: "html",
    linkCount: 1,
    tableCount: 1,
    listCount: 0,
  },
};

const observation: ClipboardObservation = {
  availableTypes: ["text/html", "text/plain"],
  plainTextLength: 5,
  plainTextSha256: "plain",
  htmlLength: 30,
  htmlSha256: "html",
  imagePresent: false,
  linkCount: 1,
  tableCount: 1,
  listCount: 0,
  activationRequired: true,
};

describe("clipboard comparison", () => {
  it("passes when comparable observations are preserved", () => {
    expect(compareObservation(fixture, observation, "clipboard-api")).toEqual([]);
  });

  it("reports changed plain text and missing structure", () => {
    const differences = compareObservation(fixture, { ...observation, plainTextSha256: "different", linkCount: 0 }, "contenteditable");
    expect(differences.map((item) => item.code)).toContain(DifferenceCodes.PlainTextChanged);
    expect(differences.map((item) => item.code)).toContain(DifferenceCodes.LinkLost);
    expect(statusForDifferences(differences)).toBe("content-loss");
  });

  it("keeps permission blocking separate from content loss", () => {
    expect(statusForDifferences([{ code: DifferenceCodes.PlainTextChanged, severity: "error", message: "changed" }], true)).toBe("permission-blocked");
  });
});
