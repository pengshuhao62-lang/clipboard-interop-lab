import { mkdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { markdownReport, type RunReport } from "../src/reports/report";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
const input = resolve(root, "lab/runs/run.json");
const outputDir = resolve(root, "reports");
await mkdir(outputDir, { recursive: true });
const report = JSON.parse(await readFile(input, "utf8")) as RunReport;
await writeFile(resolve(outputDir, "example-v0.1.0.json"), JSON.stringify(report, null, 2) + "\n", "utf8");
await writeFile(resolve(outputDir, "example-v0.1.0.md"), markdownReport(report), "utf8");
console.log("Generated sanitized example reports.");
