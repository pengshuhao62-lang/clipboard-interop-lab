export function normalizeHtml(html: string): string {
  const parsed = new DOMParser().parseFromString(html, "text/html");
  return parsed.body.innerHTML.replace(/\s+/g, " ").replace(/> </g, "><").trim();
}

export function countHtmlFeatures(html: string): { linkCount: number; tableCount: number; listCount: number } {
  const parsed = new DOMParser().parseFromString(html, "text/html");
  return {
    linkCount: parsed.body.querySelectorAll("a").length,
    tableCount: parsed.body.querySelectorAll("table").length,
    listCount: parsed.body.querySelectorAll("ol, ul").length,
  };
}

const allowedTags = new Set(["A", "B", "BLOCKQUOTE", "BR", "CODE", "EM", "H2", "H3", "I", "LI", "OL", "P", "SPAN", "STRONG", "TABLE", "TBODY", "TD", "TH", "THEAD", "TR", "UL", "IMG"]);

export function safeHtmlNodes(html: string): Node[] {
  const parsed = new DOMParser().parseFromString(html, "text/html");
  return Array.from(parsed.body.childNodes).flatMap((node) => sanitizeNode(node));
}

function sanitizeNode(node: Node): Node[] {
  if (node.nodeType === Node.TEXT_NODE) return [document.createTextNode(node.textContent ?? "")];
  if (node.nodeType !== Node.ELEMENT_NODE) return [];
  const element = node as HTMLElement;
  if (!allowedTags.has(element.tagName)) return Array.from(element.childNodes).flatMap((child) => sanitizeNode(child));
  const clean = document.createElement(element.tagName.toLowerCase());
  for (const attribute of Array.from(element.attributes)) {
    if (attribute.name === "alt" && element.tagName === "IMG") clean.setAttribute("alt", attribute.value);
    if (attribute.name === "href" && element.tagName === "A" && /^https?:\/\//i.test(attribute.value)) clean.setAttribute("href", attribute.value);
    if (attribute.name === "src" && element.tagName === "IMG" && /^data:image\/(?:png|gif|jpeg);base64,/i.test(attribute.value)) clean.setAttribute("src", attribute.value);
  }
  clean.replaceChildren(...Array.from(element.childNodes).flatMap((child) => sanitizeNode(child)));
  return [clean];
}
