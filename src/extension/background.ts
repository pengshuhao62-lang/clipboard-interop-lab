import type { ExtensionMessage } from "./messages";

let testTabId: number | undefined;
let testPageUrl = "http://127.0.0.1:4173/index.html";

browser.runtime.onMessage.addListener((message: ExtensionMessage, sender) => {
  if (message.type === "PAGE_READY" && sender?.tab?.id !== undefined) {
    testTabId = sender.tab.id;
    return Promise.resolve({ ok: true });
  }
  if (message.type === "OPEN_TEST_PAGE") {
    return browser.tabs.create({ url: testPageUrl, active: true }).then((tab) => {
      testTabId = tab.id;
      return { ok: true };
    });
  }
  if (message.type === "START_RUN" || message.type === "EXECUTE_FIXTURE" || message.type === "CANCEL_RUN") {
    const tabId = testTabId ?? sender?.tab?.id;
    if (tabId === undefined) return Promise.resolve({ ok: false, error: "test page is not open" });
    return browser.tabs.sendMessage(tabId, message).then(() => ({ ok: true }));
  }
  if (message.type === "TEST_RESULT" || message.type === "CLIPBOARD_OBSERVED" || message.type === "PAGE_READY") {
    return browser.runtime.sendMessage(message).then(() => ({ ok: true }));
  }
  return Promise.resolve({ ok: true });
});
