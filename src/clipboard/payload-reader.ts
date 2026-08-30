import type { ClipboardObservation } from "../fixtures/fixture-schema";
import { blobSha256, sha256Hex } from "./hash";
import { countHtmlFeatures, normalizeHtml } from "./html-normalizer";

export async function readClipboardItems(items: ClipboardItems): Promise<ClipboardObservation> {
  const availableTypes = items.flatMap((item) => item.types).filter((value, index, all) => all.indexOf(value) === index).sort();
  let plainText = "";
  let html = "";
  let imageSha256: string | undefined;
  let uriListSha256: string | undefined;

  for (const item of items) {
    if (item.types.includes("text/plain")) {
      plainText = await (await item.getType("text/plain")).text();
    }
    if (item.types.includes("text/html")) {
      html = normalizeHtml(await (await item.getType("text/html")).text());
    }
    if (item.types.includes("image/png")) {
      imageSha256 = await blobSha256(await item.getType("image/png"));
    }
    if (item.types.includes("text/uri-list")) {
      uriListSha256 = await sha256Hex(await (await item.getType("text/uri-list")).text());
    }
  }

  const features = countHtmlFeatures(html);
  return {
    availableTypes,
    plainTextLength: plainText.length,
    plainTextSha256: plainText ? await sha256Hex(plainText) : undefined,
    htmlLength: html.length,
    htmlSha256: html ? await sha256Hex(html) : undefined,
    imagePresent: Boolean(imageSha256),
    imageSha256,
    uriListSha256,
    ...features,
    activationRequired: true,
  };
}

export async function readPasteTarget(target: HTMLElement | HTMLTextAreaElement): Promise<ClipboardObservation> {
  const plainText = target instanceof HTMLTextAreaElement ? target.value : target.innerText;
  const html = target instanceof HTMLTextAreaElement ? "" : normalizeHtml(target.innerHTML);
  const features = countHtmlFeatures(html);
  return {
    availableTypes: ["text/plain", ...(html ? ["text/html"] : [])],
    plainTextLength: plainText.length,
    plainTextSha256: await sha256Hex(plainText),
    htmlLength: html.length,
    htmlSha256: html ? await sha256Hex(html) : undefined,
    imagePresent: Boolean(target.querySelector?.("img")),
    ...features,
    activationRequired: true,
  };
}

export async function readPasteEvent(event: ClipboardEvent): Promise<ClipboardObservation> {
  const data = event.clipboardData;
  const availableTypes = Array.from(data?.types ?? []).sort();
  const plainText = data?.getData("text/plain") ?? "";
  const html = normalizeHtml(data?.getData("text/html") ?? "");
  const uriList = data?.getData("text/uri-list") ?? "";
  const imageItem = Array.from(data?.items ?? []).find((item) => item.type === "image/png");
  const imageFile = imageItem?.getAsFile() ?? undefined;
  const features = countHtmlFeatures(html);
  return {
    availableTypes,
    plainTextLength: plainText.length,
    plainTextSha256: plainText ? await sha256Hex(plainText) : undefined,
    htmlLength: html.length,
    htmlSha256: html ? await sha256Hex(html) : undefined,
    imagePresent: Boolean(imageFile),
    imageSha256: imageFile ? await blobSha256(imageFile) : undefined,
    uriListSha256: uriList ? await sha256Hex(uriList) : undefined,
    ...features,
    activationRequired: true,
  };
}
