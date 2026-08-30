import type { ExtensionMessage } from "./messages";

window.addEventListener("message", (event) => {
  if (event.source !== window || !event.data || event.data.source !== "clipboard-interop-page") return;
  const message = event.data.message as ExtensionMessage;
  void browser.runtime.sendMessage(message);
});

browser.runtime.onMessage.addListener((message: ExtensionMessage) => {
  window.postMessage({ source: "clipboard-interop-extension", message }, "*");
});

document.documentElement.dataset.clipboardInteropExtensionReady = "true";
document.documentElement.dataset.clipboardInteropSidebarUrl = browser.runtime.getURL("sidebar.html");
void browser.runtime.sendMessage({ type: "PAGE_READY", runId: crypto.randomUUID() }).catch(() => undefined);
window.postMessage({
  source: "clipboard-interop-extension",
  message: { type: "EXTENSION_READY", sidebarUrl: browser.runtime.getURL("sidebar.html") },
}, "*");
