import type { TestResult } from "../fixtures/fixture-schema";
import type { LocalePreference } from "./i18n";

const LOCALE_KEY = "clipboard-interop-lab-locale";

export async function loadLocalePreference(): Promise<LocalePreference> {
  const stored = await browser.storage.local.get([LOCALE_KEY]);
  const value = stored[LOCALE_KEY];
  return value === "en-US" || value === "zh-CN" ? value : "auto";
}

export async function saveLocalePreference(value: LocalePreference): Promise<void> {
  await browser.storage.local.set({ [LOCALE_KEY]: value });
}

export function reportResults(results: TestResult[]): Record<string, unknown> {
  return {
    schemaVersion: "0.1",
    project: "Clipboard Interop Lab",
    browser: { name: "Firefox", version: navigator.userAgent },
    cases: results.map((result) => ({
      id: result.id,
      fixtureId: result.fixtureId,
      mode: result.mode,
      target: result.target,
      status: result.status,
      observation: result.observation,
      differences: result.differences,
      createdAt: result.createdAt
    }))
  };
}
