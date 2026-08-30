import type { Fixture, ClipboardObservation } from "../fixtures/fixture-schema";
import { readClipboardItems } from "./payload-reader";

export async function writeAndReadClipboard(fixture: Fixture): Promise<ClipboardObservation> {
  if (!("clipboard" in navigator) || !("ClipboardItem" in window)) {
    throw new Error("CL012 clipboard API is unavailable");
  }
  const payload: Record<string, Blob> = {
    "text/plain": new Blob([fixture.plainText], { type: "text/plain" }),
    "text/html": new Blob([fixture.clipboardHtml ?? fixture.html], { type: "text/html" }),
  };
  if (fixture.imageBase64) {
    payload["image/png"] = base64ToBlob(fixture.imageBase64, "image/png");
  }
  if (fixture.uriList) {
    payload["text/uri-list"] = new Blob([fixture.uriList], { type: "text/uri-list" });
  }
  await navigator.clipboard.write([new ClipboardItem(payload)]);
  return readClipboardItems(await navigator.clipboard.read());
}

export async function clearClipboard(): Promise<void> {
  if ("clipboard" in navigator && "writeText" in navigator.clipboard) {
    await navigator.clipboard.writeText("");
  }
}

function base64ToBlob(base64: string, type: string): Blob {
  const bytes = Uint8Array.from(atob(base64), (character) => character.charCodeAt(0));
  return new Blob([bytes], { type });
}
