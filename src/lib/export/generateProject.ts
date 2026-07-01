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
  else if (block.type === "particles") dynamicComps.push("ParticleField");
  else if (block.type === "particle-morph") dynamicComps.push("ParticleMorph");
  else if (block.type === "shader-bg" || block.type === "hero-shader") dynamicComps.push("ShaderBackground");
  if (childHas3dObject && !dynamicComps.includes("MeshObject")) dynamicComps.push("MeshObject");

  const staticImports: string[] = [];
  if (block.type === "horizontal-scroll") staticImports.push(`import HorizontalScroll from "@/components/effects/HorizontalScroll";`);
  if (block.type === "bento-mosaic") staticImports.push(`import MosaicGrid from "@/components/effects/MosaicGrid";`);
  if (block.type === "toonhub-hero") staticImports.push(`import Carousel3D from "@/components/effects/Carousel3D";`);
  if (block.type === "orbit-hero") staticImports.push(`import OrbitHero from "@/components/effects/OrbitHero";`);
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
  const bg = fx.background !== "none" ? `        <AnimatedBackground variant="${fx.background}"${fx.bgImage ? ` image=${JSON.stringify(fx.bgImage)}` : ""} />\n` : "";
  const cursor = fx.cursor !== "none" ? `        <Cursor variant="${fx.cursor}" />\n` : "";
  const pageScene = scene ? `        <PageScene />\n` : "";
  const smooth = fx.scroll === "smooth-lenis";

  const imports = [
    `import type { Metadata } from "next";`,
    scene ? `import dynamic from "next/dynamic";` : "",
    `import "./globals.css";`,
    `import FontLoader from "@/components/effects/FontLoader";`,
    fx.background !== "none" ? `import AnimatedBackground from "@/components/effects/AnimatedBackground";` : "",
    fx.cursor !== "none" ? `import Cursor from "@/components/effects/Cursor";` : "",
    smooth ? `import SmoothScroll from "@/components/effects/SmoothScroll";` : "",
  ]
    .filter(Boolean)
    .join("\n");

  const dynamicDecl = scene ? `\nconst PageScene = dynamic(() => import("@/components/effects/PageScene"), { ssr: false });\n` : "";
  const childrenInner = smooth ? `<SmoothScroll>{children}</SmoothScroll>` : `{children}`;
  // @container makes every section respond to the page width on real devices
  const childrenWrap = `<div className="relative z-10 @container">${childrenInner}</div>`;

  return `${imports}
${dynamicDecl}
export const metadata: Metadata = {
  title: "${project.name}",
  description: "Built with Create Site — a visual website builder that exports clean Next.js.",
  openGraph: { title: "${project.name}", type: "website" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <FontLoader />
${pageScene}${bg}${cursor}        ${childrenWrap}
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
  const families = Array.from(new Set([font, "Inter", "Inter Tight", "Sora", "Poppins", "Space Grotesk", "Manrope", "Playfair Display", "DM Sans", "Outfit", "Anton", "Urbanist"]));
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

  /* motion + fonts */
  if (usesMotion) files["components/effects/Motion.tsx"] = motionComponent();
  if (usesStyleWrap) files["components/effects/StyleWrap.tsx"] = styleWrapComponent;
  files["components/effects/FontLoader.tsx"] = fontLoaderComponent(project.theme.font);
  if (usesHorizontal) files["components/effects/HorizontalScroll.tsx"] = horizontalScrollComponent;
  if (usesMosaic) files["components/effects/MosaicGrid.tsx"] = mosaicGridComponent;
  if (has("toonhub-hero")) files["components/effects/Carousel3D.tsx"] = carousel3DComponent;
  if (has("orbit-hero")) files["components/effects/OrbitHero.tsx"] = orbitHeroComponent;

  /* 3D / shaders */
  if (usesMesh) files["components/three/MeshObject.tsx"] = meshObjectComponent;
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
