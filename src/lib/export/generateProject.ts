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

function pageFile(page: Page, names: Map<string, string>): string {
  const imports = page.blocks
    .map((b) => `import ${names.get(b.id)} from "@/components/sections/${names.get(b.id)}";`)
    .join("\n");
  // wrap each section in an anchor div so the navbar can smooth-scroll to it
  const body = page.blocks.map((b) => `      <div id=${JSON.stringify(sectionAnchor(b.id))}><${names.get(b.id)} /></div>`).join("\n");
  return `${imports}

export default function Page() {
  return (
    <main>
${body || "      {/* Add sections here */}"}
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
  const smooth = fx.scroll === "smooth-lenis";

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
    files[path] = pageFile(page, names);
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
