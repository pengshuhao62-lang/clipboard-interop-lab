import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

type Category = "plain-text" | "rich-text" | "table-list" | "image" | "mixed" | "security";
type Fixture = {
  id: string;
  category: Category;
  title: string;
  description: string;
  plainText: string;
  html: string;
  clipboardHtml?: string;
  imageBase64?: string;
  uriList?: string;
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

const imageBase64 = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=";

function hash(value: string | Uint8Array): string {
  return createHash("sha256").update(value).digest("hex");
}

function normalizeHtml(html: string): string {
  return html.replace(/\s+/g, " ").replace(/> </g, "><").trim();
}

function features(html: string) {
  return {
    linkCount: (html.match(/<a\b/gi) ?? []).length,
    tableCount: (html.match(/<table\b/gi) ?? []).length,
    listCount: (html.match(/<(?:ol|ul)\b/gi) ?? []).length,
  };
}

function makeFixture(index: number, category: Category, content: { plainText: string; html: string; clipboardHtml?: string; imageBase64?: string; uriList?: string; keyboardTarget?: "textarea" | "contenteditable" }): Fixture {
  const normalizedHtml = normalizeHtml(content.html);
  const item: Fixture = {
    id: `${category}-${String(index).padStart(2, "0")}`,
    category,
    title: `${category.replace("-", " ")} fixture ${String(index).padStart(2, "0")}`,
    description: `Synthetic ${category} clipboard case.`,
    ...content,
    expected: {
      plainTextSha256: hash(content.plainText),
      htmlSha256: hash(normalizedHtml),
      ...(content.imageBase64 ? { imageSha256: hash(Uint8Array.from(atob(content.imageBase64), (char) => char.charCodeAt(0))) } : {}),
      ...(content.uriList ? { uriListSha256: hash(content.uriList) } : {}),
      ...features(normalizedHtml),
    },
  };
  return item;
}

function pngBytes(base64: string): Uint8Array {
  return Uint8Array.from(Buffer.from(base64, "base64"));
}

function buildFixtures(): Fixture[] {
  const fixtures: Fixture[] = [];
  const plain: string[] = [
    "Plain ASCII clipboard text.",
    "中文剪贴板内容：测试文字。",
    "日本語のクリップボードテスト。",
    "Emoji: 🧪 🚀 ✅",
    "Line one\nLine two\nLine three",
    "Long text " + "repeated safely ".repeat(40),
  ];
  plain.forEach((text, offset) => fixtures.push(makeFixture(offset + 1, "plain-text", { plainText: text, html: `<p>${text.replace(/\n/g, "<br>")}</p>`, keyboardTarget: offset < 3 ? "textarea" : "contenteditable" })));

  const rich = [
    ["Bold and italic", "<p><strong>Bold</strong> and <em>italic</em> text.</p>"],
    ["Heading", "<h2>Fixture heading</h2><p>Paragraph below the heading.</p>"],
    ["Link", '<p>Visit <a href="https://example.invalid/fixture">the fictional link</a>.</p>'],
    ["Multiple links", '<p><a href="https://example.invalid/a">A</a> and <a href="https://example.invalid/b">B</a>.</p>'],
    ["Nested emphasis", "<p><strong><em>Nested emphasis</em></strong> remains structured.</p>"],
    ["Quote", "<blockquote>Fictional quoted text.</blockquote>"],
    ["Inline code", "<p>Use <code>fixture()</code> in the example.</p>"],
    ["Mixed languages", "<p><strong>English</strong> 中文 日本語 🧪</p>"],
  ] as const;
  rich.forEach(([title, html], offset) => fixtures.push(makeFixture(offset + 1, "rich-text", { plainText: title === "Link" ? "Visit the fictional link." : title, html })));

  const tables = [
    ["Simple table", "<table><thead><tr><th>Name</th><th>Value</th></tr></thead><tbody><tr><td>Alpha</td><td>1</td></tr></tbody></table>"],
    ["Chinese table", "<table><tr><th>名称</th><th>数量</th></tr><tr><td>示例</td><td>二</td></tr></table>"],
    ["List", "<ul><li>First</li><li>Second</li><li>Third</li></ul>"],
    ["Ordered list", "<ol><li>一步</li><li>二步</li></ol>"],
    ["Table and list", "<table><tr><td>A</td><td>B</td></tr></table><ul><li>One</li></ul>"],
    ["Long table", "<table><tr><th>Column</th></tr>" + "<tr><td>Row</td></tr>".repeat(8) + "</table>"],
  ] as const;
  tables.forEach(([title, html], offset) => fixtures.push(makeFixture(offset + 1, "table-list", { plainText: title, html })));

  for (let index = 1; index <= 4; index += 1) {
    const html = `<p>Image fixture ${index}: <img alt="Synthetic pixel ${index}" src="data:image/png;base64,${imageBase64}"></p>`;
    fixtures.push(makeFixture(index, "image", { plainText: `Image fixture ${index}`, html, imageBase64 }));
  }

  const mixed = [
    ["Mixed link and image", '<p><strong>Mixed</strong> <a href="https://example.invalid/mixed">content</a> <img alt="pixel" src="data:image/png;base64,' + imageBase64 + '"></p>', "Mixed content"],
    ["Mixed table and link", '<table><tr><td><a href="https://example.invalid/table">Table link</a></td></tr></table>', "Table link"],
    ["Mixed multilingual", "<h3>混合内容</h3><p>English 中文 日本語 Emoji 🧪</p>", "混合内容 English 中文 日本語 Emoji 🧪"],
    ["URI list", '<p>Open <a href="https://example.invalid/resource">resource</a>.</p>', "Open resource"],
  ] as const;
  mixed.forEach(([title, html, text], offset) => fixtures.push(makeFixture(offset + 1, "mixed", { plainText: text, html, uriList: offset === 3 ? "https://example.invalid/resource\r\n" : undefined })));

  const security = [
    ["Escaped script text", "<p>Literal text: &lt;script&gt;alert(1)&lt;/script&gt;</p>", "Literal text: <script>alert(1)</script>"],
    ["HTML sanitizer probe", "<p><span data-fixture=\"safe\">Safe text</span></p>", "Safe text"],
  ] as const;
  security.forEach(([title, html, text], offset) => fixtures.push(makeFixture(offset + 1, "security", { plainText: text, html, clipboardHtml: offset === 0 ? "<p>Safe text<script>window.__clipboardLabExecuted=true</script></p>" : html })));

  return fixtures;
}

async function main() {
  const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
  const outputDir = resolve(root, "public/fixtures");
  await mkdir(outputDir, { recursive: true });
  const fixtures = buildFixtures();
  const manifest = { schemaVersion: "0.1", fixtures };
  const expectedCount = { "plain-text": 6, "rich-text": 8, "table-list": 6, image: 4, mixed: 4, security: 2 } as const;
  for (const [category, count] of Object.entries(expectedCount)) {
    if (fixtures.filter((fixture) => fixture.category === category).length !== count) throw new Error(`fixture count mismatch: ${category}`);
  }
  const manifestPath = resolve(outputDir, "manifest.json");
  if (process.argv.includes("--check")) {
    const existing = JSON.parse(await readFile(manifestPath, "utf8")) as typeof manifest;
    if (JSON.stringify(existing) !== JSON.stringify(manifest)) throw new Error("fixture manifest is not reproducible; regenerate it");
    console.log(`Fixture check passed: ${fixtures.length} fixtures.`);
    return;
  }
  for (const fixture of fixtures) await writeFile(resolve(outputDir, `${fixture.id}.json`), JSON.stringify(fixture, null, 2) + "\n", "utf8");
  await writeFile(manifestPath, JSON.stringify(manifest, null, 2) + "\n", "utf8");
  await writeFile(resolve(outputDir, "README.md"), "# Clipboard fixtures\n\nThese fixtures are fictional and dedicated to CC0-1.0.\n", "utf8");
  console.log(`Generated ${fixtures.length} fixtures.`);
}

void main();
