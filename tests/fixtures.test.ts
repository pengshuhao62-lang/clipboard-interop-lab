import { describe, expect, it } from "vitest";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

describe("fixture corpus", () => {
  it("contains the fixed 30 synthetic fixtures and category counts", async () => {
    const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
    const manifest = JSON.parse(await readFile(resolve(root, "public/fixtures/manifest.json"), "utf8")) as { schemaVersion: string; fixtures: Array<{ category: string }> };
    expect(manifest.schemaVersion).toBe("0.1");
    expect(manifest.fixtures).toHaveLength(30);
    const counts = manifest.fixtures.reduce<Record<string, number>>((all, fixture) => {
      all[fixture.category] = (all[fixture.category] ?? 0) + 1;
      return all;
    }, {});
    expect(counts).toEqual({ "plain-text": 6, "rich-text": 8, "table-list": 6, image: 4, mixed: 4, security: 2 });
  });
});
