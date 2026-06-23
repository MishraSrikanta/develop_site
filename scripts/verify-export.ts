/**
 * Verification harness: builds demo projects, generates their exported Next.js
 * source, and syntax-checks every emitted .ts/.tsx file with esbuild.
 * Run with: npx vite-node scripts/verify-export.ts
 */
import { transform } from "esbuild";
import { buildDemoProject } from "@/data/demo";
import { generateProject } from "@/lib/export/generateProject";
import { newProject } from "@/store/useStore";
import { SECTIONS } from "@/data/sections";
import type { SiteMode, Project } from "@/types";

/** A project that exercises EVERY section type + children + scene + motion. */
function kitchenSink(): Project {
  const proj = newProject("Kitchen Sink", "3d");
  proj.theme.style = "aurora"; // exercise StyleWrap skins
  proj.scene = { type: "object", shape: "torusKnot", shading: "glass", color: "#6366f1", interaction: "pointer", preset: "plasma", count: 4000, opacity: 0.8 };
  let n = 0;
  proj.pages[0].blocks = SECTIONS.filter((s) => !s.childOnly).map((def) => {
    n++;
    const block: any = { id: "b" + n, type: def.type, props: { ...def.defaults, _anim: "fade-up", _hover: "lift", _scroll: n % 2 ? "scrub-zoom" : "", _minH: 0, _transparent: n % 3 === 0, _sticky: n === 1 ? "top" : "none", _secScale: n % 5 === 0 ? 0.9 : 1, _gx: (n % 5) - 2, _gy: 0, _gscale: 1.2 } };
    // children on EVERY section: flow for containers, positioned overlay otherwise
    block.children = ["el-heading", "el-text", "el-image", "el-button", "el-link", "el-card", "el-object3d"].map((ct, i) => {
      const cd = SECTIONS.find((s) => s.type === ct)!;
      const pos = def.slot ? {} : { _x: 30 + i * 8, _y: 40 + i * 5, _scale: 1.1, _w: 40 };
      return { id: `c${n}_${i}`, type: ct, props: { ...cd.defaults, _anim: "zoom-in", _hover: "zoom", ...pos } };
    });
    return block;
  });
  return proj;
}

async function checkProject(label: string, project: Project) {
  const files = generateProject(project);
  let ok = 0;
  let fail = 0;
  for (const [path, content] of Object.entries(files)) {
    if (!/\.(ts|tsx)$/.test(path)) continue;
    try {
      await transform(content, { loader: path.endsWith(".tsx") ? "tsx" : "ts", jsx: "automatic" });
      ok++;
    } catch (e: any) {
      fail++;
      console.error(`\n✗ SYNTAX ERROR in ${path}:`);
      console.error(e.message?.split("\n").slice(0, 6).join("\n"));
    }
  }
  fail += depConsistency(label, files);
  fail += undefinedComponents(label, files);
  console.log(`[${label}] ${Object.keys(files).length} files, ${ok} TS files OK, ${fail} failed`);
  return fail;
}

/** Every custom component used in JSX must be imported/declared in that file. */
function undefinedComponents(label: string, files: Record<string, string>): number {
  const comps = ["MeshObject", "ParticleField", "ParticleMorph", "ShaderBackground", "HorizontalScroll", "StyleWrap", "Motion", "PageScene", "FontLoader", "Cursor", "AnimatedBackground", "SmoothScroll"];
  let bad = 0;
  for (const [path, content] of Object.entries(files)) {
    if (!path.endsWith(".tsx")) continue;
    for (const c of comps) {
      const used = content.includes(`<${c} `) || content.includes(`<${c}>`) || content.includes(`<${c}/`) || content.includes(`<${c}\n`);
      if (!used) continue;
      const declared = content.includes(`import ${c} `) || content.includes(`const ${c} `) || content.includes(`function ${c}`) || content.includes(`${c} from`);
      if (!declared) {
        bad++;
        console.error(`\n✗ UNDEFINED COMPONENT in ${label}: ${path} uses <${c}> but never imports/declares it`);
      }
    }
  }
  return bad;
}

/** Every external package imported by emitted code must be declared in package.json. */
function depConsistency(label: string, files: Record<string, string>): number {
  const pkg = JSON.parse(files["package.json"]);
  const declared = new Set([...Object.keys(pkg.dependencies ?? {}), ...Object.keys(pkg.devDependencies ?? {}), "react", "react-dom", "next"]);
  const watch = ["@react-three/fiber", "@react-three/drei", "three", "framer-motion", "gsap", "lenis", "clsx", "lucide-react"];
  const needed = new Set<string>();
  for (const [path, content] of Object.entries(files)) {
    if (!/\.(ts|tsx)$/.test(path)) continue;
    for (const w of watch) if (content.includes(`"${w}"`)) needed.add(w);
  }
  let missing = 0;
  for (const n of needed) {
    if (!declared.has(n)) {
      missing++;
      console.error(`\n✗ DEP MISSING in ${label}: code imports "${n}" but package.json does not declare it`);
    }
  }
  return missing;
}

async function check(mode: SiteMode) {
  return checkProject(mode, buildDemoProject(`Demo ${mode}`, mode));
}

/** A project using ONLY a shader background (no legacy 3D block) — guards the dep bug. */
function shaderOnly(): Project {
  const proj = newProject("Shader Only", "2d");
  const sb = SECTIONS.find((s) => s.type === "shader-bg")!;
  proj.pages[0].blocks = [{ id: "s1", type: "shader-bg", props: { ...sb.defaults }, children: [] }];
  return proj;
}

const fails =
  (await check("2d")) +
  (await check("3d")) +
  (await checkProject("kitchen-sink", kitchenSink())) +
  (await checkProject("shader-only", shaderOnly()));
if (fails > 0) {
  console.error(`\n❌ ${fails} file(s) failed syntax check`);
  process.exit(1);
}
console.log("\n✅ All exported files pass syntax check");
