import { cp, mkdir, rm } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
const dist = resolve(root, "dist");

await mkdir(resolve(dist, "test-pages"), { recursive: true });
await cp(resolve(dist, "src/extension/sidebar.html"), resolve(dist, "sidebar.html"));
await cp(resolve(dist, "src/test-pages/index.html"), resolve(dist, "test-pages/index.html"));
await rm(resolve(dist, "src"), { recursive: true, force: true });
console.log("Normalized extension and test-page paths in dist/.");
