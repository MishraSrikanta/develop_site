import type { Project, Page, Block } from "@/types";
import { getSection, buildNav, sectionAnchor } from "@/data/sections";
import type { NavItem } from "@/types";
import { ANIM_VARIANTS, HOVER_VARIANTS, readMotion } from "@/data/animations";
import { isPlainStyle } from "@/data/uiStyles";
import {
  packageJson,
  packageLock,
  nextConfig,
  tsconfig,
  nextEnv,
  postcssConfig,
  tailwindConfig,
  eslintrc,
  gitignore,
  vercelJson,
  globalsCss,
  readme,
} from "./staticFiles";

export type FileMap = Record<string, string>;

const pascal = (s: string) =>
  s
    .split(/[-_\s]+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join("");

/** Assign a unique, readable component name to every block on every page. */
function nameBlocks(project: Project) {
  const counts: Record<string, number> = {};
  const map = new Map<string, string>();
  for (const page of project.pages) {
    for (const block of page.blocks) {
      const baseName = pascal(block.type);
      counts[baseName] = (counts[baseName] ?? 0) + 1;
      map.set(block.id, `${baseName}${counts[baseName]}`);
    }
  }
  return map;
}

function hasMotion(m: ReturnType<typeof readMotion>) {
  return !!m.anim || !!m.hover || !!m.scroll;
}

function motionWrap(jsx: string, m: ReturnType<typeof readMotion>): string {
  return `<Motion variant=${JSON.stringify(m.anim)} duration={${m.dur}} delay={${m.delay}} hover=${JSON.stringify(m.hover)} hoverDur={${m.hoverDur}} scroll=${JSON.stringify(m.scroll)}>
        ${jsx}
      </Motion>`;
}

function emitChild(child: Block, project: Project): string {
  const cdef = getSection(child.type);
  if (!cdef) return "";
  const jsx = cdef.emit(child.props, project.theme);
  const m = readMotion(child.props);
  return hasMotion(m) ? motionWrap(jsx, m) : jsx;
}

function sectionComponent(block: Block, compName: string, project: Project, nav?: NavItem[]): string {
  const def = getSection(block.type)!;
  const slotStr = def.slot ? (block.children ?? []).map((c) => emitChild(c, project)).join("\n        ") : undefined;
  const sectionJsx = def.emit(block.props, project.theme, slotStr, nav);

  // free-positioned overlay elements for non-container sections
  const overlayKids = !def.slot ? block.children ?? [] : [];
  const rawJsx = overlayKids.length
    ? `<div className="relative">
        ${sectionJsx}
        <div className="pointer-events-none absolute inset-0 [&>*]:pointer-events-auto">
          ${overlayKids
            .map((c) => {
              const x = typeof c.props._x === "number" ? c.props._x : 50;
              const y = typeof c.props._y === "number" ? c.props._y : 50;
              const sc = typeof c.props._scale === "number" ? c.props._scale : 1;
              const w = typeof c.props._w === "number" ? (c.props._w as number) : 0;
              const widthStyle = w ? `, width: "${w}%"` : "";
              return `<div className="absolute" style={{ left: "${x}%", top: "${y}%", transform: "translate(-50%, -50%) scale(${sc})"${widthStyle} }}>${emitChild(c, project)}</div>`;
            })
            .join("\n          ")}
        </div>
      </div>`
    : sectionJsx;

  const styleId = (block.props._style as string) || project.theme.style;
  const skinned = !isPlainStyle(styleId);
  const jsx = skinned
    ? `<StyleWrap styleId=${JSON.stringify(styleId)} primary=${JSON.stringify(project.theme.primary)} foreground=${JSON.stringify(project.theme.foreground)}>
      ${rawJsx}
      </StyleWrap>`
    : rawJsx;
  const m = readMotion(block.props);
  const blockMotion = hasMotion(m);
  const childMotion = (block.children ?? []).some((c) => hasMotion(readMotion(c.props)));

  const childHas3dObject = (block.children ?? []).some((c) => c.type === "el-object3d");

  // dynamic (ssr:false) three components — deduped under a single `import dynamic`
  const dynamicComps: string[] = [];
  if (block.type === "hero-3d" || block.type === "object3d") dynamicComps.push("MeshObject");
  else if (block.type === "lunar-hero") dynamicComps.push("LunarScene");
  else if (block.type === "particles") dynamicComps.push("ParticleField");
  else if (block.type === "particle-morph") dynamicComps.push("ParticleMorph");
  else if (block.type === "shader-bg" || block.type === "hero-shader") dynamicComps.push("ShaderBackground");
  if (childHas3dObject && !dynamicComps.includes("MeshObject")) dynamicComps.push("MeshObject");

  const staticImports: string[] = [];
  if (block.type === "horizontal-scroll") staticImports.push(`import HorizontalScroll from "@/components/effects/HorizontalScroll";`);
  if (block.type === "bento-mosaic") staticImports.push(`import MosaicGrid from "@/components/effects/MosaicGrid";`);
  if (block.type === "toonhub-hero") staticImports.push(`import Carousel3D from "@/components/effects/Carousel3D";`);
  if (block.type === "orbit-hero") staticImports.push(`import OrbitHero from "@/components/effects/OrbitHero";`);
  if (block.type === "shader-hero") staticImports.push(`import ShaderHero from "@/components/effects/ShaderHero";`);
  if (block.type === "shader-lines-hero") staticImports.push(`import ShaderLinesHero from "@/components/effects/ShaderLinesHero";`);
  if (block.type === "futuristic-hero") staticImports.push(`import FuturisticHero from "@/components/effects/FuturisticHero";`);
  if (block.type === "spline-hero") staticImports.push(`import SplineHero from "@/components/effects/SplineHero";`);
  if (block.type === "hero-odyssey") staticImports.push(`import HeroOdyssey from "@/components/effects/HeroOdyssey";`);
  if (block.type === "progressive-hero") staticImports.push(`import ProgressiveHero from "@/components/effects/ProgressiveHero";`);
  if (block.type === "marquee-hero") staticImports.push(`import MarqueeHero from "@/components/effects/MarqueeHero";`);
  if (block.type === "theme-toggle-hero") staticImports.push(`import ThemeToggleHero from "@/components/effects/ThemeToggleHero";`);
  if (block.type === "ballpit-hero") staticImports.push(`import Ballpit from "@/components/effects/Ballpit";`);
  if (block.type === "aether-hero") staticImports.push(`import AetherFlow from "@/components/effects/AetherFlow";`);
  if (block.type === "flow-hero") staticImports.push(`import FlowLines from "@/components/effects/FlowLines";`);
  if (block.type === "glsl-hills-hero") staticImports.push(`import GLSLHillsHero from "@/components/effects/GLSLHillsHero";`);
  if (block.type === "particle-hero") staticImports.push(`import ParticleCanvas from "@/components/effects/ParticleCanvas";`);
  if (block.type === "zedian-hero") staticImports.push(`import ZedianHero from "@/components/effects/ZedianHero";`);
  if (block.type === "eathan-hero") staticImports.push(`import EathanHero from "@/components/effects/EathanHero";`);
  if (block.type === "fluxo-hero") staticImports.push(`import FluxoHero from "@/components/effects/FluxoHero";`);
  if (block.type === "quantum-hero") staticImports.push(`import QuantumHero from "@/components/effects/QuantumHero";`);
  if (block.type === "agency-hero") staticImports.push(`import AgencyHero from "@/components/effects/AgencyHero";`);
  if (block.type === "cripton-hero") staticImports.push(`import CriptonHero from "@/components/effects/CriptonHero";`);
  if (block.type === "matrix-hero") staticImports.push(`import MatrixHero from "@/components/effects/MatrixHero";`);
  if (block.type === "alto-hero") staticImports.push(`import AltoHero from "@/components/effects/AltoHero";`);
  if (block.type === "pine-hero") staticImports.push(`import PineHero from "@/components/effects/PineHero";`);
  if (block.type === "storm-scene") staticImports.push(`import StormScene from "@/components/effects/StormScene";`);
  if (block.type === "ocean-night") staticImports.push(`import OceanNightHero from "@/components/effects/OceanNightHero";`);
  if (block.type === "snow-scene") staticImports.push(`import SnowScene from "@/components/effects/SnowScene";`);
  if (block.type === "under-ocean") staticImports.push(`import UnderOcean from "@/components/effects/UnderOcean";`);
  if (block.type === "beach-scene") staticImports.push(`import BeachScene from "@/components/effects/BeachScene";`);
  if (block.type === "leaf-drops") staticImports.push(`import LeafDrops from "@/components/effects/LeafDrops";`);
  if (block.type === "leaf-drops-side") staticImports.push(`import LeafDropsSide from "@/components/effects/LeafDropsSide";`);
  if (block.type === "campfire-scene") staticImports.push(`import CampfireScene from "@/components/effects/CampfireScene";`);
  if (block.type === "firewall-scene") staticImports.push(`import FireWallScene from "@/components/effects/FireWallScene";`);
  if (block.type === "lava-scene") staticImports.push(`import LavaScene from "@/components/effects/LavaScene";`);
  if (block.type === "waterfall-scene") staticImports.push(`import WaterfallScene from "@/components/effects/WaterfallScene";`);
  if (block.type === "sharingan-hero") staticImports.push(`import SharinganHero from "@/components/effects/SharinganHero";`);
  if (block.type === "sign-in-flow") staticImports.push(`import SignInFlow from "@/components/effects/SignInFlow";`);
  if (block.type === "saas-app") staticImports.push(`import SaasApp from "@/components/effects/SaasApp";`);
  if (block.type.startsWith("auth-sign")) staticImports.push(`import AuthForm from "@/components/effects/AuthForm";`);
  if (block.type === "saas-data-table") staticImports.push(`import SaasDataTable from "@/components/effects/SaasDataTable";`);
  if (block.type === "saas-dashboard") staticImports.push(`import SaasDashboard from "@/components/effects/SaasDashboard";`);
  if (block.type === "saas-chart") staticImports.push(`import SaasChart from "@/components/effects/SaasChart";`);
  if (block.type === "dashboard-collapsible") staticImports.push(`import DashboardCollapsible from "@/components/effects/DashboardCollapsible";`);
  if (block.type === "dashboard-analytics") staticImports.push(`import DashboardAnalytics from "@/components/effects/DashboardAnalytics";`);
  if (block.type === "dashboard-kanban") staticImports.push(`import DashboardKanban from "@/components/effects/DashboardKanban";`);
  if (block.type === "dashboard-finance") staticImports.push(`import DashboardFinance from "@/components/effects/DashboardFinance";`);
  if (block.type === "measured-hero") staticImports.push(`import MeasuredHero from "@/components/effects/MeasuredHero";`);
  if (block.type === "asme-hero") staticImports.push(`import AsmeHero from "@/components/effects/AsmeHero";`);
  if (block.type === "asme-about") staticImports.push(`import AsmeAbout from "@/components/effects/AsmeAbout";`);
  if (block.type === "asme-featured") staticImports.push(`import AsmeFeatured from "@/components/effects/AsmeFeatured";`);
  if (block.type === "asme-philosophy") staticImports.push(`import AsmePhilosophy from "@/components/effects/AsmePhilosophy";`);
  if (block.type === "asme-services") staticImports.push(`import AsmeServices from "@/components/effects/AsmeServices";`);
  if (block.type === "kinetic-grid-hero") staticImports.push(`import KineticGridHero from "@/components/effects/KineticGridHero";`);
  if (block.type === "orbiting-globe-hero") staticImports.push(`import OrbitingGlobeHero from "@/components/effects/OrbitingGlobeHero";`);
  if (block.type === "boomerang-hero") staticImports.push(`import BoomerangHero from "@/components/effects/BoomerangHero";`);
  if (block.type === "jarvis-hero") staticImports.push(`import JarvisHero from "@/components/effects/JarvisHero";`);
  if (block.type === "jarvis-dashboard") staticImports.push(`import JarvisDashboard from "@/components/effects/JarvisDashboard";`);
  if (block.type === "jarvis-tech") staticImports.push(`import JarvisTech from "@/components/effects/JarvisTech";`);
  if (block.type === "jarvis-footer") staticImports.push(`import JarvisFooter from "@/components/effects/JarvisFooter";`);
  if (block.type === "waterfall-split") staticImports.push(`import WaterfallSplit from "@/components/effects/WaterfallSplit";`);
  if (block.type === "pond-reflect") staticImports.push(`import PondReflect from "@/components/effects/PondReflect";`);
  if (block.type === "hero-parallax") staticImports.push(`import HeroParallax from "@/components/effects/HeroParallax";`);
  if (block.type === "testimonial-slider") staticImports.push(`import TestimonialSlider from "@/components/effects/TestimonialSlider";`);
  if (block.type === "halide-hero") staticImports.push(`import HalideHero from "@/components/effects/HalideHero";`);
  if (block.type === "zoom-parallax") staticImports.push(`import ZoomParallax from "@/components/effects/ZoomParallax";`);
  if (block.type === "expand-cards") staticImports.push(`import ExpandCards from "@/components/effects/ExpandCards";`);
  if (skinned) staticImports.push(`import StyleWrap from "@/components/effects/StyleWrap";`);
  if (blockMotion || childMotion) staticImports.push(`import Motion from "@/components/effects/Motion";`);

  const dynLines = dynamicComps.length
    ? `import dynamic from "next/dynamic";\n` +
      dynamicComps.map((n) => `const ${n} = dynamic(() => import("@/components/three/${n}"), { ssr: false });`).join("\n")
    : "";
  const headerParts = [dynLines, ...staticImports].filter(Boolean);
  const header = headerParts.length ? headerParts.join("\n") + "\n" : "";

  // transparent background: override --bg for this section so the page
  // background (image / particles / 3D object / shader) shows through.
  const transparentJsx =
    block.props._transparent === true
      ? `<div style={{ ["--bg"]: "transparent" } as any}>
      ${jsx}
      </div>`
      : jsx;

  // per-section scale (desktop + mobile, via container query)
  const sd = typeof block.props._secScale === "number" ? block.props._secScale : 1;
  const sm = typeof block.props._secScaleM === "number" ? block.props._secScaleM : 1;
  const scaledJsx =
    sd !== 1 || sm !== 1
      ? `<div className="[zoom:var(--szm)] @[640px]:[zoom:var(--sz)]" style={{ ["--sz"]: ${sd}, ["--szm"]: ${sm} } as any}>
      ${transparentJsx}
      </div>`
      : transparentJsx;

  // sticky / fixed positioning (stays in flow, no collision)
  const sticky = (block.props._sticky as string) || "none";
  const stickyJsx =
    sticky === "top" || sticky === "bottom"
      ? `<div style={{ position: "sticky", ${sticky}: 0, zIndex: 40 }}>
      ${scaledJsx}
      </div>`
      : scaledJsx;

  const innerBody = blockMotion ? motionWrap(stickyJsx, m) : stickyJsx;

  // per-section target for the page-wide global 3D object (scroll-driven)
  const gx = block.props._gx, gy = block.props._gy, gscale = block.props._gscale;
  const hasG = [gx, gy, gscale].some((v) => typeof v === "number");
  const body = hasG
    ? `<div data-gobj data-gx={${typeof gx === "number" ? gx : 0}} data-gy={${typeof gy === "number" ? gy : 0}} data-gs={${typeof gscale === "number" ? gscale : 1}}>
      ${innerBody}
      </div>`
    : innerBody;

  return `"use client";
${header}/**
 * ${def.name} — generated by Create Site.
 * This is a normal React component; edit freely.
 */
export default function ${compName}() {
  return (
    ${body}
  );
}
`;
}

function pageFile(page: Page, names: Map<string, string>, story?: Project["scrollStory"]): string {
  const storyOn = !!story?.enabled;
  const imports = page.blocks
    .map((b) => `import ${names.get(b.id)} from "@/components/sections/${names.get(b.id)}";`)
    .join("\n");
  // wrap each section in an anchor div so the navbar can smooth-scroll to it
  const body = page.blocks.map((b) => `      <div id=${JSON.stringify(sectionAnchor(b.id))}><${names.get(b.id)} /></div>`).join("\n");
  const inner = body || "      {/* Add sections here */}";
  const wrapped = storyOn
    ? `<ScrollStory mode=${JSON.stringify(story!.mode)} progress={${story!.progress !== false}} accent="var(--primary)">\n${inner}\n    </ScrollStory>`
    : inner;
  const storyImport = storyOn ? `import ScrollStory from "@/components/effects/ScrollStory";\n` : "";
  return `${storyImport}${imports}

export default function Page() {
  return (
    <main>
    ${wrapped}
    </main>
  );
}
`;
}

function layoutFile(project: Project): string {
  const fx = project.effects;
  const scene = project.scene && project.scene.type !== "none";
  const toggle = project.themeToggle;
  const toggleOn = !!toggle?.enabled;
  const defaultMode = toggle?.defaultMode ?? "dark";
  const bg = fx.background !== "none" ? `        <AnimatedBackground variant="${fx.background}"${fx.bgImage ? ` image=${JSON.stringify(fx.bgImage)}` : ""} />\n` : "";
  const cursor = fx.cursor !== "none" ? `        <Cursor variant="${fx.cursor}" />\n` : "";
  const pageScene = scene ? `        <PageScene />\n` : "";
  const themeToggle = toggleOn ? `        <ThemeToggle position=${JSON.stringify(toggle!.position)} defaultMode=${JSON.stringify(defaultMode)} />\n` : "";
  // horizontal/snap story modes own the scroll container — Lenis would fight them
  const storyOwnsScroll = !!project.scrollStory?.enabled && project.scrollStory.mode !== "vertical";
  const smooth = fx.scroll === "smooth-lenis" && !storyOwnsScroll;

  const imports = [
    `import type { Metadata } from "next";`,
    scene ? `import dynamic from "next/dynamic";` : "",
    `import "./globals.css";`,
    `import FontLoader from "@/components/effects/FontLoader";`,
    fx.background !== "none" ? `import AnimatedBackground from "@/components/effects/AnimatedBackground";` : "",
    fx.cursor !== "none" ? `import Cursor from "@/components/effects/Cursor";` : "",
    toggleOn ? `import ThemeToggle from "@/components/effects/ThemeToggle";` : "",
    smooth ? `import SmoothScroll from "@/components/effects/SmoothScroll";` : "",
  ]
    .filter(Boolean)
    .join("\n");

  const dynamicDecl = scene ? `\nconst PageScene = dynamic(() => import("@/components/effects/PageScene"), { ssr: false });\n` : "";
  const childrenInner = smooth ? `<SmoothScroll>{children}</SmoothScroll>` : `{children}`;
  // @container makes every section respond to the page width on real devices
  const childrenWrap = `<div className="relative z-10 @container">${childrenInner}</div>`;

  // No-flash: apply the persisted (or default) theme class before first paint.
  const noFlash = toggleOn
    ? `
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "(function(){try{var m=localStorage.getItem('theme')||'${defaultMode}';var d=document.documentElement;d.classList.remove('light','dark');d.classList.add(m);}catch(e){}})();",
          }}
        />
      </head>`
    : "";
  const htmlTag = toggleOn ? `<html lang="en" className="${defaultMode}" suppressHydrationWarning>` : `<html lang="en">`;

  return `${imports}
${dynamicDecl}
export const metadata: Metadata = {
  title: "${project.name}",
  description: "Built with Create Site — a visual website builder that exports clean Next.js.",
  openGraph: { title: "${project.name}", type: "website" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    ${htmlTag}${noFlash}
      <body>
        <FontLoader />
${pageScene}${bg}${cursor}${themeToggle}        ${childrenWrap}
      </body>
    </html>
  );
}
`;
}

/* ---------- effect components (client) ---------- */

const cursorComponent = `"use client";
import { useEffect, useRef } from "react";

/**
 * Custom cursor. Variants: dot | glow | ring | trail | spotlight | magnetic.
 * "magnetic" pulls nearby buttons and links toward the pointer.
 */
export default function Cursor({ variant = "glow" }: { variant?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    let x = window.innerWidth / 2;
    let y = window.innerHeight / 2;
    let tx = x;
    let ty = y;
    const onMove = (e: MouseEvent) => { tx = e.clientX; ty = e.clientY; };
    const loop = () => {
      const ease = variant === "trail" ? 0.1 : 0.3;
      x += (tx - x) * ease;
      y += (ty - y) * ease;
      el.style.transform = \`translate(\${x}px, \${y}px) translate(-50%, -50%)\`;
      raf = requestAnimationFrame(loop);
    };
    loop();
    window.addEventListener("mousemove", onMove);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("mousemove", onMove); };
  }, [variant]);

  // magnetic: pull nearby buttons/links toward the pointer
  useEffect(() => {
    if (variant !== "magnetic") return;
    const radius = 120;
    const onMove = (e: MouseEvent) => {
      document.querySelectorAll<HTMLElement>("button, a").forEach((t) => {
        const r = t.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        const dist = Math.hypot(dx, dy);
        if (dist < radius) {
          const f = 1 - dist / radius;
          t.style.transition = "transform 0.12s ease-out";
          t.style.transform = \`translate(\${dx * 0.4 * f}px, \${dy * 0.4 * f}px)\`;
        } else if (t.style.transform) {
          t.style.transform = "";
        }
      });
    };
    window.addEventListener("mousemove", onMove);
    return () => {
      window.removeEventListener("mousemove", onMove);
      document.querySelectorAll<HTMLElement>("button, a").forEach((t) => (t.style.transform = ""));
    };
  }, [variant]);

  const size = variant === "spotlight" ? 380 : variant === "glow" ? 30 : variant === "ring" ? 34 : 14;
  const style: React.CSSProperties =
    variant === "spotlight"
      ? { width: size, height: size, background: "radial-gradient(circle, rgba(99,102,241,0.20), transparent 70%)" }
      : variant === "ring"
      ? { width: size, height: size, border: "2px solid rgba(99,102,241,0.8)" }
      : { width: size, height: size, background: "rgba(99,102,241,0.7)", filter: variant === "glow" ? "blur(2px)" : undefined };

  return <div ref={ref} aria-hidden className="pointer-events-none fixed left-0 top-0 z-[9999] rounded-full mix-blend-screen" style={style} />;
}
`;

const backgroundComponent = `"use client";
import { useEffect, useRef } from "react";

const CANVAS_VARIANTS = ["particles", "stars", "rain", "snow", "fireflies"];

/** Animated site background. Variants: aurora | blobs | particles | stars | rain | snow | fireflies | mesh | noise | grid | image | shader. */
export default function AnimatedBackground({ variant = "aurora", image = "" }: { variant?: string; image?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!CANVAS_VARIANTS.includes(variant)) return;
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext("2d")!;
    const primary = "#6d5efc";
    let raf = 0;
    const resize = () => { c.width = window.innerWidth; c.height = window.innerHeight; };
    resize();
    const N = variant === "stars" ? 160 : variant === "rain" ? 130 : variant === "snow" ? 90 : variant === "fireflies" ? 36 : 60;
    const mk = () => ({ x: Math.random() * c.width, y: Math.random() * c.height, vx: (Math.random() - 0.5) * 0.4, vy: (Math.random() - 0.5) * 0.4, v: 0.5 + Math.random() * 2, r: Math.random() * 2 + 0.6, a: Math.random() * Math.PI * 2, len: 8 + Math.random() * 16 });
    const pts = Array.from({ length: N }, mk);
    const loop = () => {
      ctx.clearRect(0, 0, c.width, c.height);
      for (const p of pts) {
        if (variant === "rain") {
          p.y += p.v * 7; if (p.y > c.height) { p.y = -20; p.x = Math.random() * c.width; }
          ctx.strokeStyle = "rgba(150,170,255,0.35)"; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x, p.y + p.len); ctx.stroke();
        } else if (variant === "snow") {
          p.y += p.v * 0.8; p.x += Math.sin((p.y + p.a) * 0.02) * 0.6; if (p.y > c.height) { p.y = -10; p.x = Math.random() * c.width; }
          ctx.fillStyle = "rgba(255,255,255,0.85)"; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
        } else if (variant === "stars") {
          p.a += 0.02; ctx.fillStyle = "rgba(255,255,255," + (0.3 + 0.5 * Math.abs(Math.sin(p.a))).toFixed(3) + ")";
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 0.8, 0, Math.PI * 2); ctx.fill();
        } else if (variant === "fireflies") {
          p.a += 0.03; p.x += Math.cos(p.a) * 0.5; p.y += Math.sin(p.a * 0.7) * 0.5;
          p.x = (p.x + c.width) % c.width; p.y = (p.y + c.height) % c.height;
          ctx.shadowBlur = 12; ctx.shadowColor = primary; ctx.globalAlpha = 0.35 + 0.5 * Math.abs(Math.sin(p.a));
          ctx.fillStyle = primary; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
          ctx.globalAlpha = 1; ctx.shadowBlur = 0;
        } else {
          p.x = (p.x + p.vx + c.width) % c.width; p.y = (p.y + p.vy + c.height) % c.height;
          ctx.globalAlpha = 0.5; ctx.fillStyle = primary; ctx.beginPath(); ctx.arc(p.x, p.y, 1.5, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
        }
      }
      raf = requestAnimationFrame(loop);
    };
    loop();
    window.addEventListener("resize", resize);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); };
  }, [variant]);

  if (CANVAS_VARIANTS.includes(variant)) {
    return <canvas ref={canvasRef} aria-hidden className="pointer-events-none fixed inset-0 -z-10 opacity-60" />;
  }
  if (variant === "blobs") {
    return (
      <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute h-96 w-96 rounded-full bg-brand/30 blur-3xl animate-aurora" style={{ top: "8%", left: "12%" }} />
        <div className="absolute h-96 w-96 rounded-full bg-cyan-400/20 blur-3xl animate-aurora" style={{ bottom: "4%", right: "8%", animationDelay: "-3s" }} />
        <div className="absolute h-80 w-80 rounded-full blur-3xl animate-aurora" style={{ background: "rgba(167,139,250,0.25)", top: "42%", left: "55%", animationDelay: "-6s" }} />
      </div>
    );
  }
  if (variant === "aurora") {
    return (
      <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-24 left-10 h-96 w-96 rounded-full bg-brand/30 blur-3xl animate-aurora" />
        <div className="absolute bottom-0 right-10 h-96 w-96 rounded-full bg-cyan-400/20 blur-3xl animate-aurora" style={{ animationDelay: "-4s" }} />
      </div>
    );
  }
  if (variant === "mesh") {
    return (
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 -z-10 opacity-50"
        style={{
          background:
            "radial-gradient(at 20% 20%, rgba(109,94,252,0.33), transparent 40%), radial-gradient(at 80% 0%, rgba(39,232,200,0.33), transparent 40%), radial-gradient(at 50% 90%, rgba(236,72,153,0.33), transparent 40%)",
        }}
      />
    );
  }
  if (variant === "image") {
    return <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 bg-cover bg-center opacity-50" style={{ backgroundImage: image ? \`url(\${image})\` : undefined }} />;
  }
  if (variant === "grid") {
    return <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 opacity-[0.15]" style={{ backgroundImage: "linear-gradient(rgba(99,102,241,0.2) 1px, transparent 1px), linear-gradient(90deg, rgba(99,102,241,0.2) 1px, transparent 1px)", backgroundSize: "40px 40px" }} />;
  }
  if (variant === "shader") {
    return <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 opacity-60 animate-aurora" style={{ background: "conic-gradient(from 0deg at 50% 50%, #6366f1, #a78bfa, #22d3ee, #6366f1)", filter: "blur(60px)" }} />;
  }
  // noise
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 -z-10 opacity-[0.06]"
      style={{
        backgroundImage:
          "url(\\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\\")",
      }}
    />
  );
}
`;

const smoothScrollComponent = `"use client";
import { useEffect } from "react";
import Lenis from "lenis";

/** Lenis smooth scrolling wrapper. */
export default function SmoothScroll({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const lenis = new Lenis({ duration: 1.1, smoothWheel: true });
    let raf = 0;
    const loop = (time: number) => {
      lenis.raf(time);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      lenis.destroy();
    };
  }, []);
  return <>{children}</>;
}
`;

const scrollStoryComponent = `"use client";
import { useRef, Children } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "framer-motion";

function Progress({ value, accent }: { value: MotionValue<number>; accent: string }) {
  return <motion.div className="fixed left-0 top-0 z-[200] h-1 w-full origin-left" style={{ scaleX: value, background: accent }} />;
}

/** Scroll-storytelling engine: vertical | horizontal (pinned) | snap, + progress bar. */
export default function ScrollStory({
  mode = "vertical", progress = true, accent = "var(--primary)", children,
}: { mode?: string; progress?: boolean; accent?: string; children: React.ReactNode }) {
  const kids = Children.toArray(children);
  const n = Math.max(kids.length, 1);
  const ref = useRef<HTMLDivElement>(null);
  const container = useScroll({ container: ref });
  const win = useScroll();
  const x = useTransform(container.scrollYProgress, [0, 1], ["0vw", \`-\${(n - 1) * 100}vw\`]);

  if (mode === "horizontal") {
    return (
      <div ref={ref} className="h-screen overflow-y-auto overflow-x-hidden">
        {progress && <Progress value={container.scrollYProgress} accent={accent} />}
        <div style={{ height: \`\${n * 100}vh\` }} className="relative">
          <div className="sticky top-0 flex h-screen overflow-hidden">
            <motion.div className="flex h-full" style={{ x }}>
              {kids.map((c, i) => (
                <div key={i} className="h-screen w-screen shrink-0 overflow-hidden">{c}</div>
              ))}
            </motion.div>
          </div>
        </div>
      </div>
    );
  }

  if (mode === "snap") {
    return (
      <div ref={ref} className="h-screen snap-y snap-mandatory overflow-y-auto">
        {progress && <Progress value={container.scrollYProgress} accent={accent} />}
        {kids.map((c, i) => (
          <div key={i} className="snap-start">{c}</div>
        ))}
      </div>
    );
  }

  return (
    <>
      {progress && <Progress value={win.scrollYProgress} accent={accent} />}
      {children}
    </>
  );
}
`;

const themeToggleComponent = `"use client";
import { useEffect, useState } from "react";

const CORNER: Record<string, string> = {
  tl: "top-4 left-4",
  tr: "top-4 right-4",
  bl: "bottom-4 left-4",
  br: "bottom-4 right-4",
};

/** Site-wide dark/light toggle. Persists the choice and flips the whole palette. */
export default function ThemeToggle({ position = "tr", defaultMode = "dark" }: { position?: string; defaultMode?: string }) {
  const [dark, setDark] = useState(defaultMode !== "light");

  useEffect(() => {
    const stored = (typeof localStorage !== "undefined" && localStorage.getItem("theme")) || defaultMode;
    const isDark = stored === "dark";
    setDark(isDark);
    const d = document.documentElement;
    d.classList.remove("light", "dark");
    d.classList.add(isDark ? "dark" : "light");
  }, [defaultMode]);

  const toggle = () => {
    const next = !dark;
    setDark(next);
    const mode = next ? "dark" : "light";
    const d = document.documentElement;
    d.classList.remove("light", "dark");
    d.classList.add(mode);
    try { localStorage.setItem("theme", mode); } catch (e) {}
  };

  return (
    <button
      onClick={toggle}
      aria-label="Toggle dark mode"
      className={\`fixed \${CORNER[position] || CORNER.tr} z-[100] flex h-10 w-10 items-center justify-center rounded-full border shadow-lg backdrop-blur transition-colors\`}
      style={{ borderColor: "var(--border)", background: "color-mix(in srgb, var(--bg) 70%, transparent)", color: "var(--fg)" }}
    >
      {dark ? (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M6.3 17.7l-1.4 1.4M19.1 4.9l-1.4 1.4" /></svg>
      ) : (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" /></svg>
      )}
    </button>
  );
}
`;

const sceneComponent = `"use client";
import { Canvas } from "@react-three/fiber";
import { Float, Environment, OrbitControls } from "@react-three/drei";
import { Suspense } from "react";

function Knot() {
  return (
    <Float speed={2} rotationIntensity={1.2} floatIntensity={1.5}>
      <mesh castShadow>
        <torusKnotGeometry args={[1, 0.32, 220, 32]} />
        <meshStandardMaterial color="#6d5efc" roughness={0.15} metalness={0.9} />
      </mesh>
    </Float>
  );
}

/** React Three Fiber scene. Add your own models, shaders and camera paths here. */
export default function Scene() {
  return (
    <Canvas shadows camera={{ position: [0, 0, 6], fov: 45 }} className="!absolute inset-0">
      <color attach="background" args={["#04040a"]} />
      <ambientLight intensity={0.4} />
      <directionalLight position={[5, 5, 5]} intensity={2} castShadow />
      <Suspense fallback={null}>
        <Knot />
        <Environment preset="city" />
      </Suspense>
      <OrbitControls enablePan={false} enableZoom={false} autoRotate autoRotateSpeed={0.6} />
    </Canvas>
  );
}
`;

const cnUtil = `import { clsx, type ClassValue } from "clsx";

/** Tailwind-friendly className combiner. */
export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}
`;

/** Exported Motion wrapper — entrance-on-scroll + hover, driven by the same
 *  variant data the builder used. */
function motionComponent(): string {
  const variants: Record<string, { initial: any; animate: any }> = {};
  for (const [id, v] of Object.entries(ANIM_VARIANTS)) variants[id] = { initial: v.initial, animate: v.animate };
  const hovers: Record<string, any> = {};
  for (const [id, v] of Object.entries(HOVER_VARIANTS)) hovers[id] = v.props;
  return `"use client";
import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";

const VARIANTS: Record<string, { initial: any; animate: any }> = ${JSON.stringify(variants, null, 2)};
const HOVERS: Record<string, any> = ${JSON.stringify(hovers, null, 2)};

/** Entrance + hover + scroll (2-way scrub) wrapper. */
export default function Motion({
  variant = "",
  duration = 0.6,
  delay = 0,
  hover = "",
  hoverDur = 0.25,
  scroll = "",
  children,
}: {
  variant?: string;
  duration?: number;
  delay?: number;
  hover?: string;
  hoverDur?: number;
  scroll?: string;
  children: React.ReactNode;
}) {
  const v = variant ? VARIANTS[variant] : null;
  const h = hover ? HOVERS[hover] : undefined;
  const isScrub = scroll === "parallax" || scroll.startsWith("scrub");
  if (isScrub) return <Scrub scroll={scroll} hover={h} hoverDur={hoverDur}>{children}</Scrub>;
  return (
    <motion.div
      initial={v ? v.initial : false}
      whileInView={v ? v.animate : undefined}
      whileHover={h}
      viewport={{ once: scroll !== "replay", margin: "-12% 0px" }}
      transition={{ duration, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

function Scrub({ scroll, hover, hoverDur, children }: any) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const opacity = useTransform(scrollYProgress, [0, 0.28, 0.72, 1], [0, 1, 1, 0]);
  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [0.78, 1, 0.78]);
  const rotate = useTransform(scrollYProgress, [0, 1], [-10, 10]);
  const y = useTransform(scrollYProgress, [0, 1], [90, -90]);
  const x = useTransform(scrollYProgress, [0, 0.5, 1], [-140, 0, 140]);
  const style = scroll === "scrub-fade" ? { opacity } : scroll === "scrub-zoom" ? { scale } : scroll === "scrub-rotate" ? { rotate } : scroll === "scrub-x" ? { x } : { y };
  return (
    <motion.div ref={ref} style={style} whileHover={hover} transition={{ duration: hoverDur, ease: "easeOut" }}>
      {children}
    </motion.div>
  );
}
`;
}

const particleFieldComponent = `"use client";
import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

function Points({ count, color, size, spread, speed }: any) {
  const ref = useRef<THREE.Points>(null);
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * spread;
      arr[i * 3 + 1] = (Math.random() - 0.5) * spread;
      arr[i * 3 + 2] = (Math.random() - 0.5) * spread;
    }
    return arr;
  }, [count, spread]);
  useFrame((_, delta) => {
    if (ref.current) {
      ref.current.rotation.y += delta * 0.1 * speed;
      ref.current.rotation.x += delta * 0.04 * speed;
    }
  });
  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} count={count} />
      </bufferGeometry>
      <pointsMaterial color={color} size={size} sizeAttenuation transparent opacity={0.9} depthWrite={false} />
    </points>
  );
}

/** WebGL particle field. Tune via props. */
export default function ParticleField({ count = 2500, color = "#a78bfa", size = 0.05, spread = 12, speed = 1 }) {
  return (
    <Canvas camera={{ position: [0, 0, 9], fov: 60 }} dpr={[1, 1.6]} className="!absolute inset-0">
      <Points count={count} color={color} size={size} spread={spread} speed={speed} />
    </Canvas>
  );
}
`;

const lunarSceneComponent = `"use client";
import { useRef, useMemo, useState, Suspense } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, useTexture, Environment } from "@react-three/drei";
import * as THREE from "three";

const RADIUS = 2.0;
const COUNT = 20000;
const [ringPositions, ringColors] = (() => {
  const pos = new Float32Array(COUNT * 3);
  const col = new Float32Array(COUNT * 3);
  for (let i = 0; i < COUNT; i++) {
    const angle = Math.random() * Math.PI * 2;
    const rDist = Math.pow(Math.random(), 1.5);
    const radius = 2.2 + rDist * 2.2;
    const thickness = 0.4 - rDist * 0.2;
    const y = (Math.random() + Math.random() + Math.random() - 1.5) * thickness;
    pos[i * 3] = Math.cos(angle) * radius; pos[i * 3 + 1] = y; pos[i * 3 + 2] = Math.sin(angle) * radius;
    const intensity = 1.0 - rDist;
    const t = Math.random();
    let r = 0.25, g = 0.3, b = 0.35;
    if (t >= 0.8 && t < 0.92) { r = 0.0; g = 0.6; b = 0.8; } else if (t >= 0.92) { r = 0.6; g = 0.2; b = 0.8; }
    const sparkle = Math.random() > 0.95 ? 2.5 : 1.0;
    col[i * 3] = r * intensity * sparkle; col[i * 3 + 1] = g * intensity * sparkle; col[i * 3 + 2] = b * intensity * sparkle;
  }
  return [pos, col];
})();

function Moon({ texture }: { texture: string }) {
  const ref = useRef<THREE.Mesh>(null);
  const map = useTexture(texture);
  useFrame((_, d) => { if (ref.current) ref.current.rotation.y += d * 0.05; });
  return (<mesh ref={ref} castShadow receiveShadow><sphereGeometry args={[RADIUS, 64, 64]} /><meshStandardMaterial map={map} bumpMap={map} bumpScale={0.02} roughness={0.8} metalness={0.1} /></mesh>);
}
function Ring() {
  const ref = useRef<THREE.Points>(null);
  useFrame((_, d) => { if (ref.current) ref.current.rotation.y -= d * 0.02; });
  return (<points ref={ref} rotation={[-Math.PI / 2, 0, 0]}><bufferGeometry><bufferAttribute attach="attributes-position" args={[ringPositions, 3]} /><bufferAttribute attach="attributes-color" args={[ringColors, 3]} /></bufferGeometry><pointsMaterial size={0.01} vertexColors transparent opacity={0.85} sizeAttenuation blending={THREE.AdditiveBlending} depthWrite={false} /></points>);
}
function Asteroids({ texture }: { texture: string }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const map = useTexture(texture);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const count = 60;
  const [asts] = useState(() => Array.from({ length: count }, () => ({
    angle: Math.random() * Math.PI * 2, baseRadius: 2.8 + Math.random() * 2, amp: 0.5 + Math.random() * 1.5,
    radSpeed: 0.15 + Math.random() * 0.25, phase: Math.random() * Math.PI * 2, z: (Math.random() - 0.5) * 0.8,
    speed: (0.04 + Math.random() * 0.08) * (Math.random() > 0.5 ? 1 : -1), rx: Math.random() * 3, ry: Math.random() * 3, rz: Math.random() * 3,
    rsx: (Math.random() - 0.5) * 0.05, rsy: (Math.random() - 0.5) * 0.05, rsz: (Math.random() - 0.5) * 0.05, scale: 0.02 + Math.pow(Math.random(), 4) * 0.18,
  })));
  useFrame((_, d) => {
    if (!ref.current) return;
    asts.forEach((a, i) => {
      a.angle += a.speed * d; a.phase += a.radSpeed * d;
      let radius = a.baseRadius + Math.sin(a.phase) * a.amp;
      if (radius < 2.15) radius = 2.15 + (2.15 - radius) * 0.85;
      a.rx += a.rsx; a.ry += a.rsy; a.rz += a.rsz;
      dummy.position.set(Math.cos(a.angle) * radius, Math.sin(a.angle) * radius, a.z);
      dummy.rotation.set(a.rx, a.ry, a.rz); dummy.scale.setScalar(a.scale); dummy.updateMatrix();
      ref.current!.setMatrixAt(i, dummy.matrix);
    });
    ref.current.instanceMatrix.needsUpdate = true;
  });
  return (<instancedMesh ref={ref} args={[undefined as any, undefined as any, count]} castShadow receiveShadow rotation={[-Math.PI / 2, 0, 0]}><dodecahedronGeometry args={[1, 0]} /><meshStandardMaterial map={map} bumpMap={map} bumpScale={0.08} roughness={0.7} metalness={0.1} /></instancedMesh>);
}
export default function LunarScene({ texture }: { texture: string }) {
  return (
    <Canvas shadows camera={{ position: [0, 4, 10], fov: 45 }} dpr={[1, 2]}>
      <ambientLight intensity={0.05} />
      <directionalLight position={[8, 5, 5]} intensity={1.5} color="#ffffff" castShadow shadow-mapSize={[2048, 2048]} />
      <directionalLight position={[-5, -3, -5]} intensity={0.15} color="#4a90e2" />
      <OrbitControls enableZoom={false} enablePan={false} />
      <group rotation={[Math.PI / 8, 0, 0]}>
        <Suspense fallback={null}>
          <Moon texture={texture} />
          <Ring />
          <Asteroids texture={texture} />
          <Environment preset="city" />
        </Suspense>
      </group>
    </Canvas>
  );
}
`;

const meshObjectComponent = `"use client";
import { Component, Suspense, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, Environment, useGLTF } from "@react-three/drei";
import * as THREE from "three";

const GEOMETRY: Record<string, JSX.Element> = {
  box: <boxGeometry args={[1.4, 1.4, 1.4]} />,
  sphere: <sphereGeometry args={[1, 48, 48]} />,
  torus: <torusGeometry args={[1, 0.38, 32, 96]} />,
  torusKnot: <torusKnotGeometry args={[0.9, 0.32, 180, 32]} />,
  cone: <coneGeometry args={[1, 1.8, 48]} />,
  icosahedron: <icosahedronGeometry args={[1.2, 0]} />,
};

const DEFAULT_VERT = \`varying vec2 vUv;
void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }\`;
function parseShader(code: string) {
  if (!code || !code.trim()) return { vertex: DEFAULT_VERT, fragment: "" };
  const v = code.match(/vertexShader\\s*[=:]\\s*\`([\\s\\S]*?)\`/);
  const f = code.match(/fragmentShader\\s*[=:]\\s*\`([\\s\\S]*?)\`/);
  const fragment = f ? f[1] : code.includes("gl_FragColor") ? code : "";
  return { vertex: v ? v[1] : DEFAULT_VERT, fragment };
}
function parseUniforms(code: string): Record<string, number | number[]> {
  const out: Record<string, number | number[]> = {};
  if (!code) return out;
  const idx = code.indexOf("uniforms");
  if (idx < 0) return out;
  const braceStart = code.indexOf("{", idx);
  if (braceStart < 0) return out;
  let depth = 0, end = -1;
  for (let i = braceStart; i < code.length; i++) {
    const ch = code[i];
    if (ch === "{") depth++;
    else if (ch === "}") { depth--; if (depth === 0) { end = i; break; } }
  }
  const block = code.slice(braceStart + 1, end < 0 ? code.length : end);
  const re = /(\\w+)\\s*:\\s*\\{\\s*value\\s*:\\s*([^}]+?)\\}/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(block))) {
    const name = m[1];
    const raw = m[2].trim().replace(/,\\s*$/, "");
    const arr = raw.match(/^\\[([^\\]]*)\\]$/);
    if (arr) { const nums = arr[1].split(",").map((s) => parseFloat(s.trim())).filter((n) => !Number.isNaN(n)); if (nums.length) out[name] = nums; }
    else { const num = parseFloat(raw); if (!Number.isNaN(num)) out[name] = num; }
  }
  return out;
}
function toUniformValue(v: number | number[]): any {
  if (Array.isArray(v)) { if (v.length === 2) return new THREE.Vector2(v[0], v[1]); if (v.length >= 3) return new THREE.Color(v[0], v[1], v[2]); return v[0]; }
  return v;
}

function ShadeMaterial({ shading, color, metalness, roughness, emissive, opacity, wireframe, flatShading }: any) {
  const hasEmissive = emissive && emissive !== "#000000";
  const common: any = { color, transparent: opacity < 1, opacity, wireframe: !!wireframe, flatShading: !!flatShading };
  if (hasEmissive) { common.emissive = emissive; common.emissiveIntensity = 0.6; }
  switch (shading) {
    case "metal": return <meshStandardMaterial {...common} metalness={1} roughness={0.12} />;
    case "glass": return <meshPhysicalMaterial color={color} transmission={1} thickness={1.5} roughness={0.08} ior={1.5} transparent />;
    case "wireframe": return <meshStandardMaterial {...common} wireframe />;
    case "normal": return <meshNormalMaterial wireframe={!!wireframe} flatShading={!!flatShading} />;
    case "toon": return <meshToonMaterial color={color} />;
    default: return <meshStandardMaterial {...common} metalness={metalness} roughness={roughness} />;
  }
}

function CustomShaderMaterial({ code, colorA, colorB, angle, speed }: any) {
  const ref = useRef<THREE.ShaderMaterial>(null);
  const { vertex, fragment } = useMemo(() => parseShader(code), [code]);
  const parsed = useMemo(() => parseUniforms(code), [code]);
  const uniforms = useMemo(() => {
    const u: Record<string, { value: any }> = {
      uTime: { value: 0 }, uResolution: { value: new THREE.Vector2(1, 1) }, uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      uColorA: { value: new THREE.Color(colorA || "#7d5bff") }, uColorB: { value: new THREE.Color(colorB || "#22d3ee") },
      uAngle: { value: angle ?? 0.6 }, uSpeed: { value: speed ?? 0.3 },
    };
    for (const [k, v] of Object.entries(parsed)) u[k] = { value: toUniformValue(v) };
    return u;
  }, [code]);
  useFrame((state, d) => {
    const m = ref.current; if (!m) return;
    const U = m.uniforms as Record<string, any>;
    if (U.uTime) U.uTime.value += d; // drives time-based shaders every frame
    if (U.uResolution?.value?.set) U.uResolution.value.set(state.size.width, state.size.height);
    if (U.uMouse?.value?.set) U.uMouse.value.set((state.pointer.x + 1) / 2, (state.pointer.y + 1) / 2);
    if (!("uColorA" in parsed) && U.uColorA) U.uColorA.value.set(colorA || "#7d5bff");
    if (!("uColorB" in parsed) && U.uColorB) U.uColorB.value.set(colorB || "#22d3ee");
    if (!("uAngle" in parsed) && U.uAngle) U.uAngle.value = angle ?? 0.6;
    if (!("uSpeed" in parsed) && U.uSpeed) U.uSpeed.value = speed ?? 0.3;
  });
  if (!fragment) return <meshStandardMaterial color={colorA || "#7d5bff"} />;
  return <shaderMaterial key={code} ref={ref} vertexShader={vertex} fragmentShader={fragment} uniforms={uniforms} />;
}

class SceneBoundary extends Component<{ children: React.ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? null : this.props.children; }
}
function GltfModel({ url }: { url: string }) {
  const { scene } = useGLTF(url);
  const cloned = useMemo(() => scene.clone(), [scene]);
  return <primitive object={cloned} />;
}

function Mesh(props: any) {
  const { shape, scale, posX, posY, posZ, rotX, rotY, rotZ, rotateSpeed, autoRotate, interaction, float: doFloat, modelUrl } = props;
  const ref = useRef<THREE.Group>(null);
  const { pointer } = useThree();
  useFrame((state, delta) => {
    const g = ref.current; if (!g) return;
    if (interaction === "pointer") {
      g.rotation.y += (pointer.x * 0.8 + rotY - g.rotation.y) * 0.06;
      g.rotation.x += (-pointer.y * 0.8 + rotX - g.rotation.x) * 0.06;
    } else if (autoRotate) {
      g.rotation.y += delta * rotateSpeed; g.rotation.x += delta * rotateSpeed * 0.4;
    }
    g.position.y = posY + (doFloat ? Math.sin(state.clock.elapsedTime * 1.4) * 0.25 : 0);
  });
  const isModel = shape === "model" && modelUrl;
  return (
    <group ref={ref} position={[posX, posY, posZ]} rotation={[rotX, rotY, rotZ]} scale={scale}>
      {isModel ? (
        <SceneBoundary><Suspense fallback={null}><GltfModel url={modelUrl} /></Suspense></SceneBoundary>
      ) : (
        <mesh>
          {GEOMETRY[shape] ?? GEOMETRY.torusKnot}
          {props.shading === "custom"
            ? <CustomShaderMaterial code={props.shaderCode} colorA={props.colorA} colorB={props.colorB} angle={props.angle} speed={props.speed} />
            : <ShadeMaterial shading={props.shading} color={props.color} metalness={props.metalness} roughness={props.roughness} emissive={props.emissive} opacity={props.opacity} wireframe={props.wireframe} flatShading={props.flatShading} />}
        </mesh>
      )}
    </group>
  );
}

/** Interactive 3D mesh / imported model — transform, materials & custom shaders. */
export default function MeshObject(props: any) {
  const shading = props.shading ?? "metal";
  const interaction = props.interaction ?? "pointer";
  const env = props.env ?? "city";
  return (
    <Canvas shadows camera={{ position: [0, 0, 6], fov: 45 }} dpr={[1, 1.6]} className="!absolute inset-0">
      <ambientLight intensity={0.5} />
      <directionalLight position={[5, 5, 5]} intensity={2.2} />
      <pointLight position={[-5, -3, 2]} intensity={1} color={props.color ?? "#6366f1"} />
      <Mesh
        shape={props.shape ?? "torusKnot"} modelUrl={props.modelUrl}
        color={props.color ?? "#6366f1"} metalness={props.metalness ?? 0.85} roughness={props.roughness ?? 0.2}
        emissive={props.emissive} opacity={props.opacity ?? 1} wireframe={props.wireframe} flatShading={props.flatShading}
        shaderCode={props.shaderCode} colorA={props.colorA} colorB={props.colorB} angle={props.angle} speed={props.speed}
        scale={props.scale ?? 1} posX={props.posX ?? 0} posY={props.posY ?? 0} posZ={props.posZ ?? 0}
        rotX={props.rotX ?? 0} rotY={props.rotY ?? 0} rotZ={props.rotZ ?? 0}
        rotateSpeed={props.rotateSpeed ?? 0.6} autoRotate={props.autoRotate !== false} float={props.float}
        shading={shading} interaction={interaction}
      />
      {(shading === "glass" || shading === "metal") && <Environment preset={env} />}
      {interaction === "orbit" && <OrbitControls enablePan={false} enableZoom={false} />}
    </Canvas>
  );
}
`;

const globalObjectComponent = `"use client";
import { useEffect, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment } from "@react-three/drei";
import * as THREE from "three";

const GEOMETRY: Record<string, JSX.Element> = {
  box: <boxGeometry args={[1.4, 1.4, 1.4]} />,
  sphere: <sphereGeometry args={[1, 48, 48]} />,
  torus: <torusGeometry args={[1, 0.38, 32, 96]} />,
  torusKnot: <torusKnotGeometry args={[0.9, 0.32, 180, 32]} />,
  cone: <coneGeometry args={[1, 1.8, 48]} />,
  icosahedron: <icosahedronGeometry args={[1.2, 0]} />,
};
function Material({ shading, color }: any) {
  switch (shading) {
    case "metal": return <meshStandardMaterial color={color} metalness={1} roughness={0.12} />;
    case "glass": return <meshPhysicalMaterial color={color} transmission={1} thickness={1.5} roughness={0.08} ior={1.5} transparent />;
    case "wireframe": return <meshStandardMaterial color={color} wireframe />;
    case "normal": return <meshNormalMaterial />;
    case "toon": return <meshToonMaterial color={color} />;
    default: return <meshStandardMaterial color={color} metalness={0.85} roughness={0.2} />;
  }
}
function GObjMesh({ shape, shading, color }: any) {
  const ref = useRef<THREE.Mesh>(null);
  const target = useRef({ x: 0, y: 0, s: 1 });
  const ratios = useRef<Map<Element, number>>(new Map());
  useEffect(() => {
    const pick = () => {
      let best: Element | null = null, br = -1;
      ratios.current.forEach((r, el) => { if (r > br) { br = r; best = el; } });
      if (best) { const d = (best as HTMLElement).dataset; target.current = { x: parseFloat(d.gx || "0"), y: parseFloat(d.gy || "0"), s: parseFloat(d.gs || "1") }; }
    };
    const io = new IntersectionObserver((entries) => { entries.forEach((e) => ratios.current.set(e.target, e.intersectionRatio)); pick(); }, { threshold: [0, 0.1, 0.25, 0.5, 0.75, 1] });
    document.querySelectorAll("[data-gobj]").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  useFrame((_, d) => {
    const m = ref.current; if (!m) return;
    const t = target.current;
    m.position.x += (t.x - m.position.x) * 0.06;
    m.position.y += (t.y - m.position.y) * 0.06;
    m.scale.x += (t.s - m.scale.x) * 0.06; m.scale.y += (t.s - m.scale.y) * 0.06; m.scale.z += (t.s - m.scale.z) * 0.06;
    m.rotation.y += d * 0.25;
  });
  return <mesh ref={ref}>{GEOMETRY[shape] ?? GEOMETRY.torusKnot}<Material shading={shading} color={color} /></mesh>;
}

/** A single 3D object over the whole page; its position follows the in-view
 *  section (set per-section data-gx/gy/gs targets). */
export default function GlobalObject({ shape = "torusKnot", shading = "metal", color = "#6366f1" }: any) {
  return (
    <Canvas camera={{ position: [0, 0, 6], fov: 45 }} dpr={[1, 1.6]} className="!absolute inset-0">
      <ambientLight intensity={0.5} />
      <directionalLight position={[5, 5, 5]} intensity={2.2} />
      <pointLight position={[-5, -3, 2]} intensity={1} color={color} />
      <GObjMesh shape={shape} shading={shading} color={color} />
      {(shading === "glass" || shading === "metal") && <Environment preset="city" />}
    </Canvas>
  );
}
`;

const shaderBackgroundComponent = `"use client";
import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

const VERT = ${JSON.stringify("varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }")};
const FRAG: Record<string, string> = ${JSON.stringify({
  aurora: "precision highp float; varying vec2 vUv; uniform float uTime; uniform vec3 uColor; void main(){ vec2 uv=vUv; float t=uTime*0.25; float w=sin(uv.x*6.0+t)*0.12+sin(uv.x*13.0-t*1.4)*0.06+sin(uv.x*3.0+t*0.6)*0.08; float band=smoothstep(0.0,0.38,0.38-abs(uv.y-0.5-w)); vec3 col=mix(vec3(0.02,0.02,0.06),uColor,band)+uColor*pow(band,3.0)*0.7; gl_FragColor=vec4(col,1.0); }",
  plasma: "precision highp float; varying vec2 vUv; uniform float uTime; uniform vec3 uColor; void main(){ vec2 uv=vUv*3.0; float t=uTime*0.6; float v=sin(uv.x+t)+sin(uv.y+t*1.3)+sin((uv.x+uv.y)*0.7+t*0.7)+sin(length(uv-1.5)*2.0-t); v/=4.0; vec3 col=mix(vec3(0.03,0.02,0.08),uColor,0.5+0.5*v); gl_FragColor=vec4(col,1.0); }",
  waves: "precision highp float; varying vec2 vUv; uniform float uTime; uniform vec3 uColor; void main(){ vec2 uv=vUv; float t=uTime*0.5; float acc=0.0; for(float i=1.0;i<5.0;i++){ acc+=sin(uv.x*i*5.0+t*i*0.5)/i; } float band=smoothstep(0.02,0.0,abs(uv.y-0.5-acc*0.12)); vec3 col=mix(vec3(0.02,0.03,0.07),uColor,band*0.9); gl_FragColor=vec4(col,1.0); }",
  mesh: "precision highp float; varying vec2 vUv; uniform float uTime; uniform vec3 uColor; void main(){ vec2 uv=vUv; float t=uTime*0.3; float a=0.5+0.5*sin(t),b=0.5+0.5*cos(t*1.2); float g1=smoothstep(0.6,0.0,distance(uv,vec2(a,0.2))); float g2=smoothstep(0.7,0.0,distance(uv,vec2(0.8,b))); float g3=smoothstep(0.6,0.0,distance(uv,vec2(0.2,0.8-a*0.3))); vec3 col=vec3(0.02,0.02,0.05)+uColor*g1+uColor*0.6*g2+uColor*0.4*g3; gl_FragColor=vec4(col,1.0); }",
})};

function parseFrag(code: string) {
  const f = code.match(/fragmentShader\\s*[=:]\\s*\`([\\s\\S]*?)\`/);
  return f ? f[1] : code.includes("gl_FragColor") ? code : "";
}
function parseUniforms(code: string): Record<string, number | number[]> {
  const out: Record<string, number | number[]> = {};
  const idx = code.indexOf("uniforms");
  if (idx < 0) return out;
  const bs = code.indexOf("{", idx);
  if (bs < 0) return out;
  let depth = 0, end = -1;
  for (let i = bs; i < code.length; i++) { const ch = code[i]; if (ch === "{") depth++; else if (ch === "}") { depth--; if (depth === 0) { end = i; break; } } }
  const block = code.slice(bs + 1, end < 0 ? code.length : end);
  const re = /(\\w+)\\s*:\\s*\\{\\s*value\\s*:\\s*([^}]+?)\\}/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(block))) { const raw = m[2].trim().replace(/,\\s*$/, ""); const arr = raw.match(/^\\[([^\\]]*)\\]$/); if (arr) { const nums = arr[1].split(",").map((s) => parseFloat(s.trim())).filter((n) => !Number.isNaN(n)); if (nums.length) out[m[1]] = nums; } else { const num = parseFloat(raw); if (!Number.isNaN(num)) out[m[1]] = num; } }
  return out;
}
function toUniformValue(v: number | number[]): any {
  if (Array.isArray(v)) { if (v.length === 2) return new THREE.Vector2(v[0], v[1]); if (v.length >= 3) return new THREE.Color(v[0], v[1], v[2]); return v[0]; }
  return v;
}

function ShaderPlane({ preset, color, code }: any) {
  const mat = useRef<THREE.ShaderMaterial>(null);
  const custom = !!(code && code.trim());
  const fragment = custom ? parseFrag(code) || FRAG.aurora : FRAG[preset] ?? FRAG.aurora;
  const parsed = useMemo(() => (custom ? parseUniforms(code) : {}), [code]);
  const uniforms = useMemo(() => {
    const u: Record<string, { value: any }> = {
      uTime: { value: 0 }, uResolution: { value: new THREE.Vector2(1, 1) }, uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      uColor: { value: new THREE.Color(color) }, uColorA: { value: new THREE.Color(color) }, uColorB: { value: new THREE.Color("#22d3ee") },
      uAngle: { value: 0.6 }, uSpeed: { value: 0.4 },
    };
    for (const [k, v] of Object.entries(parsed)) u[k] = { value: toUniformValue(v) };
    return u;
  }, [preset, code]);
  useFrame((state, d) => {
    const m = mat.current; if (!m) return;
    const U = m.uniforms as Record<string, any>;
    if (U.uTime) U.uTime.value += d;
    if (U.uResolution?.value?.set) U.uResolution.value.set(state.size.width, state.size.height);
    if (U.uMouse?.value?.set) U.uMouse.value.set((state.pointer.x + 1) / 2, (state.pointer.y + 1) / 2);
    if (!custom) (U.uColor.value as THREE.Color).set(color);
  });
  return (
    <mesh>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial key={fragment} ref={mat} vertexShader={VERT} fragmentShader={fragment} uniforms={uniforms} />
    </mesh>
  );
}

/** Animated GLSL background. Presets: aurora | plasma | waves | mesh, or paste custom code. */
export default function ShaderBackground({ preset = "aurora", color = "#6366f1", code = "" }: any) {
  return (
    <Canvas className="!absolute inset-0" dpr={[1, 1.5]}>
      <ShaderPlane preset={preset} color={color} code={code} />
    </Canvas>
  );
}
`;

const particleMorphComponent = `"use client";
import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

function sampleShape(shape: string, count: number): Float32Array {
  const a = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    let x = 0, y = 0, z = 0;
    if (shape === "sphere") { const u = Math.random(), v = Math.random(); const th = 2*Math.PI*u, ph = Math.acos(2*v-1), r = 2.2; x = r*Math.sin(ph)*Math.cos(th); y = r*Math.sin(ph)*Math.sin(th); z = r*Math.cos(ph); }
    else if (shape === "cube") { x = (Math.random()-0.5)*4; y = (Math.random()-0.5)*4; z = (Math.random()-0.5)*4; }
    else if (shape === "torus") { const u = Math.random()*2*Math.PI, v = Math.random()*2*Math.PI, R = 2.2, r = 0.8; x = (R+r*Math.cos(v))*Math.cos(u); y = (R+r*Math.cos(v))*Math.sin(u); z = r*Math.sin(v); }
    else if (shape === "ring") { const u = Math.random()*2*Math.PI, R = 2.4+(Math.random()-0.5)*0.3; x = R*Math.cos(u); y = R*Math.sin(u); z = (Math.random()-0.5)*0.3; }
    else { const tt = Math.random()*Math.PI*6, R = tt*0.12; x = R*Math.cos(tt); y = (tt-9)*0.25; z = R*Math.sin(tt); }
    a[i*3] = x; a[i*3+1] = y; a[i*3+2] = z;
  }
  return a;
}

function sampleText(text: string, count: number): Float32Array {
  const a = new Float32Array(count * 3);
  const cw = 440, ch = 160;
  const c = document.createElement("canvas"); c.width = cw; c.height = ch;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#fff"; ctx.font = "bold 130px Inter, Arial, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(text || "CREATE", cw/2, ch/2);
  const data = ctx.getImageData(0, 0, cw, ch).data;
  const pts: [number, number][] = [];
  for (let y = 0; y < ch; y += 2) for (let x = 0; x < cw; x += 2) if (data[(y*cw+x)*4+3] > 128) pts.push([x, y]);
  for (let i = 0; i < count; i++) { const pt = pts.length ? pts[(Math.random()*pts.length)|0] : [cw/2, ch/2]; a[i*3] = (pt[0]/cw-0.5)*7.5; a[i*3+1] = -(pt[1]/ch-0.5)*2.7; a[i*3+2] = (Math.random()-0.5)*0.4; }
  return a;
}

function MorphPoints({ shapeA, text, color, count, progress }: any) {
  const ref = useRef<THREE.Points>(null);
  const posA = useMemo(() => sampleShape(shapeA, count), [shapeA, count]);
  const posB = useMemo(() => sampleText(text, count), [text, count]);
  const cur = useMemo(() => posA.slice(), [posA]);
  useFrame((state) => {
    const m = ref.current; if (!m) return;
    const pr = Math.min(1, Math.max(0, progress.current));
    const e = pr*pr*(3-2*pr);
    const arr = (m.geometry.attributes.position as THREE.BufferAttribute).array as Float32Array;
    for (let i = 0; i < arr.length; i++) arr[i] = posA[i] + (posB[i]-posA[i])*e;
    (m.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;
    m.rotation.y = Math.sin(state.clock.elapsedTime*0.12)*0.25*(1-e);
  });
  return (
    <points ref={ref}>
      <bufferGeometry><bufferAttribute attach="attributes-position" args={[cur, 3]} count={count} /></bufferGeometry>
      <pointsMaterial color={color} size={0.035} sizeAttenuation transparent opacity={0.95} depthWrite={false} />
    </points>
  );
}

/** Particles morph between a shape and your text, driven by scroll (2-way). */
export default function ParticleMorph({ shapeA = "sphere", text = "CREATE", color = "#a78bfa", count = 6000, height = 160, bg = "#05060d" }: any) {
  const sectionRef = useRef<HTMLElement>(null);
  const progress = useRef(0);
  useEffect(() => {
    const onScroll = () => {
      const el = sectionRef.current; if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = rect.height - window.innerHeight;
      progress.current = total > 0 ? Math.min(1, Math.max(0, -rect.top / total)) : 0;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <section ref={sectionRef} style={{ height: height + "vh", background: bg }} className="relative">
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        <Canvas camera={{ position: [0, 0, 7], fov: 50 }} dpr={[1, 1.5]} className="!absolute inset-0">
          <MorphPoints shapeA={shapeA} text={text} color={color} count={count} progress={progress} />
        </Canvas>
      </div>
    </section>
  );
}
`;

const horizontalScrollComponent = `"use client";
import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";

/** Pinned section: a row of images pans horizontally (with zoom/fade) as you scroll. */
export default function HorizontalScroll({ title = "", effect = "pan-zoom", slides = [] as { src: string }[] }) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref });
  const x = useTransform(scrollYProgress, [0, 1], ["1%", "-" + Math.max(0, slides.length * 26 - 20) + "%"]);
  const scale = useTransform(scrollYProgress, [0, 0.5, 1], effect === "pan" ? [1, 1, 1] : [0.92, 1, 0.92]);
  const opacity = useTransform(scrollYProgress, [0, 0.1, 0.9, 1], effect === "fade-zoom" ? [0.3, 1, 1, 0.3] : [1, 1, 1, 1]);
  return (
    <section ref={ref} style={{ height: slides.length * 38 + 120 + "vh" }} className="relative" data-effect={effect}>
      <div className="sticky top-0 flex h-screen flex-col justify-center overflow-hidden">
        {title && <h2 className="px-8 sm:px-16 pb-6 text-3xl font-semibold text-[var(--fg)]">{title}</h2>}
        <motion.div style={{ x, scale, opacity }} className="flex gap-6 px-8 sm:px-16">
          {slides.map((s, i) => (
            <img key={i} src={s.src} alt="" className="h-[60vh] w-[44vw] shrink-0 rounded-3xl object-cover" />
          ))}
        </motion.div>
      </div>
    </section>
  );
}
`;

const mosaicGridComponent = `"use client";
import { useEffect, useRef } from "react";

/** "Masked cards" mosaic: [data-mask] children share ONE image as a seamless mosaic. */
export default function MosaicGrid({ image, focalX = 0.8, className, style, children }: { image: string; focalX?: number; className?: string; style?: React.CSSProperties; children?: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let iw = 0, ih = 0, raf = 0;
    const update = () => {
      const r = el.getBoundingClientRect();
      const sh = r.height, sw = r.width;
      const renderW = ih ? iw * (sh / ih) : sw;
      const overflow = renderW > sw ? renderW - sw : 0;
      const fx = overflow * focalX;
      el.querySelectorAll<HTMLElement>("[data-mask]").forEach((c) => {
        const cr = c.getBoundingClientRect();
        c.style.backgroundImage = \`url("\${image}")\`;
        c.style.backgroundSize = \`auto \${sh}px\`;
        c.style.backgroundPosition = \`-\${cr.left - r.left + fx}px -\${cr.top - r.top}px\`;
        c.style.backgroundRepeat = "no-repeat";
      });
    };
    const img = new Image();
    img.onload = () => { iw = img.naturalWidth; ih = img.naturalHeight; update(); };
    img.src = image;
    const ro = new ResizeObserver(() => { cancelAnimationFrame(raf); raf = requestAnimationFrame(update); });
    ro.observe(el);
    update();
    return () => { ro.disconnect(); cancelAnimationFrame(raf); };
  }, [image, focalX]);
  return <div ref={ref} className={className} style={style}>{children}</div>;
}
`;

const carousel3DComponent = `"use client";
import { useEffect, useRef, useState } from "react";

interface CarouselItem { src: string; bg: string }
const EASE = "cubic-bezier(0.4,0,0.2,1)";
const GRAIN = "url(\\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.08'/%3E%3C/svg%3E\\")";

function roleStyle(role: string, mobile: boolean): React.CSSProperties {
  const base: React.CSSProperties = { position: "absolute", aspectRatio: "0.6 / 1", transition: \`transform 650ms \${EASE}, filter 650ms \${EASE}, opacity 650ms \${EASE}, left 650ms \${EASE}\`, willChange: "transform, filter, opacity" };
  if (role === "center") return { ...base, left: "50%", bottom: mobile ? "22%" : 0, height: mobile ? "60%" : "92%", transform: \`translateX(-50%) scale(\${mobile ? 1.25 : 1.68})\`, filter: "none", opacity: 1, zIndex: 20 };
  if (role === "back") return { ...base, left: "50%", bottom: mobile ? "32%" : "12%", height: mobile ? "13%" : "22%", transform: "translateX(-50%) scale(1)", filter: "blur(4px)", opacity: 1, zIndex: 5 };
  const isLeft = role === "left";
  return { ...base, left: mobile ? (isLeft ? "20%" : "80%") : isLeft ? "30%" : "70%", bottom: mobile ? "32%" : "12%", height: mobile ? "16%" : "28%", transform: "translateX(-50%) scale(1)", filter: "blur(2px)", opacity: 0.85, zIndex: 10 };
}
function Arrow({ dir }: { dir: "left" | "right" }) {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.25} strokeLinecap="round" strokeLinejoin="round">
      {dir === "left" ? <><path d="M19 12H5" /><path d="M12 19l-7-7 7-7" /></> : <><path d="M5 12h14" /><path d="M12 5l7 7-7 7" /></>}
    </svg>
  );
}
export default function Carousel3D({ items, brand, ghost, headline, paragraph, discover }: { items: CarouselItem[]; brand: string; ghost: string; headline: string; paragraph: string; discover: string }) {
  const [active, setActive] = useState(0);
  const lock = useRef(false);
  const [mobile, setMobile] = useState(false);
  useEffect(() => { const f = () => setMobile(window.innerWidth < 640); f(); window.addEventListener("resize", f); return () => window.removeEventListener("resize", f); }, []);
  const n = items.length || 1;
  const nav = (dir: "next" | "prev") => { if (lock.current) return; lock.current = true; setActive((p) => (dir === "next" ? (p + 1) % n : (p + n - 1) % n)); setTimeout(() => { lock.current = false; }, 650); };
  const center = active, left = (active + n - 1) % n, right = (active + 1) % n, back = (active + 2) % n;
  const roleOf = (i: number) => (i === center ? "center" : i === left ? "left" : i === right ? "right" : i === back ? "back" : "back");
  const bg = items[active]?.bg || "#F4845F";
  return (
    <div className="relative w-full overflow-hidden" style={{ backgroundColor: bg, transition: \`background-color 650ms \${EASE}\`, fontFamily: "Inter, sans-serif" }}>
      <div className="relative w-full" style={{ height: "100vh", overflow: "hidden" }}>
        <div className="pointer-events-none absolute inset-0" style={{ zIndex: 50, opacity: 0.4, backgroundImage: GRAIN, backgroundSize: "200px 200px", backgroundRepeat: "repeat" }} />
        <div className="pointer-events-none absolute inset-x-0 flex select-none items-center justify-center" style={{ zIndex: 2, top: "18%", fontFamily: "Anton, sans-serif", fontSize: "clamp(90px,28vw,380px)", fontWeight: 900, color: "#fff", lineHeight: 1, textTransform: "uppercase", letterSpacing: "-0.02em", whiteSpace: "nowrap" }}>{ghost}</div>
        <div className="absolute left-4 top-6 sm:left-8" style={{ zIndex: 60, color: "#fff", opacity: 0.9, letterSpacing: "0.18em" }}><span className="text-xs font-semibold uppercase">{brand}</span></div>
        <div className="absolute inset-0" style={{ zIndex: 3 }}>
          {items.map((it, i) => (
            <div key={i} style={roleStyle(roleOf(i), mobile)}>
              <img src={it.src} alt="" draggable={false} style={{ width: "100%", height: "100%", objectFit: "contain", objectPosition: "bottom center" }} />
            </div>
          ))}
        </div>
        <div className="absolute bottom-6 left-4 sm:bottom-20 sm:left-24" style={{ zIndex: 60, maxWidth: 320 }}>
          <p className="mb-2 text-base font-bold uppercase tracking-widest sm:mb-3 sm:text-[22px]" style={{ color: "#fff", opacity: 0.95, letterSpacing: "0.02em" }}>{headline}</p>
          <p className="mb-4 hidden text-xs sm:mb-5 sm:block sm:text-sm" style={{ color: "#fff", opacity: 0.85, lineHeight: 1.6 }}>{paragraph}</p>
          <div className="flex gap-3">
            {(["prev", "next"] as const).map((d) => (
              <button key={d} onClick={() => nav(d)} className="flex h-12 w-12 items-center justify-center rounded-full sm:h-16 sm:w-16" style={{ background: "transparent", border: "2px solid #fff", color: "#fff", transition: "transform 150ms, background-color 150ms" }}
                onMouseEnter={(e) => { e.currentTarget.style.transform = "scale(1.08)"; e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.12)"; }}
                onMouseLeave={(e) => { e.currentTarget.style.transform = "scale(1)"; e.currentTarget.style.backgroundColor = "transparent"; }}>
                <Arrow dir={d === "prev" ? "left" : "right"} />
              </button>
            ))}
          </div>
        </div>
        <a href="#" className="absolute bottom-6 right-4 flex items-center sm:bottom-20 sm:right-10" style={{ zIndex: 60, fontFamily: "Anton, sans-serif", fontSize: "clamp(20px,4vw,56px)", fontWeight: 400, color: "#fff", opacity: 0.95, letterSpacing: "-0.02em", lineHeight: 1, textTransform: "uppercase", textDecoration: "none" }}>
          {discover}<span className="ml-2"><Arrow dir="right" /></span>
        </a>
      </div>
    </div>
  );
}
`;

const orbitHeroComponent = `"use client";
import { useEffect, useState } from "react";

interface OrbitSlot { ring: number; angle: number; r: number; size: number; sq: boolean; glow: string }
const ORBIT_SLOTS: OrbitSlot[] = [
  { ring: 0, angle: 270, r: 177, size: 58, sq: true, glow: "#A068FF" },
  { ring: 1, angle: 60, r: 251, size: 58, sq: false, glow: "#F5C542" },
  { ring: 1, angle: 180, r: 251, size: 78, sq: false, glow: "#E882B4" },
  { ring: 1, angle: 300, r: 251, size: 58, sq: true, glow: "#6EB5FF" },
  { ring: 2, angle: 130, r: 325, size: 88, sq: false, glow: "#E882B4" },
  { ring: 3, angle: 30, r: 399, size: 58, sq: false, glow: "#A068FF" },
  { ring: 3, angle: 95, r: 399, size: 88, sq: true, glow: "#F59E42" },
  { ring: 3, angle: 220, r: 399, size: 88, sq: true, glow: "#E882B4" },
  { ring: 3, angle: 320, r: 399, size: 58, sq: false, glow: "#A068FF" },
];
const RINGS = [353, 501, 649, 797];
const RING_ANIM = ["mt-spin-l 30s", "mt-spin-r 40s", "mt-spin-r 50s", "mt-spin-l 60s"];
const ORBIT_CSS = "@property --mt-a{syntax:'<angle>';initial-value:0deg;inherits:false}@keyframes mt-spin-l{to{transform:translate(-50%,-50%) rotate(-360deg)}}@keyframes mt-spin-r{to{transform:translate(-50%,-50%) rotate(360deg)}}@keyframes mt-rot{to{--mt-a:360deg}}.mt-orbit{position:absolute;top:50%;left:50%;border-radius:50%;transform:translate(-50%,-50%)}.mt-orbit::before{content:'';position:absolute;inset:0;border-radius:50%;padding:1px;background:linear-gradient(180deg,rgba(217,161,255,0) 0%,rgba(217,161,255,1) 43%,rgba(217,161,255,0) 100%);-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude}.mt-brd{position:relative;border-radius:50px;overflow:hidden}.mt-brd::before{content:'';position:absolute;inset:-3px;border-radius:inherit;padding:3px;background:conic-gradient(from var(--mt-a),#A068FF,#070319,#A068FF,#070319,#A068FF);-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude;animation:mt-rot 3s linear infinite}@media (prefers-reduced-motion:reduce){.mt-orbit,.mt-brd::before{animation:none!important}}";

function useCountUp(target: number, dur = 2000, delay = 1200) {
  const [n, setN] = useState(0);
  useEffect(() => {
    let raf = 0; let t0 = 0;
    const to = setTimeout(() => {
      const tick = (t: number) => { if (!t0) t0 = t; const k = Math.min(1, (t - t0) / dur); setN(Math.round(target * (1 - Math.pow(1 - k, 3)))); if (k < 1) raf = requestAnimationFrame(tick); };
      raf = requestAnimationFrame(tick);
    }, delay);
    return () => { clearTimeout(to); cancelAnimationFrame(raf); };
  }, [target, dur, delay]);
  return n;
}

export default function OrbitHero({ bgImage, heading, splitAt, cta, stat, statSuffix, statLabel, accent, avatars }: { bgImage: string; heading: string; splitAt: number; cta: string; stat: number; statSuffix: string; statLabel: string; accent: string; avatars: string[] }) {
  const [typed, setTyped] = useState(0);
  const done = typed >= heading.length;
  useEffect(() => {
    let i = 0; let timer: ReturnType<typeof setTimeout>;
    const start = setTimeout(function step() { i++; setTyped(i); if (i < heading.length) timer = setTimeout(step, 35); }, 400);
    return () => { clearTimeout(start); clearTimeout(timer); };
  }, [heading]);
  const n = useCountUp(stat);
  const shown = heading.slice(0, typed);
  const darkPart = shown.slice(0, splitAt);
  const lightPart = shown.slice(splitAt);
  return (
    <section className="relative w-full overflow-hidden" style={{ minHeight: "100vh", background: \`url("\${bgImage}") center center / cover no-repeat\`, fontFamily: "Inter, sans-serif" }}>
      <style>{ORBIT_CSS}</style>
      <div className="mx-auto flex min-h-screen max-w-[1920px] flex-col items-center gap-8 px-8 pt-28 sm:px-16 lg:flex-row lg:justify-between">
        <div className="max-w-[600px] shrink-0 pt-4">
          <h1 style={{ fontFamily: "Urbanist, sans-serif", fontSize: "clamp(28px,5vw,64px)", fontWeight: 600, lineHeight: 1, letterSpacing: "-1.5px" }}>
            <span style={{ color: "#000" }}>{darkPart}</span><span style={{ color: "#fff" }}>{lightPart}</span>
            {!done && <span style={{ color: accent }}> |</span>}
          </h1>
          <div className="mt-8 mt-brd inline-block" style={{ opacity: done ? 1 : 0, transition: "opacity .4s ease" }}>
            <button className="relative z-10 inline-flex items-center gap-2 rounded-[50px] px-7 py-3.5 text-base font-medium text-white" style={{ background: "#060218" }}>
              {cta}
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
            </button>
          </div>
        </div>
        <div className="relative shrink-0 scale-[0.4] sm:scale-50 md:scale-75 lg:scale-90 xl:scale-100" style={{ width: 720, height: 720 }}>
          {RINGS.map((d, ri) => (
            <div key={ri} className="mt-orbit" style={{ width: d, height: d, animation: \`\${RING_ANIM[ri]} linear infinite\` }}>
              {ORBIT_SLOTS.filter((s) => s.ring === ri).map((s, k) => {
                const idx = ORBIT_SLOTS.indexOf(s);
                const src = avatars[idx] || avatars[idx % Math.max(1, avatars.length)] || "";
                return (
                  <img key={k} src={src} alt="" draggable={false} style={{ position: "absolute", top: "50%", left: "50%", width: s.size, height: s.size, objectFit: "cover", borderRadius: s.sq ? 20 : "50%", boxShadow: \`0 0 24px \${s.glow}aa\`, transform: \`translate(-50%,-50%) rotate(\${s.angle}deg) translate(\${d / 2}px) rotate(\${-s.angle}deg)\` }} />
                );
              })}
            </div>
          ))}
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-center">
            <div style={{ fontFamily: "Urbanist, sans-serif", fontSize: 64, fontWeight: 500, color: "#fff", lineHeight: 1 }}>{n}{statSuffix}</div>
            <div style={{ fontFamily: "Urbanist, sans-serif", fontSize: 16, fontWeight: 600, color: "#fff", opacity: 0.85 }}>{statLabel}</div>
          </div>
        </div>
      </div>
    </section>
  );
}
`;

const shaderHeroComponent = `"use client";
import { useEffect, useRef } from "react";
import * as THREE from "three";

const VERT = "attribute vec3 position; void main(){ gl_Position = vec4(position, 1.0); }";
const FRAG = \`precision highp float;
uniform vec2 resolution; uniform float time; uniform float xScale; uniform float yScale; uniform float distortion;
void main(){
  vec2 p = (gl_FragCoord.xy * 2.0 - resolution) / min(resolution.x, resolution.y);
  float d = length(p) * distortion;
  float rx = p.x * (1.0 + d); float gx = p.x; float bx = p.x * (1.0 - d);
  float r = 0.05 / abs(p.y + sin((rx + time) * xScale) * yScale);
  float g = 0.05 / abs(p.y + sin((gx + time) * xScale) * yScale);
  float b = 0.05 / abs(p.y + sin((bx + time) * xScale) * yScale);
  gl_FragColor = vec4(r, g, b, 1.0);
}\`;

function ShaderCanvas({ xScale = 1, yScale = 0.5, distortion = 0.05 }: { xScale?: number; yScale?: number; distortion?: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const renderer = new THREE.WebGLRenderer({ canvas });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(new THREE.Color(0x000000));
    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, -1);
    const uniforms: any = { resolution: { value: [1, 1] }, time: { value: 0 }, xScale: { value: xScale }, yScale: { value: yScale }, distortion: { value: distortion } };
    const pos = new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0]), 3);
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", pos);
    const material = new THREE.RawShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);
    const resize = () => { const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1; renderer.setSize(w, h, false); uniforms.resolution.value = [w, h]; };
    resize();
    let raf = 0;
    const animate = () => { uniforms.time.value += 0.01; renderer.render(scene, camera); raf = requestAnimationFrame(animate); };
    animate();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); geometry.dispose(); material.dispose(); renderer.dispose(); };
  }, [xScale, yScale, distortion]);
  return <canvas ref={canvasRef} className="absolute inset-0 block h-full w-full" />;
}

function GlassCTA({ children }: { children: React.ReactNode }) {
  return (
    <button className="relative inline-flex h-14 items-center justify-center rounded-full px-10 text-base font-semibold text-white transition-transform duration-300 hover:scale-105">
      <span className="pointer-events-none absolute inset-0 rounded-full" style={{ boxShadow: "inset 0 0 6px 6px rgba(255,255,255,0.12), inset 0 0 2px 2px rgba(255,255,255,0.06), 0 0 12px rgba(0,0,0,0.15)" }} />
      <span className="absolute inset-0 -z-10 overflow-hidden rounded-full" style={{ backdropFilter: 'url("#shader-glass")' }} />
      <span className="relative z-10">{children}</span>
      <svg className="hidden"><defs><filter id="shader-glass" x="0%" y="0%" width="100%" height="100%" colorInterpolationFilters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="0.05 0.05" numOctaves="1" seed="1" result="t" /><feGaussianBlur in="t" stdDeviation="2" result="b" /><feDisplacementMap in="SourceGraphic" in2="b" scale="70" xChannelSelector="R" yChannelSelector="B" result="d" /><feGaussianBlur in="d" stdDeviation="4" /></filter></defs></svg>
    </button>
  );
}

export default function ShaderHero({ heading, subtitle, badge, cta, xScale, yScale, distortion }: { heading: string; subtitle: string; badge: string; cta: string; xScale?: number; yScale?: number; distortion?: number }) {
  return (
    <section className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden bg-black px-4">
      <ShaderCanvas xScale={xScale} yScale={yScale} distortion={distortion} />
      <div className="relative mx-auto w-full max-w-3xl border border-[#27272a]/70 p-2">
        <main className="relative overflow-hidden border border-[#27272a]/70 py-10">
          <h1 className="mb-3 text-center text-5xl font-extrabold tracking-tighter text-white sm:text-7xl" style={{ whiteSpace: "pre-line" }}>{heading}</h1>
          <p className="px-6 text-center text-xs text-white/60 sm:text-lg">{subtitle}</p>
          <div className="my-8 flex items-center justify-center gap-1.5">
            <span className="relative flex h-3 w-3 items-center justify-center">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-500 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-green-500" />
            </span>
            <p className="text-xs text-green-500">{badge}</p>
          </div>
          <div className="flex justify-center"><GlassCTA>{cta}</GlassCTA></div>
        </main>
      </div>
    </section>
  );
}
`;

const heroParallaxComponent = `"use client";
import { useEffect, useRef } from "react";

interface ParallaxProduct { title: string; link: string; thumbnail: string }
function Row({ items, rowRef }: { items: ParallaxProduct[]; rowRef: React.RefObject<HTMLDivElement> }) {
  return (
    <div ref={rowRef} className="mb-8 flex gap-6 sm:mb-20 sm:gap-20" style={{ willChange: "transform" }}>
      {items.map((pr, i) => (
        <a key={i} href={pr.link || "#"} className="group/p relative h-60 w-[22rem] shrink-0 sm:h-96 sm:w-[30rem]">
          <img src={pr.thumbnail} alt={pr.title} className="absolute inset-0 h-full w-full rounded-lg object-cover object-left-top" />
          <div className="pointer-events-none absolute inset-0 rounded-lg bg-black opacity-0 transition-opacity duration-300 group-hover/p:opacity-70" />
          <h2 className="absolute bottom-4 left-4 text-white opacity-0 transition-opacity duration-300 group-hover/p:opacity-100">{pr.title}</h2>
        </a>
      ))}
    </div>
  );
}
export default function HeroParallax({ products, heading, subtitle }: { products: ParallaxProduct[]; heading: string; subtitle: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const r1 = useRef<HTMLDivElement>(null);
  const r2 = useRef<HTMLDivElement>(null);
  const r3 = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let raf = 0, cur = 0;
    const loop = () => {
      const el = ref.current;
      if (el) {
        const rect = el.getBoundingClientRect();
        const vh = window.innerHeight || 1;
        const dist = rect.height - vh;
        const target = dist > 0 ? Math.min(1, Math.max(0, -rect.top / dist)) : 0;
        cur += (target - cur) * 0.1;
        const p = cur, e = Math.min(1, p / 0.2);
        if (inner.current) { inner.current.style.transform = \`rotateX(\${(15 - 15 * e).toFixed(2)}deg) rotateZ(\${(20 - 20 * e).toFixed(2)}deg) translateY(\${(-700 + 1200 * e).toFixed(1)}px)\`; inner.current.style.opacity = (0.2 + 0.8 * e).toFixed(3); }
        const tx = p * 800;
        if (r1.current) r1.current.style.transform = \`translateX(\${tx.toFixed(1)}px)\`;
        if (r2.current) r2.current.style.transform = \`translateX(\${(-tx).toFixed(1)}px)\`;
        if (r3.current) r3.current.style.transform = \`translateX(\${tx.toFixed(1)}px)\`;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);
  const row1 = products.slice(0, 5), row2 = products.slice(5, 10), row3 = products.slice(10, 15);
  return (
    <div ref={ref} className="relative flex h-[300vh] flex-col overflow-hidden py-20 sm:py-40" style={{ perspective: "1000px", transformStyle: "preserve-3d" }}>
      <div className="relative mx-auto w-full max-w-7xl px-4 py-16 sm:py-40">
        <h1 className="text-2xl font-bold sm:text-7xl" style={{ whiteSpace: "pre-line" }}>{heading}</h1>
        <p className="mt-8 max-w-2xl text-base sm:text-xl" style={{ opacity: 0.8 }}>{subtitle}</p>
      </div>
      <div ref={inner}>
        <div className="flex flex-row-reverse justify-end"><Row items={row1} rowRef={r1} /></div>
        <div className="flex flex-row"><Row items={row2} rowRef={r2} /></div>
        <div className="flex flex-row-reverse justify-end"><Row items={row3} rowRef={r3} /></div>
      </div>
    </div>
  );
}
`;

const testimonialSliderComponent = `"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface Review { name: string; affiliation: string; quote: string; imageSrc: string; thumbnailSrc: string }
const ArrowL = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5" /><path d="M12 19l-7-7 7-7" /></svg>;
const ArrowR = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14" /><path d="M12 5l7 7-7 7" /></svg>;
const EASE = [0.4, 0, 0.2, 1] as const;
const imageV = { enter: (d: string) => ({ y: d === "right" ? "100%" : "-100%", opacity: 0 }), center: { y: 0, opacity: 1 }, exit: (d: string) => ({ y: d === "right" ? "-100%" : "100%", opacity: 0 }) };
const textV = { enter: (d: string) => ({ x: d === "right" ? 50 : -50, opacity: 0 }), center: { x: 0, opacity: 1 }, exit: (d: string) => ({ x: d === "right" ? -50 : 50, opacity: 0 }) };

export default function TestimonialSlider({ reviews, bg, fg, muted, primary }: { reviews: Review[]; bg: string; fg: string; muted: string; primary: string }) {
  const [i, setI] = useState(0);
  const [dir, setDir] = useState<"left" | "right">("right");
  if (!reviews.length) return null;
  const a = reviews[i];
  const next = () => { setDir("right"); setI((p) => (p + 1) % reviews.length); };
  const prev = () => { setDir("left"); setI((p) => (p - 1 + reviews.length) % reviews.length); };
  const pick = (idx: number) => { setDir(idx > i ? "right" : "left"); setI(idx); };
  const thumbs = reviews.map((r, idx) => ({ r, idx })).filter((x) => x.idx !== i).slice(0, 3);
  return (
    <div className="relative w-full min-h-[600px] overflow-hidden p-8 sm:p-12" style={{ background: bg, color: fg }}>
      <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
        <div className="order-2 flex flex-col justify-between md:order-1 md:col-span-3">
          <div className="flex flex-row justify-between md:flex-col md:justify-start md:space-y-4">
            <span className="font-mono text-sm" style={{ color: muted }}>{String(i + 1).padStart(2, "0")} / {String(reviews.length).padStart(2, "0")}</span>
            <h2 className="hidden text-sm font-medium uppercase tracking-widest md:block" style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }}>Reviews</h2>
          </div>
          <div className="mt-8 flex space-x-2 md:mt-0">
            {thumbs.map(({ r, idx }) => (
              <button key={idx} onClick={() => pick(idx)} className="h-20 w-16 overflow-hidden rounded-md opacity-70 transition-opacity hover:opacity-100 md:h-24 md:w-20" aria-label={\`View review from \${r.name}\`}>
                <img src={r.thumbnailSrc || r.imageSrc} alt={r.name} className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        </div>
        <div className="relative order-1 min-h-[400px] md:order-2 md:col-span-4 md:min-h-[500px]">
          <AnimatePresence initial={false} custom={dir}>
            <motion.img key={i} src={a.imageSrc} alt={a.name} custom={dir} variants={imageV} initial="enter" animate="center" exit="exit" transition={{ duration: 0.6, ease: EASE }} className="absolute inset-0 h-full w-full rounded-lg object-cover" />
          </AnimatePresence>
        </div>
        <div className="order-3 flex flex-col justify-between md:col-span-5 md:pl-8">
          <div className="relative min-h-[200px] overflow-hidden pt-4 md:pt-24">
            <AnimatePresence initial={false} custom={dir} mode="wait">
              <motion.div key={i} custom={dir} variants={textV} initial="enter" animate="center" exit="exit" transition={{ duration: 0.6, ease: EASE }}>
                <p className="text-sm font-medium" style={{ color: muted }}>{a.affiliation}</p>
                <h3 className="mt-1 text-xl font-semibold">{a.name}</h3>
                <blockquote className="mt-6 text-2xl font-medium leading-snug md:text-3xl">&ldquo;{a.quote}&rdquo;</blockquote>
              </motion.div>
            </AnimatePresence>
          </div>
          <div className="mt-8 flex items-center space-x-2 md:mt-0">
            <button onClick={prev} aria-label="Previous review" className="flex h-12 w-12 items-center justify-center rounded-full border" style={{ borderColor: muted, color: fg }}><ArrowL /></button>
            <button onClick={next} aria-label="Next review" className="flex h-12 w-12 items-center justify-center rounded-full text-white transition-opacity hover:opacity-90" style={{ background: primary }}><ArrowR /></button>
          </div>
        </div>
      </div>
    </div>
  );
}
`;

const glslHillsHeroComponent = `"use client";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

function useDark(mode: string) { return useState(() => (mode === "light" ? false : mode === "dark" ? true : Math.random() < 0.5))[0]; }

const VERT = \`#define GLSLIFY 1
attribute vec3 position; uniform mat4 projectionMatrix; uniform mat4 modelViewMatrix; uniform float time; varying vec3 vPosition;
mat4 rotateMatrixX(float radian){ return mat4(1.0,0.0,0.0,0.0, 0.0,cos(radian),-sin(radian),0.0, 0.0,sin(radian),cos(radian),0.0, 0.0,0.0,0.0,1.0); }
vec3 mod289(vec3 x){ return x - floor(x*(1.0/289.0))*289.0; }
vec4 mod289(vec4 x){ return x - floor(x*(1.0/289.0))*289.0; }
vec4 permute(vec4 x){ return mod289(((x*34.0)+1.0)*x); }
vec4 taylorInvSqrt(vec4 r){ return 1.79284291400159 - 0.85373472095314*r; }
vec3 fade(vec3 t){ return t*t*t*(t*(t*6.0-15.0)+10.0); }
float cnoise(vec3 P){
  vec3 Pi0=floor(P); vec3 Pi1=Pi0+vec3(1.0); Pi0=mod289(Pi0); Pi1=mod289(Pi1);
  vec3 Pf0=fract(P); vec3 Pf1=Pf0-vec3(1.0);
  vec4 ix=vec4(Pi0.x,Pi1.x,Pi0.x,Pi1.x); vec4 iy=vec4(Pi0.yy,Pi1.yy); vec4 iz0=Pi0.zzzz; vec4 iz1=Pi1.zzzz;
  vec4 ixy=permute(permute(ix)+iy); vec4 ixy0=permute(ixy+iz0); vec4 ixy1=permute(ixy+iz1);
  vec4 gx0=ixy0*(1.0/7.0); vec4 gy0=fract(floor(gx0)*(1.0/7.0))-0.5; gx0=fract(gx0); vec4 gz0=vec4(0.5)-abs(gx0)-abs(gy0); vec4 sz0=step(gz0,vec4(0.0)); gx0-=sz0*(step(0.0,gx0)-0.5); gy0-=sz0*(step(0.0,gy0)-0.5);
  vec4 gx1=ixy1*(1.0/7.0); vec4 gy1=fract(floor(gx1)*(1.0/7.0))-0.5; gx1=fract(gx1); vec4 gz1=vec4(0.5)-abs(gx1)-abs(gy1); vec4 sz1=step(gz1,vec4(0.0)); gx1-=sz1*(step(0.0,gx1)-0.5); gy1-=sz1*(step(0.0,gy1)-0.5);
  vec3 g000=vec3(gx0.x,gy0.x,gz0.x); vec3 g100=vec3(gx0.y,gy0.y,gz0.y); vec3 g010=vec3(gx0.z,gy0.z,gz0.z); vec3 g110=vec3(gx0.w,gy0.w,gz0.w);
  vec3 g001=vec3(gx1.x,gy1.x,gz1.x); vec3 g101=vec3(gx1.y,gy1.y,gz1.y); vec3 g011=vec3(gx1.z,gy1.z,gz1.z); vec3 g111=vec3(gx1.w,gy1.w,gz1.w);
  vec4 norm0=taylorInvSqrt(vec4(dot(g000,g000),dot(g010,g010),dot(g100,g100),dot(g110,g110))); g000*=norm0.x; g010*=norm0.y; g100*=norm0.z; g110*=norm0.w;
  vec4 norm1=taylorInvSqrt(vec4(dot(g001,g001),dot(g011,g011),dot(g101,g101),dot(g111,g111))); g001*=norm1.x; g011*=norm1.y; g101*=norm1.z; g111*=norm1.w;
  float n000=dot(g000,Pf0); float n100=dot(g100,vec3(Pf1.x,Pf0.yz)); float n010=dot(g010,vec3(Pf0.x,Pf1.y,Pf0.z)); float n110=dot(g110,vec3(Pf1.xy,Pf0.z));
  float n001=dot(g001,vec3(Pf0.xy,Pf1.z)); float n101=dot(g101,vec3(Pf1.x,Pf0.y,Pf1.z)); float n011=dot(g011,vec3(Pf0.x,Pf1.yz)); float n111=dot(g111,Pf1);
  vec3 fade_xyz=fade(Pf0); vec4 n_z=mix(vec4(n000,n100,n010,n110),vec4(n001,n101,n011,n111),fade_xyz.z); vec2 n_yz=mix(n_z.xy,n_z.zw,fade_xyz.y); float n_xyz=mix(n_yz.x,n_yz.y,fade_xyz.x); return 2.2*n_xyz;
}
void main(void){
  vec3 updatePosition=(rotateMatrixX(radians(90.0))*vec4(position,1.0)).xyz;
  float sin1=sin(radians(updatePosition.x/128.0*90.0));
  vec3 noisePosition=updatePosition+vec3(0.0,0.0,time*-30.0);
  float noise1=cnoise(noisePosition*0.08); float noise2=cnoise(noisePosition*0.06); float noise3=cnoise(noisePosition*0.4);
  vec3 lastPosition=updatePosition+vec3(0.0, noise1*sin1*8.0 + noise2*sin1*8.0 + noise3*(abs(sin1)*2.0+0.5) + pow(sin1,2.0)*40.0, 0.0);
  vPosition=lastPosition; gl_Position=projectionMatrix*modelViewMatrix*vec4(lastPosition,1.0);
}\`;
const FRAG = \`precision highp float;
#define GLSLIFY 1
varying vec3 vPosition; uniform vec3 uColor;
void main(void){ float opacity=(96.0-length(vPosition))/256.0*0.6; gl_FragColor=vec4(uColor,opacity); }\`;

function hexRgb(hex: string): [number, number, number] { const h = hex.replace("#", ""); return [parseInt(h.slice(0, 2) || "99", 16) / 255, parseInt(h.slice(2, 4) || "99", 16) / 255, parseInt(h.slice(4, 6) || "aa", 16) / 255]; }

function Hills({ lineColor, speed, cameraZ }: { lineColor: string; speed: number; cameraZ: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true });
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 1, 10000);
    const clock = new THREE.Clock();
    const uniforms: any = { time: { value: 0 }, uColor: { value: new THREE.Vector3(...hexRgb(lineColor)) } };
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(256, 256, 256, 256), new THREE.RawShaderMaterial({ uniforms, vertexShader: VERT, fragmentShader: FRAG, transparent: true }));
    scene.add(mesh);
    renderer.setClearColor(0x000000, 0);
    camera.position.set(0, 16, cameraZ);
    camera.lookAt(new THREE.Vector3(0, 28, 0));
    const resize = () => { const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1; renderer.setSize(w, h, false); renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); camera.aspect = w / h; camera.updateProjectionMatrix(); };
    resize();
    let raf = 0;
    const loop = () => { uniforms.time.value += clock.getDelta() * speed; renderer.render(scene, camera); raf = requestAnimationFrame(loop); };
    loop();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); mesh.geometry.dispose(); (mesh.material as THREE.Material).dispose(); renderer.dispose(); };
  }, [lineColor, speed, cameraZ]);
  return <canvas ref={ref} className="absolute inset-0 z-0 h-full w-full" />;
}

export default function GLSLHillsHero({ mode = "random", eyebrow, title, subtitle, speed = 0.5, cameraZ = 125 }: { mode?: string; eyebrow: string; title: string; subtitle: string; speed?: number; cameraZ?: number }) {
  const dark = useDark(mode);
  const bg = dark ? "#05050a" : "#f3f3f5";
  const fg = dark ? "#ffffff" : "#111114";
  const line = dark ? "#9aa0b3" : "#20222e";
  return (
    <section className="relative flex h-screen w-full flex-col items-center justify-center overflow-hidden" style={{ background: bg, color: fg }}>
      <Hills lineColor={line} speed={speed} cameraZ={cameraZ} />
      <div className="pointer-events-none relative z-10 space-y-6 px-6 text-center">
        <h1 className="text-4xl font-semibold leading-none md:text-7xl" style={{ whiteSpace: "pre-wrap" }}>
          <span className="block text-3xl font-thin italic md:text-6xl">{eyebrow}</span>
          {title}
        </h1>
        <p className="mx-auto max-w-xl text-sm md:text-base" style={{ color: dark ? "rgba(255,255,255,0.6)" : "rgba(0,0,0,0.55)" }}>{subtitle}</p>
      </div>
    </section>
  );
}
`;

const particleCanvasComponent = `"use client";
import { useEffect, useRef } from "react";

const VERT = \`attribute vec2 a_position; uniform vec2 u_resolution; attribute vec2 a_color; varying vec2 v_color;
void main(){ gl_Position = vec4( vec2(1,-1) * ((a_position / u_resolution) * 2.0 - 1.0), 0, 1 ); v_color = a_color; }\`;
const FRAG = \`precision mediump float; varying vec2 v_color; uniform float u_tick; float frac = 1.0/6.0;
void main(){
  float hue = v_color.x + u_tick; hue = abs(hue - floor(hue));
  vec4 color = vec4(0,0,0,1);
  if(hue < frac){ color.r=1.0; color.g=hue/frac; color.b=0.0; }
  else if(hue < frac*2.0){ color.r=1.0-(hue-frac)/frac; color.g=1.0; color.b=0.0; }
  else if(hue < frac*3.0){ color.r=0.0; color.g=1.0; color.b=(hue-frac*2.0)/frac; }
  else if(hue < frac*4.0){ color.r=0.0; color.g=1.0-(hue-frac*3.0)/frac; color.b=1.0; }
  else if(hue < frac*5.0){ color.r=(hue-frac*4.0)/frac; color.g=0.0; color.b=1.0; }
  else { color.r=1.0; color.g=0.0; color.b=1.0-(hue-frac*5.0)/frac; }
  color = vec4(color.rgb * v_color.y, 1.0);
  gl_FragColor = color;
}\`;

export default function ParticleCanvas({ maxParticles = 1000, sizeMin = 2, sizeMax = 5, speed = 2 }: { maxParticles?: number; sizeMin?: number; sizeMax?: number; speed?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", { alpha: true });
    if (!gl) return;
    const dim = { w: 1, h: 1, cx: 0, cy: 0 };
    const compile = (t: number, s: string) => { const sh = gl.createShader(t)!; gl.shaderSource(sh, s); gl.compileShader(sh); return sh; };
    const program = gl.createProgram()!;
    gl.attachShader(program, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(program);
    gl.useProgram(program);
    const aPos = gl.getAttribLocation(program, "a_position"), aCol = gl.getAttribLocation(program, "a_color");
    const posBuf = gl.createBuffer(), colBuf = gl.createBuffer();
    const uRes = gl.getUniformLocation(program, "u_resolution"), uTick = gl.getUniformLocation(program, "u_tick");
    gl.enableVertexAttribArray(aPos); gl.bindBuffer(gl.ARRAY_BUFFER, posBuf); gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
    gl.enableVertexAttribArray(aCol); gl.bindBuffer(gl.ARRAY_BUFFER, colBuf); gl.vertexAttribPointer(aCol, 2, gl.FLOAT, false, 0, 0);
    gl.clearColor(0, 0, 0, 0);
    let tris: number[] = [], cols: number[] = [], tick = 0, raf = 0;
    const resize = () => { const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1; canvas.width = w; canvas.height = h; dim.w = w; dim.h = h; if (!dim.cx) { dim.cx = w / 2; dim.cy = h / 2; } gl.viewport(0, 0, w, h); gl.uniform2f(uRes, w, h); };
    resize();
    const circle = (x: number, y: number, r: number) => { const out: number[] = []; const inc = (Math.PI * 2) / 6; let px = x + r, py = y; for (let i = 0; i <= Math.PI * 2 + inc; i += inc) { const nx = x + r * Math.cos(i), ny = y + r * Math.sin(i); out.push(x, y, px, py, nx, ny); px = nx; py = ny; } return out; };
    class Particle {
      size = 0; x = 0; y = 0; vx = 0; vy = 0; time = 1;
      constructor() { this.reset(); }
      reset() { this.size = sizeMin + (sizeMax - sizeMin) * Math.random(); this.x = dim.cx; this.y = dim.cy; this.vx = (Math.random() - 0.5) * 2 * speed; this.vy = -2 - speed * Math.random(); this.time = 1; }
      step() {
        this.x += (this.vx *= 0.995); this.y += (this.vy += 0.05); this.time *= 0.99;
        const t = circle(this.x, this.y, this.size * this.time); const hue = this.vy / 10;
        for (let i = 0; i < t.length; i += 2) { tris.push(t[i], t[i + 1]); cols.push(hue, this.time); }
        if (this.y - this.size > dim.h) this.reset();
      }
    }
    let particles: Particle[] = [];
    const onMove = (e: MouseEvent) => { const r = canvas.getBoundingClientRect(); dim.cx = e.clientX - r.left; dim.cy = e.clientY - r.top; };
    const animate = () => {
      gl.clear(gl.COLOR_BUFFER_BIT); tris = []; cols = []; tick++;
      if (particles.length < maxParticles) particles.push(new Particle(), new Particle());
      particles.sort((a, b) => a.time - b.time);
      for (const p of particles) p.step();
      gl.uniform1f(uTick, tick / 100);
      gl.bindBuffer(gl.ARRAY_BUFFER, posBuf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(tris), gl.STATIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, colBuf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(cols), gl.STATIC_DRAW);
      gl.drawArrays(gl.TRIANGLES, 0, tris.length / 2);
      raf = requestAnimationFrame(animate);
    };
    raf = requestAnimationFrame(animate);
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    window.addEventListener("mousemove", onMove);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); window.removeEventListener("mousemove", onMove); };
  }, [maxParticles, sizeMin, sizeMax, speed]);
  return <canvas ref={ref} className="pointer-events-none absolute inset-0 z-0 h-full w-full" />;
}
`;

const zedianHeroComponent = `"use client";
import { motion } from "framer-motion";

interface ZedianHeroProps {
  eyebrow?: string; titleLine1?: string; titleLine2?: string; body?: string;
  cta1?: string; cta2?: string; portrait?: string; cardName?: string; cardRole?: string;
  bgWord?: string; accent?: string; bg?: string; fg?: string;
}

/** Premium dark portfolio hero: outline headline + draggable floating ID card. */
export default function ZedianHero({
  eyebrow = "UX/UI DESIGNER", titleLine1 = "DIGITAL", titleLine2 = "EXPERIENCES",
  body = "I craft high-end digital experiences where bold design meets flawless engineering.",
  cta1 = "View My Work", cta2 = "Contact Me",
  portrait = "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?q=80&w=600&auto=format&fit=crop",
  cardName = "Zedian.", cardRole = "Lead UX/UI Designer", bgWord = "DESIGN",
  accent = "#00df8f", bg = "#0d1116", fg = "#ffffff",
}: ZedianHeroProps) {
  return (
    <section className="relative flex min-h-screen w-full items-center overflow-hidden px-6 py-24 md:px-12" style={{ background: bg, color: fg }}>
      <div
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          backgroundImage: \`linear-gradient(\${fg}14 1px, transparent 1px), linear-gradient(90deg, \${fg}14 1px, transparent 1px)\`,
          backgroundSize: "40px 40px",
          opacity: 0.15,
        }}
      />
      <div className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center overflow-hidden">
        <span className="select-none font-black leading-none tracking-tighter" style={{ fontSize: "20vw", color: fg, opacity: 0.02 }}>{bgWord}</span>
      </div>

      <div className="relative z-10 mx-auto grid w-full max-w-[1200px] items-center gap-16 md:grid-cols-2">
        <div>
          <div className="mb-6 flex items-center gap-2 text-sm font-semibold uppercase tracking-widest" style={{ color: fg }}>
            <span className="inline-block h-2 w-2 rounded-full" style={{ background: accent }} />
            {eyebrow}
          </div>
          <h1 className="font-black leading-[0.9] tracking-tighter" style={{ fontSize: "clamp(2.75rem, 8vw, 5.5rem)" }}>
            <span className="block" style={{ color: fg }}>{titleLine1}</span>
            <span className="block" style={{ color: "transparent", WebkitTextStroke: \`2px \${accent}\` }}>
              {titleLine2}<span style={{ color: accent, WebkitTextStroke: "0" }}>.</span>
            </span>
          </h1>
          <p className="mt-8 max-w-md text-base leading-relaxed" style={{ color: \`\${fg}99\` }}>{body}</p>
          <div className="mt-10 flex flex-wrap items-center gap-4">
            <button onClick={() => console.log("Button Clicked")} className="group inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-semibold text-black transition-transform hover:scale-105" style={{ background: \`linear-gradient(to right, \${accent}, \${accent}cc)\` }}>
              {cta1}
              <span className="grid h-6 w-6 place-items-center rounded-full bg-black/20 transition-transform group-hover:translate-x-0.5">→</span>
            </button>
            <button onClick={() => console.log("Button Clicked")} className="inline-flex items-center gap-2 rounded-full border px-7 py-3.5 text-sm font-semibold transition-colors hover:bg-white/5" style={{ borderColor: \`\${fg}33\`, color: fg }}>
              <span className="inline-block h-2 w-2 rounded-full" style={{ background: accent }} />
              {cta2}
            </button>
          </div>
        </div>

        <div className="relative flex items-center justify-center">
          <motion.div
            drag
            dragElastic={0.2}
            dragConstraints={{ top: -60, left: -60, right: 60, bottom: 60 }}
            dragTransition={{ bounceStiffness: 600, bounceDamping: 20 }}
            animate={{ y: [0, -15, 0], rotateZ: [-1, 1, -1] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            whileDrag={{ scale: 1.03, cursor: "grabbing" }}
            className="relative w-[300px] cursor-grab"
          >
            <div className="absolute -top-[100vh] left-1/2 z-0 h-[100vh] w-3 -translate-x-1/2" style={{ background: \`linear-gradient(to bottom, \${accent}00, \${accent})\` }} />
            <div className="absolute -top-2 left-1/2 z-20 h-4 w-14 -translate-x-1/2 rounded-full border" style={{ background: bg, borderColor: \`\${fg}33\` }} />
            <div className="relative z-10 overflow-hidden rounded-3xl border p-3 shadow-2xl" style={{ background: "#1b2029", borderColor: \`\${fg}1f\` }}>
              <div className="relative overflow-hidden rounded-2xl">
                <img src={portrait} alt={cardName} className="aspect-[3/4] w-full object-cover" draggable={false} />
                <div className="absolute inset-x-0 bottom-0 p-5" style={{ background: "linear-gradient(to top, rgba(0,0,0,0.85), transparent)" }}>
                  <div className="text-2xl font-bold" style={{ color: fg }}>{cardName}</div>
                  <div className="text-sm" style={{ color: accent }}>{cardRole}</div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
`;

const eathanHeroComponent = `"use client";
import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import * as THREE from "three";

const SCRAMBLE = "ABCDEFGHIJKLMNOPQRSTUVWXYZ#%&";

function ScrambleText({ text, className, style }: { text: string; className?: string; style?: React.CSSProperties }) {
  const [display, setDisplay] = useState(text);
  useEffect(() => {
    let frame = 0;
    const id = setInterval(() => {
      frame++;
      const revealed = Math.floor(frame / 2);
      setDisplay(text.split("").map((c, i) => (c === " " ? " " : i < revealed ? c : SCRAMBLE[Math.floor(Math.random() * SCRAMBLE.length)])).join(""));
      if (revealed >= text.length) clearInterval(id);
    }, 45);
    return () => clearInterval(id);
  }, [text]);
  return <span className={className} style={style}>{display}</span>;
}

function ParticleField({ accent, line }: { accent: string; line: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(70, 1, 0.1, 1000);
    camera.position.z = 60;

    const N = 4000;
    const base = new Float32Array(N * 3);
    const pos = new Float32Array(N * 3);
    const col = new Float32Array(N * 3);
    const baseCol = new THREE.Color(0x2255aa);
    const hot = new THREE.Color(accent);
    for (let i = 0; i < N; i++) {
      const x = (Math.random() - 0.5) * 140, y = (Math.random() - 0.5) * 90, z = (Math.random() - 0.5) * 40;
      base[i * 3] = pos[i * 3] = x; base[i * 3 + 1] = pos[i * 3 + 1] = y; base[i * 3 + 2] = pos[i * 3 + 2] = z;
      col[i * 3] = baseCol.r; col[i * 3 + 1] = baseCol.g; col[i * 3 + 2] = baseCol.b;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
    const mat = new THREE.PointsMaterial({ size: 0.9, vertexColors: true, transparent: true, opacity: 0.7, blending: THREE.AdditiveBlending, depthWrite: false });
    const points = new THREE.Points(geo, mat);
    scene.add(points);

    const L = 120;
    const lpos = new Float32Array(L * 6);
    for (let i = 0; i < L; i++) {
      const x = (Math.random() - 0.5) * 140, y = (Math.random() - 0.5) * 90, z = (Math.random() - 0.5) * 60;
      lpos[i * 6] = x; lpos[i * 6 + 1] = y; lpos[i * 6 + 2] = z;
      lpos[i * 6 + 3] = x; lpos[i * 6 + 4] = y; lpos[i * 6 + 5] = z + 6;
    }
    const lgeo = new THREE.BufferGeometry();
    lgeo.setAttribute("position", new THREE.BufferAttribute(lpos, 3));
    const lines = new THREE.LineSegments(lgeo, new THREE.LineBasicMaterial({ color: new THREE.Color(line), transparent: true, opacity: 0.2, blending: THREE.AdditiveBlending }));
    scene.add(lines);

    const mouse = new THREE.Vector2(-100, -100);
    const raycaster = new THREE.Raycaster();
    const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    const hit = new THREE.Vector3(1e9, 1e9, 0);
    const onMove = (e: MouseEvent) => {
      const r = canvas.getBoundingClientRect();
      mouse.x = ((e.clientX - r.left) / r.width) * 2 - 1;
      mouse.y = -((e.clientY - r.top) / r.height) * 2 + 1;
      raycaster.setFromCamera(mouse, camera);
      raycaster.ray.intersectPlane(plane, hit);
    };
    window.addEventListener("mousemove", onMove);

    const resize = () => {
      const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1;
      renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
      renderer.setSize(w, h, false);
      camera.aspect = w / h; camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const R = 22;
    let raf = 0;
    const tick = () => {
      const p = geo.attributes.position.array as Float32Array;
      const c = geo.attributes.color.array as Float32Array;
      for (let i = 0; i < N; i++) {
        const ix = i * 3;
        let x = p[ix], y = p[ix + 1], z = p[ix + 2];
        const dx = x - hit.x, dy = y - hit.y, dz = z - hit.z;
        const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
        let heat = 0;
        if (dist < R) {
          const f = (1 - dist / R) * 0.9;
          x += dx * f * 0.05; y += dy * f * 0.05; z += dz * f * 0.05;
          heat = (1 - dist / R) * 0.6;
        }
        x += (base[ix] - x) * 0.04; y += (base[ix + 1] - y) * 0.04; z += (base[ix + 2] - z) * 0.04;
        p[ix] = x; p[ix + 1] = y; p[ix + 2] = z;
        c[ix] = baseCol.r + (hot.r - baseCol.r) * heat;
        c[ix + 1] = baseCol.g + (hot.g - baseCol.g) * heat;
        c[ix + 2] = baseCol.b + (hot.b - baseCol.b) * heat;
      }
      geo.attributes.position.needsUpdate = true;
      geo.attributes.color.needsUpdate = true;
      const lp = lgeo.attributes.position.array as Float32Array;
      for (let i = 0; i < L * 6; i += 3) {
        lp[i + 2] += 0.4;
        if (lp[i + 2] > 40) lp[i + 2] -= 100;
      }
      lgeo.attributes.position.needsUpdate = true;
      points.rotation.y += 0.0004;
      lines.rotation.y = points.rotation.y;
      renderer.render(scene, camera);
      raf = requestAnimationFrame(tick);
    };
    tick();

    return () => {
      cancelAnimationFrame(raf); ro.disconnect(); window.removeEventListener("mousemove", onMove);
      geo.dispose(); mat.dispose(); lgeo.dispose(); (lines.material as THREE.Material).dispose(); renderer.dispose();
    };
  }, [accent, line]);
  return <canvas ref={ref} className="absolute inset-0 z-0 h-full w-full" />;
}

interface EathanHeroProps {
  logo?: string; links?: string; action?: string; headTop?: string; words?: string;
  bio?: string; heroImage?: string; marquee?: string; accent?: string; bg?: string; fg?: string; lineColor?: string;
}

export default function EathanHero({
  logo = "EATHAN", links = "ARCHIVE | PROCESS | LABS", action = "COMMISSION",
  headTop = "DESIGN WITH", words = "PURPOSE | IMPACT | INTENT",
  bio = "I'm Eathan — a freelance UI/UX designer crafting bold, high-contrast digital experiences.",
  heroImage = "https://strvid.nyc3.cdn.digitaloceanspaces.com/motionsite/hero_main_1.png.png",
  marquee = "EATHAN ROY // CREATIVE DIRECTOR //",
  accent = "#CCFF00", bg = "#030014", fg = "#ffffff", lineColor = "#88aaff",
}: EathanHeroProps) {
  const linkArr = links.split("|").map((s) => s.trim()).filter(Boolean);
  const wordArr = words.split("|").map((s) => s.trim()).filter(Boolean);
  const [wi, setWi] = useState(0);
  const [bioKey, setBioKey] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setWi((x) => (x + 1) % Math.max(1, wordArr.length)), 4000);
    return () => clearInterval(id);
  }, [wordArr.length]);
  useEffect(() => {
    const id = setInterval(() => setBioKey((k) => k + 1), 7000);
    return () => clearInterval(id);
  }, []);
  const marqueeText = (marquee + " ").repeat(4);

  return (
    <section className="relative flex min-h-screen w-full flex-col overflow-hidden" style={{ background: bg, color: fg }}>
      <ParticleField accent={accent} line={lineColor} />

      <header className="relative z-30 flex items-center justify-between px-6 py-6 md:px-12">
        <div className="group flex items-center gap-3">
          <span className="text-xl font-black uppercase tracking-widest" style={{ fontFamily: "'Anton', Impact, sans-serif" }}>{logo}</span>
          <span className="grid h-10 w-10 place-items-center rounded-full text-black transition-transform duration-500 group-hover:rotate-180" style={{ background: accent }}>✦</span>
        </div>
        <nav className="hidden items-center gap-8 font-mono text-xs uppercase tracking-widest md:flex" style={{ color: \`\${fg}80\` }}>
          {linkArr.map((l, i) => <a key={i} href="#" className="transition-colors hover:text-white">{l}</a>)}
        </nav>
        <button onClick={() => console.log("Button Clicked")} className="rounded-full border px-5 py-2 font-mono text-xs uppercase tracking-widest transition-colors" style={{ borderColor: accent, color: accent }} onMouseEnter={(e) => { e.currentTarget.style.background = accent; e.currentTarget.style.color = "#000"; }} onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = accent; }}>{action}</button>
      </header>

      <img src={heroImage} alt="Eathan" className="pointer-events-none absolute bottom-0 left-1/2 z-10 h-[85%] max-w-none -translate-x-1/2 object-contain grayscale md:h-[100%]" style={{ filter: "brightness(0.95) contrast(1.25) grayscale(1) drop-shadow(0 25px 50px rgba(0,0,0,0.5))" }} draggable={false} />

      <div className="relative z-20 flex flex-1 flex-col items-center justify-center px-6 text-center">
        <h1 className="font-black uppercase leading-[0.85]" style={{ fontFamily: "'Anton', Impact, sans-serif" }}>
          <span className="block" style={{ color: "transparent", WebkitTextStroke: \`1px \${fg}\`, fontSize: "clamp(1.75rem, 7vw, 4.5rem)" }}>{headTop}</span>
          <ScrambleText key={wordArr[wi]} text={wordArr[wi] || ""} className="block" style={{ color: accent, fontSize: "clamp(3rem, 16vw, 11rem)" }} />
        </h1>
        <motion.p key={bioKey} className="mt-8 max-w-xl font-mono text-sm leading-relaxed md:text-base" style={{ color: \`\${fg}b3\` }}>
          {bio.split("").map((ch, i) => (
            <motion.span key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.02, duration: 0.05 }}>{ch}</motion.span>
          ))}
        </motion.p>
      </div>

      <div className="pointer-events-none absolute bottom-0 left-0 z-30 w-full overflow-hidden">
        <div className="animate-[eathan-marq_20s_linear_infinite] whitespace-nowrap font-black uppercase" style={{ fontFamily: "'Anton', Impact, sans-serif", fontSize: "clamp(3rem, 12vw, 9rem)", color: "transparent", WebkitTextStroke: \`1px \${fg}26\`, lineHeight: 1 }}>{marqueeText}</div>
      </div>
      <style>{"@keyframes eathan-marq{from{transform:translateX(0)}to{transform:translateX(-50%)}}"}</style>
    </section>
  );
}
`;

const oceanNightHeroComponent = `"use client";
import { useEffect, useRef } from "react";
import * as THREE from "three";

const OCEAN_VERT = \`
uniform float uTime; uniform float uWaveHeight; uniform vec2 uWind;
varying vec3 vWorldPos; varying vec3 vNormal; varying float vCrest;
vec3 gerstner(vec4 w, vec3 p, inout vec3 tang, inout vec3 binorm){
  float k = 6.28318530718 / w.w;
  float c = sqrt(9.8 / k);
  vec2 d = normalize(w.xy);
  float f = k * (dot(d, p.xz) - c * uTime);
  float a = w.z / k;
  float s = sin(f), co = cos(f);
  tang   += vec3(-d.x*d.x*(w.z*s), d.x*(w.z*co), -d.x*d.y*(w.z*s));
  binorm += vec3(-d.x*d.y*(w.z*s), d.y*(w.z*co), -d.y*d.y*(w.z*s));
  return vec3(d.x*(a*co), a*s, d.y*(a*co));
}
void main(){
  vec3 p = position;
  vec3 tang = vec3(1.0,0.0,0.0), binorm = vec3(0.0,0.0,1.0);
  vec3 disp = vec3(0.0);
  vec2 w = normalize(uWind + vec2(0.001));
  disp += gerstner(vec4(w,               0.26*uWaveHeight, 90.0), p, tang, binorm);
  disp += gerstner(vec4(w.yx*vec2(1,-1), 0.20*uWaveHeight, 48.0), p, tang, binorm);
  disp += gerstner(vec4(w*1.3+0.2,       0.16*uWaveHeight, 24.0), p, tang, binorm);
  disp += gerstner(vec4(vec2(0.8,0.3),   0.12*uWaveHeight, 12.0), p, tang, binorm);
  disp += gerstner(vec4(vec2(-0.4,0.9),  0.08*uWaveHeight,  6.0), p, tang, binorm);
  vec3 np = p + disp;
  vNormal = normalize(cross(binorm, tang));
  vCrest = clamp(disp.y / max(uWaveHeight, 0.001) * 0.5 + 0.5, 0.0, 1.0);
  vec4 wp = modelMatrix * vec4(np, 1.0);
  vWorldPos = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}\`;

const OCEAN_FRAG = \`
precision highp float;
uniform vec3 uMoonPos; uniform vec3 uMoonColor; uniform vec3 uDeep; uniform vec3 uShallow;
uniform float uFlash; uniform vec3 uFlashColor; uniform vec3 uFogColor; uniform float uFogDensity;
uniform vec3 uRip[24]; uniform int uRipCount;
varying vec3 vWorldPos; varying vec3 vNormal; varying float vCrest;
void main(){
  vec3 N = normalize(vNormal);
  for(int i=0;i<24;i++){
    if(i>=uRipCount) break;
    vec3 r = uRip[i];
    float d = distance(vWorldPos.xz, r.xy);
    float radius = r.z * 26.0;
    float ring = exp(-abs(d-radius)*0.5) * (1.0 - r.z);
    N.xz += normalize(vWorldPos.xz - r.xy + 0.0001) * ring * 0.6;
  }
  N = normalize(N);
  vec3 V = normalize(cameraPosition - vWorldPos);
  vec3 L = normalize(uMoonPos - vWorldPos);
  float fres = pow(1.0 - max(dot(N,V),0.0), 5.0);
  vec3 H = normalize(L+V);
  float spec = pow(max(dot(N,H),0.0), 220.0);
  vec3 Rd = reflect(-V,N);
  float moonRef = pow(max(dot(Rd,L),0.0), 36.0);
  vec3 water = mix(uDeep, uShallow, fres*0.65);
  water += uMoonColor * (spec*4.0 + moonRef*1.6);
  water += vec3(1.0) * smoothstep(0.72,1.0,vCrest) * 0.5;
  water += uFlashColor * uFlash * (0.35 + fres*0.8);
  float dist = length(cameraPosition - vWorldPos);
  float fog = 1.0 - exp(-dist * uFogDensity);
  water = mix(water, uFogColor + uFlashColor*uFlash*0.4, clamp(fog,0.0,1.0));
  gl_FragColor = vec4(water, 1.0);
}\`;

const RAIN_VERT = \`
uniform float uTime; uniform float uFall; uniform vec2 uWind; uniform float uTop; uniform float uSize;
attribute float aSeed;
void main(){
  vec3 p = position;
  float span = uTop * 2.0;
  float fall = mod(uTime*uFall + aSeed*span, span);
  p.y = uTop - fall;
  float t = (uTop - p.y);
  p.x += uWind.x * t * 0.004;
  p.z += uWind.y * t * 0.004;
  vec4 mv = modelViewMatrix * vec4(p,1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = uSize * (260.0 / max(-mv.z, 1.0));
}\`;

const RAIN_FRAG = \`
precision highp float;
uniform float uFlash; uniform vec3 uRainColor;
void main(){
  vec2 c = gl_PointCoord - 0.5;
  float d = length(vec2(c.x*3.0, c.y*0.5));
  if(d>0.5) discard;
  float a = (0.03 + uFlash*0.7) * smoothstep(0.5,0.0,d);
  gl_FragColor = vec4(uRainColor + uFlash*0.6, a);
}\`;

interface OceanNightHeroProps {
  eyebrow?: string; title?: string; subtitle?: string;
  waveHeight?: number; windSpeed?: number; windDir?: number;
  rainCount?: number; rainFall?: number;
  moonAzimuth?: number; moonElevation?: number; moonSize?: number; moonColor?: string;
  lightMin?: number; lightMax?: number; flashColor?: string; clouds?: number;
  deepColor?: string; shallowColor?: string; fogColor?: string; fogDensity?: number; exposure?: number;
  accent?: string; bg?: string; fg?: string;
}

const col = (hex: string) => new THREE.Color(hex);

/** AAA-inspired ocean night scene: Gerstner ocean, glowing moon + halo, GPU rain
 *  that lights up on lightning, moving moon reflection & rain ripples. */
export default function OceanNightHero({
  eyebrow = "Nightfall at sea",
  title = "The Ocean Remembers the Light",
  subtitle = "A calm, endless sea beneath a cold moon — until lightning wakes every falling drop.",
  waveHeight = 2.2, windSpeed = 1, windDir = 35,
  rainCount = 6000, rainFall = 120,
  moonAzimuth = 20, moonElevation = 24, moonSize = 26, moonColor = "#bfd8ff",
  lightMin = 8, lightMax = 20, flashColor = "#e8f0ff", clouds = 0.5,
  deepColor = "#04121f", shallowColor = "#0d3550", fogColor = "#0a1622", fogDensity = 0.0016, exposure = 0.95,
  accent = "#bfd8ff", bg = "#03070d", fg = "#ffffff",
}: OceanNightHeroProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const params = useRef<any>({});
  params.current = { waveHeight, windSpeed, windDir, rainCount, rainFall, moonAzimuth, moonElevation, moonSize, moonColor, lightMin, lightMax, flashColor, clouds, deepColor, shallowColor, fogColor, fogDensity, exposure };

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = params.current.exposure;
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const scene = new THREE.Scene();
    const skyBase = col(bg);
    scene.background = skyBase.clone();
    const camera = new THREE.PerspectiveCamera(55, 1, 0.5, 6000);
    camera.position.set(0, 8, 40);

    const moonDir = new THREE.Vector3();
    const moonPos = new THREE.Vector3();
    const setMoon = () => {
      const az = THREE.MathUtils.degToRad(params.current.moonAzimuth);
      const el = THREE.MathUtils.degToRad(params.current.moonElevation);
      moonDir.set(Math.cos(el) * Math.sin(az), Math.sin(el), -Math.cos(el) * Math.cos(az)).normalize();
      moonPos.copy(moonDir).multiplyScalar(1400);
    };
    setMoon();

    const oceanGeo = new THREE.PlaneGeometry(6000, 6000, 220, 220);
    oceanGeo.rotateX(-Math.PI / 2);
    const ripArr = Array.from({ length: 24 }, () => new THREE.Vector3());
    const oceanMat = new THREE.ShaderMaterial({
      vertexShader: OCEAN_VERT, fragmentShader: OCEAN_FRAG,
      uniforms: {
        uTime: { value: 0 }, uWaveHeight: { value: waveHeight }, uWind: { value: new THREE.Vector2() },
        uMoonPos: { value: moonPos }, uMoonColor: { value: col(moonColor) },
        uDeep: { value: col(deepColor) }, uShallow: { value: col(shallowColor) },
        uFlash: { value: 0 }, uFlashColor: { value: col(flashColor) },
        uFogColor: { value: col(fogColor) }, uFogDensity: { value: fogDensity },
        uRip: { value: ripArr }, uRipCount: { value: 0 },
      },
    });
    scene.add(new THREE.Mesh(oceanGeo, oceanMat));

    const moonMesh = new THREE.Mesh(
      new THREE.SphereGeometry(1, 64, 64),
      new THREE.MeshStandardMaterial({ color: col(moonColor), emissive: col(moonColor), emissiveIntensity: 0.9, roughness: 1 })
    );
    scene.add(moonMesh);
    const dir = new THREE.DirectionalLight(col(moonColor), 1.2);
    scene.add(dir);
    scene.add(new THREE.AmbientLight(col(moonColor), 0.15));
    const hc = document.createElement("canvas"); hc.width = hc.height = 256;
    const hg = hc.getContext("2d")!;
    const grd = hg.createRadialGradient(128, 128, 0, 128, 128, 128);
    grd.addColorStop(0, "rgba(255,255,255,0.9)"); grd.addColorStop(0.25, "rgba(200,220,255,0.5)"); grd.addColorStop(1, "rgba(200,220,255,0)");
    hg.fillStyle = grd; hg.fillRect(0, 0, 256, 256);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(hc), color: col(moonColor), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    scene.add(halo);

    const cc = document.createElement("canvas"); cc.width = cc.height = 256;
    const cg = cc.getContext("2d")!;
    for (let i = 0; i < 7; i++) {
      const x = 60 + Math.random() * 136, y = 90 + Math.random() * 76, r = 40 + Math.random() * 60;
      const gr = cg.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, "rgba(255,255,255,0.5)"); gr.addColorStop(1, "rgba(255,255,255,0)");
      cg.fillStyle = gr; cg.beginPath(); cg.arc(x, y, r, 0, Math.PI * 2); cg.fill();
    }
    const cloudTex = new THREE.CanvasTexture(cc);
    const cloudDark = new THREE.Color("#0b1220");
    const cloudSprites: THREE.Sprite[] = [];
    for (let i = 0; i < 14; i++) {
      const m = new THREE.SpriteMaterial({ map: cloudTex, transparent: true, depthWrite: false, opacity: 0 });
      const sp = new THREE.Sprite(m);
      sp.position.set((Math.random() - 0.5) * 2400, 90 + Math.random() * 150, -400 - Math.random() * 1400);
      const s = 300 + Math.random() * 500; sp.scale.set(s * 1.8, s, 1);
      (sp as any).ud = { o: 0.5 + Math.random() * 0.5, drift: (Math.random() - 0.5) * 6 };
      cloudSprites.push(sp); scene.add(sp);
    }

    let rainPoints: THREE.Points | undefined;
    const buildRain = (count: number) => {
      if (rainPoints) { scene.remove(rainPoints); (rainPoints.geometry as THREE.BufferGeometry).dispose(); }
      const g = new THREE.BufferGeometry();
      const pos = new Float32Array(count * 3);
      const seed = new Float32Array(count);
      for (let i = 0; i < count; i++) {
        pos[i * 3] = (Math.random() - 0.5) * 700;
        pos[i * 3 + 1] = Math.random() * 300;
        pos[i * 3 + 2] = (Math.random() - 0.5) * 700 + 40;
        seed[i] = Math.random();
      }
      g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      g.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
      rainPoints = new THREE.Points(g, rainMat);
      rainPoints.frustumCulled = false;
      scene.add(rainPoints);
    };
    const rainMat = new THREE.ShaderMaterial({
      vertexShader: RAIN_VERT, fragmentShader: RAIN_FRAG, transparent: true, depthWrite: false,
      uniforms: { uTime: { value: 0 }, uFall: { value: rainFall }, uWind: { value: new THREE.Vector2() }, uTop: { value: 300 }, uSize: { value: 2.2 }, uFlash: { value: 0 }, uRainColor: { value: new THREE.Color(0.55, 0.62, 0.72) } },
    });
    let curCount = Math.min(20000, Math.max(0, Math.round(rainCount)));
    buildRain(curCount);

    let flash = 0, nextStrike = params.current.lightMin, sinceStrike = 0;
    const ripples: { x: number; z: number; age: number }[] = [];
    let ripAccum = 0;

    const resize = () => {
      const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1;
      renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const clock = new THREE.Clock();
    const flashCol = new THREE.Color(flashColor);
    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, clock.getDelta());
      const t = clock.elapsedTime;
      const P = params.current;
      renderer.toneMappingExposure = P.exposure;

      const wr = THREE.MathUtils.degToRad(P.windDir);
      const wind = new THREE.Vector2(Math.cos(wr), Math.sin(wr)).multiplyScalar(P.windSpeed);

      const want = Math.min(20000, Math.max(0, Math.round(P.rainCount)));
      if (want !== curCount) { curCount = want; buildRain(curCount); }

      setMoon();
      const R = Math.max(4, P.moonSize);
      moonMesh.position.copy(moonPos); moonMesh.scale.setScalar(R);
      halo.position.copy(moonPos); halo.scale.setScalar(R * 6);
      dir.position.copy(moonPos); dir.color.set(P.moonColor);
      const mm = moonMesh.material as THREE.MeshStandardMaterial; mm.color.set(P.moonColor); mm.emissive.set(P.moonColor);

      sinceStrike += dt;
      if (sinceStrike >= nextStrike) { flash = 0.6 + Math.random() * 0.4; sinceStrike = 0; nextStrike = P.lightMin + Math.random() * Math.max(0.1, P.lightMax - P.lightMin); }
      flash = Math.max(0, flash - dt * 3.0);
      scene.background = skyBase.clone().lerp(flashCol.set(P.flashColor), flash * 0.5);

      const cloudAmt = P.clouds ?? 0;
      for (const sp of cloudSprites) {
        const ud = (sp as any).ud;
        const m = sp.material as THREE.SpriteMaterial;
        m.color.copy(cloudDark).lerp(flashCol, flash * 0.85);
        m.opacity = cloudAmt * (0.22 + flash * 0.6) * ud.o;
        sp.position.x += ud.drift * dt * (0.4 + P.windSpeed);
        if (sp.position.x > 1300) sp.position.x = -1300; else if (sp.position.x < -1300) sp.position.x = 1300;
      }

      ripAccum += dt * (10 + curCount * 0.002);
      while (ripAccum >= 1) { ripAccum -= 1; if (ripples.length < 24) ripples.push({ x: (Math.random() - 0.5) * 400, z: (Math.random() - 0.5) * 300 + 30, age: 0 }); }
      for (let i = ripples.length - 1; i >= 0; i--) { ripples[i].age += dt * 0.6; if (ripples[i].age >= 1) ripples.splice(i, 1); }
      for (let i = 0; i < 24; i++) { const r = ripples[i]; ripArr[i].set(r ? r.x : 0, r ? r.z : 0, r ? r.age : 1); }

      oceanMat.uniforms.uTime.value = t;
      oceanMat.uniforms.uWaveHeight.value = P.waveHeight;
      oceanMat.uniforms.uWind.value.copy(wind);
      oceanMat.uniforms.uMoonColor.value.set(P.moonColor);
      oceanMat.uniforms.uDeep.value.set(P.deepColor);
      oceanMat.uniforms.uShallow.value.set(P.shallowColor);
      oceanMat.uniforms.uFogColor.value.set(P.fogColor);
      oceanMat.uniforms.uFogDensity.value = P.fogDensity;
      oceanMat.uniforms.uFlash.value = flash;
      oceanMat.uniforms.uFlashColor.value.set(P.flashColor);
      oceanMat.uniforms.uRipCount.value = Math.min(24, ripples.length);
      rainMat.uniforms.uTime.value = t;
      rainMat.uniforms.uFall.value = P.rainFall;
      rainMat.uniforms.uWind.value.copy(wind);
      rainMat.uniforms.uFlash.value = flash;

      camera.position.y = 8 + Math.sin(t * 0.35) * 1.4;
      camera.position.x = Math.sin(t * 0.18) * 3;
      camera.rotation.z = Math.sin(t * 0.22) * 0.012;
      camera.lookAt(moonPos.x * 0.15, 6, -400);

      renderer.render(scene, camera);
    };
    tick();

    return () => {
      cancelAnimationFrame(raf); ro.disconnect();
      oceanGeo.dispose(); oceanMat.dispose(); rainMat.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <section className="relative flex min-h-screen w-full items-center justify-center overflow-hidden" style={{ background: bg, color: fg }}>
      <canvas ref={ref} className="pointer-events-none absolute inset-0 z-0 h-full w-full" />
      <div className="relative z-10 mx-auto max-w-3xl px-6 text-center" style={{ marginBottom: "26vh" }}>
        <div className="mb-4 text-xs font-medium uppercase tracking-[0.3em]" style={{ color: accent }}>{eyebrow}</div>
        <h1 className="font-semibold leading-[1.05] tracking-tight" style={{ fontSize: "clamp(2.5rem, 7vw, 5rem)", textShadow: \`0 0 50px \${accent}66\` }}>{title}</h1>
        <p className="mx-auto mt-5 max-w-xl leading-relaxed" style={{ color: \`\${fg}b3\` }}>{subtitle}</p>
      </div>
    </section>
  );
}
`;

const campfireSceneComponent = `"use client";
import { useEffect, useRef } from "react";
import * as THREE from "three";

const FIRE_VERT = \`varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }\`;
const FIRE_FRAG = \`
precision highp float;
uniform float uTime; uniform float uIntensity; uniform float uSeed; uniform vec3 uColor;
varying vec2 vUv;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
float noise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.0-2.0*f);
  float a=hash(i),b=hash(i+vec2(1.0,0.0)),c=hash(i+vec2(0.0,1.0)),d=hash(i+vec2(1.0,1.0));
  return mix(mix(a,b,f.x),mix(c,d,f.x),f.y); }
float fbm(vec2 p){ float v=0.0,a=0.5; for(int i=0;i<5;i++){ v+=a*noise(p); p*=2.03; a*=0.5; } return v; }
void main(){
  vec2 uv = vUv;
  float sway = (fbm(vec2(uv.y*2.0 - uTime*1.5 + uSeed*7.0, uSeed)) - 0.5) * 0.3 * uv.y;
  uv.x += sway;
  float taper = 1.0 - uv.y*0.72;
  float dx = abs(uv.x-0.5)*2.0;
  float bodyMask = smoothstep(taper, taper-0.42, dx);
  float n1 = fbm(vec2(uv.x*3.0 + uSeed*13.0, uv.y*4.0 - uTime*(2.4+uIntensity)));
  float n2 = fbm(vec2(uv.x*7.0 - uSeed*9.0,  uv.y*9.0 - uTime*(4.2+uIntensity*1.4)));
  float turb = n1*0.72 + n2*0.34;
  float flame = bodyMask*(0.28+turb)*(0.6+uIntensity*0.5);
  flame *= smoothstep(0.0,0.09,uv.y);
  flame *= smoothstep(1.0,0.5,uv.y);
  float f = smoothstep(0.2,0.82,flame);
  vec3 c = mix(vec3(0.35,0.01,0.0), vec3(0.9,0.13,0.0), smoothstep(0.0,0.35,f));
  c = mix(c, uColor, smoothstep(0.25,0.62,f));
  c = mix(c, vec3(1.0,0.8,0.32), smoothstep(0.58,0.92,f));
  c = mix(c, vec3(1.0,0.97,0.86), smoothstep(0.85,1.0,f)*(1.0-uv.y*1.1));
  gl_FragColor = vec4(c*(0.85+uIntensity*0.6), clamp(f*1.35,0.0,1.0));
}\`;

const FLAMES = [
  { w: 1.7, h: 1.05, x: 0, y: 0, z: 0, s: 0.1 },
  { w: 1.9, h: 0.5, x: 0, y: -0.02, z: 0, s: 0.55 },
  { w: 1.05, h: 0.85, x: -0.34, y: 0.05, z: 0.06, s: 0.4 },
  { w: 1.0, h: 0.9, x: 0.36, y: 0.05, z: -0.06, s: 0.72 },
  { w: 0.6, h: 0.7, x: -0.15, y: 0.42, z: 0.1, s: 0.25 },
  { w: 0.55, h: 0.75, x: 0.22, y: 0.48, z: -0.1, s: 0.9 },
];

interface CampfireSceneProps {
  eyebrow?: string; title?: string; subtitle?: string;
  fireIntensity?: number; flameHeight?: number; emberAmount?: number; scatter?: number;
  fireColor?: string; rockColor?: string; exposure?: number;
  accent?: string; bg?: string; fg?: string;
}
const col = (hex: string) => new THREE.Color(hex);

/** Night campfire ringed by rocks: cinematic multi-branch GLSL flames, a
 *  flickering fire light warming the stones, and rising ember particles. */
export default function CampfireScene({
  eyebrow = "After Dark",
  title = "Gather by the Fire",
  subtitle = "Embers spiral into the night while the flames throw warm light across the stones.",
  fireIntensity = 1.2, flameHeight = 1.6, emberAmount = 0.7, scatter = 0.3,
  fireColor = "#ff7a1a", rockColor = "#3a3634", exposure = 1.05,
  accent = "#ffb066", bg = "#080606", fg = "#ffffff",
}: CampfireSceneProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const params = useRef<any>({});
  params.current = { fireIntensity, flameHeight, emberAmount, scatter, fireColor, rockColor, exposure, bg };

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const scene = new THREE.Scene();
    scene.background = col(bg);
    scene.fog = new THREE.FogExp2(col(bg), 0.02);
    const camera = new THREE.PerspectiveCamera(52, 1, 0.1, 400);
    camera.position.set(0, 2.4, 8.5);

    scene.add(new THREE.AmbientLight(0x22304a, 0.4));
    const moon = new THREE.DirectionalLight(0x4a5b80, 0.35); moon.position.set(-6, 10, -4); scene.add(moon);
    const fireLight = new THREE.PointLight(col(fireColor), 6, 40, 2); fireLight.position.set(0, 1.1, 0); scene.add(fireLight);

    const ground = new THREE.Mesh(new THREE.CircleGeometry(60, 48), new THREE.MeshStandardMaterial({ color: col(rockColor).multiplyScalar(0.35), roughness: 1 }));
    ground.rotation.x = -Math.PI / 2; ground.position.y = -0.02; scene.add(ground);

    const rockMat = new THREE.MeshStandardMaterial({ color: col(rockColor), roughness: 0.9, flatShading: true });
    for (let i = 0; i < 11; i++) {
      const a = (i / 11) * Math.PI * 2 + Math.random() * 0.3; const r = 2.0 + Math.random() * 0.5;
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.35 + Math.random() * 0.5, 0), rockMat);
      rock.position.set(Math.cos(a) * r, 0.1 + Math.random() * 0.2, Math.sin(a) * r);
      rock.rotation.set(Math.random(), Math.random(), Math.random()); rock.scale.y = 0.7 + Math.random() * 0.5; scene.add(rock);
    }
    const logMat = new THREE.MeshStandardMaterial({ color: 0x2a1c12, roughness: 1 });
    for (let i = 0; i < 4; i++) { const log = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 1.8, 8), logMat); log.position.set(0, 0.12, 0); log.rotation.set(Math.PI / 2, 0, (i / 4) * Math.PI); scene.add(log); }

    const flames: { mesh: THREE.Mesh; mat: THREE.ShaderMaterial; cfg: (typeof FLAMES)[number] }[] = [];
    for (const cfg of FLAMES) {
      const geo = new THREE.PlaneGeometry(cfg.w, 1); geo.translate(0, 0.5, 0);
      const mat = new THREE.ShaderMaterial({ vertexShader: FIRE_VERT, fragmentShader: FIRE_FRAG, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uTime: { value: 0 }, uIntensity: { value: fireIntensity }, uSeed: { value: cfg.s }, uColor: { value: col(fireColor) } } });
      const m = new THREE.Mesh(geo, mat); scene.add(m); flames.push({ mesh: m, mat, cfg });
    }

    const emberMat = new THREE.PointsMaterial({ color: col(fireColor), size: 0.06, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false });
    const EMBERS = 220; const eg = new THREE.BufferGeometry(); const ep = new Float32Array(EMBERS * 3); const ev = new Float32Array(EMBERS); const evx = new Float32Array(EMBERS); const evz = new Float32Array(EMBERS);
    const seedEmber = (i: number) => { ep[i * 3] = (Math.random() - 0.5) * 0.6; ep[i * 3 + 1] = Math.random() * 0.4; ep[i * 3 + 2] = (Math.random() - 0.5) * 0.6; ev[i] = 0.6 + Math.random() * 1.4; const a = Math.random() * Math.PI * 2; const sp = 0.3 + Math.random() * 1.2; evx[i] = Math.cos(a) * sp; evz[i] = Math.sin(a) * sp; };
    for (let i = 0; i < EMBERS; i++) seedEmber(i);
    eg.setAttribute("position", new THREE.BufferAttribute(ep, 3));
    const embers = new THREE.Points(eg, emberMat); scene.add(embers);

    const resize = () => { const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const clock = new THREE.Clock();
    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, clock.getDelta());
      const t = clock.elapsedTime;
      const P = params.current;
      renderer.toneMappingExposure = P.exposure;
      (scene.background as THREE.Color).set(P.bg); (scene.fog as THREE.FogExp2).color.set(P.bg);
      const flick = 0.75 + Math.sin(t * 18) * 0.08 + Math.sin(t * 7.3) * 0.1 + Math.random() * 0.06;
      const I = P.fireIntensity * flick;

      for (const fl of flames) {
        fl.mat.uniforms.uTime.value = t; fl.mat.uniforms.uColor.value.set(P.fireColor);
        fl.mat.uniforms.uIntensity.value = P.fireIntensity * (0.85 + Math.sin(t * (9 + fl.cfg.s * 6) + fl.cfg.s * 10) * 0.12);
        fl.mesh.scale.set(1, fl.cfg.h * P.flameHeight * 2.4, 1);
        fl.mesh.position.set(fl.cfg.x, fl.cfg.y + 0.1, fl.cfg.z);
        fl.mesh.rotation.y = Math.atan2(camera.position.x - fl.mesh.position.x, camera.position.z - fl.mesh.position.z);
      }
      fireLight.color.set(P.fireColor); fireLight.intensity = 5 * I + 1; fireLight.position.set(Math.sin(t * 9) * 0.1, 1.1 + Math.sin(t * 12) * 0.1, Math.cos(t * 8) * 0.1);

      const pa = embers.geometry.attributes.position.array as Float32Array;
      const nE = Math.round(EMBERS * P.emberAmount);
      for (let i = 0; i < EMBERS; i++) {
        if (i < nE) { const sc = P.scatter ?? 0; pa[i * 3 + 1] += ev[i] * dt * (0.8 + P.fireIntensity * 0.4); pa[i * 3] += (Math.sin(t * 3 + i) * 0.2 + evx[i] * sc * 2.2) * dt; pa[i * 3 + 2] += evz[i] * sc * 2.2 * dt; if (pa[i * 3 + 1] > 4.5 || Math.abs(pa[i * 3]) > 6 || Math.abs(pa[i * 3 + 2]) > 6) seedEmber(i); }
        else { pa[i * 3 + 1] = -10; }
      }
      embers.geometry.attributes.position.needsUpdate = true;
      (embers.material as THREE.PointsMaterial).color.set(P.fireColor); (embers.material as THREE.PointsMaterial).opacity = 0.5 + I * 0.3;

      camera.position.x = Math.sin(t * 0.15) * 0.6; camera.position.y = 2.4 + Math.sin(t * 0.3) * 0.15;
      camera.lookAt(0, 1.3, 0);
      renderer.render(scene, camera);
    };
    tick();

    return () => { cancelAnimationFrame(raf); ro.disconnect(); for (const fl of flames) fl.mat.dispose(); eg.dispose(); renderer.dispose(); };
  }, []);

  return (
    <section className="relative flex min-h-screen w-full items-center justify-center overflow-hidden" style={{ background: bg, color: fg }}>
      <canvas ref={ref} className="pointer-events-none absolute inset-0 z-0 h-full w-full" />
      <div className="relative z-10 mx-auto max-w-3xl px-6 text-center" style={{ marginBottom: "30vh" }}>
        <div className="mb-4 text-xs font-medium uppercase tracking-[0.3em]" style={{ color: accent }}>{eyebrow}</div>
        <h1 className="font-semibold leading-[1.05] tracking-tight" style={{ fontSize: "clamp(2.5rem, 7vw, 5rem)", textShadow: \`0 0 40px \${accent}66\` }}>{title}</h1>
        <p className="mx-auto mt-5 max-w-xl leading-relaxed" style={{ color: \`\${fg}cc\` }}>{subtitle}</p>
      </div>
    </section>
  );
}
`;

const fireWallSceneComponent = `"use client";
import { useEffect, useRef } from "react";
import * as THREE from "three";

const FIRE_VERT = \`varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }\`;
const FIRE_FRAG = \`
precision highp float;
uniform float uTime; uniform float uIntensity; uniform float uSeed; uniform vec3 uColor;
varying vec2 vUv;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
float noise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.0-2.0*f);
  float a=hash(i),b=hash(i+vec2(1.0,0.0)),c=hash(i+vec2(0.0,1.0)),d=hash(i+vec2(1.0,1.0));
  return mix(mix(a,b,f.x),mix(c,d,f.x),f.y); }
float fbm(vec2 p){ float v=0.0,a=0.5; for(int i=0;i<5;i++){ v+=a*noise(p); p*=2.03; a*=0.5; } return v; }
void main(){
  vec2 uv = vUv;
  float sway = (fbm(vec2(uv.y*2.0 - uTime*1.5 + uSeed*7.0, uSeed)) - 0.5) * 0.3 * uv.y;
  uv.x += sway;
  float taper = 1.0 - uv.y*0.72; float dx = abs(uv.x-0.5)*2.0;
  float bodyMask = smoothstep(taper, taper-0.42, dx);
  float n1 = fbm(vec2(uv.x*3.0 + uSeed*13.0, uv.y*4.0 - uTime*(2.4+uIntensity)));
  float n2 = fbm(vec2(uv.x*7.0 - uSeed*9.0,  uv.y*9.0 - uTime*(4.2+uIntensity*1.4)));
  float turb = n1*0.72 + n2*0.34;
  float flame = bodyMask*(0.28+turb)*(0.6+uIntensity*0.5);
  flame *= smoothstep(0.0,0.09,uv.y); flame *= smoothstep(1.0,0.5,uv.y);
  float f = smoothstep(0.2,0.82,flame);
  vec3 c = mix(vec3(0.35,0.01,0.0), vec3(0.9,0.13,0.0), smoothstep(0.0,0.35,f));
  c = mix(c, uColor, smoothstep(0.25,0.62,f));
  c = mix(c, vec3(1.0,0.8,0.32), smoothstep(0.58,0.92,f));
  c = mix(c, vec3(1.0,0.97,0.86), smoothstep(0.85,1.0,f)*(1.0-uv.y*1.1));
  gl_FragColor = vec4(c*(0.85+uIntensity*0.6), clamp(f*1.35,0.0,1.0));
}\`;

const FLAMES = [
  { w: 1.9, h: 1.15, x: 0, y: 0, z: 0, s: 0.1 },
  { w: 2.1, h: 0.55, x: 0, y: -0.02, z: 0, s: 0.55 },
  { w: 1.15, h: 0.95, x: -0.42, y: 0.05, z: 0.06, s: 0.4 },
  { w: 1.1, h: 1.0, x: 0.44, y: 0.05, z: -0.06, s: 0.72 },
  { w: 0.7, h: 0.8, x: -0.2, y: 0.5, z: 0.1, s: 0.25 },
  { w: 0.65, h: 0.85, x: 0.26, y: 0.55, z: -0.1, s: 0.9 },
];

function rockNoise(g: CanvasRenderingContext2D, base: string, bump: boolean) {
  g.fillStyle = bump ? "#808080" : base; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 5000; i++) {
    const x = Math.random() * 1024, y = Math.random() * 1024, r = 1 + Math.random() * 6, v = Math.random();
    g.fillStyle = bump ? \`rgba(\${(v * 255) | 0},\${(v * 255) | 0},\${(v * 255) | 0},0.5)\` : \`rgba(0,0,0,\${0.05 + v * 0.14})\`;
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  }
  g.strokeStyle = bump ? "rgba(30,30,30,0.7)" : "rgba(0,0,0,0.4)"; g.lineWidth = bump ? 6 : 3;
  for (let i = 0; i < 30; i++) { g.beginPath(); const y = Math.random() * 1024; g.moveTo(0, y); for (let x = 0; x <= 1024; x += 64) g.lineTo(x, y + (Math.random() - 0.5) * 46); g.stroke(); }
}
function drawEngraved(g: CanvasRenderingContext2D, txt: string, bump: boolean, textColor: string) {
  const lines = txt.split("|").map((s) => s.trim()).filter(Boolean);
  if (!lines.length) return;
  g.textAlign = "center"; g.textBaseline = "middle";
  const lh = 1024 / (lines.length + 1);
  lines.forEach((l, i) => {
    const fs = Math.min(230, 1400 / Math.max(4, l.length)) + 40; g.font = \`800 \${fs}px Georgia, serif\`;
    const y = lh * (i + 1);
    if (bump) {
      g.fillStyle = "rgba(235,235,235,0.9)"; g.fillText(l, 514, y + 3);
      g.fillStyle = "rgba(20,20,20,1)"; g.fillText(l, 512, y);
    } else {
      const c = new THREE.Color(textColor).multiplyScalar(0.35);
      g.fillStyle = "rgba(255,255,255,0.10)"; g.fillText(l, 512, y - 2);
      g.fillStyle = \`rgb(\${(c.r * 255) | 0},\${(c.g * 255) | 0},\${(c.b * 255) | 0})\`; g.fillText(l, 512, y);
    }
  });
}

interface FireWallSceneProps {
  eyebrow?: string; title?: string; subtitle?: string;
  wallText?: string;
  fireIntensity?: number; flicker?: number; scatter?: number; fireColor?: string; wallColor?: string; textColor?: string; exposure?: number;
  accent?: string; bg?: string; fg?: string;
}
const col = (hex: string) => new THREE.Color(hex);

/** Visible uneven rock wall with text ENGRAVED into the stone (baked into the
 *  bump map). A ground campfire of multi-branch flames gusts randomly, its light,
 *  reflections and moving shadows revealing the carved letters as it flares. */
export default function FireWallScene({
  eyebrow = "Firelight",
  title = "Written in the Stone",
  subtitle = "Letters carved into the rock catch the firelight — deepening as the flames flare, softening as they settle.",
  wallText = "STAY WILD | KEEP THE FIRE",
  fireIntensity = 1.4, flicker = 1, scatter = 0.3, fireColor = "#ff7a1a", wallColor = "#6a5d4e", textColor = "#c9b48c", exposure = 1.05,
  accent = "#ffb066", bg = "#0b0806", fg = "#ffffff",
}: FireWallSceneProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const params = useRef<any>({});
  params.current = { wallText, fireIntensity, flicker, scatter, fireColor, wallColor, textColor, exposure, bg };

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const scene = new THREE.Scene();
    scene.background = col(bg);
    scene.fog = new THREE.FogExp2(col(bg), 0.028);
    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 400);
    camera.position.set(0, 2.4, 9.5);

    scene.add(new THREE.AmbientLight(0x2b2a30, 0.55));
    const fill = new THREE.DirectionalLight(0x40506e, 0.35); fill.position.set(-4, 8, 6); scene.add(fill);
    const fireLight = new THREE.PointLight(col(fireColor), 8, 60, 2);
    fireLight.position.set(0, 1.4, 2.4); fireLight.castShadow = true;
    fireLight.shadow.mapSize.set(1024, 1024); fireLight.shadow.bias = -0.002; scene.add(fireLight);

    const wallGeo = new THREE.PlaneGeometry(30, 16, 200, 110);
    const wp = wallGeo.attributes.position as THREE.BufferAttribute;
    const rn = (x: number, y: number) => Math.sin(x * 0.6) * Math.cos(y * 0.7) + Math.sin(x * 1.7 + y) * 0.5 + Math.sin(y * 2.3) * 0.3;
    for (let i = 0; i < wp.count; i++) { const x = wp.getX(i), y = wp.getY(i); wp.setZ(i, rn(x, y) * 0.55 + (Math.random() - 0.5) * 0.14); }
    wallGeo.computeVertexNormals();

    let albedoTex: THREE.CanvasTexture, bumpTex: THREE.CanvasTexture;
    const buildWall = (txt: string, tcolor: string, base: string) => {
      const ac = document.createElement("canvas"); ac.width = ac.height = 1024; const ag = ac.getContext("2d")!;
      rockNoise(ag, base, false); drawEngraved(ag, txt, false, tcolor);
      const bcv = document.createElement("canvas"); bcv.width = bcv.height = 1024; const bgc = bcv.getContext("2d")!;
      rockNoise(bgc, base, true); drawEngraved(bgc, txt, true, tcolor);
      return { a: new THREE.CanvasTexture(ac), b: new THREE.CanvasTexture(bcv) };
    };
    const built = buildWall(wallText, textColor, wallColor);
    albedoTex = built.a; bumpTex = built.b;
    const wallMat = new THREE.MeshStandardMaterial({ color: 0xffffff, map: albedoTex, bumpMap: bumpTex, bumpScale: 1.0, roughness: 0.92, metalness: 0 });
    const wall = new THREE.Mesh(wallGeo, wallMat); wall.position.set(0, 5, -6); wall.receiveShadow = true; scene.add(wall);
    let lastKey = wallText + textColor + wallColor;

    const ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), new THREE.MeshStandardMaterial({ color: col(wallColor).multiplyScalar(0.45), roughness: 1 }));
    ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);

    const logs = new THREE.Group();
    const logMat = new THREE.MeshStandardMaterial({ color: 0x2a1c12, roughness: 1 });
    for (let i = 0; i < 5; i++) { const log = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 2.1, 8), logMat); log.position.set(0, 0.17, 2.4); log.rotation.set(Math.PI / 2, 0, (i / 5) * Math.PI); log.castShadow = true; logs.add(log); }
    const stoneMat = new THREE.MeshStandardMaterial({ color: col(wallColor), roughness: 0.9, flatShading: true });
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; const s = new THREE.Mesh(new THREE.DodecahedronGeometry(0.32 + Math.random() * 0.28, 0), stoneMat); s.position.set(Math.cos(a) * 1.5, 0.16, 2.4 + Math.sin(a) * 1.05); s.castShadow = true; logs.add(s); }
    scene.add(logs);

    const flames: { mesh: THREE.Mesh; mat: THREE.ShaderMaterial; cfg: (typeof FLAMES)[number] }[] = [];
    for (const cfg of FLAMES) {
      const geo = new THREE.PlaneGeometry(cfg.w, 1); geo.translate(0, 0.5, 0);
      const mat = new THREE.ShaderMaterial({ vertexShader: FIRE_VERT, fragmentShader: FIRE_FRAG, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uTime: { value: 0 }, uIntensity: { value: fireIntensity }, uSeed: { value: cfg.s }, uColor: { value: col(fireColor) } } });
      const m = new THREE.Mesh(geo, mat); scene.add(m); flames.push({ mesh: m, mat, cfg });
    }
    const emberMat = new THREE.PointsMaterial({ color: col(fireColor), size: 0.07, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false });
    const EMB = 200; const eGeo = new THREE.BufferGeometry(); const eP = new Float32Array(EMB * 3); const eV = new Float32Array(EMB);
    const eVx = new Float32Array(EMB); const eVz = new Float32Array(EMB);
    const seed = (i: number) => { eP[i * 3] = (Math.random() - 0.5) * 0.7; eP[i * 3 + 1] = 0.4 + Math.random() * 0.5; eP[i * 3 + 2] = 2.4 + (Math.random() - 0.5) * 0.7; eV[i] = 0.7 + Math.random() * 1.5; const a = Math.random() * Math.PI * 2; const sp = 0.3 + Math.random() * 1.2; eVx[i] = Math.cos(a) * sp; eVz[i] = Math.sin(a) * sp; };
    for (let i = 0; i < EMB; i++) seed(i);
    eGeo.setAttribute("position", new THREE.BufferAttribute(eP, 3));
    const embers = new THREE.Points(eGeo, emberMat); scene.add(embers);

    const resize = () => { const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const clock = new THREE.Clock();
    let cur = fireIntensity, target = fireIntensity, gust = 0;
    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, clock.getDelta());
      const t = clock.elapsedTime;
      const P = params.current;
      renderer.toneMappingExposure = P.exposure;
      (scene.background as THREE.Color).set(P.bg); (scene.fog as THREE.FogExp2).color.set(P.bg);

      const key = P.wallText + P.textColor + P.wallColor;
      if (key !== lastKey) { lastKey = key; albedoTex.dispose(); bumpTex.dispose(); const nb = buildWall(P.wallText, P.textColor, P.wallColor); albedoTex = nb.a; bumpTex = nb.b; wallMat.map = albedoTex; wallMat.bumpMap = bumpTex; wallMat.needsUpdate = true; }

      gust -= dt; if (gust <= 0) { target = P.fireIntensity * (0.55 + Math.random() * 1.05); gust = 0.6 + Math.random() * 2.2; }
      cur += (target - cur) * dt * 3;
      const fast = Math.sin(t * 20) * 0.06 + Math.sin(t * 9.1) * 0.08 + Math.random() * 0.05 * P.flicker;
      const I = Math.max(0.05, cur + fast * P.flicker);

      for (const fl of flames) {
        fl.mat.uniforms.uTime.value = t; fl.mat.uniforms.uColor.value.set(P.fireColor);
        fl.mat.uniforms.uIntensity.value = I * (0.85 + Math.sin(t * (9 + fl.cfg.s * 6) + fl.cfg.s * 10) * 0.14);
        fl.mesh.scale.set(1, fl.cfg.h * (2.0 + I * 0.7), 1);
        fl.mesh.position.set(fl.cfg.x, fl.cfg.y + 0.16, 2.4 + fl.cfg.z);
        fl.mesh.rotation.y = Math.atan2(camera.position.x - fl.mesh.position.x, camera.position.z - fl.mesh.position.z);
      }
      fireLight.color.set(P.fireColor); fireLight.intensity = 3 + I * 8; fireLight.position.set(Math.sin(t * 11) * 0.15, 1.4 + Math.sin(t * 13) * 0.12, 2.4 + Math.cos(t * 9) * 0.12);

      const pa = embers.geometry.attributes.position.array as Float32Array;
      const sc = P.scatter ?? 0;
      for (let i = 0; i < EMB; i++) { pa[i * 3 + 1] += eV[i] * dt * (0.8 + I * 0.4); pa[i * 3] += (Math.sin(t * 3 + i) * 0.2 + eVx[i] * sc * 2.2) * dt; pa[i * 3 + 2] += eVz[i] * sc * 2.2 * dt; if (pa[i * 3 + 1] > 5 || Math.abs(pa[i * 3]) > 6 || Math.abs(pa[i * 3 + 2] - 2.4) > 6) seed(i); }
      embers.geometry.attributes.position.needsUpdate = true;
      emberMat.color.set(P.fireColor); emberMat.opacity = 0.4 + Math.min(1, I) * 0.4;

      camera.position.x = Math.sin(t * 0.15) * 0.5; camera.position.y = 2.4 + Math.sin(t * 0.3) * 0.12;
      camera.lookAt(0, 3.6, -6);
      renderer.render(scene, camera);
    };
    tick();

    return () => { cancelAnimationFrame(raf); ro.disconnect(); wallGeo.dispose(); wallMat.dispose(); for (const fl of flames) fl.mat.dispose(); eGeo.dispose(); renderer.dispose(); };
  }, []);

  return (
    <section className="relative flex min-h-screen w-full items-end justify-center overflow-hidden" style={{ background: bg, color: fg }}>
      <canvas ref={ref} className="pointer-events-none absolute inset-0 z-0 h-full w-full" />
      <div className="relative z-10 mx-auto mb-[8vh] max-w-2xl px-6 text-center">
        <div className="mb-4 text-xs font-medium uppercase tracking-[0.3em]" style={{ color: accent }}>{eyebrow}</div>
        <h1 className="font-semibold leading-[1.05] tracking-tight" style={{ fontSize: "clamp(2rem, 5vw, 3.5rem)", textShadow: \`0 0 40px \${accent}66\` }}>{title}</h1>
        <p className="mx-auto mt-4 max-w-lg leading-relaxed" style={{ color: \`\${fg}cc\` }}>{subtitle}</p>
      </div>
    </section>
  );
}
`;



const lavaSceneComponent = `"use client";
import { useEffect, useRef } from "react";
import * as THREE from "three";

const NOISE = \`
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
float noise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.0-2.0*f);
  float a=hash(i),b=hash(i+vec2(1.0,0.0)),c=hash(i+vec2(0.0,1.0)),d=hash(i+vec2(1.0,1.0));
  return mix(mix(a,b,f.x),mix(c,d,f.x),f.y); }
float fbm(vec2 p){ float v=0.0,a=0.5; for(int i=0;i<5;i++){ v+=a*noise(p); p*=2.03; a*=0.5; } return v; }\`;

const LAVA_VERT = \`
\${NOISE}
uniform float uTime; varying vec3 vW; varying vec2 vUv;
void main(){ vUv = uv; vec3 pos = position;
  pos.y += (fbm(position.xz * 0.05 + uTime * 0.03) - 0.5) * 1.2;
  vec4 wp = modelMatrix * vec4(pos, 1.0); vW = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp; }\`;
const LAVA_FRAG = \`
precision highp float;
\${NOISE}
uniform float uTime; uniform float uIntensity; uniform float uFlow;
uniform vec3 uLava; uniform vec3 uCrust; uniform vec3 uFog; uniform float uFogDensity;
varying vec3 vW; varying vec2 vUv;
void main(){
  vec2 p = vW.xz * 0.06;
  vec2 warp = vec2(fbm(p + uTime * 0.05 * uFlow), fbm(p + vec2(5.2, 1.3) - uTime * 0.04 * uFlow));
  float crack = fbm(p + warp * 1.6 + uTime * 0.02 * uFlow);
  float molten = smoothstep(0.42, 0.6, crack);
  vec3 lava = mix(uLava, vec3(1.0, 0.85, 0.4), smoothstep(0.6, 0.85, crack));
  lava = mix(lava, vec3(1.0, 1.0, 0.9), smoothstep(0.82, 1.0, crack));
  vec3 c = mix(uCrust, lava, molten);
  c += lava * molten * uIntensity * 0.9;
  float dist = length(cameraPosition - vW);
  float fog = 1.0 - exp(-dist * uFogDensity);
  c = mix(c, uFog, clamp(fog, 0.0, 1.0));
  gl_FragColor = vec4(c, 1.0);
}\`;

const PART_VERT = \`uniform float uSize; attribute float aLife; varying float vLife;
void main(){ vLife = aLife; vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv; gl_PointSize = uSize * aLife * (260.0 / max(-mv.z, 1.0)); }\`;
const PART_FRAG = \`precision highp float; uniform vec3 uColor; varying float vLife;
void main(){ vec2 c = gl_PointCoord - 0.5; float d = length(c); if(d>0.5) discard;
  float a = smoothstep(0.5, 0.0, d) * vLife;
  vec3 col = mix(uColor, vec3(1.0,0.95,0.7), vLife*0.5);
  gl_FragColor = vec4(col, a); }\`;

interface LavaSceneProps {
  eyebrow?: string; title?: string; subtitle?: string;
  lavaIntensity?: number; flow?: number; bubbleRate?: number; particles?: number; scatter?: number;
  lavaColor?: string; crustColor?: string; exposure?: number;
  accent?: string; bg?: string; fg?: string;
}
const col = (hex: string) => new THREE.Color(hex);

/** Realistic lava floor (flowing emissive shader) with popping fire bubbles and
 *  round fire particles that erupt from the lava and scatter through the scene. */
export default function LavaScene({
  eyebrow = "The Deep Below",
  title = "Rivers of Molten Rock",
  subtitle = "The crust splits and glows as bubbles burst and sparks spiral up into the dark.",
  lavaIntensity = 1.2, flow = 1, bubbleRate = 1, particles = 500, scatter = 0.6,
  lavaColor = "#ff5510", crustColor = "#180b08", exposure = 1.05,
  accent = "#ff9e57", bg = "#0a0503", fg = "#ffffff",
}: LavaSceneProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const params = useRef<any>({});
  params.current = { lavaIntensity, flow, bubbleRate, particles, scatter, lavaColor, crustColor, exposure, bg };

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const scene = new THREE.Scene();
    scene.background = col(bg);
    scene.fog = new THREE.FogExp2(col(bg), 0.02);
    const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 400);
    camera.position.set(0, 5, 13);

    scene.add(new THREE.AmbientLight(0x3a1508, 0.5));
    const lavaLight = new THREE.PointLight(col(lavaColor), 8, 80, 2); lavaLight.position.set(0, 2, 0); scene.add(lavaLight);

    const floorGeo = new THREE.PlaneGeometry(400, 400, 260, 260); floorGeo.rotateX(-Math.PI / 2);
    const floorMat = new THREE.ShaderMaterial({ vertexShader: LAVA_VERT, fragmentShader: LAVA_FRAG, uniforms: {
      uTime: { value: 0 }, uIntensity: { value: lavaIntensity }, uFlow: { value: flow },
      uLava: { value: col(lavaColor) }, uCrust: { value: col(crustColor) }, uFog: { value: col(bg) }, uFogDensity: { value: 0.02 },
    } });
    scene.add(new THREE.Mesh(floorGeo, floorMat));

    const bubbleMat = new THREE.MeshBasicMaterial({ color: col(lavaColor), transparent: true });
    type Bub = { m: THREE.Mesh; x: number; z: number; ph: number; wait: number };
    const bubbles: Bub[] = [];
    for (let i = 0; i < 12; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), bubbleMat.clone()); m.scale.setScalar(0.001); scene.add(m); bubbles.push({ m, x: (Math.random() - 0.5) * 40, z: -Math.random() * 40, ph: Math.random(), wait: Math.random() * 2 }); }

    const N = 900;
    const pGeo = new THREE.BufferGeometry();
    const pPos = new Float32Array(N * 3), pLife = new Float32Array(N);
    const pv = new Float32Array(N * 3);
    const spawn = (i: number) => {
      const P = params.current;
      pPos[i * 3] = (Math.random() - 0.5) * 60; pPos[i * 3 + 1] = 0.2; pPos[i * 3 + 2] = -Math.random() * 60 + 6;
      const sc = P.scatter;
      pv[i * 3] = (Math.random() - 0.5) * (2 + sc * 14);
      pv[i * 3 + 1] = 4 + Math.random() * (6 + sc * 6);
      pv[i * 3 + 2] = (Math.random() - 0.5) * (2 + sc * 14);
      pLife[i] = 0.6 + Math.random() * 0.9;
    };
    for (let i = 0; i < N; i++) { spawn(i); pPos[i * 3 + 1] = Math.random() * 20; }
    pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
    pGeo.setAttribute("aLife", new THREE.BufferAttribute(pLife, 1));
    const pMat = new THREE.ShaderMaterial({ vertexShader: PART_VERT, fragmentShader: PART_FRAG, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uSize: { value: 5 }, uColor: { value: col(lavaColor) } } });
    const pts = new THREE.Points(pGeo, pMat); pts.frustumCulled = false; scene.add(pts);

    const resize = () => { const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const clock = new THREE.Clock();
    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, clock.getDelta());
      const t = clock.elapsedTime;
      const P = params.current;
      renderer.toneMappingExposure = P.exposure;
      (scene.background as THREE.Color).set(P.bg || bg); (scene.fog as THREE.FogExp2).color.set(P.bg || bg);

      floorMat.uniforms.uTime.value = t; floorMat.uniforms.uIntensity.value = P.lavaIntensity; floorMat.uniforms.uFlow.value = P.flow;
      floorMat.uniforms.uLava.value.set(P.lavaColor); floorMat.uniforms.uCrust.value.set(P.crustColor); floorMat.uniforms.uFog.value.set(P.bg || bg);
      lavaLight.color.set(P.lavaColor); lavaLight.intensity = 6 + P.lavaIntensity * 4 + Math.sin(t * 8) * 1.5;
      pMat.uniforms.uColor.value.set(P.lavaColor);

      for (const b of bubbles) {
        b.ph += dt * (0.7 + P.bubbleRate * 0.8);
        if (b.wait > 0) { b.wait -= dt; b.m.scale.setScalar(0.001); continue; }
        if (b.ph < 1) { const s = Math.sin(b.ph * Math.PI) * (0.5 + Math.random() * 0.2); b.m.position.set(b.x, s * 0.6, b.z); b.m.scale.setScalar(Math.max(0.001, s)); (b.m.material as THREE.MeshBasicMaterial).color.set(P.lavaColor); (b.m.material as THREE.MeshBasicMaterial).opacity = 0.9; }
        else { b.ph = 0; b.wait = (0.4 + Math.random() * 1.6) / Math.max(0.2, P.bubbleRate); b.x = (Math.random() - 0.5) * 40; b.z = -Math.random() * 40; }
      }

      const nP = Math.round(Math.min(N, P.particles));
      for (let i = 0; i < N; i++) {
        if (i >= nP) { pLife[i] = 0; continue; }
        pv[i * 3 + 1] -= 6 * dt;
        pPos[i * 3] += pv[i * 3] * dt; pPos[i * 3 + 1] += pv[i * 3 + 1] * dt; pPos[i * 3 + 2] += pv[i * 3 + 2] * dt;
        pLife[i] -= dt * 0.35;
        if (pLife[i] <= 0 || pPos[i * 3 + 1] < 0) spawn(i);
      }
      pGeo.attributes.position.needsUpdate = true; pGeo.attributes.aLife.needsUpdate = true;

      camera.position.x = Math.sin(t * 0.12) * 1.2; camera.position.y = 5 + Math.sin(t * 0.25) * 0.4;
      camera.lookAt(0, 1.2, -8);
      renderer.render(scene, camera);
    };
    tick();

    return () => { cancelAnimationFrame(raf); ro.disconnect(); floorGeo.dispose(); floorMat.dispose(); pGeo.dispose(); pMat.dispose(); renderer.dispose(); };
  }, []);

  return (
    <section className="relative flex min-h-screen w-full items-center justify-center overflow-hidden" style={{ background: bg, color: fg }}>
      <canvas ref={ref} className="pointer-events-none absolute inset-0 z-0 h-full w-full" />
      <div className="relative z-10 mx-auto max-w-3xl px-6 text-center" style={{ marginBottom: "28vh" }}>
        <div className="mb-4 text-xs font-medium uppercase tracking-[0.3em]" style={{ color: accent }}>{eyebrow}</div>
        <h1 className="font-semibold leading-[1.05] tracking-tight" style={{ fontSize: "clamp(2.5rem, 7vw, 5rem)", textShadow: \`0 0 50px \${accent}66\` }}>{title}</h1>
        <p className="mx-auto mt-5 max-w-xl leading-relaxed" style={{ color: \`\${fg}cc\` }}>{subtitle}</p>
      </div>
    </section>
  );
}
`;

const measuredHeroComponent = `"use client";
import { useEffect, useRef, useState } from "react";

interface MeasuredHeroProps {
  heading?: string;
  nav?: string[];
  cta?: string;
  bgImage?: string;
  overlayImage?: string;
  video?: string;
  radius?: number;
  accent?: string;
  bg?: string;
  fg?: string;
}

const LIQUID_GLASS_CSS = [
  ".measured-scope .liquid-glass{background:rgba(255,255,255,0.01);background-blend-mode:luminosity;backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px);border:none;box-shadow:inset 0 1px 1px rgba(255,255,255,0.1);position:relative;overflow:hidden;}",
  ".measured-scope .liquid-glass::before{content:'';position:absolute;inset:0;border-radius:inherit;padding:1.4px;background:linear-gradient(180deg,rgba(255,255,255,0.45) 0%,rgba(255,255,255,0.15) 20%,rgba(255,255,255,0) 40%,rgba(255,255,255,0) 60%,rgba(255,255,255,0.15) 80%,rgba(255,255,255,0.45) 100%);-webkit-mask:linear-gradient(#fff 0 0) content-box,linear-gradient(#fff 0 0);-webkit-mask-composite:xor;mask-composite:exclude;pointer-events:none;}",
  ".measured-scope .font-helvetica-neue{font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;}",
  ".measured-serif{font-family:'Instrument Serif',serif;}",
].join("\\n");

/** Inject the Instrument Serif font + liquid-glass CSS once (self-contained, works in editor & export). */
function useMeasuredStyles() {
  useEffect(() => {
    if (!document.getElementById("measured-fonts")) {
      const link = document.createElement("link");
      link.id = "measured-fonts";
      link.rel = "stylesheet";
      link.href = "https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&display=swap";
      document.head.appendChild(link);
    }
    if (!document.getElementById("measured-glass")) {
      const style = document.createElement("style");
      style.id = "measured-glass";
      style.textContent = LIQUID_GLASS_CSS;
      document.head.appendChild(style);
    }
  }, []);
}

const Logo = ({ size = 28 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 256 256" fill="white" aria-hidden>
    <path d="M 256 64 L 256 128 L 192.5 128 L 160 95 L 128 64 L 96 95 L 63.5 128 L 64 128 L 128 192 L 128 256 L 64.5 256 L 32 223 L 0 192 L 0 64 L 64 0 L 192 0 Z M 256 192 L 256 256 L 192.5 256 L 160 223 L 128 192 L 128 128 L 192 128 Z" />
  </svg>
);

/**
 * "Measured" wearable hero — layered dark scene with a cursor-following spotlight
 * that reveals a looping product video (bottom 60% only), a parallax grid, a
 * frosted-glass nav, and a fullscreen mobile menu.
 */
export default function MeasuredHero({
  heading = "Measured",
  nav = ["Device", "Real Stories", "Science", "Plans", "Reach Us"],
  cta = "Reserve Yours",
  bgImage = "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260713_140344_79e1296a-86d7-43fd-9b5f-63ffe560f291.png&w=1280&q=85",
  overlayImage = "https://soft-zoom-63098134.figma.site/_assets/v11/3f10f1876e118f72a396e05a6c2d099569478272.png",
  video = "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260713_162101_0d7498c5-29bb-47bf-a99f-2773c0a880a9.mp4",
  radius = 260,
  accent = "#4ade80",
  bg = "#0a0a0a",
  fg = "#ffffff",
}: MeasuredHeroProps) {
  useMeasuredStyles();
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const maskRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  // lock scroll while the mobile menu is open
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = menuOpen ? "hidden" : prev || "";
    return () => {
      document.body.style.overflow = prev || "";
    };
  }, [menuOpen]);

  // cursor-following spotlight reveal + grid parallax
  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    const mask = maskRef.current;
    if (!section || !canvas || !mask) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // target (raw cursor) and smoothed positions; start off-screen so nothing shows initially
    let tx = -9999, ty = -9999, sx = -9999, sy = -9999;
    let gx = 0, gy = 0, gtx = 0, gty = 0; // grid parallax
    let last = "";

    const resize = () => {
      const r = section.getBoundingClientRect();
      canvas.width = Math.max(1, Math.round(r.width));
      canvas.height = Math.max(1, Math.round(r.height));
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(section);

    const onMove = (e: MouseEvent) => {
      const r = section.getBoundingClientRect();
      tx = e.clientX - r.left;
      ty = e.clientY - r.top;
      gtx = (tx / r.width - 0.5) * 16;
      gty = (ty / r.height - 0.5) * 16;
    };
    const onLeave = () => {
      tx = -9999;
      ty = -9999;
    };
    section.addEventListener("mousemove", onMove);
    section.addEventListener("mouseleave", onLeave);

    let raf = 0;
    const draw = () => {
      raf = requestAnimationFrame(draw);
      sx += (tx - sx) * 0.1;
      sy += (ty - sy) * 0.1;
      gx += (gtx - gx) * 0.06;
      gy += (gty - gy) * 0.06;

      if (gridRef.current) gridRef.current.style.transform = "translate(" + gx.toFixed(2) + "px," + gy.toFixed(2) + "px)";

      const key = Math.round(sx) + ":" + Math.round(sy) + ":" + canvas.width + ":" + canvas.height;
      if (key === last) return;
      last = key;

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, radius);
      g.addColorStop(0, "rgba(255,255,255,1)");
      g.addColorStop(0.4, "rgba(255,255,255,1)");
      g.addColorStop(0.6, "rgba(255,255,255,0.75)");
      g.addColorStop(0.75, "rgba(255,255,255,0.4)");
      g.addColorStop(0.88, "rgba(255,255,255,0.12)");
      g.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const url = "url(" + canvas.toDataURL() + ")";
      mask.style.webkitMaskImage = url;
      mask.style.maskImage = url;
      mask.style.webkitMaskRepeat = "no-repeat";
      mask.style.maskRepeat = "no-repeat";
    };
    draw();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      section.removeEventListener("mousemove", onMove);
      section.removeEventListener("mouseleave", onLeave);
    };
  }, [radius]);

  return (
    <section
      ref={sectionRef}
      className="measured-scope font-helvetica-neue relative h-screen w-full overflow-hidden"
      style={{ background: bg, color: fg }}
    >
      {/* Layer 1 — grid background */}
      <div ref={gridRef} className="pointer-events-none absolute inset-0 z-0" style={{ opacity: 0.1 }}>
        <svg className="h-full w-full" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="measured-grid" width="48" height="48" patternUnits="userSpaceOnUse">
              <path d="M 48 0 L 0 0 0 48" fill="none" stroke="#64748b" strokeWidth="0.6" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#measured-grid)" />
        </svg>
      </div>

      {/* Layer 2 — background image */}
      <div
        className="absolute inset-0 z-10 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: "url(" + bgImage + ")" }}
      />

      {/* Layer 3 — hero heading */}
      <h1
        className="measured-serif absolute left-0 right-0 top-20 z-20 text-center uppercase leading-[0.9] text-[4.5rem] sm:text-[10rem] md:text-[13rem] lg:text-[16rem] sm:top-28 md:top-32"
        style={{ color: fg }}
      >
        {heading}
      </h1>

      {/* Layer 4 — overlay atmosphere image */}
      <img src={overlayImage} alt="" className="pointer-events-none absolute inset-0 z-[25] h-full w-full object-cover" />

      {/* Layer 5 — spotlight reveal (video revealed under cursor, bottom 60% only) */}
      <div ref={maskRef} className="pointer-events-none absolute inset-0 z-30">
        <video
          src={video}
          autoPlay
          loop
          muted
          playsInline
          className="h-full w-full object-cover"
          style={{ clipPath: "inset(40% 0 0 0)" }}
        />
      </div>
      <canvas ref={canvasRef} className="pointer-events-none absolute" style={{ opacity: 0, width: 1, height: 1 }} />

      {/* Navigation */}
      <nav className="absolute inset-x-0 top-0 z-50 flex items-center justify-between px-5 py-5 sm:px-8">
        <a href="#" className="flex items-center gap-2" aria-label="Measured home">
          <Logo />
        </a>

        {/* center pill nav */}
        <div className="liquid-glass absolute left-1/2 hidden -translate-x-1/2 items-center gap-1 rounded-full px-2 py-1.5 md:flex">
          {nav.map((item) => (
            <button
              key={item}
              className="rounded-full px-4 py-1.5 text-sm font-medium text-white/70 transition-colors hover:text-white"
            >
              {item}
            </button>
          ))}
        </div>

        {/* desktop CTA */}
        <button className="liquid-glass hidden items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium text-white md:flex">
          <span className="h-2 w-2 rounded-full" style={{ background: accent }} />
          {cta}
        </button>

        {/* mobile hamburger */}
        <button
          onClick={() => setMenuOpen(true)}
          aria-label="Open menu"
          className="liquid-glass flex flex-col items-center justify-center gap-1.5 rounded-full p-3.5 md:hidden"
        >
          <span className="h-[1.5px] w-5 bg-white" />
          <span className="h-[1.5px] w-3.5 bg-white" />
        </button>
      </nav>

      {/* Mobile fullscreen menu */}
      {menuOpen && (
        <div className="fixed inset-0 z-[55] flex flex-col" style={{ background: "#0a0a0a" }}>
          <div className="flex justify-end px-5 py-5 sm:px-8">
            <button
              onClick={() => setMenuOpen(false)}
              aria-label="Close menu"
              className="liquid-glass relative grid h-12 w-12 place-items-center rounded-full"
              style={{ animation: "measured-close-in 0.5s cubic-bezier(0.77,0,0.18,1) both" }}
            >
              <span className="absolute h-[1.5px] w-5 bg-white" style={{ transform: "rotate(45deg)" }} />
              <span className="absolute h-[1.5px] w-5 bg-white" style={{ transform: "rotate(-45deg)" }} />
            </button>
          </div>
          <div className="flex flex-1 flex-col items-center justify-center gap-6">
            {nav.map((item, i) => (
              <button
                key={item}
                onClick={() => setMenuOpen(false)}
                className="text-3xl font-medium text-white/90 sm:text-4xl"
                style={{ animation: "measured-item-in 0.6s cubic-bezier(0.77,0,0.18,1) both", animationDelay: 100 + i * 60 + "ms" }}
              >
                {item}
              </button>
            ))}
          </div>
          <div className="flex justify-center px-6 pb-12">
            <button
              className="liquid-glass flex items-center gap-2 rounded-full px-6 py-3 text-base font-medium text-white"
              style={{ animation: "measured-item-in 0.6s cubic-bezier(0.77,0,0.18,1) both", animationDelay: 100 + nav.length * 60 + "ms" }}
            >
              <span className="h-2 w-2 rounded-full" style={{ background: accent }} />
              {cta}
            </button>
          </div>
          <style>{"@keyframes measured-item-in{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:translateY(0)}}@keyframes measured-close-in{from{opacity:0;transform:rotate(-90deg) scale(0.8)}to{opacity:1;transform:rotate(0) scale(1)}}"}</style>
        </div>
      )}
    </section>
  );
}`;

const asmeHeroComponent = `"use client";
import { useEffect, useRef } from "react";
import { Globe, ArrowRight, Instagram, Twitter } from "lucide-react";

interface AsmeHeroProps {
  brand?: string;
  navLinks?: string[];
  heading?: string;
  headingAccent?: string;
  emailPlaceholder?: string;
  subtitle?: string;
  manifesto?: string;
  signup?: string;
  login?: string;
  video?: string;
}

const ASME_CSS =
  ".liquid-glass{background:rgba(255,255,255,0.01);background-blend-mode:luminosity;backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px);border:none;box-shadow:inset 0 1px 1px rgba(255,255,255,0.1);position:relative;overflow:hidden}" +
  ".liquid-glass::before{content:'';position:absolute;inset:0;border-radius:inherit;padding:1.4px;background:linear-gradient(180deg,rgba(255,255,255,0.45) 0%,rgba(255,255,255,0.15) 20%,rgba(255,255,255,0) 40%,rgba(255,255,255,0) 60%,rgba(255,255,255,0.15) 80%,rgba(255,255,255,0.45) 100%);-webkit-mask:linear-gradient(#fff 0 0) content-box,linear-gradient(#fff 0 0);-webkit-mask-composite:xor;mask-composite:exclude;pointer-events:none}" +
  ".asme-serif{font-family:'Instrument Serif',serif}";

/** Inject the global .liquid-glass CSS + Instrument Serif font once (shared by all Asme sections). */
export function useAsmeStyle() {
  useEffect(() => {
    if (!document.getElementById("asme-style")) {
      const s = document.createElement("style");
      s.id = "asme-style";
      s.textContent = ASME_CSS;
      document.head.appendChild(s);
    }
    if (!document.getElementById("asme-font")) {
      const l = document.createElement("link");
      l.id = "asme-font";
      l.rel = "stylesheet";
      l.href = "https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&display=swap";
      document.head.appendChild(l);
    }
  }, []);
}

/**
 * "Asme" hero — full-viewport background video that seamlessly crossfades to
 * black on loop, over a frosted-glass navbar, serif headline, email capture
 * pill and social buttons.
 */
export default function AsmeHero({
  brand = "Asme",
  navLinks = ["Features", "Pricing", "About"],
  heading = "Know it",
  headingAccent = "all",
  emailPlaceholder = "Enter your email",
  subtitle = "Stay updated with the latest news and insights. Subscribe to our newsletter today and never miss out on exciting updates.",
  manifesto = "Manifesto",
  signup = "Sign Up",
  login = "Login",
  video = "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260405_074625_a81f018a-956b-43fb-9aee-4d1508e30e6a.mp4",
}: AsmeHeroProps) {
  useAsmeStyle();
  const videoRef = useRef<HTMLVideoElement>(null);
  const fadeRaf = useRef<number>(0);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;

    const fadeTo = (to: number, dur: number) => {
      cancelAnimationFrame(fadeRaf.current);
      const from = Number(v.style.opacity || "0");
      const start = performance.now();
      const step = (now: number) => {
        const k = Math.min(1, (now - start) / dur);
        v.style.opacity = String(from + (to - from) * k);
        if (k < 1) fadeRaf.current = requestAnimationFrame(step);
      };
      fadeRaf.current = requestAnimationFrame(step);
    };

    const onCanPlay = () => {
      v.play().catch(() => {});
      fadeTo(1, 500);
    };
    const onTimeUpdate = () => {
      if (v.duration && v.duration - v.currentTime <= 0.55) fadeTo(0, 500);
    };
    const onEnded = () => {
      v.style.opacity = "0";
      window.setTimeout(() => {
        v.currentTime = 0;
        v.play().catch(() => {});
        fadeTo(1, 500);
      }, 100);
    };

    v.addEventListener("canplay", onCanPlay);
    v.addEventListener("timeupdate", onTimeUpdate);
    v.addEventListener("ended", onEnded);
    return () => {
      cancelAnimationFrame(fadeRaf.current);
      v.removeEventListener("canplay", onCanPlay);
      v.removeEventListener("timeupdate", onTimeUpdate);
      v.removeEventListener("ended", onEnded);
    };
  }, [video]);

  return (
    <section className="relative flex min-h-screen flex-col overflow-hidden bg-black">
      <video
        ref={videoRef}
        src={video}
        muted
        autoPlay
        playsInline
        preload="auto"
        className="absolute inset-0 h-full w-full object-cover object-bottom"
        style={{ opacity: 0 }}
      />

      {/* Navbar */}
      <div className="relative z-20 px-6 py-6">
        <nav className="liquid-glass mx-auto flex max-w-5xl items-center justify-between rounded-full px-6 py-3">
          <div className="flex items-center">
            <Globe size={24} className="text-white" />
            <span className="ml-2 text-lg font-semibold text-white">{brand}</span>
            <div className="ml-8 hidden items-center gap-8 md:flex">
              {navLinks.map((l) => (
                <button key={l} className="text-sm font-medium text-white/80 transition-colors hover:text-white">
                  {l}
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-4">
            <button className="text-sm font-medium text-white">{signup}</button>
            <button className="liquid-glass rounded-full px-6 py-2 text-sm font-medium text-white">{login}</button>
          </div>
        </nav>
      </div>

      {/* Hero content */}
      <div className="relative z-10 flex flex-1 -translate-y-[20%] flex-col items-center justify-center gap-8 px-6 py-12 text-center">
        <h1 className="asme-serif whitespace-nowrap text-7xl tracking-tight text-white md:text-8xl lg:text-9xl">
          {heading} <em className="italic">{headingAccent}</em>.
        </h1>

        <div className="w-full max-w-xl">
          <div className="liquid-glass flex items-center gap-3 rounded-full py-2 pl-6 pr-2">
            <input
              type="email"
              placeholder={emailPlaceholder}
              className="flex-1 bg-transparent text-white placeholder:text-white/40 focus:outline-none"
            />
            <button className="rounded-full bg-white p-3 text-black" aria-label="Subscribe">
              <ArrowRight size={20} />
            </button>
          </div>
        </div>

        <p className="max-w-xl px-4 text-sm leading-relaxed text-white">{subtitle}</p>

        <button className="liquid-glass rounded-full px-8 py-3 text-sm font-medium text-white transition-colors hover:bg-white/5">
          {manifesto}
        </button>
      </div>

      {/* Social footer */}
      <div className="relative z-10 flex justify-center gap-4 pb-12">
        {[<Instagram size={20} key="i" />, <Twitter size={20} key="t" />, <Globe size={20} key="g" />].map((icon, i) => (
          <button
            key={i}
            className="liquid-glass rounded-full p-4 text-white/80 transition-all hover:bg-white/5 hover:text-white"
          >
            {icon}
          </button>
        ))}
      </div>
    </section>
  );
}`;

const asmeAboutComponent = `"use client";
import { useEffect, useRef } from "react";
import { motion, useInView } from "framer-motion";

const ASME_CSS =
  ".liquid-glass{background:rgba(255,255,255,0.01);background-blend-mode:luminosity;backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px);border:none;box-shadow:inset 0 1px 1px rgba(255,255,255,0.1);position:relative;overflow:hidden}" +
  ".liquid-glass::before{content:'';position:absolute;inset:0;border-radius:inherit;padding:1.4px;background:linear-gradient(180deg,rgba(255,255,255,0.45) 0%,rgba(255,255,255,0.15) 20%,rgba(255,255,255,0) 40%,rgba(255,255,255,0) 60%,rgba(255,255,255,0.15) 80%,rgba(255,255,255,0.45) 100%);-webkit-mask:linear-gradient(#fff 0 0) content-box,linear-gradient(#fff 0 0);-webkit-mask-composite:xor;mask-composite:exclude;pointer-events:none}" +
  ".asme-serif{font-family:'Instrument Serif',serif}";
function useAsmeStyle() {
  useEffect(() => {
    if (!document.getElementById("asme-style")) {
      const s = document.createElement("style");
      s.id = "asme-style";
      s.textContent = ASME_CSS;
      document.head.appendChild(s);
    }
    if (!document.getElementById("asme-font")) {
      const l = document.createElement("link");
      l.id = "asme-font";
      l.rel = "stylesheet";
      l.href = "https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&display=swap";
      document.head.appendChild(l);
    }
  }, []);
}

interface AsmeAboutProps {
  label?: string;
  lead?: string;
  emphasis?: string;
  mid?: string;
  tail?: string;
}

/** Asme "About Us" — scroll-revealed serif statement with italic emphasis. */
export default function AsmeAbout({
  label = "About Us",
  lead = "Pioneering",
  emphasis = "ideas",
  mid = "for",
  tail = "minds that create, build, and inspire.",
}: AsmeAboutProps) {
  useAsmeStyle();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section className="relative overflow-hidden bg-black px-6 pb-10 pt-32 md:pb-14 md:pt-44">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(255,255,255,0.03)_0%,_transparent_70%)]" />
      <div ref={ref} className="relative mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-sm uppercase tracking-widest text-white/40"
        >
          {label}
        </motion.div>
        <motion.h2
          initial={{ opacity: 0, y: 40 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, delay: 0.1 }}
          className="mt-6 text-4xl leading-[1.1] tracking-tight text-white md:text-6xl lg:text-7xl"
        >
          <span className="asme-serif italic text-white/60">{lead} {emphasis}</span> {mid}
          <br className="hidden md:block" />
          <span className="asme-serif italic text-white/60"> {tail}</span>
        </motion.h2>
      </div>
    </section>
  );
}`;

const asmeFeaturedComponent = `"use client";
import { useEffect, useRef } from "react";
import { motion, useInView } from "framer-motion";

const ASME_CSS =
  ".liquid-glass{background:rgba(255,255,255,0.01);background-blend-mode:luminosity;backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px);border:none;box-shadow:inset 0 1px 1px rgba(255,255,255,0.1);position:relative;overflow:hidden}" +
  ".liquid-glass::before{content:'';position:absolute;inset:0;border-radius:inherit;padding:1.4px;background:linear-gradient(180deg,rgba(255,255,255,0.45) 0%,rgba(255,255,255,0.15) 20%,rgba(255,255,255,0) 40%,rgba(255,255,255,0) 60%,rgba(255,255,255,0.15) 80%,rgba(255,255,255,0.45) 100%);-webkit-mask:linear-gradient(#fff 0 0) content-box,linear-gradient(#fff 0 0);-webkit-mask-composite:xor;mask-composite:exclude;pointer-events:none}" +
  ".asme-serif{font-family:'Instrument Serif',serif}";
function useAsmeStyle() {
  useEffect(() => {
    if (!document.getElementById("asme-style")) {
      const s = document.createElement("style");
      s.id = "asme-style";
      s.textContent = ASME_CSS;
      document.head.appendChild(s);
    }
    if (!document.getElementById("asme-font")) {
      const l = document.createElement("link");
      l.id = "asme-font";
      l.rel = "stylesheet";
      l.href = "https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&display=swap";
      document.head.appendChild(l);
    }
  }, []);
}

interface AsmeFeaturedProps {
  video?: string;
  label?: string;
  body?: string;
  button?: string;
}

/** Asme featured video — a large rounded video with a frosted "Our Approach" card. */
export default function AsmeFeatured({
  video = "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260402_054547_9875cfc5-155a-4229-8ec8-b7ba7125cbf8.mp4",
  label = "Our Approach",
  body = "We believe in the power of curiosity-driven exploration. Every project starts with a question, and every answer opens a new door to innovation.",
  button = "Explore more",
}: AsmeFeaturedProps) {
  useAsmeStyle();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section className="overflow-hidden bg-black px-6 pb-20 pt-6 md:pb-32 md:pt-10">
      <div ref={ref} className="mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 60 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.9 }}
          className="relative aspect-video overflow-hidden rounded-3xl"
        >
          <video src={video} muted autoPlay loop playsInline preload="auto" className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 flex flex-col gap-6 p-6 md:flex-row md:items-end md:justify-between md:p-10">
            <div className="liquid-glass max-w-md rounded-2xl p-6 md:p-8">
              <div className="mb-3 text-xs uppercase tracking-widest text-white/50">{label}</div>
              <p className="text-sm leading-relaxed text-white md:text-base">{body}</p>
            </div>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="liquid-glass shrink-0 rounded-full px-8 py-3 text-sm font-medium text-white"
            >
              {button}
            </motion.button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}`;

const asmePhilosophyComponent = `"use client";
import { useEffect, useRef } from "react";
import { motion, useInView } from "framer-motion";

const ASME_CSS =
  ".liquid-glass{background:rgba(255,255,255,0.01);background-blend-mode:luminosity;backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px);border:none;box-shadow:inset 0 1px 1px rgba(255,255,255,0.1);position:relative;overflow:hidden}" +
  ".liquid-glass::before{content:'';position:absolute;inset:0;border-radius:inherit;padding:1.4px;background:linear-gradient(180deg,rgba(255,255,255,0.45) 0%,rgba(255,255,255,0.15) 20%,rgba(255,255,255,0) 40%,rgba(255,255,255,0) 60%,rgba(255,255,255,0.15) 80%,rgba(255,255,255,0.45) 100%);-webkit-mask:linear-gradient(#fff 0 0) content-box,linear-gradient(#fff 0 0);-webkit-mask-composite:xor;mask-composite:exclude;pointer-events:none}" +
  ".asme-serif{font-family:'Instrument Serif',serif}";
function useAsmeStyle() {
  useEffect(() => {
    if (!document.getElementById("asme-style")) {
      const s = document.createElement("style");
      s.id = "asme-style";
      s.textContent = ASME_CSS;
      document.head.appendChild(s);
    }
    if (!document.getElementById("asme-font")) {
      const l = document.createElement("link");
      l.id = "asme-font";
      l.rel = "stylesheet";
      l.href = "https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&display=swap";
      document.head.appendChild(l);
    }
  }, []);
}

interface AsmePhilosophyProps {
  headingLead?: string;
  headingEm?: string;
  headingTail?: string;
  video?: string;
  label1?: string;
  body1?: string;
  label2?: string;
  body2?: string;
}

/** Asme "Innovation x Vision" — video beside two scroll-revealed text blocks. */
export default function AsmePhilosophy({
  headingLead = "Innovation",
  headingEm = "x",
  headingTail = "Vision",
  video = "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260307_083826_e938b29f-a43a-41ec-a153-3d4730578ab8.mp4",
  label1 = "Choose your space",
  body1 = "Every meaningful breakthrough begins at the intersection of disciplined strategy and remarkable creative vision. We operate at that crossroads, turning bold thinking into tangible outcomes that move people and reshape industries.",
  label2 = "Shape the future",
  body2 = "We believe that the best work emerges when curiosity meets conviction. Our process is designed to uncover hidden opportunities and translate them into experiences that resonate long after the first impression.",
}: AsmePhilosophyProps) {
  useAsmeStyle();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section className="overflow-hidden bg-black px-6 py-28 md:py-40">
      <div ref={ref} className="mx-auto max-w-6xl">
        <motion.h2
          initial={{ opacity: 0, y: 40 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8 }}
          className="mb-16 text-5xl tracking-tight text-white md:mb-24 md:text-7xl lg:text-8xl"
        >
          {headingLead} <em className="asme-serif italic text-white/40">{headingEm}</em> {headingTail}
        </motion.h2>

        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 md:gap-12">
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.8 }}
            className="aspect-[4/3] overflow-hidden rounded-3xl"
          >
            <video src={video} muted autoPlay loop playsInline preload="auto" className="h-full w-full object-cover" />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 40 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.8 }}
            className="flex flex-col justify-center gap-8"
          >
            <div>
              <div className="mb-4 text-xs uppercase tracking-widest text-white/40">{label1}</div>
              <p className="text-base leading-relaxed text-white/70 md:text-lg">{body1}</p>
            </div>
            <div className="h-px w-full bg-white/10" />
            <div>
              <div className="mb-4 text-xs uppercase tracking-widest text-white/40">{label2}</div>
              <p className="text-base leading-relaxed text-white/70 md:text-lg">{body2}</p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}`;

const asmeServicesComponent = `"use client";
import { useEffect, useRef } from "react";
import { motion, useInView } from "framer-motion";
import { ArrowUpRight } from "lucide-react";

const ASME_CSS =
  ".liquid-glass{background:rgba(255,255,255,0.01);background-blend-mode:luminosity;backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px);border:none;box-shadow:inset 0 1px 1px rgba(255,255,255,0.1);position:relative;overflow:hidden}" +
  ".liquid-glass::before{content:'';position:absolute;inset:0;border-radius:inherit;padding:1.4px;background:linear-gradient(180deg,rgba(255,255,255,0.45) 0%,rgba(255,255,255,0.15) 20%,rgba(255,255,255,0) 40%,rgba(255,255,255,0) 60%,rgba(255,255,255,0.15) 80%,rgba(255,255,255,0.45) 100%);-webkit-mask:linear-gradient(#fff 0 0) content-box,linear-gradient(#fff 0 0);-webkit-mask-composite:xor;mask-composite:exclude;pointer-events:none}" +
  ".asme-serif{font-family:'Instrument Serif',serif}";
function useAsmeStyle() {
  useEffect(() => {
    if (!document.getElementById("asme-style")) {
      const s = document.createElement("style");
      s.id = "asme-style";
      s.textContent = ASME_CSS;
      document.head.appendChild(s);
    }
    if (!document.getElementById("asme-font")) {
      const l = document.createElement("link");
      l.id = "asme-font";
      l.rel = "stylesheet";
      l.href = "https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&display=swap";
      document.head.appendChild(l);
    }
  }, []);
}

interface ServiceCard {
  video: string;
  tag: string;
  title: string;
  desc: string;
}
interface AsmeServicesProps {
  title?: string;
  servicesLabel?: string;
  cards?: ServiceCard[];
}

const DEFAULT_CARDS: ServiceCard[] = [
  {
    video: "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260314_131748_f2ca2a28-fed7-44c8-b9a9-bd9acdd5ec31.mp4",
    tag: "Strategy",
    title: "Research & Insight",
    desc: "We dig deep into data, culture, and human behavior to surface the insights that drive meaningful, lasting change.",
  },
  {
    video: "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260324_151826_c7218672-6e92-402c-9e45-f1e0f454bdc4.mp4",
    tag: "Craft",
    title: "Design & Execution",
    desc: "From concept to launch, we obsess over every detail to deliver experiences that feel effortless and look extraordinary.",
  },
];

/** Asme "What we do" — two frosted service cards with hover-zoom video. */
export default function AsmeServices({
  title = "What we do",
  servicesLabel = "Our services",
  cards = DEFAULT_CARDS,
}: AsmeServicesProps) {
  useAsmeStyle();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section className="relative overflow-hidden bg-black px-6 py-28 md:py-40">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(255,255,255,0.02)_0%,_transparent_60%)]" />
      <div ref={ref} className="relative mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7 }}
          className="mb-12 flex items-end justify-between"
        >
          <h2 className="text-3xl tracking-tight text-white md:text-5xl">{title}</h2>
          <span className="hidden text-sm text-white/40 md:inline">{servicesLabel}</span>
        </motion.div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-8">
          {cards.map((c, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 50 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.8, delay: i * 0.15 }}
              className="liquid-glass group overflow-hidden rounded-3xl"
            >
              <div className="relative aspect-video overflow-hidden">
                <video
                  src={c.video}
                  muted
                  autoPlay
                  loop
                  playsInline
                  preload="auto"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
              </div>
              <div className="p-6 md:p-8">
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-xs uppercase tracking-widest text-white/40">{c.tag}</span>
                  <span className="liquid-glass rounded-full p-2 text-white">
                    <ArrowUpRight size={16} />
                  </span>
                </div>
                <h3 className="mb-3 text-xl tracking-tight text-white md:text-2xl">{c.title}</h3>
                <p className="text-sm leading-relaxed text-white/50">{c.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}`;


const kineticGridHeroComponent = `"use client";
import { useEffect, useRef, useCallback } from "react";

interface Point { x: number; y: number; }
interface Ripple { x: number; y: number; radius: number; opacity: number; born: number; }

const CELL_SIZE = 55;
const INFLUENCE_RADIUS = 260;
const MAX_WARP = 24;
const DOT_SPACING = 28;
const LERP_SPEED = 0.08;
const LINE_BASE = { r: 255, g: 255, b: 255, a: 0.13 };
const NODE_BASE_RADIUS = 1.8;
const NODE_ACTIVE_RADIUS = 3.2;

function lerpN(a: number, b: number, t: number) { return a + (b - a) * t; }
function lerpColor(base: { r: number; g: number; b: number; a: number }, active: { r: number; g: number; b: number; a: number }, t: number): string {
  const r = Math.round(lerpN(base.r, active.r, t));
  const g = Math.round(lerpN(base.g, active.g, t));
  const b = Math.round(lerpN(base.b, active.b, t));
  const a = lerpN(base.a, active.a, t);
  return "rgba(" + r + "," + g + "," + b + "," + a.toFixed(3) + ")";
}

interface KineticGridHeroProps {
  badge?: string;
  heading?: string;
  subtitle?: string;
  cta?: string;
  colorMode?: "default" | "monochrome";
}

/**
 * Interactive "kinetic grid" hero — a canvas grid that warps toward the cursor
 * and ripples on click. Scoped to the section (not window) so it composes with
 * other sections and works inside the builder canvas.
 */
export default function KineticGridHero({
  badge = "Interactive Background",
  heading = "Move your cursor. Click anywhere.",
  subtitle = "A kinetic grid that warps toward the pointer and ripples on every click.",
  cta = "Get Started",
  colorMode = "default",
}: KineticGridHeroProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouseRef = useRef<Point>({ x: -9999, y: -9999 });
  const targetMouseRef = useRef<Point>({ x: -9999, y: -9999 });
  const ripplesRef = useRef<Ripple[]>([]);
  const rafRef = useRef<number>(0);
  const sizeRef = useRef<{ w: number; h: number }>({ w: 0, h: 0 });

  const getWarpedPoint = useCallback(
    (gx: number, gy: number, col: number, row: number, mouse: Point, ripples: Ripple[], cols: number, rows: number): { pt: Point; proximity: number } => {
      const edgeMargin = 1.5;
      const colPin = Math.min(col / edgeMargin, (cols - 1 - col) / edgeMargin, 1);
      const rowPin = Math.min(row / edgeMargin, (rows - 1 - row) / edgeMargin, 1);
      const pinFactor = colPin * colPin * rowPin * rowPin;

      const dx = gx - mouse.x;
      const dy = gy - mouse.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const proximity = Math.max(0, 1 - dist / INFLUENCE_RADIUS) * pinFactor;

      let rx = 0, ry = 0;
      for (const r of ripples) {
        const rdx = gx - r.x;
        const rdy = gy - r.y;
        const rdist = Math.sqrt(rdx * rdx + rdy * rdy);
        const waveWidth = 55;
        const diff = rdist - r.radius;
        if (Math.abs(diff) < waveWidth) {
          const strength = (1 - Math.abs(diff) / waveWidth) * r.opacity * 18 * pinFactor;
          const angle = Math.atan2(rdy, rdx);
          const sign = diff < 0 ? -1 : 1;
          rx += Math.cos(angle) * strength * sign * -1;
          ry += Math.sin(angle) * strength * sign * -1;
        }
      }

      if (dist < INFLUENCE_RADIUS && dist > 0 && pinFactor > 0) {
        const t = dist / INFLUENCE_RADIUS;
        const eased = t < 0.01 ? 0 : (1 - t) * (1 - t) * Math.min(1, dist / 60);
        const warpAmt = eased * MAX_WARP * pinFactor;
        const angle = Math.atan2(dy, dx);
        return { pt: { x: gx - Math.cos(angle) * warpAmt + rx, y: gy - Math.sin(angle) * warpAmt + ry }, proximity };
      }
      return { pt: { x: gx + rx, y: gy + ry }, proximity };
    },
    [],
  );

  const draw = useCallback(
    (now: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const { w: W, h: H } = sizeRef.current;
      const mouse = mouseRef.current;
      const ripples = ripplesRef.current;

      const theme = {
        default: { bg: "#161618", lineActive: { r: 74, g: 158, b: 255, a: 0.9 }, nodeActive: { r: 74, g: 158, b: 255, a: 1.0 }, glow: "74,158,255", ripple: "100,180,255" },
        monochrome: { bg: "#000000", lineActive: { r: 255, g: 255, b: 255, a: 0.9 }, nodeActive: { r: 255, g: 255, b: 255, a: 1.0 }, glow: "255,255,255", ripple: "255,255,255" },
      }[colorMode ?? "default"];

      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = theme.bg;
      ctx.fillRect(0, 0, W, H);

      ctx.fillStyle = "rgba(255,255,255,0.05)";
      for (let x = DOT_SPACING / 2; x < W; x += DOT_SPACING) {
        for (let y = DOT_SPACING / 2; y < H; y += DOT_SPACING) {
          ctx.beginPath();
          ctx.arc(x, y, 0.7, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      for (let i = ripples.length - 1; i >= 0; i--) {
        const r = ripples[i];
        const age = (now - r.born) / 1000;
        r.radius = Math.max(0, age * 400);
        r.opacity = Math.max(0, 1 - age * 1.2);
        if (r.opacity <= 0) ripples.splice(i, 1);
      }

      const cols = Math.max(2, Math.ceil(W / CELL_SIZE)) + 1;
      const rows = Math.max(2, Math.ceil(H / CELL_SIZE)) + 1;
      const cellW = W / (cols - 1);
      const cellH = H / (rows - 1);

      const pts: Point[][] = [];
      const prox: number[][] = [];
      for (let row = 0; row < rows; row++) {
        pts[row] = [];
        prox[row] = [];
        for (let col = 0; col < cols; col++) {
          const { pt, proximity } = getWarpedPoint(col * cellW, row * cellH, col, row, mouse, ripples, cols, rows);
          pts[row][col] = pt;
          prox[row][col] = proximity;
        }
      }

      const drawSeg = (p1: Point, p2: Point, pr1: number, pr2: number) => {
        const avg = (pr1 + pr2) / 2;
        const t = avg * avg * (3 - 2 * avg);
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.strokeStyle = lerpColor(LINE_BASE, theme.lineActive, t);
        ctx.lineWidth = lerpN(0.8, 1.5, t);
        ctx.stroke();
      };
      ctx.lineCap = "butt";
      for (let row = 0; row < rows; row++)
        for (let col = 0; col < cols - 1; col++)
          drawSeg(pts[row][col], pts[row][col + 1], prox[row][col], prox[row][col + 1]);
      for (let col = 0; col < cols; col++)
        for (let row = 0; row < rows - 1; row++)
          drawSeg(pts[row][col], pts[row + 1][col], prox[row][col], prox[row + 1][col]);

      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          const p = pts[row][col];
          const pr = prox[row][col];
          const t = pr * pr * (3 - 2 * pr);
          const r = lerpN(NODE_BASE_RADIUS, NODE_ACTIVE_RADIUS, t);
          if (t > 0.3) {
            const glowR = r + lerpN(0, 6, (t - 0.3) / 0.7);
            const grd = ctx.createRadialGradient(p.x, p.y, r * 0.5, p.x, p.y, glowR);
            grd.addColorStop(0, "rgba(" + theme.glow + "," + (t * 0.3).toFixed(3) + ")");
            grd.addColorStop(1, "rgba(" + theme.glow + ",0)");
            ctx.beginPath();
            ctx.arc(p.x, p.y, glowR, 0, Math.PI * 2);
            ctx.fillStyle = grd;
            ctx.fill();
          }
          ctx.beginPath();
          ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
          ctx.fillStyle = lerpColor({ r: 255, g: 255, b: 255, a: 0.2 }, theme.nodeActive, t);
          ctx.fill();
        }
      }

      for (const r of ripples) {
        const safeRadius = Math.max(0, r.radius);
        ctx.beginPath();
        ctx.arc(r.x, r.y, safeRadius, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(" + theme.ripple + "," + (r.opacity * 0.28).toFixed(3) + ")";
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
    },
    [getWarpedPoint, colorMode],
  );

  const animate = useCallback(
    (now: number) => {
      const m = mouseRef.current;
      const tt = targetMouseRef.current;
      m.x = lerpN(m.x, tt.x, LERP_SPEED);
      m.y = lerpN(m.y, tt.y, LERP_SPEED);
      draw(now);
      rafRef.current = requestAnimationFrame(animate);
    },
    [draw],
  );

  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    if (!section || !canvas) return;

    const setSize = () => {
      const rect = section.getBoundingClientRect();
      const w = Math.max(1, Math.round(rect.width));
      const h = Math.max(1, Math.round(rect.height));
      canvas.width = w;
      canvas.height = h;
      sizeRef.current = { w, h };
    };
    setSize();
    const ro = new ResizeObserver(setSize);
    ro.observe(section);

    const onMouseMove = (e: MouseEvent) => {
      const rect = section.getBoundingClientRect();
      targetMouseRef.current = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    };
    const onLeave = () => { targetMouseRef.current = { x: -9999, y: -9999 }; };
    const onClick = (e: MouseEvent) => {
      const rect = section.getBoundingClientRect();
      ripplesRef.current.push({ x: e.clientX - rect.left, y: e.clientY - rect.top, radius: 0, opacity: 1, born: performance.now() });
    };

    section.addEventListener("mousemove", onMouseMove);
    section.addEventListener("mouseleave", onLeave);
    section.addEventListener("click", onClick);
    rafRef.current = requestAnimationFrame(animate);

    return () => {
      ro.disconnect();
      section.removeEventListener("mousemove", onMouseMove);
      section.removeEventListener("mouseleave", onLeave);
      section.removeEventListener("click", onClick);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [animate]);

  return (
    <section
      ref={sectionRef}
      className="relative min-h-screen w-full overflow-hidden"
      style={{ background: colorMode === "monochrome" ? "#000000" : "#161618" }}
    >
      <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 z-0 h-full w-full" />
      <div className="relative z-10 flex min-h-screen flex-col items-center justify-center px-6 text-center">
        {badge && (
          <span className="mb-5 rounded-full border border-white/15 px-3 py-1 text-xs font-medium tracking-wide text-white/70">
            {badge}
          </span>
        )}
        <h1 className="max-w-2xl text-4xl font-semibold tracking-tight text-white sm:text-6xl">{heading}</h1>
        <p className="mt-4 max-w-md text-base text-white/50">{subtitle}</p>
        {cta && (
          <button
            className="mt-8 rounded-full px-7 py-3 text-sm font-medium text-white transition-colors"
            style={{ background: colorMode === "monochrome" ? "rgba(255,255,255,0.12)" : "rgba(74,158,255,0.9)" }}
          >
            {cta}
          </button>
        )}
      </div>
    </section>
  );
}`;


const orbitingGlobeHeroComponent = `"use client";
import { useEffect, useRef } from "react";

interface IconDef { src: string; alt: string; }
interface OrbitingGlobeHeroProps {
  eyebrow?: string;
  heading?: string;
  subtitle?: string;
  cta?: string;
  accent?: string;
  bg?: string;
  icons?: IconDef[];
}

const DEFAULT_ICONS: IconDef[] = [
  { src: "https://images.shadcnspace.com/assets/svgs/supabase.svg", alt: "Supabase" },
  { src: "https://images.shadcnspace.com/assets/svgs/gemini.svg", alt: "Gemini" },
  { src: "https://images.shadcnspace.com/assets/svgs/make.svg", alt: "Make" },
  { src: "https://images.shadcnspace.com/assets/svgs/figma.svg", alt: "Figma" },
  { src: "https://images.shadcnspace.com/assets/svgs/slack.svg", alt: "Slack" },
  { src: "https://images.shadcnspace.com/assets/svgs/clude.svg", alt: "Claude" },
  { src: "https://images.shadcnspace.com/assets/svgs/react.svg", alt: "React" },
  { src: "https://images.shadcnspace.com/assets/svgs/python.svg", alt: "Python" },
];

// ring geometry: [tailwind size classes, duration s, per-icon angles, icon count]
const ORBITS = [
  { size: "w-[26rem] h-[26rem] md:w-[45rem] md:h-[45rem]", duration: 18, angles: [-60, 0, 60] },
  { size: "w-[36rem] h-[36rem] md:w-[55rem] md:h-[55rem]", duration: 24, angles: [0, -90] },
  { size: "w-[44rem] h-[44rem] md:w-[66rem] md:h-[66rem]", duration: 30, angles: [-60, 0, 60] },
];

const ORBIT_CSS =
  "@keyframes og-cw{from{transform:rotate(var(--start-angle))}to{transform:rotate(calc(var(--start-angle) + 360deg))}}" +
  "@keyframes og-ccw{from{transform:rotate(var(--start-angle))}to{transform:rotate(calc(var(--start-angle) - 360deg))}}" +
  "@keyframes og-counter-cw{from{transform:rotate(var(--counter-offset,0deg))}to{transform:rotate(calc(var(--counter-offset,0deg) - 360deg))}}" +
  "@keyframes og-counter-ccw{from{transform:rotate(var(--counter-offset,0deg))}to{transform:rotate(calc(var(--counter-offset,0deg) + 360deg))}}";

/** Rotating point-cloud sphere on a canvas (replaces the external ParticleSphereAnimation). */
function ParticleSphere({ accent }: { accent: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const N = 640;
    const pts: { x: number; y: number; z: number }[] = [];
    const phi = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < N; i++) {
      const y = 1 - (i / (N - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const th = phi * i;
      pts.push({ x: Math.cos(th) * r, y, z: Math.sin(th) * r });
    }

    let size = 0;
    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      size = Math.max(1, Math.round(Math.min(rect.width, rect.height)));
      canvas.width = size;
      canvas.height = size;
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    let raf = 0;
    let a = 0;
    const tilt = 0.42;
    const draw = () => {
      raf = requestAnimationFrame(draw);
      a += 0.0035;
      ctx.clearRect(0, 0, size, size);
      const R = size * 0.46;
      const cx = size / 2;
      const cy = size / 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      const ct = Math.cos(tilt), st = Math.sin(tilt);
      for (const p of pts) {
        // rotate around Y then X
        const x1 = p.x * ca - p.z * sa;
        const z1 = p.x * sa + p.z * ca;
        const y1 = p.y * ct - z1 * st;
        const z2 = p.y * st + z1 * ct;
        const depth = (z2 + 1) / 2; // 0 back .. 1 front
        const sx = cx + x1 * R;
        const sy = cy - y1 * R;
        const dot = 0.5 + depth * 1.6;
        ctx.beginPath();
        ctx.arc(sx, sy, dot, 0, Math.PI * 2);
        ctx.fillStyle = accent;
        ctx.globalAlpha = 0.15 + depth * 0.85;
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };
    draw();
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [accent]);

  return (
    <div ref={wrapRef} className="pointer-events-none absolute bottom-0 left-1/2 z-10 aspect-square w-72 -translate-x-1/2 translate-y-1/2 md:w-[36rem]">
      <canvas ref={canvasRef} className="h-full w-full" />
    </div>
  );
}

/** Orbiting-circles hero: a rotating particle globe rising from the bottom, ringed
 *  by counter-rotating integration logos, beneath centered headline copy. */
export default function OrbitingGlobeHero({
  eyebrow = "Integrations",
  heading = "Connect your entire stack.",
  subtitle = "One hub that orbits around the tools your team already loves — synced, automated, always in motion.",
  cta = "Explore integrations",
  accent = "#6366f1",
  bg = "#08080b",
  icons = DEFAULT_ICONS,
}: OrbitingGlobeHeroProps) {
  const slices = [icons.slice(0, 3), icons.slice(3, 5), icons.slice(5, 8)];

  return (
    <section className="relative flex min-h-screen w-full flex-col overflow-hidden" style={{ background: bg, color: "#fff" }}>
      <style>{ORBIT_CSS}</style>

      <div className="relative z-20 mx-auto max-w-2xl px-6 pt-24 text-center md:pt-28">
        {eyebrow && (
          <span className="mb-5 inline-block rounded-full border border-white/15 px-3 py-1 text-xs font-medium uppercase tracking-[0.25em] text-white/70">
            {eyebrow}
          </span>
        )}
        <h1 className="text-4xl font-semibold tracking-tight sm:text-6xl">{heading}</h1>
        <p className="mx-auto mt-4 max-w-md text-base text-white/50">{subtitle}</p>
        {cta && (
          <button className="mt-8 rounded-full px-7 py-3 text-sm font-medium text-white" style={{ background: accent }}>
            {cta}
          </button>
        )}
      </div>

      {/* orbit assembly, anchored to bottom center */}
      <div className="relative w-full flex-1">
        <ParticleSphere accent={accent} />

        {ORBITS.map((orbit, index) => {
          const isCW = index % 2 === 0;
          const orbitAnim = isCW ? "og-cw" : "og-ccw";
          const counterAnim = isCW ? "og-counter-cw" : "og-counter-ccw";
          const base = slices[index] ?? [];
          const allIcons = [
            ...base.map((ic, i) => ({ ...ic, angle: orbit.angles[i] ?? 0 })),
            ...base.map((ic, i) => ({ ...ic, angle: (orbit.angles[i] ?? 0) + 180, alt: ic.alt + "-mirror" })),
          ];
          return (
            <div
              key={index}
              className={"absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 rounded-full border border-white/10 " + orbit.size}
            >
              {allIcons.map((iconData, iconIndex) => (
                <div
                  key={iconIndex}
                  className="absolute left-1/2 top-0 -ml-8 flex h-1/2 origin-bottom flex-col items-center justify-start"
                  style={{ ["--start-angle" as string]: iconData.angle + "deg", animation: orbitAnim + " " + orbit.duration + "s linear infinite" }}
                >
                  <div
                    className="relative z-10 -mt-8 rounded-full border border-white/10 p-3 sm:p-4"
                    style={{ ["--counter-offset" as string]: -iconData.angle + "deg", animation: counterAnim + " " + orbit.duration + "s linear infinite", background: bg }}
                  >
                    <img src={iconData.src} alt={iconData.alt} width={32} height={32} className="h-6 w-6 md:h-8 md:w-8" />
                  </div>
                </div>
              ))}
            </div>
          );
        })}
      </div>
    </section>
  );
}`;


const boomerangHeroComponent = `"use client";
import { useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";

interface Row { num: string; label: string; }
interface BoomerangHeroProps {
  brand?: string;
  navLinks?: string[];
  navCta?: string;
  heading1?: string;
  heading2?: string;
  subtitle?: string;
  heroCta?: string;
  video?: string;
  panelLabel?: string;
  panelHeadingA?: string;
  panelHeadingB?: string;
  panelBody?: string;
  rows?: Row[];
}

const BOOM_CSS =
  "@font-face{font-family:'P22 Mackinac W01 Book';src:url('https://db.onlinewebfonts.com/c/9d4d074c9335825a23cce178ee03b498?family=P22+Mackinac+W01+Book') format('woff2');font-display:swap}" +
  ".boom-serif{font-family:'P22 Mackinac W01 Book',Georgia,serif}" +
  ".boom-scope{font-family:'Inter',sans-serif;-webkit-font-smoothing:antialiased}";

function useBoomStyle() {
  useEffect(() => {
    if (!document.getElementById("boom-style")) {
      const s = document.createElement("style");
      s.id = "boom-style";
      s.textContent = BOOM_CSS;
      document.head.appendChild(s);
    }
    if (!document.getElementById("boom-inter")) {
      const l = document.createElement("link");
      l.id = "boom-inter";
      l.rel = "stylesheet";
      l.href = "https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600&display=swap";
      document.head.appendChild(l);
    }
    if (!document.getElementById("boom-mackinac")) {
      const l = document.createElement("link");
      l.id = "boom-mackinac";
      l.rel = "stylesheet";
      l.href = "https://db.onlinewebfonts.com/c/9d4d074c9335825a23cce178ee03b498?family=P22+Mackinac+W01+Book";
      document.head.appendChild(l);
    }
  }, []);
}

const Logo = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 256 256" fill="currentColor" className={className} aria-hidden>
    <path d="M 144 256 L 27.598 256 L 144 139.598 Z M 256 207.5 L 200 256 L 200 56 L 0 56 L 48 0 L 256 0 Z M 0 204.402 L 0 112 L 92.402 112 Z" />
  </svg>
);

/** Boomerang video background: capture the clip's frames, then ping-pong them on a canvas. */
function BoomerangVideoBg({ src }: { src: string }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const framesRef = useRef<HTMLCanvasElement[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    let stopped = false;
    let lastT = -1;
    const capW = 960;

    const capture = () => {
      if (stopped) return;
      if (video.readyState >= 2 && video.currentTime !== lastT) {
        lastT = video.currentTime;
        const ratio = video.videoHeight / (video.videoWidth || 1);
        const w = Math.min(capW, video.videoWidth || capW);
        const h = Math.round(w * ratio);
        const off = document.createElement("canvas");
        off.width = w;
        off.height = h;
        const octx = off.getContext("2d");
        if (octx) {
          octx.drawImage(video, 0, 0, w, h);
          framesRef.current.push(off);
        }
      }
    };

    const vAny = video as unknown as { requestVideoFrameCallback?: (cb: () => void) => number };
    const useRVFC = typeof vAny.requestVideoFrameCallback === "function";
    let rafId = 0;
    const loopCapture = () => {
      capture();
      if (stopped) return;
      if (useRVFC) vAny.requestVideoFrameCallback!(loopCapture);
      else rafId = requestAnimationFrame(loopCapture);
    };

    const onEnded = () => {
      stopped = true;
      if (framesRef.current.length > 1) {
        const first = framesRef.current[0];
        canvas.width = first.width;
        canvas.height = first.height;
        setReady(true);
      }
    };

    const onCanPlay = () => {
      video.play().catch(() => {});
      if (useRVFC) vAny.requestVideoFrameCallback!(loopCapture);
      else rafId = requestAnimationFrame(loopCapture);
    };

    video.addEventListener("canplay", onCanPlay, { once: true });
    video.addEventListener("ended", onEnded);
    return () => {
      stopped = true;
      if (rafId) cancelAnimationFrame(rafId);
      video.removeEventListener("ended", onEnded);
    };
  }, [src]);

  // ping-pong playback once frames are ready
  useEffect(() => {
    if (!ready) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const frames = framesRef.current;
    let idx = 0;
    let dir = 1;
    let last = 0;
    const interval = 1000 / 30;
    let raf = 0;
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (now - last < interval) return;
      last = now;
      const f = frames[idx];
      if (f) ctx.drawImage(f, 0, 0, canvas.width, canvas.height);
      idx += dir;
      if (idx >= frames.length - 1) { idx = frames.length - 1; dir = -1; }
      else if (idx <= 0) { idx = 0; dir = 1; }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [ready]);

  return (
    <div className="absolute inset-0 z-0 origin-top scale-[1.15] overflow-hidden">
      <video
        ref={videoRef}
        src={src}
        muted
        playsInline
        preload="auto"
        crossOrigin="anonymous"
        className="h-full w-full object-cover object-top"
        style={{ display: ready ? "none" : "block" }}
      />
      <canvas ref={canvasRef} className="h-full w-full object-cover object-top" style={{ display: ready ? "block" : "none" }} />
    </div>
  );
}

/** Boomerang — full-viewport light landing: boomerang video bg, transparent nav,
 *  serif hero, and a bottom "What do we do?" glass info panel. */
export default function BoomerangHero({
  brand = "Boomerang",
  navLinks = ["Product", "Solutions", "Pricing", "Company"],
  navCta = "Book A Demo",
  heading1 = "Build lasting",
  heading2 = "relationships.",
  subtitle = "Conversational AI platform for modern financial institutions — agents that handle the full borrower lifecycle across email, SMS, and voice.",
  heroCta = "Book A Demo",
  video = "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260715_090628_7052d8a6-a094-4341-a4a2-ad58493a67a9.mp4",
  panelLabel = "WHAT DO WE DO?",
  panelHeadingA = "Conversations that",
  panelHeadingB = "build momentum",
  panelBody = "Conversational AI built for regulated financial institutions. Agents that hold a real conversation, plug into the systems you run, and show their work.",
  rows = [
    { num: "01", label: "Conversational" },
    { num: "02", label: "Connected" },
    { num: "03", label: "Compliant" },
  ],
}: BoomerangHeroProps) {
  useBoomStyle();
  const hrefFor = (l: string) => "#" + l.toLowerCase();

  return (
    <section className="boom-scope relative flex h-screen w-full flex-col items-center overflow-hidden bg-white" style={{ color: "#191919" }}>
      <BoomerangVideoBg src={video} />

      {/* Navbar */}
      <nav className="fixed left-0 right-0 top-0 z-50 flex items-center justify-between px-6 py-4 sm:px-10 sm:py-5 md:px-14">
        <a href="#" className="flex items-center gap-2.5" style={{ color: "#191919" }}>
          <Logo className="h-6 w-6" />
          <span className="text-base font-semibold tracking-tight">{brand}</span>
        </a>
        <div className="hidden items-center gap-8 md:flex">
          {navLinks.map((l) => (
            <a key={l} href={hrefFor(l)} className="text-sm transition-colors duration-200" style={{ color: "rgba(25,25,25,0.7)" }} onMouseEnter={(e) => (e.currentTarget.style.color = "#191919")} onMouseLeave={(e) => (e.currentTarget.style.color = "rgba(25,25,25,0.7)")}>
              {l}
            </a>
          ))}
        </div>
        <button className="rounded-lg px-5 py-2.5 text-sm font-medium text-white transition-colors duration-200" style={{ background: "#191919" }}>
          {navCta}
        </button>
      </nav>

      {/* Hero copy */}
      <div className="relative z-10 flex flex-col items-center px-4 pt-24 text-center sm:px-6 sm:pt-26 md:pt-32">
        <h1 className="boom-serif text-4xl font-normal leading-[1.1] tracking-tighter sm:text-5xl md:text-7xl lg:text-8xl">
          {heading1}
          <br />
          {heading2}
        </h1>
        <p className="mt-5 max-w-sm text-sm leading-relaxed sm:mt-6 sm:max-w-md md:mt-8 md:text-base" style={{ color: "rgba(25,25,25,0.7)" }}>
          {subtitle}
        </p>
        <button className="mt-6 rounded-lg px-6 py-3 text-sm font-medium text-white transition-colors duration-200 sm:mt-8 sm:px-8 sm:py-3.5 md:mt-10" style={{ background: "#191919" }}>
          {heroCta}
        </button>
      </div>

      {/* Bottom info panel */}
      <div className="relative z-10 mt-auto w-full max-w-5xl px-4 sm:px-6">
        <div className="border border-b-0 border-gray-200 bg-white/90 px-5 pb-0 pt-8 shadow-sm backdrop-blur-sm sm:px-8 sm:pt-12 md:px-12 md:pt-16">
          <div className="grid gap-6 sm:gap-8 md:grid-cols-2 md:gap-16">
            <div>
              <div className="text-[11px] font-medium uppercase tracking-[0.2em]" style={{ color: "rgba(25,25,25,0.5)" }}>{panelLabel}</div>
              <h2 className="boom-serif mt-3 text-2xl font-normal leading-tight tracking-tight sm:text-3xl md:text-4xl">
                {panelHeadingA}
                <br className="hidden sm:block" /> {panelHeadingB}
              </h2>
            </div>
            <div className="flex items-end">
              <p className="text-sm leading-relaxed md:text-[15px]" style={{ color: "rgba(25,25,25,0.7)" }}>{panelBody}</p>
            </div>
          </div>

          <div className="mt-6 h-px w-full bg-gray-200 sm:mt-8 md:mt-10" />

          <div className="grid gap-2 py-6 sm:grid-cols-3 sm:gap-3">
            {rows.map((r, i) => (
              <div
                key={i}
                className="group flex cursor-pointer items-center justify-between px-4 py-3.5 transition-all duration-200 sm:px-6 sm:py-4"
                style={{ background: "#F4F3F3" }}
                onMouseEnter={(e) => (e.currentTarget.style.background = "#eaeaea")}
                onMouseLeave={(e) => (e.currentTarget.style.background = "#F4F3F3")}
              >
                <span>
                  <span style={{ color: "rgba(25,25,25,0.4)" }}>{r.num}</span>
                  <span className="mx-2" style={{ color: "rgba(25,25,25,0.3)" }}>/</span>
                  <span className="font-medium">{r.label}</span>
                </span>
                <ArrowRight className="h-4 w-4 text-gray-400 transition-all duration-200 group-hover:translate-x-0.5 group-hover:text-gray-700" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}`;


const jarvisTechComponent = `"use client";
import { useRef } from "react";

interface TechItem { title: string; body: string; }
interface JarvisTechProps {
  eyebrow?: string;
  title?: string;
  items?: TechItem[];
  accent?: string;
  bg?: string;
}

const DEFAULT_ITEMS: TechItem[] = [
  { title: "Artificial Intelligence", body: "Adaptive reasoning core that learns from every interaction." },
  { title: "Computer Vision", body: "Real-time perception and object tracking across feeds." },
  { title: "Machine Learning", body: "Continuous model refinement without downtime." },
  { title: "Natural Language", body: "Fluent, context-aware conversation in any channel." },
  { title: "Quantum Computing", body: "Parallel evaluation of millions of decision paths." },
  { title: "Autonomous Systems", body: "Self-directed operation within defined guardrails." },
  { title: "Cloud Intelligence", body: "Elastic compute synchronized across regions." },
  { title: "Predictive Analytics", body: "Forecasts outcomes before they unfold." },
];

/** JARVIS technology showcase — holographic cards that tilt in 3D toward the cursor. */
export default function JarvisTech({
  eyebrow = "Technology",
  title = "The stack behind the intelligence.",
  items = DEFAULT_ITEMS,
  accent = "#22d3ee",
  bg = "#050608",
}: JarvisTechProps) {
  return (
    <section className="relative w-full overflow-hidden px-6 py-24" style={{ background: bg, color: "#eaf6ff" }}>
      <div className="mx-auto max-w-6xl">
        <div className="mb-3 text-xs font-medium uppercase tracking-[0.3em]" style={{ color: accent }}>{eyebrow}</div>
        <h2 className="max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h2>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((it, i) => <TiltCard key={i} item={it} accent={accent} />)}
        </div>
      </div>
    </section>
  );
}

function TiltCard({ item, accent }: { item: TechItem; accent: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const onMove = (e: React.MouseEvent) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = "perspective(700px) rotateY(" + (px * 12).toFixed(2) + "deg) rotateX(" + (-py * 12).toFixed(2) + "deg) translateZ(6px)";
  };
  const reset = () => {
    if (ref.current) ref.current.style.transform = "perspective(700px) rotateY(0deg) rotateX(0deg)";
  };
  return (
    <div
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={reset}
      className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-sm transition-transform duration-150 will-change-transform"
      style={{ boxShadow: "0 0 0 1px rgba(34,211,238,0.05) inset" }}
    >
      <span className="mb-4 inline-block h-2.5 w-2.5 rounded-full" style={{ background: accent, boxShadow: "0 0 12px " + accent }} />
      <div className="text-base font-semibold">{item.title}</div>
      <p className="mt-2 text-sm leading-relaxed text-white/55">{item.body}</p>
    </div>
  );
}`;


const jarvisHeroComponent = `"use client";
import { useEffect, useRef, useState } from "react";

interface JarvisHeroProps {
  heading?: string;
  subheading?: string;
  description?: string;
  cta1?: string;
  cta2?: string;
  accent?: string;
  alert?: string;
  bg?: string;
}

const JARVIS_CSS =
  "@keyframes jv-spin{to{transform:rotate(360deg)}}" +
  "@keyframes jv-spin-rev{to{transform:rotate(-360deg)}}" +
  "@keyframes jv-pulse{0%,100%{opacity:.55;transform:scale(1)}50%{opacity:1;transform:scale(1.06)}}" +
  "@keyframes jv-blink{0%,100%{opacity:.15}50%{opacity:1}}" +
  "@keyframes jv-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-12px)}}" +
  "@keyframes jv-scan{0%{transform:translateY(-10%);opacity:0}10%{opacity:.7}90%{opacity:.7}100%{transform:translateY(110%);opacity:0}}" +
  "@keyframes jv-alert{0%,100%{opacity:.35;box-shadow:0 0 0 0 rgba(255,59,48,0)}50%{opacity:1;box-shadow:0 0 22px 2px rgba(255,59,48,0.35)}}";

// HUD "windows" drifting behind the eye. err:true = red alert window.
const WINDOWS = [
  { l: "4%", t: "16%", w: 210, title: "CORE.TEMP", err: false, lines: ["42.6°C", "NOMINAL"], d: 0, dur: 9 },
  { l: "77%", t: "12%", w: 220, title: "POWER.DIST", err: false, lines: ["98.2%", "STABLE"], d: 1.4, dur: 11 },
  { l: "3%", t: "58%", w: 205, title: "NEURAL.NET", err: false, lines: ["ACTIVE", "12.8M ops/s"], d: 0.8, dur: 10 },
  { l: "78%", t: "56%", w: 225, title: "SATELLITE", err: false, lines: ["LOCKED", "GEO-4471"], d: 2.1, dur: 12 },
  { l: "40%", t: "6%", w: 180, title: "RADAR.SWEEP", err: false, lines: ["SCANNING…"], d: 1.1, dur: 8 },
  { l: "62%", t: "76%", w: 200, title: "ARMOR.INT", err: false, lines: ["100%"], d: 1.9, dur: 13 },
  { l: "18%", t: "80%", w: 210, title: "REACTOR.FLUX", err: true, lines: ["⚠ OVERLOAD", "87% → RISING"], d: 0.5, dur: 9.5 },
  { l: "70%", t: "34%", w: 190, title: "SIGNAL", err: true, lines: ["⚠ SIGNAL LOST", "RECONNECTING"], d: 1.7, dur: 10.5 },
];

/** JARVIS hero — Iron-Man palette (arc-reactor blue-white + alert red) with a
 *  rotating holographic eye, drifting HUD windows, error/alert panels, corner
 *  brackets, scanning beam and cursor-reactive parallax. */
export default function JarvisHero({
  heading = "JARVIS",
  subheading = "An Advanced Artificial Intelligence Interface",
  description = "Experience the future of intelligent computing through a cinematic AI operating system that analyzes, learns, visualizes, and responds in real time.",
  cta1 = "Launch System",
  cta2 = "Explore Interface",
  accent = "#9bd6ff",
  alert = "#ff3b30",
  bg = "#050608",
}: JarvisHeroProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const eyeRef = useRef<HTMLDivElement>(null);
  const panelWrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hot, setHot] = useState(false);

  useEffect(() => {
    if (!document.getElementById("jarvis-css")) {
      const s = document.createElement("style");
      s.id = "jarvis-css";
      s.textContent = JARVIS_CSS;
      document.head.appendChild(s);
    }
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    let raf = 0;
    let tx = 0, ty = 0, cx = 0, cy = 0;
    const onMove = (e: MouseEvent) => {
      const r = section.getBoundingClientRect();
      tx = (e.clientX - r.left) / r.width - 0.5;
      ty = (e.clientY - r.top) / r.height - 0.5;
    };
    const onLeave = () => { tx = 0; ty = 0; };
    section.addEventListener("mousemove", onMove);
    section.addEventListener("mouseleave", onLeave);
    const loop = () => {
      raf = requestAnimationFrame(loop);
      cx += (tx - cx) * 0.06;
      cy += (ty - cy) * 0.06;
      if (eyeRef.current)
        eyeRef.current.style.transform =
          "translate(" + (cx * 26).toFixed(2) + "px," + (cy * 26).toFixed(2) + "px) perspective(900px) rotateY(" + (cx * 16).toFixed(2) + "deg) rotateX(" + (-cy * 16).toFixed(2) + "deg)";
      if (panelWrapRef.current)
        panelWrapRef.current.style.transform = "translate(" + (cx * -42).toFixed(2) + "px," + (cy * -42).toFixed(2) + "px)";
    };
    loop();
    return () => {
      cancelAnimationFrame(raf);
      section.removeEventListener("mousemove", onMove);
      section.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    if (!section || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let w = 0, h = 0;
    const resize = () => {
      const r = section.getBoundingClientRect();
      w = canvas.width = Math.max(1, Math.round(r.width));
      h = canvas.height = Math.max(1, Math.round(r.height));
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(section);
    const N = 95;
    const ps = Array.from({ length: N }, () => ({ x: Math.random(), y: Math.random(), s: 0.4 + Math.random() * 1.6, v: 0.02 + Math.random() * 0.06, a: Math.random(), red: Math.random() < 0.15 }));
    let raf = 0;
    const draw = () => {
      raf = requestAnimationFrame(draw);
      ctx.clearRect(0, 0, w, h);
      for (const p of ps) {
        p.y -= p.v / 100;
        if (p.y < 0) p.y = 1;
        p.a += 0.02;
        ctx.beginPath();
        ctx.arc(p.x * w, p.y * h, p.s, 0, Math.PI * 2);
        ctx.fillStyle = p.red ? alert : accent;
        ctx.globalAlpha = 0.12 + Math.abs(Math.sin(p.a)) * 0.38;
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };
    draw();
    return () => { cancelAnimationFrame(raf); ro.disconnect(); };
  }, [accent, alert]);

  const spd = hot ? 0.55 : 1;
  const ring = (size: number, dur: number, rev: boolean, opts: React.CSSProperties) => (
    <div className="absolute rounded-full" style={{ width: size, height: size, left: "50%", top: "50%", marginLeft: -size / 2, marginTop: -size / 2, animation: (rev ? "jv-spin-rev " : "jv-spin ") + (dur * spd) + "s linear infinite", ...opts }} />
  );
  const bracket = (pos: React.CSSProperties) => (
    <div className="absolute h-10 w-10" style={{ ...pos, borderColor: accent, opacity: 0.5 }} />
  );

  return (
    <section ref={sectionRef} className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden px-6 py-24 text-center" style={{ background: bg, color: "#eaf6ff" }}>
      <div className="pointer-events-none absolute inset-0" style={{ background: "radial-gradient(60% 50% at 50% 45%, rgba(155,214,255,0.12), transparent 70%), radial-gradient(45% 40% at 82% 82%, rgba(255,59,48,0.08), transparent 70%)" }} />
      <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 z-0 h-full w-full" />

      {/* scanning beam */}
      <div className="pointer-events-none absolute inset-x-0 z-0 h-24" style={{ background: "linear-gradient(180deg, transparent, " + accent + "22, transparent)", animation: "jv-scan 6s linear infinite" }} />

      {/* corner HUD brackets */}
      <div className="pointer-events-none absolute inset-6 z-0">
        {bracket({ left: 0, top: 0, borderLeft: "2px solid", borderTop: "2px solid" })}
        {bracket({ right: 0, top: 0, borderRight: "2px solid", borderTop: "2px solid" })}
        {bracket({ left: 0, bottom: 0, borderLeft: "2px solid", borderBottom: "2px solid" })}
        {bracket({ right: 0, bottom: 0, borderRight: "2px solid", borderBottom: "2px solid" })}
      </div>

      {/* top system status strip */}
      <div className="pointer-events-none absolute left-1/2 top-6 z-10 flex -translate-x-1/2 items-center gap-4 rounded-full border px-5 py-1.5 text-[10px] tracking-[0.25em] backdrop-blur-sm" style={{ borderColor: "rgba(155,214,255,0.25)", background: "rgba(155,214,255,0.04)" }}>
        <span className="flex items-center gap-1.5" style={{ color: accent }}><span className="h-1.5 w-1.5 rounded-full" style={{ background: accent, boxShadow: "0 0 8px " + accent }} /> SYS.LINK ONLINE</span>
        <span className="text-white/30">FLUX 98%</span>
        <span className="flex items-center gap-1.5" style={{ color: alert }}><span className="h-1.5 w-1.5 rounded-full" style={{ background: alert, animation: "jv-blink 1s ease-in-out infinite" }} /> SECTOR-7 ALERT</span>
      </div>

      {/* HUD windows */}
      <div ref={panelWrapRef} className="pointer-events-none absolute inset-0 z-0">
        {WINDOWS.map((win, i) => {
          const c = win.err ? alert : accent;
          return (
            <div key={i} className="absolute overflow-hidden rounded-lg border backdrop-blur-sm" style={{ left: win.l, top: win.t, width: win.w, borderColor: win.err ? "rgba(255,59,48,0.4)" : "rgba(155,214,255,0.25)", background: win.err ? "rgba(255,59,48,0.05)" : "rgba(155,214,255,0.03)", opacity: win.err ? 0.6 : 0.22, animation: (win.err ? "jv-alert 1.6s ease-in-out infinite, " : "") + "jv-float " + win.dur + "s ease-in-out " + win.d + "s infinite" }}>
              {/* title bar */}
              <div className="flex items-center justify-between px-2.5 py-1" style={{ borderBottom: "1px solid " + (win.err ? "rgba(255,59,48,0.3)" : "rgba(155,214,255,0.2)") }}>
                <span className="flex items-center gap-1">
                  <span className="h-1.5 w-1.5 rounded-full" style={{ background: c }} />
                  <span className="h-1.5 w-1.5 rounded-full" style={{ background: c, opacity: 0.5 }} />
                  <span className="h-1.5 w-1.5 rounded-full" style={{ background: c, opacity: 0.3 }} />
                </span>
                <span className="text-[8px] tracking-[0.25em]" style={{ color: c }}>{win.title}</span>
              </div>
              <div className="px-3 py-2 text-left">
                {win.lines.map((ln, k) => (
                  <div key={k} className={k === 0 ? "text-sm font-semibold" : "text-[10px]"} style={{ color: k === 0 ? "#eaf6ff" : c }}>{ln}</div>
                ))}
                <div className="mt-2 flex gap-0.5">
                  {Array.from({ length: 12 }).map((_, b) => (
                    <span key={b} className="h-3 w-1 rounded-sm" style={{ background: c, opacity: 0.2 + ((b + i) % 4) * 0.2 }} />
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* AI EYE */}
      <div ref={eyeRef} className="relative z-10 mb-12" style={{ width: 340, height: 340, transition: "filter .4s", filter: hot ? "brightness(1.45)" : "brightness(1)" }} onMouseEnter={() => setHot(true)} onMouseLeave={() => setHot(false)}>
        {ring(360, 22, false, { border: "1px solid rgba(255,59,48,0.35)", animation: "jv-alert 2.4s ease-in-out infinite" })}
        {ring(340, 26, false, { border: "1px solid rgba(155,214,255,0.4)", boxShadow: "0 0 40px rgba(155,214,255,0.18) inset" })}
        {ring(300, 20, true, { border: "1px dashed rgba(155,214,255,0.5)" })}
        {ring(250, 14, false, { border: "2px solid transparent", borderTopColor: accent, borderRightColor: "rgba(155,214,255,0.3)" })}
        {ring(200, 30, true, { border: "1px solid rgba(255,255,255,0.12)" })}
        {ring(250, 6, false, { background: "conic-gradient(from 0deg, " + accent + "66, transparent 42%)", maskImage: "radial-gradient(circle, transparent 55%, #000 56%)", WebkitMaskImage: "radial-gradient(circle, transparent 55%, #000 56%)" })}
        {Array.from({ length: 12 }).map((_, i) => (
          <span key={i} className="absolute h-1.5 w-1.5 rounded-full" style={{ left: "50%", top: "50%", background: i % 6 === 0 ? alert : accent, transform: "rotate(" + i * 30 + "deg) translateY(-158px)", transformOrigin: "0 0", marginLeft: -3, marginTop: -3, animation: "jv-blink " + (1.4 + (i % 5) * 0.3) + "s ease-in-out infinite" }} />
        ))}
        {/* arc-reactor core (blue-white) */}
        <div className="absolute rounded-full" style={{ width: 120, height: 120, left: "50%", top: "50%", marginLeft: -60, marginTop: -60, background: "radial-gradient(circle, #ffffff 0%, " + accent + " 40%, rgba(155,214,255,0.15) 70%, transparent 72%)", boxShadow: "0 0 70px " + accent, animation: "jv-pulse 2.6s ease-in-out infinite" }} />
        <div className="absolute rounded-full" style={{ width: 34, height: 34, left: "50%", top: "50%", marginLeft: -17, marginTop: -17, background: "#ffffff", boxShadow: "0 0 34px #fff" }} />
      </div>

      {/* Hero text */}
      <div className="relative z-10">
        <h1 className="text-6xl font-bold tracking-[0.15em] sm:text-8xl" style={{ textShadow: "0 0 40px " + accent + "aa", background: "linear-gradient(180deg,#ffffff, " + accent + ")", WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>{heading}</h1>
        <p className="mt-4 text-sm uppercase tracking-[0.35em]" style={{ color: accent }}>{subheading}</p>
        <p className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-white/60 sm:text-base">{description}</p>
        <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
          <button className="rounded-md px-7 py-3 text-sm font-medium tracking-wide transition-all" style={{ color: "#050608", background: accent, boxShadow: "0 0 30px " + accent + "88" }}>{cta1}</button>
          <button className="rounded-md border px-7 py-3 text-sm font-medium tracking-wide transition-all" style={{ borderColor: alert, color: alert, boxShadow: "0 0 20px " + alert + "33 inset" }}>{cta2}</button>
        </div>
      </div>
    </section>
  );
}`;

const jarvisDashboardComponent = `"use client";
import { useEffect, useRef } from "react";

interface JarvisDashboardProps {
  title?: string;
  subtitle?: string;
  accent?: string;
  bg?: string;
}

/** JARVIS interactive dashboard — continuously animated canvas gauges, a live
 *  line graph and resource meters. */
export default function JarvisDashboard({
  title = "System Telemetry",
  subtitle = "Real-time diagnostics across every subsystem.",
  accent = "#22d3ee",
  bg = "#050608",
}: JarvisDashboardProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let w = 0, h = 0;
    const resize = () => {
      const r = wrap.getBoundingClientRect();
      w = canvas.width = Math.max(1, Math.round(r.width));
      h = canvas.height = Math.max(1, Math.round(r.height));
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    const hist: number[] = Array.from({ length: 120 }, () => 0.5);
    let raf = 0;
    let t = 0;

    const gauge = (cx: number, cy: number, rad: number, val: number, label: string) => {
      ctx.beginPath();
      ctx.arc(cx, cy, rad, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(255,255,255,0.08)";
      ctx.lineWidth = 6;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy, rad, -Math.PI / 2, -Math.PI / 2 + val * Math.PI * 2);
      ctx.strokeStyle = accent;
      ctx.lineWidth = 6;
      ctx.lineCap = "round";
      ctx.stroke();
      ctx.fillStyle = "#eaf6ff";
      ctx.textAlign = "center";
      ctx.font = "600 " + Math.round(rad * 0.5) + "px Inter, sans-serif";
      ctx.fillText(Math.round(val * 100) + "%", cx, cy + rad * 0.16);
      ctx.fillStyle = "rgba(234,246,255,0.5)";
      ctx.font = "500 11px Inter, sans-serif";
      ctx.fillText(label, cx, cy + rad + 20);
    };

    const draw = () => {
      raf = requestAnimationFrame(draw);
      t += 0.016;
      ctx.clearRect(0, 0, w, h);

      const cpu = 0.5 + Math.sin(t * 0.9) * 0.25 + Math.sin(t * 3.1) * 0.08;
      const mem = 0.55 + Math.sin(t * 0.5 + 1) * 0.2;
      const net = 0.5 + Math.sin(t * 1.4 + 2) * 0.3;

      const gy = h * 0.34;
      const gr = Math.min(w / 9, 46);
      gauge(w * 0.22, gy, gr, Math.max(0.02, Math.min(0.99, cpu)), "CPU");
      gauge(w * 0.5, gy, gr, Math.max(0.02, Math.min(0.99, mem)), "MEMORY");
      gauge(w * 0.78, gy, gr, Math.max(0.02, Math.min(0.99, net)), "NETWORK");

      // live line graph
      hist.push(0.5 + Math.sin(t * 2) * 0.28 + (Math.sin(t * 7) * 0.06));
      hist.shift();
      const gx0 = w * 0.08, gx1 = w * 0.92, gyBase = h * 0.82, gh = h * 0.28;
      ctx.beginPath();
      hist.forEach((v, i) => {
        const x = gx0 + (i / (hist.length - 1)) * (gx1 - gx0);
        const y = gyBase - v * gh;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      });
      ctx.strokeStyle = accent;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.lineTo(gx1, gyBase);
      ctx.lineTo(gx0, gyBase);
      ctx.closePath();
      const grd = ctx.createLinearGradient(0, gyBase - gh, 0, gyBase);
      grd.addColorStop(0, "rgba(34,211,238,0.25)");
      grd.addColorStop(1, "rgba(34,211,238,0)");
      ctx.fillStyle = grd;
      ctx.fill();
    };
    draw();
    return () => { cancelAnimationFrame(raf); ro.disconnect(); };
  }, [accent]);

  const alert = "#ff3b30";
  const meters = [
    { label: "POWER OUTPUT", v: 92, danger: false },
    { label: "THREAT LEVEL", v: 68, danger: true },
    { label: "CORE LOAD", v: 64, danger: false },
    { label: "SIGNAL", v: 88, danger: false },
  ];

  return (
    <section className="relative w-full overflow-hidden px-6 py-24" style={{ background: bg, color: "#eaf6ff" }}>
      <div className="mx-auto max-w-6xl">
        <div className="mb-3 text-xs font-medium uppercase tracking-[0.3em]" style={{ color: accent }}>Interactive Dashboard</div>
        <h2 className="max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h2>
        <p className="mt-3 max-w-lg text-sm text-white/50">{subtitle}</p>

        <div className="mt-10 grid gap-4 md:grid-cols-[2fr_1fr]">
          <div ref={wrapRef} className="relative h-[360px] rounded-2xl border border-white/10 bg-white/[0.02] p-4 backdrop-blur-sm">
            <canvas ref={canvasRef} className="h-full w-full" />
          </div>
          <div className="flex flex-col justify-center gap-5 rounded-2xl border border-white/10 bg-white/[0.02] p-6 backdrop-blur-sm">
            {meters.map((m) => {
              const c = m.danger ? alert : accent;
              return (
                <div key={m.label}>
                  <div className="mb-2 flex justify-between text-[11px] tracking-widest text-white/50">
                    <span>{m.label}</span>
                    <span style={{ color: c }}>{m.v}%</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                    <div className="h-full rounded-full" style={{ width: m.v + "%", background: c, boxShadow: "0 0 12px " + c }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}`;

const jarvisFooterComponent = `"use client";
import { useEffect, useRef, useState } from "react";

interface JarvisFooterProps {
  logs?: string[];
  accent?: string;
  alert?: string;
  bg?: string;
}

const STATUS = [
  ["SYSTEM STATUS", "ONLINE", false],
  ["AI CORE", "ACTIVE", false],
  ["NETWORK", "CONNECTED", false],
  ["POWER", "100%", false],
  ["THREAT LEVEL", "ELEVATED", true],
  ["SECURITY LEVEL", "MAXIMUM", false],
] as const;

const isErr = (l: string) => /warn|error|alert|lost|overload|fail/i.test(l);

/** JARVIS footer — a command console with a typewriter log stream + status grid. */
export default function JarvisFooter({
  logs = [
    "> initializing neural lattice ...",
    "> calibrating optical sensors ... OK",
    "> WARNING: reactor flux 87% — recalibrating",
    "> handshake with satellite uplink ... OK",
    "> ALERT: sector-7 anomaly detected",
    "> all subsystems operational",
  ],
  accent = "#9bd6ff",
  alert = "#ff3b30",
  bg = "#050608",
}: JarvisFooterProps) {
  const [lines, setLines] = useState<string[]>([]);
  const [typed, setTyped] = useState("");
  const idxRef = useRef(0);
  const charRef = useRef(0);

  useEffect(() => {
    setLines([]);
    setTyped("");
    idxRef.current = 0;
    charRef.current = 0;
    let raf = 0;
    let last = 0;
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (now - last < 45) return;
      last = now;
      const li = idxRef.current;
      if (li >= logs.length) {
        // hold, then restart
        if (now % 4000 < 45) { setLines([]); setTyped(""); idxRef.current = 0; charRef.current = 0; }
        return;
      }
      const full = logs[li];
      charRef.current++;
      if (charRef.current <= full.length) {
        setTyped(full.slice(0, charRef.current));
      } else {
        setLines((prev) => [...prev, full]);
        setTyped("");
        idxRef.current++;
        charRef.current = 0;
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [logs]);

  return (
    <footer className="relative w-full overflow-hidden px-6 py-16" style={{ background: bg, color: "#eaf6ff" }}>
      <div className="mx-auto max-w-6xl">
        <div className="grid gap-6 md:grid-cols-2">
          {/* console */}
          <div className="rounded-2xl border border-white/10 bg-black/40 p-5 font-mono text-[13px] leading-relaxed backdrop-blur-sm">
            <div className="mb-3 flex items-center gap-2 text-[11px] tracking-widest text-white/40">
              <span className="h-2 w-2 rounded-full" style={{ background: accent, boxShadow: "0 0 10px " + accent }} />
              COMMAND CONSOLE
            </div>
            {lines.map((l, i) => (
              <div key={i} style={{ color: isErr(l) ? alert : accent }}>{l}</div>
            ))}
            {typed && (
              <div style={{ color: isErr(typed) ? alert : accent }}>
                {typed}
                <span className="ml-0.5 inline-block h-3.5 w-1.5 animate-pulse align-middle" style={{ background: isErr(typed) ? alert : accent }} />
              </div>
            )}
          </div>

          {/* status grid */}
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {STATUS.map(([k, v, danger]) => {
              const c = danger ? alert : accent;
              return (
                <div key={k} className="flex items-center justify-between rounded-xl border px-4 py-3 backdrop-blur-sm" style={{ borderColor: danger ? "rgba(255,59,48,0.3)" : "rgba(255,255,255,0.1)", background: danger ? "rgba(255,59,48,0.05)" : "rgba(255,255,255,0.02)" }}>
                  <span className="text-[11px] tracking-widest text-white/50">{k}</span>
                  <span className="flex items-center gap-2 text-sm font-medium" style={{ color: c }}>
                    <span className="h-1.5 w-1.5 rounded-full" style={{ background: c, boxShadow: "0 0 8px " + c }} />
                    {v}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
        <div className="mt-8 text-center text-[11px] tracking-[0.3em] text-white/30">JARVIS · ADVANCED INTELLIGENCE INTERFACE</div>
      </div>
    </footer>
  );
}`;






const waterfallSceneComponent = `import { useEffect, useRef } from "react";
import * as THREE from "three";

// ── shared FBM noise (falling-water curtain foam) ──────────────────────────────
const NOISE = \`
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
float noise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.0-2.0*f);
  float a=hash(i),b=hash(i+vec2(1.0,0.0)),c=hash(i+vec2(0.0,1.0)),d=hash(i+vec2(1.0,1.0));
  return mix(mix(a,b,f.x),mix(c,d,f.x),f.y); }
float fbm(vec2 p){ float v=0.0,a=0.5; for(int i=0;i<5;i++){ v+=a*noise(p); p*=2.02; a*=0.5; } return v; }\`;

// ── pool water — Gerstner (reused from the project's water lib) ─────────────────
const WATER_VERT = \`
uniform float uTime; uniform float uWaves; uniform vec2 uWind;
varying vec3 vW; varying vec3 vN;
vec3 gerstner(vec4 w, vec3 p, inout vec3 tang, inout vec3 binorm){
  float k = 6.28318530718 / w.w; float c = sqrt(9.8 / k); vec2 d = normalize(w.xy);
  float f = k * (dot(d, p.xz) - c * uTime); float a = w.z / k; float s = sin(f), co = cos(f);
  tang += vec3(-d.x*d.x*(w.z*s), d.x*(w.z*co), -d.x*d.y*(w.z*s));
  binorm += vec3(-d.x*d.y*(w.z*s), d.y*(w.z*co), -d.y*d.y*(w.z*s));
  return vec3(d.x*(a*co), a*s, d.y*(a*co));
}
void main(){
  vec3 p = position; vec3 tang = vec3(1.0,0.0,0.0), binorm = vec3(0.0,0.0,1.0); vec3 disp = vec3(0.0);
  vec2 w = normalize(uWind + vec2(0.001)); float amp = uWaves;
  disp += gerstner(vec4(w,               0.10*amp, 22.0), p, tang, binorm);
  disp += gerstner(vec4(w.yx*vec2(1,-1), 0.08*amp, 12.0), p, tang, binorm);
  disp += gerstner(vec4(vec2(0.7,0.4),   0.05*amp,  6.0), p, tang, binorm);
  vec3 np = p + disp;
  vN = normalize(cross(binorm, tang));
  vec4 wp = modelMatrix * vec4(np, 1.0); vW = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}\`;

const WATER_FRAG = \`
precision highp float;
\${NOISE}
uniform float uTime; uniform vec3 uSunPos; uniform vec3 uSunColor; uniform vec3 uDeep; uniform vec3 uShallow; uniform vec3 uSky; uniform vec3 uImpact;
uniform float uFlash; uniform vec3 uFlashColor;
varying vec3 vW; varying vec3 vN;
void main(){
  vec3 N = normalize(vN);
  vec3 V = normalize(cameraPosition - vW);
  vec3 L = normalize(uSunPos - vW);
  float fres = pow(1.0 - max(dot(N,V),0.0), 5.0);
  vec3 R = reflect(-V, N);
  float sd = max(dot(R, L), 0.0);
  float glint = pow(sd, 800.0) * 10.0 + pow(sd, 60.0) * 1.4;
  float caust = fbm(vW.xz * 0.5 + uTime * 0.4);
  caust = pow(caust, 3.0) * 0.5;
  vec3 c = mix(uDeep, uShallow, clamp(fres*1.4 + caust, 0.0, 1.0));
  c += uSky * fres * 0.5;
  c += uSunColor * glint;
  c += uSunColor * caust * 0.4;
  float dImp = distance(vW.xz, uImpact.xz);
  float foam = smoothstep(9.0, 2.0, dImp) * (0.5 + 0.5*fbm(vW.xz*1.2 + uTime*1.5));
  c = mix(c, vec3(0.95,0.98,1.0), clamp(foam,0.0,0.8));
  c += uFlashColor * uFlash * (0.3 + fres*0.8);
  gl_FragColor = vec4(c, 1.0);
}\`;

// ── falling water curtain (flows top → bottom) ─────────────────────────────────
const FALL_VERT = \`
uniform float uTime; varying vec2 vUv; varying vec3 vW;
void main(){ vUv = uv; vec3 p = position;
  p.x += sin(p.y*0.5 + uTime*2.0)*0.10*(1.0-uv.y);
  vec4 wp = modelMatrix * vec4(p,1.0); vW = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp; }\`;
const FALL_FRAG = \`
precision highp float;
\${NOISE}
uniform float uTime; uniform vec3 uWater; uniform float uFlow;
varying vec2 vUv; varying vec3 vW;
void main(){
  float y = vUv.y;                                   // 0 = bottom (impact), 1 = top (lip)
  // streaks scroll DOWN the sheet
  float streak  = fbm(vec2(vUv.x*14.0, vUv.y*7.0 + uTime*uFlow));
  float streak2 = fbm(vec2(vUv.x*30.0, vUv.y*12.0 + uTime*uFlow*1.7));
  float foam = smoothstep(0.35,0.9, streak*0.6+streak2*0.4);
  vec3 col = mix(uWater, vec3(1.0), foam*0.9);
  col = mix(col, vec3(1.0), smoothstep(0.14,0.0,y)*0.95);   // heavy foam at the base impact
  col += vec3(1.0)*smoothstep(0.97,1.0,y)*0.4;              // bright lip at the top
  float edge = smoothstep(0.0,0.10,vUv.x)*smoothstep(1.0,0.90,vUv.x);
  float alpha = (0.6 + foam*0.4) * edge;
  gl_FragColor = vec4(col, alpha);
}\`;

const SKY_VERT = \`varying vec3 vDir; void main(){ vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }\`;
const SKY_FRAG = \`precision highp float; uniform vec3 uTop; uniform vec3 uHor; uniform vec3 uSunColor; uniform vec3 uSunDir; uniform float uSunVis; uniform float uFlash; uniform vec3 uFlashColor;
varying vec3 vDir;
void main(){ vec3 d = normalize(vDir); float h = clamp(d.y*0.5+0.5,0.0,1.0);
  vec3 c = mix(uHor, uTop, pow(h,0.75));
  float sd = max(dot(d, normalize(uSunDir)),0.0);
  c += uSunColor * pow(sd, 220.0) * 3.0 * uSunVis;
  c += uSunColor * pow(sd, 8.0) * 0.35 * uSunVis;
  c += uFlashColor * uFlash * 0.5;
  gl_FragColor = vec4(c,1.0); }\`;

const SPRAY_VERT = \`uniform float uSize; attribute float aLife; varying float vLife;
void main(){ vLife = aLife; vec4 mv = modelViewMatrix * vec4(position,1.0); gl_Position = projectionMatrix * mv; gl_PointSize = uSize * (0.4+aLife) * (300.0/max(-mv.z,1.0)); }\`;
const SPRAY_FRAG = \`precision highp float; uniform vec3 uColor; varying float vLife;
void main(){ vec2 c = gl_PointCoord-0.5; float d=length(c); if(d>0.5) discard;
  gl_FragColor = vec4(uColor, smoothstep(0.5,0.0,d)*vLife); }\`;

// ── rain (reused technique from PondReflect) ──────────────────────────────────
const RAIN_VERT = \`
uniform float uTime; uniform float uFall; uniform float uTop; uniform vec2 uWind;
attribute float aSeed;
void main(){ vec3 p = position; float span = uTop * 2.0;
  float fall = mod(uTime * uFall + aSeed * span, span);
  p.y = uTop - fall;
  p.x += uWind.x * (uTop - p.y) * 0.02; p.z += uWind.y * (uTop - p.y) * 0.02;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = 2.4 * (300.0 / max(-mv.z, 1.0)); }\`;
const RAIN_FRAG = \`precision highp float; uniform float uFlash; uniform vec3 uColor; uniform float uOpacity;
void main(){ vec2 c = gl_PointCoord - 0.5; float d = length(vec2(c.x*3.0, c.y*0.5)); if(d>0.5) discard;
  gl_FragColor = vec4(uColor + uFlash*0.6, (uOpacity + uFlash*0.5) * smoothstep(0.5,0.0,d)); }\`;

type Weather = "sunny" | "cloudy" | "rain" | "storm";
const WCFG: Record<Weather, { top: string; hor: string; sun: number; sunVis: number; rain: number; fog: number; hemi: number; thunder: boolean; exposure: number }> = {
  sunny: { top: "#8fb8d6", hor: "#dfeaf2", sun: 2.6, sunVis: 1, rain: 0, fog: 0.010, hemi: 0.95, thunder: false, exposure: 1.05 },
  cloudy: { top: "#9aa9b6", hor: "#c6d0d8", sun: 1.0, sunVis: 0.25, rain: 0, fog: 0.016, hemi: 0.75, thunder: false, exposure: 0.98 },
  rain: { top: "#6b7883", hor: "#8b96a0", sun: 0.6, sunVis: 0.1, rain: 1, fog: 0.022, hemi: 0.6, thunder: false, exposure: 0.92 },
  storm: { top: "#262b33", hor: "#363c44", sun: 0.35, sunVis: 0, rain: 1.7, fog: 0.03, hemi: 0.42, thunder: true, exposure: 0.9 },
};

interface WaterfallSceneProps {
  eyebrow?: string; title?: string; subtitle?: string;
  weather?: Weather;
  flow?: number; spray?: number; mist?: number; fireflies?: number; waves?: number;
  sunX?: number; sunY?: number; sunColor?: string; waterColor?: string; exposure?: number;
  accent?: string; bg?: string; fg?: string;
}
const col = (hex: string) => new THREE.Color(hex);

/** Cinematic waterfall (WebGL): a top→bottom foam curtain crashing on scattered
 *  wet rocks below a craggy rock mountain, a Gerstner-wave pool (reused water lib)
 *  glinting the sun, spray/mist, optional fireflies, and switchable weather
 *  (sunny / cloudy / rain / thunderstorm with lightning). */
export default function WaterfallScene({
  eyebrow = "Wild Places",
  title = "Where the river falls.",
  subtitle = "Water tips over the cliff, shatters white on the rocks, and settles into a pool that catches the light.",
  weather = "sunny",
  flow = 1, spray = 1, mist = 1, fireflies = 0, waves = 1,
  sunX = 78, sunY = 30, sunColor = "#fff4d6", waterColor = "#22506b", exposure = 1.05,
  accent = "#bfe6ff", bg = "#8fb8d6", fg = "#ffffff",
}: WaterfallSceneProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const params = useRef<any>({});
  params.current = { weather, flow, spray, mist, fireflies, waves, sunX, sunY, sunColor, waterColor, exposure, bg };

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const scene = new THREE.Scene();
    scene.background = col(bg);
    scene.fog = new THREE.FogExp2(col(bg), 0.012);
    const camera = new THREE.PerspectiveCamera(52, 1, 0.1, 2000);
    camera.position.set(0, 10, 26);

    const IMPACT = new THREE.Vector3(0, 0.6, -9);
    const flashCol = col("#e8f0ff");

    const sunDir = new THREE.Vector3(), sunPos = new THREE.Vector3();
    const setSun = () => {
      const P = params.current;
      const az = THREE.MathUtils.degToRad((P.sunX / 100 - 0.5) * 150);
      const el = THREE.MathUtils.degToRad(THREE.MathUtils.lerp(60, 8, P.sunY / 100));
      sunDir.set(Math.cos(el) * Math.sin(az), Math.sin(el), -Math.cos(el) * Math.cos(az)).normalize();
      sunPos.copy(sunDir).multiplyScalar(400);
    };
    setSun();

    // sky dome
    const skyMat = new THREE.ShaderMaterial({ vertexShader: SKY_VERT, fragmentShader: SKY_FRAG, side: THREE.BackSide, depthWrite: false, uniforms: { uTop: { value: col(bg) }, uHor: { value: col("#dfeaf2") }, uSunColor: { value: col(sunColor) }, uSunDir: { value: sunDir }, uSunVis: { value: 1 }, uFlash: { value: 0 }, uFlashColor: { value: flashCol } } });
    scene.add(new THREE.Mesh(new THREE.SphereGeometry(900, 32, 16), skyMat));

    // lights
    const hemi = new THREE.HemisphereLight(0xdfeefc, 0x2a3a30, 0.95);
    scene.add(hemi);
    const sun = new THREE.DirectionalLight(col(sunColor), 2.6);
    sun.position.copy(sunPos); sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024); sun.shadow.camera.near = 1; sun.shadow.camera.far = 240;
    const sc = sun.shadow.camera as THREE.OrthographicCamera; sc.left = -50; sc.right = 50; sc.top = 50; sc.bottom = -50;
    scene.add(sun);
    const flashLight = new THREE.PointLight(flashCol, 0, 400); flashLight.position.set(0, 60, 20); scene.add(flashLight);

    // sun disc + halo
    const sunMesh = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 24), new THREE.MeshBasicMaterial({ color: col(sunColor) }));
    scene.add(sunMesh);
    const hc = document.createElement("canvas"); hc.width = hc.height = 128; const hg = hc.getContext("2d")!;
    const grd = hg.createRadialGradient(64, 64, 0, 64, 64, 64); grd.addColorStop(0, "rgba(255,255,255,0.95)"); grd.addColorStop(0.3, "rgba(255,244,214,0.5)"); grd.addColorStop(1, "rgba(255,244,214,0)");
    hg.fillStyle = grd; hg.fillRect(0, 0, 128, 128);
    const haloTex = new THREE.CanvasTexture(hc);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex, color: col(sunColor), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    scene.add(halo);
    const rays: THREE.Sprite[] = [];
    for (let i = 0; i < 3; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex, color: col(sunColor), transparent: true, opacity: 0.12, blending: THREE.AdditiveBlending, depthWrite: false })); rays.push(s); scene.add(s); }

    // ── procedural rock roughness bump texture (referenced from FireWallScene) ──
    const bc = document.createElement("canvas"); bc.width = bc.height = 256; const bx = bc.getContext("2d")!;
    const img = bx.createImageData(256, 256);
    for (let i = 0; i < img.data.length; i += 4) { const v = 90 + Math.floor(Math.random() * 130); img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255; }
    bx.putImageData(img, 0, 0);
    // a few darker crevice streaks
    bx.strokeStyle = "rgba(30,30,30,0.6)"; bx.lineWidth = 2;
    for (let i = 0; i < 40; i++) { bx.beginPath(); bx.moveTo(Math.random() * 256, Math.random() * 256); bx.lineTo(Math.random() * 256, Math.random() * 256); bx.stroke(); }
    const rockBump = new THREE.CanvasTexture(bc); rockBump.wrapS = rockBump.wrapT = THREE.RepeatWrapping; rockBump.repeat.set(3, 3);

    // displaced-icosahedron rock with rough bump-mapped wet material
    const mkRock = (r: number, detail: number, wet: number, moss: number, craggy: number, bumpScale = 0.5) => {
      const g = new THREE.IcosahedronGeometry(r, detail);
      const pos = g.attributes.position as THREE.BufferAttribute; const v = new THREE.Vector3();
      for (let i = 0; i < pos.count; i++) {
        v.fromBufferAttribute(pos, i);
        const n = Math.sin(v.x * 2.1) * Math.cos(v.y * 1.7) * Math.sin(v.z * 1.9);
        const bump = (0.18 * n + 0.12 * Math.sin(v.x * 5.0 + v.z * 4.0) + 0.08 * Math.sin(v.y * 9.0)) * craggy;
        v.multiplyScalar(1 + bump); pos.setXYZ(i, v.x, v.y, v.z);
      }
      g.computeVertexNormals();
      const m = new THREE.MeshStandardMaterial({ color: col("#4b4742").lerp(col("#3a5236"), moss), roughness: 0.98 - wet * 0.45, metalness: 0.0, bumpMap: rockBump, bumpScale, envMapIntensity: 0.5 });
      const mesh = new THREE.Mesh(g, m); mesh.castShadow = true; mesh.receiveShadow = true; return mesh;
    };

    // ── tall rock walls flanking the waterfall left & right (same height as the falls) ──
    // the falls span y≈0→26 at z=-10; these columns rise the full height on each side.
    const sideRocks = new THREE.Group();
    const buildColumn = (side: number) => {
      const baseX = side * 9;
      [3, 8, 13, 18, 23].forEach((y) => {
        const r = 3.4 + Math.random() * 1.3;
        const rk = mkRock(r, 3, 0.5, 0.25, 0.95, 0.5);
        // set BEHIND the water sheet (z=-10) so the falls stay unobstructed in front
        rk.position.set(baseX + (Math.random() - 0.5) * 1.4, y, -13 - Math.random() * 1.8);
        rk.scale.set(1.1, 1.35, 1.0);
        rk.rotation.set(Math.random(), Math.random(), Math.random());
        sideRocks.add(rk);
      });
    };
    buildColumn(-1); buildColumn(1);
    scene.add(sideRocks);

    // ── rocks: a splash cluster at the base + a few lining the little stream ──
    const rockGroup = new THREE.Group();
    for (let i = 0; i < 5; i++) { const rk = mkRock(1.1 + Math.random() * 1.4, 3, 0.9, 0.35, 1); rk.position.set(IMPACT.x + (Math.random() - 0.5) * 5, -0.2 + Math.random() * 0.7, IMPACT.z + (Math.random() - 0.5) * 2.5); rk.rotation.set(Math.random(), Math.random(), Math.random()); rockGroup.add(rk); }
    // banks of the stream path (random positions ALONG the path only)
    for (let i = 0; i < 10; i++) {
      const rk = mkRock(0.8 + Math.random() * 1.6, 3, 0.55, 0.3, 1);
      const z = -7 + Math.random() * 30, side = i % 2 ? 1 : -1;
      rk.position.set(side * (7.5 + Math.random() * 2), -0.3 + Math.random() * 0.6, z);
      rk.rotation.set(Math.random(), Math.random(), Math.random()); rockGroup.add(rk);
    }
    scene.add(rockGroup);

    // ── falling water curtain: top of the mountain ledge → the stream ──
    const fallMat = new THREE.ShaderMaterial({ vertexShader: FALL_VERT, fragmentShader: FALL_FRAG, transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uTime: { value: 0 }, uWater: { value: col(waterColor) }, uFlow: { value: flow } } });
    const fallGeo = new THREE.PlaneGeometry(13, 26, 16, 44);
    const fall = new THREE.Mesh(fallGeo, fallMat); fall.position.set(0, 13, -10); scene.add(fall);
    const fall2 = new THREE.Mesh(new THREE.PlaneGeometry(9, 26, 12, 44), fallMat); fall2.position.set(0, 13, -9.6); fall2.scale.x = 0.7; scene.add(fall2);

    // ── small stream flowing from the fall base toward the viewer (reused water lib) ──
    const poolGeo = new THREE.PlaneGeometry(14, 46, 40, 150); poolGeo.rotateX(-Math.PI / 2);
    const poolMat = new THREE.ShaderMaterial({ vertexShader: WATER_VERT, fragmentShader: WATER_FRAG, uniforms: {
      uTime: { value: 0 }, uWaves: { value: waves }, uWind: { value: new THREE.Vector2(0.1, 1.0) },
      uSunPos: { value: sunPos }, uSunColor: { value: col(sunColor) }, uDeep: { value: col(waterColor) }, uShallow: { value: col(waterColor).lerp(col("#bfe6ff"), 0.5) }, uSky: { value: col(bg) }, uImpact: { value: IMPACT }, uFlash: { value: 0 }, uFlashColor: { value: flashCol },
    } });
    const pool = new THREE.Mesh(poolGeo, poolMat); pool.position.set(0, -0.3, 6); scene.add(pool);

    // ── spray / splash ──
    const SPRAY = 1200;
    const sg = new THREE.BufferGeometry();
    const sp = new Float32Array(SPRAY * 3), sl = new Float32Array(SPRAY), sv = new Float32Array(SPRAY * 3);
    const spawnSpray = (i: number) => {
      sp[i * 3] = IMPACT.x + (Math.random() - 0.5) * 11; sp[i * 3 + 1] = IMPACT.y + Math.random() * 0.5; sp[i * 3 + 2] = IMPACT.z + (Math.random() - 0.5) * 3;
      sv[i * 3] = (Math.random() - 0.5) * 9; sv[i * 3 + 1] = 4 + Math.random() * 9; sv[i * 3 + 2] = (Math.random() - 0.5) * 6 + 2;
      sl[i] = 0.5 + Math.random() * 0.8;
    };
    for (let i = 0; i < SPRAY; i++) { spawnSpray(i); sp[i * 3 + 1] = Math.random() * 8; }
    sg.setAttribute("position", new THREE.BufferAttribute(sp, 3)); sg.setAttribute("aLife", new THREE.BufferAttribute(sl, 1));
    const sprayMat = new THREE.ShaderMaterial({ vertexShader: SPRAY_VERT, fragmentShader: SPRAY_FRAG, transparent: true, depthWrite: false, uniforms: { uSize: { value: 7 }, uColor: { value: col("#eaf6ff") } } });
    const sprayPts = new THREE.Points(sg, sprayMat); sprayPts.frustumCulled = false; scene.add(sprayPts);

    // ── mist ──
    const MIST = 260;
    const mg = new THREE.BufferGeometry();
    const mp = new Float32Array(MIST * 3), mlife = new Float32Array(MIST);
    const spawnMist = (i: number) => { mp[i * 3] = IMPACT.x + (Math.random() - 0.5) * 12; mp[i * 3 + 1] = IMPACT.y + Math.random() * 3; mp[i * 3 + 2] = IMPACT.z + (Math.random() - 0.5) * 6; mlife[i] = Math.random(); };
    for (let i = 0; i < MIST; i++) spawnMist(i);
    mg.setAttribute("position", new THREE.BufferAttribute(mp, 3)); mg.setAttribute("aLife", new THREE.BufferAttribute(mlife, 1));
    const mistMat = new THREE.PointsMaterial({ map: haloTex, color: col("#eef6ff"), size: 9, transparent: true, opacity: 0.1, depthWrite: false, blending: THREE.AdditiveBlending });
    const mistPts = new THREE.Points(mg, mistMat); mistPts.frustumCulled = false; scene.add(mistPts);

    // ── rain (built once, driven by weather) ──
    const RAIN = 2600;
    const rg = new THREE.BufferGeometry();
    const rpos = new Float32Array(RAIN * 3), rseed = new Float32Array(RAIN);
    for (let i = 0; i < RAIN; i++) { rpos[i * 3] = (Math.random() - 0.5) * 120; rpos[i * 3 + 1] = Math.random() * 80; rpos[i * 3 + 2] = (Math.random() - 0.5) * 120 + 10; rseed[i] = Math.random(); }
    rg.setAttribute("position", new THREE.BufferAttribute(rpos, 3)); rg.setAttribute("aSeed", new THREE.BufferAttribute(rseed, 1));
    const rainMat = new THREE.ShaderMaterial({ vertexShader: RAIN_VERT, fragmentShader: RAIN_FRAG, transparent: true, depthWrite: false, uniforms: { uTime: { value: 0 }, uFall: { value: 90 }, uTop: { value: 80 }, uWind: { value: new THREE.Vector2(0.5, 0.3) }, uFlash: { value: 0 }, uColor: { value: new THREE.Color(0.7, 0.76, 0.85) }, uOpacity: { value: 0.28 } } });
    const rainPts = new THREE.Points(rg, rainMat); rainPts.frustumCulled = false; scene.add(rainPts);

    // ── fireflies (jugnu) — small, off by default ──
    const FF = 160;
    const fg = new THREE.BufferGeometry();
    const fp = new Float32Array(FF * 3), fseed = new Float32Array(FF), ffl = new Float32Array(FF);
    for (let i = 0; i < FF; i++) { fp[i * 3] = (Math.random() - 0.5) * 40; fp[i * 3 + 1] = 0.5 + Math.random() * 10; fp[i * 3 + 2] = (Math.random() - 0.5) * 24 + 2; fseed[i] = Math.random() * 6.28; }
    fg.setAttribute("position", new THREE.BufferAttribute(fp, 3)); fg.setAttribute("aLife", new THREE.BufferAttribute(ffl, 1));
    const ffMat = new THREE.ShaderMaterial({ vertexShader: SPRAY_VERT, fragmentShader: SPRAY_FRAG, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uSize: { value: 2.4 }, uColor: { value: col("#eaff9a") } } });
    const ffPts = new THREE.Points(fg, ffMat); ffPts.frustumCulled = false; scene.add(ffPts);
    const ffLife = fg.attributes.aLife as THREE.BufferAttribute;

    // ── grass billboards ──
    const gc = document.createElement("canvas"); gc.width = 64; gc.height = 64; const gx2 = gc.getContext("2d")!;
    for (let i = 0; i < 18; i++) { gx2.strokeStyle = "rgba(" + (60 + Math.random() * 40) + "," + (120 + Math.random() * 90) + ",60,0.9)"; gx2.lineWidth = 1.5; gx2.beginPath(); const bx2 = 8 + Math.random() * 48; gx2.moveTo(bx2, 64); gx2.quadraticCurveTo(bx2 + (Math.random() - 0.5) * 20, 30, bx2 + (Math.random() - 0.5) * 30, 4); gx2.stroke(); }
    const grassTex = new THREE.CanvasTexture(gc);
    const grass = new THREE.InstancedMesh(new THREE.PlaneGeometry(2.4, 2.4), new THREE.MeshBasicMaterial({ map: grassTex, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide, depthWrite: false }), 120);
    const dm = new THREE.Object3D();
    for (let i = 0; i < 120; i++) { const side = i % 2 ? 1 : -1; const z = -8 + Math.random() * 34; dm.position.set(side * (7.5 + Math.random() * 6), 0.4, z); dm.rotation.y = Math.random() * Math.PI; dm.scale.setScalar(0.6 + Math.random() * 0.9); dm.updateMatrix(); grass.setMatrixAt(i, dm.matrix); }
    scene.add(grass);

    const resize = () => { const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const clock = new THREE.Clock();
    let raf = 0;
    let flash = 0, sinceStrike = 0, nextStrike = 3;
    const sky = new THREE.Color();
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, clock.getDelta());
      const t = clock.elapsedTime;
      const P = params.current;
      const wc = WCFG[(P.weather as Weather)] || WCFG.sunny;
      renderer.toneMappingExposure = P.exposure * wc.exposure;
      setSun();

      // lightning (storm only)
      if (wc.thunder) {
        sinceStrike += dt;
        if (sinceStrike >= nextStrike) { flash = 0.7 + Math.random() * 0.3; sinceStrike = 0; nextStrike = 1.6 + Math.random() * 3.5; }
      }
      flash = Math.max(0, flash - dt * 2.6);
      flashLight.intensity = flash * 6;

      // sky / weather blend
      sky.copy(col(P.weather === "sunny" ? P.bg : wc.top)).lerp(flashCol, flash * 0.5);
      (scene.background as THREE.Color).copy(sky); (scene.fog as THREE.FogExp2).color.copy(sky); (scene.fog as THREE.FogExp2).density = wc.fog;
      skyMat.uniforms.uTop.value.copy(sky); skyMat.uniforms.uHor.value.set(wc.hor); skyMat.uniforms.uSunColor.value.set(P.sunColor); skyMat.uniforms.uSunVis.value = wc.sunVis; skyMat.uniforms.uFlash.value = flash;
      hemi.intensity = wc.hemi + flash * 0.8;
      sun.intensity = wc.sun; sun.position.copy(sunPos); sun.color.set(P.sunColor);

      const sv2 = wc.sunVis;
      sunMesh.visible = halo.visible = sv2 > 0.05;
      rays.forEach((s) => (s.visible = sv2 > 0.05));
      sunMesh.position.copy(sunPos); sunMesh.scale.setScalar(14); (sunMesh.material as THREE.MeshBasicMaterial).color.set(P.sunColor);
      halo.position.copy(sunPos); halo.scale.setScalar(120); (halo.material as THREE.SpriteMaterial).color.set(P.sunColor); (halo.material as THREE.SpriteMaterial).opacity = sv2;
      rays.forEach((s, i) => { s.position.copy(sunPos).multiplyScalar(0.5 + i * 0.12); s.scale.setScalar(200 + i * 90); (s.material as THREE.SpriteMaterial).opacity = (0.05 + 0.05 * P.mist) * sv2; });

      fallMat.uniforms.uTime.value = t; fallMat.uniforms.uFlow.value = P.flow; fallMat.uniforms.uWater.value.set(P.waterColor);
      poolMat.uniforms.uTime.value = t; poolMat.uniforms.uWaves.value = P.waves; poolMat.uniforms.uSunColor.value.set(P.sunColor); poolMat.uniforms.uDeep.value.set(P.waterColor); poolMat.uniforms.uSky.value.copy(sky); poolMat.uniforms.uFlash.value = flash;

      // rain
      const rainOn = wc.rain > 0;
      rainPts.visible = rainOn;
      if (rainOn) { rainMat.uniforms.uTime.value = t; rainMat.uniforms.uFlash.value = flash; rainMat.uniforms.uOpacity.value = 0.18 * wc.rain; rainMat.uniforms.uFall.value = 90 * wc.rain; }

      // spray
      const nSpray = Math.round(SPRAY * Math.min(1, P.spray));
      for (let i = 0; i < SPRAY; i++) {
        if (i >= nSpray) { sl[i] = 0; continue; }
        sv[i * 3 + 1] -= 15 * dt;
        sp[i * 3] += sv[i * 3] * dt; sp[i * 3 + 1] += sv[i * 3 + 1] * dt; sp[i * 3 + 2] += sv[i * 3 + 2] * dt;
        sl[i] -= dt * 0.5;
        if (sl[i] <= 0 || sp[i * 3 + 1] < -0.6) spawnSpray(i);
      }
      sg.attributes.position.needsUpdate = true; sg.attributes.aLife.needsUpdate = true;

      // mist
      for (let i = 0; i < MIST; i++) { mp[i * 3 + 1] += (0.4 + mlife[i] * 0.6) * dt; mp[i * 3] += Math.sin(t * 0.5 + i) * dt * 0.2; mlife[i] += dt * 0.15; if (mp[i * 3 + 1] > IMPACT.y + 10) spawnMist(i); }
      mg.attributes.position.needsUpdate = true; (mistPts.material as THREE.PointsMaterial).opacity = (0.06 + 0.14 * P.mist);

      // fireflies
      const nFF = Math.round(Math.min(FF, P.fireflies));
      ffPts.visible = nFF > 0;
      for (let i = 0; i < FF; i++) {
        if (i >= nFF) { (ffLife.array as Float32Array)[i] = 0; continue; }
        fp[i * 3] += Math.sin(t * 0.6 + fseed[i]) * dt * 0.6;
        fp[i * 3 + 1] += Math.cos(t * 0.5 + fseed[i] * 1.7) * dt * 0.5;
        fp[i * 3 + 2] += Math.sin(t * 0.4 + fseed[i] * 2.3) * dt * 0.5;
        (ffLife.array as Float32Array)[i] = 0.3 + 0.7 * Math.abs(Math.sin(t * 1.6 + fseed[i] * 3.0));
      }
      fg.attributes.position.needsUpdate = true; ffLife.needsUpdate = true;

      // gentle front-on view of the falls
      camera.position.x = Math.sin(t * 0.08) * 1.6;
      camera.position.y = 10 + Math.sin(t * 0.22) * 0.5;
      camera.lookAt(0, 11, -10);
      renderer.render(scene, camera);
    };
    tick();

    return () => { cancelAnimationFrame(raf); ro.disconnect(); poolGeo.dispose(); poolMat.dispose(); fallGeo.dispose(); fallMat.dispose(); sg.dispose(); sprayMat.dispose(); mg.dispose(); rg.dispose(); rainMat.dispose(); fg.dispose(); ffMat.dispose(); rockBump.dispose(); renderer.dispose(); };
  }, []);

  return (
    <section className="relative flex min-h-screen w-full items-center justify-center overflow-hidden" style={{ background: bg, color: fg }}>
      <canvas ref={ref} className="pointer-events-none absolute inset-0 z-0 h-full w-full" />
      <div className="relative z-10 mx-auto max-w-2xl px-6 text-center" style={{ marginBottom: "26vh" }}>
        <div className="mb-4 text-xs font-medium uppercase tracking-[0.3em]" style={{ color: accent }}>{eyebrow}</div>
        <h2 className="font-semibold leading-[1.06] tracking-tight" style={{ fontSize: "clamp(2.25rem, 6vw, 4.5rem)", textShadow: \`0 0 40px \${accent}66\` }}>{title}</h2>
        <p className="mx-auto mt-5 max-w-lg leading-relaxed" style={{ color: \`\${fg}cc\` }}>{subtitle}</p>
      </div>
    </section>
  );
}`;


const signInFlowComponent = `"use client";
import React, { useState, useMemo, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

type Uniforms = { [key: string]: { value: number[] | number[][] | number; type: string } };
interface ShaderProps { source: string; uniforms: Uniforms; maxFps?: number; }

const hexToRgb = (hex: string): number[] => {
  const m = hex.replace("#", "");
  return [parseInt(m.slice(0, 2), 16) || 255, parseInt(m.slice(2, 4), 16) || 255, parseInt(m.slice(4, 6), 16) || 255];
};

const cn = (...parts: (string | undefined | false)[]) => parts.filter(Boolean).join(" ");

const CanvasRevealEffect = ({
  animationSpeed = 10,
  opacities = [0.3, 0.3, 0.3, 0.5, 0.5, 0.5, 0.8, 0.8, 0.8, 1],
  colors = [[0, 255, 255]],
  containerClassName,
  dotSize,
  showGradient = true,
  reverse = false,
}: { animationSpeed?: number; opacities?: number[]; colors?: number[][]; containerClassName?: string; dotSize?: number; showGradient?: boolean; reverse?: boolean }) => {
  return (
    <div className={cn("h-full relative w-full", containerClassName)}>
      <div className="h-full w-full">
        <DotMatrix
          colors={colors ?? [[0, 255, 255]]}
          dotSize={dotSize ?? 3}
          opacities={opacities ?? [0.3, 0.3, 0.3, 0.5, 0.5, 0.5, 0.8, 0.8, 0.8, 1]}
          shader={\`
            \${reverse ? "u_reverse_active" : "false"}_;
            animation_speed_factor_\${animationSpeed.toFixed(1)}_;
          \`}
          center={["x", "y"]}
        />
      </div>
      {showGradient && <div className="absolute inset-0 bg-gradient-to-t from-black to-transparent" />}
    </div>
  );
};

interface DotMatrixProps { colors?: number[][]; opacities?: number[]; totalSize?: number; dotSize?: number; shader?: string; center?: ("x" | "y")[]; }

const DotMatrix: React.FC<DotMatrixProps> = ({
  colors = [[0, 0, 0]],
  opacities = [0.04, 0.04, 0.04, 0.04, 0.04, 0.08, 0.08, 0.08, 0.08, 0.14],
  totalSize = 20,
  dotSize = 2,
  shader = "",
  center = ["x", "y"],
}) => {
  const uniforms = React.useMemo(() => {
    let colorsArray = [colors[0], colors[0], colors[0], colors[0], colors[0], colors[0]];
    if (colors.length === 2) colorsArray = [colors[0], colors[0], colors[0], colors[1], colors[1], colors[1]];
    else if (colors.length === 3) colorsArray = [colors[0], colors[0], colors[1], colors[1], colors[2], colors[2]];
    return {
      u_colors: { value: colorsArray.map((color) => [color[0] / 255, color[1] / 255, color[2] / 255]), type: "uniform3fv" },
      u_opacities: { value: opacities, type: "uniform1fv" },
      u_total_size: { value: totalSize, type: "uniform1f" },
      u_dot_size: { value: dotSize, type: "uniform1f" },
      u_reverse: { value: shader.includes("u_reverse_active") ? 1 : 0, type: "uniform1i" },
    };
  }, [colors, opacities, totalSize, dotSize, shader]);

  return (
    <Shader
      source={\`
        precision mediump float;
        in vec2 fragCoord;
        uniform float u_time;
        uniform float u_opacities[10];
        uniform vec3 u_colors[6];
        uniform float u_total_size;
        uniform float u_dot_size;
        uniform vec2 u_resolution;
        uniform int u_reverse;
        out vec4 fragColor;
        float PHI = 1.61803398874989484820459;
        float random(vec2 xy) { return fract(tan(distance(xy * PHI, xy) * 0.5) * xy.x); }
        float map(float value, float min1, float max1, float min2, float max2) { return min2 + (value - min1) * (max2 - min2) / (max1 - min1); }
        void main() {
            vec2 st = fragCoord.xy;
            \${center.includes("x") ? "st.x -= abs(floor((mod(u_resolution.x, u_total_size) - u_dot_size) * 0.5));" : ""}
            \${center.includes("y") ? "st.y -= abs(floor((mod(u_resolution.y, u_total_size) - u_dot_size) * 0.5));" : ""}
            float opacity = step(0.0, st.x);
            opacity *= step(0.0, st.y);
            vec2 st2 = vec2(int(st.x / u_total_size), int(st.y / u_total_size));
            float frequency = 5.0;
            float show_offset = random(st2);
            float rand = random(st2 * floor((u_time / frequency) + show_offset + frequency));
            opacity *= u_opacities[int(rand * 10.0)];
            opacity *= 1.0 - step(u_dot_size / u_total_size, fract(st.x / u_total_size));
            opacity *= 1.0 - step(u_dot_size / u_total_size, fract(st.y / u_total_size));
            vec3 color = u_colors[int(show_offset * 6.0)];
            float animation_speed_factor = 0.5;
            vec2 center_grid = u_resolution / 2.0 / u_total_size;
            float dist_from_center = distance(center_grid, st2);
            float timing_offset_intro = dist_from_center * 0.01 + (random(st2) * 0.15);
            float max_grid_dist = distance(center_grid, vec2(0.0, 0.0));
            float timing_offset_outro = (max_grid_dist - dist_from_center) * 0.02 + (random(st2 + 42.0) * 0.2);
            float current_timing_offset;
            if (u_reverse == 1) {
                current_timing_offset = timing_offset_outro;
                opacity *= 1.0 - step(current_timing_offset, u_time * animation_speed_factor);
                opacity *= clamp((step(current_timing_offset + 0.1, u_time * animation_speed_factor)) * 1.25, 1.0, 1.25);
            } else {
                current_timing_offset = timing_offset_intro;
                opacity *= step(current_timing_offset, u_time * animation_speed_factor);
                opacity *= clamp((1.0 - step(current_timing_offset + 0.1, u_time * animation_speed_factor)) * 1.25, 1.0, 1.25);
            }
            fragColor = vec4(color, opacity);
            fragColor.rgb *= fragColor.a;
        }\`}
      uniforms={uniforms}
      maxFps={60}
    />
  );
};

const ShaderMaterial = ({ source, uniforms, maxFps = 60 }: { source: string; maxFps?: number; uniforms: Uniforms }) => {
  const { size } = useThree();
  const ref = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (!ref.current) return;
    const material: any = ref.current.material;
    material.uniforms.u_time.value = clock.getElapsedTime();
  });

  const getUniforms = () => {
    const preparedUniforms: any = {};
    for (const uniformName in uniforms) {
      const uniform: any = uniforms[uniformName];
      switch (uniform.type) {
        case "uniform1f": preparedUniforms[uniformName] = { value: uniform.value, type: "1f" }; break;
        case "uniform1i": preparedUniforms[uniformName] = { value: uniform.value, type: "1i" }; break;
        case "uniform3f": preparedUniforms[uniformName] = { value: new THREE.Vector3().fromArray(uniform.value), type: "3f" }; break;
        case "uniform1fv": preparedUniforms[uniformName] = { value: uniform.value, type: "1fv" }; break;
        case "uniform3fv": preparedUniforms[uniformName] = { value: uniform.value.map((v: number[]) => new THREE.Vector3().fromArray(v)), type: "3fv" }; break;
        case "uniform2f": preparedUniforms[uniformName] = { value: new THREE.Vector2().fromArray(uniform.value), type: "2f" }; break;
        default: break;
      }
    }
    preparedUniforms["u_time"] = { value: 0, type: "1f" };
    preparedUniforms["u_resolution"] = { value: new THREE.Vector2(size.width * 2, size.height * 2) };
    return preparedUniforms;
  };

  const material = useMemo(() => {
    return new THREE.ShaderMaterial({
      vertexShader: \`
      precision mediump float;
      in vec2 coordinates;
      uniform vec2 u_resolution;
      out vec2 fragCoord;
      void main(){
        float x = position.x;
        float y = position.y;
        gl_Position = vec4(x, y, 0.0, 1.0);
        fragCoord = (position.xy + vec2(1.0)) * 0.5 * u_resolution;
        fragCoord.y = u_resolution.y - fragCoord.y;
      }\`,
      fragmentShader: source,
      uniforms: getUniforms(),
      glslVersion: THREE.GLSL3,
      blending: THREE.CustomBlending,
      blendSrc: THREE.SrcAlphaFactor,
      blendDst: THREE.OneFactor,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [size.width, size.height, source]);

  return (
    <mesh ref={ref as any}>
      <planeGeometry args={[2, 2]} />
      <primitive object={material} attach="material" />
    </mesh>
  );
};

const Shader: React.FC<ShaderProps> = ({ source, uniforms, maxFps = 60 }) => {
  return (
    <Canvas className="absolute inset-0 h-full w-full">
      <ShaderMaterial source={source} uniforms={uniforms} maxFps={maxFps} />
    </Canvas>
  );
};

const AnimatedNavLink = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <a href={href} className="group relative inline-block overflow-hidden h-5 flex items-center text-sm">
    <div className="flex flex-col transition-transform duration-400 ease-out transform group-hover:-translate-y-1/2">
      <span className="text-gray-300">{children}</span>
      <span className="text-white">{children}</span>
    </div>
  </a>
);

function MiniNavbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [headerShapeClass, setHeaderShapeClass] = useState("rounded-full");
  const shapeTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (shapeTimeoutRef.current) clearTimeout(shapeTimeoutRef.current);
    if (isOpen) setHeaderShapeClass("rounded-xl");
    else shapeTimeoutRef.current = setTimeout(() => setHeaderShapeClass("rounded-full"), 300);
    return () => { if (shapeTimeoutRef.current) clearTimeout(shapeTimeoutRef.current); };
  }, [isOpen]);

  const logoElement = (
    <div className="relative w-5 h-5 flex items-center justify-center">
      <span className="absolute w-1.5 h-1.5 rounded-full bg-gray-200 top-0 left-1/2 transform -translate-x-1/2 opacity-80" />
      <span className="absolute w-1.5 h-1.5 rounded-full bg-gray-200 left-0 top-1/2 transform -translate-y-1/2 opacity-80" />
      <span className="absolute w-1.5 h-1.5 rounded-full bg-gray-200 right-0 top-1/2 transform -translate-y-1/2 opacity-80" />
      <span className="absolute w-1.5 h-1.5 rounded-full bg-gray-200 bottom-0 left-1/2 transform -translate-x-1/2 opacity-80" />
    </div>
  );

  const navLinksData = [
    { label: "Manifesto", href: "#1" },
    { label: "Careers", href: "#2" },
    { label: "Discover", href: "#3" },
  ];

  const loginButtonElement = (
    <button className="px-4 py-2 sm:px-3 text-xs sm:text-sm border border-[#333] bg-[rgba(31,31,31,0.62)] text-gray-300 rounded-full hover:border-white/50 hover:text-white transition-colors duration-200 w-full sm:w-auto">LogIn</button>
  );
  const signupButtonElement = (
    <div className="relative group w-full sm:w-auto">
      <div className="absolute inset-0 -m-2 rounded-full hidden sm:block bg-gray-100 opacity-40 filter blur-lg pointer-events-none transition-all duration-300 ease-out group-hover:opacity-60 group-hover:blur-xl group-hover:-m-3" />
      <button className="relative z-10 px-4 py-2 sm:px-3 text-xs sm:text-sm font-semibold text-black bg-gradient-to-br from-gray-100 to-gray-300 rounded-full hover:from-gray-200 hover:to-gray-400 transition-all duration-200 w-full sm:w-auto">Signup</button>
    </div>
  );

  return (
    <header className={\`fixed top-6 left-1/2 transform -translate-x-1/2 z-20 flex flex-col items-center pl-6 pr-6 py-3 backdrop-blur-sm \${headerShapeClass} border border-[#333] bg-[#1f1f1f57] w-[calc(100%-2rem)] sm:w-auto transition-[border-radius] duration-0 ease-in-out\`}>
      <div className="flex items-center justify-between w-full gap-x-6 sm:gap-x-8">
        <div className="flex items-center">{logoElement}</div>
        <nav className="hidden sm:flex items-center space-x-4 sm:space-x-6 text-sm">
          {navLinksData.map((link) => <AnimatedNavLink key={link.href} href={link.href}>{link.label}</AnimatedNavLink>)}
        </nav>
        <div className="hidden sm:flex items-center gap-2 sm:gap-3">{loginButtonElement}{signupButtonElement}</div>
        <button className="sm:hidden flex items-center justify-center w-8 h-8 text-gray-300 focus:outline-none" onClick={() => setIsOpen(!isOpen)} aria-label={isOpen ? "Close Menu" : "Open Menu"}>
          {isOpen ? (
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
          ) : (
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" /></svg>
          )}
        </button>
      </div>
      <div className={\`sm:hidden flex flex-col items-center w-full transition-all ease-in-out duration-300 overflow-hidden \${isOpen ? "max-h-[1000px] opacity-100 pt-4" : "max-h-0 opacity-0 pt-0 pointer-events-none"}\`}>
        <nav className="flex flex-col items-center space-y-4 text-base w-full">
          {navLinksData.map((link) => <a key={link.href} href={link.href} className="text-gray-300 hover:text-white transition-colors w-full text-center">{link.label}</a>)}
        </nav>
        <div className="flex flex-col items-center space-y-4 mt-4 w-full">{loginButtonElement}{signupButtonElement}</div>
      </div>
    </header>
  );
}

interface SignInFlowProps {
  heading?: string;
  subheading?: string;
  googleLabel?: string;
  emailPlaceholder?: string;
  /** Sign-in API endpoint — POSTed with the email (request-code) then the code (verify). */
  apiUrl?: string;
  /** Where to send the user after a successful login (URL/route to "load"). */
  redirectUrl?: string;
  continueLabel?: string;
  dotColor?: string;
  speed?: number;
}

/** Multi-step sign-in page (email → code → success) over an animated GLSL
 *  dot-matrix reveal canvas (R3F). Ported from sign-in-flow-1. Posts to an
 *  optional API endpoint and redirects to a chosen target after login. */
export default function SignInFlow({
  heading = "Welcome Developer",
  subheading = "Your sign in component",
  googleLabel = "Sign in with Google",
  emailPlaceholder = "info@gmail.com",
  apiUrl = "",
  redirectUrl = "/dashboard",
  continueLabel = "Continue to Dashboard",
  dotColor = "#ffffff",
  speed = 3,
}: SignInFlowProps) {
  const [email, setEmail] = useState("");
  const [step, setStep] = useState<"email" | "code" | "success">("email");
  const [code, setCode] = useState(["", "", "", "", "", ""]);
  const codeInputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const [initialCanvasVisible, setInitialCanvasVisible] = useState(true);
  const [reverseCanvasVisible, setReverseCanvasVisible] = useState(false);
  const rgb = hexToRgb(dotColor);

  const postApi = (body: Record<string, unknown>) => {
    if (!apiUrl) return;
    fetch(apiUrl, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).catch(() => {});
  };

  const handleEmailSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) { postApi({ action: "request-code", email }); setStep("code"); }
  };

  useEffect(() => {
    if (step === "code") setTimeout(() => codeInputRefs.current[0]?.focus(), 500);
  }, [step]);

  const handleCodeChange = (index: number, value: string) => {
    if (value.length <= 1) {
      const newCode = [...code];
      newCode[index] = value;
      setCode(newCode);
      if (value && index < 5) codeInputRefs.current[index + 1]?.focus();
      if (index === 5 && value) {
        const isComplete = newCode.every((digit) => digit.length === 1);
        if (isComplete) {
          postApi({ action: "verify", email, code: newCode.join("") });
          setReverseCanvasVisible(true);
          setTimeout(() => setInitialCanvasVisible(false), 50);
          setTimeout(() => setStep("success"), 2000);
        }
      }
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !code[index] && index > 0) codeInputRefs.current[index - 1]?.focus();
  };

  const handleBackClick = () => {
    setStep("email");
    setCode(["", "", "", "", "", ""]);
    setReverseCanvasVisible(false);
    setInitialCanvasVisible(true);
  };

  return (
    <div className="flex w-full flex-col min-h-screen bg-black relative">
      <div className="absolute inset-0 z-0">
        {initialCanvasVisible && (
          <div className="absolute inset-0">
            <CanvasRevealEffect animationSpeed={speed} containerClassName="bg-black" colors={[rgb, rgb]} dotSize={6} reverse={false} />
          </div>
        )}
        {reverseCanvasVisible && (
          <div className="absolute inset-0">
            <CanvasRevealEffect animationSpeed={speed + 1} containerClassName="bg-black" colors={[rgb, rgb]} dotSize={6} reverse={true} />
          </div>
        )}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(0,0,0,1)_0%,_transparent_100%)]" />
        <div className="absolute top-0 left-0 right-0 h-1/3 bg-gradient-to-b from-black to-transparent" />
      </div>

      <div className="relative z-10 flex flex-col flex-1">
        <MiniNavbar />
        <div className="flex flex-1 flex-col lg:flex-row">
          <div className="flex-1 flex flex-col justify-center items-center">
            <div className="w-full mt-[150px] max-w-sm">
              <AnimatePresence mode="wait">
                {step === "email" ? (
                  <motion.div key="email-step" initial={{ opacity: 0, x: -100 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -100 }} transition={{ duration: 0.4, ease: "easeOut" }} className="space-y-6 text-center">
                    <div className="space-y-1">
                      <h1 className="text-[2.5rem] font-bold leading-[1.1] tracking-tight text-white">{heading}</h1>
                      <p className="text-[1.8rem] text-white/70 font-light">{subheading}</p>
                    </div>
                    <div className="space-y-4">
                      <button className="backdrop-blur-[2px] w-full flex items-center justify-center gap-2 bg-white/5 hover:bg-white/10 text-white border border-white/10 rounded-full py-3 px-4 transition-colors">
                        <span className="text-lg">G</span>
                        <span>{googleLabel}</span>
                      </button>
                      <div className="flex items-center gap-4">
                        <div className="h-px bg-white/10 flex-1" />
                        <span className="text-white/40 text-sm">or</span>
                        <div className="h-px bg-white/10 flex-1" />
                      </div>
                      <form onSubmit={handleEmailSubmit}>
                        <div className="relative">
                          <input type="email" placeholder={emailPlaceholder} value={email} onChange={(e) => setEmail(e.target.value)} className="w-full backdrop-blur-[1px] text-white border border-white/10 rounded-full py-3 px-4 focus:outline-none focus:border focus:border-white/30 text-center" required />
                          <button type="submit" className="absolute right-1.5 top-1.5 text-white w-9 h-9 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 transition-colors group overflow-hidden">
                            <span className="relative w-full h-full block overflow-hidden">
                              <span className="absolute inset-0 flex items-center justify-center transition-transform duration-300 group-hover:translate-x-full">→</span>
                              <span className="absolute inset-0 flex items-center justify-center transition-transform duration-300 -translate-x-full group-hover:translate-x-0">→</span>
                            </span>
                          </button>
                        </div>
                      </form>
                    </div>
                    <p className="text-xs text-white/40 pt-10">
                      By signing up, you agree to the <a href="#" className="underline text-white/40 hover:text-white/60 transition-colors">MSA</a>, <a href="#" className="underline text-white/40 hover:text-white/60 transition-colors">Product Terms</a>, <a href="#" className="underline text-white/40 hover:text-white/60 transition-colors">Policies</a>, <a href="#" className="underline text-white/40 hover:text-white/60 transition-colors">Privacy Notice</a>, and <a href="#" className="underline text-white/40 hover:text-white/60 transition-colors">Cookie Notice</a>.
                    </p>
                  </motion.div>
                ) : step === "code" ? (
                  <motion.div key="code-step" initial={{ opacity: 0, x: 100 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 100 }} transition={{ duration: 0.4, ease: "easeOut" }} className="space-y-6 text-center">
                    <div className="space-y-1">
                      <h1 className="text-[2.5rem] font-bold leading-[1.1] tracking-tight text-white">We sent you a code</h1>
                      <p className="text-[1.25rem] text-white/50 font-light">Please enter it</p>
                    </div>
                    <div className="w-full">
                      <div className="relative rounded-full py-4 px-5 border border-white/10 bg-transparent">
                        <div className="flex items-center justify-center">
                          {code.map((digit, i) => (
                            <div key={i} className="flex items-center">
                              <div className="relative">
                                <input
                                  ref={(el) => { codeInputRefs.current[i] = el; }}
                                  type="text" inputMode="numeric" pattern="[0-9]*" maxLength={1}
                                  value={digit}
                                  onChange={(e) => handleCodeChange(i, e.target.value)}
                                  onKeyDown={(e) => handleKeyDown(i, e)}
                                  className="w-8 text-center text-xl bg-transparent text-white border-none focus:outline-none focus:ring-0 appearance-none"
                                  style={{ caretColor: "transparent" }}
                                />
                                {!digit && (
                                  <div className="absolute top-0 left-0 w-full h-full flex items-center justify-center pointer-events-none">
                                    <span className="text-xl text-white">0</span>
                                  </div>
                                )}
                              </div>
                              {i < 5 && <span className="text-white/20 text-xl">|</span>}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                    <motion.p className="text-white/50 hover:text-white/70 transition-colors cursor-pointer text-sm" whileHover={{ scale: 1.02 }} transition={{ duration: 0.2 }}>Resend code</motion.p>
                    <div className="flex w-full gap-3">
                      <motion.button onClick={handleBackClick} className="rounded-full bg-white text-black font-medium px-8 py-3 hover:bg-white/90 transition-colors w-[30%]" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} transition={{ duration: 0.2 }}>Back</motion.button>
                      <motion.button className={\`flex-1 rounded-full font-medium py-3 border transition-all duration-300 \${code.every((d) => d !== "") ? "bg-white text-black border-transparent hover:bg-white/90 cursor-pointer" : "bg-[#111] text-white/50 border-white/10 cursor-not-allowed"}\`} disabled={!code.every((d) => d !== "")}>Continue</motion.button>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div key="success-step" initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: "easeOut", delay: 0.3 }} className="space-y-6 text-center">
                    <div className="space-y-1">
                      <h1 className="text-[2.5rem] font-bold leading-[1.1] tracking-tight text-white">You&apos;re in!</h1>
                      <p className="text-[1.25rem] text-white/50 font-light">Welcome</p>
                    </div>
                    <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.5, delay: 0.5 }} className="py-10">
                      <div className="mx-auto w-16 h-16 rounded-full bg-gradient-to-br from-white to-white/70 flex items-center justify-center">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-black" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                      </div>
                    </motion.div>
                    <motion.button
                      initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }}
                      onClick={() => { if (redirectUrl) window.location.href = redirectUrl; }}
                      className="w-full rounded-full bg-white text-black font-medium py-3 hover:bg-white/90 transition-colors"
                    >
                      {continueLabel}
                    </motion.button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}`;


const saasAppComponent = `"use client";
import { useEffect, useMemo, useState } from "react";

/* ────────────────────────────────────────────────────────────────────────────
 * SaaS App — a complete, API-driven management site in one section:
 *   login / logout (+ guest)  →  themed dashboard (sidebar, topbar, theme
 *   toggle, settings)  →  data viewer with create / edit / delete CRUD.
 * Every network action is configurable via an API base URL; with no API it
 * falls back to localStorage so the app is fully functional in preview/export.
 * ──────────────────────────────────────────────────────────────────────────── */

interface SaasAppProps {
  brand?: string;
  loginApi?: string;        // POST {email,password} → { token }
  dataApi?: string;         // REST base: GET base/<collection>, POST, PUT base/<collection>/<id>, DELETE
  allowGuest?: boolean;
  collections?: string[];   // sidebar data sections
  fields?: string[];        // record fields as "key::Label"
  settings?: string[];      // extra settings toggles
  accent?: string;
  defaultTheme?: "dark" | "light";
}

type ThemeName = "dark" | "light";
const THEMES: Record<ThemeName, Record<string, string>> = {
  dark: { bg: "#0b0d12", panel: "#12151c", panel2: "#171b24", border: "#232833", text: "#e7eaf0", muted: "#8b93a3", input: "#0e1117" },
  light: { bg: "#f5f6f8", panel: "#ffffff", panel2: "#eef0f3", border: "#e2e5ea", text: "#151a22", muted: "#5b6472", input: "#ffffff" },
};

const rid = () => Math.random().toString(36).slice(2, 9);
const parseFields = (arr: string[]) => arr.map((f) => { const [key, label] = f.split("::"); return { key: (key || "field").trim(), label: (label || key || "Field").trim() }; });

export default function SaasApp({
  brand = "Acme Console",
  loginApi = "",
  dataApi = "",
  allowGuest = true,
  collections = ["Customers", "Invoices"],
  fields = ["name::Name", "email::Email", "status::Status"],
  settings = ["Email notifications", "Two-factor auth", "Compact tables"],
  accent = "#6366f1",
  defaultTheme = "dark",
}: SaasAppProps) {
  const ns = "saas:" + brand.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const fieldDefs = useMemo(() => parseFields(fields), [fields]);

  // ── auth ──
  const [auth, setAuth] = useState<{ guest: boolean } | null>(null);
  const [theme, setTheme] = useState<ThemeName>(defaultTheme);
  useEffect(() => {
    try { const a = localStorage.getItem(ns + ":auth"); if (a) setAuth(JSON.parse(a)); const th = localStorage.getItem(ns + ":theme") as ThemeName; if (th) setTheme(th); } catch { /* ignore */ }
  }, [ns]);
  const persistAuth = (a: { guest: boolean } | null) => { setAuth(a); try { a ? localStorage.setItem(ns + ":auth", JSON.stringify(a)) : localStorage.removeItem(ns + ":auth"); } catch { /* ignore */ } };
  const setThemeP = (t: ThemeName) => { setTheme(t); try { localStorage.setItem(ns + ":theme", t); } catch { /* ignore */ } };

  const T = THEMES[theme];

  if (!auth) return <LoginView brand={brand} loginApi={loginApi} allowGuest={allowGuest} accent={accent} T={T} onAuthed={persistAuth} />;
  return <Dashboard brand={brand} ns={ns} dataApi={dataApi} collections={collections} fieldDefs={fieldDefs} settings={settings} accent={accent} theme={theme} setTheme={setThemeP} T={T} onLogout={() => persistAuth(null)} guest={auth.guest} />;
}

/* ── Login ─────────────────────────────────────────────────────────────────── */
function LoginView({ brand, loginApi, allowGuest, accent, T, onAuthed }: { brand: string; loginApi: string; allowGuest: boolean; accent: string; T: Record<string, string>; onAuthed: (a: { guest: boolean }) => void }) {
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr("");
    if (!email || !pw) { setErr("Enter your email and password."); return; }
    if (!loginApi) { onAuthed({ guest: false }); return; } // demo mode
    setBusy(true);
    try {
      const r = await fetch(loginApi, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password: pw }) });
      if (!r.ok) throw new Error("bad");
      onAuthed({ guest: false });
    } catch { setErr("Sign-in failed. Check your credentials or the API URL."); } finally { setBusy(false); }
  };

  const field = "w-full rounded-lg px-3.5 py-2.5 text-sm outline-none";
  return (
    <div className="flex min-h-screen w-full items-center justify-center p-6" style={{ background: T.bg, color: T.text }}>
      <div className="w-full max-w-sm rounded-2xl border p-8 shadow-xl" style={{ background: T.panel, borderColor: T.border }}>
        <div className="mb-6 flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-lg text-white" style={{ background: accent }}>{brand.slice(0, 1)}</span>
          <div className="text-lg font-semibold">{brand}</div>
        </div>
        <h1 className="text-xl font-semibold">Sign in</h1>
        <p className="mt-1 text-sm" style={{ color: T.muted }}>Welcome back. Please enter your details.</p>
        <form onSubmit={submit} className="mt-6 space-y-3">
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@company.com" className={field} style={{ background: T.input, border: "1px solid " + T.border, color: T.text }} />
          <input type="password" value={pw} onChange={(e) => setPw(e.target.value)} placeholder="Password" className={field} style={{ background: T.input, border: "1px solid " + T.border, color: T.text }} />
          {err && <div className="text-xs" style={{ color: "#f87171" }}>{err}</div>}
          <button type="submit" disabled={busy} className="w-full rounded-lg py-2.5 text-sm font-medium text-white transition-opacity disabled:opacity-60" style={{ background: accent }}>{busy ? "Signing in…" : "Sign in"}</button>
        </form>
        {allowGuest && (
          <>
            <div className="my-4 flex items-center gap-3 text-xs" style={{ color: T.muted }}><div className="h-px flex-1" style={{ background: T.border }} /> or <div className="h-px flex-1" style={{ background: T.border }} /></div>
            <button onClick={() => onAuthed({ guest: true })} className="w-full rounded-lg border py-2.5 text-sm font-medium" style={{ borderColor: T.border, color: T.text }}>Continue as guest</button>
          </>
        )}
      </div>
    </div>
  );
}

/* ── Dashboard ─────────────────────────────────────────────────────────────── */
interface FieldDef { key: string; label: string; }
function Dashboard({ brand, ns, dataApi, collections, fieldDefs, settings, accent, theme, setTheme, T, onLogout, guest }: {
  brand: string; ns: string; dataApi: string; collections: string[]; fieldDefs: FieldDef[]; settings: string[]; accent: string; theme: ThemeName; setTheme: (t: ThemeName) => void; T: Record<string, string>; onLogout: () => void; guest: boolean;
}) {
  const pages = ["Overview", ...collections, "Settings"];
  const [page, setPage] = useState<string>("Overview");

  return (
    <div className="flex min-h-screen w-full" style={{ background: T.bg, color: T.text }}>
      {/* sidebar */}
      <aside className="hidden w-60 shrink-0 flex-col border-r p-4 md:flex" style={{ background: T.panel, borderColor: T.border }}>
        <div className="mb-6 flex items-center gap-2.5 px-1">
          <span className="grid h-8 w-8 place-items-center rounded-lg text-white" style={{ background: accent }}>{brand.slice(0, 1)}</span>
          <div className="truncate text-sm font-semibold">{brand}</div>
        </div>
        <nav className="flex-1 space-y-1">
          {pages.map((pg) => (
            <button key={pg} onClick={() => setPage(pg)} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors"
              style={page === pg ? { background: accent, color: "#fff" } : { color: T.muted }}>
              <span className="h-1.5 w-1.5 rounded-full" style={{ background: page === pg ? "#fff" : T.muted }} />
              {pg}
            </button>
          ))}
        </nav>
        <button onClick={onLogout} className="mt-2 rounded-lg border px-3 py-2 text-sm" style={{ borderColor: T.border, color: T.text }}>Log out</button>
      </aside>

      {/* main */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b px-6 py-4" style={{ borderColor: T.border, background: T.panel }}>
          <div>
            <div className="text-base font-semibold">{page}</div>
            <div className="text-xs" style={{ color: T.muted }}>{guest ? "Guest session" : "Signed in"}</div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => setTheme(theme === "dark" ? "light" : "dark")} title="Toggle theme" className="grid h-9 w-9 place-items-center rounded-lg border" style={{ borderColor: T.border, color: T.text }}>{theme === "dark" ? "☀" : "☾"}</button>
            <button onClick={() => setPage("Settings")} title="Settings" className="grid h-9 w-9 place-items-center rounded-lg border" style={{ borderColor: T.border, color: T.text }}>⚙</button>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-6">
          {page === "Overview" ? (
            <Overview collections={collections} ns={ns} dataApi={dataApi} accent={accent} T={T} />
          ) : page === "Settings" ? (
            <SettingsView settings={settings} theme={theme} setTheme={setTheme} accent={accent} dataApi={dataApi} T={T} ns={ns} />
          ) : (
            <Collection key={page} name={page} ns={ns} dataApi={dataApi} fieldDefs={fieldDefs} accent={accent} T={T} />
          )}
        </main>
      </div>
    </div>
  );
}

/* ── data store (API with localStorage fallback) ───────────────────────────── */
function useRecords(ns: string, dataApi: string, name: string) {
  const key = ns + ":data:" + name;
  const url = dataApi ? dataApi.replace(/\\/$/, "") + "/" + encodeURIComponent(name.toLowerCase()) : "";
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const readLocal = () => { try { return JSON.parse(localStorage.getItem(key) || "[]"); } catch { return []; } };
  const writeLocal = (r: any[]) => { try { localStorage.setItem(key, JSON.stringify(r)); } catch { /* ignore */ } };

  const load = async () => {
    setLoading(true);
    if (url) { try { const r = await fetch(url); const d = await r.json(); setRows(Array.isArray(d) ? d : d.data || []); setLoading(false); return; } catch { /* fall through */ } }
    setRows(readLocal()); setLoading(false);
  };
  useEffect(() => { load(); /* eslint-disable-next-line */ }, [key, url]);

  const create = async (obj: any) => {
    if (url) { try { await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(obj) }); await load(); return; } catch { /* fall through */ } }
    const next = [{ id: rid(), ...obj }, ...readLocal()]; writeLocal(next); setRows(next);
  };
  const update = async (id: string, obj: any) => {
    if (url) { try { await fetch(url + "/" + id, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(obj) }); await load(); return; } catch { /* fall through */ } }
    const next = readLocal().map((r: any) => (r.id === id ? { ...r, ...obj } : r)); writeLocal(next); setRows(next);
  };
  const remove = async (id: string) => {
    if (url) { try { await fetch(url + "/" + id, { method: "DELETE" }); await load(); return; } catch { /* fall through */ } }
    const next = readLocal().filter((r: any) => r.id !== id); writeLocal(next); setRows(next);
  };
  return { rows, loading, create, update, remove, reload: load };
}

/* ── Collection (data viewer + CRUD form) ──────────────────────────────────── */
function Collection({ name, ns, dataApi, fieldDefs, accent, T }: { name: string; ns: string; dataApi: string; fieldDefs: FieldDef[]; accent: string; T: Record<string, string> }) {
  const { rows, loading, create, update, remove } = useRecords(ns, dataApi, name);
  const [editing, setEditing] = useState<any | null>(null);
  const [form, setForm] = useState<Record<string, string>>({});
  const [open, setOpen] = useState(false);

  const startAdd = () => { setEditing(null); setForm({}); setOpen(true); };
  const startEdit = (row: any) => { setEditing(row); setForm({ ...row }); setOpen(true); };
  const save = async () => { if (editing) await update(editing.id, form); else await create(form); setOpen(false); };

  const inp = "w-full rounded-lg px-3 py-2 text-sm outline-none";
  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">{name}</h2>
          <p className="text-xs" style={{ color: T.muted }}>{rows.length} record{rows.length === 1 ? "" : "s"}{dataApi ? " · live API" : " · local"}</p>
        </div>
        <button onClick={startAdd} className="rounded-lg px-4 py-2 text-sm font-medium text-white" style={{ background: accent }}>+ Add</button>
      </div>

      <div className="overflow-hidden rounded-xl border" style={{ borderColor: T.border, background: T.panel }}>
        <table className="w-full text-left text-sm">
          <thead>
            <tr style={{ background: T.panel2 }}>
              {fieldDefs.map((f) => <th key={f.key} className="px-4 py-3 font-medium" style={{ color: T.muted }}>{f.label}</th>)}
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={fieldDefs.length + 1} className="px-4 py-8 text-center text-sm" style={{ color: T.muted }}>Loading…</td></tr>
            ) : rows.length === 0 ? (
              <tr><td colSpan={fieldDefs.length + 1} className="px-4 py-10 text-center text-sm" style={{ color: T.muted }}>No records yet. Click “Add” to create one.</td></tr>
            ) : rows.map((row) => (
              <tr key={row.id} className="border-t" style={{ borderColor: T.border }}>
                {fieldDefs.map((f) => <td key={f.key} className="px-4 py-3">{String(row[f.key] ?? "")}</td>)}
                <td className="px-4 py-3 text-right">
                  <button onClick={() => startEdit(row)} className="mr-2 text-xs" style={{ color: accent }}>Edit</button>
                  <button onClick={() => remove(row.id)} className="text-xs" style={{ color: "#f87171" }}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(0,0,0,0.5)" }} onClick={() => setOpen(false)}>
          <div className="w-full max-w-md rounded-2xl border p-6" style={{ background: T.panel, borderColor: T.border, color: T.text }} onClick={(e) => e.stopPropagation()}>
            <h3 className="mb-4 text-base font-semibold">{editing ? "Edit record" : "New record"}</h3>
            <div className="space-y-3">
              {fieldDefs.map((f) => (
                <label key={f.key} className="block">
                  <span className="mb-1 block text-xs" style={{ color: T.muted }}>{f.label}</span>
                  <input value={form[f.key] ?? ""} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })} className={inp} style={{ background: T.input, border: "1px solid " + T.border, color: T.text }} />
                </label>
              ))}
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button onClick={() => setOpen(false)} className="rounded-lg border px-4 py-2 text-sm" style={{ borderColor: T.border, color: T.text }}>Cancel</button>
              <button onClick={save} className="rounded-lg px-4 py-2 text-sm font-medium text-white" style={{ background: accent }}>{editing ? "Save changes" : "Create"}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ── Overview (stat cards from each collection) ────────────────────────────── */
function Overview({ collections, ns, dataApi, accent, T }: { collections: string[]; ns: string; dataApi: string; accent: string; T: Record<string, string> }) {
  return (
    <div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {collections.map((c) => <StatCard key={c} name={c} ns={ns} dataApi={dataApi} accent={accent} T={T} />)}
      </div>
      <div className="mt-6 rounded-xl border p-6" style={{ borderColor: T.border, background: T.panel }}>
        <div className="text-sm font-semibold">Welcome back 👋</div>
        <p className="mt-1 text-sm" style={{ color: T.muted }}>Pick a section on the left to view and manage your data. Everything here reads and writes through your configured API{dataApi ? "" : " (running on local storage until you set one)"}.</p>
      </div>
    </div>
  );
}
function StatCard({ name, ns, dataApi, accent, T }: { name: string; ns: string; dataApi: string; accent: string; T: Record<string, string> }) {
  const { rows } = useRecords(ns, dataApi, name);
  return (
    <div className="rounded-xl border p-5" style={{ borderColor: T.border, background: T.panel }}>
      <div className="text-xs uppercase tracking-wide" style={{ color: T.muted }}>{name}</div>
      <div className="mt-2 text-3xl font-semibold">{rows.length}</div>
      <div className="mt-3 h-1 w-full rounded-full" style={{ background: T.panel2 }}>
        <div className="h-full rounded-full" style={{ width: Math.min(100, rows.length * 8) + "%", background: accent }} />
      </div>
    </div>
  );
}

/* ── Settings (theme + multiple option toggles + API config) ───────────────── */
function SettingsView({ settings, theme, setTheme, accent, dataApi, T, ns }: { settings: string[]; theme: ThemeName; setTheme: (t: ThemeName) => void; accent: string; dataApi: string; T: Record<string, string>; ns: string }) {
  const [opts, setOpts] = useState<Record<string, boolean>>({});
  useEffect(() => { try { setOpts(JSON.parse(localStorage.getItem(ns + ":settings") || "{}")); } catch { /* ignore */ } }, [ns]);
  const toggle = (k: string) => { const next = { ...opts, [k]: !opts[k] }; setOpts(next); try { localStorage.setItem(ns + ":settings", JSON.stringify(next)); } catch { /* ignore */ } };
  const Switch = ({ on }: { on: boolean }) => (
    <span className="relative inline-block h-5 w-9 rounded-full transition-colors" style={{ background: on ? accent : T.border }}>
      <span className="absolute top-0.5 h-4 w-4 rounded-full bg-white transition-all" style={{ left: on ? "1.125rem" : "0.125rem" }} />
    </span>
  );
  return (
    <div className="max-w-2xl space-y-6">
      <div className="rounded-xl border p-6" style={{ borderColor: T.border, background: T.panel }}>
        <div className="text-sm font-semibold">Appearance</div>
        <div className="mt-4 flex items-center justify-between">
          <span className="text-sm" style={{ color: T.muted }}>Theme</span>
          <div className="flex rounded-lg border p-1" style={{ borderColor: T.border }}>
            {(["light", "dark"] as ThemeName[]).map((t) => (
              <button key={t} onClick={() => setTheme(t)} className="rounded-md px-3 py-1 text-xs capitalize" style={theme === t ? { background: accent, color: "#fff" } : { color: T.muted }}>{t}</button>
            ))}
          </div>
        </div>
      </div>
      <div className="rounded-xl border p-6" style={{ borderColor: T.border, background: T.panel }}>
        <div className="text-sm font-semibold">Preferences</div>
        <div className="mt-3 divide-y" style={{ borderColor: T.border }}>
          {settings.map((s) => (
            <button key={s} onClick={() => toggle(s)} className="flex w-full items-center justify-between py-3 text-left" style={{ borderColor: T.border }}>
              <span className="text-sm">{s}</span>
              <Switch on={!!opts[s]} />
            </button>
          ))}
        </div>
      </div>
      <div className="rounded-xl border p-6" style={{ borderColor: T.border, background: T.panel }}>
        <div className="text-sm font-semibold">Data source</div>
        <p className="mt-2 break-all text-sm" style={{ color: T.muted }}>{dataApi ? "Connected to " + dataApi : "No API configured — data is stored locally in this browser."}</p>
      </div>
    </div>
  );
}`;


const saasDataTableComponent = `"use client";
import { useEffect, useMemo, useState } from "react";

interface SaasDataTableProps {
  title?: string;
  endpoint?: string;          // full REST URL (GET/POST here, PUT/DELETE endpoint/<id>)
  fields?: string[];          // "key::Label"
  accent?: string;
  bg?: string;
  fg?: string;
  panel?: string;
  panel2?: string;
  border?: string;
}
interface FieldDef { key: string; label: string; }

const rid = () => Math.random().toString(36).slice(2, 9);
const parse = (arr: string[]): FieldDef[] => arr.map((f) => { const [k, l] = f.split("::"); return { key: (k || "field").trim(), label: (l || k || "Field").trim() }; });

/** Standalone API-driven data viewer with create / edit / delete. Falls back to
 *  localStorage when no endpoint is set, so it works in preview & export. */
export default function SaasDataTable({
  title = "Records",
  endpoint = "",
  fields = ["name::Name", "email::Email", "status::Status"],
  accent = "#6366f1",
  bg = "#0b0d12",
  fg = "#e7eaf0",
  panel = "#12151c",
  panel2 = "#171b24",
  border = "#232833",
}: SaasDataTableProps) {
  const fieldDefs = useMemo(() => parse(fields), [fields]);
  const key = "saas:table:" + title.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const url = endpoint.trim().replace(/\\/$/, "");
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<any | null>(null);
  const [form, setForm] = useState<Record<string, string>>({});
  const muted = fg + "99";

  const readLocal = () => { try { return JSON.parse(localStorage.getItem(key) || "[]"); } catch { return []; } };
  const writeLocal = (r: any[]) => { try { localStorage.setItem(key, JSON.stringify(r)); } catch { /* ignore */ } };

  const load = async () => {
    setLoading(true);
    if (url) { try { const r = await fetch(url); const d = await r.json(); setRows(Array.isArray(d) ? d : d.data || []); setLoading(false); return; } catch { /* fall through */ } }
    setRows(readLocal()); setLoading(false);
  };
  useEffect(() => { load(); /* eslint-disable-next-line */ }, [key, url]);

  const create = async (obj: any) => {
    if (url) { try { await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(obj) }); await load(); return; } catch { /* fall through */ } }
    const next = [{ id: rid(), ...obj }, ...readLocal()]; writeLocal(next); setRows(next);
  };
  const update = async (id: string, obj: any) => {
    if (url) { try { await fetch(url + "/" + id, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(obj) }); await load(); return; } catch { /* fall through */ } }
    const next = readLocal().map((r: any) => (r.id === id ? { ...r, ...obj } : r)); writeLocal(next); setRows(next);
  };
  const remove = async (id: string) => {
    if (url) { try { await fetch(url + "/" + id, { method: "DELETE" }); await load(); return; } catch { /* fall through */ } }
    const next = readLocal().filter((r: any) => r.id !== id); writeLocal(next); setRows(next);
  };

  const startAdd = () => { setEditing(null); setForm({}); setOpen(true); };
  const startEdit = (row: any) => { setEditing(row); setForm({ ...row }); setOpen(true); };
  const save = async () => { if (editing) await update(editing.id, form); else await create(form); setOpen(false); };
  const inp = "w-full rounded-lg px-3 py-2 text-sm outline-none";

  return (
    <section className="w-full p-6" style={{ background: bg, color: fg }}>
      <div className="mx-auto max-w-5xl">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold">{title}</h2>
            <p className="text-xs" style={{ color: muted }}>{rows.length} record{rows.length === 1 ? "" : "s"}{url ? " · live API" : " · local"}</p>
          </div>
          <button onClick={startAdd} className="rounded-lg px-4 py-2 text-sm font-medium text-white" style={{ background: accent }}>+ Add</button>
        </div>

        <div className="overflow-hidden rounded-xl border" style={{ borderColor: border, background: panel }}>
          <table className="w-full text-left text-sm">
            <thead>
              <tr style={{ background: panel2 }}>
                {fieldDefs.map((f) => <th key={f.key} className="px-4 py-3 font-medium" style={{ color: muted }}>{f.label}</th>)}
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={fieldDefs.length + 1} className="px-4 py-8 text-center" style={{ color: muted }}>Loading…</td></tr>
              ) : rows.length === 0 ? (
                <tr><td colSpan={fieldDefs.length + 1} className="px-4 py-10 text-center" style={{ color: muted }}>No records yet. Click “Add”.</td></tr>
              ) : rows.map((row) => (
                <tr key={row.id} className="border-t" style={{ borderColor: border }}>
                  {fieldDefs.map((f) => <td key={f.key} className="px-4 py-3">{String(row[f.key] ?? "")}</td>)}
                  <td className="px-4 py-3 text-right">
                    <button onClick={() => startEdit(row)} className="mr-2 text-xs" style={{ color: accent }}>Edit</button>
                    <button onClick={() => remove(row.id)} className="text-xs" style={{ color: "#f87171" }}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {open && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(0,0,0,0.5)" }} onClick={() => setOpen(false)}>
            <div className="w-full max-w-md rounded-2xl border p-6" style={{ background: panel, borderColor: border, color: fg }} onClick={(e) => e.stopPropagation()}>
              <h3 className="mb-4 text-base font-semibold">{editing ? "Edit record" : "New record"}</h3>
              <div className="space-y-3">
                {fieldDefs.map((f) => (
                  <label key={f.key} className="block">
                    <span className="mb-1 block text-xs" style={{ color: muted }}>{f.label}</span>
                    <input value={form[f.key] ?? ""} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })} className={inp} style={{ background: bg, border: "1px solid " + border, color: fg }} />
                  </label>
                ))}
              </div>
              <div className="mt-5 flex justify-end gap-2">
                <button onClick={() => setOpen(false)} className="rounded-lg border px-4 py-2 text-sm" style={{ borderColor: border, color: fg }}>Cancel</button>
                <button onClick={save} className="rounded-lg px-4 py-2 text-sm font-medium text-white" style={{ background: accent }}>{editing ? "Save" : "Create"}</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}`;




const authFormComponent = `"use client";
import { useState } from "react";

interface AuthFormProps {
  mode?: "signin" | "signup";
  variant?: "card" | "split" | "cover";
  brand?: string;
  logo?: string;            // logo image URL (falls back to a brand-letter badge)
  image?: string;           // side (split) / background (cover) image URL
  heading?: string;
  subheading?: string;
  api?: string;             // POST endpoint
  allowGuest?: boolean;
  redirectUrl?: string;     // where to go after success
  sessionKey?: string;      // localStorage key the dashboard guard reads
  googleLabel?: string;
  submitLabel?: string;
  accent?: string;
  bg?: string;
  fg?: string;
  panel?: string;
  border?: string;
  /** builder-only: navigate within the app (Login → Dashboard) instead of a real redirect */
  onNavigate?: (target: string) => void;
}

/** Reusable auth screen (sign-in / sign-up) with three layouts (card / split /
 *  cover), optional logo + image, API posting, guest login and post-login
 *  redirect. Navigation is suppressed while editing in the builder. */
export default function AuthForm({
  mode = "signin",
  variant = "card",
  brand = "Acme",
  logo = "",
  image = "",
  heading,
  subheading,
  api = "",
  allowGuest = true,
  redirectUrl = "/dashboard",
  sessionKey = "saas:session",
  googleLabel = "Continue with Google",
  submitLabel,
  accent = "#6366f1",
  bg = "#0b0d12",
  fg = "#e7eaf0",
  panel = "#12151c",
  border = "#232833",
  onNavigate,
}: AuthFormProps) {
  const isSignup = mode === "signup";
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const muted = fg + "99";

  // In the builder, hop to the target page (Login → Dashboard); in the export, redirect.
  const go = () => {
    if (onNavigate) { onNavigate(redirectUrl); return; }
    try { localStorage.setItem(sessionKey, "1"); } catch { /* ignore */ }
    if (redirectUrl) window.location.href = redirectUrl;
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr("");
    if (!email || !pw || (isSignup && !name)) { setErr("Please fill in all fields."); return; }
    if (!api) { go(); return; }
    setBusy(true);
    try {
      const body = isSignup ? { action: "signup", name, email, password: pw } : { action: "signin", email, password: pw };
      const r = await fetch(api, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      if (!r.ok) throw new Error("bad");
      go();
    } catch { setErr((isSignup ? "Sign-up" : "Sign-in") + " failed. Check your details or the API URL."); } finally { setBusy(false); }
  };

  const field = "w-full rounded-lg px-3.5 py-2.5 text-sm outline-none";
  const fieldStyle = { background: bg, border: "1px solid " + border, color: fg } as const;
  const head = heading ?? (isSignup ? "Create your account" : "Welcome back");
  const sub = subheading ?? (isSignup ? "Start your free workspace in seconds." : "Sign in to continue to " + brand + ".");
  const onCover = variant === "cover";

  const Brand = () => (
    <div className="mb-6 flex items-center gap-2.5">
      {logo ? <img src={logo} alt={brand} className="h-9 w-auto max-w-[160px] object-contain" /> : <span className="grid h-9 w-9 place-items-center rounded-lg text-white" style={{ background: accent }}>{brand.slice(0, 1)}</span>}
      {!logo && <div className="text-lg font-semibold">{brand}</div>}
    </div>
  );

  const Form = (
    <div className={onCover ? "w-full max-w-sm rounded-2xl border p-8 shadow-2xl backdrop-blur-md" : "w-full max-w-sm"} style={onCover ? { background: "rgba(10,12,18,0.55)", borderColor: "rgba(255,255,255,0.12)", color: "#fff" } : { color: fg }}>
      <Brand />
      <h1 className="text-xl font-semibold">{head}</h1>
      <p className="mt-1 text-sm" style={{ color: onCover ? "rgba(255,255,255,0.7)" : muted }}>{sub}</p>

      <button onClick={() => go()} className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg border py-2.5 text-sm font-medium" style={{ borderColor: onCover ? "rgba(255,255,255,0.2)" : border, color: onCover ? "#fff" : fg }}>
        <span>G</span> {googleLabel}
      </button>
      <div className="my-4 flex items-center gap-3 text-xs" style={{ color: onCover ? "rgba(255,255,255,0.6)" : muted }}>
        <div className="h-px flex-1" style={{ background: onCover ? "rgba(255,255,255,0.2)" : border }} /> or <div className="h-px flex-1" style={{ background: onCover ? "rgba(255,255,255,0.2)" : border }} />
      </div>

      <form onSubmit={submit} className="space-y-3">
        {isSignup && <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Full name" className={field} style={onCover ? { background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.15)", color: "#fff" } : fieldStyle} />}
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@company.com" className={field} style={onCover ? { background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.15)", color: "#fff" } : fieldStyle} />
        <input type="password" value={pw} onChange={(e) => setPw(e.target.value)} placeholder="Password" className={field} style={onCover ? { background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.15)", color: "#fff" } : fieldStyle} />
        {err && <div className="text-xs" style={{ color: "#f87171" }}>{err}</div>}
        <button type="submit" disabled={busy} className="w-full rounded-lg py-2.5 text-sm font-medium text-white transition-opacity disabled:opacity-60" style={{ background: accent }}>
          {busy ? "Please wait…" : submitLabel ?? (isSignup ? "Create account" : "Sign in")}
        </button>
      </form>

      {allowGuest && !isSignup && (
        <button onClick={() => go()} className="mt-3 w-full rounded-lg border py-2.5 text-sm font-medium" style={{ borderColor: onCover ? "rgba(255,255,255,0.2)" : border, color: onCover ? "#fff" : fg }}>Continue as guest</button>
      )}
      <p className="mt-5 text-center text-xs" style={{ color: onCover ? "rgba(255,255,255,0.6)" : muted }}>
        {isSignup ? "Already have an account? " : "New here? "}
        <span style={{ color: accent }}>{isSignup ? "Sign in" : "Create an account"}</span>
      </p>
    </div>
  );

  if (variant === "split") {
    return (
      <div className="grid min-h-screen w-full md:grid-cols-2" style={{ background: bg, color: fg }}>
        <div className="relative hidden overflow-hidden md:block">
          {image ? <img src={image} alt="" className="absolute inset-0 h-full w-full object-cover" /> : <div className="absolute inset-0" style={{ background: "linear-gradient(135deg," + accent + ",#0b0d12)" }} />}
          <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.2), rgba(0,0,0,0.55))" }} />
          <div className="absolute bottom-10 left-10 right-10 text-white">
            <div className="text-2xl font-semibold leading-snug">{isSignup ? "Join thousands of teams." : "Welcome back to " + brand + "."}</div>
            <p className="mt-2 max-w-sm text-sm text-white/70">Secure access to your workspace, data and settings — all in one place.</p>
          </div>
        </div>
        <div className="flex items-center justify-center p-8">{Form}</div>
      </div>
    );
  }

  if (variant === "cover") {
    return (
      <div className="relative flex min-h-screen w-full items-center justify-center overflow-hidden p-6" style={{ background: bg }}>
        {image ? <img src={image} alt="" className="absolute inset-0 h-full w-full object-cover" /> : <div className="absolute inset-0" style={{ background: "linear-gradient(135deg," + accent + ",#0b0d12)" }} />}
        <div className="absolute inset-0" style={{ background: "rgba(0,0,0,0.5)" }} />
        <div className="relative">{Form}</div>
      </div>
    );
  }

  // card (default)
  return (
    <div className="flex min-h-screen w-full items-center justify-center p-6" style={{ background: bg, color: fg }}>
      <div className="rounded-2xl border p-8 shadow-xl" style={{ background: panel, borderColor: border }}>{Form}</div>
    </div>
  );
}`;


const saasDashboardComponent = `"use client";
import { useEffect, useState } from "react";

interface SaasDashboardProps {
  brand?: string;
  nav?: string[];          // "Label::/route"
  user?: string;           // display name shown in the top bar
  loginUrl?: string;       // where to send unauthenticated / logged-out visitors
  sessionKey?: string;     // localStorage key shared with the auth form
  showThemeToggle?: boolean;
  accent?: string;
  /** builder-only: navigate within the app instead of a real redirect */
  onNavigate?: (target: string) => void;
}

const parseNav = (arr: string[]) => arr.map((r) => { const [label, href] = r.split("::"); return { label: (label || "").trim(), href: (href || "#").trim() }; });

/** Dashboard shell + AUTH GUARD for the after-login page. Configurable nav
 *  (Team / API / …), theme toggle, user + logout. Its content — and the sections
 *  below it on this page — stays hidden unless a session exists; on logout it
 *  clears the session and returns to the login page. */
export default function SaasDashboard({
  brand = "Acme Console",
  nav = ["Overview::/dashboard", "Team::/team", "API::/api", "Settings::/settings"],
  user = "Alex Doe",
  loginUrl = "/login",
  sessionKey = "saas:session",
  showThemeToggle = true,
  accent = "#6366f1",
  onNavigate,
}: SaasDashboardProps) {
  // In the builder (onNavigate present) start "authed" so the guard overlay never
  // covers the canvas while editing; in the export it starts unknown and gates.
  const [authed, setAuthed] = useState<boolean | null>(onNavigate ? true : null);
  const [menu, setMenu] = useState(false);
  const items = parseNav(nav);

  useEffect(() => {
    if (onNavigate) { setAuthed(true); return; } // always show the shell while editing
    let ok = false;
    try { ok = !!localStorage.getItem(sessionKey); } catch { /* ignore */ }
    if (ok) setAuthed(true);
    else { setAuthed(false); nn(loginUrl); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // stable ref for the guard redirect (avoids re-running the effect)
  function nn(target: string) { if (onNavigate) onNavigate(target); else if (target) window.location.href = target; }

  const logout = () => { try { localStorage.removeItem(sessionKey); } catch { /* ignore */ } nn(loginUrl); };
  const toggleTheme = () => {
    const el = document.documentElement;
    const light = el.classList.toggle("light");
    el.classList.toggle("dark", !light);
    try { localStorage.setItem("theme", light ? "light" : "dark"); } catch { /* ignore */ }
  };

  // Until we've confirmed a session, cover the whole page so dashboard content is hidden.
  if (authed !== true) return <div className="fixed inset-0 z-[999]" style={{ background: "var(--bg)" }} />;

  return (
    <header className="sticky top-0 z-40 border-b backdrop-blur" style={{ background: "var(--bg)", borderColor: "var(--border)", color: "var(--fg)" }}>
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2.5">
            <span className="grid h-8 w-8 place-items-center rounded-lg text-white" style={{ background: accent }}>{brand.slice(0, 1)}</span>
            <div className="text-sm font-semibold">{brand}</div>
          </div>
          <nav className="hidden items-center gap-1 md:flex">
            {items.map((it, i) => (
              <button key={i} onClick={() => nn(it.href)} className="rounded-lg px-3 py-1.5 text-sm transition-colors hover:bg-[color:var(--card)]" style={{ color: "var(--muted)" }}>{it.label}</button>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          {showThemeToggle && (
            <button onClick={toggleTheme} title="Toggle theme" className="grid h-9 w-9 place-items-center rounded-lg border" style={{ borderColor: "var(--border)", color: "var(--fg)" }}>☾</button>
          )}
          <div className="relative">
            <button onClick={() => setMenu(!menu)} className="flex items-center gap-2 rounded-lg border px-2 py-1.5 text-sm" style={{ borderColor: "var(--border)", color: "var(--fg)" }}>
              <span className="grid h-6 w-6 place-items-center rounded-full text-[11px] text-white" style={{ background: accent }}>{user.slice(0, 1)}</span>
              <span className="hidden sm:inline">{user}</span>
            </button>
            {menu && (
              <div className="absolute right-0 mt-2 w-44 overflow-hidden rounded-lg border shadow-xl" style={{ background: "var(--bg)", borderColor: "var(--border)" }}>
                <button onClick={() => { setMenu(false); nn("/settings"); }} className="block w-full px-4 py-2.5 text-left text-sm hover:bg-[color:var(--card)]" style={{ color: "var(--fg)" }}>Settings</button>
                <button onClick={logout} className="block w-full px-4 py-2.5 text-left text-sm hover:bg-[color:var(--card)]" style={{ color: "#f87171" }}>Log out</button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}`;

const saasChartComponent = `"use client";
import { useEffect, useRef, useState } from "react";

interface SaasChartProps {
  title?: string;
  variant?: "bar" | "line" | "donut";
  data?: string[];         // "label::value"
  accent?: string;
  bg?: string;
  fg?: string;
  muted?: string;
  panel?: string;
  border?: string;
}

const parse = (arr: string[]) => arr.map((r) => { const [label, value] = r.split("::"); return { label: (label || "").trim(), value: Number(value) || 0 }; });
const DONUT_COLORS = ["#6366f1", "#22d3ee", "#34d399", "#f59e0b", "#f472b6", "#a78bfa"];

/** Lightweight animated SVG chart (bar / line / donut) for dashboards. */
export default function SaasChart({
  title = "Overview",
  variant = "bar",
  data = ["Mon::12", "Tue::19", "Wed::9", "Thu::22", "Fri::17", "Sat::25", "Sun::14"],
  accent = "#6366f1",
  bg = "#0b0d12",
  fg = "#e7eaf0",
  muted = "#8b93a3",
  panel = "#12151c",
  border = "#232833",
}: SaasChartProps) {
  const items = parse(data);
  const max = Math.max(1, ...items.map((i) => i.value));
  const total = Math.max(1, items.reduce((s, i) => s + i.value, 0));
  const [t, setT] = useState(0);
  const raf = useRef(0);

  useEffect(() => {
    const start = performance.now();
    const tick = (now: number) => {
      const k = Math.min(1, (now - start) / 800);
      setT(k < 1 ? 1 - Math.pow(1 - k, 3) : 1);
      if (k < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [data.join("|"), variant]);

  return (
    <section className="w-full p-6" style={{ background: bg, color: fg }}>
      <div className="mx-auto max-w-5xl rounded-xl border p-6" style={{ background: panel, borderColor: border }}>
        <div className="mb-5 text-sm font-semibold">{title}</div>

        {variant === "bar" && (
          <div className="flex h-48 items-end gap-3">
            {items.map((it, i) => (
              <div key={i} className="flex flex-1 flex-col items-center gap-2">
                <div className="flex w-full flex-1 items-end">
                  <div className="w-full rounded-t-md transition-none" style={{ height: (it.value / max) * 100 * t + "%", background: accent, minHeight: 2 }} />
                </div>
                <div className="text-[11px]" style={{ color: muted }}>{it.label}</div>
              </div>
            ))}
          </div>
        )}

        {variant === "line" && (
          <svg viewBox="0 0 300 140" className="h-48 w-full" preserveAspectRatio="none">
            {(() => {
              const n = items.length;
              const pts = items.map((it, i) => [n === 1 ? 0 : (i / (n - 1)) * 300, 130 - (it.value / max) * 120 * t]);
              const d = pts.map((p, i) => (i === 0 ? "M" : "L") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" ");
              const area = d + " L300 140 L0 140 Z";
              return (
                <>
                  <path d={area} fill={accent} opacity={0.12} />
                  <path d={d} fill="none" stroke={accent} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
                  {pts.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={3} fill={accent} />)}
                </>
              );
            })()}
          </svg>
        )}

        {variant === "donut" && (
          <div className="flex items-center gap-8">
            <svg viewBox="0 0 42 42" className="h-40 w-40 -rotate-90">
              {(() => {
                let offset = 0;
                return items.map((it, i) => {
                  const frac = (it.value / total) * t;
                  const dash = frac * 100;
                  const seg = (
                    <circle key={i} cx="21" cy="21" r="15.9155" fill="transparent" stroke={DONUT_COLORS[i % DONUT_COLORS.length]} strokeWidth="6" strokeDasharray={dash + " " + (100 - dash)} strokeDashoffset={-offset} />
                  );
                  offset += dash;
                  return seg;
                });
              })()}
            </svg>
            <div className="space-y-2">
              {items.map((it, i) => (
                <div key={i} className="flex items-center gap-2 text-sm">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: DONUT_COLORS[i % DONUT_COLORS.length] }} />
                  <span>{it.label}</span>
                  <span style={{ color: muted }}>{it.value}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}`;


const dashboardCollapsibleComponent = `"use client";
import React, { useState } from "react";
import {
  Home, DollarSign, Monitor, ShoppingCart, Tag, BarChart3, Users,
  ChevronDown, ChevronsRight, Moon, Sun, TrendingUp, Activity,
  Package, Bell, Settings, HelpCircle, User,
} from "lucide-react";

interface DashboardCollapsibleProps {
  brand?: string;
  plan?: string;
  welcomeTitle?: string;
  welcomeSubtitle?: string;
  defaultDark?: boolean;
}

type IconType = React.ComponentType<{ className?: string }>;

/** Full dashboard with a collapsible sidebar + scoped dark mode. Ported from
 *  dashboard-with-collapsible-sidebar; dark mode is scoped to this component's
 *  wrapper (requires Tailwind darkMode: "class"). */
export default function DashboardCollapsible({
  brand = "TomIsLoading",
  plan = "Pro Plan",
  welcomeTitle = "Dashboard",
  welcomeSubtitle = "Welcome back to your dashboard",
  defaultDark = false,
}: DashboardCollapsibleProps) {
  const [isDark, setIsDark] = useState(defaultDark);
  return (
    <div className={"flex min-h-screen w-full " + (isDark ? "dark" : "")}>
      <div className="flex w-full bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-gray-100">
        <Sidebar brand={brand} plan={plan} />
        <Content isDark={isDark} setIsDark={setIsDark} welcomeTitle={welcomeTitle} welcomeSubtitle={welcomeSubtitle} />
      </div>
    </div>
  );
}

function Sidebar({ brand, plan }: { brand: string; plan: string }) {
  const [open, setOpen] = useState(true);
  const [selected, setSelected] = useState("Dashboard");
  return (
    <nav className={"sticky top-0 h-screen shrink-0 border-r transition-all duration-300 ease-in-out " + (open ? "w-64" : "w-16") + " border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-2 shadow-sm relative pb-16"}>
      <TitleSection open={open} brand={brand} plan={plan} />
      <div className="space-y-1 mb-8">
        <Option Icon={Home} title="Dashboard" selected={selected} setSelected={setSelected} open={open} />
        <Option Icon={DollarSign} title="Sales" selected={selected} setSelected={setSelected} open={open} notifs={3} />
        <Option Icon={Monitor} title="View Site" selected={selected} setSelected={setSelected} open={open} />
        <Option Icon={ShoppingCart} title="Products" selected={selected} setSelected={setSelected} open={open} />
        <Option Icon={Tag} title="Tags" selected={selected} setSelected={setSelected} open={open} />
        <Option Icon={BarChart3} title="Analytics" selected={selected} setSelected={setSelected} open={open} />
        <Option Icon={Users} title="Members" selected={selected} setSelected={setSelected} open={open} notifs={12} />
      </div>
      {open && (
        <div className="border-t border-gray-200 dark:border-gray-800 pt-4 space-y-1">
          <div className="px-3 py-2 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">Account</div>
          <Option Icon={Settings} title="Settings" selected={selected} setSelected={setSelected} open={open} />
          <Option Icon={HelpCircle} title="Help & Support" selected={selected} setSelected={setSelected} open={open} />
        </div>
      )}
      <ToggleClose open={open} setOpen={setOpen} />
    </nav>
  );
}

function Option({ Icon, title, selected, setSelected, open, notifs }: { Icon: IconType; title: string; selected: string; setSelected: (t: string) => void; open: boolean; notifs?: number }) {
  const isSelected = selected === title;
  return (
    <button onClick={() => setSelected(title)} className={"relative flex h-11 w-full items-center rounded-md transition-all duration-200 " + (isSelected ? "bg-blue-50 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 shadow-sm border-l-2 border-blue-500" : "text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-gray-200")}>
      <div className="grid h-full w-12 place-content-center"><Icon className="h-4 w-4" /></div>
      {open && <span className="text-sm font-medium">{title}</span>}
      {notifs && open ? <span className="absolute right-3 flex h-5 w-5 items-center justify-center rounded-full bg-blue-500 dark:bg-blue-600 text-xs text-white font-medium">{notifs}</span> : null}
    </button>
  );
}

function TitleSection({ open, brand, plan }: { open: boolean; brand: string; plan: string }) {
  return (
    <div className="mb-6 border-b border-gray-200 dark:border-gray-800 pb-4">
      <div className="flex cursor-pointer items-center justify-between rounded-md p-2 transition-colors hover:bg-gray-50 dark:hover:bg-gray-800">
        <div className="flex items-center gap-3">
          <Logo />
          {open && (
            <div>
              <span className="block text-sm font-semibold text-gray-900 dark:text-gray-100">{brand}</span>
              <span className="block text-xs text-gray-500 dark:text-gray-400">{plan}</span>
            </div>
          )}
        </div>
        {open && <ChevronDown className="h-4 w-4 text-gray-400 dark:text-gray-500" />}
      </div>
    </div>
  );
}

function Logo() {
  return (
    <div className="grid size-10 shrink-0 place-content-center rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 shadow-sm">
      <svg width="20" height="auto" viewBox="0 0 50 39" fill="none" xmlns="http://www.w3.org/2000/svg" className="fill-white">
        <path d="M16.4992 2H37.5808L22.0816 24.9729H1L16.4992 2Z" />
        <path d="M17.4224 27.102L11.4192 36H33.5008L49 13.0271H32.7024L23.2064 27.102H17.4224Z" />
      </svg>
    </div>
  );
}

function ToggleClose({ open, setOpen }: { open: boolean; setOpen: (v: boolean) => void }) {
  return (
    <button onClick={() => setOpen(!open)} className="absolute bottom-0 left-0 right-0 border-t border-gray-200 dark:border-gray-800 transition-colors hover:bg-gray-50 dark:hover:bg-gray-800">
      <div className="flex items-center p-3">
        <div className="grid size-10 place-content-center">
          <ChevronsRight className={"h-4 w-4 transition-transform duration-300 text-gray-500 dark:text-gray-400 " + (open ? "rotate-180" : "")} />
        </div>
        {open && <span className="text-sm font-medium text-gray-600 dark:text-gray-300">Hide</span>}
      </div>
    </button>
  );
}

const STATS = [
  { Icon: DollarSign, box: "bg-blue-50 dark:bg-blue-900/20", ic: "text-blue-600 dark:text-blue-400", label: "Total Sales", value: "$24,567", delta: "+12% from last month" },
  { Icon: Users, box: "bg-green-50 dark:bg-green-900/20", ic: "text-green-600 dark:text-green-400", label: "Active Users", value: "1,234", delta: "+5% from last week" },
  { Icon: ShoppingCart, box: "bg-purple-50 dark:bg-purple-900/20", ic: "text-purple-600 dark:text-purple-400", label: "Orders", value: "456", delta: "+8% from yesterday" },
  { Icon: Package, box: "bg-orange-50 dark:bg-orange-900/20", ic: "text-orange-600 dark:text-orange-400", label: "Products", value: "89", delta: "+3 new this week" },
];
const ACTIVITY: { Icon: IconType; title: string; desc: string; time: string; box: string; ic: string }[] = [
  { Icon: DollarSign, title: "New sale recorded", desc: "Order #1234 completed", time: "2 min ago", box: "bg-green-50 dark:bg-green-900/20", ic: "text-green-600 dark:text-green-400" },
  { Icon: Users, title: "New user registered", desc: "john.doe@example.com joined", time: "5 min ago", box: "bg-blue-50 dark:bg-blue-900/20", ic: "text-blue-600 dark:text-blue-400" },
  { Icon: Package, title: "Product updated", desc: "iPhone 15 Pro stock updated", time: "10 min ago", box: "bg-purple-50 dark:bg-purple-900/20", ic: "text-purple-600 dark:text-purple-400" },
  { Icon: Activity, title: "System maintenance", desc: "Scheduled backup completed", time: "1 hour ago", box: "bg-orange-50 dark:bg-orange-900/20", ic: "text-orange-600 dark:text-orange-400" },
  { Icon: Bell, title: "New notification", desc: "Marketing campaign results", time: "2 hours ago", box: "bg-red-50 dark:bg-red-900/20", ic: "text-red-600 dark:text-red-400" },
];
const TOP = [["iPhone 15 Pro", "$1,199"], ["MacBook Air M2", "$1,099"], ["AirPods Pro", "$249"], ["iPad Air", "$599"]];

function Content({ isDark, setIsDark, welcomeTitle, welcomeSubtitle }: { isDark: boolean; setIsDark: (v: boolean) => void; welcomeTitle: string; welcomeSubtitle: string }) {
  return (
    <div className="flex-1 bg-gray-50 dark:bg-gray-950 p-6 overflow-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">{welcomeTitle}</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">{welcomeSubtitle}</p>
        </div>
        <div className="flex items-center gap-4">
          <button className="relative p-2 rounded-lg bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 transition-colors">
            <Bell className="h-5 w-5" /><span className="absolute -top-1 -right-1 h-3 w-3 bg-red-500 rounded-full" />
          </button>
          <button onClick={() => setIsDark(!isDark)} className="flex h-10 w-10 items-center justify-center rounded-lg border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-gray-100 transition-colors">
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          <button className="p-2 rounded-lg bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 transition-colors"><User className="h-5 w-5" /></button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {STATS.map((s, i) => (
          <div key={i} className="p-6 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className={"p-2 rounded-lg " + s.box}><s.Icon className={"h-5 w-5 " + s.ic} /></div>
              <TrendingUp className="h-4 w-4 text-green-500" />
            </div>
            <h3 className="font-medium text-gray-600 dark:text-gray-400 mb-1">{s.label}</h3>
            <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{s.value}</p>
            <p className="text-sm text-green-600 dark:text-green-400 mt-1">{s.delta}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-6 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Recent Activity</h3>
              <button className="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-medium">View all</button>
            </div>
            <div className="space-y-4">
              {ACTIVITY.map((a, i) => (
                <div key={i} className="flex items-center space-x-4 p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors cursor-pointer">
                  <div className={"p-2 rounded-lg " + a.box}><a.Icon className={"h-4 w-4 " + a.ic} /></div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">{a.title}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{a.desc}</p>
                  </div>
                  <div className="text-xs text-gray-400 dark:text-gray-500">{a.time}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Quick Stats</h3>
            <div className="space-y-4">
              {[["Conversion Rate", "3.2%", "32%", "bg-blue-500"], ["Bounce Rate", "45%", "45%", "bg-orange-500"], ["Page Views", "8.7k", "87%", "bg-green-500"]].map((q, i) => (
                <React.Fragment key={i}>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600 dark:text-gray-400">{q[0]}</span>
                    <span className="text-sm font-medium text-gray-900 dark:text-gray-100">{q[1]}</span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2"><div className={"h-2 rounded-full " + q[3]} style={{ width: q[2] }} /></div>
                </React.Fragment>
              ))}
            </div>
          </div>
          <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Top Products</h3>
            <div className="space-y-3">
              {TOP.map(([name, price], i) => (
                <div key={i} className="flex items-center justify-between py-2">
                  <span className="text-sm text-gray-600 dark:text-gray-400">{name}</span>
                  <span className="text-sm font-medium text-gray-900 dark:text-gray-100">{price}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}`;



const dashboardAnalyticsComponent = `"use client";
import { useState } from "react";
import { LayoutGrid, BarChart3, Users, CreditCard, Settings, Search, Moon, Sun, Bell, TrendingUp, TrendingDown } from "lucide-react";

interface DashboardAnalyticsProps {
  brand?: string;
  title?: string;
  kpis?: string[];        // "label::value::delta"
  series?: string[];      // area chart values "12,19,9,22,17,25,20,28"  (single string in list[0])
  bars?: string[];        // "label::value"
  defaultDark?: boolean;
}

const parseKpi = (a: string[]) => a.map((r) => { const [label, value, delta] = r.split("::"); return { label: (label || "").trim(), value: (value || "").trim(), delta: (delta || "").trim() }; });
const parseBar = (a: string[]) => a.map((r) => { const [label, value] = r.split("::"); return { label: (label || "").trim(), value: Number(value) || 0 }; });

function AreaChart({ pts, accent }: { pts: number[]; accent: string }) {
  const max = Math.max(1, ...pts);
  const n = pts.length;
  const coords = pts.map((v, i) => [n === 1 ? 0 : (i / (n - 1)) * 300, 120 - (v / max) * 100]);
  const line = coords.map((c, i) => (i === 0 ? "M" : "L") + c[0].toFixed(1) + " " + c[1].toFixed(1)).join(" ");
  return (
    <svg viewBox="0 0 300 130" preserveAspectRatio="none" className="h-40 w-full">
      <path d={line + " L300 130 L0 130 Z"} fill={accent} opacity={0.14} />
      <path d={line} fill="none" stroke={accent} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
      {coords.map((c, i) => <circle key={i} cx={c[0]} cy={c[1]} r={2.5} fill={accent} />)}
    </svg>
  );
}

/** Analytics dashboard model — icon sidebar, KPI row, area + bar charts, and a
 *  recent-orders table. Self-contained; dark mode scoped to its wrapper. */
export default function DashboardAnalytics({
  brand = "Efferd",
  title = "Analytics",
  kpis = ["Revenue::$84,254::+12.5%", "Orders::2,412::+3.2%", "Customers::1,210::+8.1%", "Refunds::$1,204::-2.4%"],
  series = ["18,24,20,31,27,38,33,44,40,52"],
  bars = ["Mon::40", "Tue::62", "Wed::48", "Thu::71", "Fri::58", "Sat::80", "Sun::66"],
  defaultDark = true,
}: DashboardAnalyticsProps) {
  const [dark, setDark] = useState(defaultDark);
  const accent = "#6366f1";
  const ks = parseKpi(kpis);
  const pts = (series[0] || "").split(",").map((x) => Number(x.trim()) || 0);
  const bs = parseBar(bars);
  const bmax = Math.max(1, ...bs.map((b) => b.value));
  const nav = [LayoutGrid, BarChart3, Users, CreditCard, Settings];

  return (
    <div className={dark ? "dark" : ""}>
      <div className="flex min-h-screen w-full bg-gray-50 text-gray-900 dark:bg-gray-950 dark:text-gray-100">
        {/* icon rail */}
        <aside className="sticky top-0 hidden h-screen w-16 shrink-0 flex-col items-center gap-2 border-r border-gray-200 bg-white py-4 dark:border-gray-800 dark:bg-gray-900 sm:flex">
          <div className="mb-4 grid h-9 w-9 place-content-center rounded-lg text-white" style={{ background: accent }}>{brand.slice(0, 1)}</div>
          {nav.map((Icon, i) => (
            <button key={i} className={"grid h-10 w-10 place-content-center rounded-lg " + (i === 0 ? "bg-indigo-50 text-indigo-600 dark:bg-indigo-900/40 dark:text-indigo-300" : "text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800")}>
              <Icon className="h-5 w-5" />
            </button>
          ))}
        </aside>

        <div className="flex-1 overflow-auto p-6">
          {/* topbar */}
          <div className="mb-6 flex items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold">{title}</h1>
              <p className="text-sm text-gray-500 dark:text-gray-400">Overview of your store performance</p>
            </div>
            <div className="flex items-center gap-2">
              <div className="hidden items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-500 dark:border-gray-800 dark:bg-gray-900 md:flex">
                <Search className="h-4 w-4" /> <span>Search…</span>
              </div>
              <button className="relative grid h-10 w-10 place-content-center rounded-lg border border-gray-200 bg-white text-gray-500 dark:border-gray-800 dark:bg-gray-900"><Bell className="h-4 w-4" /><span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500" /></button>
              <button onClick={() => setDark(!dark)} className="grid h-10 w-10 place-content-center rounded-lg border border-gray-200 bg-white text-gray-500 dark:border-gray-800 dark:bg-gray-900">{dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}</button>
            </div>
          </div>

          {/* KPIs */}
          <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {ks.map((k, i) => {
              const up = !k.delta.startsWith("-");
              return (
                <div key={i} className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900">
                  <div className="text-sm text-gray-500 dark:text-gray-400">{k.label}</div>
                  <div className="mt-1 text-2xl font-bold">{k.value}</div>
                  <div className={"mt-1 flex items-center gap-1 text-xs " + (up ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400")}>
                    {up ? <TrendingUp className="h-3.5 w-3.5" /> : <TrendingDown className="h-3.5 w-3.5" />}{k.delta}
                  </div>
                </div>
              );
            })}
          </div>

          {/* charts */}
          <div className="mb-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900 lg:col-span-2">
              <div className="mb-4 flex items-center justify-between"><h3 className="font-semibold">Revenue</h3><span className="text-xs text-gray-500 dark:text-gray-400">Last 10 periods</span></div>
              <AreaChart pts={pts} accent={accent} />
            </div>
            <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
              <h3 className="mb-4 font-semibold">Weekly orders</h3>
              <div className="flex h-40 items-end gap-2">
                {bs.map((b, i) => (
                  <div key={i} className="flex flex-1 flex-col items-center gap-2">
                    <div className="flex w-full flex-1 items-end"><div className="w-full rounded-t-md" style={{ height: (b.value / bmax) * 100 + "%", background: accent, minHeight: 2 }} /></div>
                    <div className="text-[10px] text-gray-500 dark:text-gray-400">{b.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* table */}
          <div className="rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900">
            <div className="flex items-center justify-between border-b border-gray-200 p-5 dark:border-gray-800"><h3 className="font-semibold">Recent orders</h3><button className="text-sm font-medium text-indigo-600 dark:text-indigo-400">View all</button></div>
            <table className="w-full text-left text-sm">
              <thead><tr className="text-gray-500 dark:text-gray-400"><th className="px-5 py-3 font-medium">Order</th><th className="px-5 py-3 font-medium">Customer</th><th className="px-5 py-3 font-medium">Status</th><th className="px-5 py-3 font-medium">Total</th></tr></thead>
              <tbody>
                {[["#1042", "Jane Cooper", "Paid", "$129"], ["#1041", "Cody Fisher", "Pending", "$89"], ["#1040", "Esther Howard", "Paid", "$240"], ["#1039", "Jenny Wilson", "Refunded", "$45"]].map((r, i) => (
                  <tr key={i} className="border-t border-gray-100 dark:border-gray-800">
                    <td className="px-5 py-3 font-medium">{r[0]}</td>
                    <td className="px-5 py-3 text-gray-600 dark:text-gray-300">{r[1]}</td>
                    <td className="px-5 py-3"><span className={"rounded-full px-2 py-0.5 text-xs " + (r[2] === "Paid" ? "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300" : r[2] === "Pending" ? "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300" : "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300")}>{r[2]}</span></td>
                    <td className="px-5 py-3 font-medium">{r[3]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}`;

const dashboardKanbanComponent = `"use client";
import { useState } from "react";
import { Plus, MoreHorizontal, Moon, Sun, Search } from "lucide-react";

interface DashboardKanbanProps {
  brand?: string;
  title?: string;
  columns?: string[];     // "Column::Card A;Card B;Card C"
  defaultDark?: boolean;
}

const DOT = ["#6366f1", "#f59e0b", "#10b981", "#ef4444", "#06b6d4"];
const parseCols = (a: string[]) => a.map((r) => { const [name, cards] = r.split("::"); return { name: (name || "").trim(), cards: (cards || "").split(";").map((c) => c.trim()).filter(Boolean) }; });

/** Kanban / project-board dashboard model — columns of draggable-looking cards
 *  with per-column add. Self-contained; dark scoped to wrapper. */
export default function DashboardKanban({
  brand = "Boardly",
  title = "Sprint board",
  columns = ["Backlog::Research competitors;Draft spec;Collect feedback", "In progress::Design system;Auth flow", "Review::Landing page", "Done::Project setup;CI pipeline"],
  defaultDark = true,
}: DashboardKanbanProps) {
  const [dark, setDark] = useState(defaultDark);
  const [cols, setCols] = useState(() => parseCols(columns));
  const accent = "#6366f1";

  const addCard = (ci: number) => {
    setCols((prev) => prev.map((c, i) => (i === ci ? { ...c, cards: [...c.cards, "New task"] } : c)));
  };

  return (
    <div className={dark ? "dark" : ""}>
      <div className="flex min-h-screen w-full flex-col bg-gray-50 text-gray-900 dark:bg-gray-950 dark:text-gray-100">
        {/* topbar */}
        <header className="flex items-center justify-between border-b border-gray-200 bg-white px-6 py-4 dark:border-gray-800 dark:bg-gray-900">
          <div className="flex items-center gap-3">
            <span className="grid h-9 w-9 place-content-center rounded-lg text-white" style={{ background: accent }}>{brand.slice(0, 1)}</span>
            <div>
              <div className="text-sm font-semibold">{brand}</div>
              <div className="text-xs text-gray-500 dark:text-gray-400">{title}</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="hidden items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-500 dark:border-gray-800 dark:bg-gray-950 md:flex"><Search className="h-4 w-4" />Search</div>
            <button onClick={() => setDark(!dark)} className="grid h-10 w-10 place-content-center rounded-lg border border-gray-200 bg-white text-gray-500 dark:border-gray-800 dark:bg-gray-900">{dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}</button>
            <button className="rounded-lg px-4 py-2 text-sm font-medium text-white" style={{ background: accent }}>+ New</button>
          </div>
        </header>

        {/* board */}
        <div className="flex flex-1 gap-4 overflow-x-auto p-6">
          {cols.map((col, ci) => (
            <div key={ci} className="flex w-72 shrink-0 flex-col rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
              <div className="flex items-center justify-between px-4 py-3">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: DOT[ci % DOT.length] }} />
                  <span className="text-sm font-semibold">{col.name}</span>
                  <span className="rounded-full bg-gray-100 px-1.5 text-xs text-gray-500 dark:bg-gray-800 dark:text-gray-400">{col.cards.length}</span>
                </div>
                <button className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"><MoreHorizontal className="h-4 w-4" /></button>
              </div>
              <div className="flex-1 space-y-2 px-3 pb-3">
                {col.cards.map((card, i) => (
                  <div key={i} className="cursor-grab rounded-lg border border-gray-200 bg-gray-50 p-3 shadow-sm transition-shadow hover:shadow-md dark:border-gray-800 dark:bg-gray-950">
                    <div className="text-sm font-medium">{card}</div>
                    <div className="mt-2 flex items-center justify-between">
                      <span className="rounded-full px-2 py-0.5 text-[10px]" style={{ background: DOT[ci % DOT.length] + "22", color: DOT[ci % DOT.length] }}>{col.name}</span>
                      <div className="flex -space-x-1.5">
                        {[0, 1].map((a) => <span key={a} className="grid h-5 w-5 place-content-center rounded-full border border-white text-[9px] text-white dark:border-gray-900" style={{ background: DOT[(ci + a) % DOT.length] }}>{String.fromCharCode(65 + ((ci + a + i) % 26))}</span>)}
                      </div>
                    </div>
                  </div>
                ))}
                <button onClick={() => addCard(ci)} className="flex w-full items-center gap-1.5 rounded-lg px-2 py-2 text-sm text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800"><Plus className="h-4 w-4" /> Add card</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}`;

const dashboardFinanceComponent = `"use client";
import { useState } from "react";
import { ArrowUpRight, ArrowDownRight, Moon, Sun, Wallet, CreditCard, Plus } from "lucide-react";

interface DashboardFinanceProps {
  brand?: string;
  balance?: string;
  categories?: string[];   // "label::value"
  transactions?: string[]; // "name::amount::date"
  defaultDark?: boolean;
}

const SEG = ["#6366f1", "#22d3ee", "#f59e0b", "#10b981", "#f472b6"];
const parseCat = (a: string[]) => a.map((r) => { const [label, value] = r.split("::"); return { label: (label || "").trim(), value: Number(value) || 0 }; });
const parseTx = (a: string[]) => a.map((r) => { const [name, amount, date] = r.split("::"); return { name: (name || "").trim(), amount: (amount || "").trim(), date: (date || "").trim() }; });

/** Finance / wallet dashboard model — balance card, spend donut and a
 *  transactions list. Self-contained; dark scoped to wrapper. */
export default function DashboardFinance({
  brand = "Vaultly",
  balance = "$48,920.50",
  categories = ["Housing::1200", "Food::640", "Transport::320", "Fun::280", "Other::180"],
  transactions = ["Apple Store::-$1,299::Today", "Salary::+$6,400::Yesterday", "Whole Foods::-$86::Mon", "Netflix::-$15::Sun", "Client payment::+$2,100::Sat"],
  defaultDark = true,
}: DashboardFinanceProps) {
  const [dark, setDark] = useState(defaultDark);
  const accent = "#6366f1";
  const cats = parseCat(categories);
  const total = Math.max(1, cats.reduce((s, c) => s + c.value, 0));
  const txs = parseTx(transactions);

  let off = 0;
  return (
    <div className={dark ? "dark" : ""}>
      <div className="min-h-screen w-full bg-gray-50 p-6 text-gray-900 dark:bg-gray-950 dark:text-gray-100">
        <div className="mx-auto max-w-5xl">
          {/* topbar */}
          <div className="mb-6 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="grid h-9 w-9 place-content-center rounded-lg text-white" style={{ background: accent }}><Wallet className="h-4 w-4" /></span>
              <div className="text-lg font-semibold">{brand}</div>
            </div>
            <button onClick={() => setDark(!dark)} className="grid h-10 w-10 place-content-center rounded-lg border border-gray-200 bg-white text-gray-500 dark:border-gray-800 dark:bg-gray-900">{dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}</button>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {/* balance card */}
            <div className="rounded-2xl p-6 text-white shadow-lg lg:col-span-2" style={{ background: "linear-gradient(135deg," + accent + ",#0b1020)" }}>
              <div className="flex items-center justify-between">
                <span className="text-sm text-white/70">Total balance</span>
                <CreditCard className="h-5 w-5 text-white/70" />
              </div>
              <div className="mt-2 text-4xl font-bold tracking-tight">{balance}</div>
              <div className="mt-6 flex gap-3">
                <button className="flex items-center gap-1.5 rounded-lg bg-white/15 px-4 py-2 text-sm font-medium backdrop-blur"><Plus className="h-4 w-4" /> Add funds</button>
                <button className="flex items-center gap-1.5 rounded-lg bg-white/15 px-4 py-2 text-sm font-medium backdrop-blur"><ArrowUpRight className="h-4 w-4" /> Send</button>
              </div>
            </div>

            {/* spend donut */}
            <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
              <h3 className="mb-4 font-semibold">Spending</h3>
              <div className="flex items-center gap-4">
                <svg viewBox="0 0 42 42" className="h-28 w-28 -rotate-90">
                  {cats.map((c, i) => {
                    const dash = (c.value / total) * 100;
                    const seg = <circle key={i} cx="21" cy="21" r="15.9155" fill="transparent" stroke={SEG[i % SEG.length]} strokeWidth="5" strokeDasharray={dash + " " + (100 - dash)} strokeDashoffset={-off} />;
                    off += dash;
                    return seg;
                  })}
                </svg>
                <div className="space-y-1.5">
                  {cats.map((c, i) => (
                    <div key={i} className="flex items-center gap-2 text-xs">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ background: SEG[i % SEG.length] }} />
                      <span className="text-gray-600 dark:text-gray-300">{c.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* transactions */}
          <div className="mt-6 rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900">
            <div className="border-b border-gray-200 p-5 dark:border-gray-800"><h3 className="font-semibold">Recent transactions</h3></div>
            <div className="divide-y divide-gray-100 dark:divide-gray-800">
              {txs.map((t, i) => {
                const inc = t.amount.startsWith("+");
                return (
                  <div key={i} className="flex items-center justify-between px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <span className={"grid h-9 w-9 place-content-center rounded-full " + (inc ? "bg-green-100 text-green-600 dark:bg-green-900/40 dark:text-green-400" : "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300")}>{inc ? <ArrowDownRight className="h-4 w-4" /> : <ArrowUpRight className="h-4 w-4" />}</span>
                      <div>
                        <div className="text-sm font-medium">{t.name}</div>
                        <div className="text-xs text-gray-500 dark:text-gray-400">{t.date}</div>
                      </div>
                    </div>
                    <div className={"text-sm font-semibold " + (inc ? "text-green-600 dark:text-green-400" : "")}>{t.amount}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}`;



const sharinganHeroComponent = `import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

const NOISE = \`
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
float noise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.0-2.0*f);
  float a=hash(i),b=hash(i+vec2(1.0,0.0)),c=hash(i+vec2(0.0,1.0)),d=hash(i+vec2(1.0,1.0));
  return mix(mix(a,b,f.x),mix(c,d,f.x),f.y); }
float fbm(vec2 p){ float v=0.0,a=0.5; for(int i=0;i<5;i++){ v+=a*noise(p); p*=2.03; a*=0.5; } return v; }\`;

const VERT = \`varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }\`;

const SCENE_FRAG = \`
precision highp float;
\${NOISE}
uniform vec2 uRes; uniform float uTime; uniform vec2 uMouse;
uniform float uBlink; uniform float uRot; uniform float uGlow; uniform int uVariant; uniform int uTheme; uniform float uFlash;
uniform vec3 uIris; uniform vec3 uGlowColor; uniform vec3 uBg; uniform float uGap;
varying vec2 vUv;

mat2 rot(float a){ float s=sin(a),c=cos(a); return mat2(c,-s,s,c); }

float pattern(vec2 rp, float r, int v){
  float ink = smoothstep(0.014,0.0, abs(r-0.20));           // central ring
  if(v==0){
    for(int i=0;i<3;i++){
      float a = radians(float(i)*120.0);
      vec2 dir = vec2(cos(a),sin(a));
      float head = smoothstep(0.066,0.052, length(rp - dir*0.30));
      vec2 q = rp - dir*0.205; q = rot(-a - 1.9)*q; q.x *= 2.7;
      float tail = smoothstep(0.052,0.04, length(q));
      ink = max(ink, max(head, tail));
    }
    ink = max(ink, smoothstep(0.10,0.088, r));
  } else if(v==1){
    float blade = sin(3.0*atan(rp.y,rp.x) + r*7.0);
    ink = max(ink, smoothstep(0.55,0.82, blade)*smoothstep(0.32,0.30,r)*smoothstep(0.085,0.095,r));
    ink = max(ink, smoothstep(0.09,0.076, r));
  } else if(v==2){
    ink = max(ink, smoothstep(0.18,0.155, r));
    float flame = fbm(rp*6.0 + uTime*0.8);
    ink = max(ink, smoothstep(0.32,0.28,r)*smoothstep(0.22,0.25,r)*step(0.5,flame));
  } else {
    ink = max(ink, smoothstep(0.02,0.0, abs(sin(r*44.0)))*smoothstep(0.40,0.38,r));
    for(int i=0;i<6;i++){ float a=radians(float(i)*60.0); ink = max(ink, smoothstep(0.04,0.026, length(rp-vec2(cos(a),sin(a))*0.25))); }
    ink = max(ink, smoothstep(0.07,0.056, r));
  }
  return clamp(ink,0.0,1.0);
}

// realistic-ish eye. returns rgb + eyelid mask; frame = soft socket shadow band
vec4 eyeAt(vec2 q, float inner, out float frame){
  float W=1.05, H=0.58;
  float xn = clamp(q.x/W,-1.0,1.0);
  float arch = 1.0 - xn*xn;
  float yUp = H*arch, yLo = -H*0.70*arch;
  yUp = mix(yUp, yLo+0.004, clamp(uBlink,0.0,1.0));
  float inUp = smoothstep(0.012,0.0, q.y - yUp);
  float inLo = smoothstep(0.012,0.0, yLo - q.y);
  float mask = inUp*inLo*step(abs(q.x),W);
  float sd = max(q.y-yUp, max(yLo-q.y, abs(q.x)-W));       // signed dist outside
  frame = smoothstep(0.34,0.0, sd) * (1.0-mask);

  vec2 iCtr = uMouse*0.22;
  vec2 ip = q - iCtr; float r0=length(ip); ip *= 1.0 + r0*r0*0.15;
  float r = length(ip); float R=0.5;

  // eyeball sphere shading + off-white sclera
  vec3 sclera = vec3(0.86,0.85,0.82);
  sclera *= 0.82 + 0.18*smoothstep(1.0,0.0,length(q));
  sclera += vec3(0.34,0.05,0.05)*pow(smoothstep(0.42,0.95,length(q)),1.5)*(0.35+fbm(q*20.0)*0.9); // fine veins
  float lidShadow = 1.0 - smoothstep(yUp-0.42, yUp-0.05, q.y);   // dark under upper lid
  sclera *= mix(1.0, 0.5, lidShadow);
  sclera *= mix(0.85,1.0, smoothstep(yLo, yLo+0.28, q.y));
  vec3 eye = sclera;

  if(r < R+0.03){
    vec2 rp = rot(uRot)*ip;
    float radial = pow(clamp(1.0-r/R,0.0,1.0),1.6);
    float fibers = 0.5+0.5*sin(atan(rp.y,rp.x)*120.0 + r*36.0);
    float fibers2 = fbm(vec2(atan(rp.y,rp.x)*6.0, r*10.0));
    vec3 base = uVariant==2 ? uIris*0.22 : uIris;
    vec3 irisCol = base * (0.22 + 0.78*radial);
    irisCol *= 0.80 + 0.32*fibers*radial + 0.12*fibers2;
    irisCol *= mix(1.0,0.10, smoothstep(R-0.09,R,r));       // soft dark limbal ring
    irisCol += base*0.10*smoothstep(0.16,0.0,abs(r-0.30));  // inner brightening
    if(uVariant==2){ irisCol += uGlowColor*smoothstep(0.02,0.0,abs(sin(r*46.0)))*0.7; }
    float ink = pattern(rp, r, uVariant);
    irisCol = mix(irisCol, vec3(0.008), ink);
    // ambient occlusion where iris meets sclera
    irisCol *= mix(0.6,1.0, smoothstep(R,R-0.05,r));
    float irisMask = smoothstep(R+0.012, R-0.012, r);
    eye = mix(eye, irisCol, irisMask);
  }

  // caruncle (tear duct) at inner corner
  float car = smoothstep(0.13,0.0, length(q - vec2(inner*(W-0.14), -0.03)));
  eye = mix(eye, vec3(0.5,0.28,0.30), car*0.6);

  // glossy corneal reflections
  vec2 light = vec2(-0.16,0.22) + iCtr*0.4;
  eye += vec3(1.0)*smoothstep(0.045,0.0, length(q-light))*1.0;                 // sharp catchlight
  eye += vec3(0.9,0.95,1.0)*smoothstep(0.18,0.0, length(q-light))*0.18;        // broad soft gloss
  eye += vec3(0.8,0.86,1.0)*smoothstep(0.028,0.0, abs(q.y-(yLo+0.035)))*0.16;  // wet lower rim

  // eyeliner rim + lash hint along the lids (inside mask)
  float rimU = smoothstep(0.022,0.0, abs(q.y-yUp))*step(abs(q.x),W*0.97);
  float rimL = smoothstep(0.016,0.0, abs(q.y-yLo))*step(abs(q.x),W*0.9);
  eye = mix(eye, vec3(0.02), max(rimU*0.9, rimL*0.5));

  return vec4(eye, mask);
}

void main(){
  vec2 p = (vUv*2.0-1.0);
  p.x *= uRes.x/uRes.y;

  vec3 col;
  if(uTheme==1){
    // ── thunder / storm ──
    float clouds = fbm(p*1.4 + vec2(uTime*0.05, -uTime*0.03));
    col = mix(vec3(0.006,0.007,0.012), vec3(0.05,0.06,0.09), clouds);
    col += vec3(0.55,0.68,1.0) * uFlash * (0.25 + clouds*0.9);   // lightning lights the clouds
    col += vec3(0.7,0.8,1.0) * uFlash * pow(max(0.0, 0.6-abs(p.x)),2.0) * 0.4;
  } else {
    // ── red chakra wind ──
    vec2 w = p*1.4;
    float warp = fbm(w*1.3 + vec2(uTime*0.25,-uTime*0.5));
    float f = fbm(w*1.6 + warp*1.6 + vec2(-uTime*0.6,uTime*0.2));
    float streak = 0.5+0.5*sin(p.y*22.0 + f*10.0 - uTime*3.0);
    col = uBg;
    col += vec3(0.55,0.05,0.03)*pow(smoothstep(0.35,0.95,f),1.6);
    col += vec3(0.9,0.15,0.05)*pow(streak,4.0)*smoothstep(0.4,0.9,f)*0.6;
    col += vec3(1.0,0.3,0.1)*pow(max(0.0,f-0.75),2.0)*3.0;
  }

  vec2 cL = vec2(-uGap, 0.02), cR = vec2(uGap, 0.02);
  float frL, frR;
  vec4 L = eyeAt((p - cL)*1.9, 1.0, frL);
  vec4 R = eyeAt((p - cR)*1.9, -1.0, frR);
  col *= mix(1.0, 0.32, clamp(frL+frR,0.0,1.0));      // socket shadow
  col = mix(col, L.rgb, L.a);
  col = mix(col, R.rgb, R.a);

  float aura = smoothstep(0.7,0.12, length(p-cL)) + smoothstep(0.7,0.12, length(p-cR));
  float auraMul = uTheme==1 ? 0.10 : 0.26;
  col += uGlowColor * aura * uGlow * auraMul;
  col += vec3(0.55,0.65,0.95) * uFlash * (L.a+R.a) * 0.6;   // eyes lit by lightning

  gl_FragColor = vec4(col, 1.0);
}\`;

const POST_FRAG = \`
precision highp float;
\${NOISE}
uniform sampler2D uScene; uniform vec2 uRes; uniform float uTime;
varying vec2 vUv;
void main(){
  vec2 uv = vUv; vec2 dir = uv-0.5;
  float ca = 0.003 + dot(dir,dir)*0.012;
  vec3 col = vec3(texture2D(uScene, uv+dir*ca).r, texture2D(uScene, uv).g, texture2D(uScene, uv-dir*ca).b);
  vec3 bloom = vec3(0.0); float tot=0.0;
  for(int i=-2;i<=2;i++){ for(int j=-2;j<=2;j++){
    vec2 o = vec2(float(i),float(j))*(2.6/uRes);
    vec3 s = texture2D(uScene, uv+o).rgb;
    float br = max(0.0, max(s.r,max(s.g,s.b))-0.62);
    float wt = 1.0/(1.0+float(i*i+j*j));
    bloom += s*br*wt; tot+=wt;
  }}
  col += (bloom/tot)*1.6;
  col += (noise(uv*uRes*0.6 + uTime*40.0)-0.5)*0.05;
  col *= 1.0 - dot(dir,dir)*0.95;
  col.r *= 1.04; col.b *= 0.98;
  gl_FragColor = vec4(col,1.0);
}\`;

const FX_CSS =
  "@keyframes shg-feather{0%{transform:translateY(-14vh) rotate(0deg);opacity:0}12%{opacity:.85}100%{transform:translateY(116vh) rotate(300deg);opacity:.1}}" +
  "@keyframes shg-crow{0%{transform:translateX(-14vw) translateY(0)}50%{transform:translateX(50vw) translateY(-5vh)}100%{transform:translateX(116vw) translateY(3vh)}}" +
  "@keyframes shg-flap{0%,100%{transform:scaleY(1)}50%{transform:scaleY(.5)}}" +
  "@keyframes shg-bolt{0%{opacity:0}5%{opacity:1}12%{opacity:.15}20%{opacity:.9}34%{opacity:0}100%{opacity:0}}" +
  "@keyframes shg-flash{0%{opacity:0}4%{opacity:.55}18%{opacity:.05}28%{opacity:.4}44%{opacity:0}100%{opacity:0}}";

interface SharinganHeroProps {
  eyebrow?: string; title?: string; subtitle?: string; japanese?: string;
  theme?: "chakra" | "thunder";
  spinSpeed?: number; glowStrength?: number;
  irisColor?: string; glowColor?: string;
  accent?: string; bg?: string; fg?: string;
}
const col = (hex: string) => new THREE.Color(hex);
const NAMES_JP = ["写輪眼", "万華鏡写輪眼", "天照", "輪廻眼"];
const NAMES_EN = ["Sharingan", "Mangekyō", "Amaterasu", "Rinnegan"];
const boltPath = () => { let x = 50, y = 0; const pts = [[50, 0]]; while (y < 62) { y += 5 + Math.random() * 8; x += (Math.random() - 0.5) * 16; pts.push([x, y]); } return pts.map((p) => p.join(",")).join(" "); };

/** Sharingan (cinematic, themed) — two realistic eyes that morph through variants
 *  on each blink, with post FX (bloom/CA/grain/vignette), smooth mouse tracking,
 *  Japanese overlay, and switchable theme: red-chakra "wind" or "thunder" storm
 *  with lightning, crows and falling feathers. */
export default function SharinganHero({
  eyebrow = "写輪眼 — SHARINGAN",
  title = "It sees everything.",
  subtitle = "Two eyes watch from a storm of red chakra — shifting through Sharingan, Mangekyō, Amaterasu and Rinnegan with every blink.",
  japanese = "全てを見通す目",
  theme = "chakra",
  spinSpeed = 0.8, glowStrength = 1.0,
  irisColor = "#c1121f", glowColor = "#ff2a2a",
  accent = "#ff5a5a", bg = "#050307", fg = "#ffffff",
}: SharinganHeroProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const params = useRef<any>({});
  params.current = { spinSpeed, glowStrength, irisColor, glowColor, bg, theme };
  const [variant, setVariant] = useState(0);
  const [strike, setStrike] = useState<{ id: number; x: number; d: string } | null>(null);
  const [feathers, setFeathers] = useState<{ left: number; delay: number; dur: number; size: number }[]>([]);
  const isThunder = theme === "thunder";

  useEffect(() => {
    if (!document.getElementById("sharingan-jp")) {
      const l = document.createElement("link");
      l.id = "sharingan-jp"; l.rel = "stylesheet";
      l.href = "https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@400;700&family=Shippori+Mincho:wght@600&display=swap";
      document.head.appendChild(l);
    }
    if (!document.getElementById("sharingan-fx")) {
      const s = document.createElement("style");
      s.id = "sharingan-fx"; s.textContent = FX_CSS; document.head.appendChild(s);
    }
    // feathers generated client-side (avoids SSR hydration mismatch)
    setFeathers(Array.from({ length: 16 }, () => ({ left: Math.random() * 100, delay: Math.random() * 8, dur: 7 + Math.random() * 7, size: 12 + Math.random() * 20 })));
  }, []);

  useEffect(() => {
    const canvas = ref.current;
    const section = sectionRef.current;
    if (!canvas || !section) return;
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));

    const rt = new THREE.WebGLRenderTarget(1, 1);
    const su = {
      uRes: { value: new THREE.Vector2(1, 1) }, uTime: { value: 0 }, uMouse: { value: new THREE.Vector2(0, 0) },
      uBlink: { value: 0 }, uRot: { value: 0 }, uGlow: { value: 1 }, uVariant: { value: 0 }, uTheme: { value: theme === "thunder" ? 1 : 0 }, uFlash: { value: 0 }, uGap: { value: 0.82 },
      uIris: { value: col(irisColor) }, uGlowColor: { value: col(glowColor) }, uBg: { value: col(bg) },
    };
    const pu = { uScene: { value: rt.texture }, uRes: { value: new THREE.Vector2(1, 1) }, uTime: { value: 0 } };
    const sceneScene = new THREE.Scene();
    sceneScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: SCENE_FRAG, uniforms: su })));
    const postScene = new THREE.Scene();
    postScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: POST_FRAG, uniforms: pu })));
    const cam = new THREE.Camera();

    let mx = 0, my = 0, tmx = 0, tmy = 0;
    const onMove = (e: MouseEvent) => { const r = section.getBoundingClientRect(); tmx = ((e.clientX - r.left) / r.width - 0.5) * 2; tmy = -((e.clientY - r.top) / r.height - 0.5) * 2; };
    const onLeave = () => { tmx = 0; tmy = 0; };
    section.addEventListener("mousemove", onMove);
    section.addEventListener("mouseleave", onLeave);

    const resize = () => {
      const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1, dpr = Math.min(devicePixelRatio, 2);
      renderer.setSize(w, h, false); rt.setSize(Math.round(w * dpr), Math.round(h * dpr));
      su.uRes.value.set(w * dpr, h * dpr); pu.uRes.value.set(w * dpr, h * dpr);
    };
    resize();
    const ro = new ResizeObserver(resize); ro.observe(canvas);

    let nextBlink = 3, blinkT = -1, sinceBlink = 0, swapped = false, curVariant = 0;
    let flash = 0, sinceStrike = 0, nextStrike = 1.2, strikeId = 0;
    const clock = new THREE.Clock();
    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, clock.getDelta());
      const t = clock.elapsedTime;
      const P = params.current;
      su.uTheme.value = P.theme === "thunder" ? 1 : 0;

      // smooth, accurate mouse tracking
      const k = 1 - Math.pow(0.0016, dt); // frame-rate independent smoothing
      mx += (tmx - mx) * k; my += (tmy - my) * k;
      su.uMouse.value.set(mx, my);
      su.uTime.value = t; pu.uTime.value = t;
      su.uRot.value += dt * P.spinSpeed;
      su.uGlow.value = P.glowStrength * (0.8 + 0.2 * Math.sin(t * 1.3));
      su.uIris.value.set(P.irisColor); su.uGlowColor.value.set(P.glowColor); su.uBg.value.set(P.bg);

      // blink + variant morph
      sinceBlink += dt;
      if (blinkT < 0 && sinceBlink >= nextBlink) { blinkT = 0; sinceBlink = 0; swapped = false; nextBlink = 2.6 + Math.random() * 3.4; }
      if (blinkT >= 0) {
        blinkT += dt / 0.36;
        const prog = Math.min(1, blinkT);
        su.uBlink.value = Math.pow(Math.sin(prog * Math.PI), 0.35);
        if (!swapped && prog >= 0.5) { swapped = true; curVariant = (curVariant + 1) % NAMES_JP.length; su.uVariant.value = curVariant; setVariant(curVariant); }
        if (blinkT >= 1) { blinkT = -1; su.uBlink.value = 0; }
      }

      // lightning (thunder theme)
      if (P.theme === "thunder") {
        sinceStrike += dt;
        if (sinceStrike >= nextStrike) { flash = 1; sinceStrike = 0; nextStrike = 1.4 + Math.random() * 3.6; strikeId++; setStrike({ id: strikeId, x: 8 + Math.random() * 84, d: boltPath() }); }
      }
      flash = Math.max(0, flash - dt * 3.2);
      su.uFlash.value = flash;

      renderer.setRenderTarget(rt); renderer.render(sceneScene, cam);
      renderer.setRenderTarget(null); renderer.render(postScene, cam);
    };
    tick();

    return () => { cancelAnimationFrame(raf); ro.disconnect(); section.removeEventListener("mousemove", onMove); section.removeEventListener("mouseleave", onLeave); rt.dispose(); renderer.dispose(); };
  }, []);

  const jp = { fontFamily: "'Shippori Mincho','Noto Sans JP',serif" } as const;
  const crows = useMemo(() => [{ top: "14%", delay: 0, dur: 16, s: 34 }, { top: "22%", delay: 5, dur: 21, s: 24 }, { top: "9%", delay: 10, dur: 18, s: 28 }], []);

  return (
    <section ref={sectionRef} className="relative flex min-h-screen w-full items-center justify-center overflow-hidden" style={{ background: bg, color: fg }}>
      <canvas ref={ref} className="pointer-events-none absolute inset-0 z-0 h-full w-full" />

      {/* thunder theme overlay: crows, feathers, lightning */}
      {isThunder && (
        <div className="pointer-events-none absolute inset-0 z-[5] overflow-hidden">
          {crows.map((c, i) => (
            <div key={i} className="absolute" style={{ top: c.top, left: 0, animation: "shg-crow " + c.dur + "s linear " + c.delay + "s infinite" }}>
              <svg width={c.s} height={c.s * 0.5} viewBox="0 0 40 20" style={{ animation: "shg-flap .35s ease-in-out infinite", transformOrigin: "center" }}>
                <path d="M2 12 Q10 2 20 11 Q30 2 38 12" fill="none" stroke="#0a0a0a" strokeWidth="2.5" strokeLinecap="round" />
              </svg>
            </div>
          ))}
          {feathers.map((f, i) => (
            <svg key={i} width={f.size} height={f.size * 2.2} viewBox="0 0 24 52" className="absolute top-0" style={{ left: f.left + "%", animation: "shg-feather " + f.dur + "s linear " + f.delay + "s infinite" }}>
              <path d="M12 1 C17 12 17 34 12 51 C7 34 7 12 12 1 Z" fill="#0b0b0d" />
              <path d="M12 4 L12 48" stroke="#1c1c22" strokeWidth="1" />
            </svg>
          ))}
          {strike && (
            <svg key={strike.id} viewBox="0 0 100 70" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" style={{ animation: "shg-bolt 0.6s ease-out" }}>
              <polyline points={strike.d} fill="none" stroke="#dfeaff" strokeWidth="0.5" style={{ filter: "drop-shadow(0 0 6px #9fc0ff)", transform: "translateX(" + (strike.x - 50) + "%)" }} />
            </svg>
          )}
          {strike && <div key={"f" + strike.id} className="absolute inset-0" style={{ background: "radial-gradient(circle at 50% 30%, rgba(180,210,255,0.7), transparent 60%)", animation: "shg-flash 0.6s ease-out" }} />}
        </div>
      )}

      {/* Japanese side text */}
      <div className="pointer-events-none absolute right-6 top-1/2 z-10 -translate-y-1/2 text-lg tracking-[0.4em] sm:right-10 sm:text-2xl" style={{ ...jp, color: accent, writingMode: "vertical-rl", opacity: 0.85, textShadow: \`0 0 24px \${accent}88\` }}>{japanese}</div>
      <div className="pointer-events-none absolute left-6 top-1/2 z-10 -translate-y-1/2 sm:left-10" style={jp}>
        <div className="text-3xl font-semibold sm:text-5xl" style={{ color: accent, textShadow: \`0 0 30px \${accent}99\` }}>{NAMES_JP[variant]}</div>
        <div className="mt-1 text-[10px] uppercase tracking-[0.4em]" style={{ color: \`\${fg}88\` }}>{NAMES_EN[variant]}</div>
      </div>

      <div className="relative z-10 mx-auto max-w-2xl px-6 text-center" style={{ marginTop: "48vh" }}>
        <div className="mb-4 text-xs font-medium uppercase tracking-[0.35em]" style={{ color: accent }}>{eyebrow}</div>
        <h1 className="font-semibold leading-[1.05] tracking-tight" style={{ fontSize: "clamp(2.25rem, 6vw, 4.5rem)", textShadow: \`0 0 45px \${accent}88\` }}>{title}</h1>
        <p className="mx-auto mt-5 max-w-lg leading-relaxed" style={{ color: \`\${fg}bb\` }}>{subtitle}</p>
      </div>
    </section>
  );
}`;


const leafDropsSideComponent = `"use client";
import { useEffect, useRef } from "react";
import * as THREE from "three";

interface LeafDropsSideProps {
  eyebrow?: string; title?: string; subtitle?: string;
  interval?: number; dropSize?: number;
  lightIntensity?: number; lightColor?: string; reflectivity?: number;
  leafColor?: string; bgTop?: string; bgBottom?: string; exposure?: number;
  accent?: string; bg?: string; fg?: string;
}
const col = (hex: string) => new THREE.Color(hex);

/** Macro scene: a cordate leaf angled sideways and tilted, big glass-refractive
 *  droplets forming at the side tip and falling straight down, over a bokeh bg. */
export default function LeafDropsSide({
  eyebrow = "Still Life",
  title = "The Weight of a Drop",
  subtitle = "Held at the leaf's edge until gravity wins — big enough to hold the whole sky.",
  interval = 1.8, dropSize = 0.32,
  lightIntensity = 3.2, lightColor = "#fff4e0", reflectivity = 0.9,
  leafColor = "#3f8a3a", bgTop = "#d4ead2", bgBottom = "#1c3a26", exposure = 1.05,
  accent = "#bfe6b0", bg = "#0a140d", fg = "#ffffff",
}: LeafDropsSideProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const params = useRef<any>({});
  params.current = { interval, dropSize, lightIntensity, lightColor, reflectivity, leafColor, bgTop, bgBottom, exposure };

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = exposure;
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
    camera.position.set(0.4, 0.3, 8.2);

    const ec = document.createElement("canvas"); ec.width = 512; ec.height = 256;
    const eg = ec.getContext("2d")!; const egrad = eg.createLinearGradient(0, 0, 0, 256);
    egrad.addColorStop(0, "#eaf5e7"); egrad.addColorStop(0.5, "#94c489"); egrad.addColorStop(1, "#1c3a22");
    eg.fillStyle = egrad; eg.fillRect(0, 0, 512, 256);
    eg.fillStyle = "rgba(255,250,220,0.95)"; eg.beginPath(); eg.arc(150, 64, 30, 0, Math.PI * 2); eg.fill();
    const envTex = new THREE.CanvasTexture(ec); envTex.mapping = THREE.EquirectangularReflectionMapping;
    scene.environment = envTex;

    const bc = document.createElement("canvas"); bc.width = bc.height = 512; const bx = bc.getContext("2d")!;
    const bgGrad = bx.createLinearGradient(0, 0, 0, 512); bgGrad.addColorStop(0, bgTop); bgGrad.addColorStop(1, bgBottom);
    bx.fillStyle = bgGrad; bx.fillRect(0, 0, 512, 512);
    bx.filter = "blur(15px)";
    for (let i = 0; i < 26; i++) { const r = 24 + Math.random() * 72; bx.fillStyle = \`rgba(\${200 + Math.random() * 55|0},\${230 + Math.random() * 25|0},\${170 + Math.random() * 60|0},\${0.10 + Math.random() * 0.18})\`; bx.beginPath(); bx.arc(Math.random() * 512, Math.random() * 512, r, 0, Math.PI * 2); bx.fill(); }
    const backdrop = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(bc) }));
    backdrop.position.set(0, 0, -14); scene.add(backdrop);

    scene.add(new THREE.AmbientLight(0xffffff, 0.5));
    scene.add(new THREE.HemisphereLight(col(bgTop), col(bgBottom), 0.7));
    const sun = new THREE.DirectionalLight(col(lightColor), lightIntensity);
    sun.position.set(-6, 5, 6); scene.add(sun);

    const leaf = new THREE.Group();
    const shape = new THREE.Shape();
    shape.moveTo(0, -3.0);
    shape.bezierCurveTo(1.7, -1.9, 2.1, 0.6, 1.05, 1.85);
    shape.bezierCurveTo(0.62, 2.45, 0.22, 2.05, 0, 1.4);
    shape.bezierCurveTo(-0.22, 2.05, -0.62, 2.45, -1.05, 1.85);
    shape.bezierCurveTo(-2.1, 0.6, -1.7, -1.9, 0, -3.0);
    const leafGeo = new THREE.ShapeGeometry(shape, 48);
    const pos = leafGeo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), y = pos.getY(i); pos.setZ(i, -0.18 * x * x - Math.abs(x) * 0.05 + (y > 0 ? -0.1 * y : 0.04 * y)); }
    leafGeo.computeVertexNormals();
    const lc = document.createElement("canvas"); lc.width = lc.height = 512; const lg = lc.getContext("2d")!;
    lg.fillStyle = "#ffffff"; lg.fillRect(0, 0, 512, 512);
    lg.strokeStyle = "rgba(255,255,255,0.85)"; lg.lineWidth = 6; lg.beginPath(); lg.moveTo(256, 40); lg.lineTo(256, 480); lg.stroke();
    lg.lineWidth = 2.5; lg.strokeStyle = "rgba(255,255,255,0.5)";
    for (let i = 0; i < 9; i++) { const y = 90 + i * 42; lg.beginPath(); lg.moveTo(256, y); lg.lineTo(256 + (140 - i * 8), y - 44); lg.stroke(); lg.beginPath(); lg.moveTo(256, y); lg.lineTo(256 - (140 - i * 8), y - 44); lg.stroke(); }
    const veinTex = new THREE.CanvasTexture(lc);
    const leafMat = new THREE.MeshPhysicalMaterial({ color: col(leafColor), roughness: 0.5, metalness: 0, clearcoat: 0.5, clearcoatRoughness: 0.4, sheen: 0.4, sheenColor: col("#bfe6a0"), side: THREE.DoubleSide, map: veinTex });
    leaf.add(new THREE.Mesh(leafGeo, leafMat));
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 1.6, 8), new THREE.MeshStandardMaterial({ color: col(leafColor).multiplyScalar(0.7), roughness: 0.7 }));
    stem.position.set(0, 2.6, 0); leaf.add(stem);
    leaf.position.set(-1.7, 1.5, 0);
    leaf.rotation.set(0.22, -0.5, -1.18);
    scene.add(leaf);

    const dropMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, transmission: 1, thickness: 0.7, roughness: 0.02, metalness: 0, ior: 1.333, clearcoat: 1, clearcoatRoughness: 0.02, transparent: true, envMapIntensity: 1.5 });
    const sphere = new THREE.SphereGeometry(1, 28, 28);

    for (let i = 0; i < 5; i++) { const b = new THREE.Mesh(sphere, dropMat); const bx2 = (Math.random() - 0.5) * 1.6, by2 = -2.0 + Math.random() * 3.0; b.position.set(bx2, by2, -0.18 * bx2 * bx2 + 0.16); const s = dropSize * (0.4 + Math.random() * 0.4); b.scale.set(s, s * 0.7, s); leaf.add(b); }

    const tip = new THREE.Vector3(0, -3.0, 0.06); leaf.localToWorld(tip);
    const pendant = new THREE.Mesh(sphere, dropMat); pendant.scale.setScalar(0.001); scene.add(pendant);
    type Fall = { m: THREE.Mesh; vy: number; wob: number };
    const falling: Fall[] = [];
    let sinceDrop = 0;

    const resize = () => { const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const clock = new THREE.Clock();
    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, clock.getDelta());
      const t = clock.elapsedTime;
      const P = params.current;
      const ds = P.dropSize;
      renderer.toneMappingExposure = P.exposure;
      sun.intensity = P.lightIntensity; sun.color.set(P.lightColor);
      leafMat.color.set(P.leafColor);
      dropMat.roughness = (1 - P.reflectivity) * 0.15; dropMat.clearcoatRoughness = (1 - P.reflectivity) * 0.1; dropMat.envMapIntensity = 0.6 + P.reflectivity * 1.7; dropMat.thickness = 0.4 + P.reflectivity * 0.8;

      sinceDrop += dt;
      const prog = Math.min(1, sinceDrop / Math.max(0.2, P.interval));
      const grow = prog * prog;
      pendant.position.copy(tip); pendant.position.y -= grow * ds * 1.6;
      pendant.scale.set(ds * grow + 0.01, (ds + ds * 0.8 * prog) * grow + 0.01, ds * grow + 0.01);
      if (sinceDrop >= P.interval) {
        sinceDrop = 0;
        if (falling.length < 24) { const m = new THREE.Mesh(sphere, dropMat); m.position.copy(pendant.position); m.scale.setScalar(ds); falling.push({ m, vy: -0.4, wob: Math.random() * 6.28 }); scene.add(m); }
      }

      for (let i = falling.length - 1; i >= 0; i--) {
        const f = falling[i];
        f.vy -= 9.8 * dt * 0.6; f.m.position.y += f.vy * dt;
        f.m.position.x += Math.sin(t * 6 + f.wob) * dt * 0.04;
        const el = Math.min(0.5, Math.abs(f.vy) * 0.06);
        f.m.scale.set(ds * (1 - el * 0.6), ds * (1 + el), ds * (1 - el * 0.6));
        if (f.m.position.y < -6) { scene.remove(f.m); falling.splice(i, 1); }
      }

      leaf.rotation.z = -1.18 + Math.sin(t * 0.6) * 0.02;
      camera.position.x = 0.4 + Math.sin(t * 0.2) * 0.1;
      camera.lookAt(-0.3, 0.2, 0);
      renderer.render(scene, camera);
    };
    tick();

    return () => { cancelAnimationFrame(raf); ro.disconnect(); leafGeo.dispose(); leafMat.dispose(); dropMat.dispose(); sphere.dispose(); envTex.dispose(); renderer.dispose(); };
  }, []);

  return (
    <section className="relative flex min-h-screen w-full items-center overflow-hidden" style={{ background: bg, color: fg }}>
      <canvas ref={ref} className="pointer-events-none absolute inset-0 z-0 h-full w-full" />
      <div className="relative z-10 ml-auto mr-[6%] max-w-md px-6 text-right md:mr-[10%]">
        <div className="mb-4 text-xs font-medium uppercase tracking-[0.3em]" style={{ color: accent }}>{eyebrow}</div>
        <h1 className="font-semibold leading-[1.05] tracking-tight" style={{ fontSize: "clamp(2.25rem, 6vw, 4.5rem)", textShadow: "0 2px 30px rgba(0,0,0,0.4)" }}>{title}</h1>
        <p className="mt-5 leading-relaxed" style={{ color: \`\${fg}cc\` }}>{subtitle}</p>
      </div>
    </section>
  );
}
`;

const leafDropsComponent = `"use client";
import { useEffect, useRef } from "react";
import * as THREE from "three";

interface LeafDropsProps {
  eyebrow?: string; title?: string; subtitle?: string;
  interval?: number;
  lightIntensity?: number; lightColor?: string; reflectivity?: number;
  leafColor?: string; bgTop?: string; bgBottom?: string; exposure?: number;
  accent?: string; bg?: string; fg?: string;
}
const col = (hex: string) => new THREE.Color(hex);

/** Macro scene: a cordate leaf with glass-refractive pendant droplets that grow
 *  at the tip, detach and fall, sun-glinting, over a blurred bokeh background. */
export default function LeafDrops({
  eyebrow = "Morning Dew",
  title = "A Single Drop",
  subtitle = "Caught at the tip of a leaf — swelling, glinting, letting go.",
  interval = 1.6,
  lightIntensity = 3, lightColor = "#fff4e0", reflectivity = 0.85,
  leafColor = "#3c7d34", bgTop = "#cfe8d0", bgBottom = "#20402a", exposure = 1.05,
  accent = "#bfe6b0", bg = "#0a140d", fg = "#ffffff",
}: LeafDropsProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const params = useRef<any>({});
  params.current = { interval, lightIntensity, lightColor, reflectivity, leafColor, bgTop, bgBottom, exposure };

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = exposure;
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
    camera.position.set(0, -0.4, 8.4);

    const ec = document.createElement("canvas"); ec.width = 512; ec.height = 256;
    const eg = ec.getContext("2d")!; const egrad = eg.createLinearGradient(0, 0, 0, 256);
    egrad.addColorStop(0, "#e8f4e6"); egrad.addColorStop(0.5, "#8fbf86"); egrad.addColorStop(1, "#1c3a22");
    eg.fillStyle = egrad; eg.fillRect(0, 0, 512, 256);
    eg.fillStyle = "rgba(255,250,220,0.9)"; eg.beginPath(); eg.arc(380, 70, 26, 0, Math.PI * 2); eg.fill();
    const envTex = new THREE.CanvasTexture(ec); envTex.mapping = THREE.EquirectangularReflectionMapping;
    scene.environment = envTex;

    const bc = document.createElement("canvas"); bc.width = bc.height = 512; const bx = bc.getContext("2d")!;
    const bgGrad = bx.createLinearGradient(0, 0, 0, 512); bgGrad.addColorStop(0, bgTop); bgGrad.addColorStop(1, bgBottom);
    bx.fillStyle = bgGrad; bx.fillRect(0, 0, 512, 512);
    bx.filter = "blur(14px)";
    for (let i = 0; i < 26; i++) { const r = 20 + Math.random() * 70; bx.fillStyle = \`rgba(\${200 + Math.random() * 55|0},\${230 + Math.random() * 25|0},\${170 + Math.random() * 60|0},\${0.10 + Math.random() * 0.18})\`; bx.beginPath(); bx.arc(Math.random() * 512, Math.random() * 512, r, 0, Math.PI * 2); bx.fill(); }
    const backdrop = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(bc) }));
    backdrop.position.set(0, 0, -14); scene.add(backdrop);

    scene.add(new THREE.AmbientLight(0xffffff, 0.5));
    scene.add(new THREE.HemisphereLight(col(bgTop), col(bgBottom), 0.7));
    const sun = new THREE.DirectionalLight(col(lightColor), lightIntensity);
    sun.position.set(-6, 6, 6); scene.add(sun);

    const leaf = new THREE.Group();
    const shape = new THREE.Shape();
    shape.moveTo(0, -3.0);
    shape.bezierCurveTo(1.7, -1.9, 2.1, 0.6, 1.05, 1.85);
    shape.bezierCurveTo(0.62, 2.45, 0.22, 2.05, 0, 1.4);
    shape.bezierCurveTo(-0.22, 2.05, -0.62, 2.45, -1.05, 1.85);
    shape.bezierCurveTo(-2.1, 0.6, -1.7, -1.9, 0, -3.0);
    const leafGeo = new THREE.ShapeGeometry(shape, 48);
    const pos = leafGeo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), y = pos.getY(i); pos.setZ(i, -0.18 * x * x - Math.abs(x) * 0.05 + (y > 0 ? -0.1 * y : 0.04 * y)); }
    leafGeo.computeVertexNormals();
    const lc = document.createElement("canvas"); lc.width = lc.height = 512; const lg = lc.getContext("2d")!;
    lg.fillStyle = "#ffffff"; lg.fillRect(0, 0, 512, 512);
    lg.strokeStyle = "rgba(255,255,255,0.85)"; lg.lineWidth = 6; lg.beginPath(); lg.moveTo(256, 40); lg.lineTo(256, 480); lg.stroke();
    lg.lineWidth = 2.5; lg.strokeStyle = "rgba(255,255,255,0.5)";
    for (let i = 0; i < 9; i++) { const y = 90 + i * 42; lg.beginPath(); lg.moveTo(256, y); lg.lineTo(256 + (140 - i * 8), y - 44); lg.stroke(); lg.beginPath(); lg.moveTo(256, y); lg.lineTo(256 - (140 - i * 8), y - 44); lg.stroke(); }
    const veinTex = new THREE.CanvasTexture(lc);
    const leafMat = new THREE.MeshPhysicalMaterial({ color: col(leafColor), roughness: 0.5, metalness: 0, clearcoat: 0.5, clearcoatRoughness: 0.4, sheen: 0.4, sheenColor: col("#bfe6a0"), side: THREE.DoubleSide, map: veinTex });
    leafMat.map!.needsUpdate = true;
    const leafMesh = new THREE.Mesh(leafGeo, leafMat);
    leaf.add(leafMesh);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 1.6, 8), new THREE.MeshStandardMaterial({ color: col(leafColor).multiplyScalar(0.7), roughness: 0.7 }));
    stem.position.set(0, 2.6, 0); leaf.add(stem);
    leaf.rotation.set(0.25, -0.35, 0.06);
    scene.add(leaf);

    const dropMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, transmission: 1, thickness: 0.6, roughness: 0.02, metalness: 0, ior: 1.333, clearcoat: 1, clearcoatRoughness: 0.02, transparent: true, envMapIntensity: 1.4 });
    const sphere = new THREE.SphereGeometry(1, 24, 24);

    for (let i = 0; i < 7; i++) {
      const b = new THREE.Mesh(sphere, dropMat);
      const bx2 = (Math.random() - 0.5) * 2.0, by2 = -2.2 + Math.random() * 3.4;
      b.position.set(bx2, by2, -0.18 * bx2 * bx2 + 0.14);
      const s = 0.06 + Math.random() * 0.1; b.scale.set(s, s * 0.7, s); leaf.add(b);
    }

    const tip = new THREE.Vector3(0, -3.0, 0.05); leaf.localToWorld(tip);
    const pendant = new THREE.Mesh(sphere, dropMat); pendant.scale.setScalar(0.001); scene.add(pendant);
    type Fall = { m: THREE.Mesh; vy: number; wob: number };
    const falling: Fall[] = [];
    let sinceDrop = 0;

    const resize = () => {
      const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1;
      renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
      camera.setViewOffset(w * 1.42, h, w * 0.42, 0, w, h);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const clock = new THREE.Clock();
    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, clock.getDelta());
      const t = clock.elapsedTime;
      const P = params.current;
      renderer.toneMappingExposure = P.exposure;
      sun.intensity = P.lightIntensity; sun.color.set(P.lightColor);
      leafMat.color.set(P.leafColor);
      dropMat.roughness = (1 - P.reflectivity) * 0.15; dropMat.clearcoatRoughness = (1 - P.reflectivity) * 0.1; dropMat.envMapIntensity = 0.6 + P.reflectivity * 1.6; dropMat.thickness = 0.4 + P.reflectivity * 0.6;

      sinceDrop += dt;
      const prog = Math.min(1, sinceDrop / Math.max(0.2, P.interval));
      const grow = prog * prog;
      pendant.position.copy(tip); pendant.position.y -= grow * 0.28;
      pendant.scale.set(0.14 * grow + 0.02, (0.14 + 0.12 * prog) * grow + 0.02, 0.14 * grow + 0.02);
      if (sinceDrop >= P.interval) {
        sinceDrop = 0;
        if (falling.length < 26) {
          const m = new THREE.Mesh(sphere, dropMat);
          m.position.copy(pendant.position); m.scale.setScalar(0.16);
          falling.push({ m, vy: -0.4, wob: Math.random() * 6.28 }); scene.add(m);
        }
      }

      for (let i = falling.length - 1; i >= 0; i--) {
        const f = falling[i];
        f.vy -= 9.8 * dt * 0.6; f.m.position.y += f.vy * dt;
        f.m.position.x += Math.sin(t * 6 + f.wob) * dt * 0.05;
        const el = Math.min(0.4, Math.abs(f.vy) * 0.06);
        f.m.scale.set(0.16 - el * 0.12, 0.16 + el, 0.16 - el * 0.12);
        if (f.m.position.y < -6) { scene.remove(f.m); falling.splice(i, 1); }
      }

      leaf.rotation.z = 0.06 + Math.sin(t * 0.6) * 0.02;
      camera.position.x = Math.sin(t * 0.2) * 0.12;
      renderer.render(scene, camera);
    };
    tick();

    return () => { cancelAnimationFrame(raf); ro.disconnect(); leafGeo.dispose(); leafMat.dispose(); dropMat.dispose(); sphere.dispose(); envTex.dispose(); renderer.dispose(); };
  }, []);

  return (
    <section className="relative flex min-h-screen w-full items-center overflow-hidden" style={{ background: bg, color: fg }}>
      <canvas ref={ref} className="pointer-events-none absolute inset-0 z-0 h-full w-full" />
      <div className="relative z-10 ml-auto mr-[6%] max-w-md px-6 text-right md:mr-[10%]">
        <div className="mb-4 text-xs font-medium uppercase tracking-[0.3em]" style={{ color: accent }}>{eyebrow}</div>
        <h1 className="font-semibold leading-[1.05] tracking-tight" style={{ fontSize: "clamp(2.25rem, 6vw, 4.5rem)", textShadow: "0 2px 30px rgba(0,0,0,0.4)" }}>{title}</h1>
        <p className="mt-5 leading-relaxed" style={{ color: \`\${fg}cc\` }}>{subtitle}</p>
      </div>
    </section>
  );
}
`;

const beachSceneComponent = `"use client";
import { useEffect, useRef } from "react";
import * as THREE from "three";

const NOISE = \`
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
float noise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.0-2.0*f);
  float a=hash(i),b=hash(i+vec2(1.0,0.0)),c=hash(i+vec2(0.0,1.0)),d=hash(i+vec2(1.0,1.0));
  return mix(mix(a,b,f.x),mix(c,d,f.x),f.y); }
float fbm(vec2 p){ float v=0.0,a=0.5; for(int i=0;i<4;i++){ v+=a*noise(p); p*=2.03; a*=0.5; } return v; }\`;

const OCEAN_VERT = \`
uniform float uTime; uniform float uWaveHeight; uniform vec2 uWind;
varying vec3 vWorldPos; varying vec3 vNormal; varying float vCrest;
vec3 gerstner(vec4 w, vec3 p, inout vec3 tang, inout vec3 binorm){
  float k = 6.28318530718 / w.w; float c = sqrt(9.8 / k); vec2 d = normalize(w.xy);
  float f = k * (dot(d, p.xz) - c * uTime); float a = w.z / k; float s = sin(f), co = cos(f);
  tang += vec3(-d.x*d.x*(w.z*s), d.x*(w.z*co), -d.x*d.y*(w.z*s));
  binorm += vec3(-d.x*d.y*(w.z*s), d.y*(w.z*co), -d.y*d.y*(w.z*s));
  return vec3(d.x*(a*co), a*s, d.y*(a*co));
}
void main(){
  vec3 p = position; vec3 tang = vec3(1.0,0.0,0.0), binorm = vec3(0.0,0.0,1.0); vec3 disp = vec3(0.0);
  vec2 w = normalize(uWind + vec2(0.001));
  disp += gerstner(vec4(w,               0.28*uWaveHeight, 130.0), p, tang, binorm);
  disp += gerstner(vec4(w.yx*vec2(1,-1), 0.22*uWaveHeight, 64.0),  p, tang, binorm);
  disp += gerstner(vec4(w*1.3+0.2,       0.16*uWaveHeight, 30.0),  p, tang, binorm);
  disp += gerstner(vec4(vec2(0.8,0.3),   0.10*uWaveHeight, 14.0),  p, tang, binorm);
  disp += gerstner(vec4(vec2(-0.4,0.9),  0.07*uWaveHeight, 6.0),   p, tang, binorm);
  vec3 np = p + disp;
  vNormal = normalize(cross(binorm, tang));
  vCrest = clamp(disp.y / max(uWaveHeight,0.001) * 0.5 + 0.5, 0.0, 1.0);
  vec4 wp = modelMatrix * vec4(np, 1.0); vWorldPos = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}\`;

const OCEAN_FRAG = \`
precision highp float;
\${NOISE}
uniform vec3 uSunDir; uniform vec3 uSunColor; uniform vec3 uDeep; uniform vec3 uShallow;
uniform float uFoam; uniform vec3 uFoamColor; uniform vec3 uFogColor; uniform float uFogDensity;
uniform float uTime; uniform float uSunI; uniform float uEnv;
varying vec3 vWorldPos; varying vec3 vNormal; varying float vCrest;
void main(){
  vec3 N = normalize(vNormal);
  N.xz += (vec2(noise(vWorldPos.xz*0.5 + uTime), noise(vWorldPos.zx*0.5 - uTime)) - 0.5) * 0.16;
  N = normalize(N);
  vec3 V = normalize(cameraPosition - vWorldPos);
  vec3 L = normalize(uSunDir);
  float fres = pow(1.0 - max(dot(N,V),0.0), 5.0);
  vec3 R = reflect(-V, N);
  float sd = max(dot(R, L), 0.0);
  float glitter = (pow(sd, 900.0) * 9.0 + pow(sd, 70.0) * 1.2) * uSunI;
  vec3 water = mix(uDeep, uShallow, fres * 0.6) * (0.5 + uEnv * 0.6);
  water += uSunColor * glitter * (0.35 + fres * 0.8);
  water += uSunColor * fres * 0.25 * uSunI;
  float foam = smoothstep(0.82, 1.0, vCrest) * smoothstep(0.4, 0.85, fbm(vWorldPos.xz * 0.1 + uTime * 0.3));
  water = mix(water, uFoamColor, clamp(foam * uFoam, 0.0, 1.0));
  float dist = length(cameraPosition - vWorldPos);
  float fog = 1.0 - exp(-dist * uFogDensity);
  water = mix(water, uFogColor, clamp(fog, 0.0, 1.0));
  gl_FragColor = vec4(water, 1.0);
}\`;

const SKY_VERT = \`varying vec3 vDir; void main(){ vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }\`;
const SKY_FRAG = \`precision highp float;
uniform vec3 uTop; uniform vec3 uHor; uniform vec3 uSunColor; uniform vec3 uSunDir; uniform float uSunI;
varying vec3 vDir;
void main(){ vec3 d = normalize(vDir); float h = clamp(d.y * 0.5 + 0.5, 0.0, 1.0);
  vec3 c = mix(uHor, uTop, pow(h, 0.7));
  float sd = max(dot(d, normalize(uSunDir)), 0.0);
  c += uSunColor * pow(sd, 350.0) * 2.0 * uSunI;
  c += uSunColor * pow(sd, 6.0) * 0.18 * uSunI;
  gl_FragColor = vec4(c, 1.0); }\`;

const TIMES: Record<string, { el: number; az: number; sun: string; top: string; hor: string; exp: number; fog: number }> = {
  morning: { el: 16, az: 80, sun: "#ffe0b0", top: "#7fb0e0", hor: "#e6eef4", exp: 1.0, fog: 0.0011 },
  noon: { el: 66, az: 12, sun: "#fff6e0", top: "#4a86c8", hor: "#cfe0ef", exp: 0.95, fog: 0.0008 },
  golden: { el: 8, az: 100, sun: "#ff9e57", top: "#3f6ea8", hor: "#ffd9a8", exp: 1.05, fog: 0.0014 },
  sunset: { el: 3, az: 110, sun: "#ff6a3d", top: "#2b3f74", hor: "#ff8b5e", exp: 1.1, fog: 0.0018 },
  bluehour: { el: 1, az: 120, sun: "#9fb6e0", top: "#1b2a52", hor: "#6a7ea8", exp: 1.05, fog: 0.002 },
  night: { el: 24, az: 130, sun: "#bcccec", top: "#0a1330", hor: "#22304f", exp: 1.1, fog: 0.0023 },
};

interface BeachSceneProps {
  eyebrow?: string; title?: string; subtitle?: string;
  time?: string; waveHeight?: number; windSpeed?: number; windDir?: number;
  oceanDeep?: string; oceanShallow?: string; foamAmount?: number;
  sunIntensity?: number; envLight?: number; fog?: number; exposure?: number;
  accent?: string; bg?: string; fg?: string;
}
const col = (hex: string) => new THREE.Color(hex);

/** Cinematic open ocean: Gerstner swells with a shimmering sun-reflection path,
 *  whitecap foam, procedural sky + sun and switchable time-of-day. */
export default function BeachScene({
  eyebrow = "Open Water",
  title = "Where the Ocean Meets the Light",
  subtitle = "Endless swells roll beneath a warm sky, the sun scattering in a long shimmer across the water.",
  time = "golden", waveHeight = 3.4, windSpeed = 1, windDir = 20,
  oceanDeep = "#08283a", oceanShallow = "#2f7fa0", foamAmount = 0.7,
  sunIntensity = 1, envLight = 1, fog = 1, exposure = 1,
  accent = "#ffd9a8", bg = "#1b2a52", fg = "#ffffff",
}: BeachSceneProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const params = useRef<any>({});
  params.current = { time, waveHeight, windSpeed, windDir, oceanDeep, oceanShallow, foamAmount, sunIntensity, envLight, fog, exposure };

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(col(bg), 0.0015);
    const camera = new THREE.PerspectiveCamera(58, 1, 0.5, 12000);
    camera.position.set(0, 22, 150);

    const sunDir = new THREE.Vector3();
    const applyTime = (key: string) => {
      const T = TIMES[key] || TIMES.golden;
      const el = THREE.MathUtils.degToRad(T.el), az = THREE.MathUtils.degToRad(T.az);
      sunDir.set(Math.cos(el) * Math.sin(az), Math.sin(el), -Math.cos(el) * Math.cos(az)).normalize();
      return T;
    };
    applyTime(time);

    const skyMat = new THREE.ShaderMaterial({ vertexShader: SKY_VERT, fragmentShader: SKY_FRAG, side: THREE.BackSide, depthWrite: false, uniforms: { uTop: { value: col(TIMES[time].top) }, uHor: { value: col(TIMES[time].hor) }, uSunColor: { value: col(TIMES[time].sun) }, uSunDir: { value: sunDir }, uSunI: { value: sunIntensity } } });
    scene.add(new THREE.Mesh(new THREE.SphereGeometry(6000, 32, 16), skyMat));

    const hc = document.createElement("canvas"); hc.width = hc.height = 128;
    const hg = hc.getContext("2d")!; const grd = hg.createRadialGradient(64, 64, 0, 64, 64, 64);
    grd.addColorStop(0, "rgba(255,255,255,0.9)"); grd.addColorStop(0.3, "rgba(255,220,170,0.5)"); grd.addColorStop(1, "rgba(255,220,170,0)");
    hg.fillStyle = grd; hg.fillRect(0, 0, 128, 128);
    const sunHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(hc), color: col(TIMES[time].sun), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    sunHalo.scale.setScalar(900); scene.add(sunHalo);

    const hemi = new THREE.HemisphereLight(col(TIMES[time].top), col(oceanDeep), 1.0); scene.add(hemi);
    const sun = new THREE.DirectionalLight(col(TIMES[time].sun), 1.2); scene.add(sun);

    const oceanGeo = new THREE.PlaneGeometry(12000, 12000, 240, 240); oceanGeo.rotateX(-Math.PI / 2);
    const oceanMat = new THREE.ShaderMaterial({
      vertexShader: OCEAN_VERT, fragmentShader: OCEAN_FRAG,
      uniforms: {
        uTime: { value: 0 }, uWaveHeight: { value: waveHeight }, uWind: { value: new THREE.Vector2() },
        uSunDir: { value: sunDir }, uSunColor: { value: col(TIMES[time].sun) },
        uDeep: { value: col(oceanDeep) }, uShallow: { value: col(oceanShallow) },
        uFoam: { value: foamAmount }, uFoamColor: { value: col("#eef6f8") },
        uFogColor: { value: col(TIMES[time].hor) }, uFogDensity: { value: 0.0015 }, uSunI: { value: sunIntensity }, uEnv: { value: envLight },
      },
    });
    scene.add(new THREE.Mesh(oceanGeo, oceanMat));

    const cc = document.createElement("canvas"); cc.width = cc.height = 256; const cg = cc.getContext("2d")!;
    for (let i = 0; i < 7; i++) { const x = 60 + Math.random() * 136, y = 90 + Math.random() * 76, r = 40 + Math.random() * 60; const gr = cg.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, "rgba(255,255,255,0.6)"); gr.addColorStop(1, "rgba(255,255,255,0)"); cg.fillStyle = gr; cg.beginPath(); cg.arc(x, y, r, 0, Math.PI * 2); cg.fill(); }
    const cloudTex = new THREE.CanvasTexture(cc); const cloudSprites: THREE.Sprite[] = [];
    for (let i = 0; i < 12; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: cloudTex, color: col(TIMES[time].hor), transparent: true, depthWrite: false, opacity: 0.3 + Math.random() * 0.3 })); sp.position.set((Math.random() - 0.5) * 8000, 700 + Math.random() * 700, -2000 - Math.random() * 4000); const s = 1400 + Math.random() * 1600; sp.scale.set(s * 1.8, s, 1); (sp as any).drift = (Math.random() - 0.5) * 16; cloudSprites.push(sp); scene.add(sp); }

    const resize = () => { const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const clock = new THREE.Clock();
    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, clock.getDelta());
      const t = clock.elapsedTime;
      const P = params.current;
      const T = applyTime(P.time);
      renderer.toneMappingExposure = T.exp * P.exposure;
      const fogD = T.fog * P.fog;

      const wr = THREE.MathUtils.degToRad(P.windDir);
      const wind = new THREE.Vector2(Math.cos(wr), Math.sin(wr)).multiplyScalar(P.windSpeed);
      const sunPos = sunDir.clone().multiplyScalar(5000);
      sunHalo.position.copy(sunPos); (sunHalo.material as THREE.SpriteMaterial).color.set(T.sun); (sunHalo.material as THREE.SpriteMaterial).opacity = Math.min(1, 0.6 * P.sunIntensity);
      sun.position.copy(sunPos); sun.color.set(T.sun); sun.intensity = 1.2 * P.sunIntensity;
      hemi.color.set(T.top); hemi.groundColor.set(P.oceanDeep); hemi.intensity = P.envLight;
      (scene.fog as THREE.FogExp2).color.set(T.hor); (scene.fog as THREE.FogExp2).density = fogD;

      skyMat.uniforms.uTop.value.set(T.top); skyMat.uniforms.uHor.value.set(T.hor); skyMat.uniforms.uSunColor.value.set(T.sun); skyMat.uniforms.uSunI.value = P.sunIntensity;
      oceanMat.uniforms.uTime.value = t; oceanMat.uniforms.uWaveHeight.value = P.waveHeight; oceanMat.uniforms.uWind.value.copy(wind);
      oceanMat.uniforms.uSunColor.value.set(T.sun); oceanMat.uniforms.uDeep.value.set(P.oceanDeep); oceanMat.uniforms.uShallow.value.set(P.oceanShallow);
      oceanMat.uniforms.uFoam.value = P.foamAmount; oceanMat.uniforms.uFogColor.value.set(T.hor); oceanMat.uniforms.uFogDensity.value = fogD; oceanMat.uniforms.uSunI.value = P.sunIntensity; oceanMat.uniforms.uEnv.value = P.envLight;

      for (const sp of cloudSprites) { sp.position.x += (sp as any).drift * dt; if (sp.position.x > 4200) sp.position.x = -4200; else if (sp.position.x < -4200) sp.position.x = 4200; (sp.material as THREE.SpriteMaterial).color.set(T.hor); }

      camera.position.y = 22 + Math.sin(t * 0.35) * 1.4;
      camera.position.x = Math.sin(t * 0.15) * 5;
      camera.rotation.z = Math.sin(t * 0.2) * 0.005;
      camera.lookAt(0, 8, -1000);

      renderer.render(scene, camera);
    };
    tick();

    return () => { cancelAnimationFrame(raf); ro.disconnect(); oceanGeo.dispose(); oceanMat.dispose(); renderer.dispose(); };
  }, []);

  return (
    <section className="relative flex min-h-screen w-full items-center justify-center overflow-hidden" style={{ background: bg, color: fg }}>
      <canvas ref={ref} className="pointer-events-none absolute inset-0 z-0 h-full w-full" />
      <div className="relative z-10 mx-auto max-w-3xl px-6 text-center" style={{ marginBottom: "26vh" }}>
        <div className="mb-4 text-xs font-medium uppercase tracking-[0.3em]" style={{ color: accent }}>{eyebrow}</div>
        <h1 className="font-semibold leading-[1.05] tracking-tight" style={{ fontSize: "clamp(2.5rem, 7vw, 5rem)", textShadow: "0 2px 40px rgba(0,0,0,0.3)" }}>{title}</h1>
        <p className="mx-auto mt-5 max-w-xl leading-relaxed" style={{ color: \`\${fg}cc\` }}>{subtitle}</p>
      </div>
    </section>
  );
}
`;

const underOceanComponent = `"use client";
import { useEffect, useRef } from "react";
import * as THREE from "three";

const GRASS_VERT = \`
uniform float uTime; uniform float uFlow;
attribute float aPhase;
varying float vY;
void main(){
  vec3 p = position;
  float h = clamp(p.y / 8.0, 0.0, 1.0);
  p.x += sin(uTime * 1.2 + aPhase) * uFlow * h;
  p.z += cos(uTime * 0.9 + aPhase) * uFlow * 0.6 * h;
  vY = h;
  gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(p, 1.0);
}\`;
const GRASS_FRAG = \`precision highp float; uniform vec3 uTop; uniform vec3 uBottom; varying float vY;
void main(){ gl_FragColor = vec4(mix(uBottom, uTop, vY), 1.0); }\`;

const SEABED_VERT = \`
varying vec3 vW; varying float vH;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
float noise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.0-2.0*f);
  float a=hash(i),b=hash(i+vec2(1.0,0.0)),c=hash(i+vec2(0.0,1.0)),d=hash(i+vec2(1.0,1.0));
  return mix(mix(a,b,f.x),mix(c,d,f.x),f.y); }
float fbm(vec2 p){ float v=0.0,a=0.5; for(int i=0;i<4;i++){ v+=a*noise(p); p*=2.03; a*=0.5; } return v; }
void main(){ vec3 pos=position; pos.y = fbm(position.xz*0.02)*10.0; vH=pos.y; vec4 wp=modelMatrix*vec4(pos,1.0); vW=wp.xyz; gl_Position=projectionMatrix*viewMatrix*wp; }\`;
const SEABED_FRAG = \`precision highp float; uniform vec3 uSand; uniform vec3 uDeep; uniform float uFogDensity; uniform vec3 uFog;
varying vec3 vW; varying float vH;
void main(){ vec3 c = mix(uDeep, uSand, clamp(vH*0.1+0.4,0.0,1.0));
  float dist = length(cameraPosition - vW); float fog = 1.0 - exp(-dist*uFogDensity);
  c = mix(c, uFog, clamp(fog,0.0,1.0)); gl_FragColor = vec4(c,1.0); }\`;

interface UnderOceanProps {
  eyebrow?: string; title?: string; subtitle?: string;
  fishCount?: number; grass?: number; beams?: number; particles?: number; flow?: number;
  waterTop?: string; waterDeep?: string; sandColor?: string; plantColor?: string; fishColor?: string; fogDensity?: number; exposure?: number;
  accent?: string; bg?: string; fg?: string;
}
const col = (hex: string) => new THREE.Color(hex);

/** Interactive underwater scene: wandering fish (scatter on click), swaying sea
 *  grass, rocks, god-ray light beams, marine snow & a displaced seabed. */
export default function UnderOcean({
  eyebrow = "Beneath the Surface",
  title = "The Quiet of the Deep",
  subtitle = "Sunlight filters down in slow columns while the reef drifts and turns. Click to scatter the shoal.",
  fishCount = 36, grass = 0.6, beams = 0.6, particles = 800, flow = 1.2,
  waterTop = "#2f7fa8", waterDeep = "#04141f", sandColor = "#12374a", plantColor = "#2f7d5b", fishColor = "#e9d18a", fogDensity = 0.006, exposure = 1,
  accent = "#7fd4ff", bg = "#04141f", fg = "#eaf6ff",
}: UnderOceanProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const params = useRef<any>({});
  params.current = { fishCount, grass, beams, particles, flow, waterTop, waterDeep, sandColor, plantColor, fishColor, fogDensity, exposure };

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = exposure;
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const scene = new THREE.Scene();
    scene.background = col(waterDeep);
    scene.fog = new THREE.FogExp2(col(waterDeep), fogDensity);
    const camera = new THREE.PerspectiveCamera(60, 1, 0.5, 4000);
    camera.position.set(0, -6, 46);

    scene.add(new THREE.HemisphereLight(col(waterTop), col(waterDeep), 1.2));
    const top = new THREE.DirectionalLight(col(waterTop).lerp(new THREE.Color(0xffffff), 0.4), 1.1);
    top.position.set(20, 120, 30); scene.add(top);
    scene.add(new THREE.AmbientLight(col(waterTop), 0.25));

    const bedGeo = new THREE.PlaneGeometry(1200, 1200, 160, 160); bedGeo.rotateX(-Math.PI / 2);
    const bedMat = new THREE.ShaderMaterial({ vertexShader: SEABED_VERT, fragmentShader: SEABED_FRAG, uniforms: { uSand: { value: col(sandColor) }, uDeep: { value: col(waterDeep) }, uFog: { value: col(waterDeep) }, uFogDensity: { value: fogDensity } } });
    const bed = new THREE.Mesh(bedGeo, bedMat); bed.position.y = -30; scene.add(bed);

    const rockMat = new THREE.MeshStandardMaterial({ color: col(sandColor).multiplyScalar(0.7), roughness: 1, flatShading: true });
    for (let i = 0; i < 10; i++) {
      const r = new THREE.Mesh(new THREE.DodecahedronGeometry(2 + Math.random() * 5, 0), rockMat);
      r.position.set((Math.random() - 0.5) * 160, -28 + Math.random() * 3, -Math.random() * 160 + 10);
      r.rotation.set(Math.random(), Math.random(), Math.random()); r.scale.y = 0.7 + Math.random() * 0.6; scene.add(r);
    }

    const grassGeo = new THREE.PlaneGeometry(0.7, 8, 1, 6); grassGeo.translate(0, 4, 0);
    const gCount = Math.max(0, Math.round(params.current.grass * 700));
    const grassMat = new THREE.ShaderMaterial({ vertexShader: GRASS_VERT, fragmentShader: GRASS_FRAG, side: THREE.DoubleSide, uniforms: { uTime: { value: 0 }, uFlow: { value: flow }, uTop: { value: col(plantColor) }, uBottom: { value: col(plantColor).multiplyScalar(0.4) } } });
    const grassMesh = new THREE.InstancedMesh(grassGeo, grassMat, Math.max(1, gCount));
    const phase = new Float32Array(Math.max(1, gCount));
    const dummy = new THREE.Object3D();
    for (let i = 0; i < gCount; i++) {
      dummy.position.set((Math.random() - 0.5) * 200, -30, -Math.random() * 200 + 20);
      dummy.rotation.y = Math.random() * Math.PI; const s = 0.6 + Math.random() * 1.2; dummy.scale.set(s, s, s);
      dummy.updateMatrix(); grassMesh.setMatrixAt(i, dummy.matrix); phase[i] = Math.random() * 6.28;
    }
    grassGeo.setAttribute("aPhase", new THREE.InstancedBufferAttribute(phase, 1));
    grassMesh.count = gCount; scene.add(grassMesh);

    const bc = document.createElement("canvas"); bc.width = 64; bc.height = 256;
    const bg2 = bc.getContext("2d")!; const bgr = bg2.createLinearGradient(0, 0, 0, 256);
    bgr.addColorStop(0, "rgba(255,255,255,0.5)"); bgr.addColorStop(1, "rgba(255,255,255,0)");
    bg2.fillStyle = bgr; bg2.fillRect(0, 0, 64, 256);
    const beamTex = new THREE.CanvasTexture(bc);
    const beamMeshes: THREE.Mesh[] = [];
    for (let i = 0; i < 6; i++) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(24, 180), new THREE.MeshBasicMaterial({ map: beamTex, color: col(waterTop), transparent: true, opacity: 0.12, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
      m.position.set((Math.random() - 0.5) * 200, 40, -40 - Math.random() * 160);
      m.rotation.z = (Math.random() - 0.5) * 0.5; m.rotation.y = (Math.random() - 0.5) * 0.6;
      (m as any).ph = Math.random() * 6.28; beamMeshes.push(m); scene.add(m);
    }

    const pCount = Math.max(0, Math.round(params.current.particles));
    const pGeo = new THREE.BufferGeometry(); const pPos = new Float32Array(Math.max(1, pCount) * 3);
    for (let i = 0; i < pCount; i++) { pPos[i * 3] = (Math.random() - 0.5) * 260; pPos[i * 3 + 1] = -30 + Math.random() * 90; pPos[i * 3 + 2] = (Math.random() - 0.5) * 260; }
    pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
    const particlesObj = new THREE.Points(pGeo, new THREE.PointsMaterial({ color: 0xcfe8f5, size: 0.5, transparent: true, opacity: 0.5, depthWrite: false }));
    scene.add(particlesObj);

    type Fish = { mesh: THREE.Mesh; vel: THREE.Vector3; ph: number; scare: number };
    const fishFwd = new THREE.Vector3(0, 0, 1);
    const fish: Fish[] = [];
    const fishGeoBase = new THREE.ConeGeometry(1.1, 4, 10); fishGeoBase.rotateX(Math.PI / 2); fishGeoBase.scale(1, 0.5, 1);
    const buildFish = (n: number) => {
      while (fish.length > n) { const f = fish.pop()!; scene.remove(f.mesh); (f.mesh.geometry as THREE.BufferGeometry).dispose(); }
      while (fish.length < n) {
        const m = new THREE.Mesh(fishGeoBase, new THREE.MeshStandardMaterial({ color: col(params.current.fishColor).offsetHSL(0, 0, (Math.random() - 0.5) * 0.2), roughness: 0.6, metalness: 0.1, emissive: col(params.current.fishColor).multiplyScalar(0.05) }));
        m.position.set((Math.random() - 0.5) * 90, -22 + Math.random() * 22, -Math.random() * 120 + 20);
        m.scale.setScalar(0.6 + Math.random() * 0.9);
        const v = new THREE.Vector3(Math.random() - 0.5, (Math.random() - 0.5) * 0.3, Math.random() - 0.5).normalize().multiplyScalar(8);
        fish.push({ mesh: m, vel: v, ph: Math.random() * 6.28, scare: 0 }); scene.add(m);
      }
    };
    buildFish(Math.max(0, Math.round(fishCount)));

    const scarePoint = new THREE.Vector3();
    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    const onClick = (e: MouseEvent | Touch) => {
      const r = canvas.getBoundingClientRect();
      ndc.x = (((e as any).clientX - r.left) / r.width) * 2 - 1;
      ndc.y = -(((e as any).clientY - r.top) / r.height) * 2 + 1;
      raycaster.setFromCamera(ndc, camera);
      scarePoint.copy(raycaster.ray.origin).add(raycaster.ray.direction.clone().multiplyScalar(70));
      for (const f of fish) f.scare = 1.6;
    };
    const clickHandler = (e: MouseEvent) => onClick(e);
    const touchHandler = (e: TouchEvent) => { if (e.touches[0]) onClick(e.touches[0]); };
    window.addEventListener("click", clickHandler);
    window.addEventListener("touchstart", touchHandler, { passive: true });

    const resize = () => { const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const clock = new THREE.Clock();
    const tmp = new THREE.Vector3();
    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, clock.getDelta());
      const t = clock.elapsedTime;
      const P = params.current;
      renderer.toneMappingExposure = P.exposure;

      const wantFish = Math.max(0, Math.round(P.fishCount));
      if (wantFish !== fish.length) buildFish(wantFish);

      grassMat.uniforms.uTime.value = t; grassMat.uniforms.uFlow.value = P.flow;
      grassMat.uniforms.uTop.value.set(P.plantColor); grassMat.uniforms.uBottom.value.copy(col(P.plantColor).multiplyScalar(0.4));
      bedMat.uniforms.uSand.value.set(P.sandColor); bedMat.uniforms.uDeep.value.set(P.waterDeep); bedMat.uniforms.uFog.value.set(P.waterDeep); bedMat.uniforms.uFogDensity.value = P.fogDensity;
      (scene.fog as THREE.FogExp2).color.set(P.waterDeep); (scene.fog as THREE.FogExp2).density = P.fogDensity;
      (scene.background as THREE.Color).set(P.waterDeep);

      for (const m of beamMeshes) { const bm = m.material as THREE.MeshBasicMaterial; bm.opacity = P.beams * (0.14 + Math.sin(t * 0.6 + (m as any).ph) * 0.06); bm.color.set(P.waterTop); m.position.x += Math.sin(t * 0.1 + (m as any).ph) * dt * 2; }

      const pa = particlesObj.geometry.attributes.position.array as Float32Array;
      for (let i = 0; i < pa.length; i += 3) { pa[i + 1] -= dt * 1.5; pa[i] += Math.sin(t * 0.3 + i) * dt * 0.4; if (pa[i + 1] < -30) pa[i + 1] = 60; }
      particlesObj.geometry.attributes.position.needsUpdate = true;
      (particlesObj.material as THREE.PointsMaterial).opacity = Math.min(0.6, P.particles > 0 ? 0.5 : 0);

      for (const f of fish) {
        const p = f.mesh.position;
        f.vel.x += Math.sin(t * 0.7 + f.ph) * dt * 3;
        f.vel.y += Math.sin(t * 0.5 + f.ph * 2.0) * dt * 1.2;
        f.vel.z += Math.cos(t * 0.6 + f.ph) * dt * 3;
        if (p.x > 80) f.vel.x -= dt * 20; else if (p.x < -80) f.vel.x += dt * 20;
        if (p.z > 80) f.vel.z -= dt * 20; else if (p.z < -160) f.vel.z += dt * 20;
        if (p.y > 0) f.vel.y -= dt * 14; else if (p.y < -26) f.vel.y += dt * 14;
        if (f.scare > 0) {
          f.scare = Math.max(0, f.scare - dt);
          tmp.copy(p).sub(scarePoint); const d = tmp.length();
          if (d < 90) f.vel.add(tmp.normalize().multiplyScalar(dt * 260 * (1 - d / 90)));
        }
        const speed = f.scare > 0 ? 34 : 12;
        f.vel.clampLength(3, speed);
        p.addScaledVector(f.vel, dt);
        f.mesh.quaternion.setFromUnitVectors(fishFwd, tmp.copy(f.vel).normalize());
        f.mesh.rotateY(Math.sin(t * 9 + f.ph) * 0.22);
      }

      camera.position.y = -6 + Math.sin(t * 0.3) * 1.4;
      camera.position.x = Math.sin(t * 0.14) * 5;
      camera.lookAt(0, -12, -240);

      renderer.render(scene, camera);
    };
    tick();

    return () => {
      cancelAnimationFrame(raf); ro.disconnect();
      window.removeEventListener("click", clickHandler); window.removeEventListener("touchstart", touchHandler);
      bedGeo.dispose(); bedMat.dispose(); grassGeo.dispose(); grassMat.dispose(); fishGeoBase.dispose(); renderer.dispose();
    };
  }, []);

  return (
    <section className="relative flex min-h-screen w-full items-center justify-center overflow-hidden" style={{ background: bg, color: fg }}>
      <canvas ref={ref} className="pointer-events-none absolute inset-0 z-0 h-full w-full" />
      <div className="relative z-10 mx-auto max-w-3xl px-6 text-center" style={{ marginBottom: "26vh" }}>
        <div className="mb-4 text-xs font-medium uppercase tracking-[0.3em]" style={{ color: accent }}>{eyebrow}</div>
        <h1 className="font-semibold leading-[1.05] tracking-tight" style={{ fontSize: "clamp(2.5rem, 7vw, 5rem)", textShadow: \`0 0 40px \${accent}55\` }}>{title}</h1>
        <p className="mx-auto mt-5 max-w-xl leading-relaxed" style={{ color: \`\${fg}b3\` }}>{subtitle}</p>
      </div>
    </section>
  );
}
`;

const snowSceneComponent = `"use client";
import { useEffect, useRef } from "react";
import * as THREE from "three";

const SNOW_VERT = \`
uniform float uTime; uniform float uFall; uniform float uTop; uniform float uSize; uniform float uTurb;
uniform vec2 uWind;
attribute float aSeed; attribute float aSize; attribute float aSpeed;
varying float vA;
void main(){
  vec3 p = position;
  float span = uTop * 2.0;
  float fall = mod(uTime * uFall * aSpeed + aSeed * span, span);
  p.y = uTop - fall;
  float t = uTop - p.y;
  p.x += uWind.x * t * 0.01 + sin(uTime * 0.6 + aSeed * 30.0) * uTurb * (0.5 + aSize);
  p.z += uWind.y * t * 0.01 + cos(uTime * 0.5 + aSeed * 20.0) * uTurb * (0.5 + aSize);
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = uSize * aSize * (320.0 / max(-mv.z, 1.0));
  vA = clamp(1.0 - (-mv.z) / 1000.0, 0.12, 1.0);
}\`;

const SNOW_FRAG = \`
precision highp float;
uniform vec3 uSnowColor; varying float vA;
void main(){
  vec2 c = gl_PointCoord - 0.5;
  float d = length(c);
  if (d > 0.5) discard;
  float a = smoothstep(0.5, 0.12, d) * vA;
  gl_FragColor = vec4(uSnowColor, a);
}\`;

const SKY_VERT = \`varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }\`;
const SKY_FRAG = \`precision highp float; uniform vec3 uTop; uniform vec3 uBottom; varying vec3 vP;
void main(){ float h = clamp(vP.y / 2000.0 * 0.5 + 0.5, 0.0, 1.0); gl_FragColor = vec4(mix(uBottom, uTop, pow(h, 0.8)), 1.0); }\`;

const TERRAIN_VERT = \`
uniform float uRelief;
varying vec3 vN; varying vec3 vW; varying float vH;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  float a = hash(i), b = hash(i + vec2(1.0, 0.0)), c = hash(i + vec2(0.0, 1.0)), d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y); }
float fbm(vec2 p){ float v = 0.0, a = 0.5; for (int i = 0; i < 5; i++){ v += a * noise(p); p *= 2.02; a *= 0.5; } return v; }
float terrainH(vec2 xz){ return fbm(xz * 0.004) * uRelief + fbm(xz * 0.02) * uRelief * 0.18; }
void main(){
  vec3 pos = position;
  pos.y = terrainH(position.xz);
  float d = 3.0;
  float hL = terrainH(position.xz + vec2(-d, 0.0)), hR = terrainH(position.xz + vec2(d, 0.0));
  float hD = terrainH(position.xz + vec2(0.0, -d)), hU = terrainH(position.xz + vec2(0.0, d));
  vN = normalize(vec3(hL - hR, 2.0 * d, hD - hU));
  vH = pos.y;
  vec4 wp = modelMatrix * vec4(pos, 1.0);
  vW = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}\`;

const TERRAIN_FRAG = \`
precision highp float;
uniform vec3 uSnow; uniform vec3 uShadow; uniform vec3 uSky; uniform vec3 uFogColor; uniform float uFogDensity;
varying vec3 vN; varying vec3 vW; varying float vH;
float h2(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main(){
  vec3 N = normalize(vN);
  vec3 L = normalize(vec3(-0.35, 0.85, 0.3));
  float ndl = clamp(dot(N, L), 0.0, 1.0);
  float slope = 1.0 - clamp(N.y, 0.0, 1.0);
  vec3 base = mix(uSnow, uShadow, slope * 0.6 + (1.0 - ndl) * 0.3);
  base += uSky * clamp(N.y, 0.0, 1.0) * 0.12;
  base += step(0.9992, h2(floor(vW.xz * 2.0))) * 0.7;
  float dist = length(cameraPosition - vW);
  float fog = 1.0 - exp(-dist * uFogDensity);
  base = mix(base, uFogColor, clamp(fog, 0.0, 1.0));
  gl_FragColor = vec4(base, 1.0);
}\`;

interface SnowSceneProps {
  eyebrow?: string; title?: string; subtitle?: string;
  snowCount?: number; snowSize?: number; snowSpeed?: number;
  wind?: number; windDir?: number; turbulence?: number;
  fogDensity?: number; skyTop?: string; skyBottom?: string; groundColor?: string; shadowColor?: string; relief?: number; snowColor?: string; exposure?: number;
  accent?: string; bg?: string; fg?: string;
}

const col = (hex: string) => new THREE.Color(hex);

/** Cinematic winter scene: GPU GLSL snowfall + a procedurally displaced,
 *  uneven snow terrain (FBM dunes, blue crease shadows, sparkle), cold sky,
 *  drifting clouds and atmospheric fog. */
export default function SnowScene({
  eyebrow = "Deep Winter",
  title = "Where the Snow Never Sleeps",
  subtitle = "A hush of falling white drifts over frozen dunes, carried sideways on a cold and patient wind.",
  snowCount = 12000, snowSize = 2.2, snowSpeed = 60,
  wind = 6, windDir = 30, turbulence = 3,
  fogDensity = 0.0022, skyTop = "#5b7aa8", skyBottom = "#c9d8ea", groundColor = "#eef4fb", shadowColor = "#8fa9c9", relief = 26, snowColor = "#ffffff", exposure = 0.98,
  accent = "#cfe0ff", bg = "#9fb4cf", fg = "#0b1420",
}: SnowSceneProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const params = useRef<any>({});
  params.current = { snowCount, snowSize, snowSpeed, wind, windDir, turbulence, fogDensity, skyTop, skyBottom, groundColor, shadowColor, relief, snowColor, exposure };

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = exposure;
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(col(skyBottom), fogDensity);
    const camera = new THREE.PerspectiveCamera(58, 1, 0.5, 6000);
    camera.position.set(0, 14, 60);

    const sky = new THREE.Mesh(
      new THREE.SphereGeometry(3000, 32, 16),
      new THREE.ShaderMaterial({ vertexShader: SKY_VERT, fragmentShader: SKY_FRAG, side: THREE.BackSide, uniforms: { uTop: { value: col(skyTop) }, uBottom: { value: col(skyBottom) } }, depthWrite: false })
    );
    scene.add(sky);

    scene.add(new THREE.HemisphereLight(col(skyTop), col(groundColor), 1.1));
    const sun = new THREE.DirectionalLight(0xf2f6ff, 1.0);
    sun.position.set(-200, 300, 120);
    scene.add(sun);

    const terrainGeo = new THREE.PlaneGeometry(6000, 6000, 256, 256);
    terrainGeo.rotateX(-Math.PI / 2);
    const terrainMat = new THREE.ShaderMaterial({
      vertexShader: TERRAIN_VERT, fragmentShader: TERRAIN_FRAG,
      uniforms: {
        uRelief: { value: relief },
        uSnow: { value: col(groundColor) }, uShadow: { value: col(shadowColor) }, uSky: { value: col(skyTop) },
        uFogColor: { value: col(skyBottom) }, uFogDensity: { value: fogDensity },
      },
    });
    const terrain = new THREE.Mesh(terrainGeo, terrainMat);
    terrain.position.y = -18;
    scene.add(terrain);

    const cc = document.createElement("canvas"); cc.width = cc.height = 256;
    const cg = cc.getContext("2d")!;
    for (let i = 0; i < 7; i++) { const x = 60 + Math.random() * 136, y = 90 + Math.random() * 76, r = 40 + Math.random() * 60; const gr = cg.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, "rgba(255,255,255,0.55)"); gr.addColorStop(1, "rgba(255,255,255,0)"); cg.fillStyle = gr; cg.beginPath(); cg.arc(x, y, r, 0, Math.PI * 2); cg.fill(); }
    const cloudTex = new THREE.CanvasTexture(cc);
    const cloudSprites: THREE.Sprite[] = [];
    for (let i = 0; i < 12; i++) {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: cloudTex, color: col(skyBottom), transparent: true, depthWrite: false, opacity: 0.3 + Math.random() * 0.3 }));
      sp.position.set((Math.random() - 0.5) * 3400, 320 + Math.random() * 320, -600 - Math.random() * 1800);
      const s = 500 + Math.random() * 700; sp.scale.set(s * 1.7, s, 1);
      (sp as any).drift = (Math.random() - 0.5) * 8;
      cloudSprites.push(sp); scene.add(sp);
    }

    let snow: THREE.Points | undefined;
    const snowMat = new THREE.ShaderMaterial({
      vertexShader: SNOW_VERT, fragmentShader: SNOW_FRAG, transparent: true, depthWrite: false,
      uniforms: { uTime: { value: 0 }, uFall: { value: snowSpeed }, uTop: { value: 320 }, uSize: { value: snowSize }, uTurb: { value: turbulence }, uWind: { value: new THREE.Vector2() }, uSnowColor: { value: col(snowColor) } },
    });
    const buildSnow = (count: number) => {
      if (snow) { scene.remove(snow); (snow.geometry as THREE.BufferGeometry).dispose(); }
      const g = new THREE.BufferGeometry();
      const pos = new Float32Array(count * 3), seed = new Float32Array(count), size = new Float32Array(count), speed = new Float32Array(count);
      for (let i = 0; i < count; i++) {
        pos[i * 3] = (Math.random() - 0.5) * 900; pos[i * 3 + 1] = Math.random() * 320; pos[i * 3 + 2] = (Math.random() - 0.5) * 900 + 40;
        seed[i] = Math.random();
        const big = Math.random() < 0.12;
        size[i] = big ? 1.4 + Math.random() * 1.6 : 0.4 + Math.random() * 0.7;
        speed[i] = big ? 0.5 + Math.random() * 0.4 : 0.9 + Math.random() * 0.7;
      }
      g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      g.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
      g.setAttribute("aSize", new THREE.BufferAttribute(size, 1));
      g.setAttribute("aSpeed", new THREE.BufferAttribute(speed, 1));
      snow = new THREE.Points(g, snowMat); snow.frustumCulled = false; scene.add(snow);
    };
    let curCount = Math.min(40000, Math.max(0, Math.round(snowCount)));
    buildSnow(curCount);

    const resize = () => { const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const clock = new THREE.Clock();
    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, clock.getDelta());
      const t = clock.elapsedTime;
      const P = params.current;
      renderer.toneMappingExposure = P.exposure;

      const want = Math.min(40000, Math.max(0, Math.round(P.snowCount)));
      if (want !== curCount) { curCount = want; buildSnow(curCount); }

      const wr = THREE.MathUtils.degToRad(P.windDir);
      const wind2 = new THREE.Vector2(Math.cos(wr), Math.sin(wr)).multiplyScalar(P.wind + Math.sin(t * 0.3) * P.wind * 0.4);

      const sm = sky.material as THREE.ShaderMaterial;
      sm.uniforms.uTop.value.set(P.skyTop); sm.uniforms.uBottom.value.set(P.skyBottom);
      (scene.fog as THREE.FogExp2).color.set(P.skyBottom); (scene.fog as THREE.FogExp2).density = P.fogDensity;
      terrainMat.uniforms.uRelief.value = P.relief;
      terrainMat.uniforms.uSnow.value.set(P.groundColor);
      terrainMat.uniforms.uShadow.value.set(P.shadowColor);
      terrainMat.uniforms.uSky.value.set(P.skyTop);
      terrainMat.uniforms.uFogColor.value.set(P.skyBottom);
      terrainMat.uniforms.uFogDensity.value = P.fogDensity;

      snowMat.uniforms.uTime.value = t;
      snowMat.uniforms.uFall.value = P.snowSpeed;
      snowMat.uniforms.uSize.value = P.snowSize;
      snowMat.uniforms.uTurb.value = P.turbulence;
      snowMat.uniforms.uWind.value.copy(wind2);
      snowMat.uniforms.uSnowColor.value.set(P.snowColor);

      for (const sp of cloudSprites) { sp.position.x += (sp as any).drift * dt * (0.3 + P.wind * 0.1); if (sp.position.x > 1800) sp.position.x = -1800; else if (sp.position.x < -1800) sp.position.x = 1800; (sp.material as THREE.SpriteMaterial).color.set(P.skyBottom); }

      camera.position.y = 14 + Math.sin(t * 0.4) * 1.6;
      camera.position.x = Math.sin(t * 0.16) * 4;
      camera.rotation.z = Math.sin(t * 0.23) * 0.008;
      camera.lookAt(0, 8, -520);

      renderer.render(scene, camera);
    };
    tick();

    return () => { cancelAnimationFrame(raf); ro.disconnect(); snowMat.dispose(); terrainMat.dispose(); terrainGeo.dispose(); renderer.dispose(); };
  }, []);

  return (
    <section className="relative flex min-h-screen w-full items-center justify-center overflow-hidden" style={{ background: bg, color: fg }}>
      <canvas ref={ref} className="pointer-events-none absolute inset-0 z-0 h-full w-full" />
      <div className="relative z-10 mx-auto max-w-3xl px-6 text-center" style={{ marginBottom: "24vh" }}>
        <div className="mb-4 text-xs font-medium uppercase tracking-[0.3em]" style={{ color: accent }}>{eyebrow}</div>
        <h1 className="font-semibold leading-[1.05] tracking-tight" style={{ fontSize: "clamp(2.5rem, 7vw, 5rem)", textShadow: "0 2px 30px rgba(0,0,0,0.25)" }}>{title}</h1>
        <p className="mx-auto mt-5 max-w-xl leading-relaxed" style={{ color: \`\${fg}cc\` }}>{subtitle}</p>
      </div>
    </section>
  );
}
`;

const stormSceneComponent = `"use client";
import { useEffect, useRef } from "react";

interface StormSceneProps {
  title?: string; subtitle?: string; eyebrow?: string;
  rainCount?: number; wind?: number; fallSpeed?: number; dropLength?: number;
  interval?: number; flashColor?: string; rainColor?: string; clouds?: number;
  accent?: string; bg?: string; fg?: string;
}

function hexToRgb(hex: string) {
  const h = hex.replace("#", "");
  return [parseInt(h.slice(0, 2) || "9d", 16), parseInt(h.slice(2, 4) || "b4", 16), parseInt(h.slice(4, 6) || "d0", 16)];
}

/** Dark rain + thunderstorm scene: wind-tilted rain, ground splash shatter,
 *  varying lightning that the raindrops reflect. Everything is prop-driven. */
export default function StormScene({
  title = "The Storm Breaks",
  subtitle = "Rain falls sideways in the wind while lightning splits the dark.",
  eyebrow = "Nocturne", rainCount = 600, wind = 120, fallSpeed = 900, dropLength = 70,
  interval = 2, flashColor = "#dbe8ff", rainColor = "#9db4d0", clouds = 0.6,
  accent = "#8fb3ff", bg = "#05070d", fg = "#ffffff",
}: StormSceneProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const params = useRef({ rainCount, wind, fallSpeed, dropLength, interval, flashColor, rainColor, clouds, bg });
  params.current = { rainCount, wind, fallSpeed, dropLength, interval, flashColor, rainColor, clouds, bg };

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let W = 1, H = 1, ground = 1;
    type Drop = { x: number; y: number; z: number };
    type Shard = { x: number; y: number; vx: number; vy: number; life: number };
    type Bolt = { pts: [number, number][]; branches: [number, number][][]; life: number; intensity: number };
    let drops: Drop[] = [];
    const shards: Shard[] = [];
    let bolts: Bolt[] = [];
    let flash = 0;
    let sinceStrike = 0;
    let nextStrike = params.current.interval;

    const rnd = (a: number, b: number) => a + Math.random() * (b - a);
    const newDrop = (top = false): Drop => ({ x: rnd(-0.2 * W, 1.2 * W), y: top ? rnd(-H, 0) : rnd(-H, ground), z: Math.random() });
    type Cloud = { nx: number; ny: number; r: number; spd: number; o: number };
    const clouds: Cloud[] = Array.from({ length: 20 }, () => ({ nx: Math.random() * 1.3 - 0.15, ny: rnd(0.03, 0.36), r: rnd(0.14, 0.34), spd: rnd(0.003, 0.02) * (Math.random() < 0.5 ? -1 : 1), o: rnd(0.5, 1) }));
    const resize = () => {
      W = canvas.clientWidth || 1; H = canvas.clientHeight || 1;
      canvas.width = W; canvas.height = H; ground = H * 0.92;
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const buildBolt = (): Bolt => {
      const pts: [number, number][] = [];
      let x = rnd(W * 0.15, W * 0.85), y = 0;
      const targetX = x + rnd(-W * 0.12, W * 0.12);
      const steps = 18;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const cx = x + (targetX - x) * t + rnd(-1, 1) * W * 0.05 * (1 - t * 0.4);
        pts.push([cx, y]);
        y += ground / steps;
      }
      const branches: [number, number][][] = [];
      for (let b = 0; b < 3; b++) {
        const start = Math.floor(rnd(3, steps - 3));
        const br: [number, number][] = [pts[start]];
        let bx = pts[start][0], by = pts[start][1];
        const dir = Math.random() < 0.5 ? -1 : 1;
        for (let i = 0; i < 5; i++) { bx += dir * rnd(10, 40); by += rnd(20, 50); br.push([bx, by]); }
        branches.push(br);
      }
      return { pts, branches, life: 1, intensity: rnd(0.45, 1) };
    };
    const strike = () => { const bolt = buildBolt(); bolts.push(bolt); flash = Math.max(flash, bolt.intensity); };

    let raf = 0, last = performance.now();
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      const P = params.current;
      const [fr, fg2, fb] = hexToRgb(P.flashColor);
      const [rr, rg, rb] = hexToRgb(P.rainColor);

      if (drops.length < P.rainCount) for (let i = drops.length; i < P.rainCount; i++) drops.push(newDrop());
      else if (drops.length > P.rainCount) drops.length = P.rainCount;

      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, P.bg); g.addColorStop(1, "#020306");
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

      sinceStrike += dt;
      if (sinceStrike >= nextStrike) { strike(); sinceStrike = 0; nextStrike = P.interval * rnd(0.7, 1.3); }
      flash = Math.max(0, flash - dt * 2.8);

      if (flash > 0.002) {
        ctx.fillStyle = \`rgba(\${fr},\${fg2},\${fb},\${flash * 0.28})\`;
        ctx.fillRect(0, 0, W, H);
        const bloom = ctx.createLinearGradient(0, ground - H * 0.4, 0, ground);
        bloom.addColorStop(0, "rgba(0,0,0,0)");
        bloom.addColorStop(1, \`rgba(\${fr},\${fg2},\${fb},\${flash * 0.18})\`);
        ctx.fillStyle = bloom; ctx.fillRect(0, ground - H * 0.4, W, H * 0.4);
      }

      const cN = Math.round((P.clouds || 0) * clouds.length);
      for (let i = 0; i < cN; i++) {
        const c = clouds[i];
        const span = W * 1.3;
        const cx = (((c.nx * W + now * 0.001 * c.spd * W) % span) + span) % span - W * 0.15;
        const cy = c.ny * H;
        const rad = c.r * W * 0.5;
        const glow = flash * 0.9;
        const cr = Math.min(255, Math.round(26 + fr * glow)), cg = Math.min(255, Math.round(30 + fg2 * glow)), cb = Math.min(255, Math.round(42 + fb * glow));
        const cg2 = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad);
        cg2.addColorStop(0, \`rgba(\${cr},\${cg},\${cb},\${(0.4 + glow * 0.6) * c.o})\`);
        cg2.addColorStop(1, \`rgba(\${cr},\${cg},\${cb},0)\`);
        ctx.fillStyle = cg2; ctx.beginPath(); ctx.ellipse(cx, cy, rad, rad * 0.55, 0, 0, Math.PI * 2); ctx.fill();
      }

      ctx.save();
      ctx.lineCap = "round"; ctx.lineJoin = "round";
      bolts = bolts.filter((b) => (b.life -= dt * 5) > 0);
      for (const b of bolts) {
        const a = Math.min(1, b.life) * b.intensity;
        ctx.shadowBlur = 24; ctx.shadowColor = \`rgba(\${fr},\${fg2},\${fb},\${a})\`;
        ctx.strokeStyle = \`rgba(255,255,255,\${a})\`;
        ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.moveTo(b.pts[0][0], b.pts[0][1]);
        for (const [px, py] of b.pts) ctx.lineTo(px, py);
        ctx.stroke();
        ctx.lineWidth = 1; ctx.strokeStyle = \`rgba(\${fr},\${fg2},\${fb},\${a * 0.7})\`;
        for (const br of b.branches) { ctx.beginPath(); ctx.moveTo(br[0][0], br[0][1]); for (const [px, py] of br) ctx.lineTo(px, py); ctx.stroke(); }
      }
      ctx.restore();

      const lit = Math.min(1, flash * 1.6);
      for (const d of drops) {
        const zf = 0.45 + d.z * 0.9;
        const vx = P.wind * zf, vy = P.fallSpeed * zf;
        d.x += vx * dt; d.y += vy * dt;
        if (d.y >= ground) {
          if (shards.length < 700) for (let s = 0; s < 4; s++) shards.push({ x: d.x, y: ground, vx: rnd(-160, 160) + P.wind * 0.15, vy: -rnd(60, 220), life: 1 });
          d.y = rnd(-40, -4); d.x = rnd(-0.2 * W, 1.2 * W); d.z = Math.random();
          continue;
        }
        if (d.x < -0.25 * W) d.x += 1.4 * W; else if (d.x > 1.25 * W) d.x -= 1.4 * W;
        const len = P.dropLength * zf * 0.5;
        const inv = 1 / Math.hypot(vx, vy);
        const ex = d.x - vx * inv * len, ey = d.y - vy * inv * len;
        const baseA = 0.12 + d.z * 0.4;
        const cr = Math.round(rr + (fr - rr) * lit), cg = Math.round(rg + (fg2 - rg) * lit), cb = Math.round(rb + (fb - rb) * lit);
        ctx.strokeStyle = \`rgba(\${cr},\${cg},\${cb},\${Math.min(0.9, baseA + lit * 0.5)})\`;
        ctx.lineWidth = 0.6 + d.z * 1.3;
        ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(ex, ey); ctx.stroke();
      }

      for (let i = shards.length - 1; i >= 0; i--) {
        const s = shards[i];
        s.vy += 900 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt * 2.2;
        if (s.life <= 0) { shards.splice(i, 1); continue; }
        const a = s.life * (0.4 + lit * 0.5);
        ctx.fillStyle = \`rgba(\${Math.round(rr + (fr - rr) * lit)},\${Math.round(rg + (fg2 - rg) * lit)},\${Math.round(rb + (fb - rb) * lit)},\${a})\`;
        ctx.fillRect(s.x, s.y, 1.6, 1.6);
      }
    };
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); };
  }, []);

  return (
    <section className="relative flex min-h-screen w-full items-center justify-center overflow-hidden" style={{ background: bg, color: fg }}>
      <canvas ref={ref} className="pointer-events-none absolute inset-0 z-0 h-full w-full" />
      <div className="relative z-10 mx-auto max-w-3xl px-6 text-center">
        <div className="mb-5 text-xs font-medium uppercase tracking-[0.3em]" style={{ color: accent }}>{eyebrow}</div>
        <h1 className="font-semibold leading-[1.05] tracking-tight" style={{ fontSize: "clamp(2.75rem, 8vw, 6rem)", textShadow: \`0 0 40px \${accent}55\` }}>{title}</h1>
        <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed md:text-lg" style={{ color: \`\${fg}b3\` }}>{subtitle}</p>
      </div>
    </section>
  );
}
`;

const waterfallSplitComponent = `"use client";
import { useEffect, useRef } from "react";

interface WaterfallSplitProps {
  side?: "left" | "right";
  eyebrow?: string; title?: string; subtitle?: string; cta?: string; stat?: string;
  waterColor?: string; speed?: number; density?: number;
  accent?: string; bg?: string; fg?: string;
}

function hexToRgb(hex: string) {
  const h = hex.replace("#", "");
  return [parseInt(h.slice(0, 2) || "7f", 16), parseInt(h.slice(2, 4) || "b2", 16), parseInt(h.slice(4, 6) || "d9", 16)];
}

/** Section-height waterfall (streaks + droplets + splash pool) on one side, copy on the other. */
export default function WaterfallSplit({
  side = "right", eyebrow = "The descent", title = "The water gathers and falls.",
  subtitle = "Fed by the storm above, the current carves its way downward — patient, relentless, alive.",
  cta = "Follow the flow", stat = "1,200 L/min · fed by rainfall",
  waterColor = "#8ec5e8", speed = 1, density = 220, accent = "#8fb3ff", bg = "#070d14", fg = "#ffffff",
}: WaterfallSplitProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const params = useRef({ waterColor, speed, density, bg });
  params.current = { waterColor, speed, density, bg };

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let W = 1, H = 1, pool = 1;
    type Streak = { x: number; y: number; len: number; v: number; a: number };
    type Spray = { x: number; y: number; vx: number; vy: number; life: number };
    let streaks: Streak[] = [];
    const spray: Spray[] = [];
    const rnd = (a: number, b: number) => a + Math.random() * (b - a);
    const seed = (): Streak => ({ x: rnd(0, W), y: rnd(-H, H), len: rnd(30, 120), v: rnd(600, 1400), a: rnd(0.05, 0.35) });
    const resize = () => { W = canvas.clientWidth || 1; H = canvas.clientHeight || 1; canvas.width = W; canvas.height = H; pool = H * 0.86; };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    let raf = 0, last = performance.now();
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      const P = params.current;
      const [r, gg, b] = hexToRgb(P.waterColor);

      if (streaks.length < P.density) for (let i = streaks.length; i < P.density; i++) streaks.push(seed());
      else if (streaks.length > P.density) streaks.length = P.density;

      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, P.bg);
      g.addColorStop(0.85, \`rgba(\${r},\${gg},\${b},0.10)\`);
      g.addColorStop(1, \`rgba(\${r},\${gg},\${b},0.22)\`);
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

      ctx.lineCap = "round";
      for (const s of streaks) {
        s.y += s.v * P.speed * dt;
        if (s.y - s.len > pool) {
          if (spray.length < 500) for (let k = 0; k < 3; k++) spray.push({ x: s.x, y: pool, vx: rnd(-90, 90), vy: -rnd(40, 160), life: 1 });
          s.x = rnd(0, W); s.y = rnd(-H * 0.4, 0); s.len = rnd(30, 120); s.v = rnd(600, 1400); s.a = rnd(0.05, 0.35);
        }
        const yy = Math.min(s.y, pool);
        ctx.strokeStyle = \`rgba(\${r + 40},\${gg + 30},\${b + 20},\${s.a})\`;
        ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(s.x, yy - s.len); ctx.lineTo(s.x, yy); ctx.stroke();
      }

      const pg = ctx.createLinearGradient(0, pool - 30, 0, H);
      pg.addColorStop(0, "rgba(0,0,0,0)");
      pg.addColorStop(0.4, \`rgba(\${r + 50},\${gg + 45},\${b + 40},0.28)\`);
      pg.addColorStop(1, \`rgba(\${r},\${gg},\${b},0.10)\`);
      ctx.fillStyle = pg; ctx.fillRect(0, pool - 30, W, H - pool + 30);
      ctx.save();
      ctx.shadowBlur = 18; ctx.shadowColor = \`rgba(\${r + 60},\${gg + 55},\${b + 50},0.5)\`;
      for (let i = spray.length - 1; i >= 0; i--) {
        const p = spray[i];
        p.vy += 520 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt * 1.9;
        if (p.life <= 0) { spray.splice(i, 1); continue; }
        ctx.fillStyle = \`rgba(\${r + 60},\${gg + 55},\${b + 50},\${p.life * 0.7})\`;
        ctx.fillRect(p.x, p.y, 1.8, 1.8);
      }
      ctx.restore();
    };
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); };
  }, []);

  const Canvas = (
    <div className="relative h-[380px] overflow-hidden rounded-3xl lg:h-[620px]" style={{ background: bg }}>
      <canvas ref={ref} className="absolute inset-0 h-full w-full" />
      <div className="pointer-events-none absolute inset-0" style={{ boxShadow: \`inset 0 0 120px \${bg}\` }} />
    </div>
  );
  const Copy = (
    <div>
      <div className="mb-5 text-xs font-medium uppercase tracking-[0.28em]" style={{ color: accent }}>{eyebrow}</div>
      <h2 className="font-semibold leading-[1.08] tracking-tight" style={{ fontSize: "clamp(2rem, 4.5vw, 3.5rem)" }}>{title}</h2>
      <p className="mt-6 max-w-md leading-relaxed" style={{ color: \`\${fg}b3\` }}>{subtitle}</p>
      {stat && <div className="mt-6 text-sm font-medium" style={{ color: accent }}>{stat}</div>}
      {cta && <button onClick={() => console.log("Button Clicked")} className="mt-8 rounded-full px-7 py-3.5 text-sm font-medium transition-transform hover:scale-105" style={{ background: accent, color: bg }}>{cta}</button>}
    </div>
  );

  return (
    <section className="w-full px-6 py-24 md:px-12" style={{ background: bg, color: fg }}>
      <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-2">
        {side === "left" ? <>{Canvas}{Copy}</> : <>{Copy}{Canvas}</>}
      </div>
    </section>
  );
}
`;

const pondReflectComponent = `"use client";
import { useEffect, useRef } from "react";
import * as THREE from "three";

const WATER_VERT = \`
uniform float uTime; uniform float uWaves; uniform vec2 uWind;
varying vec3 vW; varying vec3 vN;
vec3 gerstner(vec4 w, vec3 p, inout vec3 tang, inout vec3 binorm){
  float k = 6.28318530718 / w.w; float c = sqrt(9.8 / k); vec2 d = normalize(w.xy);
  float f = k * (dot(d, p.xz) - c * uTime); float a = w.z / k; float s = sin(f), co = cos(f);
  tang += vec3(-d.x*d.x*(w.z*s), d.x*(w.z*co), -d.x*d.y*(w.z*s));
  binorm += vec3(-d.x*d.y*(w.z*s), d.y*(w.z*co), -d.y*d.y*(w.z*s));
  return vec3(d.x*(a*co), a*s, d.y*(a*co));
}
void main(){
  vec3 p = position; vec3 tang = vec3(1.0,0.0,0.0), binorm = vec3(0.0,0.0,1.0); vec3 disp = vec3(0.0);
  vec2 w = normalize(uWind + vec2(0.001));
  float amp = uWaves;
  disp += gerstner(vec4(w,               0.10*amp, 44.0), p, tang, binorm);
  disp += gerstner(vec4(w.yx*vec2(1,-1), 0.08*amp, 22.0), p, tang, binorm);
  disp += gerstner(vec4(vec2(0.7,0.4),   0.05*amp, 10.0), p, tang, binorm);
  vec3 np = p + disp;
  vN = normalize(cross(binorm, tang));
  vec4 wp = modelMatrix * vec4(np, 1.0); vW = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}\`;

const WATER_FRAG = \`
precision highp float;
uniform vec3 uMoonPos; uniform vec3 uMoonColor; uniform vec3 uDeep;
uniform float uFlash; uniform vec3 uFlashColor; uniform float uMoonLight;
uniform vec3 uRip[40]; uniform int uRipCount;
varying vec3 vW; varying vec3 vN;
void main(){
  vec3 N = normalize(vN);
  for(int i=0;i<40;i++){
    if(i>=uRipCount) break;
    vec3 r = uRip[i];
    float d = distance(vW.xz, r.xy);
    float rad = r.z * 34.0;
    float ring = exp(-abs(d-rad)*0.45) * (1.0 - r.z);
    N.xz += normalize(vW.xz - r.xy + 0.0001) * ring * 0.55;
  }
  N = normalize(N);
  vec3 V = normalize(cameraPosition - vW);
  vec3 L = normalize(uMoonPos - vW);
  float fres = pow(1.0 - max(dot(N,V),0.0), 5.0);
  vec3 R = reflect(-V, N);
  float sd = max(dot(R, L), 0.0);
  float glint = pow(sd, 600.0) * 8.0 + pow(sd, 46.0) * 1.1;
  vec3 c = uDeep;
  c += uMoonColor * glint * (0.35 + fres) * (0.4 + uMoonLight);
  c += uMoonColor * fres * 0.16 * (0.4 + uMoonLight);
  c += uFlashColor * uFlash * (0.3 + fres * 0.8);
  gl_FragColor = vec4(c, 1.0);
}\`;

const SKY_VERT = \`varying vec3 vDir; void main(){ vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }\`;
const SKY_FRAG = \`precision highp float; uniform vec3 uTop; uniform vec3 uHor; uniform vec3 uMoonColor; uniform vec3 uMoonDir; uniform float uFlash; uniform vec3 uFlashColor;
varying vec3 vDir;
void main(){ vec3 d = normalize(vDir); float h = clamp(d.y*0.5+0.5, 0.0, 1.0);
  vec3 c = mix(uHor, uTop, pow(h, 0.8));
  float sd = max(dot(d, normalize(uMoonDir)), 0.0);
  c += uMoonColor * pow(sd, 60.0) * 0.25;
  c += uFlashColor * uFlash * 0.35;
  gl_FragColor = vec4(c, 1.0); }\`;

const RAIN_VERT = \`
uniform float uTime; uniform float uFall; uniform float uTop; uniform vec2 uWind;
attribute float aSeed;
void main(){
  vec3 p = position; float span = uTop * 2.0;
  float fall = mod(uTime * uFall + aSeed * span, span);
  p.y = uTop - fall;
  p.x += uWind.x * (uTop - p.y) * 0.02; p.z += uWind.y * (uTop - p.y) * 0.02;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = 2.2 * (300.0 / max(-mv.z, 1.0));
}\`;
const RAIN_FRAG = \`precision highp float; uniform float uFlash; uniform vec3 uColor;
void main(){ vec2 c = gl_PointCoord - 0.5; float d = length(vec2(c.x*3.0, c.y*0.5)); if(d>0.5) discard;
  gl_FragColor = vec4(uColor + uFlash*0.6, (0.05 + uFlash*0.7) * smoothstep(0.5,0.0,d)); }\`;

interface PondReflectProps {
  eyebrow?: string; title?: string; subtitle?: string;
  interval?: number; waterColor?: string; flashColor?: string; drizzle?: number;
  rain?: number; waves?: number; clouds?: number;
  moon?: boolean; moonSize?: number; moonX?: number; moonY?: number; moonColor?: string;
  accent?: string; bg?: string; fg?: string;
}
const col = (hex: string) => new THREE.Color(hex);

/** Moonlit pond (WebGL): shader water with a rippling moon-reflection glint and
 *  GPU rain-droplet ripple rings, under a lightning-lit night sky. */
export default function PondReflect({
  eyebrow = "Stillness",
  title = "And the water rests.",
  subtitle = "A mirror of black glass lit by the moon, dimpled by rain, woken by the storm.",
  interval = 2, waterColor = "#050c14", flashColor = "#cfe0ff", drizzle = 40, rain = 160, waves = 0.6, clouds = 0.6,
  moon = true, moonSize = 90, moonX = 72, moonY = 30, moonColor = "#eef2ff",
  accent = "#8fb3ff", bg = "#04070c", fg = "#ffffff",
}: PondReflectProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const params = useRef<any>({});
  params.current = { interval, waterColor, flashColor, drizzle, rain, waves, clouds, moon, moonSize, moonX, moonY, moonColor, bg };

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const scene = new THREE.Scene();
    const skyBase = col(bg);
    scene.background = skyBase.clone();
    scene.fog = new THREE.FogExp2(skyBase.clone(), 0.0016);
    const camera = new THREE.PerspectiveCamera(58, 1, 0.5, 6000);
    camera.position.set(0, 9, 66);

    const moonDir = new THREE.Vector3(), moonPos = new THREE.Vector3();
    const setMoon = () => {
      const P = params.current;
      const az = THREE.MathUtils.degToRad((P.moonX / 100 - 0.5) * 150);
      const el = THREE.MathUtils.degToRad(THREE.MathUtils.lerp(58, 6, P.moonY / 100));
      moonDir.set(Math.cos(el) * Math.sin(az), Math.sin(el), -Math.cos(el) * Math.cos(az)).normalize();
      moonPos.copy(moonDir).multiplyScalar(1600);
    };
    setMoon();

    const skyMat = new THREE.ShaderMaterial({ vertexShader: SKY_VERT, fragmentShader: SKY_FRAG, side: THREE.BackSide, depthWrite: false, uniforms: { uTop: { value: skyBase.clone() }, uHor: { value: col("#0b1626") }, uMoonColor: { value: col(moonColor) }, uMoonDir: { value: moonDir }, uFlash: { value: 0 }, uFlashColor: { value: col(flashColor) } } });
    scene.add(new THREE.Mesh(new THREE.SphereGeometry(3000, 32, 16), skyMat));

    const moonMesh = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 48), new THREE.MeshBasicMaterial({ color: col(moonColor) }));
    scene.add(moonMesh);
    const hc = document.createElement("canvas"); hc.width = hc.height = 128; const hg = hc.getContext("2d")!;
    const grd = hg.createRadialGradient(64, 64, 0, 64, 64, 64); grd.addColorStop(0, "rgba(255,255,255,0.9)"); grd.addColorStop(0.3, "rgba(210,225,255,0.4)"); grd.addColorStop(1, "rgba(210,225,255,0)");
    hg.fillStyle = grd; hg.fillRect(0, 0, 128, 128);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(hc), color: col(moonColor), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    scene.add(halo);

    const ripArr = Array.from({ length: 40 }, () => new THREE.Vector3());
    const waterGeo = new THREE.PlaneGeometry(1600, 1600, 200, 200); waterGeo.rotateX(-Math.PI / 2);
    const waterMat = new THREE.ShaderMaterial({
      vertexShader: WATER_VERT, fragmentShader: WATER_FRAG,
      uniforms: { uTime: { value: 0 }, uWaves: { value: waves }, uWind: { value: new THREE.Vector2(0.6, 0.2) }, uMoonPos: { value: moonPos }, uMoonColor: { value: col(moonColor) }, uDeep: { value: col(waterColor) }, uFlash: { value: 0 }, uFlashColor: { value: col(flashColor) }, uMoonLight: { value: moon ? 1 : 0 }, uRip: { value: ripArr }, uRipCount: { value: 0 } },
    });
    scene.add(new THREE.Mesh(waterGeo, waterMat));

    let rainPts: THREE.Points | undefined;
    const rainMat = new THREE.ShaderMaterial({ vertexShader: RAIN_VERT, fragmentShader: RAIN_FRAG, transparent: true, depthWrite: false, uniforms: { uTime: { value: 0 }, uFall: { value: 120 }, uTop: { value: 260 }, uWind: { value: new THREE.Vector2(0.6, 0.2) }, uFlash: { value: 0 }, uColor: { value: new THREE.Color(0.55, 0.62, 0.72) } } });
    const buildRain = (n: number) => {
      if (rainPts) { scene.remove(rainPts); (rainPts.geometry as THREE.BufferGeometry).dispose(); }
      const g = new THREE.BufferGeometry(); const pos = new Float32Array(Math.max(1, n) * 3), seed = new Float32Array(Math.max(1, n));
      for (let i = 0; i < n; i++) { pos[i * 3] = (Math.random() - 0.5) * 400; pos[i * 3 + 1] = Math.random() * 260; pos[i * 3 + 2] = (Math.random() - 0.5) * 400 + 20; seed[i] = Math.random(); }
      g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
      rainPts = new THREE.Points(g, rainMat); rainPts.frustumCulled = false; scene.add(rainPts);
    };
    let curRain = Math.max(0, Math.round(rain * 12)); buildRain(curRain);

    const cc = document.createElement("canvas"); cc.width = cc.height = 256; const cg = cc.getContext("2d")!;
    for (let i = 0; i < 7; i++) { const x = 60 + Math.random() * 136, y = 90 + Math.random() * 76, r = 40 + Math.random() * 60; const gr = cg.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, "rgba(255,255,255,0.5)"); gr.addColorStop(1, "rgba(255,255,255,0)"); cg.fillStyle = gr; cg.beginPath(); cg.arc(x, y, r, 0, Math.PI * 2); cg.fill(); }
    const cloudTex = new THREE.CanvasTexture(cc); const cloudDark = new THREE.Color("#0a1220"); const cloudSprites: THREE.Sprite[] = [];
    for (let i = 0; i < 12; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: cloudTex, transparent: true, depthWrite: false, opacity: 0 })); sp.position.set((Math.random() - 0.5) * 2600, 260 + Math.random() * 220, -300 - Math.random() * 1500); const s = 340 + Math.random() * 520; sp.scale.set(s * 1.7, s, 1); (sp as any).o = 0.5 + Math.random() * 0.5; (sp as any).drift = (Math.random() - 0.5) * 5; cloudSprites.push(sp); scene.add(sp); }

    let flash = 0, sinceStrike = 0, nextStrike = interval;
    const ripples: { x: number; z: number; age: number }[] = [];
    let ripAccum = 0;

    const resize = () => { const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const clock = new THREE.Clock();
    const flashCol = new THREE.Color(flashColor);
    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, clock.getDelta());
      const t = clock.elapsedTime;
      const P = params.current;
      setMoon();

      const wantRain = Math.max(0, Math.round(P.rain * 12));
      if (wantRain !== curRain) { curRain = wantRain; buildRain(curRain); }

      const mScale = Math.max(3, P.moonSize * 0.28);
      moonMesh.visible = P.moon; halo.visible = P.moon;
      moonMesh.position.copy(moonPos); moonMesh.scale.setScalar(mScale); (moonMesh.material as THREE.MeshBasicMaterial).color.set(P.moonColor);
      halo.position.copy(moonPos); halo.scale.setScalar(mScale * 7); (halo.material as THREE.SpriteMaterial).color.set(P.moonColor);

      sinceStrike += dt;
      if (sinceStrike >= nextStrike) { flash = 0.6 + Math.random() * 0.4; sinceStrike = 0; nextStrike = P.interval * (0.7 + Math.random() * 0.6); }
      flash = Math.max(0, flash - dt * 2.6);
      scene.background = skyBase.clone().lerp(flashCol.set(P.flashColor), flash * 0.4);
      (scene.fog as THREE.FogExp2).color.copy(scene.background as THREE.Color);

      ripAccum += dt * (P.drizzle * 0.5 + P.rain * 0.4 + 4);
      while (ripAccum >= 1) { ripAccum -= 1; if (ripples.length < 40) ripples.push({ x: (Math.random() - 0.5) * 500, z: (Math.random() - 0.5) * 400 + 20, age: 0 }); }
      for (let i = ripples.length - 1; i >= 0; i--) { ripples[i].age += dt * 0.7; if (ripples[i].age >= 1) ripples.splice(i, 1); }
      for (let i = 0; i < 40; i++) { const r = ripples[i]; ripArr[i].set(r ? r.x : 0, r ? r.z : 0, r ? r.age : 1); }

      const moonLight = P.moon ? 1 : 0.25;
      skyMat.uniforms.uMoonColor.value.set(P.moonColor); skyMat.uniforms.uFlash.value = flash; skyMat.uniforms.uFlashColor.value.set(P.flashColor); skyMat.uniforms.uTop.value.set(P.bg);
      waterMat.uniforms.uTime.value = t; waterMat.uniforms.uWaves.value = P.waves; waterMat.uniforms.uMoonColor.value.set(P.moonColor); waterMat.uniforms.uDeep.value.set(P.waterColor);
      waterMat.uniforms.uFlash.value = flash; waterMat.uniforms.uFlashColor.value.set(P.flashColor); waterMat.uniforms.uMoonLight.value = moonLight; waterMat.uniforms.uRipCount.value = Math.min(40, ripples.length);
      rainMat.uniforms.uTime.value = t; rainMat.uniforms.uFlash.value = flash;

      for (const sp of cloudSprites) { const m = sp.material as THREE.SpriteMaterial; m.color.copy(cloudDark).lerp(flashCol, flash * 0.85); m.opacity = (P.clouds || 0) * (0.2 + flash * 0.6) * (sp as any).o; sp.position.x += (sp as any).drift * dt; if (sp.position.x > 1300) sp.position.x = -1300; else if (sp.position.x < -1300) sp.position.x = 1300; }

      camera.position.y = 9 + Math.sin(t * 0.35) * 1.2;
      camera.position.x = Math.sin(t * 0.16) * 3;
      camera.lookAt(moonPos.x * 0.05, 3, -400);

      renderer.render(scene, camera);
    };
    tick();

    return () => { cancelAnimationFrame(raf); ro.disconnect(); waterGeo.dispose(); waterMat.dispose(); rainMat.dispose(); renderer.dispose(); };
  }, []);

  return (
    <section className="relative flex min-h-screen w-full items-center justify-center overflow-hidden" style={{ background: bg, color: fg }}>
      <canvas ref={ref} className="pointer-events-none absolute inset-0 z-0 h-full w-full" />
      <div className="relative z-10 mx-auto max-w-2xl px-6 text-center" style={{ marginBottom: "24vh" }}>
        <div className="mb-4 text-xs font-medium uppercase tracking-[0.3em]" style={{ color: accent }}>{eyebrow}</div>
        <h2 className="font-semibold leading-[1.06] tracking-tight" style={{ fontSize: "clamp(2.25rem, 6vw, 4.5rem)", textShadow: \`0 0 40px \${accent}55\` }}>{title}</h2>
        <p className="mx-auto mt-5 max-w-lg leading-relaxed" style={{ color: \`\${fg}b3\` }}>{subtitle}</p>
      </div>
    </section>
  );
}
`;

const pineHeroComponent = `"use client";
import { motion } from "framer-motion";

const STAR = (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="#E0B44A"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" /></svg>
);

interface PineHeroProps {
  eyebrow?: string; head1?: string; head2?: string; head3?: string;
  sub?: string; cta1?: string; cta2?: string; rating?: string; ratingText?: string;
  video?: string; accent?: string; sage?: string; olive?: string; bg?: string; fg?: string; muted?: string;
}

/** Luxury eco-retreat hero: masked autoplay video + floating blobs + serif lockup. */
export default function PineHero({
  eyebrow = "Pinehaven Eco Retreats", head1 = "Escape.", head2 = "Recharge.", head3 = "Reconnect.",
  sub = "Hidden among ancient pines, our carbon-neutral cabins pair barefoot luxury with the quiet of the forest.",
  cta1 = "Explore Retreats", cta2 = "View Experiences", rating = "4.9", ratingText = "from 2,400+ guest reviews",
  video = "https://strvid.nyc3.cdn.digitaloceanspaces.com/motionsite/forest_hero_bg_video.mp4",
  accent = "#2C3A2D", sage = "#8B9B88", olive = "#7B8266", bg = "#F7F3EA", fg = "#182019", muted = "#4A544C",
}: PineHeroProps) {
  const mask = "radial-gradient(ellipse at center, black 40%, transparent 70%)";
  return (
    <section className="relative min-h-screen w-full overflow-hidden" style={{ background: bg, color: fg }}>
      <motion.div animate={{ y: [0, 15, 0], rotate: [0, 5, 0] }} transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }} className="pointer-events-none absolute -left-20 top-24 h-80 w-80 rounded-full" style={{ background: sage, opacity: 0.25, filter: "blur(90px)" }} />
      <motion.div animate={{ y: [0, -20, 0], rotate: [0, -6, 0] }} transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }} className="pointer-events-none absolute -right-16 bottom-10 h-96 w-96 rounded-full" style={{ background: olive, opacity: 0.22, filter: "blur(100px)" }} />

      <div className="relative z-10 mx-auto grid min-h-screen max-w-7xl items-center gap-10 px-6 py-28 lg:grid-cols-2 lg:px-8">
        <div>
          <div className="mb-6 flex items-center gap-3">
            <span className="h-px w-9" style={{ background: accent }} />
            <span className="text-[11px] font-medium uppercase" style={{ letterSpacing: "0.24em", color: olive }}>{eyebrow}</span>
          </div>
          <h1 style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: "clamp(3rem, 6.5vw, 5.5rem)", lineHeight: 1.05, letterSpacing: "-0.02em", color: fg }}>
            <span className="block">{head1}</span>
            <span className="block italic" style={{ color: olive }}>{head2}</span>
            <span className="block">{head3}</span>
          </h1>
          <p className="mt-7 max-w-md leading-relaxed" style={{ color: muted }}>{sub}</p>
          <div className="mt-9 flex flex-wrap items-center gap-4">
            <button onClick={() => console.log("Button Clicked")} className="rounded-full px-8 py-4 text-sm font-medium text-white transition-all duration-300 hover:scale-[1.02] hover:shadow-xl" style={{ background: accent }}>{cta1}</button>
            <button onClick={() => console.log("Button Clicked")} className="rounded-full border px-8 py-4 text-sm font-medium transition-colors hover:bg-black/5" style={{ borderColor: \`\${fg}33\`, color: fg }}>{cta2}</button>
          </div>
          <div className="mt-10 flex items-center gap-3">
            <div className="flex gap-0.5">{[0, 1, 2, 3, 4].map((i) => <span key={i}>{STAR}</span>)}</div>
            <span className="text-sm font-semibold" style={{ color: fg }}>{rating}/5</span>
            <span className="text-sm" style={{ color: muted }}>{ratingText}</span>
          </div>
        </div>

        <div className="relative h-[380px] lg:h-[560px]">
          <video src={video} autoPlay muted loop playsInline className="absolute inset-0 h-full w-full object-cover" style={{ maskImage: mask, WebkitMaskImage: mask, transform: "scale(1.5)" }} />
        </div>
      </div>
    </section>
  );
}
`;

const altoHeroComponent = `"use client";
import { useEffect, useRef, useState } from "react";

const ALTO_CSS = \`@keyframes alto-tagPulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.5;transform:scale(.75)}}
.alto-tag-pulse{animation:alto-tagPulse 2.4s ease-in-out infinite}
@keyframes alto-scrollLine{0%{clip-path:inset(0 0 100% 0);opacity:0}30%{clip-path:inset(0 0 0 0);opacity:.6}70%{clip-path:inset(0 0 0 0);opacity:.6}100%{clip-path:inset(100% 0 0 0);opacity:0}}
.alto-scroll-line{animation:alto-scrollLine 2.8s ease-in-out infinite}
@keyframes alto-softSweep{0%{-webkit-mask-position:200% 0;mask-position:200% 0;opacity:0}15%{opacity:1}85%{opacity:1}100%{-webkit-mask-position:-100% 0;mask-position:-100% 0;opacity:0}}
.alto-sweep{-webkit-mask-image:linear-gradient(to right,transparent 0%,black 20%,black 80%,transparent 100%);mask-image:linear-gradient(to right,transparent 0%,black 20%,black 80%,transparent 100%);-webkit-mask-size:200% 100%;mask-size:200% 100%;-webkit-mask-repeat:no-repeat;mask-repeat:no-repeat;animation:alto-softSweep 8s infinite linear;opacity:0}\`;

interface AltoHeroProps {
  eyebrow?: string; head1?: string; headItalic?: string; head3?: string;
  primaryCta?: string; secondaryCta?: string; stats?: string;
  baseImg?: string; outlineImg?: string; video?: string;
  cardTag?: string; cardTitle?: string; cardLocation?: string; cardMeta?: string;
  vertical?: string; accent?: string; bg?: string; fg?: string;
}

/** Luxury interior hero: layered video→outline reveal, glass card, stats. */
export default function AltoHero({
  eyebrow = "Alto Studio — Interior Architecture",
  head1 = "Spaces that hold", headItalic = "light, warmth", head3 = "and a quiet sense of luxury.",
  primaryCta = "Explore Projects", secondaryCta = "Book Consultation",
  stats = "12::Years | 240::Projects | 18::Awards",
  baseImg = "https://res.cloudinary.com/dprydfxok/image/upload/v1782973434/interior-desing-hero_pahfv0.png",
  outlineImg = "https://res.cloudinary.com/dprydfxok/image/upload/v1782973999/interior-desing-hero-outline_bahcaa.png",
  video = "https://res.cloudinary.com/dprydfxok/video/upload/v1782477674/hero-interior-design-video_uumnpx.webm",
  cardTag = "Featured", cardTitle = "Luxury Penthouse", cardLocation = "Dubai Marina",
  cardMeta = "Area::640 m² | Scope::Full Interior | Year::2026",
  vertical = "Curated Spaces — 2026", accent = "#C9A56A", bg = "#FAF8F4", fg = "#111111",
}: AltoHeroProps) {
  const [ended, setEnded] = useState(false);
  const statArr = stats.split("|").map((s) => s.split("::"));
  const metaArr = cardMeta.split("|").map((s) => s.split("::"));
  const fallback = useRef<number | undefined>(undefined);
  useEffect(() => {
    fallback.current = window.setTimeout(() => setEnded(true), 15000);
    return () => clearTimeout(fallback.current);
  }, []);

  return (
    <section className="relative h-screen min-h-[640px] w-full overflow-hidden" style={{ background: bg, color: fg }}>
      <style>{ALTO_CSS}</style>

      <img src={baseImg} alt="" className="absolute inset-0 z-0 h-full w-full object-cover" draggable={false} />
      <img src={outlineImg} alt="" className={\`absolute inset-0 z-[1] h-full w-full object-cover invert \${ended ? "alto-sweep" : ""}\`} style={{ opacity: 0 }} draggable={false} />
      <video src={video} autoPlay muted playsInline onEnded={() => setEnded(true)} className={\`absolute inset-0 z-[2] h-full w-full object-cover transition-opacity duration-1000 \${ended ? "opacity-0" : "opacity-100"}\`} />

      <div className="pointer-events-none absolute inset-0 z-[3]" style={{ background: \`linear-gradient(to right, \${bg}ee 0%, \${bg}c7 28%, \${bg}6b 52%, \${bg}10 72%, \${bg}00 88%)\` }} />
      <div className="pointer-events-none absolute inset-0 z-[3]" style={{ background: "linear-gradient(155deg, rgba(201,165,106,0.08) 0%, rgba(180,120,60,0.05) 40%, rgba(20,14,6,0.18) 100%)", mixBlendMode: "multiply" }} />
      <div className="pointer-events-none absolute inset-x-0 top-0 z-[3] h-[250px]" style={{ background: \`linear-gradient(to bottom, \${bg}4d, transparent)\` }} />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[3] h-[35%]" style={{ background: "linear-gradient(to top, rgba(0,0,0,0.12), transparent)" }} />
      <div className="pointer-events-none absolute z-[3]" style={{ top: "-5%", right: "5%", width: "45%", height: "55%", background: "radial-gradient(circle, rgba(255,220,150,0.10), transparent 70%)", filter: "blur(40px)" }} />

      <div className="relative z-10 mx-auto flex h-full max-w-[1440px] flex-col justify-center px-6 md:px-16 lg:px-24">
        <div className="max-w-[900px] xl:max-w-[1100px]">
          <div className="mb-7 flex items-center gap-3">
            <span className="h-px w-10" style={{ background: accent }} />
            <span className="text-[11px] font-medium uppercase" style={{ letterSpacing: "0.26em", color: accent }}>{eyebrow}</span>
          </div>
          <h1 className="font-normal" style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: "clamp(38px, 6vw, 82px)", lineHeight: 1.02, letterSpacing: "-0.025em", color: fg }}>
            <span className="block">{head1}</span>
            <span className="block italic" style={{ color: accent }}>{headItalic}</span>
            <span className="block">{head3}</span>
          </h1>
          <div className="mt-10 flex flex-wrap items-center gap-6">
            <button onClick={() => console.log("Button Clicked")} className="group inline-flex items-center gap-2 rounded-full text-white transition-all hover:-translate-y-0.5" style={{ background: accent, padding: "17px 34px", fontSize: 14, letterSpacing: "0.07em" }}>
              {primaryCta}
              <svg className="transition-transform group-hover:translate-x-1" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M12 5l7 7-7 7" /></svg>
            </button>
            <button onClick={() => console.log("Button Clicked")} className="border-b pb-0.5 font-light transition-colors" style={{ color: "#6E6E6E", fontSize: 15, borderColor: "rgba(110,110,110,0.35)" }}>{secondaryCta}</button>
          </div>
          <div className="mt-14 flex flex-wrap items-center gap-y-6">
            {statArr.map((s, i) => (
              <div key={i} className="flex items-center">
                {i > 0 && <span className="mx-7 h-9 w-px bg-black/10" />}
                <div>
                  <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: 40, fontWeight: 500, lineHeight: 1, letterSpacing: "-0.02em", color: fg }}>{(s[0] || "").trim()}</div>
                  <div className="mt-1.5 text-[10px] font-medium uppercase" style={{ letterSpacing: "0.18em", color: "#555555" }}>{(s[1] || "").trim()}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="absolute bottom-10 right-8 z-10 hidden w-72 rounded-2xl p-6 lg:bottom-12 lg:right-14 lg:block" style={{ background: "rgba(255,255,255,0.10)", backdropFilter: "blur(14px) saturate(160%)", WebkitBackdropFilter: "blur(14px) saturate(160%)", border: "1px solid rgba(255,255,255,0.20)", boxShadow: "0 4px 20px rgba(0,0,0,0.10), 0 16px 48px rgba(0,0,0,0.14), inset 0 1px 0 rgba(255,255,255,0.18)" }}>
        <div className="mb-3 text-[11px] font-medium uppercase" style={{ letterSpacing: "0.14em", color: accent }}>✦ {cardTag}</div>
        <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: 22, color: "#fff" }}>{cardTitle}</div>
        <div className="mt-1 text-[11px] uppercase text-white/70" style={{ letterSpacing: "0.14em" }}>{cardLocation}</div>
        <div className="mt-4 space-y-1.5">
          {metaArr.map((m, i) => (
            <div key={i} className="flex justify-between text-[11px] text-white/80"><span className="uppercase text-white/50" style={{ letterSpacing: "0.1em" }}>{(m[0] || "").trim()}</span><span>{(m[1] || "").trim()}</span></div>
          ))}
        </div>
        <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-white/20 px-3 py-1 text-[10px] uppercase text-white/80" style={{ letterSpacing: "0.14em" }}>
          <span className="alto-tag-pulse h-1.5 w-1.5 rounded-full" style={{ background: accent }} />In Progress
        </div>
      </div>

      <div className="absolute bottom-8 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-3">
        <span className="text-[9px] uppercase" style={{ letterSpacing: "0.22em", color: "#555555" }}>Scroll</span>
        <span className="alto-scroll-line h-14 w-px" style={{ background: \`linear-gradient(to bottom, transparent, \${accent})\` }} />
      </div>

      <div className="absolute right-4 top-1/2 z-10 hidden -translate-y-1/2 rotate-90 text-[9px] uppercase md:block" style={{ letterSpacing: "0.30em", color: "rgba(255,255,255,0.3)" }}>{vertical}</div>
    </section>
  );
}
`;

const matrixHeroComponent = `"use client";
import { useEffect, useRef } from "react";
import { motion } from "framer-motion";

const GLYPHS = "アァカサタナハマヤャラワガザダバパイィキシチニヒミリヰギジヂビピウゥクスツヌフムユュ0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";

function MatrixRain({ color, bg }: { color: string; bg: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const font = 16;
    let drops: number[] = [];
    const resize = () => {
      canvas.width = canvas.clientWidth || 1;
      canvas.height = canvas.clientHeight || 1;
      const cols = Math.ceil(canvas.width / font);
      drops = Array.from({ length: cols }, (_, i) => drops[i] ?? Math.random() * -50);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const m = bg.replace("#", "");
    const rr = parseInt(m.slice(0, 2) || "05", 16), gg = parseInt(m.slice(2, 4) || "05", 16), bb = parseInt(m.slice(4, 6) || "05", 16);
    let raf = 0, last = 0;
    const draw = (t: number) => {
      raf = requestAnimationFrame(draw);
      if (t - last < 33) return;
      last = t;
      ctx.fillStyle = \`rgba(\${rr},\${gg},\${bb},0.05)\`;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = color;
      ctx.font = \`\${font}px monospace\`;
      for (let i = 0; i < drops.length; i++) {
        const ch = GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        ctx.fillText(ch, i * font, drops[i] * font);
        if (drops[i] * font > canvas.height && Math.random() > 0.975) drops[i] = 0;
        else drops[i]++;
      }
    };
    raf = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); };
  }, [color, bg]);
  const mask = "linear-gradient(to bottom, black 0%, black 60%, transparent 100%)";
  return <canvas ref={ref} className="pointer-events-none absolute inset-0 z-0 h-full w-full opacity-80" style={{ maskImage: mask, WebkitMaskImage: mask }} />;
}

interface MatrixHeroProps {
  logo?: string; links?: string; navCta?: string; headline?: string;
  sub?: string; cta?: string; partners?: string;
  accent?: string; accent2?: string; bg?: string; fg?: string;
}

export default function MatrixHero({
  logo = "NEXUS", links = "About | Services | Solutions | AI Products | FAQ", navCta = "Book Demo",
  headline = "Awaken to the Real World",
  sub = "Jack into the network. From automation to smart insights, our deep learning solutions rewrite what's possible.",
  cta = "> Initialize System", partners = "Visa | Square | Vercel | Google | Uber",
  accent = "#00ff41", accent2 = "#008f11", bg = "#050505", fg = "#ffffff",
}: MatrixHeroProps) {
  const linkArr = links.split("|").map((s) => s.trim()).filter(Boolean);
  const partnerArr = partners.split("|").map((s) => s.trim()).filter(Boolean);
  const glass: React.CSSProperties = { background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", backdropFilter: "blur(12px)", WebkitBackdropFilter: "blur(12px)" };

  return (
    <section className="relative flex min-h-screen w-full flex-col items-center overflow-hidden" style={{ background: bg, color: fg }}>
      <MatrixRain color={accent} bg={bg} />
      <div className="pointer-events-none absolute inset-0 z-[1]" style={{ background: "rgba(0,0,0,0.4)" }} />
      <div className="pointer-events-none absolute left-[-10%] top-[-20%] z-[1] h-1/2 w-1/2 rounded-full" style={{ background: accent, opacity: 0.04, filter: "blur(120px)" }} />
      <div className="pointer-events-none absolute right-[-10%] top-[10%] z-[1] h-2/5 w-2/5 rounded-full" style={{ background: accent2, opacity: 0.04, filter: "blur(100px)" }} />

      <motion.nav initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.8, ease: "easeOut" }} className="relative z-50 flex w-full items-center justify-between px-8 py-8 md:px-16">
        <div className="flex items-center gap-3">
          <span className="grid place-items-center rounded-md p-3" style={{ color: accent, background: \`\${accent}1a\`, border: \`1px solid \${accent}4d\` }}>
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="4 17 10 11 4 5" /><line x1="12" y1="19" x2="20" y2="19" /></svg>
          </span>
          <span className="font-mono text-2xl font-bold tracking-widest md:text-3xl">{logo}<span className="animate-pulse" style={{ color: accent }}>_</span></span>
        </div>
        <div className="hidden items-center gap-10 rounded-full px-10 py-4 lg:flex" style={glass}>
          {linkArr.map((l, i) => <a key={i} href="#" className="text-base text-gray-300 transition-colors hover:text-white">{l}</a>)}
        </div>
        <button onClick={() => console.log("Button Clicked")} className="rounded-full px-6 py-3 font-mono text-sm font-medium transition-all hover:bg-white/10" style={{ ...glass, color: accent, borderColor: \`\${accent}4d\` }}>{navCta}</button>
      </motion.nav>

      <div className="relative z-10 mx-auto flex w-full max-w-5xl flex-col items-center px-6 pb-20 pt-24 text-center md:pt-36">
        <motion.h1 initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 1, delay: 0.2 }} className="font-semibold leading-[1.1] tracking-tight" style={{ fontSize: "clamp(3rem, 9vw, 5rem)", textShadow: \`0 0 20px \${accent}66\` }}>{headline}</motion.h1>
        <motion.p initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 1, delay: 0.4 }} className="mt-6 max-w-2xl font-mono leading-relaxed md:text-xl" style={{ color: "#a0d2ab" }}>{sub}</motion.p>
        <motion.button onClick={() => console.log("Button Clicked")} initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.8, delay: 0.6 }} className="mt-10 rounded-full px-10 py-4 font-mono tracking-wide transition-all hover:bg-white/10 md:text-xl" style={{ ...glass, color: accent, borderColor: \`\${accent}66\`, boxShadow: \`0 0 30px \${accent}33\` }}>{cta}</motion.button>
      </div>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1, delay: 0.8 }} className="relative z-10 mx-auto mb-16 mt-4 flex w-full max-w-4xl flex-wrap items-center justify-center gap-10 px-6 opacity-60 transition-opacity hover:opacity-100 md:gap-16">
        {partnerArr.map((n, i) => <span key={i} className="font-mono text-lg font-semibold text-gray-300">{n}</span>)}
      </motion.div>
    </section>
  );
}
`;

const criptonHeroComponent = `"use client";
import { useRef, useMemo, useState, useEffect } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

const BITCOIN_URL = "https://strvid.nyc3.cdn.digitaloceanspaces.com/motionsite/bitcoin.png";

const PARTICLES = Array.from({ length: 200 }, () => ({
  x: (Math.random() - 0.5) * 35, y: (Math.random() - 0.5) * 35, z: (Math.random() - 0.5) * 30 - 5,
  s: 0.05 + Math.random() * 0.15, spd: 0.1 + Math.random() * 0.4, rot: 0.1 + Math.random() * 0.5,
}));

function Coin() {
  const g = useRef<THREE.Group>(null);
  const { viewport } = useThree();
  const mobile = viewport.width < 6;
  const [tex, setTex] = useState<THREE.Texture | null>(null);
  useEffect(() => {
    const loader = new THREE.TextureLoader();
    loader.setCrossOrigin("anonymous");
    loader.load(BITCOIN_URL, (t) => { t.colorSpace = THREE.SRGBColorSpace; setTex(t); }, undefined, () => setTex(null));
  }, []);
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const m = g.current;
    if (!m) return;
    const baseY = mobile ? -2.5 : 0;
    m.position.set(mobile ? 0 : 2.5, Math.sin(t * 0.5) * 0.2 + baseY, 0);
    m.rotation.y = t * 0.2;
    m.rotation.x = state.pointer.y * 0.2;
    m.rotation.z = state.pointer.x * 0.1;
    m.scale.setScalar(mobile ? 0.54 : 0.765);
  });
  return (
    <group ref={g}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[2.8, 2.8, 0.4, 64]} />
        <meshStandardMaterial color="#b8860b" metalness={0.9} roughness={0.15} />
      </mesh>
      <mesh position={[0, 0, 0.205]}>
        <circleGeometry args={[2.72, 64]} />
        <meshStandardMaterial color={tex ? "#ffffff" : "#f0c040"} map={tex ?? undefined} metalness={0.7} roughness={0.25} envMapIntensity={1.5} />
      </mesh>
      <mesh position={[0, 0, -0.205]} rotation={[0, Math.PI, 0]}>
        <circleGeometry args={[2.72, 64]} />
        <meshStandardMaterial color={tex ? "#ffffff" : "#f0c040"} map={tex ?? undefined} metalness={0.7} roughness={0.25} envMapIntensity={1.5} />
      </mesh>
    </group>
  );
}

function Particles() {
  const ref = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const mesh = ref.current;
    if (!mesh) return;
    for (let i = 0; i < PARTICLES.length; i++) {
      const p = PARTICLES[i];
      dummy.position.set(p.x + Math.sin(t * p.spd) * 2, p.y + Math.cos(t * p.spd) * 2, p.z);
      dummy.rotation.set(t * p.rot, t * p.rot, 0);
      dummy.scale.setScalar(p.s);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
    mesh.position.x = -state.pointer.x * 0.5;
    mesh.position.y = -state.pointer.y * 0.5;
  });
  return (
    <instancedMesh ref={ref} args={[undefined as unknown as THREE.BufferGeometry, undefined as unknown as THREE.Material, 200]}>
      <icosahedronGeometry args={[1, 0]} />
      <meshStandardMaterial color="#05051a" emissive="#5b21b6" emissiveIntensity={0.6} roughness={0.1} metalness={0.9} />
    </instancedMesh>
  );
}

function Terrain({ color }: { color: string }) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    if (ref.current) ref.current.position.z = (state.clock.elapsedTime * 2) % 2;
  });
  return (
    <mesh ref={ref} rotation={[-Math.PI / 2, 0, 0]} position={[0, -4, 0]}>
      <planeGeometry args={[100, 100, 50, 50]} />
      <meshBasicMaterial color={color} wireframe transparent opacity={0.1} />
    </mesh>
  );
}

interface CriptonHeroProps {
  logo?: string; links?: string; navCta?: string; label?: string;
  headPre?: string; gradientWord?: string; paragraph?: string; cta1?: string; cta2?: string;
  accent?: string; accent2?: string; bg?: string; fg?: string;
}

export default function CriptonHero({
  logo = "Cripton", links = "Home | Markets | Features | About | Docs", navCta = "Get Started",
  label = "Future of Finance", headPre = "The Next Generation of", gradientWord = "Crypto",
  paragraph = "Cripton is a decentralized finance ecosystem built for speed, security, and scalability.",
  cta1 = "Start Trading", cta2 = "Explore Features",
  accent = "#7c3aed", accent2 = "#3b82f6", bg = "#030308", fg = "#ffffff",
}: CriptonHeroProps) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const linkArr = links.split("|").map((s) => s.trim()).filter(Boolean);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <section className="relative h-screen min-h-[800px] w-full overflow-hidden" style={{ background: bg, color: fg }}>
      <Canvas className="absolute inset-0 z-0" camera={{ position: [0, 0, 10], fov: 45 }} gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }} dpr={[1, 2]}>
        <color attach="background" args={[bg]} />
        <fog attach="fog" args={[bg, 8, 30]} />
        <ambientLight intensity={0.2} />
        <pointLight position={[10, 10, 10]} intensity={1.5} color={accent} />
        <pointLight position={[-10, -10, -10]} intensity={1} color={accent2} />
        <directionalLight position={[0, 5, 5]} intensity={1.5} color="#ffffff" />
        <Coin />
        <Particles />
        <Terrain color={accent2} />
      </Canvas>

      <div className="pointer-events-none absolute inset-0 z-[1]" style={{ background: \`radial-gradient(circle at 65% 50%, \${accent}1a, transparent 60%)\`, boxShadow: "inset 0 0 150px rgba(3,3,8,0.9)" }} />

      <div className={\`fixed inset-x-0 top-0 z-50 transition-all duration-300 \${scrolled ? "py-4" : "py-8"}\`} style={scrolled ? { background: \`\${bg}99\`, backdropFilter: "blur(20px)", borderBottom: "1px solid rgba(255,255,255,0.1)" } : {}}>
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6">
          <div className="flex items-center gap-2">
            <span className="relative grid h-8 w-8 place-items-center" style={{ color: accent }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" /></svg>
              <span className="absolute -right-1 -top-1 h-2 w-2 rounded-sm blur-[2px]" style={{ background: accent2 }} />
            </span>
            <span className="font-bold" style={{ letterSpacing: "0.2em" }}>{logo}</span>
          </div>
          <nav className="hidden items-center gap-12 lg:flex">
            {linkArr.map((l, i) => <a key={i} href="#" className="text-sm text-gray-400 transition-colors hover:text-white">{l}</a>)}
          </nav>
          <button className="hidden items-center gap-2 rounded-full border border-white/10 px-5 py-2 text-sm text-gray-200 transition-colors hover:bg-white/5 hover:text-white lg:flex">
            <span className="h-2 w-2 rounded-full" style={{ background: "#5b21b6", boxShadow: "0 0 8px rgba(91,33,182,0.8)" }} />{navCta}
          </button>
          <button onClick={() => setOpen((o) => !o)} className="text-white lg:hidden" aria-label="Menu">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d={open ? "M18 6 6 18M6 6l12 12" : "M3 12h18M3 6h18M3 18h18"} /></svg>
          </button>
        </div>
        {open && (
          <div className="mx-4 mt-3 rounded-2xl p-6 lg:hidden" style={{ background: \`\${bg}f2\`, backdropFilter: "blur(12px)", border: "1px solid rgba(255,255,255,0.1)" }}>
            <div className="flex flex-col gap-3">{linkArr.map((l, i) => <a key={i} href="#" className="text-lg text-gray-300 hover:text-white">{l}</a>)}</div>
            <button onClick={() => console.log("Button Clicked")} className="mt-4 w-full rounded-full py-3 text-sm font-semibold text-white" style={{ background: \`linear-gradient(to right, \${accent}, \${accent2})\` }}>{navCta}</button>
          </div>
        )}
      </div>

      <div className="pointer-events-none absolute inset-0 z-10 flex justify-center">
        <div className="mx-auto flex w-full max-w-7xl items-center px-6">
          <div className="pointer-events-auto w-full pt-32 text-center lg:w-[45%] lg:pt-0 lg:text-left">
            <div className="mb-6 flex items-center justify-center gap-2 text-xs font-semibold uppercase lg:justify-start" style={{ letterSpacing: "0.2em", color: accent }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M13 2 3 14h7l-1 8 10-12h-7z" /></svg>{label}
            </div>
            <h1 className="font-bold leading-[1.1] tracking-tight" style={{ fontSize: "clamp(2.75rem, 7vw, 5rem)" }}>
              {headPre}{" "}
              <span className="relative inline-block" style={{ backgroundImage: \`linear-gradient(to right, \${accent}, \${accent2})\`, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>{gradientWord}</span>
            </h1>
            <p className="mx-auto mt-6 max-w-lg text-lg font-light leading-relaxed text-gray-400 lg:mx-0 lg:text-xl">{paragraph}</p>
            <div className="mt-10 flex flex-wrap justify-center gap-4 lg:justify-start">
              <button onClick={() => console.log("Button Clicked")} className="group inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-semibold text-white transition-all hover:-translate-y-0.5" style={{ background: \`linear-gradient(to right, \${accent}, \${accent2})\`, boxShadow: "0 0 20px rgba(99,102,241,0.4)" }}>
                {cta1}<svg className="transition-transform group-hover:translate-x-1" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M12 5l7 7-7 7" /></svg>
              </button>
              <button onClick={() => console.log("Button Clicked")} className="group inline-flex items-center gap-2 rounded-full border border-white/10 bg-black/20 px-7 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-white/5">
                {cta2}<svg className="transition-transform group-hover:translate-x-1" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M12 5l7 7-7 7" /></svg>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="pointer-events-none absolute bottom-8 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-2">
        <div className="flex h-8 w-5 items-start justify-center rounded-full border border-white/20 pt-1.5">
          <span className="h-1.5 w-1.5 animate-bounce rounded-full" style={{ background: accent, boxShadow: \`0 0 8px \${accent}\` }} />
        </div>
        <span className="uppercase text-gray-500" style={{ fontSize: "0.65rem", letterSpacing: "0.2em" }}>Scroll to discover</span>
      </div>
    </section>
  );
}
`;

const agencyHeroComponent = `"use client";
import { useRef, useState, useEffect } from "react";

interface AgencyHeroProps {
  outlineImg?: string; realImg?: string; headline1?: string; headline2?: string;
  sub?: string; cta?: string; accent?: string; accent2?: string; bg?: string; fg?: string;
}

/** Scroll-driven mask reveal: sketch city → realistic city as a clip circle expands.
 *  Progress is read from the section's own rect via a capture-phase scroll listener,
 *  so it works whether the scroller is the window or a nested overflow container. */
export default function AgencyHero({
  outlineImg = "https://res.cloudinary.com/dprydfxok/image/upload/v1782890197/hero_city_outline_fzg37d.jpg",
  realImg = "https://res.cloudinary.com/dprydfxok/image/upload/v1782890197/hero_city_iglhwn.jpg",
  headline1 = "Imagine the Future", headline2 = "Build the Reality",
  sub = "We design and build digital experiences that move brands forward.",
  cta = "Start Project", accent = "#00f0ff", accent2 = "#b026ff", bg = "#0c1128", fg = "#ffffff",
}: AgencyHeroProps) {
  const ref = useRef<HTMLElement>(null);
  const [prog, setProg] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const rect = el.getBoundingClientRect();
      const total = rect.height - window.innerHeight;
      const scrolled = Math.min(Math.max(-rect.top, 0), total);
      setProg(total > 0 ? scrolled / total : 0);
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, true);
    window.addEventListener("resize", onScroll);
    return () => { window.removeEventListener("scroll", onScroll, true); window.removeEventListener("resize", onScroll); cancelAnimationFrame(raf); };
  }, []);

  const clip = \`circle(\${prog * 150}% at 50% 50%)\`;
  const scale = 1 + prog * 0.15;

  return (
    <section ref={ref} className="relative w-full" style={{ height: "300vh", background: bg, color: fg }}>
      <div className="sticky top-0 flex h-screen w-full items-center justify-center overflow-hidden">
        <div className="absolute inset-0" style={{ transform: \`scale(\${scale})\` }}>
          <img src={outlineImg} alt="" className="h-full w-full object-cover opacity-70" />
          <div className="absolute inset-0" style={{ background: \`\${bg}66\` }} />
        </div>
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center px-6 text-center">
          <h1 className="font-black leading-[1.1] tracking-tighter" style={{ fontSize: "clamp(2.5rem, 9vw, 7rem)", color: fg }}>{headline1}</h1>
        </div>

        <div className="absolute inset-0" style={{ clipPath: clip, WebkitClipPath: clip }}>
          <img src={realImg} alt="City skyline" className="h-full w-full object-cover" style={{ transform: \`scale(\${scale})\` }} />
          <div className="absolute inset-0" style={{ background: \`linear-gradient(to top, \${bg}, \${bg}66 40%, transparent)\` }} />
          <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
            <h1 className="font-black leading-[1.1] tracking-tighter" style={{ fontSize: "clamp(2.5rem, 9vw, 7rem)", backgroundImage: \`linear-gradient(135deg, \${accent}, \${accent2})\`, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>{headline2}</h1>
            <p className="mt-6 max-w-xl text-base md:text-lg" style={{ color: "#d1d5db" }}>{sub}</p>
            <button onClick={() => console.log("Button Clicked")} className="mt-8 rounded-full bg-white px-8 py-3.5 text-sm font-semibold text-black transition-transform hover:scale-105 active:scale-95" style={{ boxShadow: "0 0 20px rgba(255,255,255,0.2)" }}>{cta}</button>
          </div>
        </div>

        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce" style={{ color: fg, opacity: 1 - prog }}>
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6" /></svg>
        </div>
      </div>
    </section>
  );
}
`;

const quantumHeroComponent = `"use client";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

interface QuantumHeroProps {
  logo?: string; links?: string; navCta?: string; pill?: string;
  headline?: string; subheadline?: string; cta1?: string; cta2?: string;
  accent1?: string; accent2?: string; bg?: string; fg?: string;
}

/** AI/tech hero: interactive 3D neural-network background + glass nav. */
export default function QuantumHero({
  logo = "Quantum", links = "Platform | Solutions | Resources | Pricing", navCta = "Sign In",
  pill = "Version 3.0", headline = "Worldwide Experts",
  subheadline = "Simplify and automate your IT environment by working with Quantum's worldwide experts and service offerings.",
  cta1 = "Get Started", cta2 = "Our Products",
  accent1 = "#667eea", accent2 = "#764ba2", bg = "#050508", fg = "#ffffff",
}: QuantumHeroProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const linkArr = links.split("|").map((s) => s.trim()).filter(Boolean);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x000000, 0.002);
    const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 1000);
    camera.position.set(0, 2.66, 22);

    const c = document.createElement("canvas");
    c.width = c.height = 64;
    const g = c.getContext("2d")!;
    const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grd.addColorStop(0, "rgba(255,255,255,1)"); grd.addColorStop(0.3, "rgba(255,255,255,0.6)"); grd.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = grd; g.fillRect(0, 0, 64, 64);
    const sprite = new THREE.CanvasTexture(c);

    const N = 260, RAD = 7;
    const base = new Float32Array(N * 3);
    const pos = new Float32Array(N * 3);
    const col = new Float32Array(N * 3);
    const baseCol = new Float32Array(N * 3);
    const cA = new THREE.Color(accent1), cB = new THREE.Color(accent2);
    const nodes: THREE.Vector3[] = [];
    for (let i = 0; i < N; i++) {
      const y = 1 - (i / (N - 1)) * 2;
      const r = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = i * 2.399963;
      const rad = RAD * (0.55 + 0.45 * Math.random());
      const x = Math.cos(theta) * r * rad, z = Math.sin(theta) * r * rad, yy = y * rad;
      base[i * 3] = pos[i * 3] = x; base[i * 3 + 1] = pos[i * 3 + 1] = yy; base[i * 3 + 2] = pos[i * 3 + 2] = z;
      const mix = (y + 1) / 2;
      const cc = cA.clone().lerp(cB, mix);
      col[i * 3] = baseCol[i * 3] = cc.r; col[i * 3 + 1] = baseCol[i * 3 + 1] = cc.g; col[i * 3 + 2] = baseCol[i * 3 + 2] = cc.b;
      nodes.push(new THREE.Vector3(x, yy, z));
    }
    const pairs: number[] = [];
    for (let i = 0; i < N; i++) {
      const dists: { j: number; d: number }[] = [];
      for (let j = 0; j < N; j++) if (j !== i) dists.push({ j, d: nodes[i].distanceTo(nodes[j]) });
      dists.sort((a, b) => a.d - b.d);
      for (let k = 0; k < 3; k++) if (dists[k] && dists[k].j > i) pairs.push(i, dists[k].j);
    }
    const P = pairs.length / 2;

    const nodeGeo = new THREE.BufferGeometry();
    nodeGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    nodeGeo.setAttribute("color", new THREE.BufferAttribute(col, 3));
    const nodeMat = new THREE.PointsMaterial({ size: 0.7, map: sprite, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true });
    const points = new THREE.Points(nodeGeo, nodeMat);

    const linePos = new Float32Array(P * 2 * 3);
    const lineCol = new Float32Array(P * 2 * 3);
    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute("position", new THREE.BufferAttribute(linePos, 3));
    lineGeo.setAttribute("color", new THREE.BufferAttribute(lineCol, 3));
    const lineMat = new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.28, blending: THREE.AdditiveBlending, depthWrite: false });
    const lines = new THREE.LineSegments(lineGeo, lineMat);

    const group = new THREE.Group();
    group.add(points, lines);
    scene.add(group);

    let pulseAt = -100;
    const pulse = new THREE.Vector3();
    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    const onClick = (e: MouseEvent) => {
      const r = canvas.getBoundingClientRect();
      ndc.x = ((e.clientX - r.left) / r.width) * 2 - 1;
      ndc.y = -((e.clientY - r.top) / r.height) * 2 + 1;
      raycaster.setFromCamera(ndc, camera);
      const hit = new THREE.Vector3();
      if (raycaster.ray.intersectPlane(plane, hit)) { pulse.copy(hit).applyMatrix4(new THREE.Matrix4().copy(group.matrixWorld).invert()); pulseAt = clock.getElapsedTime(); }
    };
    canvas.addEventListener("click", onClick);

    const resize = () => {
      const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1;
      renderer.setSize(w, h, false);
      camera.aspect = w / h; camera.updateProjectionMatrix();
      if (w > 768) camera.setViewOffset(w, h, w * -0.5, 0, w, h); else camera.clearViewOffset();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const clock = new THREE.Clock();
    const white = new THREE.Color(0xffffff);
    let raf = 0;
    const tick = () => {
      const t = clock.getElapsedTime();
      group.rotation.y = t * 0.06;
      const p = nodeGeo.attributes.position.array as Float32Array;
      const cc = nodeGeo.attributes.color.array as Float32Array;
      const wave = (t - pulseAt) * 9;
      const active = t - pulseAt < 3;
      for (let i = 0; i < N; i++) {
        const ix = i * 3;
        const n = Math.sin(t * 0.8 + i) * 0.15;
        p[ix] = base[ix] + n; p[ix + 1] = base[ix + 1] + Math.cos(t * 0.7 + i) * 0.15; p[ix + 2] = base[ix + 2] + n;
        let heat = 0;
        if (active) {
          const dx = p[ix] - pulse.x, dy = p[ix + 1] - pulse.y, dz = p[ix + 2] - pulse.z;
          const d = Math.sqrt(dx * dx + dy * dy + dz * dz);
          heat = Math.exp(-((d - wave) * (d - wave)) / 8) * Math.max(0, 1 - (t - pulseAt) / 3);
        }
        cc[ix] = baseCol[ix] + (white.r - baseCol[ix]) * heat;
        cc[ix + 1] = baseCol[ix + 1] + (white.g - baseCol[ix + 1]) * heat;
        cc[ix + 2] = baseCol[ix + 2] + (white.b - baseCol[ix + 2]) * heat;
      }
      nodeGeo.attributes.position.needsUpdate = true;
      nodeGeo.attributes.color.needsUpdate = true;
      const lp = lineGeo.attributes.position.array as Float32Array;
      const lc = lineGeo.attributes.color.array as Float32Array;
      for (let k = 0; k < P; k++) {
        const a = pairs[k * 2] * 3, b = pairs[k * 2 + 1] * 3, o = k * 6;
        lp[o] = p[a]; lp[o + 1] = p[a + 1]; lp[o + 2] = p[a + 2];
        lp[o + 3] = p[b]; lp[o + 4] = p[b + 1]; lp[o + 5] = p[b + 2];
        lc[o] = cc[a]; lc[o + 1] = cc[a + 1]; lc[o + 2] = cc[a + 2];
        lc[o + 3] = cc[b]; lc[o + 4] = cc[b + 1]; lc[o + 5] = cc[b + 2];
      }
      lineGeo.attributes.position.needsUpdate = true;
      lineGeo.attributes.color.needsUpdate = true;
      group.updateMatrixWorld();
      renderer.render(scene, camera);
      raf = requestAnimationFrame(tick);
    };
    tick();

    return () => {
      cancelAnimationFrame(raf); ro.disconnect(); canvas.removeEventListener("click", onClick);
      nodeGeo.dispose(); nodeMat.dispose(); lineGeo.dispose(); lineMat.dispose(); sprite.dispose(); renderer.dispose();
    };
  }, [accent1, accent2]);

  const glass: React.CSSProperties = { background: "rgba(255,255,255,0.05)", backdropFilter: "blur(12px)", WebkitBackdropFilter: "blur(12px)", border: "1px solid rgba(255,255,255,0.1)" };

  return (
    <section className="relative flex h-screen min-h-[600px] w-full items-center overflow-hidden" style={{ background: bg, color: fg }}>
      <canvas ref={canvasRef} className="absolute inset-0 z-0 h-full w-full opacity-85" />
      <div className="pointer-events-none absolute inset-0 z-0" style={{ background: \`linear-gradient(to right, \${bg}, \${bg}99 40%, transparent)\` }} />

      <div className="absolute inset-x-0 top-0 z-50 px-6">
        <div className={\`mx-auto flex max-w-7xl items-center justify-between rounded-2xl px-6 transition-all \${scrolled ? "py-3" : "py-4"}\`} style={{ ...glass, boxShadow: "0 8px 32px rgba(0,0,0,0.3)", marginTop: 16 }}>
          <div className="flex items-center gap-2">
            <span className="relative grid h-8 w-8 place-items-center rounded-full" style={{ background: \`linear-gradient(135deg, \${accent1}, \${accent2})\` }}>
              <span className="h-3 w-3 animate-pulse rounded-full bg-white" />
            </span>
            <span className="text-lg font-semibold tracking-wide">{logo}</span>
          </div>
          <nav className="hidden items-center gap-7 md:flex">
            {linkArr.map((l, i) => <a key={i} href="#" className="text-sm font-medium text-white/70 transition-colors hover:text-white">{l}</a>)}
          </nav>
          <button onClick={() => console.log("Button Clicked")} className="rounded-xl border border-white/20 bg-white/10 px-5 py-2 text-sm font-medium backdrop-blur-sm transition-all hover:bg-white/20">{navCta}</button>
        </div>
      </div>

      <div className="relative z-10 mx-auto flex w-full max-w-3xl flex-col items-center px-6 text-center md:mx-0 md:ml-[8%] md:items-start md:text-left">
        <span className="mb-6 inline-block rounded-full px-4 py-1.5 text-xs font-semibold uppercase tracking-wider" style={{ background: \`\${accent1}1a\`, border: \`1px solid \${accent1}4d\`, color: "#a5b4fc" }}>{pill}</span>
        <h1 className="mb-6 font-bold leading-tight tracking-tight drop-shadow-lg" style={{ fontSize: "clamp(2.75rem, 7vw, 4.5rem)", background: "linear-gradient(to bottom right, #ffffff, #ffffff, #a5b4fc)", WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>{headline}</h1>
        <p className="mb-10 max-w-2xl font-light leading-relaxed text-white/60 md:text-xl">{subheadline}</p>
        <div className="flex w-full flex-col justify-center gap-4 sm:w-auto sm:flex-row md:justify-start">
          <button onClick={() => console.log("Button Clicked")} className="rounded-full px-8 py-4 font-medium transition-all hover:-translate-y-0.5" style={{ background: \`linear-gradient(to right, \${accent1}, \${accent2})\`, boxShadow: \`0 10px 20px \${accent1}4d\` }}>{cta1}</button>
          <button onClick={() => console.log("Button Clicked")} className="rounded-full border border-white/10 bg-white/5 px-8 py-4 font-medium backdrop-blur-md transition-all hover:border-white/30 hover:bg-white/10">{cta2}</button>
        </div>
      </div>
    </section>
  );
}
`;

const fluxoHeroComponent = `"use client";
import { useEffect, useRef, useState } from "react";

const CHEVRON = (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ display: "inline", marginLeft: 4, opacity: 0.6 }}><path d="m6 9 6 6 6-6" /></svg>
);
const STAR = (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="#EAB308"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" /></svg>
);

interface FluxoHeroProps {
  logo?: string; links?: string; loginLabel?: string; navCta?: string;
  badgeTag?: string; badgeText?: string; title?: string; gradientWord?: string;
  subheadline?: string; cta1?: string; cta2?: string; trusted?: string;
  logos?: string; reviewText?: string;
  accent?: string; brand2?: string; bg?: string; fg?: string;
}

const TUBES_URL = "https://cdn.jsdelivr.net/npm/threejs-components@0.0.19/build/cursors/tubes1.min.js";

/** Premium dark SaaS hero: liquid-glass navbar + TubesCursor 3D background. */
export default function FluxoHero({
  logo = "Fluxo",
  links = "Features | Solutions | Pricing | Resources | Changelog",
  loginLabel = "Log in",
  navCta = "Start for free",
  badgeTag = "New",
  badgeText = "AI Assistant is now live →",
  title = "The all-in-one platform to scale your",
  gradientWord = "SaaS",
  subheadline = "Build, launch, and grow your SaaS faster with powerful tools, beautiful analytics, and AI that works for you.",
  cta1 = "Start for free →",
  cta2 = "Book a demo",
  trusted = "Trusted by 10,000+ teams worldwide",
  logos = "Linear | loom | Remix | raycast | tailwindcss",
  reviewText = "5.0/5 from 1,200+ reviews",
  accent = "#8b5cf6",
  brand2 = "#3b82f6",
  bg = "#030303",
  fg = "#ffffff",
}: FluxoHeroProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [open, setOpen] = useState(false);
  const linkArr = links.split("|").map((s) => s.trim()).filter(Boolean);
  const logoArr = logos.split("|").map((s) => s.trim()).filter(Boolean);
  const chevs = new Set(["Solutions", "Resources"]);
  const glass: React.CSSProperties = { background: "rgba(255,255,255,0.02)", backdropFilter: "blur(16px) saturate(180%)", WebkitBackdropFilter: "blur(16px) saturate(180%)", border: "1px solid rgba(255,255,255,0.08)" };
  const primaryBtn: React.CSSProperties = { background: \`linear-gradient(135deg, \${accent}, \${brand2})\`, color: "#fff" };
  const glassBtn: React.CSSProperties = { background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.1)", color: fg };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let inst: any;
    let alive = true;
    import(/* webpackIgnore: true */ TUBES_URL)
      .then((m: any) => {
        if (!alive) return;
        const T = m.TubesCursor || m.default;
        if (!T) return;
        inst = T(canvas, {
          tubes: {
            colors: ["#ff008a", "#8b5cf6", "#3b82f6", "#ffffff"],
            lights: { intensity: 50, colors: ["#ff008a", "#8b5cf6", "#3b82f6", "#ffffff"] },
          },
        });
      })
      .catch(() => {});
    return () => {
      alive = false;
      try { inst?.dispose?.(); inst?.destroy?.(); } catch (e) {}
    };
  }, []);

  return (
    <section className="relative flex min-h-screen w-full flex-col overflow-hidden px-4" style={{ background: bg, color: fg }}>
      <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 z-0 h-full w-full" />

      <div className="relative z-20 mx-auto mt-6 flex h-16 w-full max-w-[1200px] items-center justify-between rounded-[100px] px-6 md:h-20" style={glass}>
        <div className="flex items-center gap-2 font-bold text-lg">
          <span className="grid h-7 w-7 place-items-center rounded-md" style={{ background: \`linear-gradient(135deg, \${accent}, \${brand2})\` }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="#fff"><rect x="3" y="3" width="8" height="8" rx="2" /><rect x="13" y="3" width="8" height="8" rx="2" opacity="0.7" /><rect x="3" y="13" width="8" height="8" rx="2" opacity="0.7" /><rect x="13" y="13" width="8" height="8" rx="2" opacity="0.5" /></svg>
          </span>
          {logo}
        </div>
        <nav className="hidden items-center gap-7 text-sm lg:flex" style={{ color: "#a1a1aa" }}>
          {linkArr.map((l, i) => <a key={i} href="#" className="transition-colors hover:text-white">{l}{chevs.has(l) && CHEVRON}</a>)}
        </nav>
        <div className="hidden items-center gap-4 lg:flex">
          <a href="#" className="text-sm transition-colors hover:text-white" style={{ color: "#a1a1aa" }}>{loginLabel}</a>
          <button onClick={() => console.log("Button Clicked")} className="rounded-full px-5 py-2.5 text-sm font-semibold transition-transform hover:scale-105" style={primaryBtn}>{navCta}</button>
        </div>
        <button onClick={() => setOpen((o) => !o)} className="grid h-10 w-10 place-items-center rounded-full lg:hidden" style={glassBtn} aria-label="Menu">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M3 12h18M3 6h18M3 18h18" /></svg>
        </button>
      </div>

      {open && (
        <div className="relative z-20 mx-auto mt-3 w-full max-w-[1200px] rounded-2xl p-4 lg:hidden" style={glass}>
          <div className="flex flex-col gap-1">
            {linkArr.map((l, i) => <a key={i} href="#" className="rounded-lg px-3 py-2.5 text-sm transition-colors hover:bg-white/5" style={{ color: "#a1a1aa" }}>{l}</a>)}
          </div>
          <button onClick={() => console.log("Button Clicked")} className="mt-3 w-full rounded-full px-5 py-3 text-sm font-semibold" style={primaryBtn}>{navCta}</button>
        </div>
      )}

      <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-2 pb-16 pt-20 text-center">
        <div className="mb-8 inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.1)" }}>
          <span className="rounded-full px-2 py-0.5 text-xs font-semibold" style={{ background: accent, color: "#fff" }}>{badgeTag}</span>
          <span style={{ color: "#a1a1aa" }}>{badgeText}</span>
        </div>
        <h1 className="mx-auto max-w-4xl font-bold leading-[1.1]" style={{ fontSize: "clamp(2.2rem, 6vw, 4.5rem)" }}>
          {title}{" "}
          <span style={{ background: "linear-gradient(135deg, #60a5fa, #c084fc, #f472b6)", WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>{gradientWord}</span>
        </h1>
        <p className="mx-auto mt-6 max-w-[600px] text-lg md:text-xl" style={{ color: "#a1a1aa" }}>{subheadline}</p>
        <div className="mt-10 flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row">
          <button onClick={() => console.log("Button Clicked")} className="w-full max-w-[320px] rounded-full px-7 py-3.5 text-sm font-semibold transition-transform hover:scale-105 sm:w-auto" style={primaryBtn}>{cta1}</button>
          <button onClick={() => console.log("Button Clicked")} className="w-full max-w-[320px] rounded-full px-7 py-3.5 text-sm font-semibold transition-colors hover:bg-white/5 sm:w-auto" style={glassBtn}>{cta2}</button>
        </div>
      </div>

      <div className="relative z-10 mx-auto w-full max-w-[1200px] px-2 pb-20 pt-10 text-center" style={{ borderTop: "1px solid rgba(255,255,255,0.05)" }}>
        <p className="text-sm" style={{ color: "#71717a" }}>{trusted}</p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-8 lg:gap-12">
          {logoArr.map((l, i) => <span key={i} className="text-lg font-semibold opacity-60 transition-opacity hover:opacity-100" style={{ color: fg }}>{l}</span>)}
        </div>
        <div className="mt-8 flex flex-col items-center justify-center gap-2 sm:flex-row">
          <span className="flex gap-1">{[0, 1, 2, 3, 4].map((i) => <span key={i}>{STAR}</span>)}</span>
          <span className="text-sm" style={{ color: "#a1a1aa" }}>{reviewText}</span>
        </div>
      </div>
    </section>
  );
}
`;

const flowLinesComponent = `"use client";
import { useEffect, useRef } from "react";

const FLOW_PATTERNS: Record<string, { trails: number; size: number; spring: number; friction: number; dampening: number; tension: number; lineWidth: number }> = {
  silk: { trails: 80, size: 50, spring: 0.45, friction: 0.5, dampening: 0.025, tension: 0.99, lineWidth: 10 },
  web: { trails: 120, size: 30, spring: 0.5, friction: 0.5, dampening: 0.02, tension: 0.98, lineWidth: 6 },
  wisps: { trails: 40, size: 60, spring: 0.4, friction: 0.45, dampening: 0.03, tension: 0.995, lineWidth: 14 },
  neon: { trails: 100, size: 40, spring: 0.48, friction: 0.52, dampening: 0.022, tension: 0.985, lineWidth: 8 },
};
function hexHue(hex: string): number {
  const h = hex.replace("#", "");
  const r = parseInt(h.slice(0, 2) || "b3", 16) / 255, g = parseInt(h.slice(2, 4) || "80", 16) / 255, b = parseInt(h.slice(4, 6) || "ff", 16) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
  if (!d) return 270;
  let hue = 0;
  if (max === r) hue = ((g - b) / d) % 6; else if (max === g) hue = (b - r) / d + 2; else hue = (r - g) / d + 4;
  return Math.round(hue * 60 + 360) % 360;
}
export default function FlowLines({ pattern = "silk", rainbow = true, color = "#b380ff", bg = "#000000" }: { pattern?: string; rainbow?: boolean; color?: string; bg?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const E = FLOW_PATTERNS[pattern] || FLOW_PATTERNS.silk;
    const baseHue = hexHue(color);
    const pos = { x: canvas.clientWidth / 2, y: canvas.clientHeight / 2 };
    let lines: Line[] = [];
    let raf = 0, running = true, phase = Math.random() * Math.PI * 2;
    class Node { x = pos.x; y = pos.y; vx = 0; vy = 0; }
    class Line {
      spring: number; friction: number; nodes: Node[] = [];
      constructor(spring: number) {
        this.spring = spring + 0.1 * Math.random() - 0.05;
        this.friction = E.friction + 0.01 * Math.random() - 0.005;
        for (let i = 0; i < E.size; i++) { const n = new Node(); n.x = pos.x; n.y = pos.y; this.nodes.push(n); }
      }
      update() {
        let e = this.spring; const t0 = this.nodes[0];
        t0.vx += (pos.x - t0.x) * e; t0.vy += (pos.y - t0.y) * e;
        for (let i = 0, a = this.nodes.length; i < a; i++) {
          const t = this.nodes[i];
          if (i > 0) { const n = this.nodes[i - 1]; t.vx += (n.x - t.x) * e; t.vy += (n.y - t.y) * e; t.vx += n.vx * E.dampening; t.vy += n.vy * E.dampening; }
          t.vx *= this.friction; t.vy *= this.friction; t.x += t.vx; t.y += t.vy; e *= E.tension;
        }
      }
      draw() {
        let n = this.nodes[0].x, i = this.nodes[0].y, e, t;
        ctx!.beginPath(); ctx!.moveTo(n, i);
        let a = 1; const o = this.nodes.length - 2;
        for (; a < o; a++) { e = this.nodes[a]; t = this.nodes[a + 1]; n = 0.5 * (e.x + t.x); i = 0.5 * (e.y + t.y); ctx!.quadraticCurveTo(e.x, e.y, n, i); }
        e = this.nodes[a]; t = this.nodes[a + 1]; ctx!.quadraticCurveTo(e.x, e.y, t.x, t.y);
        ctx!.stroke(); ctx!.closePath();
      }
    }
    const build = () => { lines = []; for (let i = 0; i < E.trails; i++) lines.push(new Line(0.45 + (i / E.trails) * 0.025)); };
    const resize = () => { canvas.width = canvas.clientWidth || 1; canvas.height = canvas.clientHeight || 1; };
    const onMove = (ev: MouseEvent | TouchEvent) => { const r = canvas.getBoundingClientRect(); const src: any = "touches" in ev ? ev.touches[0] : ev; pos.x = src.clientX - r.left; pos.y = src.clientY - r.top; };
    const render = () => {
      if (!running) return;
      ctx.globalCompositeOperation = "source-over";
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.globalCompositeOperation = "lighter";
      phase += 0.0015;
      const hue = rainbow ? Math.round(285 + Math.sin(phase) * 85) : baseHue;
      ctx.strokeStyle = \`hsla(\${hue},100%,55%,\${rainbow ? 0.025 : 0.05})\`;
      ctx.lineWidth = E.lineWidth;
      for (const l of lines) { l.update(); l.draw(); }
      raf = requestAnimationFrame(render);
    };
    resize();
    build();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    window.addEventListener("mousemove", onMove);
    window.addEventListener("touchmove", onMove, { passive: true });
    render();
    return () => { running = false; cancelAnimationFrame(raf); ro.disconnect(); window.removeEventListener("mousemove", onMove); window.removeEventListener("touchmove", onMove); };
  }, [pattern, rainbow, color, bg]);
  return <canvas ref={ref} className="absolute inset-0 z-0 h-full w-full" style={{ background: bg }} />;
}
`;

const aetherFlowComponent = `"use client";
import { useEffect, useRef } from "react";

export default function AetherFlow({ color = "#bf80ff", bg = "#000000" }: { color?: string; bg?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const rgb = (() => { const h = color.replace("#", ""); return [parseInt(h.slice(0, 2) || "bf", 16), parseInt(h.slice(2, 4) || "80", 16), parseInt(h.slice(4, 6) || "ff", 16)]; })();
    const mouse = { x: null as number | null, y: null as number | null, radius: 200 };
    let particles: any[] = [];
    let raf = 0;
    class P {
      x: number; y: number; dx: number; dy: number; size: number;
      constructor(x: number, y: number, dx: number, dy: number, size: number) { this.x = x; this.y = y; this.dx = dx; this.dy = dy; this.size = size; }
      draw() { ctx!.beginPath(); ctx!.arc(this.x, this.y, this.size, 0, Math.PI * 2); ctx!.fillStyle = \`rgba(\${rgb[0]},\${rgb[1]},\${rgb[2]},0.8)\`; ctx!.fill(); }
      update() {
        if (this.x > canvas!.width || this.x < 0) this.dx = -this.dx;
        if (this.y > canvas!.height || this.y < 0) this.dy = -this.dy;
        if (mouse.x !== null && mouse.y !== null) {
          const ddx = mouse.x - this.x, ddy = mouse.y - this.y, dist = Math.sqrt(ddx * ddx + ddy * ddy);
          if (dist < mouse.radius + this.size) { const f = (mouse.radius - dist) / mouse.radius; this.x -= (ddx / dist) * f * 5; this.y -= (ddy / dist) * f * 5; }
        }
        this.x += this.dx; this.y += this.dy; this.draw();
      }
    }
    const init = () => {
      particles = [];
      const n = (canvas.height * canvas.width) / 9000;
      for (let i = 0; i < n; i++) { const size = Math.random() * 2 + 1; particles.push(new P(Math.random() * (canvas.width - size * 4) + size * 2, Math.random() * (canvas.height - size * 4) + size * 2, Math.random() * 0.4 - 0.2, Math.random() * 0.4 - 0.2, size)); }
    };
    const resize = () => { canvas.width = canvas.clientWidth || 1; canvas.height = canvas.clientHeight || 1; init(); };
    const connect = () => {
      for (let a = 0; a < particles.length; a++) {
        for (let b = a; b < particles.length; b++) {
          const d = (particles[a].x - particles[b].x) ** 2 + (particles[a].y - particles[b].y) ** 2;
          if (d < (canvas.width / 7) * (canvas.height / 7)) {
            const op = 1 - d / 20000;
            const dm = mouse.x !== null ? Math.hypot(particles[a].x - mouse.x, particles[a].y - (mouse.y ?? 0)) : Infinity;
            ctx.strokeStyle = mouse.x !== null && dm < mouse.radius ? \`rgba(255,255,255,\${op})\` : \`rgba(\${Math.min(255, rgb[0] + 40)},\${Math.min(255, rgb[1] + 40)},\${Math.min(255, rgb[2])},\${op})\`;
            ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(particles[a].x, particles[a].y); ctx.lineTo(particles[b].x, particles[b].y); ctx.stroke();
          }
        }
      }
    };
    const animate = () => { raf = requestAnimationFrame(animate); ctx.fillStyle = bg; ctx.fillRect(0, 0, canvas.width, canvas.height); for (const p of particles) p.update(); connect(); };
    const onMove = (e: MouseEvent) => { const r = canvas.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; };
    const onOut = () => { mouse.x = null; mouse.y = null; };
    resize();
    animate();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseout", onOut);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); window.removeEventListener("mousemove", onMove); window.removeEventListener("mouseout", onOut); };
  }, [color, bg]);
  return <canvas ref={ref} className="absolute inset-0 z-0 h-full w-full" />;
}
`;

const ballpitComponent = `"use client";
import { useEffect, useRef } from "react";
import {
  Clock, PerspectiveCamera, Scene, WebGLRenderer, SRGBColorSpace, MathUtils,
  Vector2, Vector3, MeshPhysicalMaterial, Color, Object3D, InstancedMesh,
  PMREMGenerator, SphereGeometry, AmbientLight, PointLight, ACESFilmicToneMapping,
  Raycaster, Plane,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

class X {
  cfg: any; ro?: ResizeObserver; io?: IntersectionObserver; raf = 0; clock = new Clock();
  state = { elapsed: 0, delta: 0 }; running = false; visible = false;
  canvas: HTMLCanvasElement; camera: PerspectiveCamera; scene: Scene; renderer: WebGLRenderer;
  size: any = { width: 0, height: 0, wWidth: 0, wHeight: 0, ratio: 0 };
  onBeforeRender: (s: { elapsed: number; delta: number }) => void = () => {};
  onAfterResize: (s: any) => void = () => {};
  constructor(cfg: any) {
    this.cfg = cfg; this.canvas = cfg.canvas;
    this.camera = new PerspectiveCamera(50, 1, 0.1, 100);
    this.scene = new Scene();
    this.renderer = new WebGLRenderer({ canvas: this.canvas, powerPreference: "high-performance", alpha: true, antialias: true });
    this.renderer.outputColorSpace = SRGBColorSpace;
    this.canvas.style.display = "block";
    const parent = this.canvas.parentNode as Element | null;
    if (parent) { this.ro = new ResizeObserver(() => this.resize()); this.ro.observe(parent); }
    this.io = new IntersectionObserver((e) => { this.running = e[0].isIntersecting; this.running ? this.start() : this.stop(); }, { threshold: 0 });
    this.io.observe(this.canvas);
    this.resize();
  }
  resize() {
    const parent = this.canvas.parentNode as HTMLElement | null;
    const w = parent ? parent.offsetWidth : window.innerWidth;
    const h = parent ? parent.offsetHeight : window.innerHeight;
    this.size.width = w; this.size.height = h; this.size.ratio = w / h;
    this.camera.aspect = this.size.ratio; this.camera.updateProjectionMatrix();
    const fovRad = (this.camera.fov * Math.PI) / 180;
    this.size.wHeight = 2 * Math.tan(fovRad / 2) * this.camera.position.z; this.size.wWidth = this.size.wHeight * this.camera.aspect;
    this.renderer.setSize(w, h); this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.onAfterResize(this.size);
  }
  start() { if (this.visible) return; this.visible = true; this.clock.start(); const f = () => { this.raf = requestAnimationFrame(f); this.state.delta = this.clock.getDelta(); this.state.elapsed += this.state.delta; this.onBeforeRender(this.state); this.renderer.render(this.scene, this.camera); }; f(); }
  stop() { if (this.visible) { cancelAnimationFrame(this.raf); this.visible = false; this.clock.stop(); } }
  dispose() { this.stop(); this.ro?.disconnect(); this.io?.disconnect(); this.scene.clear(); this.renderer.dispose(); }
}
class W {
  config: any; positionData: Float32Array; velocityData: Float32Array; sizeData: Float32Array; center = new Vector3();
  constructor(config: any) {
    this.config = config;
    this.positionData = new Float32Array(3 * config.count);
    this.velocityData = new Float32Array(3 * config.count);
    this.sizeData = new Float32Array(config.count);
    const { count, maxX, maxY, maxZ, size0, minSize, maxSize } = config;
    this.center.toArray(this.positionData, 0);
    for (let i = 1; i < count; i++) { const idx = 3 * i; this.positionData[idx] = MathUtils.randFloatSpread(2 * maxX); this.positionData[idx + 1] = MathUtils.randFloatSpread(2 * maxY); this.positionData[idx + 2] = MathUtils.randFloatSpread(2 * maxZ); }
    this.sizeData[0] = size0;
    for (let i = 1; i < count; i++) this.sizeData[i] = MathUtils.randFloat(minSize, maxSize);
  }
  update(d: { delta: number }) {
    const { config, center, positionData, sizeData, velocityData } = this;
    const start = config.controlSphere0 ? 1 : 0;
    if (config.controlSphere0) { new Vector3().fromArray(positionData, 0).lerp(center, 0.1).toArray(positionData, 0); new Vector3(0, 0, 0).toArray(velocityData, 0); }
    for (let i = start; i < config.count; i++) {
      const base = 3 * i;
      const pos = new Vector3().fromArray(positionData, base); const vel = new Vector3().fromArray(velocityData, base);
      vel.y -= d.delta * config.gravity * sizeData[i]; vel.multiplyScalar(config.friction); vel.clampLength(0, config.maxVelocity); pos.add(vel);
      for (let j = i + 1; j < config.count; j++) { const ob = 3 * j; const op = new Vector3().fromArray(positionData, ob); const diff = new Vector3().subVectors(op, pos); const dist = diff.length(); const sr = sizeData[i] + sizeData[j]; if (dist < sr) { const overlap = (sr - dist) * 0.5; diff.normalize(); pos.addScaledVector(diff, -overlap); op.addScaledVector(diff, overlap); pos.toArray(positionData, base); op.toArray(positionData, ob); } }
      if (Math.abs(pos.x) + sizeData[i] > config.maxX) { pos.x = Math.sign(pos.x) * (config.maxX - sizeData[i]); vel.x *= -config.wallBounce; }
      if (pos.y - sizeData[i] < -config.maxY) { pos.y = -config.maxY + sizeData[i]; vel.y *= -config.wallBounce; }
      if (Math.abs(pos.z) + sizeData[i] > config.maxZ) { pos.z = Math.sign(pos.z) * (config.maxZ - sizeData[i]); vel.z *= -config.wallBounce; }
      pos.toArray(positionData, base); vel.toArray(velocityData, base);
    }
  }
}
const U = new Object3D();
class Z extends InstancedMesh {
  config: any; physics: W; ambientLight: AmbientLight; light: PointLight;
  constructor(renderer: WebGLRenderer, params: any) {
    const pmrem = new PMREMGenerator(renderer); const env = pmrem.fromScene(new RoomEnvironment()).texture; pmrem.dispose();
    super(new SphereGeometry(1, 24, 24), new MeshPhysicalMaterial({ envMap: env, ...params.materialParams }), params.count);
    this.config = params; this.physics = new W(params);
    this.ambientLight = new AmbientLight(0xffffff, params.ambientIntensity); this.add(this.ambientLight);
    this.light = new PointLight(0xffffff, params.lightIntensity, 100, 1); this.add(this.light);
    const cols = (params.colors as string[]).map((c) => new Color(c));
    for (let i = 0; i < this.count; i++) this.setColorAt(i, cols[i % cols.length]);
    if (this.instanceColor) this.instanceColor.needsUpdate = true;
  }
  update(d: { delta: number }) {
    this.physics.update(d);
    for (let i = 0; i < this.count; i++) { U.position.fromArray(this.physics.positionData, 3 * i); U.scale.setScalar(this.physics.sizeData[i]); U.updateMatrix(); this.setMatrixAt(i, U.matrix); }
    this.instanceMatrix.needsUpdate = true;
    if (this.config.controlSphere0) this.light.position.fromArray(this.physics.positionData, 0);
  }
}
export default function Ballpit({ count = 120, colors = ["#E5E5E5", "#CCCCCC", "#B2B2B2"], gravity = 0.5, friction = 0.99, minSize = 0.4, maxSize = 0.9, lightIntensity = 4 }: { count?: number; colors?: string[]; gravity?: number; friction?: number; minSize?: number; maxSize?: number; lightIntensity?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const config = { count, colors, gravity, friction, minSize, maxSize, size0: 1, wallBounce: 0.2, maxVelocity: 0.1, maxX: 10, maxY: 10, maxZ: 10, controlSphere0: true, followCursor: true, lightIntensity, ambientIntensity: 1.5, materialParams: { metalness: 0.7, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.2 } };
    const three = new X({ canvas });
    three.renderer.toneMapping = ACESFilmicToneMapping;
    three.camera.position.set(0, 0, 20);
    const spheres = new Z(three.renderer, config);
    three.scene.add(spheres);
    const raycaster = new Raycaster();
    const plane = new Plane(new Vector3(0, 0, 1), 0);
    const hit = new Vector3();
    const pointer = new Vector2();
    const onMove = (e: PointerEvent) => { const r = canvas.getBoundingClientRect(); pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, -(((e.clientY - r.top) / r.height) * 2 - 1)); };
    window.addEventListener("pointermove", onMove);
    three.onBeforeRender = (d) => { raycaster.setFromCamera(pointer, three.camera); if (raycaster.ray.intersectPlane(plane, hit)) spheres.physics.center.copy(hit); spheres.update(d); };
    three.onAfterResize = (s) => { spheres.physics.config.maxX = s.wWidth / 2; spheres.physics.config.maxY = s.wHeight / 2; spheres.physics.config.maxZ = s.wWidth / 4; };
    return () => { window.removeEventListener("pointermove", onMove); three.dispose(); };
  }, [count, gravity, friction, minSize, maxSize, lightIntensity, colors.join(",")]);
  return <canvas ref={ref} className="absolute inset-0 z-0 h-full w-full" />;
}
`;

const themeToggleHeroComponent = `"use client";
import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";

const SCOPED = ".tvh{--tvh-bg:#fafafa;--tvh-fg:#171717;--tvh-muted:#737373;--tvh-card:rgba(255,255,255,.75);--tvh-border:rgba(229,229,229,.8);--tvh-btnbg:#171717;--tvh-btnfg:#fff}.tvh.dark{--tvh-bg:#0a0a0a;--tvh-fg:#ffffff;--tvh-muted:#a3a3a3;--tvh-card:rgba(23,23,23,.75);--tvh-border:rgba(38,38,38,.8);--tvh-btnbg:#ffffff;--tvh-btnfg:#0a0a0a}";
const vtStyle = (gif: string, dur: string) =>
  \`:root{--tvh-expo:linear(0 0%,0.0085 31.26%,0.0167 40.94%,0.0289 48.86%,0.0471 55.92%,0.0717 61.99%,0.1038 67.32%,0.1443 72.07%,0.1989 76.7%,0.2659 80.89%,0.3465 84.71%,0.4419 88.22%,0.554 91.48%,0.6835 94.51%,0.8316 97.34%,1 100%)}::view-transition-group(root){animation-timing-function:var(--tvh-expo)}::view-transition-new(root){-webkit-mask:url('\${gif}') center / 0 no-repeat;mask:url('\${gif}') center / 0 no-repeat;animation:tvh-scale \${dur};animation-fill-mode:both}::view-transition-old(root){animation:tvh-scale \${dur};animation-fill-mode:both}@keyframes tvh-scale{0%{-webkit-mask-size:0;mask-size:0}10%{-webkit-mask-size:50vmax;mask-size:50vmax}90%{-webkit-mask-size:50vmax;mask-size:50vmax}100%{-webkit-mask-size:2000vmax;mask-size:2000vmax}}\` + SCOPED;

const SunIcon = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" /></svg>;
const MoonIcon = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" /></svg>;

export default function ThemeToggleHero({ brand, links, cta, headline, subtitle, footer, maskGif, duration, accent }: { brand: string; links: string[]; cta: string; headline: string; subtitle: string; footer: string; maskGif: string; duration: string; accent: string }) {
  const [dark, setDark] = useState(false);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const onDoc = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);
  const apply = (toDark: boolean) => {
    setOpen(false);
    if (toDark === dark) return;
    const run = () => flushSync(() => setDark(toDark));
    if (typeof document !== "undefined" && (document as any).startViewTransition) (document as any).startViewTransition(run);
    else setDark(toDark);
  };
  return (
    <section className={"tvh" + (dark ? " dark" : "") + " flex min-h-screen w-full flex-col justify-between p-6 transition-colors"} style={{ background: "var(--tvh-bg)", color: "var(--tvh-fg)" }}>
      <style>{vtStyle(maskGif, duration)}</style>
      <header className="mx-auto flex w-full max-w-7xl items-center justify-between rounded-full border px-8 py-3.5 shadow-sm backdrop-blur-md" style={{ borderColor: "var(--tvh-border)", background: "var(--tvh-card)" }}>
        <div className="flex cursor-pointer items-center gap-2">
          <div className="flex h-6 w-6 items-center justify-center rounded-lg text-sm font-bold text-white shadow-md" style={{ background: accent }}>{brand.charAt(0) || "U"}</div>
          <span className="font-semibold tracking-tight">{brand}<span style={{ color: accent }}>.</span></span>
        </div>
        <nav className="hidden items-center gap-8 md:flex">
          {links.map((l, i) => <a key={i} href="#" className="text-sm font-medium transition-colors hover:opacity-100" style={{ color: "var(--tvh-muted)" }}>{l}</a>)}
        </nav>
        <div className="flex items-center gap-4">
          <div className="relative inline-block text-left" ref={ref}>
            <button onClick={() => setOpen(!open)} aria-label="Toggle theme" className="flex h-9 w-9 items-center justify-center rounded-full border shadow-sm transition-all" style={{ borderColor: "var(--tvh-border)", background: "var(--tvh-bg)", color: "var(--tvh-fg)" }}>
              {dark ? <MoonIcon /> : <SunIcon />}
            </button>
            {open && (
              <div className="absolute right-0 z-[100] mt-2 w-32 origin-top-right rounded-lg border p-1 shadow-lg" style={{ borderColor: "var(--tvh-border)", background: "var(--tvh-bg)" }}>
                <button onClick={() => apply(false)} className="flex w-full items-center rounded-md px-3 py-2 text-sm" style={{ background: !dark ? "var(--tvh-card)" : "transparent", color: "var(--tvh-fg)" }}>Light</button>
                <button onClick={() => apply(true)} className="flex w-full items-center rounded-md px-3 py-2 text-sm" style={{ background: dark ? "var(--tvh-card)" : "transparent", color: "var(--tvh-fg)" }}>Dark</button>
              </div>
            )}
          </div>
          <button className="hidden items-center justify-center rounded-full px-5 py-2 text-xs font-semibold shadow-sm transition-all sm:inline-flex" style={{ background: "var(--tvh-btnbg)", color: "var(--tvh-btnfg)" }}>{cta}</button>
        </div>
      </header>
      <div className="mx-auto flex max-w-4xl flex-1 flex-col items-center justify-center px-4 py-12 text-center">
        <h1 className="text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl md:text-6xl">{headline}</h1>
        <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed sm:text-lg" style={{ color: "var(--tvh-muted)" }}>{subtitle}</p>
      </div>
      <div className="w-full py-4 text-center text-xs" style={{ color: "var(--tvh-muted)" }}>{footer}</div>
    </section>
  );
}
`;

const marqueeHeroComponent = `"use client";
import { motion } from "framer-motion";

const FADE = { hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 100, damping: 20 } } } as const;

export default function MarqueeHero({ tagline, title, description, cta, images, bg, fg, muted, border, accent }: { tagline: string; title: string; description: string; cta: string; images: string[]; bg: string; fg: string; muted: string; border: string; accent: string }) {
  const lines = title.split("\\n");
  const loop = [...images, ...images];
  return (
    <section className="relative flex h-screen w-full flex-col items-center justify-center overflow-hidden px-4 text-center" style={{ background: bg }}>
      <div className="z-10 flex flex-col items-center">
        <motion.div initial="hidden" animate="show" variants={FADE} className="mb-4 inline-block rounded-full border px-4 py-1.5 text-sm font-medium backdrop-blur-sm" style={{ borderColor: border, background: \`color-mix(in srgb, \${fg} 6%, transparent)\`, color: muted }}>{tagline}</motion.div>
        <motion.h1 initial="hidden" animate="show" variants={{ hidden: {}, show: { transition: { staggerChildren: 0.1 } } }} className="text-5xl font-bold tracking-tighter md:text-7xl" style={{ color: fg }}>
          {lines.map((line, li) => (
            <span key={li} className="block">
              {line.split(" ").map((w, i) => <motion.span key={i} variants={FADE} className="inline-block">{w}&nbsp;</motion.span>)}
            </span>
          ))}
        </motion.h1>
        <motion.p initial="hidden" animate="show" variants={FADE} transition={{ delay: 0.5 }} className="mt-6 max-w-xl text-lg" style={{ color: muted }}>{description}</motion.p>
        <motion.div initial="hidden" animate="show" variants={FADE} transition={{ delay: 0.6 }}>
          <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="mt-8 rounded-full px-8 py-3 font-semibold text-white shadow-lg transition-colors" style={{ background: accent }}>{cta}</motion.button>
        </motion.div>
      </div>
      <div className="absolute bottom-0 left-0 h-1/3 w-full md:h-2/5" style={{ WebkitMaskImage: "linear-gradient(to bottom,transparent,black 20%,black 80%,transparent)", maskImage: "linear-gradient(to bottom,transparent,black 20%,black 80%,transparent)" }}>
        <motion.div className="flex gap-4" animate={{ x: ["-100%", "0%"] }} transition={{ ease: "linear", duration: 40, repeat: Infinity }}>
          {loop.map((src, i) => (
            <div key={i} className="relative aspect-[3/4] h-48 flex-shrink-0 md:h-64" style={{ rotate: \`\${i % 2 === 0 ? -2 : 5}deg\` }}>
              <img src={src} alt="" className="h-full w-full rounded-2xl object-cover shadow-md" />
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
`;

const progressiveHeroComponent = `"use client";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";

const ArrowR = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>;
const Phone = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" /></svg>;

export default function ProgressiveHero({ video, topLabel, prefix, words, description, cta, accent, accent2 }: { video: string; topLabel: string; prefix: string; words: string[]; description: string; cta: string; accent: string; accent2: string }) {
  const list = words.length ? words : ["vivid"];
  const [i, setI] = useState(0);
  useEffect(() => { const t = setTimeout(() => setI(i === list.length - 1 ? 0 : i + 1), 2000); return () => clearTimeout(t); }, [i, list.length]);
  return (
    <section className="relative min-h-screen w-full overflow-hidden bg-black font-sans">
      <video className="absolute inset-0 z-0 h-full w-full object-cover" src={video} autoPlay loop muted playsInline />
      <div className="absolute inset-0 z-10 bg-black/80" />
      <div className="relative z-20 flex min-h-screen w-full flex-col items-center justify-center gap-8 px-4 py-20 text-center">
        <button className="inline-flex items-center gap-3 rounded-md border px-4 py-2 text-sm font-semibold shadow-md" style={{ background: "rgba(0,0,0,0.7)", borderColor: accent, color: accent2, boxShadow: \`0 4px 14px \${accent}44\` }}>
          {topLabel} <ArrowR />
        </button>
        <div className="flex flex-col gap-4">
          <h1 className="max-w-2xl text-5xl font-extrabold tracking-tight md:text-7xl" style={{ color: accent }}>
            <span className="font-extrabold">{prefix}</span>
            <span className="relative flex w-full justify-center overflow-hidden text-center md:pb-4 md:pt-1">
              &nbsp;
              {list.map((w, idx) => (
                <motion.span key={idx} className="absolute font-extrabold" style={{ color: accent2 }}
                  initial={{ opacity: 0, y: -100 }} transition={{ type: "spring", stiffness: 50 }}
                  animate={i === idx ? { y: 0, opacity: 1 } : { y: i > idx ? -150 : 150, opacity: 0 }}>
                  {w}
                </motion.span>
              ))}
            </span>
          </h1>
          <p className="mx-auto max-w-2xl text-lg leading-relaxed tracking-tight md:text-xl" style={{ color: \`color-mix(in srgb, \${accent2} 55%, white)\` }}>{description}</p>
        </div>
        <button className="inline-flex items-center gap-3 rounded-md border px-10 py-3 text-lg font-semibold shadow-md" style={{ borderColor: accent, color: accent2, boxShadow: \`0 4px 14px \${accent}44\` }}>
          {cta} <Phone />
        </button>
      </div>
    </section>
  );
}
`;

const heroOdysseyComponent = `"use client";
import { useEffect, useRef, useState } from "react";

const VERT = "attribute vec2 aPosition; void main(){ gl_Position = vec4(aPosition, 0.0, 1.0); }";
const FRAG = \`precision mediump float;
uniform vec2 iResolution; uniform float iTime; uniform float uHue; uniform float uXOffset; uniform float uSpeed; uniform float uIntensity; uniform float uSize;
#define OCTAVE_COUNT 10
vec3 hsv2rgb(vec3 c){ vec3 rgb = clamp(abs(mod(c.x*6.0+vec3(0.0,4.0,2.0),6.0)-3.0)-1.0,0.0,1.0); return c.z*mix(vec3(1.0),rgb,c.y); }
float hash11(float p){ p=fract(p*.1031); p*=p+33.33; p*=p+p; return fract(p); }
float hash12(vec2 p){ vec3 p3=fract(vec3(p.xyx)*.1031); p3+=dot(p3,p3.yzx+33.33); return fract((p3.x+p3.y)*p3.z); }
mat2 rotate2d(float t){ float c=cos(t),s=sin(t); return mat2(c,-s,s,c); }
float noise(vec2 p){ vec2 ip=floor(p),fp=fract(p); float a=hash12(ip),b=hash12(ip+vec2(1.0,0.0)),c=hash12(ip+vec2(0.0,1.0)),d=hash12(ip+vec2(1.0,1.0)); vec2 t=smoothstep(0.0,1.0,fp); return mix(mix(a,b,t.x),mix(c,d,t.x),t.y); }
float fbm(vec2 p){ float value=0.0,amplitude=0.5; for(int i=0;i<OCTAVE_COUNT;++i){ value+=amplitude*noise(p); p*=rotate2d(0.45); p*=2.0; amplitude*=0.5; } return value; }
void mainImage(out vec4 fragColor, in vec2 fragCoord){
  vec2 uv = fragCoord/iResolution.xy; uv = 2.0*uv-1.0; uv.x *= iResolution.x/iResolution.y; uv.x += uXOffset;
  uv += 2.0*fbm(uv*uSize+0.8*iTime*uSpeed)-1.0;
  float dist = abs(uv.x);
  vec3 baseColor = hsv2rgb(vec3(uHue/360.0,0.7,0.8));
  vec3 col = baseColor*pow(mix(0.0,0.07,hash11(iTime*uSpeed))/dist,1.0)*uIntensity;
  fragColor = vec4(col,1.0);
}
void main(){ mainImage(gl_FragColor, gl_FragCoord.xy); }\`;

function Lightning({ hue }: { hue: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl");
    if (!gl) return;
    const resize = () => { canvas.width = canvas.clientWidth; canvas.height = canvas.clientHeight; };
    resize();
    window.addEventListener("resize", resize);
    const compile = (src: string, type: number) => { const sh = gl.createShader(type)!; gl.shaderSource(sh, src); gl.compileShader(sh); return sh; };
    const program = gl.createProgram()!;
    gl.attachShader(program, compile(VERT, gl.VERTEX_SHADER));
    gl.attachShader(program, compile(FRAG, gl.FRAGMENT_SHADER));
    gl.linkProgram(program);
    gl.useProgram(program);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(program, "aPosition");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
    const uRes = gl.getUniformLocation(program, "iResolution"), uTime = gl.getUniformLocation(program, "iTime"), uHue = gl.getUniformLocation(program, "uHue"), uX = gl.getUniformLocation(program, "uXOffset"), uSpeed = gl.getUniformLocation(program, "uSpeed"), uInt = gl.getUniformLocation(program, "uIntensity"), uSize = gl.getUniformLocation(program, "uSize");
    const t0 = performance.now();
    let raf = 0;
    const render = () => {
      resize();
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, (performance.now() - t0) / 1000);
      gl.uniform1f(uHue, hue); gl.uniform1f(uX, 0); gl.uniform1f(uSpeed, 1.6); gl.uniform1f(uInt, 0.6); gl.uniform1f(uSize, 2);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      raf = requestAnimationFrame(render);
    };
    raf = requestAnimationFrame(render);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); };
  }, [hue]);
  return <canvas ref={canvasRef} className="relative h-full w-full" />;
}

const POSITIONS = ["left-0 sm:left-10 top-40", "left-1/4 top-24", "right-1/4 top-24", "right-0 sm:right-10 top-40"];

export default function HeroOdyssey({ eyebrow, title, subtitle, description, cta, hue: initialHue, features }: { eyebrow: string; title: string; subtitle: string; description: string; cta: string; hue: number; features: { name: string; value: string }[] }) {
  const [hue, setHue] = useState(initialHue);
  return (
    <div className="relative w-full overflow-hidden bg-black text-white">
      <div className="relative z-20 mx-auto min-h-screen max-w-7xl px-4 py-6 sm:px-8">
        <div className="relative top-[30%] w-full">
          {features.slice(0, 4).map((f, i) => (
            <div key={i} className={"absolute z-10 group transition-all duration-300 hover:scale-110 " + POSITIONS[i]}>
              <div className="flex items-center gap-2">
                <div className="relative"><div className="h-2 w-2 rounded-full bg-white" /><div className="absolute -inset-1 rounded-full bg-white/20 opacity-70 blur-sm" /></div>
                <div className="relative text-white"><div className="font-medium">{f.name}</div><div className="text-sm text-white/70">{f.value}</div></div>
              </div>
            </div>
          ))}
        </div>
        <div className="relative z-30 mx-auto flex max-w-4xl flex-col items-center text-center">
          <div className="mb-4 flex flex-col items-center">
            <label className="mb-1 text-xs text-gray-400">Hue {hue}°</label>
            <input type="range" min={0} max={360} value={hue} onChange={(e) => setHue(Number(e.target.value))} className="h-1 w-40 cursor-pointer accent-blue-500" />
          </div>
          <button className="group mb-6 flex items-center gap-2 rounded-full bg-white/5 px-4 py-2 text-sm backdrop-blur-sm transition-all hover:bg-white/10">
            <span>{eyebrow}</span>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="transition-transform group-hover:translate-x-1"><path d="M8 3L13 8L8 13M13 8H3" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
          <h1 className="mb-2 text-5xl font-light md:text-7xl">{title}</h1>
          <h2 className="bg-gradient-to-r from-gray-100 via-gray-200 to-gray-300 bg-clip-text pb-3 text-3xl font-light text-transparent md:text-5xl">{subtitle}</h2>
          <p className="mb-9 max-w-2xl text-gray-400">{description}</p>
          <button className="mt-24 rounded-full bg-white/10 px-8 py-3 backdrop-blur-sm transition-colors hover:bg-white/20">{cta}</button>
        </div>
      </div>
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-black/80" />
        <div className="absolute left-1/2 top-[55%] h-[800px] w-[800px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-b from-blue-500/20 to-purple-600/10 blur-3xl" />
        <div className="absolute left-1/2 top-0 h-full w-full -translate-x-1/2"><Lightning hue={hue} /></div>
        <div className="absolute left-1/2 top-[55%] z-10 h-[600px] w-[600px] -translate-x-1/2 rounded-full backdrop-blur-3xl" style={{ background: "radial-gradient(circle at 25% 90%, #1e386b 15%, #000000de 70%, #000000ed 100%)" }} />
      </div>
    </div>
  );
}
`;

const splineHeroComponent = `"use client";
import React, { useEffect } from "react";

const VIEWER_SRC = "https://unpkg.com/@splinetool/viewer@1.9.48/build/spline-viewer.js";

export default function SplineHero({ scene, title, subtitle }: { scene: string; title: string; subtitle: string }) {
  useEffect(() => {
    const id = "spline-viewer-script";
    if (!document.getElementById(id)) {
      const s = document.createElement("script");
      s.id = id;
      s.type = "module";
      s.src = VIEWER_SRC;
      document.head.appendChild(s);
    }
  }, []);
  return (
    <section className="relative min-h-screen w-full overflow-hidden bg-gray-900">
      <div className="absolute inset-0 z-0">
        {React.createElement("spline-viewer", { url: scene, style: { width: "100%", height: "100%", display: "block" } })}
      </div>
      <div className="pointer-events-none absolute inset-0 z-10 flex justify-center px-4 pt-24 md:pt-40">
        <div className="mx-auto w-full max-w-2xl text-center text-white drop-shadow-lg">
          <h1 className="text-2xl font-bold md:text-4xl lg:text-5xl">{title}</h1>
          {subtitle && <p className="mt-4 text-sm text-white/80 md:text-lg">{subtitle}</p>}
        </div>
      </div>
    </section>
  );
}
`;

const futuristicHeroComponent = `"use client";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

const VERT = "attribute vec3 position; void main(){ gl_Position = vec4(position, 1.0); }";
const FRAG = \`precision highp float;
uniform sampler2D uMap; uniform sampler2D uDepth;
uniform vec2 uResolution; uniform float uTime; uniform vec2 uPointer; uniform float uImageAspect;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
float noise(vec2 p){ vec2 i=floor(p), f=fract(p); float a=hash(i), b=hash(i+vec2(1.0,0.0)), c=hash(i+vec2(0.0,1.0)), d=hash(i+vec2(1.0,1.0)); vec2 u=f*f*(3.0-2.0*f); return mix(mix(a,b,u.x),mix(c,d,u.x),u.y); }
void main(){
  vec2 res = uResolution; vec2 uv = gl_FragCoord.xy / res;
  float ca = res.x / res.y; float ia = uImageAspect;
  vec2 c = uv - 0.5;
  if (ca > ia) c.x *= ca / ia; else c.y *= ia / ca;
  vec2 iuv = c + 0.5;
  if (iuv.x < 0.0 || iuv.x > 1.0 || iuv.y < 0.0 || iuv.y > 1.0) { gl_FragColor = vec4(0.0,0.0,0.0,1.0); return; }
  float depth = texture2D(uDepth, iuv).r;
  vec3 col = texture2D(uMap, iuv + depth * uPointer * 0.01).rgb;
  float progress = sin(uTime * 0.5) * 0.5 + 0.5;
  vec2 tUv = vec2(iuv.x * ia, iuv.y);
  float tiling = 120.0;
  vec2 tiledUv = mod(tUv * tiling, 2.0) - 1.0;
  float brightness = noise(tUv * tiling * 0.5);
  float dt = smoothstep(0.5, 0.49, length(tiledUv)) * brightness;
  float flow = 1.0 - smoothstep(0.0, 0.02, abs(depth - progress));
  vec3 mask = clamp(dt * flow * vec3(10.0, 0.0, 0.0), 0.0, 1.0);
  col = 1.0 - (1.0 - col) * (1.0 - mask);
  gl_FragColor = vec4(col, 1.0);
}\`;
const FH_CSS = "@keyframes fh-fadein{from{opacity:0;filter:blur(8px);transform:translateY(10px)}to{opacity:1;filter:blur(0);transform:none}}@keyframes fh-bounce{0%,100%{transform:translateY(0)}50%{transform:translateY(6px)}}.fh-word.fh-in,.fh-sub.fh-in{animation:fh-fadein .5s ease forwards}.fh-arrow{animation:fh-bounce 1.6s ease-in-out infinite}@media(prefers-reduced-motion:reduce){.fh-word,.fh-sub{opacity:1!important}.fh-arrow{animation:none}}";

function DepthCanvas({ colorImg, depthImg }: { colorImg: string; depthImg: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, -1);
    const blank = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1);
    blank.needsUpdate = true;
    const uniforms: any = { uMap: { value: blank }, uDepth: { value: blank }, uResolution: { value: new THREE.Vector2(1, 1) }, uTime: { value: 0 }, uPointer: { value: new THREE.Vector2(0, 0) }, uImageAspect: { value: 1 } };
    const pos = new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0]), 3);
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", pos);
    const material = new THREE.RawShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms, side: THREE.DoubleSide });
    scene.add(new THREE.Mesh(geometry, material));
    const loader = new THREE.TextureLoader();
    loader.setCrossOrigin("anonymous");
    loader.load(colorImg, (t) => { uniforms.uMap.value = t; if (t.image && t.image.width) uniforms.uImageAspect.value = t.image.width / t.image.height; });
    loader.load(depthImg, (t) => { uniforms.uDepth.value = t; });
    const onMove = (e: MouseEvent) => { const r = canvas.getBoundingClientRect(); uniforms.uPointer.value.set(((e.clientX - r.left) / r.width) * 2 - 1, -(((e.clientY - r.top) / r.height) * 2 - 1)); };
    window.addEventListener("mousemove", onMove);
    const resize = () => { const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1; renderer.setSize(w, h, false); uniforms.uResolution.value.set(renderer.domElement.width, renderer.domElement.height); };
    resize();
    let raf = 0;
    const animate = () => { uniforms.uTime.value += 0.03; renderer.render(scene, camera); raf = requestAnimationFrame(animate); };
    animate();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); window.removeEventListener("mousemove", onMove); geometry.dispose(); material.dispose(); renderer.dispose(); };
  }, [colorImg, depthImg]);
  return <canvas ref={canvasRef} className="absolute inset-0 block h-full w-full" />;
}

export default function FuturisticHero({ colorImg, depthImg, title, subtitle, cta }: { colorImg: string; depthImg: string; title: string; subtitle: string; cta: string }) {
  const words = title.split(" ");
  const [shown, setShown] = useState(0);
  const [subOn, setSubOn] = useState(false);
  useEffect(() => {
    if (shown < words.length) { const t = setTimeout(() => setShown((n) => n + 1), 500); return () => clearTimeout(t); }
    const t = setTimeout(() => setSubOn(true), 500); return () => clearTimeout(t);
  }, [shown, words.length]);
  return (
    <section className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-black">
      <style>{FH_CSS}</style>
      <DepthCanvas colorImg={colorImg} depthImg={depthImg} />
      <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center px-10 text-center uppercase">
        <div className="flex gap-2 overflow-hidden text-3xl font-extrabold text-white sm:gap-6 sm:text-6xl">
          {words.map((w, i) => <div key={i} className={i < shown ? "fh-word fh-in" : "fh-word"} style={{ opacity: i < shown ? undefined : 0, animationDelay: \`\${i * 0.13}s\` }}>{w}</div>)}
        </div>
        <div className={"mt-3 text-xs font-bold text-white sm:text-2xl " + (subOn ? "fh-sub fh-in" : "fh-sub")} style={{ opacity: subOn ? undefined : 0 }}>{subtitle}</div>
      </div>
      <button className="absolute bottom-8 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-1 text-xs font-semibold uppercase tracking-wide text-white/80 hover:text-white">
        {cta}
        <span className="fh-arrow"><svg width="22" height="22" viewBox="0 0 22 22" fill="none"><path d="M11 5V17" stroke="white" strokeWidth="2" strokeLinecap="round" /><path d="M6 12L11 17L16 12" stroke="white" strokeWidth="2" strokeLinecap="round" /></svg></span>
      </button>
    </section>
  );
}
`;

const shaderLinesHeroComponent = `"use client";
import { useEffect, useRef } from "react";
import * as THREE from "three";

const VERT = "attribute vec3 position; void main(){ gl_Position = vec4(position, 1.0); }";
const FRAG = \`precision highp float;
uniform vec2 resolution; uniform float time;
float random(in float x){ return fract(sin(x)*1e4); }
void main(void){
  vec2 uv = (gl_FragCoord.xy * 2.0 - resolution.xy) / min(resolution.x, resolution.y);
  vec2 fMosaicScal = vec2(4.0, 2.0);
  vec2 vScreenSize = vec2(256.0, 256.0);
  uv.x = floor(uv.x * vScreenSize.x / fMosaicScal.x) / (vScreenSize.x / fMosaicScal.x);
  uv.y = floor(uv.y * vScreenSize.y / fMosaicScal.y) / (vScreenSize.y / fMosaicScal.y);
  float t = time * 0.06 + random(uv.x) * 0.4;
  float lineWidth = 0.0008;
  vec3 color = vec3(0.0);
  for(int j = 0; j < 3; j++){
    for(int i = 0; i < 5; i++){
      color[j] += lineWidth * float(i*i) / abs(fract(t - 0.01*float(j) + float(i)*0.01) * 1.0 - length(uv));
    }
  }
  gl_FragColor = vec4(color[2], color[1], color[0], 1.0);
}\`;

function ShaderLinesCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const renderer = new THREE.WebGLRenderer({ canvas });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, -1);
    const uniforms: any = { time: { value: 1.0 }, resolution: { value: new THREE.Vector2(1, 1) } };
    const pos = new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0]), 3);
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", pos);
    const material = new THREE.RawShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);
    const resize = () => { const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1; renderer.setSize(w, h, false); uniforms.resolution.value.set(renderer.domElement.width, renderer.domElement.height); };
    resize();
    let raf = 0;
    const animate = () => { uniforms.time.value += 0.05; renderer.render(scene, camera); raf = requestAnimationFrame(animate); };
    animate();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); geometry.dispose(); material.dispose(); renderer.dispose(); };
  }, []);
  return <canvas ref={canvasRef} className="absolute inset-0 block h-full w-full" />;
}

export default function ShaderLinesHero({ heading, subtitle, cta }: { heading: string; subtitle: string; cta: string }) {
  return (
    <section className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden bg-black px-4">
      <ShaderLinesCanvas />
      <div className="pointer-events-none relative z-10 flex flex-col items-center text-center">
        <span className="whitespace-pre-wrap text-5xl font-semibold leading-none tracking-tighter text-white sm:text-7xl">{heading}</span>
        {subtitle && <p className="mt-6 max-w-xl text-sm text-white/70 sm:text-base">{subtitle}</p>}
        {cta && <button className="pointer-events-auto mt-8 rounded-full bg-white px-8 py-3 text-sm font-semibold text-black transition-transform hover:scale-105">{cta}</button>}
      </div>
    </section>
  );
}
`;

const expandCardsComponent = `"use client";
import { useState } from "react";

export default function ExpandCards({ images, bg }: { images: string[]; bg: string }) {
  const [active, setActive] = useState(Math.min(3, Math.max(0, images.length - 1)));
  return (
    <section className="w-full py-12" style={{ background: bg }}>
      <div className="mx-auto max-w-6xl px-5">
        <div className="flex w-full items-center justify-start gap-1 overflow-x-auto md:justify-center">
          {images.map((src, i) => (
            <div key={i} onMouseEnter={() => setActive(i)} onClick={() => setActive(i)} className="relative shrink-0 cursor-pointer overflow-hidden rounded-3xl transition-all duration-500 ease-in-out" style={{ width: i === active ? "24rem" : "5rem", height: "24rem" }}>
              <img src={src} alt={\`Image \${i + 1}\`} className="h-full w-full object-cover" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
`;

const halideHeroComponent = `"use client";
import { useEffect, useRef } from "react";

const HALIDE_CSS = \`
.hl-body{position:relative;background:#0a0a0a;color:#e0e0e0;font-family:'Syncopate',sans-serif;overflow:hidden;height:100vh;width:100%;display:flex;align-items:center;justify-content:center}
.hl-grain{position:absolute;inset:0;pointer-events:none;z-index:100;opacity:0.15}
.hl-viewport{perspective:2000px;width:100%;height:100vh;display:flex;align-items:center;justify-content:center;overflow:hidden}
.hl-canvas{position:relative;width:min(800px,86vw);height:min(500px,54vh);transform-style:preserve-3d;transition:transform 0.8s cubic-bezier(0.16,1,0.3,1)}
.hl-layer{position:absolute;inset:0;border:1px solid rgba(224,224,224,0.1);background-size:cover;background-position:center;transition:transform 0.5s ease}
.hl-l1{filter:grayscale(1) contrast(1.2) brightness(0.5)}
.hl-l2{filter:grayscale(1) contrast(1.1) brightness(0.7);opacity:0.6;mix-blend-mode:screen}
.hl-l3{filter:grayscale(1) contrast(1.3) brightness(0.8);opacity:0.4;mix-blend-mode:overlay}
.hl-contours{position:absolute;width:200%;height:200%;top:-50%;left:-50%;background-image:repeating-radial-gradient(circle at 50% 50%,transparent 0,transparent 40px,rgba(255,255,255,0.05) 41px,transparent 42px);transform:translateZ(120px);pointer-events:none}
.hl-grid{position:absolute;inset:0;padding:2rem;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:auto 1fr auto;z-index:10;pointer-events:none}
@media(min-width:768px){.hl-grid{padding:4rem}}
.hl-title{grid-column:1 / -1;align-self:center;font-size:clamp(3rem,10vw,10rem);line-height:0.85;letter-spacing:-0.04em;mix-blend-mode:difference;margin:0}
.hl-cta{pointer-events:auto;background:#e0e0e0;color:#0a0a0a;padding:1rem 2rem;text-decoration:none;font-weight:700;clip-path:polygon(0 0,100% 0,100% 70%,85% 100%,0 100%);transition:0.3s}
.hl-cta:hover{background:var(--hl-accent,#ff3c00);transform:translateY(-5px)}
.hl-scroll{position:absolute;bottom:2rem;left:50%;width:1px;height:60px;background:linear-gradient(to bottom,#e0e0e0,transparent);animation:hl-flow 2s infinite ease-in-out}
@keyframes hl-flow{0%,100%{transform:scaleY(0);transform-origin:top}50%{transform:scaleY(1);transform-origin:top}51%{transform:scaleY(1);transform-origin:bottom}}
@media(prefers-reduced-motion:reduce){.hl-canvas,.hl-layer,.hl-scroll{transition:none!important;animation:none!important}}
\`;

export default function HalideHero({ img1, img2, img3, brand, coord1, coord2, title, archiveA, archiveB, cta, accent }: { img1: string; img2: string; img3: string; brand: string; coord1: string; coord2: string; title: string; archiveA: string; archiveB: string; cta: string; accent: string }) {
  const canvasRef = useRef<HTMLDivElement>(null);
  const layersRef = useRef<HTMLDivElement[]>([]);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const onMove = (e: MouseEvent) => {
      const x = (window.innerWidth / 2 - e.pageX) / 25;
      const y = (window.innerHeight / 2 - e.pageY) / 25;
      canvas.style.transform = \`rotateX(\${55 + y / 2}deg) rotateZ(\${-25 + x / 2}deg)\`;
      layersRef.current.forEach((layer, index) => {
        if (!layer) return;
        const depth = (index + 1) * 15;
        layer.style.transform = \`translateZ(\${depth}px) translate(\${x * (index + 1) * 0.2}px, \${y * (index + 1) * 0.2}px)\`;
      });
    };
    canvas.style.opacity = "0";
    canvas.style.transform = "rotateX(90deg) rotateZ(0deg) scale(0.8)";
    const to = setTimeout(() => { canvas.style.transition = "all 2.5s cubic-bezier(0.16,1,0.3,1)"; canvas.style.opacity = "1"; canvas.style.transform = "rotateX(55deg) rotateZ(-25deg) scale(1)"; }, 300);
    window.addEventListener("mousemove", onMove);
    return () => { window.removeEventListener("mousemove", onMove); clearTimeout(to); };
  }, []);
  const titleLines = title.split("\\n");
  return (
    <section className="hl-body" style={{ ["--hl-accent" as any]: accent }}>
      <style>{HALIDE_CSS}</style>
      <svg style={{ position: "absolute", width: 0, height: 0 }} aria-hidden><filter id="hl-grain"><feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves={3} /><feColorMatrix type="saturate" values="0" /></filter></svg>
      <div className="hl-grain" style={{ filter: "url(#hl-grain)" }} />
      <div className="hl-grid">
        <div style={{ fontWeight: 700 }}>{brand}</div>
        <div style={{ textAlign: "right", fontFamily: "monospace", color: accent, fontSize: "0.7rem" }}><div>{coord1}</div><div>{coord2}</div></div>
        <h1 className="hl-title">{titleLines.map((l, i) => <span key={i}>{l}{i < titleLines.length - 1 && <br />}</span>)}</h1>
        <div style={{ gridColumn: "1 / -1", display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: "1rem", flexWrap: "wrap" }}>
          <div style={{ fontFamily: "monospace", fontSize: "0.75rem" }}><p>{archiveA}</p><p>{archiveB}</p></div>
          <a href="#" className="hl-cta">{cta}</a>
        </div>
      </div>
      <div className="hl-viewport">
        <div className="hl-canvas" ref={canvasRef}>
          <div className="hl-layer hl-l1" ref={(el) => { if (el) layersRef.current[0] = el; }} style={{ backgroundImage: \`url('\${img1}')\` }} />
          <div className="hl-layer hl-l2" ref={(el) => { if (el) layersRef.current[1] = el; }} style={{ backgroundImage: \`url('\${img2}')\` }} />
          <div className="hl-layer hl-l3" ref={(el) => { if (el) layersRef.current[2] = el; }} style={{ backgroundImage: \`url('\${img3}')\` }} />
          <div className="hl-contours" />
        </div>
      </div>
      <div className="hl-scroll" />
    </section>
  );
}
`;

const zoomParallaxComponent = `"use client";
import { useEffect, useRef } from "react";

interface ZoomImage { src: string; alt?: string }
const SCALES = [4, 5, 6, 5, 6, 8, 9];
const OFFSETS: Record<number, string> = {
  1: "[&>div]:!-top-[30vh] [&>div]:!left-[5vw] [&>div]:!h-[30vh] [&>div]:!w-[35vw]",
  2: "[&>div]:!-top-[10vh] [&>div]:!-left-[25vw] [&>div]:!h-[45vh] [&>div]:!w-[20vw]",
  3: "[&>div]:!left-[27.5vw] [&>div]:!h-[25vh] [&>div]:!w-[25vw]",
  4: "[&>div]:!top-[27.5vh] [&>div]:!left-[5vw] [&>div]:!h-[25vh] [&>div]:!w-[20vw]",
  5: "[&>div]:!top-[27.5vh] [&>div]:!-left-[22.5vw] [&>div]:!h-[25vh] [&>div]:!w-[30vw]",
  6: "[&>div]:!top-[22.5vh] [&>div]:!left-[25vw] [&>div]:!h-[15vh] [&>div]:!w-[15vw]",
};

export default function ZoomParallax({ images, heading }: { images: ZoomImage[]; heading?: string }) {
  const container = useRef<HTMLDivElement>(null);
  const items = useRef<HTMLDivElement[]>([]);
  useEffect(() => {
    let raf = 0;
    const loop = () => {
      const el = container.current;
      if (el) {
        const rect = el.getBoundingClientRect();
        const vh = window.innerHeight || 1;
        const dist = rect.height - vh;
        const p = dist > 0 ? Math.min(1, Math.max(0, -rect.top / dist)) : 0;
        items.current.forEach((it, i) => { if (it) it.style.transform = \`scale(\${(1 + p * (SCALES[i % SCALES.length] - 1)).toFixed(3)})\`; });
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);
  return (
    <section className="relative w-full">
      {heading && <div className="flex h-[50vh] items-center justify-center px-6"><h2 className="text-center text-3xl font-bold sm:text-4xl">{heading}</h2></div>}
      <div ref={container} className="relative h-[300vh]">
        <div className="sticky top-0 h-screen overflow-hidden">
          {images.slice(0, 7).map(({ src, alt }, index) => (
            <div key={index} ref={(el) => { if (el) items.current[index] = el; }} style={{ willChange: "transform" }} className={\`absolute top-0 flex h-full w-full items-center justify-center \${OFFSETS[index] || ""}\`}>
              <div className="relative h-[25vh] w-[25vw]">
                <img src={src || "/placeholder.svg"} alt={alt || \`Parallax image \${index + 1}\`} className="h-full w-full object-cover" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
`;

function pageSceneComponent(scene: NonNullable<Project["scene"]>): string {
  const render =
    scene.type === "object"
      ? `<GlobalObject shape=${JSON.stringify(scene.shape)} shading=${JSON.stringify(scene.shading)} color=${JSON.stringify(scene.color)} />`
      : scene.type === "particles"
      ? `<ParticleField count={${scene.count}} color=${JSON.stringify(scene.color)} spread={16} />`
      : scene.type === "image"
      ? `<div className="h-full w-full bg-cover bg-center" style={{ backgroundImage: "url(${scene.image ?? ""})" }} />`
      : `<ShaderBackground preset=${JSON.stringify(scene.preset)} color=${JSON.stringify(scene.color)} />`;
  const imp =
    scene.type === "object"
      ? `import GlobalObject from "@/components/three/GlobalObject";`
      : scene.type === "particles"
      ? `import ParticleField from "@/components/three/ParticleField";`
      : scene.type === "image"
      ? ``
      : `import ShaderBackground from "@/components/three/ShaderBackground";`;
  return `"use client";
${imp}

/** Page-wide 3D / shader backdrop. Use transparent section backgrounds to reveal it. */
export default function PageScene() {
  return (
    <div className="pointer-events-none fixed inset-0 z-0" style={{ opacity: ${scene.opacity} }}>
      <div className="relative h-full w-full">
        ${render}
      </div>
    </div>
  );
}
`;
}

const styleWrapComponent = `"use client";

type Treatment = { wrap: React.CSSProperties; overlay: "none" | "aurora" | "scanline" | "glass" };

function treatment(style: string, primary: string, foreground: string): Treatment {
  switch (style) {
    case "glassmorphism": return { wrap: { borderRadius: 18, border: "1px solid " + foreground + "1f", background: foreground + "0a", backdropFilter: "blur(10px)", overflow: "hidden" }, overlay: "glass" };
    case "aurora": return { wrap: { borderRadius: 18, overflow: "hidden" }, overlay: "aurora" };
    case "cyberpunk": return { wrap: { border: "1px solid " + primary, boxShadow: "0 0 0 1px " + primary + "55, 0 0 34px -6px " + primary + ", inset 0 0 34px -20px " + primary, borderRadius: 6, overflow: "hidden" }, overlay: "scanline" };
    case "neo-brutalism": return { wrap: { border: "3px solid " + foreground, boxShadow: "10px 10px 0 0 " + foreground, borderRadius: 0, marginBottom: 14 }, overlay: "none" };
    case "clay": return { wrap: { borderRadius: 28, boxShadow: "inset 0 -10px 20px " + foreground + "14, 0 22px 55px -18px " + foreground + "66", overflow: "hidden" }, overlay: "none" };
    case "luxury": return { wrap: { fontFamily: '"Playfair Display", Georgia, serif', borderTop: "1px solid #caa15a66", borderBottom: "1px solid #caa15a66" }, overlay: "none" };
    case "glow": return { wrap: { borderRadius: 18, border: "1px solid " + primary + "55", boxShadow: "0 0 70px -14px " + primary, overflow: "hidden" }, overlay: "none" };
    default: return { wrap: {}, overlay: "none" };
  }
}

function Overlay({ kind, primary }: { kind: string; primary: string }) {
  if (kind === "aurora")
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-16 -left-10 h-72 w-72 rounded-full blur-3xl opacity-30 animate-aurora" style={{ background: primary }} />
        <div className="absolute -bottom-16 right-0 h-72 w-72 rounded-full blur-3xl opacity-25 animate-aurora" style={{ background: "#a78bfa", animationDelay: "-5s" }} />
      </div>
    );
  if (kind === "scanline")
    return <div className="pointer-events-none absolute inset-0 opacity-20" style={{ backgroundImage: "repeating-linear-gradient(0deg, " + primary + "22 0px, " + primary + "22 1px, transparent 2px, transparent 4px)" }} />;
  if (kind === "glass")
    return <div className="pointer-events-none absolute inset-0" style={{ background: "linear-gradient(135deg, rgba(255,255,255,0.10), rgba(255,255,255,0) 45%)" }} />;
  return null;
}

/** Applies a UI-style skin (glass, aurora, cyberpunk, neo-brutalism, …) to a section. */
export default function StyleWrap({ styleId, primary, foreground, children }: { styleId: string; primary: string; foreground: string; children: React.ReactNode }) {
  const t = treatment(styleId, primary, foreground);
  return (
    <div className="relative" style={t.wrap}>
      <Overlay kind={t.overlay} primary={primary} />
      <div className="relative">{children}</div>
    </div>
  );
}
`;

const fontLoaderComponent = (font: string) => {
  // Load the theme font PLUS the common families, so per-element font overrides
  // (Text/Heading elements can pick any of these) still render in the export.
  const families = Array.from(new Set([font, "Inter", "Inter Tight", "Sora", "Poppins", "Space Grotesk", "Manrope", "Playfair Display", "DM Sans", "Outfit", "Anton", "Urbanist", "Syncopate"]));
  const query = families.map((f) => `family=${encodeURIComponent(f).replace(/%20/g, "+")}${f === "Anton" ? "" : ":wght@300;400;500;600;700;800"}`).join("&");
  return `"use client";
import { useEffect } from "react";

/** Loads the site fonts from Google Fonts on the client. */
export default function FontLoader() {
  useEffect(() => {
    const id = "site-font";
    if (document.getElementById(id)) return;
    const link = document.createElement("link");
    link.id = id;
    link.rel = "stylesheet";
    link.href = "https://fonts.googleapis.com/css2?${query}&display=swap";
    document.head.appendChild(link);
  }, []);
  return null;
}`;
};

/**
 * Build the complete Next.js project as a path → content map.
 */
export function generateProject(project: Project): FileMap {
  const files: FileMap = {};
  const names = nameBlocks(project);
  const allBlocks = project.pages.flatMap((p) => p.blocks);
  const everyBlock = allBlocks.flatMap((b) => [b, ...(b.children ?? [])]);
  const scene = project.scene && project.scene.type !== "none" ? project.scene : null;

  const has = (type: string) => allBlocks.some((b) => b.type === type);
  const usesMesh = has("object3d") || has("hero-3d") || everyBlock.some((b) => b.type === "el-object3d");
  const usesGlobalObject = scene?.type === "object";
  const usesParticles = has("particles") || scene?.type === "particles";
  const usesShader = has("shader-bg") || has("hero-shader") || scene?.type === "shader";
  const usesMorph = has("particle-morph");
  const usesHorizontal = has("horizontal-scroll");
  const usesMosaic = has("bento-mosaic");
  const uses3d = usesMesh || usesGlobalObject || usesParticles || usesShader || usesMorph;
  const usesMotion = everyBlock.some((b) => {
    const m = readMotion(b.props);
    return !!m.anim || !!m.hover || !!m.scroll;
  });
  const usesStyleWrap = allBlocks.some((b) => !isPlainStyle((b.props._style as string) || project.theme.style));

  /* root config */
  files["package.json"] = packageJson(project);
  files["package-lock.json"] = packageLock(project);
  files["next.config.mjs"] = nextConfig;
  files["tsconfig.json"] = tsconfig;
  files["next-env.d.ts"] = nextEnv;
  files["postcss.config.js"] = postcssConfig;
  files["tailwind.config.ts"] = tailwindConfig(project.theme.primary);
  files[".eslintrc.json"] = eslintrc;
  files[".gitignore"] = gitignore;
  files["vercel.json"] = vercelJson;
  files["README.md"] = readme(project);
  files["DEPLOYMENT.md"] = deploymentDoc(project);

  /* app */
  files["app/layout.tsx"] = layoutFile(project);
  files["app/globals.css"] = globalsCss(project);

  for (const page of project.pages) {
    const path = page.slug ? `app/${page.slug}/page.tsx` : "app/page.tsx";
    files[path] = pageFile(page, names, project.scrollStory);
  }

  /* section components (deduped by name) */
  for (const page of project.pages) {
    const candidates = buildNav(page.blocks);
    for (const block of page.blocks) {
      const compName = names.get(block.id)!;
      const isNav = block.type === "navbar" || block.type === "navbar-vertical";
      const hide = ((block.props._navHide as string) || "").split("|").filter(Boolean);
      const nav = isNav ? candidates.filter((c) => !hide.includes(c.id)) : undefined;
      files[`components/sections/${compName}.tsx`] = sectionComponent(block, compName, project, nav);
    }
  }

  /* effects */
  if (project.effects.cursor !== "none") files["components/effects/Cursor.tsx"] = cursorComponent;
  if (project.effects.background !== "none") files["components/effects/AnimatedBackground.tsx"] = backgroundComponent;
  if (project.effects.scroll === "smooth-lenis") files["components/effects/SmoothScroll.tsx"] = smoothScrollComponent;
  if (project.themeToggle?.enabled) files["components/effects/ThemeToggle.tsx"] = themeToggleComponent;
  if (project.scrollStory?.enabled) files["components/effects/ScrollStory.tsx"] = scrollStoryComponent;

  /* motion + fonts */
  if (usesMotion) files["components/effects/Motion.tsx"] = motionComponent();
  if (usesStyleWrap) files["components/effects/StyleWrap.tsx"] = styleWrapComponent;
  files["components/effects/FontLoader.tsx"] = fontLoaderComponent(project.theme.font);
  if (usesHorizontal) files["components/effects/HorizontalScroll.tsx"] = horizontalScrollComponent;
  if (usesMosaic) files["components/effects/MosaicGrid.tsx"] = mosaicGridComponent;
  if (has("toonhub-hero")) files["components/effects/Carousel3D.tsx"] = carousel3DComponent;
  if (has("orbit-hero")) files["components/effects/OrbitHero.tsx"] = orbitHeroComponent;
  if (has("shader-hero")) files["components/effects/ShaderHero.tsx"] = shaderHeroComponent;
  if (has("hero-parallax")) files["components/effects/HeroParallax.tsx"] = heroParallaxComponent;
  if (has("testimonial-slider")) files["components/effects/TestimonialSlider.tsx"] = testimonialSliderComponent;
  if (has("halide-hero")) files["components/effects/HalideHero.tsx"] = halideHeroComponent;
  if (has("zoom-parallax")) files["components/effects/ZoomParallax.tsx"] = zoomParallaxComponent;
  if (has("expand-cards")) files["components/effects/ExpandCards.tsx"] = expandCardsComponent;
  if (has("shader-lines-hero")) files["components/effects/ShaderLinesHero.tsx"] = shaderLinesHeroComponent;
  if (has("futuristic-hero")) files["components/effects/FuturisticHero.tsx"] = futuristicHeroComponent;
  if (has("spline-hero")) files["components/effects/SplineHero.tsx"] = splineHeroComponent;
  if (has("hero-odyssey")) files["components/effects/HeroOdyssey.tsx"] = heroOdysseyComponent;
  if (has("progressive-hero")) files["components/effects/ProgressiveHero.tsx"] = progressiveHeroComponent;
  if (has("marquee-hero")) files["components/effects/MarqueeHero.tsx"] = marqueeHeroComponent;
  if (has("theme-toggle-hero")) files["components/effects/ThemeToggleHero.tsx"] = themeToggleHeroComponent;
  if (has("ballpit-hero")) files["components/effects/Ballpit.tsx"] = ballpitComponent;
  if (has("aether-hero")) files["components/effects/AetherFlow.tsx"] = aetherFlowComponent;
  if (has("flow-hero")) files["components/effects/FlowLines.tsx"] = flowLinesComponent;
  if (has("glsl-hills-hero")) files["components/effects/GLSLHillsHero.tsx"] = glslHillsHeroComponent;
  if (has("particle-hero")) files["components/effects/ParticleCanvas.tsx"] = particleCanvasComponent;
  if (has("zedian-hero")) files["components/effects/ZedianHero.tsx"] = zedianHeroComponent;
  if (has("eathan-hero")) files["components/effects/EathanHero.tsx"] = eathanHeroComponent;
  if (has("fluxo-hero")) files["components/effects/FluxoHero.tsx"] = fluxoHeroComponent;
  if (has("quantum-hero")) files["components/effects/QuantumHero.tsx"] = quantumHeroComponent;
  if (has("agency-hero")) files["components/effects/AgencyHero.tsx"] = agencyHeroComponent;
  if (has("cripton-hero")) files["components/effects/CriptonHero.tsx"] = criptonHeroComponent;
  if (has("matrix-hero")) files["components/effects/MatrixHero.tsx"] = matrixHeroComponent;
  if (has("alto-hero")) files["components/effects/AltoHero.tsx"] = altoHeroComponent;
  if (has("pine-hero")) files["components/effects/PineHero.tsx"] = pineHeroComponent;
  if (has("storm-scene")) files["components/effects/StormScene.tsx"] = stormSceneComponent;
  if (has("ocean-night")) files["components/effects/OceanNightHero.tsx"] = oceanNightHeroComponent;
  if (has("snow-scene")) files["components/effects/SnowScene.tsx"] = snowSceneComponent;
  if (has("under-ocean")) files["components/effects/UnderOcean.tsx"] = underOceanComponent;
  if (has("beach-scene")) files["components/effects/BeachScene.tsx"] = beachSceneComponent;
  if (has("leaf-drops")) files["components/effects/LeafDrops.tsx"] = leafDropsComponent;
  if (has("leaf-drops-side")) files["components/effects/LeafDropsSide.tsx"] = leafDropsSideComponent;
  if (has("campfire-scene")) files["components/effects/CampfireScene.tsx"] = campfireSceneComponent;
  if (has("firewall-scene")) files["components/effects/FireWallScene.tsx"] = fireWallSceneComponent;
  if (has("lava-scene")) files["components/effects/LavaScene.tsx"] = lavaSceneComponent;
  if (has("waterfall-scene")) files["components/effects/WaterfallScene.tsx"] = waterfallSceneComponent;
  if (has("sharingan-hero")) files["components/effects/SharinganHero.tsx"] = sharinganHeroComponent;
  if (has("sign-in-flow")) files["components/effects/SignInFlow.tsx"] = signInFlowComponent;
  if (has("saas-app")) files["components/effects/SaasApp.tsx"] = saasAppComponent;
  if (has("auth-signin") || has("auth-signin-split") || has("auth-signin-cover") || has("auth-signup")) files["components/effects/AuthForm.tsx"] = authFormComponent;
  if (has("saas-data-table")) files["components/effects/SaasDataTable.tsx"] = saasDataTableComponent;
  if (has("saas-dashboard")) files["components/effects/SaasDashboard.tsx"] = saasDashboardComponent;
  if (has("saas-chart")) files["components/effects/SaasChart.tsx"] = saasChartComponent;
  if (has("dashboard-collapsible")) files["components/effects/DashboardCollapsible.tsx"] = dashboardCollapsibleComponent;
  if (has("dashboard-analytics")) files["components/effects/DashboardAnalytics.tsx"] = dashboardAnalyticsComponent;
  if (has("dashboard-kanban")) files["components/effects/DashboardKanban.tsx"] = dashboardKanbanComponent;
  if (has("dashboard-finance")) files["components/effects/DashboardFinance.tsx"] = dashboardFinanceComponent;
  if (has("measured-hero")) files["components/effects/MeasuredHero.tsx"] = measuredHeroComponent;
  if (has("asme-hero")) files["components/effects/AsmeHero.tsx"] = asmeHeroComponent;
  if (has("asme-about")) files["components/effects/AsmeAbout.tsx"] = asmeAboutComponent;
  if (has("asme-featured")) files["components/effects/AsmeFeatured.tsx"] = asmeFeaturedComponent;
  if (has("asme-philosophy")) files["components/effects/AsmePhilosophy.tsx"] = asmePhilosophyComponent;
  if (has("asme-services")) files["components/effects/AsmeServices.tsx"] = asmeServicesComponent;
  if (has("kinetic-grid-hero")) files["components/effects/KineticGridHero.tsx"] = kineticGridHeroComponent;
  if (has("orbiting-globe-hero")) files["components/effects/OrbitingGlobeHero.tsx"] = orbitingGlobeHeroComponent;
  if (has("boomerang-hero")) files["components/effects/BoomerangHero.tsx"] = boomerangHeroComponent;
  if (has("jarvis-hero")) files["components/effects/JarvisHero.tsx"] = jarvisHeroComponent;
  if (has("jarvis-dashboard")) files["components/effects/JarvisDashboard.tsx"] = jarvisDashboardComponent;
  if (has("jarvis-tech")) files["components/effects/JarvisTech.tsx"] = jarvisTechComponent;
  if (has("jarvis-footer")) files["components/effects/JarvisFooter.tsx"] = jarvisFooterComponent;
  if (has("waterfall-split")) files["components/effects/WaterfallSplit.tsx"] = waterfallSplitComponent;
  if (has("pond-reflect")) files["components/effects/PondReflect.tsx"] = pondReflectComponent;

  /* 3D / shaders */
  if (usesMesh) files["components/three/MeshObject.tsx"] = meshObjectComponent;
  if (has("lunar-hero")) files["components/three/LunarScene.tsx"] = lunarSceneComponent;
  if (usesGlobalObject) files["components/three/GlobalObject.tsx"] = globalObjectComponent;
  if (usesParticles) files["components/three/ParticleField.tsx"] = particleFieldComponent;
  if (usesShader) files["components/three/ShaderBackground.tsx"] = shaderBackgroundComponent;
  if (usesMorph) files["components/three/ParticleMorph.tsx"] = particleMorphComponent;

  /* page-wide scene */
  if (scene) files["components/effects/PageScene.tsx"] = pageSceneComponent(scene);

  /* lib + public */
  files["lib/utils.ts"] = cnUtil;
  files["public/robots.txt"] = `User-agent: *\nAllow: /\n`;
  files["public/.gitkeep"] = "";
  files["hooks/.gitkeep"] = "# Place custom React hooks here\n";
  files["styles/.gitkeep"] = "# Additional global styles can live here\n";

  return files;
}

function deploymentDoc(project: Project): string {
  return `# Deployment

This project is **Vercel-ready** and also runs on Netlify or any Node host.

## Vercel (recommended — one click)

\`\`\`bash
npm i -g vercel
vercel        # preview deploy
vercel --prod # production deploy
\`\`\`

Or connect the GitHub repo at https://vercel.com/new — Next.js is auto-detected.

## Netlify

Build command: \`next build\`
Publish: handled by \`@netlify/plugin-nextjs\` (auto-installed).

## Self-host

\`\`\`bash
npm install
npm run build
npm run start   # serves on :3000
\`\`\`

Generated for **${project.name}** (${project.mode.toUpperCase()} site, ${project.pages.length} page${
    project.pages.length > 1 ? "s" : ""
  }).
`;
}
