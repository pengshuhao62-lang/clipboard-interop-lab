export type FixtureCategory =
  | "plain-text"
  | "rich-text"
  | "table-list"
  | "image"
  | "mixed"
  | "security";

export type Fixture = {
  id: string;
  category: FixtureCategory;
  title: string;
  description: string;
  plainText: string;
  html: string;
  clipboardHtml?: string;
  imageBase64?: string;
  uriList?: string;
  keyboardTarget?: "textarea" | "contenteditable";
  expected: {
    plainTextSha256: string;
    htmlSha256: string;
    imageSha256?: string;
    uriListSha256?: string;
    linkCount: number;
    tableCount: number;
    listCount: number;
  };
};

export type FixtureManifest = {
  schemaVersion: "0.1";
  fixtures: Fixture[];
};

export type TestMode = "async-clipboard-api" | "keyboard-copy-paste";

export type ClipboardObservation = {
  availableTypes: string[];
  plainTextLength: number;
  plainTextSha256?: string;
  htmlLength: number;
  htmlSha256?: string;
  imagePresent: boolean;
  imageSha256?: string;
  uriListSha256?: string;
  linkCount: number;
  tableCount: number;
  listCount: number;
  permissionState?: string;
  activationRequired: boolean;
};

export type Difference = {
  code: string;
  severity: "info" | "warning" | "error";
  message: string;
};

export type TestResult = {
  id: string;
  fixtureId: string;
  mode: TestMode;
  target: "textarea" | "contenteditable" | "clipboard-api";
  status: "passed" | "content-loss" | "format-changed" | "permission-blocked" | "automation-failed" | "test-error" | "manual-review";
  observation?: ClipboardObservation;
  diagnostics?: {
    selectionLength: number;
    copyEventFired: boolean;
    copyEventTypes: string[];
    pasteEventTypes: string[];
    pasteEventTextLength: number;
  };
  differences: Difference[];
  createdAt: string;
};
