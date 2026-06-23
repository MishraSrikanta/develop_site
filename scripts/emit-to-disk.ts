/** Writes a generated project to disk. Usage: npx vite-node scripts/emit-to-disk.ts <mode> <outDir> */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { buildDemoProject } from "@/data/demo";
import { generateProject } from "@/lib/export/generateProject";
import type { SiteMode } from "@/types";

const mode = (process.argv[2] as SiteMode) || "2d";
const outDir = process.argv[3] || "./__export_test";
const project = buildDemoProject(`Demo ${mode}`, mode);
const files = generateProject(project);
for (const [path, content] of Object.entries(files)) {
  const full = join(outDir, path);
  mkdirSync(dirname(full), { recursive: true });
  writeFileSync(full, content);
}
console.log(`Wrote ${Object.keys(files).length} files to ${outDir}`);
