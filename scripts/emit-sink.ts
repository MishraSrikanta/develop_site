/** Emit a kitchen-sink project (every block type) to disk for a real next build. */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { generateProject } from "@/lib/export/generateProject";
import { newProject } from "@/store/useStore";
import { SECTIONS } from "@/data/sections";
import type { Project } from "@/types";

function kitchenSink(): Project {
  const proj = newProject("Kitchen Sink", "3d");
  proj.theme.style = "aurora";
  proj.effects = { cursor: "magnetic", background: "shader", scroll: "smooth-lenis" };
  proj.scene = { type: "object", shape: "torusKnot", shading: "glass", color: "#6366f1", interaction: "pointer", preset: "plasma", count: 4000, opacity: 0.8 };
  let n = 0;
  proj.pages[0].blocks = SECTIONS.filter((s) => !s.childOnly).map((def) => {
    n++;
    const extra = def.type === "object3d" || def.type === "hero-3d" ? { shading: "custom" } : {};
    const block: any = { id: "b" + n, type: def.type, props: { ...def.defaults, ...extra, _anim: "fade-up", _hover: "lift", _scroll: n % 2 ? "scrub-x" : "", _transparent: n % 3 === 0, _sticky: n === 1 ? "top" : "none", _secScale: n % 5 === 0 ? 0.9 : 1, _gx: (n % 5) - 2, _gy: 0, _gscale: 1.2 } };
    block.children = ["el-heading", "el-text", "el-image", "el-button", "el-link", "el-card", "el-object3d"].map((ct, i) => {
      const cd = SECTIONS.find((s) => s.type === ct)!;
      const pos = def.slot ? {} : { _x: 30 + i * 8, _y: 40 + i * 5 };
      return { id: `c${n}_${i}`, type: ct, props: { ...cd.defaults, _anim: "zoom-in", _hover: "zoom", ...pos } };
    });
    return block;
  });
  return proj;
}

function shaderOnly(): Project {
  const proj = newProject("Shader Only", "2d");
  const sb = SECTIONS.find((s) => s.type === "shader-bg")!;
  proj.pages[0].blocks = [{ id: "s1", type: "shader-bg", props: { ...sb.defaults }, children: [] }];
  return proj;
}

const outDir = process.argv[2] || "./__sink";
const which = process.argv[3] === "shader" ? shaderOnly() : kitchenSink();
const files = generateProject(which);
for (const [path, content] of Object.entries(files)) {
  const full = join(outDir, path);
  mkdirSync(dirname(full), { recursive: true });
  writeFileSync(full, content);
}
console.log(`Wrote ${Object.keys(files).length} files to ${outDir}`);
