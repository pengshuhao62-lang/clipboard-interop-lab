import type { ClipboardObservation, TestMode, TestResult } from "../fixtures/fixture-schema";

export type UiLocale = "en-US" | "zh-CN";

export type ExtensionMessage =
  | { type: "OPEN_TEST_PAGE" }
  | { type: "LIST_FIXTURES" }
  | { type: "START_RUN"; fixtureIds: string[] }
  | { type: "EXECUTE_FIXTURE"; fixtureId: string; mode: TestMode }
  | { type: "PAGE_READY"; runId: string }
  | { type: "CLIPBOARD_OBSERVED"; observation: ClipboardObservation }
  | { type: "TEST_RESULT"; result: TestResult }
  | { type: "CANCEL_RUN" }
  | { type: "CLEAR_RESULTS" }
  | { type: "SET_LOCALE"; locale: UiLocale | "auto" };

export function isExtensionMessage(value: unknown): value is ExtensionMessage {
  return typeof value === "object" && value !== null && "type" in value;
}
