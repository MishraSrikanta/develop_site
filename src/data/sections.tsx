import React from "react";
import type { PropValue, SectionDef, ThemeTokens, FieldDef, Block, NavItem } from "@/types";
import { ParticleFieldLive, MeshObjectLive, ShaderBackgroundLive, ParticleMorphLive } from "@/components/three/ThreeLive";
import MosaicGrid from "@/components/Editor/MosaicGrid";
import Carousel3D from "@/components/Editor/Carousel3D";
import OrbitHero from "@/components/Editor/OrbitHero";
import ShaderHero from "@/components/Editor/ShaderHero";
import HeroParallax from "@/components/Editor/HeroParallax";
import TestimonialSlider from "@/components/Editor/TestimonialSlider";
import HalideHero from "@/components/Editor/HalideHero";
import ZoomParallax from "@/components/Editor/ZoomParallax";
import ExpandCards from "@/components/Editor/ExpandCards";
import ShaderLinesHero from "@/components/Editor/ShaderLinesHero";
import FuturisticHero from "@/components/Editor/FuturisticHero";
import SplineHero from "@/components/Editor/SplineHero";
import HeroOdyssey from "@/components/Editor/HeroOdyssey";
import ProgressiveHero from "@/components/Editor/ProgressiveHero";
import MarqueeHero from "@/components/Editor/MarqueeHero";
import LunarScene from "@/components/Editor/LunarScene";
import ThemeToggleHero from "@/components/Editor/ThemeToggleHero";
import Ballpit from "@/components/Editor/Ballpit";
import AetherFlow from "@/components/Editor/AetherFlow";
import FlowLines from "@/components/Editor/FlowLines";
import GLSLHillsHero from "@/components/Editor/GLSLHillsHero";
import ParticleCanvas from "@/components/Editor/ParticleCanvas";
import ZedianHero from "@/components/Editor/ZedianHero";
import EathanHero from "@/components/Editor/EathanHero";
import FluxoHero from "@/components/Editor/FluxoHero";
import QuantumHero from "@/components/Editor/QuantumHero";
import AgencyHero from "@/components/Editor/AgencyHero";
import CriptonHero from "@/components/Editor/CriptonHero";
import MatrixHero from "@/components/Editor/MatrixHero";
import AltoHero from "@/components/Editor/AltoHero";
import PineHero from "@/components/Editor/PineHero";
import StormScene from "@/components/Editor/StormScene";
import WaterfallSplit from "@/components/Editor/WaterfallSplit";
import PondReflect from "@/components/Editor/PondReflect";
import OceanNightHero from "@/components/Editor/OceanNightHero";
import SnowScene from "@/components/Editor/SnowScene";
import UnderOcean from "@/components/Editor/UnderOcean";
import BeachScene from "@/components/Editor/BeachScene";
import LeafDrops from "@/components/Editor/LeafDrops";
import LeafDropsSide from "@/components/Editor/LeafDropsSide";
import CampfireScene from "@/components/Editor/CampfireScene";
import FireWallScene from "@/components/Editor/FireWallScene";
import LavaScene from "@/components/Editor/LavaScene";
import MeasuredHero from "@/components/Editor/MeasuredHero";
import AsmeHero from "@/components/Editor/AsmeHero";
import AsmeAbout from "@/components/Editor/AsmeAbout";
import AsmeFeatured from "@/components/Editor/AsmeFeatured";
import AsmePhilosophy from "@/components/Editor/AsmePhilosophy";
import AsmeServices from "@/components/Editor/AsmeServices";
import KineticGridHero from "@/components/Editor/KineticGridHero";
import OrbitingGlobeHero from "@/components/Editor/OrbitingGlobeHero";
import BoomerangHero from "@/components/Editor/BoomerangHero";
import JarvisHero from "@/components/Editor/JarvisHero";
import JarvisDashboard from "@/components/Editor/JarvisDashboard";
import JarvisTech from "@/components/Editor/JarvisTech";
import JarvisFooter from "@/components/Editor/JarvisFooter";
import WaterfallScene from "@/components/Editor/WaterfallScene";
import SharinganHero from "@/components/Editor/SharinganHero";
import SignInFlow from "@/components/Editor/SignInFlow";
import SaasApp from "@/components/Editor/SaasApp";
import AuthForm from "@/components/Editor/AuthForm";
import SaasDataTable from "@/components/Editor/SaasDataTable";
import SaasDashboard from "@/components/Editor/SaasDashboard";
import SaasChart from "@/components/Editor/SaasChart";
import DashboardCollapsible from "@/components/Editor/DashboardCollapsible";
import DashboardAnalytics from "@/components/Editor/DashboardAnalytics";
import DashboardKanban from "@/components/Editor/DashboardKanban";
import DashboardFinance from "@/components/Editor/DashboardFinance";
import { asset } from "@/data/assets";
import { previewNav } from "@/lib/previewNav";

/* ============================================================================
 * Section registry
 * Each entry provides:
 *   - editable field schema (drives the right-hand Properties panel)
 *   - a live <Preview/> rendered inside the builder canvas (uses theme tokens,
 *     so it adapts to both light and dark themes automatically)
 *   - emit(): the exported TSX source (one reusable client component per block).
 *     Exported markup references CSS variables (--fg, --muted, --card, --border,
 *     --primary) defined in globals.css, so it stays correct in light OR dark.
 * ========================================================================== */

/** A refined, analogous accent — classier than a high-contrast rainbow. */
const ACCENT = "#a78bfa";

const p = (props: Record<string, PropValue>, k: string, fb = ""): string =>
  props[k] != null ? String(props[k]) : fb;
const pn = (props: Record<string, PropValue>, k: string, fb = 0): number =>
  typeof props[k] === "number" ? (props[k] as number) : Number(props[k] ?? fb);

/** JSX-safe text node: {"..."} */
const t = (s: string) => `{${JSON.stringify(s)}}`;
const list = (s: string) => s.split("|").map((x) => x.trim()).filter(Boolean);

/* ---- shared typography controls for text elements (font / weight) ---- */
const TYPE_FONTS = ["Inherit", "Inter", "Inter Tight", "Sora", "Poppins", "Space Grotesk", "Manrope", "Playfair Display", "DM Sans", "Outfit"];
const TYPE_WEIGHTS = ["300", "400", "500", "600", "700", "800"];
const typeStyle = (props: Record<string, PropValue>): React.CSSProperties => {
  const font = p(props, "font", "Inherit"), weight = p(props, "weight", "");
  const s: React.CSSProperties = {};
  if (font && font !== "Inherit") s.fontFamily = `"${font}", sans-serif`;
  if (weight) s.fontWeight = Number(weight);
  return s;
};
const typeStyleEmit = (props: Record<string, PropValue>): string => {
  const font = p(props, "font", "Inherit"), weight = p(props, "weight", "");
  let out = "";
  if (font && font !== "Inherit") out += `fontFamily: ${JSON.stringify(`"${font}", sans-serif`)}, `;
  if (weight) out += `fontWeight: ${Number(weight)}, `;
  return out;
};

/* ---- navbar auto-links from the page's sections ---- */
function navOrManual(props: Record<string, PropValue>, nav?: NavItem[]): NavItem[] {
  if (props.auto !== false && nav && nav.length) return nav;
  return list(p(props, "links")).map((label) => ({ id: "", label }));
}
function navClick(e: React.MouseEvent, id: string) {
  if (!id) return;
  e.preventDefault();
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
}

/* emit style tokens (resolve to the exported theme via CSS variables) */
const FG = "text-[var(--fg)]";
const MUTED = "text-[var(--muted)]";
const CARD = "bg-[var(--card)]";
const BORDER = "border-[var(--border)]";

const f = {
  text: (key: string, label: string, group = "Content"): FieldDef => ({ key, label, type: "text", group }),
  area: (key: string, label: string, group = "Content"): FieldDef => ({ key, label, type: "textarea", group }),
  url: (key: string, label: string, group = "Content"): FieldDef => ({ key, label, type: "url", group }),
  img: (key: string, label: string, group = "Media"): FieldDef => ({ key, label, type: "image", group }),
  color: (key: string, label: string, group = "Style"): FieldDef => ({ key, label, type: "color", group }),
  bool: (key: string, label: string, group = "Style"): FieldDef => ({ key, label, type: "boolean", group }),
  range: (key: string, label: string, min: number, max: number, step: number, group = "Transform"): FieldDef => ({
    key,
    label,
    type: "range",
    min,
    max,
    step,
    group,
  }),
  list: (key: string, label: string, parts: { key: string; label: string; multiline?: boolean }[], group = "Content"): FieldDef => ({
    key,
    label,
    type: "list",
    parts,
    itemSep: "|",
    partSep: "::",
    group,
  }),
  select: (key: string, label: string, options: string[], group = "Style"): FieldDef => ({
    key,
    label,
    type: "select",
    options: options.map((o) => ({ label: o, value: o })),
    group,
  }),
};

const ph = (seed: string, w = 800, h = 600) =>
  `https://picsum.photos/seed/${encodeURIComponent(seed)}/${w}/${h}`;

/** Responsive column maps for grid layouts (static class strings for Tailwind). */
const GRID_COLS: Record<number, string> = {
  1: "grid-cols-1",
  2: "grid-cols-1 @[640px]:grid-cols-2",
  3: "grid-cols-1 @[640px]:grid-cols-2 @[1024px]:grid-cols-3",
  4: "grid-cols-2 @[1024px]:grid-cols-4",
  5: "grid-cols-2 @[768px]:grid-cols-3 @[1024px]:grid-cols-5",
  6: "grid-cols-2 @[768px]:grid-cols-3 @[1024px]:grid-cols-6",
};

/** Container classes for a multi-item section: grid (cols), row (wrap), or stack. */
function layoutClass(layout: string, cols: number): string {
  if (layout === "row") return "flex flex-wrap gap-5 [&>*]:flex-1 [&>*]:min-w-[220px]";
  if (layout === "stack") return "flex flex-col gap-5";
  return `grid ${GRID_COLS[cols] ?? GRID_COLS[3]} gap-5`;
}

const LAYOUT_FIELDS = (defCols: number) => [
  { key: "layout", label: "Layout", type: "select" as const, options: [{ label: "grid", value: "grid" }, { label: "row", value: "row" }, { label: "stack", value: "stack" }], group: "Layout" },
  { key: "cols", label: "Columns (grid)", type: "range" as const, min: 1, max: 6, step: 1, group: "Layout" },
];

/** CSS image-hover effects (work in editor + export via group-hover). */
const IMG_HOVER: Record<string, string> = {
  none: "",
  zoom: "transition-transform duration-500 ease-out group-hover:scale-110",
  "zoom-out": "scale-110 transition-transform duration-500 ease-out group-hover:scale-100",
  grayscale: "grayscale transition-all duration-500 group-hover:grayscale-0",
  brighten: "transition-all duration-500 group-hover:brightness-125",
  blur: "transition-all duration-500 group-hover:blur-[3px]",
  tilt: "transition-transform duration-500 ease-out group-hover:rotate-2 group-hover:scale-105",
};
const imgHoverClass = (k: string) => IMG_HOVER[k] ?? "";

/** Starter code shown in the custom-shader field. */
const DEFAULT_SHADER = `// Paste a Three.ShaderMaterial module (vertex + fragment).
// Provided uniforms: uTime, uResolution, uMouse, uColorA, uColorB, uAngle, uSpeed.
const fragmentShader = \`precision highp float;
varying vec2 vUv;
uniform float uTime;
uniform vec3 uColorA;
uniform vec3 uColorB;
uniform float uAngle;
uniform float uSpeed;
void main() {
  vec2 dir = vec2(cos(uAngle), sin(uAngle));
  float t = dot(vUv - 0.5, dir) + 0.5;
  t += 0.15 * sin(uTime * uSpeed + vUv.x * 6.2831);
  vec3 col = mix(uColorA, uColorB, smoothstep(0.0, 1.0, clamp(t, 0.0, 1.0)));
  gl_FragColor = vec4(col, 1.0);
}\``;

const Btn: React.FC<{ outline?: boolean; theme: ThemeTokens; children: React.ReactNode }> = ({
  outline,
  theme,
  children,
}) => (
  <span
    className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold"
    style={
      outline
        ? { border: `1px solid ${theme.foreground}33`, color: theme.foreground }
        : { background: theme.primary, color: "#fff" }
    }
  >
    {children}
  </span>
);

/* ============================================================================
 * NAVBAR
 * ========================================================================== */
const navbar: SectionDef = {
  type: "navbar",
  name: "Navbar — Horizontal",
  category: "Navigation",
  blurb: "Sticky header with links + CTA",
  defaults: { brand: "Lumen", auto: true, links: "Product | Features | Pricing | Docs", cta: "Get started" },
  fields: [f.text("brand", "Brand"), f.bool("auto", "Auto links from sections"), f.text("links", "Manual links (when auto off)"), f.text("cta", "CTA label")],
  Preview: ({ props, theme, nav }) => {
    const items = navOrManual(props, nav);
    return (
      <nav className="relative z-[60] flex items-center justify-between px-6 @[640px]:px-10 py-4 backdrop-blur-xl" style={{ background: `${theme.background}cc`, borderBottom: `1px solid ${theme.foreground}14` }}>
        <div className="flex items-center gap-2 font-bold text-lg" style={{ color: theme.foreground }}>
          <span className="grid place-items-center w-7 h-7 rounded-lg text-white" style={{ background: theme.primary }}>◆</span>
          {p(props, "brand")}
        </div>
        <div className="hidden @[768px]:flex items-center gap-7 text-sm" style={{ color: `${theme.foreground}b3` }}>
          {items.map((l, i) => (
            <a key={i} href={l.id ? `#${l.id}` : "#"} onClick={(e) => navClick(e, l.id)} className="opacity-80 hover:opacity-100 cursor-pointer transition-opacity">{l.label}</a>
          ))}
        </div>
        <div className="flex items-center gap-3">
          <Btn theme={theme}>{p(props, "cta")}</Btn>
          {/* compact dropdown menu (shown when the inline links are hidden) */}
          <details className="@[768px]:hidden relative">
            <summary className="list-none cursor-pointer rounded-lg px-2 py-1 text-xl [&::-webkit-details-marker]:hidden" style={{ color: theme.foreground }}>☰</summary>
            <div className="absolute right-0 z-50 mt-2 flex w-44 flex-col rounded-xl border p-2 backdrop-blur-xl" style={{ background: `${theme.background}f2`, borderColor: `${theme.foreground}1a` }}>
              {items.map((l, i) => (
                <a key={i} href={l.id ? `#${l.id}` : "#"} onClick={(e) => navClick(e, l.id)} className="rounded-lg px-3 py-2 text-sm" style={{ color: `${theme.foreground}cc` }}>{l.label}</a>
              ))}
            </div>
          </details>
        </div>
      </nav>
    );
  },
  emit: (props, theme, _slot, nav) => {
    const items = navOrManual(props, nav);
    const linkA = (l: NavItem, cls: string) =>
      `<a href=${JSON.stringify(l.id ? `#${l.id}` : "#")} onClick={(e) => { e.preventDefault(); document.getElementById(${JSON.stringify(l.id)})?.scrollIntoView({ behavior: "smooth" }); }} className=${JSON.stringify(cls)}>${t(l.label)}</a>`;
    return `<nav className="sticky top-0 z-50 relative flex items-center justify-between px-6 @[640px]:px-10 py-4 backdrop-blur-xl border-b ${BORDER}" style={{ background: "${theme.background}cc" }}>
      <div className="flex items-center gap-2 font-bold text-lg ${FG}">
        <span className="grid place-items-center w-7 h-7 rounded-lg text-white" style={{ background: "var(--primary)" }}>◆</span>
        ${t(p(props, "brand"))}
      </div>
      <div className="hidden @[768px]:flex items-center gap-7 text-sm ${MUTED}">
        ${items.map((l) => linkA(l, "hover:opacity-100 opacity-80 transition-opacity")).join("\n        ")}
      </div>
      <div className="flex items-center gap-3">
        <button onClick={() => console.log("Button Clicked")} className="rounded-full px-5 py-2.5 text-sm font-semibold text-white" style={{ background: "var(--primary)" }}>${t(p(props, "cta"))}</button>
        <details className="@[768px]:hidden relative">
          <summary className="list-none cursor-pointer rounded-lg px-2 py-1 text-xl ${FG} [&::-webkit-details-marker]:hidden">☰</summary>
          <div className="absolute right-0 z-50 mt-2 flex w-44 flex-col rounded-xl border p-2 backdrop-blur-xl ${BORDER} ${MUTED}" style={{ background: "${theme.background}f2" }}>
            ${items.map((l) => linkA(l, "rounded-lg px-3 py-2 text-sm")).join("\n            ")}
          </div>
        </details>
      </div>
    </nav>`;
  },
};

/* ============================================================================
 * NAVBAR — VERTICAL (sidebar). Pair with the "Fixed / sticky" option.
 * ========================================================================== */
const navbarVertical: SectionDef = {
  type: "navbar-vertical",
  name: "Navbar — Vertical",
  category: "Navigation",
  blurb: "Sidebar navigation (great with sticky)",
  defaults: { brand: "Lumen", auto: true, links: "Home | Product | Features | Pricing | Docs | Contact", cta: "Get started", width: 260 },
  fields: [
    f.text("brand", "Brand"),
    f.bool("auto", "Auto links from sections"),
    f.text("links", "Manual links (when auto off)"),
    f.text("cta", "CTA label"),
    f.range("width", "Width (px)", 180, 340, 10, "Layout"),
  ],
  Preview: ({ props, theme, nav }) => {
    const items = navOrManual(props, nav);
    return (
      <nav className="flex h-full min-h-[60vh] flex-col gap-6 p-6 backdrop-blur-xl" style={{ width: pn(props, "width", 260), background: `${theme.foreground}08`, borderRight: `1px solid ${theme.foreground}14` }}>
        <div className="flex items-center gap-2 text-lg font-bold" style={{ color: theme.foreground }}>
          <span className="grid h-7 w-7 place-items-center rounded-lg text-white" style={{ background: theme.primary }}>◆</span>
          {p(props, "brand")}
        </div>
        <div className="flex flex-1 flex-col gap-1 text-sm">
          {items.map((l, i) => (
            <a key={i} href={l.id ? `#${l.id}` : "#"} onClick={(e) => navClick(e, l.id)} className="rounded-lg px-3 py-2 cursor-pointer" style={{ color: `${theme.foreground}cc` }}>{l.label}</a>
          ))}
        </div>
        <Btn theme={theme}>{p(props, "cta")}</Btn>
      </nav>
    );
  },
  emit: (props, _theme, _slot, nav) => {
    const items = navOrManual(props, nav);
    return `<nav className="flex h-full min-h-screen flex-col gap-6 p-6 backdrop-blur-xl border-r ${BORDER} ${CARD}" style={{ width: ${pn(props, "width", 260)} }}>
      <div className="flex items-center gap-2 text-lg font-bold ${FG}">
        <span className="grid h-7 w-7 place-items-center rounded-lg text-white" style={{ background: "var(--primary)" }}>◆</span>
        ${t(p(props, "brand"))}
      </div>
      <div className="flex flex-1 flex-col gap-1 text-sm">
        ${items.map((l) => `<a href=${JSON.stringify(l.id ? `#${l.id}` : "#")} onClick={(e) => { e.preventDefault(); document.getElementById(${JSON.stringify(l.id)})?.scrollIntoView({ behavior: "smooth" }); }} className="rounded-lg px-3 py-2 ${MUTED} hover:opacity-100 transition-opacity">${t(l.label)}</a>`).join("\n        ")}
      </div>
      <button onClick={() => console.log("Button Clicked")} className="rounded-full px-5 py-2.5 text-sm font-semibold text-white" style={{ background: "var(--primary)" }}>${t(p(props, "cta"))}</button>
    </nav>`;
  },
};

/* ============================================================================
 * HERO (center, subtle glow)
 * ========================================================================== */
const heroCenter: SectionDef = {
  type: "hero-center",
  name: "Hero — Spotlight",
  category: "Hero",
  subcategory: "2D",
  blurb: "Centered headline with a soft single-hue glow",
  defaults: {
    badge: "Now in public beta",
    title: "Ship beautiful sites at the speed of thought",
    subtitle:
      "Design visually, animate effortlessly, and export clean Next.js code that deploys to Vercel in one click.",
    primaryCta: "Start building",
    secondaryCta: "Watch demo",
  },
  fields: [
    f.text("badge", "Badge"),
    f.area("title", "Title"),
    f.area("subtitle", "Subtitle"),
    f.text("primaryCta", "Primary CTA"),
    f.text("secondaryCta", "Secondary CTA"),
  ],
  Preview: ({ props, theme }) => (
    <header className="relative overflow-hidden px-6 py-24 @[640px]:py-32 text-center" style={{ background: theme.background }}>
      <div
        className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 h-[420px] w-[680px] rounded-full blur-3xl opacity-20"
        style={{ background: `radial-gradient(circle at 50% 40%, ${theme.primary}, transparent 60%)` }}
      />
      <div className="relative mx-auto max-w-3xl">
        <span
          className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium mb-6"
          style={{ background: `${theme.foreground}08`, color: `${theme.foreground}cc`, border: `1px solid ${theme.foreground}1a` }}
        >
          <span className="h-1.5 w-1.5 rounded-full" style={{ background: theme.primary }} />
          {p(props, "badge")}
        </span>
        <h1 className="text-4xl @[640px]:text-6xl font-semibold tracking-tight leading-[1.05]" style={{ color: theme.foreground }}>
          {p(props, "title")}
        </h1>
        <p className="mt-6 text-base @[640px]:text-lg max-w-2xl mx-auto" style={{ color: theme.muted }}>{p(props, "subtitle")}</p>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <Btn theme={theme}>{p(props, "primaryCta")} →</Btn>
          <Btn theme={theme} outline>{p(props, "secondaryCta")}</Btn>
        </div>
      </div>
    </header>
  ),
  emit: (props, theme) => `<header className="relative overflow-hidden px-6 py-24 @[640px]:py-32 text-center" style={{ background: "var(--bg)" }}>
      <div className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 h-[420px] w-[680px] rounded-full blur-3xl opacity-20" style={{ background: "radial-gradient(circle at 50% 40%, var(--primary), transparent 60%)" }} />
      <div className="relative mx-auto max-w-3xl">
        <span className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium mb-6 border ${BORDER} ${CARD} ${MUTED}">
          <span className="h-1.5 w-1.5 rounded-full" style={{ background: "var(--primary)" }} />
          ${t(p(props, "badge"))}
        </span>
        <h1 className="text-4xl @[640px]:text-6xl font-semibold tracking-tight leading-[1.05] ${FG}">${t(p(props, "title"))}</h1>
        <p className="mt-6 text-base @[640px]:text-lg max-w-2xl mx-auto ${MUTED}">${t(p(props, "subtitle"))}</p>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <button onClick={() => console.log("Button Clicked")} className="rounded-full px-6 py-3 text-sm font-semibold text-white" style={{ background: "var(--primary)" }}>${t(p(props, "primaryCta") + " →")}</button>
          <button onClick={() => console.log("Button Clicked")} className="rounded-full px-6 py-3 text-sm font-semibold border ${BORDER} ${FG}">${t(p(props, "secondaryCta"))}</button>
        </div>
      </div>
    </header>`,
};

/* ============================================================================
 * HERO (split with image)
 * ========================================================================== */
const heroSplit: SectionDef = {
  type: "hero-split",
  name: "Hero — Split",
  category: "Hero",
  subcategory: "2D",
  blurb: "Two-column hero with product image",
  defaults: {
    title: "The design tool that writes its own code",
    subtitle: "Drag, drop, animate. Export production Next.js. No lock-in, no mess.",
    primaryCta: "Try it free",
    image: asset(4, 900, 700),
  },
  fields: [f.area("title", "Title"), f.area("subtitle", "Subtitle"), f.text("primaryCta", "CTA"), f.img("image", "Image")],
  Preview: ({ props, theme }) => (
    <header className="grid @[768px]:grid-cols-2 gap-10 items-center px-6 @[640px]:px-12 py-20" style={{ background: theme.background }}>
      <div>
        <h1 className="text-4xl @[640px]:text-5xl font-semibold tracking-tight leading-tight" style={{ color: theme.foreground }}>{p(props, "title")}</h1>
        <p className="mt-5 text-lg" style={{ color: theme.muted }}>{p(props, "subtitle")}</p>
        <div className="mt-8"><Btn theme={theme}>{p(props, "primaryCta")} →</Btn></div>
      </div>
      <div className="rounded-3xl overflow-hidden border" style={{ borderColor: `${theme.foreground}1a` }}>
        <img src={p(props, "image")} alt="" className="w-full h-full object-cover" />
      </div>
    </header>
  ),
  emit: (props, theme) => `<header className="grid @[768px]:grid-cols-2 gap-10 items-center px-6 @[640px]:px-12 py-20" style={{ background: "var(--bg)" }}>
      <div>
        <h1 className="text-4xl @[640px]:text-5xl font-semibold tracking-tight leading-tight ${FG}">${t(p(props, "title"))}</h1>
        <p className="mt-5 text-lg ${MUTED}">${t(p(props, "subtitle"))}</p>
        <div className="mt-8">
          <button onClick={() => console.log("Button Clicked")} className="rounded-full px-6 py-3 text-sm font-semibold text-white" style={{ background: "var(--primary)" }}>${t(p(props, "primaryCta") + " →")}</button>
        </div>
      </div>
      <div className="rounded-3xl overflow-hidden border ${BORDER}">
        <img src=${JSON.stringify(p(props, "image"))} alt="" className="w-full h-full object-cover" />
      </div>
    </header>`,
};

/* ============================================================================
 * HERO 3D (R3F)
 * ========================================================================== */
const hero3d: SectionDef = {
  type: "hero-3d",
  name: "Hero — 3D Scene",
  category: "Hero",
  subcategory: "3D",
  mode: "3d",
  slot: true,
  blurb: "Interactive R3F hero — add any overlay (heading, button…)",
  defaults: {
    title: "Enter the dimension",
    subtitle: "An immersive WebGL experience, exported with React Three Fiber.",
    shape: "torusKnot",
    modelUrl: "",
    shading: "glass",
    interaction: "pointer",
    color: "#6366f1",
    shaderCode: DEFAULT_SHADER,
    colorA: "#7d5bff",
    colorB: "#22d3ee",
    scale: 1.3,
    posX: 0,
    posY: 0,
    posZ: 0,
    rotX: 0,
    rotY: 0,
    rotZ: 0,
    rotateSpeed: 0.6,
    autoRotate: false,
    float: false,
    height: 92,
    bg: "#04040a",
  },
  fields: [
    f.area("title", "Title"),
    f.area("subtitle", "Subtitle"),
    f.select("shape", "Geometry", ["box", "sphere", "torus", "torusKnot", "cone", "icosahedron", "model"]),
    f.url("modelUrl", "Model URL (.glb/.gltf)", "Material"),
    f.select("shading", "Shading", ["standard", "metal", "glass", "wireframe", "normal", "toon", "custom"]),
    f.select("interaction", "Mouse", ["none", "pointer", "orbit"]),
    f.color("color", "Color", "Material"),
    f.area("shaderCode", "Shader code (shading = custom)", "Custom Shader"),
    f.color("colorA", "uColorA", "Custom Shader"),
    f.color("colorB", "uColorB", "Custom Shader"),
    f.range("scale", "Scale", 0.3, 3, 0.05, "Transform"),
    f.range("posX", "Position X", -3, 3, 0.1, "Transform"),
    f.range("posY", "Position Y", -3, 3, 0.1, "Transform"),
    f.range("posZ", "Position Z", -3, 3, 0.1, "Transform"),
    f.range("rotX", "Rotate X", -3.14, 3.14, 0.05, "Transform"),
    f.range("rotY", "Rotate Y", -3.14, 3.14, 0.05, "Transform"),
    f.range("rotZ", "Rotate Z", -3.14, 3.14, 0.05, "Transform"),
    f.range("rotateSpeed", "Spin speed", 0, 3, 0.1, "Motion"),
    f.bool("autoRotate", "Auto rotate", "Motion"),
    f.bool("float", "Float (bob)", "Motion"),
    f.range("height", "Height (vh)", 50, 100, 5, "Layout"),
    f.color("bg", "Background", "Layout"),
  ],
  Preview: ({ props, slot }) => (
    <header className="relative overflow-hidden" style={{ height: `${pn(props, "height", 92)}vh`, background: p(props, "bg", "#04040a") }}>
      <MeshObjectLive shape={p(props, "shape", "torusKnot")} modelUrl={p(props, "modelUrl", "")} shading={p(props, "shading", "glass")} interaction={p(props, "interaction", "pointer")} color={p(props, "color", "#6366f1")} shaderCode={p(props, "shaderCode", "")} colorA={p(props, "colorA", "#7d5bff")} colorB={p(props, "colorB", "#22d3ee")} scale={pn(props, "scale", 1.3)} posX={pn(props, "posX", 0)} posY={pn(props, "posY", 0)} posZ={pn(props, "posZ", 0)} rotX={pn(props, "rotX", 0)} rotY={pn(props, "rotY", 0)} rotZ={pn(props, "rotZ", 0)} rotateSpeed={pn(props, "rotateSpeed", 0.6)} autoRotate={props.autoRotate === true} float={props.float === true} />
      <div className="pointer-events-none absolute inset-0 grid place-items-center px-6 text-center">
        <div className="pointer-events-auto flex flex-col items-center gap-3">
          {p(props, "title") && <h1 className="text-5xl font-semibold tracking-tight text-white drop-shadow">{p(props, "title")}</h1>}
          {p(props, "subtitle") && <p className="max-w-xl text-white/70">{p(props, "subtitle")}</p>}
          {slot}
        </div>
      </div>
    </header>
  ),
  emit: (props, _theme, slot) => `<header className="relative overflow-hidden" style={{ height: "${pn(props, "height", 92)}vh", background: ${JSON.stringify(p(props, "bg", "#04040a"))} }}>
      <MeshObject shape=${JSON.stringify(p(props, "shape", "torusKnot"))} modelUrl=${JSON.stringify(p(props, "modelUrl", ""))} shading=${JSON.stringify(p(props, "shading", "glass"))} interaction=${JSON.stringify(p(props, "interaction", "pointer"))} color=${JSON.stringify(p(props, "color", "#6366f1"))} shaderCode={${JSON.stringify(p(props, "shaderCode", ""))}} colorA=${JSON.stringify(p(props, "colorA", "#7d5bff"))} colorB=${JSON.stringify(p(props, "colorB", "#22d3ee"))} scale={${pn(props, "scale", 1.3)}} posX={${pn(props, "posX", 0)}} posY={${pn(props, "posY", 0)}} posZ={${pn(props, "posZ", 0)}} rotX={${pn(props, "rotX", 0)}} rotY={${pn(props, "rotY", 0)}} rotZ={${pn(props, "rotZ", 0)}} rotateSpeed={${pn(props, "rotateSpeed", 0.6)}} autoRotate={${props.autoRotate === true}} float={${props.float === true}} />
      <div className="pointer-events-none absolute inset-0 grid place-items-center px-6 text-center">
        <div className="pointer-events-auto flex flex-col items-center gap-3">
          ${p(props, "title") ? `<h1 className="text-5xl font-semibold tracking-tight text-white drop-shadow">${t(p(props, "title"))}</h1>` : ""}
          ${p(props, "subtitle") ? `<p className="max-w-xl text-white/70">${t(p(props, "subtitle"))}</p>` : ""}
          ${slot || ""}
        </div>
      </div>
    </header>`,
};

/* ============================================================================
 * HERO — SHADER (left headings over an animated shader; preset or custom)
 * ========================================================================== */
const heroShader: SectionDef = {
  type: "hero-shader",
  name: "Hero — Shader",
  category: "Hero",
  subcategory: "3D",
  blurb: "Left headings over an animated shader (preset or custom GLSL)",
  defaults: {
    title: "Built on the bleeding edge",
    subtitle: "A living, animated shader background — pick a preset or paste your own Three.ShaderMaterial code.",
    primaryCta: "Get started",
    secondaryCta: "Learn more",
    shader: "aurora",
    color: "#6366f1",
    useCustom: false,
    shaderCode: DEFAULT_SHADER,
    height: 90,
  },
  fields: [
    f.area("title", "Title"),
    f.area("subtitle", "Subtitle"),
    f.text("primaryCta", "Primary CTA"),
    f.text("secondaryCta", "Secondary CTA"),
    f.select("shader", "Shader preset", ["aurora", "plasma", "waves", "mesh"]),
    f.color("color", "Color"),
    f.bool("useCustom", "Use custom shader"),
    f.area("shaderCode", "Custom shader code", "Custom Shader"),
    f.range("height", "Height (vh)", 50, 100, 5, "Layout"),
  ],
  Preview: ({ props, theme }) => (
    <header className="relative overflow-hidden" style={{ height: `${pn(props, "height", 90)}vh`, background: "#05050b" }}>
      <ShaderBackgroundLive preset={p(props, "shader", "aurora")} color={p(props, "color", "#6366f1")} code={props.useCustom ? p(props, "shaderCode", "") : ""} />
      <div className="absolute inset-0 flex items-center">
        <div className="px-6 @[640px]:px-16 max-w-xl">
          <h1 className="text-4xl @[640px]:text-6xl font-semibold tracking-tight leading-[1.05] text-white drop-shadow">{p(props, "title")}</h1>
          <p className="mt-5 text-base @[640px]:text-lg text-white/80">{p(props, "subtitle")}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <span className="rounded-full px-6 py-3 text-sm font-semibold text-white" style={{ background: theme.primary }}>{p(props, "primaryCta")} →</span>
            <span className="rounded-full px-6 py-3 text-sm font-semibold text-white" style={{ border: "1px solid rgba(255,255,255,.35)" }}>{p(props, "secondaryCta")}</span>
          </div>
        </div>
      </div>
    </header>
  ),
  emit: (props, theme) => `<header className="relative overflow-hidden" style={{ height: "${pn(props, "height", 90)}vh", background: "#05050b" }}>
      <ShaderBackground preset=${JSON.stringify(p(props, "shader", "aurora"))} color=${JSON.stringify(p(props, "color", "#6366f1"))} code={${props.useCustom ? JSON.stringify(p(props, "shaderCode", "")) : '""'}} />
      <div className="absolute inset-0 flex items-center">
        <div className="px-6 @[640px]:px-16 max-w-xl">
          <h1 className="text-4xl @[640px]:text-6xl font-semibold tracking-tight leading-[1.05] text-white drop-shadow">${t(p(props, "title"))}</h1>
          <p className="mt-5 text-base @[640px]:text-lg text-white/80">${t(p(props, "subtitle"))}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <button onClick={() => console.log("Button Clicked")} className="rounded-full px-6 py-3 text-sm font-semibold text-white" style={{ background: "var(--primary)" }}>${t(p(props, "primaryCta") + " →")}</button>
            <button onClick={() => console.log("Button Clicked")} className="rounded-full px-6 py-3 text-sm font-semibold text-white" style={{ border: "1px solid rgba(255,255,255,.35)" }}>${t(p(props, "secondaryCta"))}</button>
          </div>
        </div>
      </div>
    </header>`,
};

/* ============================================================================
 * LOGO CLOUD
 * ========================================================================== */
const logos: SectionDef = {
  type: "logos",
  name: "Logo Cloud",
  category: "Social Proof",
  blurb: "“Trusted by” row of brands",
  defaults: { label: "Trusted by teams at", brands: "Vercel | Linear | Stripe | Notion | Framer | Figma" },
  fields: [f.text("label", "Label"), f.list("brands", "Brands", [{ key: "name", label: "Brand" }])],
  Preview: ({ props, theme }) => (
    <section className="px-6 py-14 text-center" style={{ background: theme.background }}>
      <p className="text-xs uppercase tracking-[0.2em]" style={{ color: theme.muted }}>{p(props, "label")}</p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-x-10 gap-y-4">
        {list(p(props, "brands")).map((b) => (
          <span key={b} className="text-xl font-semibold opacity-50" style={{ color: theme.foreground }}>{b}</span>
        ))}
      </div>
    </section>
  ),
  emit: (props) => `<section className="px-6 py-14 text-center" style={{ background: "var(--bg)" }}>
      <p className="text-xs uppercase tracking-[0.2em] ${MUTED}">${t(p(props, "label"))}</p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-x-10 gap-y-4">
        ${list(p(props, "brands")).map((b) => `<span className="text-xl font-semibold opacity-50 ${FG}">${t(b)}</span>`).join("\n        ")}
      </div>
    </section>`,
};

/* ============================================================================
 * LOGOS — MARQUEE (infinite horizontal movement)
 * ========================================================================== */
const MARQUEE_CSS = "@keyframes lm-marq{from{transform:translateX(0)}to{transform:translateX(-50%)}} .lm-wrap:hover .lm-track{animation-play-state:paused}";
const logosMarquee: SectionDef = {
  type: "logos-marquee",
  name: "Logos — Marquee",
  category: "Social Proof",
  blurb: "Infinite horizontal scrolling clients / logos",
  defaults: { label: "Trusted by industry leaders", brands: "OpenAI | Google | Apple | Tesla | Microsoft | Nvidia | Adobe | Stripe", speed: 24, dir: "left", blur: true },
  fields: [
    f.text("label", "Label"),
    f.list("brands", "Brands", [{ key: "name", label: "Brand" }]),
    f.range("speed", "Duration (s)", 8, 60, 1, "Style"),
    f.select("dir", "Direction", ["left", "right"]),
    f.bool("blur", "Blur edges"),
  ],
  Preview: ({ props, theme }) => {
    const brands = list(p(props, "brands"));
    const speed = pn(props, "speed", 24);
    const dir = p(props, "dir", "left");
    const mask = props.blur !== false ? "linear-gradient(90deg,transparent,#000 8%,#000 92%,transparent)" : undefined;
    return (
      <section className="py-14" style={{ background: theme.background }}>
        {p(props, "label") && <p className="mb-6 text-center text-xs uppercase tracking-[0.2em]" style={{ color: theme.muted }}>{p(props, "label")}</p>}
        <div className="lm-wrap" style={{ display: "flex", overflow: "hidden", WebkitMaskImage: mask, maskImage: mask }}>
          <div className="lm-track" style={{ display: "flex", gap: "3.5rem", paddingRight: "3.5rem", width: "max-content", animation: `lm-marq ${speed}s linear infinite`, animationDirection: dir === "right" ? "reverse" : "normal" }}>
            {[...brands, ...brands].map((b, i) => (
              <span key={i} className="text-xl font-semibold opacity-50" style={{ color: theme.foreground, whiteSpace: "nowrap" }}>{b}</span>
            ))}
          </div>
        </div>
        <style>{MARQUEE_CSS}</style>
      </section>
    );
  },
  emit: (props) => {
    const brands = list(p(props, "brands"));
    const speed = pn(props, "speed", 24);
    const dir = p(props, "dir", "left");
    const mask = props.blur !== false ? '"linear-gradient(90deg,transparent,#000 8%,#000 92%,transparent)"' : "undefined";
    const spans = [...brands, ...brands].map((b) => `<span className="text-xl font-semibold opacity-50 ${FG}" style={{ whiteSpace: "nowrap" }}>${t(b)}</span>`).join("\n            ");
    return `<section className="py-14" style={{ background: "var(--bg)" }}>
      <p className="mb-6 text-center text-xs uppercase tracking-[0.2em] ${MUTED}">${t(p(props, "label"))}</p>
      <div className="lm-wrap" style={{ display: "flex", overflow: "hidden", WebkitMaskImage: ${mask}, maskImage: ${mask} }}>
        <div className="lm-track" style={{ display: "flex", gap: "3.5rem", paddingRight: "3.5rem", width: "max-content", animation: "lm-marq ${speed}s linear infinite", animationDirection: "${dir === "right" ? "reverse" : "normal"}" }}>
            ${spans}
        </div>
      </div>
      <style>{${JSON.stringify(MARQUEE_CSS)}}</style>
    </section>`;
  },
};

/* ============================================================================
 * VIDEO HERO — full-viewport video with mix-blend-exclusion overlays + pill CTA.
 * Inspired by editorial fashion/archive landing pages ("prmpt"-style).
 * ========================================================================== */
const IT = '"Inter Tight", system-ui, sans-serif';
const videoHero: SectionDef = {
  type: "video-hero",
  name: "Video Hero — Editorial",
  category: "Hero",
  subcategory: "2D",
  blurb: "Full-screen video with exclusion-blend overlays + pill CTA",
  defaults: {
    video: "https://d8j0ntlcm91z4.cloudfront.net/user_39ca84eAE1ODL9hbR5VhoEj8tBf/hf_20260625_154401_a664f076-b971-4557-8728-40ef9ea4c49b.mp4",
    poster: "",
    brand: "prmpt",
    about: "ABOUT",
    cart: "[ CART ]",
    caption: "A scroll-driven archive of seasonal pieces. Move through the collection — each frame is a garment, each garment a moment.",
    collection: "ARCHIVE COLLECTION\n“PROMPT”",
    price: "$97,33",
    cta: "view",
    footerA: "PRMPT (R) 2026",
    footerB: "PRIVACY POLICY",
  },
  fields: [
    f.url("video", "Background video (mp4)"),
    f.url("poster", "Poster image (fallback)"),
    f.text("brand", "Brand wordmark"),
    f.text("about", "Nav — left label"),
    f.text("cart", "Nav — cart label"),
    f.area("caption", "Caption (top-left)"),
    f.area("collection", "Collection label (2 lines)"),
    f.text("price", "Price"),
    f.text("cta", "Pill CTA"),
    f.text("footerA", "Footer left"),
    f.text("footerB", "Footer right"),
  ],
  Preview: ({ props, theme }) => {
    void theme;
    return (
      <section className="relative min-h-[92vh] w-full overflow-hidden bg-black" style={{ fontFamily: IT }}>
        <video src={p(props, "video")} poster={p(props, "poster") || undefined} autoPlay muted loop playsInline className="absolute inset-0 h-full w-full object-cover" />
        <div className="pointer-events-none absolute inset-0" style={{ mixBlendMode: "exclusion" }}>
          <div className="absolute left-4 top-4 @[640px]:left-8 @[640px]:top-8 text-3xl @[640px]:text-5xl font-semibold lowercase text-white" style={{ letterSpacing: "-0.04em" }}>{p(props, "brand")}</div>
          <p className="absolute left-4 @[640px]:left-8 top-20 @[640px]:top-40 max-w-[260px] @[640px]:max-w-md text-white" style={{ fontSize: 12, lineHeight: "140%", letterSpacing: "-0.04em" }}>{p(props, "caption")}</p>
          <div className="absolute right-4 top-4 @[640px]:right-8 @[640px]:top-9 flex items-center gap-5 @[640px]:gap-12 text-white uppercase" style={{ fontSize: 15 }}>
            <span className="hidden @[640px]:inline">{p(props, "about")}</span>
            <span className="text-2xl leading-none">≡</span>
            <span>{p(props, "cart")}</span>
          </div>
          <div className="absolute inset-x-0 bottom-28 @[640px]:bottom-40 flex flex-col items-center text-center text-white">
            <div className="uppercase" style={{ fontSize: 22, lineHeight: "100%", letterSpacing: "-0.04em", whiteSpace: "pre-line" }}>{p(props, "collection")}</div>
            <div className="mt-2 @[640px]:mt-3" style={{ fontSize: 72, lineHeight: "100%", letterSpacing: "-0.04em" }}>{p(props, "price")}</div>
          </div>
          <div className="absolute left-4 bottom-4 flex gap-8 text-white uppercase" style={{ fontSize: 11, letterSpacing: "-0.02em" }}>
            <span>{p(props, "footerA")}</span><span>{p(props, "footerB")}</span>
          </div>
        </div>
        <div className="absolute inset-x-4 bottom-6 flex h-24 items-center justify-center rounded-full bg-white @[640px]:inset-x-auto @[640px]:right-8 @[640px]:bottom-8 @[640px]:h-40 @[640px]:w-80">
          <span style={{ fontSize: 72, letterSpacing: "-0.04em", color: "#fff", mixBlendMode: "exclusion" }}>{p(props, "cta")}</span>
        </div>
      </section>
    );
  },
  emit: (props) => `<section className="relative min-h-[92vh] w-full overflow-hidden bg-black" style={{ fontFamily: ${JSON.stringify(IT)} }}>
      <video src=${JSON.stringify(p(props, "video"))} ${p(props, "poster") ? `poster=${JSON.stringify(p(props, "poster"))} ` : ""}autoPlay muted loop playsInline className="absolute inset-0 h-full w-full object-cover" />
      <div className="pointer-events-none absolute inset-0" style={{ mixBlendMode: "exclusion" }}>
        <div className="absolute left-4 top-4 @[640px]:left-8 @[640px]:top-8 text-3xl @[640px]:text-5xl font-semibold lowercase text-white" style={{ letterSpacing: "-0.04em" }}>${t(p(props, "brand"))}</div>
        <p className="absolute left-4 @[640px]:left-8 top-20 @[640px]:top-40 max-w-[260px] @[640px]:max-w-md text-white" style={{ fontSize: 12, lineHeight: "140%", letterSpacing: "-0.04em" }}>${t(p(props, "caption"))}</p>
        <div className="absolute right-4 top-4 @[640px]:right-8 @[640px]:top-9 flex items-center gap-5 @[640px]:gap-12 text-white uppercase" style={{ fontSize: 15 }}>
          <span className="hidden @[640px]:inline">${t(p(props, "about"))}</span>
          <span className="text-2xl leading-none">≡</span>
          <span>${t(p(props, "cart"))}</span>
        </div>
        <div className="absolute inset-x-0 bottom-28 @[640px]:bottom-40 flex flex-col items-center text-center text-white">
          <div className="uppercase" style={{ fontSize: 22, lineHeight: "100%", letterSpacing: "-0.04em", whiteSpace: "pre-line" }}>${t(p(props, "collection"))}</div>
          <div className="mt-2 @[640px]:mt-3" style={{ fontSize: 72, lineHeight: "100%", letterSpacing: "-0.04em" }}>${t(p(props, "price"))}</div>
        </div>
        <div className="absolute left-4 bottom-4 flex gap-8 text-white uppercase" style={{ fontSize: 11, letterSpacing: "-0.02em" }}>
          <span>${t(p(props, "footerA"))}</span><span>${t(p(props, "footerB"))}</span>
        </div>
      </div>
      <div className="absolute inset-x-4 bottom-6 flex h-24 items-center justify-center rounded-full bg-white @[640px]:inset-x-auto @[640px]:right-8 @[640px]:bottom-8 @[640px]:h-40 @[640px]:w-80">
        <span style={{ fontSize: 72, letterSpacing: "-0.04em", color: "#fff", mixBlendMode: "exclusion" }}>${t(p(props, "cta"))}</span>
      </div>
    </section>`,
};

/* ============================================================================
 * SPOTLIGHT HERO — base image + a second image revealed under a mouse spotlight,
 * word-reveal headline, big background text, expanding pill CTA.
 * Inspired by creative-studio showcase pages (mouse-mask reveal).
 * ========================================================================== */
const SH_CSS = [
  ".sh-hero{--mx:-999px;--my:-999px;--r:240px}",
  ".sh-reveal{-webkit-mask-image:radial-gradient(circle var(--r) at var(--mx) var(--my),#000 38%,rgba(0,0,0,.45) 62%,transparent 80%);mask-image:radial-gradient(circle var(--r) at var(--mx) var(--my),#000 38%,rgba(0,0,0,.45) 62%,transparent 80%);-webkit-mask-repeat:no-repeat;mask-repeat:no-repeat}",
  ".sh-img-in{opacity:0;animation:sh-img 1.2s cubic-bezier(.25,.46,.45,.94) .2s forwards}",
  "@keyframes sh-img{from{opacity:0;transform:scale(1.4) rotate(3deg)}to{opacity:1;transform:none}}",
  ".sh-big{transform:translateY(300px);animation:sh-rise 1s cubic-bezier(.16,1,.3,1) .5s forwards}",
  "@keyframes sh-rise{to{transform:translateY(0)}}",
  ".sh-word{opacity:0;display:inline-block;margin-right:.3em;animation:sh-wr .5s ease forwards}",
  "@keyframes sh-wr{from{opacity:0;transform:translateY(10px);filter:blur(10px)}to{opacity:1;transform:none;filter:blur(0)}}",
  ".sh-cta{position:relative;overflow:hidden;display:inline-flex;align-items:center;border:none;background:none;cursor:pointer;border-radius:9999px;padding:8px;gap:12px;opacity:0;animation:sh-cta-in .8s cubic-bezier(.25,.46,.45,.94) .9s forwards}",
  "@keyframes sh-cta-in{from{opacity:0;transform:translateY(40px) scale(.5)}to{opacity:1;transform:none}}",
  ".sh-cta-bg{position:absolute;top:5px;bottom:5px;left:8px;width:calc(100% - 76px);border-radius:9999px;background:#fff;z-index:0;transition:width .4s cubic-bezier(.25,.46,.45,.94)}",
  ".sh-cta:hover .sh-cta-bg{width:calc(100% - 16px)}",
  ".sh-cta-text{position:relative;z-index:1;color:#111;font-weight:500;font-size:17px;padding:14px 34px;white-space:nowrap}",
  ".sh-cta-circle{position:relative;z-index:1;display:flex;align-items:center;justify-content:center;width:50px;height:50px;border-radius:50%;flex-shrink:0;transition:transform .4s cubic-bezier(.25,.46,.45,.94)}",
  ".sh-cta:hover .sh-cta-circle{transform:translateX(-7px)}",
  "@media (prefers-reduced-motion:reduce){.sh-img-in,.sh-big,.sh-word,.sh-cta{animation:none!important;opacity:1!important;transform:none!important;filter:none!important}}",
].join("");
const SH_ARROW = `<svg width="18" height="18" viewBox="0 0 18 18" fill="none"><path d="M5 13L13 5M13 5H6M13 5V12" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const shMove = "(e)=>{const el=e.currentTarget;const r=el.getBoundingClientRect();el.style.setProperty('--mx',(e.clientX-r.left)+'px');el.style.setProperty('--my',(e.clientY-r.top)+'px');}";
const shLeave = "(e)=>{e.currentTarget.style.setProperty('--mx','-999px');e.currentTarget.style.setProperty('--my','-999px');}";
const spotlightHero: SectionDef = {
  type: "spotlight-hero",
  name: "Spotlight Hero",
  category: "Hero",
  subcategory: "2D",
  blurb: "Move the mouse to reveal a hidden image; word-reveal headline",
  defaults: {
    baseImg: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&q=80&w=1600",
    revealImg: "https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?auto=format&fit=crop&q=80&w=1600",
    bigText: "Visuals",
    headline: "I build compelling visual stories & motion that make ideas shine.",
    cta: "Start a project now",
    accent: "#75C5DE",
  },
  fields: [
    f.img("baseImg", "Base image"),
    f.img("revealImg", "Reveal image (under spotlight)"),
    f.text("bigText", "Big background text"),
    f.area("headline", "Headline (word-reveal)"),
    f.text("cta", "CTA label"),
    f.color("accent", "Accent (circle)"),
  ],
  Preview: ({ props, theme }) => {
    void theme;
    const words = p(props, "headline").split(" ");
    return (
      <section className="sh-hero relative min-h-[92vh] w-full overflow-hidden" style={{ background: "#E4E4E4", fontFamily: '"Inter", sans-serif' }} onMouseMove={(e) => { const el = e.currentTarget as HTMLElement; const r = el.getBoundingClientRect(); el.style.setProperty("--mx", e.clientX - r.left + "px"); el.style.setProperty("--my", e.clientY - r.top + "px"); }} onMouseLeave={(e) => { const el = e.currentTarget as HTMLElement; el.style.setProperty("--mx", "-999px"); el.style.setProperty("--my", "-999px"); }}>
        <style>{SH_CSS}</style>
        <div className="pointer-events-none absolute inset-x-0 bottom-[-30px] z-[2] text-center @[768px]:bottom-[-40px]">
          <h2 className="sh-big font-medium" style={{ color: "#F4F1E8", lineHeight: "80%", letterSpacing: "-0.04em", whiteSpace: "nowrap", fontSize: "clamp(120px,28vw,520px)" }}>{p(props, "bigText")}</h2>
        </div>
        <div className="sh-img-in absolute inset-0 z-[5] bg-cover bg-center" style={{ backgroundImage: `url('${p(props, "baseImg")}')` }} />
        <div className="sh-reveal absolute inset-0 z-[7] bg-cover bg-center" style={{ backgroundImage: `url('${p(props, "revealImg")}')` }} />
        <div className="relative z-[8] mx-auto flex w-full max-w-[1600px] flex-col items-start gap-8 px-4 pb-6 pt-28 @[768px]:px-10 @[768px]:pt-40">
          <h1 className="font-medium" style={{ color: "#111", fontSize: "clamp(22px,2.2vw,28px)", lineHeight: "120%", letterSpacing: "-0.02em", maxWidth: 447 }}>
            {words.map((w, i) => <span key={i} className="sh-word" style={{ animationDelay: `${0.8 + i * 0.05}s` }}>{w}</span>)}
          </h1>
          <button className="sh-cta" type="button">
            <span className="sh-cta-bg" />
            <span className="sh-cta-text">{p(props, "cta")}</span>
            <span className="sh-cta-circle" style={{ background: p(props, "accent", "#75C5DE") }} dangerouslySetInnerHTML={{ __html: SH_ARROW }} />
          </button>
        </div>
      </section>
    );
  },
  emit: (props) => {
    const words = p(props, "headline").split(" ");
    const spans = words.map((w, i) => `<span className="sh-word" style={{ animationDelay: "${(0.8 + i * 0.05).toFixed(2)}s" }}>${t(w)}</span>`).join("");
    return `<section className="sh-hero relative min-h-[92vh] w-full overflow-hidden" style={{ background: "#E4E4E4", fontFamily: '"Inter", sans-serif' }} onMouseMove={${shMove}} onMouseLeave={${shLeave}}>
      <style>{${JSON.stringify(SH_CSS)}}</style>
      <div className="pointer-events-none absolute inset-x-0 bottom-[-30px] z-[2] text-center @[768px]:bottom-[-40px]">
        <h2 className="sh-big font-medium" style={{ color: "#F4F1E8", lineHeight: "80%", letterSpacing: "-0.04em", whiteSpace: "nowrap", fontSize: "clamp(120px,28vw,520px)" }}>${t(p(props, "bigText"))}</h2>
      </div>
      <div className="sh-img-in absolute inset-0 z-[5] bg-cover bg-center" style={{ backgroundImage: "url('${p(props, "baseImg")}')" }} />
      <div className="sh-reveal absolute inset-0 z-[7] bg-cover bg-center" style={{ backgroundImage: "url('${p(props, "revealImg")}')" }} />
      <div className="relative z-[8] mx-auto flex w-full max-w-[1600px] flex-col items-start gap-8 px-4 pb-6 pt-28 @[768px]:px-10 @[768px]:pt-40">
        <h1 className="font-medium" style={{ color: "#111", fontSize: "clamp(22px,2.2vw,28px)", lineHeight: "120%", letterSpacing: "-0.02em", maxWidth: 447 }}>${spans}</h1>
        <button className="sh-cta" type="button">
          <span className="sh-cta-bg" />
          <span className="sh-cta-text">${t(p(props, "cta"))}</span>
          <span className="sh-cta-circle" style={{ background: "${p(props, "accent", "#75C5DE")}" }} dangerouslySetInnerHTML={{ __html: ${JSON.stringify(SH_ARROW)} }} />
        </button>
      </div>
    </section>`;
  },
};

/* ============================================================================
 * BENTO MOSAIC HERO — "masked cards": several cards share ONE image, each a
 * window into it (seamless mosaic). Inspired by clinic/agency bento layouts.
 * ========================================================================== */
const bentoMosaic: SectionDef = {
  type: "bento-mosaic",
  saas: true,
  name: "Bento Mosaic Hero",
  category: "Hero",
  subcategory: "2D",
  blurb: "Cards share one image as a seamless mosaic (masked cards)",
  defaults: {
    image: "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260624_113640_ccf3cf97-d447-425b-a134-d7b09fc743fc.png&w=1280&q=85",
    bar1: "Advanced Dentistry",
    bar2: "High Quality Equipment",
    bar3: "Friendly Staff",
    corner: "We wish to provide professional dental services that match the current technologies",
    label: "Trusted Dentist in West New York",
    heading: "Dental\nCare",
    tag: "Free Consultation",
    focalX: 80,
  },
  fields: [
    f.img("image", "Shared image"),
    f.text("bar1", "Bar 1"), f.text("bar2", "Bar 2"), f.text("bar3", "Bar 3"),
    f.area("corner", "Top-left text"),
    f.text("label", "Label"),
    f.area("heading", "Heading (use line breaks)"),
    f.text("tag", "Bottom-right tag"),
    f.range("focalX", "Focal X (%)", 0, 100, 5, "Style"),
  ],
  Preview: ({ props }) => {
    const bars = [p(props, "bar1"), p(props, "bar2"), p(props, "bar3")];
    return (
      <section className="flex h-screen w-full flex-col overflow-hidden bg-white px-3 pb-2 pt-24 @[768px]:px-5">
        <MosaicGrid image={p(props, "image")} focalX={pn(props, "focalX", 80) / 100} className="flex flex-1 min-h-0 flex-col gap-1.5 @[768px]:gap-2">
          {bars.map((b, i) => (
            <div key={i} data-mask className="relative flex h-14 w-full shrink-0 items-center justify-center overflow-hidden rounded-xl @[768px]:h-20 @[768px]:rounded-2xl">
              <span className="relative z-10 text-lg font-bold text-black @[768px]:text-3xl">{b}</span>
            </div>
          ))}
          <div data-mask className="relative min-h-0 w-full flex-1 overflow-hidden rounded-xl @[768px]:rounded-2xl">
            <div className="absolute left-4 top-4 z-10 max-w-[200px] text-xs font-semibold leading-4 text-black @[768px]:left-7 @[768px]:top-7 @[768px]:max-w-[300px] @[768px]:text-sm @[768px]:leading-5">{p(props, "corner")}</div>
            <div className="absolute bottom-5 left-3 z-10 @[768px]:bottom-8 @[768px]:left-4">
              <span className="mb-1 block text-xs font-semibold text-black @[768px]:mb-2 @[768px]:text-sm">{p(props, "label")}</span>
              <h1 className="font-bold tracking-tight text-black" style={{ fontSize: "clamp(3rem,11vw,11rem)", lineHeight: 0.79, whiteSpace: "pre-line" }}>{p(props, "heading")}</h1>
            </div>
            <div className="absolute bottom-6 right-4 z-10 text-xs font-semibold text-white @[768px]:bottom-10 @[768px]:right-8 @[768px]:text-sm">{p(props, "tag")}</div>
          </div>
        </MosaicGrid>
      </section>
    );
  },
  emit: (props) => {
    const bars = [p(props, "bar1"), p(props, "bar2"), p(props, "bar3")];
    const barJsx = bars.map((b) => `<div data-mask className="relative flex h-14 w-full shrink-0 items-center justify-center overflow-hidden rounded-xl @[768px]:h-20 @[768px]:rounded-2xl"><span className="relative z-10 text-lg font-bold text-black @[768px]:text-3xl">${t(b)}</span></div>`).join("\n        ");
    return `<section className="flex h-screen w-full flex-col overflow-hidden bg-white px-3 pb-2 pt-24 @[768px]:px-5">
      <MosaicGrid image=${JSON.stringify(p(props, "image"))} focalX={${pn(props, "focalX", 80) / 100}} className="flex flex-1 min-h-0 flex-col gap-1.5 @[768px]:gap-2">
        ${barJsx}
        <div data-mask className="relative min-h-0 w-full flex-1 overflow-hidden rounded-xl @[768px]:rounded-2xl">
          <div className="absolute left-4 top-4 z-10 max-w-[200px] text-xs font-semibold leading-4 text-black @[768px]:left-7 @[768px]:top-7 @[768px]:max-w-[300px] @[768px]:text-sm @[768px]:leading-5">${t(p(props, "corner"))}</div>
          <div className="absolute bottom-5 left-3 z-10 @[768px]:bottom-8 @[768px]:left-4">
            <span className="mb-1 block text-xs font-semibold text-black @[768px]:mb-2 @[768px]:text-sm">${t(p(props, "label"))}</span>
            <h1 className="font-bold tracking-tight text-black" style={{ fontSize: "clamp(3rem,11vw,11rem)", lineHeight: 0.79, whiteSpace: "pre-line" }}>${t(p(props, "heading"))}</h1>
          </div>
          <div className="absolute bottom-6 right-4 z-10 text-xs font-semibold text-white @[768px]:bottom-10 @[768px]:right-8 @[768px]:text-sm">${t(p(props, "tag"))}</div>
        </div>
      </MosaicGrid>
    </section>`;
  },
};

/* ============================================================================
 * TOONHUB CAROUSEL HERO — figurine carousel; role-based crossfade over 650ms.
 * ========================================================================== */
const parseCarousel = (raw: string) => list(raw).map((row) => { const [src, bg] = row.split("::"); return { src: (src || "").trim(), bg: (bg || "#F4845F").trim() }; });
const toonhubHero: SectionDef = {
  type: "toonhub-hero",
  name: "Carousel Hero (Toon)",
  category: "Hero",
  subcategory: "2D",
  blurb: "Figurine carousel with crossfading background + ghost text",
  defaults: {
    brand: "TOONHUB",
    ghost: "3D SHAPE",
    headline: "TOONHUB FIGURINES",
    paragraph: "The artwork is stunning, shipped fully prepared. The finish is a vision, the 3D craft is flawless. Many thanks! Order now.",
    discover: "DISCOVER IT",
    items: [
      "https://fifth-gentle-45902158.figma.site/_components/v2/4de492f6d9cf8244ad5293233e5c6f52407d42fc/1.02464a56.png::#F4845F",
      "https://fifth-gentle-45902158.figma.site/_components/v2/4de492f6d9cf8244ad5293233e5c6f52407d42fc/2.b977faab.png::#6BBF7A",
      "https://fifth-gentle-45902158.figma.site/_components/v2/4de492f6d9cf8244ad5293233e5c6f52407d42fc/3.4df853b4.png::#E882B4",
      "https://fifth-gentle-45902158.figma.site/_components/v2/4de492f6d9cf8244ad5293233e5c6f52407d42fc/4.4457fbce.png::#6EB5FF",
    ].join(" | "),
  },
  fields: [
    f.text("brand", "Brand label"),
    f.text("ghost", "Ghost text (behind)"),
    f.text("headline", "Headline"),
    f.area("paragraph", "Paragraph"),
    f.text("discover", "Bottom-right link"),
    f.list("items", "Figurines", [{ key: "src", label: "Image URL" }, { key: "bg", label: "BG color (#hex)" }]),
  ],
  Preview: ({ props }) => (
    <Carousel3D items={parseCarousel(p(props, "items"))} brand={p(props, "brand")} ghost={p(props, "ghost")} headline={p(props, "headline")} paragraph={p(props, "paragraph")} discover={p(props, "discover")} />
  ),
  emit: (props) => `<Carousel3D items={${JSON.stringify(parseCarousel(p(props, "items")))}} brand={${JSON.stringify(p(props, "brand"))}} ghost={${JSON.stringify(p(props, "ghost"))}} headline={${JSON.stringify(p(props, "headline"))}} paragraph={${JSON.stringify(p(props, "paragraph"))}} discover={${JSON.stringify(p(props, "discover"))}} />`,
};

/* ============================================================================
 * ORBIT HERO — orbiting avatars + count-up + typewriter heading (talent platform).
 * ========================================================================== */
const orbitHero: SectionDef = {
  type: "orbit-hero",
  name: "Orbit Hero (Talent)",
  category: "Hero",
  subcategory: "2D",
  blurb: "Rotating avatar orbits + count-up + typewriter headline",
  defaults: {
    bgImage: "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260624_111401_56af5012-2263-45d3-849a-8688084d7c2a.png&w=1280&q=85",
    heading: "Unlock Top Marketing Talent You Thought Was Out of Reach — Now Just One Click Away!",
    splitAt: 67,
    cta: "Start Project",
    stat: 20,
    statSuffix: "k+",
    statLabel: "Specialists",
    accent: "#A068FF",
    avatars: [
      "https://polo-pecan-73837341.figma.site/_assets/v11/aa51718fb3af3637e6d666b6543fc27a175fada6.png",
      "https://polo-pecan-73837341.figma.site/_assets/v11/ca755f7f93c1126fb8bdbf99ab364a33aa9ab272.png",
      "https://polo-pecan-73837341.figma.site/_assets/v11/dc01064c7093dcc32674876ee3cf5e41c4a485c6.png",
      "https://polo-pecan-73837341.figma.site/_assets/v11/d5470a58b02388336141575048720f19a50de832.png",
      "https://polo-pecan-73837341.figma.site/_assets/v11/018736aa5d0275c4ce56cfebaf2ae3007d81ca1e.png",
      "https://polo-pecan-73837341.figma.site/_assets/v11/c76d8a0b99676de31c014344bfaf75bad090758d.png",
      "https://polo-pecan-73837341.figma.site/_assets/v11/7b1b5f039de7b54cc9913e96c1923c3b15a157fa.png",
      "https://polo-pecan-73837341.figma.site/_assets/v11/9ae171d8895199349755c43fbff00e122221a027.png",
      "https://polo-pecan-73837341.figma.site/_assets/v11/926c9eb7b4bc1df846fa0e39f0b0dc3fefd80671.png",
    ].join(" | "),
  },
  fields: [
    f.img("bgImage", "Background image"),
    f.area("heading", "Heading (typewriter)"),
    f.range("splitAt", "Dark chars", 0, 120, 1, "Style"),
    f.text("cta", "CTA label"),
    f.range("stat", "Stat number", 1, 999, 1, "Content"),
    f.text("statSuffix", "Stat suffix"),
    f.text("statLabel", "Stat label"),
    f.color("accent", "Accent"),
    f.list("avatars", "Avatars", [{ key: "src", label: "Image URL" }]),
  ],
  Preview: ({ props }) => (
    <OrbitHero bgImage={p(props, "bgImage")} heading={p(props, "heading")} splitAt={pn(props, "splitAt", 67)} cta={p(props, "cta")} stat={pn(props, "stat", 20)} statSuffix={p(props, "statSuffix")} statLabel={p(props, "statLabel")} accent={p(props, "accent", "#A068FF")} avatars={list(p(props, "avatars"))} />
  ),
  emit: (props) => `<OrbitHero bgImage={${JSON.stringify(p(props, "bgImage"))}} heading={${JSON.stringify(p(props, "heading"))}} splitAt={${pn(props, "splitAt", 67)}} cta={${JSON.stringify(p(props, "cta"))}} stat={${pn(props, "stat", 20)}} statSuffix={${JSON.stringify(p(props, "statSuffix"))}} statLabel={${JSON.stringify(p(props, "statLabel"))}} accent={${JSON.stringify(p(props, "accent", "#A068FF"))}} avatars={${JSON.stringify(list(p(props, "avatars")))}} />`,
};

/* ============================================================================
 * SHADER HERO — animated RGB sine-wave WebGL background + glass CTA overlay.
 * ========================================================================== */
const shaderHero: SectionDef = {
  type: "shader-hero",
  name: "Shader Hero (WebGL)",
  category: "Hero",
  subcategory: "3D",
  blurb: "Animated RGB sine-wave shader background + glass button",
  defaults: {
    heading: "Design is Everything",
    subtitle: "Unleashing creativity through bold visuals, seamless interfaces, and limitless possibilities.",
    badge: "Available for New Projects",
    cta: "Let's Go",
    xScale: 1,
    yScale: 0.5,
    distortion: 0.05,
  },
  fields: [
    f.area("heading", "Heading"),
    f.area("subtitle", "Subtitle"),
    f.text("badge", "Availability badge"),
    f.text("cta", "CTA label"),
    f.range("xScale", "Wave frequency", 0.2, 4, 0.1, "Style"),
    f.range("yScale", "Wave height", 0.1, 1.5, 0.05, "Style"),
    f.range("distortion", "RGB distortion", 0, 0.4, 0.01, "Style"),
  ],
  Preview: ({ props }) => (
    <ShaderHero heading={p(props, "heading")} subtitle={p(props, "subtitle")} badge={p(props, "badge")} cta={p(props, "cta")} xScale={pn(props, "xScale", 1)} yScale={pn(props, "yScale", 0.5)} distortion={pn(props, "distortion", 0.05)} />
  ),
  emit: (props) => `<ShaderHero heading={${JSON.stringify(p(props, "heading"))}} subtitle={${JSON.stringify(p(props, "subtitle"))}} badge={${JSON.stringify(p(props, "badge"))}} cta={${JSON.stringify(p(props, "cta"))}} xScale={${pn(props, "xScale", 1)}} yScale={${pn(props, "yScale", 0.5)}} distortion={${pn(props, "distortion", 0.05)}} />`,
};

/* ============================================================================
 * HERO PARALLAX — 3 card rows slide opposite ways with a 3D tilt on scroll.
 * ========================================================================== */
const PARALLAX_IMGS = [
  "photo-1506744038136-46273834b3fb", "photo-1519681393784-d120267933ba", "photo-1441974231531-c6227db76b6e", "photo-1470071459604-3b5ec3a7fe05", "photo-1469474968028-56623f02e42e",
  "photo-1500534314209-a25ddb2bd429", "photo-1490481651871-ab68de25d43d", "photo-1441984904996-e0b6ba687e04", "photo-1487014679447-9f8336841d58", "photo-1498050108023-c5249f4df085",
  "photo-1517694712202-14dd9538aa97", "photo-1531403009284-440f080d1e12", "photo-1461749280684-dccba630e2f6", "photo-1504384308090-c894fdcc538d", "photo-1451187580459-43490279c0fa",
];
const parseProducts = (raw: string) => list(raw).map((row) => { const [thumbnail, title, link] = row.split("::"); return { thumbnail: (thumbnail || "").trim(), title: (title || "Project").trim(), link: (link || "#").trim() }; });
const heroParallax: SectionDef = {
  type: "hero-parallax",
  name: "Hero Parallax (3D)",
  category: "Hero",
  subcategory: "2D",
  blurb: "3 rows of cards slide opposite ways with a 3D tilt as you scroll",
  defaults: {
    heading: "The Ultimate\ndevelopment studio",
    subtitle: "We build beautiful products with the latest technologies and frameworks — a team of passionate developers and designers.",
    products: PARALLAX_IMGS.map((id, i) => `https://images.unsplash.com/${id}?auto=format&fit=crop&q=80&w=600&h=600::Project ${i + 1}::#`).join(" | "),
  },
  fields: [
    f.area("heading", "Heading"),
    f.area("subtitle", "Subtitle"),
    f.list("products", "Cards", [{ key: "thumbnail", label: "Image URL" }, { key: "title", label: "Title" }, { key: "link", label: "Link" }]),
  ],
  Preview: ({ props }) => (
    <HeroParallax products={parseProducts(p(props, "products"))} heading={p(props, "heading")} subtitle={p(props, "subtitle")} />
  ),
  emit: (props) => `<HeroParallax products={${JSON.stringify(parseProducts(p(props, "products")))}} heading={${JSON.stringify(p(props, "heading"))}} subtitle={${JSON.stringify(p(props, "subtitle"))}} />`,
};

/* ============================================================================
 * HALIDE HERO — 3D-tilted image-layer stack with mouse parallax + grain.
 * ========================================================================== */
const halideHero: SectionDef = {
  type: "halide-hero",
  name: "Halide Hero (3D Layers)",
  category: "Hero",
  subcategory: "2D",
  blurb: "3D-tilted photo-layer stack, mouse parallax, film grain",
  defaults: {
    img1: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&q=80&w=1200",
    img2: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&q=80&w=1200",
    img3: "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&q=80&w=1200",
    brand: "HALIDE_CORE",
    coord1: "LATITUDE: 34.0522° N",
    coord2: "FOCAL DEPTH: 80MM",
    title: "SILVER\nSULPHIDE",
    archiveA: "[ ARCHIVE 2024 ]",
    archiveB: "SURFACE TENSION & TOPOGRAPHICAL LIGHT",
    cta: "EXPLORE DEPTH",
    accent: "#ff3c00",
  },
  fields: [
    f.img("img1", "Layer 1 image"), f.img("img2", "Layer 2 image"), f.img("img3", "Layer 3 image"),
    f.text("brand", "Brand tag"),
    f.text("coord1", "Coordinate line 1"), f.text("coord2", "Coordinate line 2"),
    f.area("title", "Title (use line breaks)"),
    f.text("archiveA", "Archive line 1"), f.text("archiveB", "Archive line 2"),
    f.text("cta", "CTA label"),
    f.color("accent", "Accent"),
  ],
  Preview: ({ props }) => (
    <HalideHero img1={p(props, "img1")} img2={p(props, "img2")} img3={p(props, "img3")} brand={p(props, "brand")} coord1={p(props, "coord1")} coord2={p(props, "coord2")} title={p(props, "title")} archiveA={p(props, "archiveA")} archiveB={p(props, "archiveB")} cta={p(props, "cta")} accent={p(props, "accent", "#ff3c00")} />
  ),
  emit: (props) => `<HalideHero img1={${JSON.stringify(p(props, "img1"))}} img2={${JSON.stringify(p(props, "img2"))}} img3={${JSON.stringify(p(props, "img3"))}} brand={${JSON.stringify(p(props, "brand"))}} coord1={${JSON.stringify(p(props, "coord1"))}} coord2={${JSON.stringify(p(props, "coord2"))}} title={${JSON.stringify(p(props, "title"))}} archiveA={${JSON.stringify(p(props, "archiveA"))}} archiveB={${JSON.stringify(p(props, "archiveB"))}} cta={${JSON.stringify(p(props, "cta"))}} accent={${JSON.stringify(p(props, "accent", "#ff3c00"))}} />`,
};

/* ============================================================================
 * ZOOM PARALLAX GALLERY — images scale up + fan out over a 300vh scroll pin.
 * ========================================================================== */
const ZOOM_IMGS = [
  "photo-1486406146926-c627a92ad1ab", "photo-1449824913935-59a10b8d2000", "photo-1557683316-973673baf926",
  "photo-1506905925346-21bda4d32df4", "photo-1618005182384-a83a8bd57fbe", "photo-1439066615861-d1af74d74000", "photo-1441974231531-c6227db76b6e",
];
const parseZoom = (raw: string) => list(raw).map((row) => { const [src, alt] = row.split("::"); return { src: (src || "").trim(), alt: (alt || "").trim() }; });
const zoomParallax: SectionDef = {
  type: "zoom-parallax",
  name: "Zoom Parallax Gallery",
  category: "Gallery",
  blurb: "Images scale up & fan out as you scroll (pinned)",
  defaults: {
    heading: "Scroll to zoom",
    images: ZOOM_IMGS.map((id) => `https://images.unsplash.com/${id}?w=1280&h=720&fit=crop&crop=entropy&auto=format&q=80::`).join(" | "),
  },
  fields: [
    f.text("heading", "Intro heading (optional)"),
    f.list("images", "Images (max 7)", [{ key: "src", label: "Image URL" }, { key: "alt", label: "Alt text" }]),
  ],
  Preview: ({ props }) => (
    <ZoomParallax heading={p(props, "heading")} images={parseZoom(p(props, "images"))} />
  ),
  emit: (props) => `<ZoomParallax heading={${JSON.stringify(p(props, "heading"))}} images={${JSON.stringify(parseZoom(p(props, "images")))}} />`,
};

/* ============================================================================
 * PROMO HERO — nav + headline + dual CTAs + logo marquee with blurred edges.
 * ========================================================================== */
const PROMO_LOGOS = [
  "https://html.tailus.io/blocks/customers/nvidia.svg", "https://html.tailus.io/blocks/customers/column.svg",
  "https://html.tailus.io/blocks/customers/github.svg", "https://html.tailus.io/blocks/customers/nike.svg",
  "https://html.tailus.io/blocks/customers/lemonsqueezy.svg", "https://html.tailus.io/blocks/customers/laravel.svg",
  "https://html.tailus.io/blocks/customers/openai.svg",
];
const promoHero: SectionDef = {
  type: "promo-hero",
  name: "Promo Hero — Logo Marquee",
  category: "Hero",
  subcategory: "2D",
  blurb: "Nav + headline + CTAs + scrolling logo strip with blurred edges",
  defaults: {
    brand: "NS",
    menu: "Features | Solution | Pricing | About",
    headline: "Ship 10x Faster with NS",
    subtitle: "Highly customizable components for building modern websites and applications that look and feel the way you mean it.",
    cta1: "Start Building",
    cta2: "Request a demo",
    image: "https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&q=80&w=1000",
    teams: "Powering the best teams",
    logos: PROMO_LOGOS.join(" | "),
  },
  fields: [
    f.text("brand", "Brand"),
    f.list("menu", "Menu items", [{ key: "label", label: "Item" }]),
    f.area("headline", "Headline"),
    f.area("subtitle", "Subtitle"),
    f.text("cta1", "Primary CTA"),
    f.text("cta2", "Secondary CTA"),
    f.img("image", "Abstract image"),
    f.text("teams", "Logo strip label"),
    f.list("logos", "Logos", [{ key: "url", label: "Logo URL" }]),
  ],
  Preview: ({ props, theme }) => {
    const logos = list(p(props, "logos"));
    return (
      <section className="relative w-full overflow-hidden" style={{ background: theme.background, color: theme.foreground }}>
        <nav className="mx-auto flex max-w-6xl items-center justify-between border-b px-6 py-4" style={{ borderColor: mix(theme.foreground, 10) }}>
          <span className="text-xl font-bold" style={{ color: theme.primary }}>{p(props, "brand")}</span>
          <ul className="hidden gap-8 text-sm @[768px]:flex" style={{ color: theme.muted }}>{list(p(props, "menu")).map((m, i) => <li key={i}>{m}</li>)}</ul>
          <div className="flex gap-2">
            <button className="rounded-md border px-3 py-1.5 text-sm" style={{ borderColor: mix(theme.foreground, 15), color: theme.foreground }}>Login</button>
            <button className="rounded-md px-3 py-1.5 text-sm font-semibold text-white" style={{ background: theme.primary }}>Sign Up</button>
          </div>
        </nav>
        <div className="relative mx-auto grid max-w-6xl items-center gap-8 px-6 pb-16 pt-16 @[1024px]:grid-cols-2 @[1024px]:pb-24 @[1024px]:pt-28">
          <div className="max-w-lg text-center @[1024px]:text-left">
            <h1 className="text-5xl font-medium @[768px]:text-6xl" style={{ color: theme.foreground }}>{p(props, "headline")}</h1>
            <p className="mt-6 text-lg" style={{ color: theme.muted }}>{p(props, "subtitle")}</p>
            <div className="mt-10 flex flex-col justify-center gap-2 @[640px]:flex-row @[1024px]:justify-start">
              <button className="rounded-md px-5 py-3 text-base font-semibold text-white" style={{ background: theme.primary }}>{p(props, "cta1")}</button>
              <button className="rounded-md px-5 py-3 text-base font-semibold" style={{ color: theme.foreground }}>{p(props, "cta2")}</button>
            </div>
          </div>
          <img src={p(props, "image")} alt="" className="h-56 w-full rounded-2xl object-cover @[768px]:h-80" />
        </div>
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-6 px-6 pb-16 @[768px]:flex-row">
          <p className="shrink-0 text-sm @[768px]:border-r @[768px]:pr-6" style={{ color: theme.muted, borderColor: mix(theme.foreground, 10) }}>{p(props, "teams")}</p>
          <div className="lm-wrap relative flex-1" style={{ ["--sa-mask" as any]: "linear-gradient(90deg,transparent,#000 10%,#000 90%,transparent)", WebkitMaskImage: "linear-gradient(90deg,transparent,#000 10%,#000 90%,transparent)", maskImage: "linear-gradient(90deg,transparent,#000 10%,#000 90%,transparent)", display: "flex", overflow: "hidden" }}>
            <div className="lm-track" style={{ display: "flex", gap: "4rem", paddingRight: "4rem", width: "max-content", alignItems: "center", animation: "lm-marq 22s linear infinite" }}>
              {[...logos, ...logos].map((src, i) => <img key={i} src={src} alt="" className="h-5 w-auto" style={{ filter: isLightHexLocal(theme.background) ? "none" : "invert(1)", opacity: 0.8 }} />)}
            </div>
          </div>
        </div>
        <style>{MARQUEE_CSS}</style>
      </section>
    );
  },
  emit: (props) => {
    const logos = list(p(props, "logos"));
    const imgs = [...logos, ...logos].map((src) => `<img src=${JSON.stringify(src)} alt="" className="h-5 w-auto" style={{ opacity: 0.8 }} />`).join("");
    return `<section className="relative w-full overflow-hidden" style={{ background: "var(--bg)", color: "var(--fg)" }}>
      <nav className="mx-auto flex max-w-6xl items-center justify-between border-b px-6 py-4" style={{ borderColor: "color-mix(in srgb, var(--fg) 10%, transparent)" }}>
        <span className="text-xl font-bold" style={{ color: "var(--primary)" }}>${t(p(props, "brand"))}</span>
        <ul className="hidden gap-8 text-sm md:flex ${MUTED}">${list(p(props, "menu")).map((m) => `<li>${t(m)}</li>`).join("")}</ul>
        <div className="flex gap-2">
          <button onClick={() => console.log("Button Clicked")} className="rounded-md border px-3 py-1.5 text-sm ${FG}" style={{ borderColor: "color-mix(in srgb, var(--fg) 15%, transparent)" }}>Login</button>
          <button onClick={() => console.log("Button Clicked")} className="rounded-md px-3 py-1.5 text-sm font-semibold text-white" style={{ background: "var(--primary)" }}>Sign Up</button>
        </div>
      </nav>
      <div className="relative mx-auto grid max-w-6xl items-center gap-8 px-6 pb-16 pt-16 md:grid-cols-2 md:pb-24 md:pt-28">
        <div className="max-w-lg text-center md:text-left">
          <h1 className="text-5xl font-medium md:text-6xl ${FG}">${t(p(props, "headline"))}</h1>
          <p className="mt-6 text-lg ${MUTED}">${t(p(props, "subtitle"))}</p>
          <div className="mt-10 flex flex-col justify-center gap-2 sm:flex-row md:justify-start">
            <button onClick={() => console.log("Button Clicked")} className="rounded-md px-5 py-3 text-base font-semibold text-white" style={{ background: "var(--primary)" }}>${t(p(props, "cta1"))}</button>
            <button onClick={() => console.log("Button Clicked")} className="rounded-md px-5 py-3 text-base font-semibold ${FG}">${t(p(props, "cta2"))}</button>
          </div>
        </div>
        <img src=${JSON.stringify(p(props, "image"))} alt="" className="h-56 w-full rounded-2xl object-cover md:h-80" />
      </div>
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-6 px-6 pb-16 md:flex-row">
        <p className="shrink-0 text-sm md:border-r md:pr-6 ${MUTED}" style={{ borderColor: "color-mix(in srgb, var(--fg) 10%, transparent)" }}>${t(p(props, "teams"))}</p>
        <div className="lm-wrap relative flex-1" style={{ WebkitMaskImage: "linear-gradient(90deg,transparent,#000 10%,#000 90%,transparent)", maskImage: "linear-gradient(90deg,transparent,#000 10%,#000 90%,transparent)", display: "flex", overflow: "hidden" }}>
          <div className="lm-track" style={{ display: "flex", gap: "4rem", paddingRight: "4rem", width: "max-content", alignItems: "center", animation: "lm-marq 22s linear infinite" }}>${imgs}</div>
        </div>
      </div>
      <style>{${JSON.stringify(MARQUEE_CSS)}}</style>
    </section>`;
  },
};

/* ============================================================================
 * GLSL HILLS HERO — animated wireframe hills (three.js), light/dark/random mode.
 * ========================================================================== */
const HERO_MODES = ["random", "dark", "light"];
const glslHillsHero: SectionDef = {
  type: "glsl-hills-hero",
  name: "GLSL Hills Hero",
  category: "Hero",
  subcategory: "3D",
  blurb: "Animated flowing wireframe hills + light/dark/random mode",
  defaults: {
    mode: "random",
    eyebrow: "Designs That Speak",
    title: "Louder Than Words",
    subtitle: "We craft stunning visuals and user-friendly experiences that help your brand stand out and connect with your audience.",
    speed: 0.5,
  },
  fields: [
    f.select("mode", "Mode", HERO_MODES),
    f.text("eyebrow", "Eyebrow (italic line)"),
    f.text("title", "Title"),
    f.area("subtitle", "Subtitle"),
    f.range("speed", "Speed", 0.1, 2, 0.1, "Style"),
  ],
  Preview: ({ props }) => (
    <GLSLHillsHero mode={p(props, "mode", "random")} eyebrow={p(props, "eyebrow")} title={p(props, "title")} subtitle={p(props, "subtitle")} speed={pn(props, "speed", 0.5)} />
  ),
  emit: (props) => `<GLSLHillsHero mode={${JSON.stringify(p(props, "mode", "random"))}} eyebrow={${JSON.stringify(p(props, "eyebrow"))}} title={${JSON.stringify(p(props, "title"))}} subtitle={${JSON.stringify(p(props, "subtitle"))}} speed={${pn(props, "speed", 0.5)}} />`,
};

/* ============================================================================
 * PARTICLE CANVAS HERO — WebGL rainbow particle fountain following the cursor.
 * ========================================================================== */
const particleHero: SectionDef = {
  type: "particle-hero",
  name: "Particle Fountain Hero",
  category: "Hero",
  subcategory: "3D",
  blurb: "WebGL hue-cycling particle fountain that follows the cursor",
  defaults: {
    title: "MOVE YOUR MOUSE",
    subtitle: "A living fountain of light that follows your every move.",
    cta: "Get Started",
    maxParticles: 1000,
    sizeMin: 2,
    sizeMax: 5,
    speed: 2,
  },
  fields: [
    f.text("title", "Title"),
    f.area("subtitle", "Subtitle"),
    f.text("cta", "CTA label"),
    f.range("maxParticles", "Max particles", 200, 3000, 100, "Style"),
    f.range("sizeMin", "Particle size min", 1, 8, 1, "Style"),
    f.range("sizeMax", "Particle size max", 2, 16, 1, "Style"),
    f.range("speed", "Emit speed", 0.5, 5, 0.5, "Style"),
  ],
  Preview: ({ props }) => (
    <section className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden bg-black px-4 text-center">
      <ParticleCanvas maxParticles={pn(props, "maxParticles", 1000)} sizeMin={pn(props, "sizeMin", 2)} sizeMax={pn(props, "sizeMax", 5)} speed={pn(props, "speed", 2)} />
      <div className="pointer-events-none relative z-10 flex flex-col items-center">
        <h1 className="mx-auto max-w-4xl text-5xl font-black uppercase leading-none tracking-tight text-white @[768px]:text-8xl">{p(props, "title")}</h1>
        <p className="mx-auto mt-6 max-w-xl text-sm text-white/70 @[768px]:text-lg">{p(props, "subtitle")}</p>
        <button className="pointer-events-auto mt-10 rounded-full bg-white px-8 py-3 text-sm font-semibold text-black transition-transform hover:scale-105">{p(props, "cta")}</button>
      </div>
    </section>
  ),
  emit: (props) => `<section className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden bg-black px-4 text-center">
      <ParticleCanvas maxParticles={${pn(props, "maxParticles", 1000)}} sizeMin={${pn(props, "sizeMin", 2)}} sizeMax={${pn(props, "sizeMax", 5)}} speed={${pn(props, "speed", 2)}} />
      <div className="pointer-events-none relative z-10 flex flex-col items-center">
        <h1 className="mx-auto max-w-4xl text-5xl font-black uppercase leading-none tracking-tight text-white md:text-8xl">${t(p(props, "title"))}</h1>
        <p className="mx-auto mt-6 max-w-xl text-sm text-white/70 md:text-lg">${t(p(props, "subtitle"))}</p>
        <button onClick={() => console.log("Button Clicked")} className="pointer-events-auto mt-10 rounded-full bg-white px-8 py-3 text-sm font-semibold text-black transition-transform hover:scale-105">${t(p(props, "cta"))}</button>
      </div>
    </section>`,
};

/* ============================================================================
 * ZEDIAN PORTFOLIO HERO — outline headline + draggable floating ID card.
 * ========================================================================== */
const zedianHero: SectionDef = {
  type: "zedian-hero",
  name: "Portfolio Hero — ID Card",
  category: "Hero",
  subcategory: "2D",
  blurb: "Dark portfolio hero with outline headline + draggable ID badge",
  defaults: {
    eyebrow: "UX/UI DESIGNER",
    titleLine1: "DIGITAL",
    titleLine2: "EXPERIENCES",
    body: "I craft high-end digital experiences where bold design meets flawless engineering — turning ideas into interfaces people remember.",
    cta1: "View My Work",
    cta2: "Contact Me",
    portrait: "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?q=80&w=600&auto=format&fit=crop",
    cardName: "Zedian.",
    cardRole: "Lead UX/UI Designer",
    bgWord: "DESIGN",
  },
  fields: [
    f.text("eyebrow", "Eyebrow"),
    f.text("titleLine1", "Title line 1 (solid)"),
    f.text("titleLine2", "Title line 2 (outline)"),
    f.area("body", "Body"),
    f.text("cta1", "Primary CTA"),
    f.text("cta2", "Secondary CTA"),
    f.img("portrait", "Portrait image"),
    f.text("cardName", "Card name"),
    f.text("cardRole", "Card role"),
    f.text("bgWord", "Background word"),
  ],
  Preview: ({ props, theme }) => (
    <ZedianHero
      eyebrow={p(props, "eyebrow")}
      titleLine1={p(props, "titleLine1")}
      titleLine2={p(props, "titleLine2")}
      body={p(props, "body")}
      cta1={p(props, "cta1")}
      cta2={p(props, "cta2")}
      portrait={p(props, "portrait")}
      cardName={p(props, "cardName")}
      cardRole={p(props, "cardRole")}
      bgWord={p(props, "bgWord")}
      accent={theme.primary}
      bg={theme.background}
      fg={theme.foreground}
    />
  ),
  emit: (props) => `<ZedianHero eyebrow={${JSON.stringify(p(props, "eyebrow"))}} titleLine1={${JSON.stringify(p(props, "titleLine1"))}} titleLine2={${JSON.stringify(p(props, "titleLine2"))}} body={${JSON.stringify(p(props, "body"))}} cta1={${JSON.stringify(p(props, "cta1"))}} cta2={${JSON.stringify(p(props, "cta2"))}} portrait={${JSON.stringify(p(props, "portrait"))}} cardName={${JSON.stringify(p(props, "cardName"))}} cardRole={${JSON.stringify(p(props, "cardRole"))}} bgWord={${JSON.stringify(p(props, "bgWord"))}} accent="var(--primary)" bg="var(--bg)" fg="var(--fg)" />`,
};

/* ============================================================================
 * EATHAN HERO — high-contrast creative-director portfolio (three.js particles).
 * ========================================================================== */
const eathanHero: SectionDef = {
  type: "eathan-hero",
  name: "Creative Director Hero",
  category: "Hero",
  subcategory: "3D",
  blurb: "High-contrast portfolio: particle field, scramble headline, cut-out",
  defaults: {
    logo: "EATHAN",
    links: "ARCHIVE | PROCESS | LABS",
    action: "COMMISSION",
    headTop: "DESIGN WITH",
    words: "PURPOSE | IMPACT | INTENT",
    bio: "I'm Eathan — a freelance UI/UX designer crafting bold, high-contrast digital experiences that are intuitive, impactful, and built to stand out.",
    heroImage: "https://strvid.nyc3.cdn.digitaloceanspaces.com/motionsite/hero_main_1.png.png",
    marquee: "EATHAN ROY // CREATIVE DIRECTOR //",
    lineColor: "#88aaff",
  },
  fields: [
    f.text("logo", "Logo text"),
    f.list("links", "Nav links", [{ key: "label", label: "Link" }]),
    f.text("action", "Action button"),
    f.text("headTop", "Headline top (outline)"),
    f.list("words", "Rotating words", [{ key: "word", label: "Word" }]),
    f.area("bio", "Bio"),
    f.img("heroImage", "Hero cut-out image"),
    f.text("marquee", "Footer marquee"),
    f.color("lineColor", "Energy line color", "Style"),
  ],
  Preview: ({ props, theme }) => (
    <EathanHero
      logo={p(props, "logo")}
      links={p(props, "links")}
      action={p(props, "action")}
      headTop={p(props, "headTop")}
      words={p(props, "words")}
      bio={p(props, "bio")}
      heroImage={p(props, "heroImage")}
      marquee={p(props, "marquee")}
      accent={theme.primary}
      bg={theme.background}
      fg={theme.foreground}
      lineColor={p(props, "lineColor", "#88aaff")}
    />
  ),
  emit: (props) => `<EathanHero logo={${JSON.stringify(p(props, "logo"))}} links={${JSON.stringify(p(props, "links"))}} action={${JSON.stringify(p(props, "action"))}} headTop={${JSON.stringify(p(props, "headTop"))}} words={${JSON.stringify(p(props, "words"))}} bio={${JSON.stringify(p(props, "bio"))}} heroImage={${JSON.stringify(p(props, "heroImage"))}} marquee={${JSON.stringify(p(props, "marquee"))}} accent="var(--primary)" bg="var(--bg)" fg="var(--fg)" lineColor={${JSON.stringify(p(props, "lineColor", "#88aaff"))}} />`,
};

/* ============================================================================
 * ECONEXA HERO — light premium eco hero: floating video + trusted-by row.
 * ========================================================================== */
const ARROW_SVG = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg>';
const LEAF_SVG = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6"/></svg>';
const econexaHero: SectionDef = {
  type: "econexa-hero",
  name: "Eco Hero — Floating Video",
  category: "Hero",
  subcategory: "2D",
  blurb: "Light sustainable hero with a floating video + trusted-by logos",
  defaults: {
    logo: "EcoNexa",
    links: "Home | Services | Projects | About | Contact",
    navCta: "Get Started",
    overline: "Sustainable Solutions",
    title: "Building a Greener Future Together",
    body: "We empower communities and businesses with sustainable solutions that cut costs, reduce impact, and build a cleaner tomorrow.",
    cta: "Get Started",
    trustedLabel: "Trusted by industry leaders",
    trusted: "GreenFuture | EcoBuild | SolarCity | PureGrid",
    video: "https://strvid.nyc3.cdn.digitaloceanspaces.com/motionsite/floating_island_bg_hero.mp4",
  },
  fields: [
    f.text("logo", "Logo text"),
    f.list("links", "Nav links", [{ key: "label", label: "Link" }]),
    f.text("navCta", "Nav button"),
    f.text("overline", "Overline"),
    f.area("title", "Headline"),
    f.area("body", "Body"),
    f.text("cta", "CTA button"),
    f.text("trustedLabel", "Trusted-by label"),
    f.list("trusted", "Trusted companies", [{ key: "name", label: "Name" }]),
    f.text("video", "Hero video URL"),
  ],
  Preview: ({ props, theme }) => (
    <section className="relative w-full overflow-hidden" style={{ background: theme.background, color: theme.foreground }}>
      <header className="sticky top-0 z-30 flex items-center justify-between px-6 py-5 @[900px]:px-8" style={{ background: mix(theme.background, 70), backdropFilter: "blur(12px)" }}>
        <div className="flex items-center gap-2 text-lg font-extrabold tracking-tight">
          <span className="grid h-7 w-7 place-items-center rounded-lg text-white" style={{ background: theme.primary }} dangerouslySetInnerHTML={{ __html: LEAF_SVG }} />
          {p(props, "logo")}
        </div>
        <nav className="hidden items-center gap-7 text-sm font-medium @[768px]:flex" style={{ color: theme.muted }}>
          {list(p(props, "links")).map((l, i) => <a key={i} href="#" className="transition-colors hover:opacity-70">{l}</a>)}
        </nav>
        <button className="rounded-xl px-5 py-2.5 text-sm font-semibold text-white transition-transform hover:scale-105" style={{ background: theme.primary }}>{p(props, "navCta")}</button>
      </header>

      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-6 py-16 @[900px]:grid-cols-[55fr_45fr] @[900px]:px-8 @[900px]:py-24">
        <div>
          <div className="mb-5 text-xs font-bold uppercase tracking-widest" style={{ color: theme.primary }}>{p(props, "overline")}</div>
          <h1 className="font-extrabold leading-[1.1] tracking-tight" style={{ fontSize: "clamp(2.5rem, 6vw, 4rem)" }}>{p(props, "title")}</h1>
          <p className="mt-6 max-w-lg text-base leading-relaxed @[900px]:text-lg" style={{ color: theme.muted }}>{p(props, "body")}</p>
          <button className="mt-8 inline-flex items-center gap-2 rounded-xl px-8 py-4 text-sm font-semibold text-white transition-transform hover:scale-105" style={{ background: theme.primary, boxShadow: `0 14px 34px ${mix(theme.primary, 30)}` }}>
            {p(props, "cta")}
            <span dangerouslySetInnerHTML={{ __html: ARROW_SVG }} />
          </button>
          <div className="mt-14">
            <div className="mb-4 text-xs font-semibold uppercase tracking-widest" style={{ color: theme.muted }}>{p(props, "trustedLabel")}</div>
            <div className="flex flex-wrap items-center gap-6" style={{ color: theme.muted }}>
              {list(p(props, "trusted")).map((n, i) => (
                <div key={i} className="flex items-center gap-1.5 text-sm font-semibold opacity-60">
                  <span dangerouslySetInnerHTML={{ __html: LEAF_SVG }} />{n}
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="relative flex items-center justify-center">
          <video src={p(props, "video")} autoPlay muted loop playsInline className="h-auto w-full object-contain opacity-40 @[900px]:opacity-100" style={{ mixBlendMode: "multiply" }} />
        </div>
      </div>
    </section>
  ),
  emit: (props) => `<section className="relative w-full overflow-hidden" style={{ background: "var(--bg)", color: "var(--fg)" }}>
      <header className="sticky top-0 z-30 flex items-center justify-between px-6 py-5 md:px-8" style={{ background: "color-mix(in srgb, var(--bg) 70%, transparent)", backdropFilter: "blur(12px)" }}>
        <div className="flex items-center gap-2 text-lg font-extrabold tracking-tight">
          <span className="grid h-7 w-7 place-items-center rounded-lg text-white" style={{ background: "var(--primary)" }} dangerouslySetInnerHTML={{ __html: ${JSON.stringify(LEAF_SVG)} }} />
          ${t(p(props, "logo"))}
        </div>
        <nav className="hidden items-center gap-7 text-sm font-medium md:flex ${MUTED}">
          ${list(p(props, "links")).map((l) => `<a href="#" className="transition-colors hover:opacity-70">${t(l)}</a>`).join("")}
        </nav>
        <button onClick={() => console.log("Button Clicked")} className="rounded-xl px-5 py-2.5 text-sm font-semibold text-white transition-transform hover:scale-105" style={{ background: "var(--primary)" }}>${t(p(props, "navCta"))}</button>
      </header>

      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-6 py-16 md:grid-cols-[55fr_45fr] md:px-8 md:py-24">
        <div>
          <div className="mb-5 text-xs font-bold uppercase tracking-widest" style={{ color: "var(--primary)" }}>${t(p(props, "overline"))}</div>
          <h1 className="font-extrabold leading-[1.1] tracking-tight" style={{ fontSize: "clamp(2.5rem, 6vw, 4rem)" }}>${t(p(props, "title"))}</h1>
          <p className="mt-6 max-w-lg text-base leading-relaxed md:text-lg ${MUTED}">${t(p(props, "body"))}</p>
          <button onClick={() => console.log("Button Clicked")} className="mt-8 inline-flex items-center gap-2 rounded-xl px-8 py-4 text-sm font-semibold text-white transition-transform hover:scale-105" style={{ background: "var(--primary)", boxShadow: "0 14px 34px color-mix(in srgb, var(--primary) 30%, transparent)" }}>
            ${t(p(props, "cta"))}
            <span dangerouslySetInnerHTML={{ __html: ${JSON.stringify(ARROW_SVG)} }} />
          </button>
          <div className="mt-14">
            <div className="mb-4 text-xs font-semibold uppercase tracking-widest ${MUTED}">${t(p(props, "trustedLabel"))}</div>
            <div className="flex flex-wrap items-center gap-6 ${MUTED}">
              ${list(p(props, "trusted")).map((n) => `<div className="flex items-center gap-1.5 text-sm font-semibold opacity-60"><span dangerouslySetInnerHTML={{ __html: ${JSON.stringify(LEAF_SVG)} }} />${t(n)}</div>`).join("")}
            </div>
          </div>
        </div>
        <div className="relative flex items-center justify-center">
          <video src=${JSON.stringify(p(props, "video"))} autoPlay muted loop playsInline className="h-auto w-full object-contain opacity-40 md:opacity-100" style={{ mixBlendMode: "multiply" }} />
        </div>
      </div>
    </section>`,
};

/* ============================================================================
 * STORM SCENE — dark rain + thunderstorm (wind-tilted rain, ground shatter,
 * lightning that the raindrops reflect). Everything editable.
 * ========================================================================== */
const stormScene: SectionDef = {
  type: "storm-scene",
  name: "Storm Scene — Rain & Thunder",
  category: "Hero",
  subcategory: "Rain",
  blurb: "Realistic rain tilted by wind, ground splash & reflecting lightning",
  defaults: {
    eyebrow: "Nocturne",
    title: "The Storm Breaks",
    subtitle: "Rain falls sideways in the wind while lightning splits the dark.",
    rainCount: 600,
    wind: 120,
    fallSpeed: 900,
    dropLength: 70,
    interval: 2,
    flashColor: "#dbe8ff",
    rainColor: "#9db4d0",
    clouds: 0.6,
  },
  fields: [
    f.text("eyebrow", "Eyebrow"),
    f.text("title", "Title"),
    f.area("subtitle", "Subtitle"),
    f.range("rainCount", "Rain quantity", 100, 1500, 50, "Storm"),
    f.range("wind", "Air flow (wind)", -600, 600, 20, "Storm"),
    f.range("fallSpeed", "Fall speed", 300, 1800, 50, "Storm"),
    f.range("dropLength", "Drop length", 20, 160, 5, "Storm"),
    f.range("interval", "Lightning interval (s)", 0.5, 8, 0.5, "Storm"),
    f.color("flashColor", "Lightning color", "Storm"),
    f.color("rainColor", "Rain color", "Storm"),
    f.range("clouds", "Storm clouds", 0, 1, 0.05, "Clouds"),
  ],
  Preview: ({ props, theme }) => (
    <StormScene
      eyebrow={p(props, "eyebrow")} title={p(props, "title")} subtitle={p(props, "subtitle")}
      rainCount={pn(props, "rainCount", 600)} wind={pn(props, "wind", 120)} fallSpeed={pn(props, "fallSpeed", 900)}
      dropLength={pn(props, "dropLength", 70)} interval={pn(props, "interval", 2)}
      flashColor={p(props, "flashColor", "#dbe8ff")} rainColor={p(props, "rainColor", "#9db4d0")} clouds={pn(props, "clouds", 0.6)}
      accent={theme.primary} bg={theme.background} fg={theme.foreground}
    />
  ),
  emit: (props) => `<StormScene eyebrow={${JSON.stringify(p(props, "eyebrow"))}} title={${JSON.stringify(p(props, "title"))}} subtitle={${JSON.stringify(p(props, "subtitle"))}} rainCount={${pn(props, "rainCount", 600)}} wind={${pn(props, "wind", 120)}} fallSpeed={${pn(props, "fallSpeed", 900)}} dropLength={${pn(props, "dropLength", 70)}} interval={${pn(props, "interval", 2)}} flashColor={${JSON.stringify(p(props, "flashColor", "#dbe8ff"))}} rainColor={${JSON.stringify(p(props, "rainColor", "#9db4d0"))}} clouds={${pn(props, "clouds", 0.6)}} accent="var(--primary)" bg="var(--bg)" fg="var(--fg)" />`,
};

const leafDrops: SectionDef = {
  type: "leaf-drops",
  name: "Leaf & Droplets — Macro",
  category: "Hero",
  subcategory: "Natural element",
  blurb: "Cordate leaf with refractive pendant droplets & blurred bokeh",
  defaults: {
    eyebrow: "Morning Dew",
    title: "A Single Drop",
    subtitle: "Caught at the tip of a leaf — swelling, glinting, letting go.",
    interval: 1.6,
    lightIntensity: 3, lightColor: "#fff4e0", reflectivity: 0.85,
    leafColor: "#3c7d34", bgTop: "#cfe8d0", bgBottom: "#20402a", exposure: 1.05,
  },
  fields: [
    f.text("eyebrow", "Eyebrow"),
    f.text("title", "Title"),
    f.area("subtitle", "Subtitle"),
    f.range("interval", "Drop interval (s)", 0.3, 6, 0.1, "Drops"),
    f.range("reflectivity", "Droplet reflectivity", 0, 1, 0.05, "Drops"),
    f.range("lightIntensity", "Light intensity", 0, 8, 0.2, "Light"),
    f.color("lightColor", "Light color", "Light"),
    f.color("leafColor", "Leaf color", "Scene"),
    f.color("bgTop", "Background (top)", "Scene"),
    f.color("bgBottom", "Background (bottom)", "Scene"),
    f.range("exposure", "Exposure", 0.4, 1.8, 0.05, "Scene"),
  ],
  Preview: ({ props, theme }) => (
    <LeafDrops
      eyebrow={p(props, "eyebrow")} title={p(props, "title")} subtitle={p(props, "subtitle")}
      interval={pn(props, "interval", 1.6)} lightIntensity={pn(props, "lightIntensity", 3)} lightColor={p(props, "lightColor", "#fff4e0")} reflectivity={pn(props, "reflectivity", 0.85)}
      leafColor={p(props, "leafColor", "#3c7d34")} bgTop={p(props, "bgTop", "#cfe8d0")} bgBottom={p(props, "bgBottom", "#20402a")} exposure={pn(props, "exposure", 1.05)}
      accent={theme.primary} bg={theme.background} fg={theme.foreground}
    />
  ),
  emit: (props) => `<LeafDrops eyebrow={${JSON.stringify(p(props, "eyebrow"))}} title={${JSON.stringify(p(props, "title"))}} subtitle={${JSON.stringify(p(props, "subtitle"))}} interval={${pn(props, "interval", 1.6)}} lightIntensity={${pn(props, "lightIntensity", 3)}} lightColor={${JSON.stringify(p(props, "lightColor", "#fff4e0"))}} reflectivity={${pn(props, "reflectivity", 0.85)}} leafColor={${JSON.stringify(p(props, "leafColor", "#3c7d34"))}} bgTop={${JSON.stringify(p(props, "bgTop", "#cfe8d0"))}} bgBottom={${JSON.stringify(p(props, "bgBottom", "#20402a"))}} exposure={${pn(props, "exposure", 1.05)}} accent="var(--primary)" bg="var(--bg)" fg="var(--fg)" />`,
};

const lavaScene: SectionDef = {
  type: "lava-scene",
  name: "Lava — Molten Floor",
  category: "Hero",
  subcategory: "Natural element",
  blurb: "Flowing emissive lava floor, popping fire bubbles & scattering sparks",
  defaults: {
    eyebrow: "The Deep Below",
    title: "Rivers of Molten Rock",
    subtitle: "The crust splits and glows as bubbles burst and sparks spiral up into the dark.",
    lavaIntensity: 1.2, flow: 1, bubbleRate: 1, particles: 500, scatter: 0.6,
    lavaColor: "#ff5510", crustColor: "#180b08", exposure: 1.05, bg: "#0a0503",
  },
  fields: [
    f.text("eyebrow", "Eyebrow"),
    f.text("title", "Title"),
    f.area("subtitle", "Subtitle"),
    f.range("lavaIntensity", "Lava glow", 0.2, 3, 0.1, "Lava"),
    f.range("flow", "Flow speed", 0, 3, 0.1, "Lava"),
    f.range("bubbleRate", "Bubble rate", 0.2, 3, 0.1, "Fire"),
    f.range("particles", "Fire particles", 0, 900, 50, "Fire"),
    f.range("scatter", "Particle scatter", 0, 1, 0.05, "Fire"),
    f.color("lavaColor", "Lava color", "Lava"),
    f.color("crustColor", "Crust color", "Lava"),
    f.color("bg", "Background", "Scene"),
    f.range("exposure", "Exposure", 0.4, 1.8, 0.05, "Scene"),
  ],
  Preview: ({ props, theme }) => (
    <LavaScene
      eyebrow={p(props, "eyebrow")} title={p(props, "title")} subtitle={p(props, "subtitle")}
      lavaIntensity={pn(props, "lavaIntensity", 1.2)} flow={pn(props, "flow", 1)} bubbleRate={pn(props, "bubbleRate", 1)} particles={pn(props, "particles", 500)} scatter={pn(props, "scatter", 0.6)}
      lavaColor={p(props, "lavaColor", "#ff5510")} crustColor={p(props, "crustColor", "#180b08")} exposure={pn(props, "exposure", 1.05)}
      accent={theme.primary} bg={p(props, "bg", "#0a0503")} fg={theme.foreground}
    />
  ),
  emit: (props) => `<LavaScene eyebrow={${JSON.stringify(p(props, "eyebrow"))}} title={${JSON.stringify(p(props, "title"))}} subtitle={${JSON.stringify(p(props, "subtitle"))}} lavaIntensity={${pn(props, "lavaIntensity", 1.2)}} flow={${pn(props, "flow", 1)}} bubbleRate={${pn(props, "bubbleRate", 1)}} particles={${pn(props, "particles", 500)}} scatter={${pn(props, "scatter", 0.6)}} lavaColor={${JSON.stringify(p(props, "lavaColor", "#ff5510"))}} crustColor={${JSON.stringify(p(props, "crustColor", "#180b08"))}} exposure={${pn(props, "exposure", 1.05)}} accent="var(--primary)" bg={${JSON.stringify(p(props, "bg", "#0a0503"))}} fg="var(--fg)" />`,
};

/* ============================================================================
 * MEASURED — wearable landing hero + matching dark/frosted-glass sections.
 * ========================================================================== */
const MEASURED_BG = "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260713_140344_79e1296a-86d7-43fd-9b5f-63ffe560f291.png&w=1280&q=85";
const MEASURED_OVERLAY = "https://soft-zoom-63098134.figma.site/_assets/v11/3f10f1876e118f72a396e05a6c2d099569478272.png";
const MEASURED_VIDEO = "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260713_162101_0d7498c5-29bb-47bf-a99f-2773c0a880a9.mp4";
// Tailwind class recipe reproducing the frosted "liquid glass" look without external CSS.
const GLASS = "backdrop-blur-md bg-white/[0.03] border border-white/10 shadow-[inset_0_1px_1px_rgba(255,255,255,0.1)]";
// subtle 48px grid backdrop shared by the supporting sections
const gridBgStyle = { backgroundImage: "linear-gradient(#ffffff0d 1px,transparent 1px),linear-gradient(90deg,#ffffff0d 1px,transparent 1px)", backgroundSize: "48px 48px" } as const;

const measuredHero: SectionDef = {
  type: "measured-hero",
  name: "Measured — Spotlight Reveal",
  category: "Hero",
  subcategory: "2D",
  blurb: "Dark wearable hero: cursor spotlight reveals a video, parallax grid, glass nav",
  defaults: {
    heading: "Measured",
    nav: ["Device", "Real Stories", "Science", "Plans", "Reach Us"].join(" | "),
    cta: "Reserve Yours",
    bgImage: MEASURED_BG,
    overlayImage: MEASURED_OVERLAY,
    video: MEASURED_VIDEO,
    radius: 260,
    accent: "#4ade80",
  },
  fields: [
    f.text("heading", "Hero heading"),
    f.list("nav", "Nav items", [{ key: "label", label: "Label" }]),
    f.text("cta", "Reserve button label"),
    f.img("bgImage", "Background image"),
    f.img("overlayImage", "Overlay image"),
    f.url("video", "Reveal video (mp4)"),
    f.range("radius", "Spotlight radius", 120, 500, 10, "Style"),
    f.color("accent", "Accent dot", "Style"),
  ],
  Preview: ({ props }) => (
    <MeasuredHero
      heading={p(props, "heading", "Measured")}
      nav={list(p(props, "nav"))}
      cta={p(props, "cta", "Reserve Yours")}
      bgImage={p(props, "bgImage", MEASURED_BG)}
      overlayImage={p(props, "overlayImage", MEASURED_OVERLAY)}
      video={p(props, "video", MEASURED_VIDEO)}
      radius={pn(props, "radius", 260)}
      accent={p(props, "accent", "#4ade80")}
    />
  ),
  emit: (props) => `<MeasuredHero heading={${JSON.stringify(p(props, "heading", "Measured"))}} nav={${JSON.stringify(list(p(props, "nav")))}} cta={${JSON.stringify(p(props, "cta", "Reserve Yours"))}} bgImage={${JSON.stringify(p(props, "bgImage", MEASURED_BG))}} overlayImage={${JSON.stringify(p(props, "overlayImage", MEASURED_OVERLAY))}} video={${JSON.stringify(p(props, "video", MEASURED_VIDEO))}} radius={${pn(props, "radius", 260)}} accent={${JSON.stringify(p(props, "accent", "#4ade80"))}} />`,
};

const measuredMetrics: SectionDef = {
  type: "measured-metrics",
  name: "Measured — Metrics Band",
  category: "Statistics",
  blurb: "Dark frosted-glass stat cards over a subtle grid",
  defaults: {
    eyebrow: "The Science",
    title: "Health, measured to the decimal.",
    stats: ["0.1°C::skin temperature resolution", "24/7::continuous vitals", "14 days::single-charge battery", "98.6%::clinical-grade SpO₂"].join(" | "),
  },
  fields: [
    f.text("eyebrow", "Eyebrow"),
    f.area("title", "Title"),
    f.list("stats", "Stats", [{ key: "value", label: "Value" }, { key: "label", label: "Label" }]),
  ],
  Preview: ({ props }) => {
    const stats = list(p(props, "stats")).map((r) => r.split("::"));
    return (
      <section className="relative w-full overflow-hidden px-6 py-24" style={{ background: "#0a0a0a", color: "#fff" }}>
        <div className="pointer-events-none absolute inset-0 opacity-60" style={gridBgStyle} />
        <div className="relative mx-auto max-w-5xl text-center">
          <div className="mb-3 text-xs font-medium uppercase tracking-[0.3em] text-green-400">{p(props, "eyebrow")}</div>
          <h2 className="mx-auto max-w-2xl text-3xl font-medium tracking-tight @[768px]:text-4xl">{p(props, "title")}</h2>
          <div className="mt-12 grid grid-cols-2 gap-4 @[768px]:grid-cols-4">
            {stats.map(([v, l], i) => (
              <div key={i} className={`rounded-2xl p-6 text-left ${GLASS}`}>
                <div className="text-3xl font-semibold @[768px]:text-4xl">{v}</div>
                <div className="mt-2 text-sm text-white/60">{l}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  },
  emit: (props) => {
    const stats = list(p(props, "stats")).map((r) => r.split("::"));
    return `<section className="relative w-full overflow-hidden px-6 py-24" style={{ background: "#0a0a0a", color: "#fff" }}>
      <div className="pointer-events-none absolute inset-0 opacity-60" style={{ backgroundImage: "linear-gradient(#ffffff0d 1px,transparent 1px),linear-gradient(90deg,#ffffff0d 1px,transparent 1px)", backgroundSize: "48px 48px" }} />
      <div className="relative mx-auto max-w-5xl text-center">
        <div className="mb-3 text-xs font-medium uppercase tracking-[0.3em] text-green-400">${t(p(props, "eyebrow"))}</div>
        <h2 className="mx-auto max-w-2xl text-3xl font-medium tracking-tight md:text-4xl">${t(p(props, "title"))}</h2>
        <div className="mt-12 grid grid-cols-2 gap-4 md:grid-cols-4">
          ${stats.map(([v, l]) => `<div className="rounded-2xl p-6 text-left ${GLASS}">
            <div className="text-3xl font-semibold md:text-4xl">${t(v || "")}</div>
            <div className="mt-2 text-sm text-white/60">${t(l || "")}</div>
          </div>`).join("\n          ")}
        </div>
      </div>
    </section>`;
  },
};

const measuredFeatures: SectionDef = {
  type: "measured-features",
  name: "Measured — Device Features",
  category: "Features",
  blurb: "Three frosted-glass feature cards on a dark grid",
  defaults: {
    eyebrow: "The Device",
    title: "Engineered to disappear on your wrist.",
    items: [
      "Titanium shell::A 6-gram aerospace-grade case you forget you're wearing — water-safe to 100m.",
      "Always-on sensing::A 9-channel optical array reads heart, oxygen and temperature every second.",
      "Private by design::Your data is encrypted on-device. Nothing leaves without your say-so.",
    ].join(" | "),
  },
  fields: [
    f.text("eyebrow", "Eyebrow"),
    f.area("title", "Title"),
    f.list("items", "Feature cards", [{ key: "title", label: "Title" }, { key: "body", label: "Body", multiline: true }]),
  ],
  Preview: ({ props }) => {
    const items = list(p(props, "items")).map((r) => r.split("::"));
    return (
      <section className="relative w-full overflow-hidden px-6 py-24" style={{ background: "#0a0a0a", color: "#fff" }}>
        <div className="pointer-events-none absolute inset-0 opacity-60" style={gridBgStyle} />
        <div className="relative mx-auto max-w-6xl">
          <div className="mb-3 text-xs font-medium uppercase tracking-[0.3em] text-green-400">{p(props, "eyebrow")}</div>
          <h2 className="max-w-2xl text-3xl font-medium tracking-tight @[768px]:text-4xl">{p(props, "title")}</h2>
          <div className="mt-12 grid gap-4 @[768px]:grid-cols-3">
            {items.map(([tt, body], i) => (
              <div key={i} className={`rounded-2xl p-7 ${GLASS}`}>
                <span className="mb-5 inline-block h-2.5 w-2.5 rounded-full bg-green-400" />
                <div className="text-lg font-semibold">{tt}</div>
                <p className="mt-2 text-sm leading-relaxed text-white/60">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  },
  emit: (props) => {
    const items = list(p(props, "items")).map((r) => r.split("::"));
    return `<section className="relative w-full overflow-hidden px-6 py-24" style={{ background: "#0a0a0a", color: "#fff" }}>
      <div className="pointer-events-none absolute inset-0 opacity-60" style={{ backgroundImage: "linear-gradient(#ffffff0d 1px,transparent 1px),linear-gradient(90deg,#ffffff0d 1px,transparent 1px)", backgroundSize: "48px 48px" }} />
      <div className="relative mx-auto max-w-6xl">
        <div className="mb-3 text-xs font-medium uppercase tracking-[0.3em] text-green-400">${t(p(props, "eyebrow"))}</div>
        <h2 className="max-w-2xl text-3xl font-medium tracking-tight md:text-4xl">${t(p(props, "title"))}</h2>
        <div className="mt-12 grid gap-4 md:grid-cols-3">
          ${items.map(([tt, body]) => `<div className="rounded-2xl p-7 ${GLASS}">
            <span className="mb-5 inline-block h-2.5 w-2.5 rounded-full bg-green-400" />
            <div className="text-lg font-semibold">${t(tt || "")}</div>
            <p className="mt-2 text-sm leading-relaxed text-white/60">${t(body || "")}</p>
          </div>`).join("\n          ")}
        </div>
      </div>
    </section>`;
  },
};

const measuredTestimonials: SectionDef = {
  type: "measured-testimonials",
  name: "Measured — Real Stories",
  category: "Testimonials",
  blurb: "Frosted-glass quote cards on a dark grid",
  defaults: {
    eyebrow: "Real Stories",
    title: "The people who wear it, swear by it.",
    items: [
      "It caught a fever six hours before I felt a thing. Genuinely uncanny.::Dr. Lena Ortiz::Sports physician::https://i.pravatar.cc/96?img=47",
      "First wearable I haven't taken off in three months. The battery just doesn't quit.::Marcus Webb::Ultramarathoner::https://i.pravatar.cc/96?img=12",
      "The sleep data changed how I coach my whole team. Precise, and beautifully quiet about it.::Aisha Rahman::Performance lead::https://i.pravatar.cc/96?img=32",
    ].join(" | "),
  },
  fields: [
    f.text("eyebrow", "Eyebrow"),
    f.area("title", "Title"),
    f.list("items", "Testimonials", [
      { key: "quote", label: "Quote", multiline: true },
      { key: "name", label: "Name" },
      { key: "role", label: "Role" },
      { key: "avatar", label: "Avatar URL" },
    ]),
  ],
  Preview: ({ props }) => {
    const items = list(p(props, "items")).map((r) => r.split("::"));
    return (
      <section className="relative w-full overflow-hidden px-6 py-24" style={{ background: "#0a0a0a", color: "#fff" }}>
        <div className="pointer-events-none absolute inset-0 opacity-60" style={gridBgStyle} />
        <div className="relative mx-auto max-w-6xl">
          <div className="mb-3 text-xs font-medium uppercase tracking-[0.3em] text-green-400">{p(props, "eyebrow")}</div>
          <h2 className="max-w-2xl text-3xl font-medium tracking-tight @[768px]:text-4xl">{p(props, "title")}</h2>
          <div className="mt-12 grid gap-4 @[768px]:grid-cols-3">
            {items.map(([quote, name, role, avatar], i) => (
              <figure key={i} className={`flex flex-col rounded-2xl p-7 ${GLASS}`}>
                <blockquote className="flex-1 text-base leading-relaxed text-white/90">“{quote}”</blockquote>
                <figcaption className="mt-6 flex items-center gap-3">
                  <img src={avatar} alt="" className="h-10 w-10 rounded-full object-cover" />
                  <div>
                    <div className="text-sm font-semibold">{name}</div>
                    <div className="text-xs text-white/50">{role}</div>
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>
    );
  },
  emit: (props) => {
    const items = list(p(props, "items")).map((r) => r.split("::"));
    return `<section className="relative w-full overflow-hidden px-6 py-24" style={{ background: "#0a0a0a", color: "#fff" }}>
      <div className="pointer-events-none absolute inset-0 opacity-60" style={{ backgroundImage: "linear-gradient(#ffffff0d 1px,transparent 1px),linear-gradient(90deg,#ffffff0d 1px,transparent 1px)", backgroundSize: "48px 48px" }} />
      <div className="relative mx-auto max-w-6xl">
        <div className="mb-3 text-xs font-medium uppercase tracking-[0.3em] text-green-400">${t(p(props, "eyebrow"))}</div>
        <h2 className="max-w-2xl text-3xl font-medium tracking-tight md:text-4xl">${t(p(props, "title"))}</h2>
        <div className="mt-12 grid gap-4 md:grid-cols-3">
          ${items.map(([quote, name, role, avatar]) => `<figure className="flex flex-col rounded-2xl p-7 ${GLASS}">
            <blockquote className="flex-1 text-base leading-relaxed text-white/90">${t("“" + (quote || "") + "”")}</blockquote>
            <figcaption className="mt-6 flex items-center gap-3">
              <img src=${JSON.stringify(avatar || "")} alt="" className="h-10 w-10 rounded-full object-cover" />
              <div>
                <div className="text-sm font-semibold">${t(name || "")}</div>
                <div className="text-xs text-white/50">${t(role || "")}</div>
              </div>
            </figcaption>
          </figure>`).join("\n          ")}
        </div>
      </div>
    </section>`;
  },
};

const measuredCta: SectionDef = {
  type: "measured-cta",
  name: "Measured — Reserve CTA",
  category: "Call To Action",
  blurb: "Dark reserve band with a glass button + green status dot",
  defaults: {
    title: "Be among the first to feel it.",
    subtitle: "Reserve your Measured today. Fully refundable, ships spring 2026.",
    button: "Reserve Yours",
    accent: "#4ade80",
  },
  fields: [
    f.area("title", "Title"),
    f.area("subtitle", "Subtitle"),
    f.text("button", "Button label"),
    f.color("accent", "Accent dot", "Style"),
  ],
  Preview: ({ props }) => (
    <section className="relative w-full overflow-hidden px-6 py-28 text-center" style={{ background: "#0a0a0a", color: "#fff" }}>
      <div className="pointer-events-none absolute inset-0 opacity-60" style={gridBgStyle} />
      <div className="relative mx-auto max-w-2xl">
        <h2 className="text-4xl font-medium tracking-tight @[768px]:text-5xl">{p(props, "title")}</h2>
        <p className="mx-auto mt-5 max-w-lg text-white/60">{p(props, "subtitle")}</p>
        <button className={`mt-9 inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-medium text-white ${GLASS}`}>
          <span className="h-2 w-2 rounded-full" style={{ background: p(props, "accent", "#4ade80") }} />
          {p(props, "button")}
        </button>
      </div>
    </section>
  ),
  emit: (props) => `<section className="relative w-full overflow-hidden px-6 py-28 text-center" style={{ background: "#0a0a0a", color: "#fff" }}>
      <div className="pointer-events-none absolute inset-0 opacity-60" style={{ backgroundImage: "linear-gradient(#ffffff0d 1px,transparent 1px),linear-gradient(90deg,#ffffff0d 1px,transparent 1px)", backgroundSize: "48px 48px" }} />
      <div className="relative mx-auto max-w-2xl">
        <h2 className="text-4xl font-medium tracking-tight md:text-5xl">${t(p(props, "title"))}</h2>
        <p className="mx-auto mt-5 max-w-lg text-white/60">${t(p(props, "subtitle"))}</p>
        <button className="mt-9 inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-medium text-white ${GLASS}">
          <span className="h-2 w-2 rounded-full" style={{ background: ${JSON.stringify(p(props, "accent", "#4ade80"))} }} />
          ${t(p(props, "button"))}
        </button>
      </div>
    </section>`,
};

/* ============================================================================
 * ASME — dark video landing hero + matching scroll-reveal sections (framer-motion).
 * ========================================================================== */
const ASME_HERO_VIDEO = "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260405_074625_a81f018a-956b-43fb-9aee-4d1508e30e6a.mp4";
const ASME_FEAT_VIDEO = "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260402_054547_9875cfc5-155a-4229-8ec8-b7ba7125cbf8.mp4";
const ASME_PHIL_VIDEO = "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260307_083826_e938b29f-a43a-41ec-a153-3d4730578ab8.mp4";
const ASME_SVC1_VIDEO = "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260314_131748_f2ca2a28-fed7-44c8-b9a9-bd9acdd5ec31.mp4";
const ASME_SVC2_VIDEO = "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260324_151826_c7218672-6e92-402c-9e45-f1e0f454bdc4.mp4";
const parseAsmeCards = (raw: string) =>
  list(raw).map((r) => {
    const [tag, title, desc, video] = r.split("::");
    return { tag: (tag || "").trim(), title: (title || "").trim(), desc: (desc || "").trim(), video: (video || "").trim() };
  });

const asmeHero: SectionDef = {
  type: "asme-hero",
  name: "Asme — Crossfade Video",
  category: "Hero",
  subcategory: "2D",
  blurb: "Full-screen looping video that crossfades to black, glass nav + email capture",
  defaults: {
    brand: "Asme",
    navLinks: ["Features", "Pricing", "About"].join(" | "),
    heading: "Know it",
    headingAccent: "all",
    emailPlaceholder: "Enter your email",
    subtitle: "Stay updated with the latest news and insights. Subscribe to our newsletter today and never miss out on exciting updates.",
    manifesto: "Manifesto",
    signup: "Sign Up",
    login: "Login",
    video: ASME_HERO_VIDEO,
  },
  fields: [
    f.text("brand", "Brand name"),
    f.list("navLinks", "Nav links", [{ key: "label", label: "Label" }]),
    f.text("heading", "Heading"),
    f.text("headingAccent", "Heading italic word"),
    f.text("emailPlaceholder", "Email placeholder"),
    f.area("subtitle", "Subtitle"),
    f.text("manifesto", "Manifesto button"),
    f.text("signup", "Sign-up label"),
    f.text("login", "Login label"),
    f.url("video", "Background video (mp4)"),
  ],
  Preview: ({ props }) => (
    <AsmeHero
      brand={p(props, "brand", "Asme")}
      navLinks={list(p(props, "navLinks"))}
      heading={p(props, "heading", "Know it")}
      headingAccent={p(props, "headingAccent", "all")}
      emailPlaceholder={p(props, "emailPlaceholder", "Enter your email")}
      subtitle={p(props, "subtitle")}
      manifesto={p(props, "manifesto", "Manifesto")}
      signup={p(props, "signup", "Sign Up")}
      login={p(props, "login", "Login")}
      video={p(props, "video", ASME_HERO_VIDEO)}
    />
  ),
  emit: (props) => `<AsmeHero brand={${JSON.stringify(p(props, "brand", "Asme"))}} navLinks={${JSON.stringify(list(p(props, "navLinks")))}} heading={${JSON.stringify(p(props, "heading", "Know it"))}} headingAccent={${JSON.stringify(p(props, "headingAccent", "all"))}} emailPlaceholder={${JSON.stringify(p(props, "emailPlaceholder", "Enter your email"))}} subtitle={${JSON.stringify(p(props, "subtitle"))}} manifesto={${JSON.stringify(p(props, "manifesto", "Manifesto"))}} signup={${JSON.stringify(p(props, "signup", "Sign Up"))}} login={${JSON.stringify(p(props, "login", "Login"))}} video={${JSON.stringify(p(props, "video", ASME_HERO_VIDEO))}} />`,
};

const asmeAbout: SectionDef = {
  type: "asme-about",
  name: "Asme — About Statement",
  category: "Features",
  blurb: "Scroll-revealed serif statement with italic emphasis on black",
  defaults: {
    label: "About Us",
    lead: "Pioneering",
    emphasis: "ideas",
    mid: "for",
    tail: "minds that create, build, and inspire.",
  },
  fields: [
    f.text("label", "Eyebrow label"),
    f.text("lead", "Lead word"),
    f.text("emphasis", "Italic emphasis"),
    f.text("mid", "Connector word"),
    f.area("tail", "Italic tail"),
  ],
  Preview: ({ props }) => (
    <AsmeAbout label={p(props, "label", "About Us")} lead={p(props, "lead", "Pioneering")} emphasis={p(props, "emphasis", "ideas")} mid={p(props, "mid", "for")} tail={p(props, "tail")} />
  ),
  emit: (props) => `<AsmeAbout label={${JSON.stringify(p(props, "label", "About Us"))}} lead={${JSON.stringify(p(props, "lead", "Pioneering"))}} emphasis={${JSON.stringify(p(props, "emphasis", "ideas"))}} mid={${JSON.stringify(p(props, "mid", "for"))}} tail={${JSON.stringify(p(props, "tail"))}} />`,
};

const asmeFeatured: SectionDef = {
  type: "asme-featured",
  name: "Asme — Featured Video",
  category: "Gallery",
  blurb: "Large rounded video with a frosted 'Our Approach' card",
  defaults: {
    video: ASME_FEAT_VIDEO,
    label: "Our Approach",
    body: "We believe in the power of curiosity-driven exploration. Every project starts with a question, and every answer opens a new door to innovation.",
    button: "Explore more",
  },
  fields: [
    f.url("video", "Video (mp4)"),
    f.text("label", "Card label"),
    f.area("body", "Card body"),
    f.text("button", "Button label"),
  ],
  Preview: ({ props }) => (
    <AsmeFeatured video={p(props, "video", ASME_FEAT_VIDEO)} label={p(props, "label", "Our Approach")} body={p(props, "body")} button={p(props, "button", "Explore more")} />
  ),
  emit: (props) => `<AsmeFeatured video={${JSON.stringify(p(props, "video", ASME_FEAT_VIDEO))}} label={${JSON.stringify(p(props, "label", "Our Approach"))}} body={${JSON.stringify(p(props, "body"))}} button={${JSON.stringify(p(props, "button", "Explore more"))}} />`,
};

const asmePhilosophy: SectionDef = {
  type: "asme-philosophy",
  name: "Asme — Innovation × Vision",
  category: "Features",
  blurb: "Video beside two scroll-revealed text blocks on black",
  defaults: {
    headingLead: "Innovation",
    headingEm: "x",
    headingTail: "Vision",
    video: ASME_PHIL_VIDEO,
    label1: "Choose your space",
    body1: "Every meaningful breakthrough begins at the intersection of disciplined strategy and remarkable creative vision. We operate at that crossroads, turning bold thinking into tangible outcomes that move people and reshape industries.",
    label2: "Shape the future",
    body2: "We believe that the best work emerges when curiosity meets conviction. Our process is designed to uncover hidden opportunities and translate them into experiences that resonate long after the first impression.",
  },
  fields: [
    f.text("headingLead", "Heading lead"),
    f.text("headingEm", "Heading italic word"),
    f.text("headingTail", "Heading tail"),
    f.url("video", "Video (mp4)"),
    f.text("label1", "Block 1 label"),
    f.area("body1", "Block 1 body"),
    f.text("label2", "Block 2 label"),
    f.area("body2", "Block 2 body"),
  ],
  Preview: ({ props }) => (
    <AsmePhilosophy headingLead={p(props, "headingLead", "Innovation")} headingEm={p(props, "headingEm", "x")} headingTail={p(props, "headingTail", "Vision")} video={p(props, "video", ASME_PHIL_VIDEO)} label1={p(props, "label1")} body1={p(props, "body1")} label2={p(props, "label2")} body2={p(props, "body2")} />
  ),
  emit: (props) => `<AsmePhilosophy headingLead={${JSON.stringify(p(props, "headingLead", "Innovation"))}} headingEm={${JSON.stringify(p(props, "headingEm", "x"))}} headingTail={${JSON.stringify(p(props, "headingTail", "Vision"))}} video={${JSON.stringify(p(props, "video", ASME_PHIL_VIDEO))}} label1={${JSON.stringify(p(props, "label1"))}} body1={${JSON.stringify(p(props, "body1"))}} label2={${JSON.stringify(p(props, "label2"))}} body2={${JSON.stringify(p(props, "body2"))}} />`,
};

const asmeServices: SectionDef = {
  type: "asme-services",
  name: "Asme — Services Cards",
  category: "Features",
  blurb: "Two frosted service cards with hover-zoom video",
  defaults: {
    title: "What we do",
    servicesLabel: "Our services",
    cards: [
      "Strategy::Research & Insight::We dig deep into data, culture, and human behavior to surface the insights that drive meaningful, lasting change.::" + ASME_SVC1_VIDEO,
      "Craft::Design & Execution::From concept to launch, we obsess over every detail to deliver experiences that feel effortless and look extraordinary.::" + ASME_SVC2_VIDEO,
    ].join(" | "),
  },
  fields: [
    f.text("title", "Section title"),
    f.text("servicesLabel", "Right-side label"),
    f.list("cards", "Service cards", [
      { key: "tag", label: "Tag" },
      { key: "title", label: "Title" },
      { key: "desc", label: "Description", multiline: true },
      { key: "video", label: "Video URL" },
    ]),
  ],
  Preview: ({ props }) => (
    <AsmeServices title={p(props, "title", "What we do")} servicesLabel={p(props, "servicesLabel", "Our services")} cards={parseAsmeCards(p(props, "cards"))} />
  ),
  emit: (props) => `<AsmeServices title={${JSON.stringify(p(props, "title", "What we do"))}} servicesLabel={${JSON.stringify(p(props, "servicesLabel", "Our services"))}} cards={${JSON.stringify(parseAsmeCards(p(props, "cards")))}} />`,
};

/* ============================================================================
 * KINETIC GRID — interactive canvas hero + matching dark tech sections.
 * ========================================================================== */
// dark dot-grid backdrop echoing the hero's 28px dot texture
const kineticDotBg = { backgroundColor: "#161618", backgroundImage: "radial-gradient(rgba(255,255,255,0.06) 1px, transparent 1px)", backgroundSize: "28px 28px" } as const;
const KIN_ACCENT = "#4a9eff";

const kineticGridHero: SectionDef = {
  type: "kinetic-grid-hero",
  name: "Kinetic Grid — Interactive",
  category: "Hero",
  subcategory: "2D",
  blurb: "Canvas grid that warps toward the cursor & ripples on click",
  defaults: {
    badge: "Interactive Background",
    heading: "Move your cursor. Click anywhere.",
    subtitle: "A kinetic grid that warps toward the pointer and ripples on every click.",
    cta: "Get Started",
    colorMode: "default",
  },
  fields: [
    f.text("badge", "Badge"),
    f.text("heading", "Heading"),
    f.area("subtitle", "Subtitle"),
    f.text("cta", "CTA label"),
    f.select("colorMode", "Color mode", ["default", "monochrome"]),
  ],
  Preview: ({ props }) => (
    <KineticGridHero
      badge={p(props, "badge", "Interactive Background")}
      heading={p(props, "heading", "Move your cursor. Click anywhere.")}
      subtitle={p(props, "subtitle")}
      cta={p(props, "cta", "Get Started")}
      colorMode={(p(props, "colorMode", "default") === "monochrome" ? "monochrome" : "default")}
    />
  ),
  emit: (props) => `<KineticGridHero badge={${JSON.stringify(p(props, "badge", "Interactive Background"))}} heading={${JSON.stringify(p(props, "heading", "Move your cursor. Click anywhere."))}} subtitle={${JSON.stringify(p(props, "subtitle"))}} cta={${JSON.stringify(p(props, "cta", "Get Started"))}} colorMode={${JSON.stringify(p(props, "colorMode", "default") === "monochrome" ? "monochrome" : "default")}} />`,
};

const kineticFeatures: SectionDef = {
  type: "kinetic-features",
  name: "Kinetic — Feature Grid",
  category: "Features",
  blurb: "Dark node-grid feature cards with a blue accent",
  defaults: {
    eyebrow: "Built for motion",
    title: "Every pixel reacts.",
    items: [
      "Cursor-reactive::The grid bends toward the pointer with a smooth, physical falloff.",
      "Click ripples::Every click sends an expanding wave rolling across the field.",
      "GPU-light::Pure canvas 2D — no WebGL, no heavy deps, runs anywhere.",
    ].join(" | "),
  },
  fields: [
    f.text("eyebrow", "Eyebrow"),
    f.area("title", "Title"),
    f.list("items", "Feature cards", [{ key: "title", label: "Title" }, { key: "body", label: "Body", multiline: true }]),
  ],
  Preview: ({ props }) => {
    const items = list(p(props, "items")).map((r) => r.split("::"));
    return (
      <section className="relative w-full overflow-hidden px-6 py-24 text-white" style={kineticDotBg}>
        <div className="relative mx-auto max-w-6xl">
          <div className="mb-3 text-xs font-medium uppercase tracking-[0.3em]" style={{ color: KIN_ACCENT }}>{p(props, "eyebrow")}</div>
          <h2 className="max-w-2xl text-3xl font-semibold tracking-tight @[768px]:text-4xl">{p(props, "title")}</h2>
          <div className="mt-12 grid gap-4 @[768px]:grid-cols-3">
            {items.map(([tt, body], i) => (
              <div key={i} className="rounded-2xl border border-white/10 bg-white/[0.03] p-7 backdrop-blur-sm">
                <span className="mb-5 inline-block h-2.5 w-2.5 rounded-full" style={{ background: KIN_ACCENT, boxShadow: "0 0 12px " + KIN_ACCENT }} />
                <div className="text-lg font-semibold">{tt}</div>
                <p className="mt-2 text-sm leading-relaxed text-white/50">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  },
  emit: (props) => {
    const items = list(p(props, "items")).map((r) => r.split("::"));
    return `<section className="relative w-full overflow-hidden px-6 py-24 text-white" style={{ backgroundColor: "#161618", backgroundImage: "radial-gradient(rgba(255,255,255,0.06) 1px, transparent 1px)", backgroundSize: "28px 28px" }}>
      <div className="relative mx-auto max-w-6xl">
        <div className="mb-3 text-xs font-medium uppercase tracking-[0.3em]" style={{ color: "${KIN_ACCENT}" }}>${t(p(props, "eyebrow"))}</div>
        <h2 className="max-w-2xl text-3xl font-semibold tracking-tight md:text-4xl">${t(p(props, "title"))}</h2>
        <div className="mt-12 grid gap-4 md:grid-cols-3">
          ${items.map(([tt, body]) => `<div className="rounded-2xl border border-white/10 bg-white/[0.03] p-7 backdrop-blur-sm">
            <span className="mb-5 inline-block h-2.5 w-2.5 rounded-full" style={{ background: "${KIN_ACCENT}", boxShadow: "0 0 12px ${KIN_ACCENT}" }} />
            <div className="text-lg font-semibold">${t(tt || "")}</div>
            <p className="mt-2 text-sm leading-relaxed text-white/50">${t(body || "")}</p>
          </div>`).join("\n          ")}
        </div>
      </div>
    </section>`;
  },
};

const kineticCta: SectionDef = {
  type: "kinetic-cta",
  name: "Kinetic — CTA Band",
  category: "Call To Action",
  blurb: "Dark grid CTA band with a glowing blue button",
  defaults: {
    title: "Ready to build something alive?",
    subtitle: "Drop the kinetic grid behind your next launch and watch it move.",
    button: "Get Started",
  },
  fields: [
    f.area("title", "Title"),
    f.area("subtitle", "Subtitle"),
    f.text("button", "Button label"),
  ],
  Preview: ({ props }) => (
    <section className="relative w-full overflow-hidden px-6 py-28 text-center text-white" style={kineticDotBg}>
      <div className="relative mx-auto max-w-2xl">
        <h2 className="text-4xl font-semibold tracking-tight @[768px]:text-5xl">{p(props, "title")}</h2>
        <p className="mx-auto mt-5 max-w-lg text-white/50">{p(props, "subtitle")}</p>
        <button className="mt-9 rounded-full px-8 py-3.5 text-sm font-medium text-white" style={{ background: KIN_ACCENT, boxShadow: "0 0 24px rgba(74,158,255,0.5)" }}>{p(props, "button")}</button>
      </div>
    </section>
  ),
  emit: (props) => `<section className="relative w-full overflow-hidden px-6 py-28 text-center text-white" style={{ backgroundColor: "#161618", backgroundImage: "radial-gradient(rgba(255,255,255,0.06) 1px, transparent 1px)", backgroundSize: "28px 28px" }}>
      <div className="relative mx-auto max-w-2xl">
        <h2 className="text-4xl font-semibold tracking-tight md:text-5xl">${t(p(props, "title"))}</h2>
        <p className="mx-auto mt-5 max-w-lg text-white/50">${t(p(props, "subtitle"))}</p>
        <button className="mt-9 rounded-full px-8 py-3.5 text-sm font-medium text-white" style={{ background: "${KIN_ACCENT}", boxShadow: "0 0 24px rgba(74,158,255,0.5)" }}>${t(p(props, "button"))}</button>
      </div>
    </section>`,
};

/* ============================================================================
 * ORBITING GLOBE — particle-sphere hero ringed by integration logos + logos band.
 * ========================================================================== */
const ORBIT_ICONS = [
  "https://images.shadcnspace.com/assets/svgs/supabase.svg::Supabase",
  "https://images.shadcnspace.com/assets/svgs/gemini.svg::Gemini",
  "https://images.shadcnspace.com/assets/svgs/make.svg::Make",
  "https://images.shadcnspace.com/assets/svgs/figma.svg::Figma",
  "https://images.shadcnspace.com/assets/svgs/slack.svg::Slack",
  "https://images.shadcnspace.com/assets/svgs/clude.svg::Claude",
  "https://images.shadcnspace.com/assets/svgs/react.svg::React",
  "https://images.shadcnspace.com/assets/svgs/python.svg::Python",
];
const parseIcons = (raw: string) =>
  list(raw).map((r) => {
    const [src, alt] = r.split("::");
    return { src: (src || "").trim(), alt: (alt || "").trim() };
  });

const orbitingGlobeHero: SectionDef = {
  type: "orbiting-globe-hero",
  name: "Orbiting Globe — Integrations",
  category: "Hero",
  subcategory: "2D",
  blurb: "Rotating particle globe ringed by counter-orbiting integration logos",
  defaults: {
    eyebrow: "Integrations",
    heading: "Connect your entire stack.",
    subtitle: "One hub that orbits around the tools your team already loves — synced, automated, always in motion.",
    cta: "Explore integrations",
    accent: "#6366f1",
    bg: "#08080b",
    icons: ORBIT_ICONS.join(" | "),
  },
  fields: [
    f.text("eyebrow", "Eyebrow"),
    f.text("heading", "Heading"),
    f.area("subtitle", "Subtitle"),
    f.text("cta", "CTA label"),
    f.color("accent", "Accent / globe", "Style"),
    f.color("bg", "Background", "Style"),
    f.list("icons", "Orbit logos", [{ key: "src", label: "Logo URL" }, { key: "alt", label: "Alt" }]),
  ],
  Preview: ({ props }) => (
    <OrbitingGlobeHero
      eyebrow={p(props, "eyebrow", "Integrations")}
      heading={p(props, "heading", "Connect your entire stack.")}
      subtitle={p(props, "subtitle")}
      cta={p(props, "cta", "Explore integrations")}
      accent={p(props, "accent", "#6366f1")}
      bg={p(props, "bg", "#08080b")}
      icons={parseIcons(p(props, "icons"))}
    />
  ),
  emit: (props) => `<OrbitingGlobeHero eyebrow={${JSON.stringify(p(props, "eyebrow", "Integrations"))}} heading={${JSON.stringify(p(props, "heading", "Connect your entire stack."))}} subtitle={${JSON.stringify(p(props, "subtitle"))}} cta={${JSON.stringify(p(props, "cta", "Explore integrations"))}} accent={${JSON.stringify(p(props, "accent", "#6366f1"))}} bg={${JSON.stringify(p(props, "bg", "#08080b"))}} icons={${JSON.stringify(parseIcons(p(props, "icons")))}} />`,
};

const orbitingIntegrations: SectionDef = {
  type: "orbiting-integrations",
  name: "Orbiting — Integration Logos",
  category: "Social Proof",
  blurb: "Dark logo grid of integrations in glass tiles",
  defaults: {
    eyebrow: "Works with your stack",
    title: "50+ native integrations.",
    icons: ORBIT_ICONS.join(" | "),
  },
  fields: [
    f.text("eyebrow", "Eyebrow"),
    f.area("title", "Title"),
    f.list("icons", "Logos", [{ key: "src", label: "Logo URL" }, { key: "alt", label: "Alt" }]),
  ],
  Preview: ({ props }) => {
    const icons = parseIcons(p(props, "icons"));
    return (
      <section className="relative w-full overflow-hidden px-6 py-24 text-white" style={{ background: "#08080b" }}>
        <div className="relative mx-auto max-w-5xl text-center">
          <div className="mb-3 text-xs font-medium uppercase tracking-[0.3em] text-white/40">{p(props, "eyebrow")}</div>
          <h2 className="mx-auto max-w-2xl text-3xl font-semibold tracking-tight @[768px]:text-4xl">{p(props, "title")}</h2>
          <div className="mt-12 grid grid-cols-2 gap-4 @[640px]:grid-cols-4">
            {icons.map((ic, i) => (
              <div key={i} className="flex items-center justify-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-sm">
                <img src={ic.src} alt={ic.alt} width={28} height={28} className="h-7 w-7" />
                <span className="text-sm text-white/70">{ic.alt}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  },
  emit: (props) => {
    const icons = parseIcons(p(props, "icons"));
    return `<section className="relative w-full overflow-hidden px-6 py-24 text-white" style={{ background: "#08080b" }}>
      <div className="relative mx-auto max-w-5xl text-center">
        <div className="mb-3 text-xs font-medium uppercase tracking-[0.3em] text-white/40">${t(p(props, "eyebrow"))}</div>
        <h2 className="mx-auto max-w-2xl text-3xl font-semibold tracking-tight md:text-4xl">${t(p(props, "title"))}</h2>
        <div className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-4">
          ${icons.map((ic) => `<div className="flex items-center justify-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-sm">
            <img src=${JSON.stringify(ic.src)} alt=${JSON.stringify(ic.alt)} width={28} height={28} className="h-7 w-7" />
            <span className="text-sm text-white/70">${t(ic.alt)}</span>
          </div>`).join("\n          ")}
        </div>
      </div>
    </section>`;
  },
};

/* ============================================================================
 * BOOMERANG — light editorial hero (ping-pong video) + capabilities panel.
 * ========================================================================== */
const BOOM_VIDEO = "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260715_090628_7052d8a6-a094-4341-a4a2-ad58493a67a9.mp4";
const parseRows = (raw: string) =>
  list(raw).map((r) => {
    const [num, label] = r.split("::");
    return { num: (num || "").trim(), label: (label || "").trim() };
  });

const boomerangHero: SectionDef = {
  type: "boomerang-hero",
  name: "Boomerang — Ping-Pong Video",
  category: "Hero",
  subcategory: "2D",
  blurb: "Light editorial hero; video captured & played forward↔reverse behind serif copy",
  defaults: {
    brand: "Boomerang",
    navLinks: ["Product", "Solutions", "Pricing", "Company"].join(" | "),
    navCta: "Book A Demo",
    heading1: "Build lasting",
    heading2: "relationships.",
    subtitle: "Conversational AI platform for modern financial institutions — agents that handle the full borrower lifecycle across email, SMS, and voice.",
    heroCta: "Book A Demo",
    video: BOOM_VIDEO,
    panelLabel: "WHAT DO WE DO?",
    panelHeadingA: "Conversations that",
    panelHeadingB: "build momentum",
    panelBody: "Conversational AI built for regulated financial institutions. Agents that hold a real conversation, plug into the systems you run, and show their work.",
    rows: ["01::Conversational", "02::Connected", "03::Compliant"].join(" | "),
  },
  fields: [
    f.text("brand", "Brand"),
    f.list("navLinks", "Nav links", [{ key: "label", label: "Label" }]),
    f.text("navCta", "Nav CTA"),
    f.text("heading1", "Heading line 1"),
    f.text("heading2", "Heading line 2"),
    f.area("subtitle", "Subtitle"),
    f.text("heroCta", "Hero CTA"),
    f.url("video", "Background video (mp4)"),
    f.text("panelLabel", "Panel label"),
    f.text("panelHeadingA", "Panel heading line 1"),
    f.text("panelHeadingB", "Panel heading line 2"),
    f.area("panelBody", "Panel body"),
    f.list("rows", "Feature rows", [{ key: "num", label: "No." }, { key: "label", label: "Label" }]),
  ],
  Preview: ({ props }) => (
    <BoomerangHero
      brand={p(props, "brand", "Boomerang")}
      navLinks={list(p(props, "navLinks"))}
      navCta={p(props, "navCta", "Book A Demo")}
      heading1={p(props, "heading1", "Build lasting")}
      heading2={p(props, "heading2", "relationships.")}
      subtitle={p(props, "subtitle")}
      heroCta={p(props, "heroCta", "Book A Demo")}
      video={p(props, "video", BOOM_VIDEO)}
      panelLabel={p(props, "panelLabel", "WHAT DO WE DO?")}
      panelHeadingA={p(props, "panelHeadingA", "Conversations that")}
      panelHeadingB={p(props, "panelHeadingB", "build momentum")}
      panelBody={p(props, "panelBody")}
      rows={parseRows(p(props, "rows"))}
    />
  ),
  emit: (props) => `<BoomerangHero brand={${JSON.stringify(p(props, "brand", "Boomerang"))}} navLinks={${JSON.stringify(list(p(props, "navLinks")))}} navCta={${JSON.stringify(p(props, "navCta", "Book A Demo"))}} heading1={${JSON.stringify(p(props, "heading1", "Build lasting"))}} heading2={${JSON.stringify(p(props, "heading2", "relationships."))}} subtitle={${JSON.stringify(p(props, "subtitle"))}} heroCta={${JSON.stringify(p(props, "heroCta", "Book A Demo"))}} video={${JSON.stringify(p(props, "video", BOOM_VIDEO))}} panelLabel={${JSON.stringify(p(props, "panelLabel", "WHAT DO WE DO?"))}} panelHeadingA={${JSON.stringify(p(props, "panelHeadingA", "Conversations that"))}} panelHeadingB={${JSON.stringify(p(props, "panelHeadingB", "build momentum"))}} panelBody={${JSON.stringify(p(props, "panelBody"))}} rows={${JSON.stringify(parseRows(p(props, "rows")))}} />`,
};

const boomerangCapabilities: SectionDef = {
  type: "boomerang-capabilities",
  name: "Boomerang — Capabilities",
  category: "Features",
  blurb: "Light editorial capability rows with serif heading",
  defaults: {
    label: "CAPABILITIES",
    title: "Everything a borrower conversation needs.",
    items: [
      "Full lifecycle::From first inquiry to closed loan — one agent across email, SMS, and voice.",
      "System-native::Plugs into your LOS, CRM, and core so every reply reflects live data.",
      "Audit-ready::Every decision is logged, explainable, and compliant by construction.",
    ].join(" | "),
  },
  fields: [
    f.text("label", "Eyebrow"),
    f.area("title", "Title"),
    f.list("items", "Capabilities", [{ key: "title", label: "Title" }, { key: "body", label: "Body", multiline: true }]),
  ],
  Preview: ({ props }) => {
    const items = list(p(props, "items")).map((r) => r.split("::"));
    return (
      <section className="w-full px-6 py-24 sm:px-10" style={{ background: "#fff", color: "#191919", fontFamily: "'Inter', sans-serif" }}>
        <div className="mx-auto max-w-5xl">
          <div className="text-[11px] font-medium uppercase tracking-[0.2em]" style={{ color: "rgba(25,25,25,0.5)" }}>{p(props, "label")}</div>
          <h2 className="mt-3 max-w-2xl text-3xl font-normal leading-tight tracking-tight @[768px]:text-4xl" style={{ fontFamily: "'P22 Mackinac W01 Book', Georgia, serif" }}>{p(props, "title")}</h2>
          <div className="mt-10 grid gap-px overflow-hidden rounded-xl border border-gray-200 bg-gray-200 @[768px]:grid-cols-3">
            {items.map(([tt, body], i) => (
              <div key={i} className="bg-white p-6 transition-colors duration-200 hover:bg-[#F4F3F3] @[768px]:p-8">
                <div className="text-[13px] font-medium tracking-widest" style={{ color: "rgba(25,25,25,0.4)" }}>{String(i + 1).padStart(2, "0")}</div>
                <div className="mt-4 text-lg font-medium">{tt}</div>
                <p className="mt-2 text-sm leading-relaxed" style={{ color: "rgba(25,25,25,0.7)" }}>{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  },
  emit: (props) => {
    const items = list(p(props, "items")).map((r) => r.split("::"));
    return `<section className="w-full px-6 py-24 sm:px-10" style={{ background: "#fff", color: "#191919", fontFamily: "'Inter', sans-serif" }}>
      <div className="mx-auto max-w-5xl">
        <div className="text-[11px] font-medium uppercase tracking-[0.2em]" style={{ color: "rgba(25,25,25,0.5)" }}>${t(p(props, "label"))}</div>
        <h2 className="mt-3 max-w-2xl text-3xl font-normal leading-tight tracking-tight md:text-4xl" style={{ fontFamily: "'P22 Mackinac W01 Book', Georgia, serif" }}>${t(p(props, "title"))}</h2>
        <div className="mt-10 grid gap-px overflow-hidden rounded-xl border border-gray-200 bg-gray-200 md:grid-cols-3">
          ${items.map(([tt, body], i) => `<div className="bg-white p-6 transition-colors duration-200 hover:bg-[#F4F3F3] md:p-8">
            <div className="text-[13px] font-medium tracking-widest" style={{ color: "rgba(25,25,25,0.4)" }}>${t(String(i + 1).padStart(2, "0"))}</div>
            <div className="mt-4 text-lg font-medium">${t(tt || "")}</div>
            <p className="mt-2 text-sm leading-relaxed" style={{ color: "rgba(25,25,25,0.7)" }}>${t(body || "")}</p>
          </div>`).join("\n          ")}
        </div>
      </div>
    </section>`;
  },
};

/* ============================================================================
 * JARVIS — cinematic futuristic AI interface (dark HUD, neon cyan).
 * ========================================================================== */
const JV_ACCENT = "#9bd6ff";
const JV_ALERT = "#ff3b30";
const JV_BG = "#050608";
const parseTitleBody = (raw: string) => list(raw).map((r) => { const [a, b] = r.split("::"); return [(a || "").trim(), (b || "").trim()]; });

const jarvisHero: SectionDef = {
  type: "jarvis-hero",
  name: "JARVIS — AI Eye Hero",
  category: "Hero",
  subcategory: "3D",
  blurb: "Rotating holographic AI eye that follows the cursor, over drifting HUD panels",
  defaults: {
    heading: "JARVIS",
    subheading: "An Advanced Artificial Intelligence Interface",
    description: "Experience the future of intelligent computing through a cinematic AI operating system that analyzes, learns, visualizes, and responds in real time.",
    cta1: "Launch System",
    cta2: "Explore Interface",
    accent: JV_ACCENT,
    alert: JV_ALERT,
    bg: JV_BG,
  },
  fields: [
    f.text("heading", "Heading"),
    f.text("subheading", "Subheading"),
    f.area("description", "Description"),
    f.text("cta1", "Primary button"),
    f.text("cta2", "Secondary button"),
    f.color("accent", "Arc-reactor accent", "Style"),
    f.color("alert", "Alert / error red", "Style"),
    f.color("bg", "Background", "Style"),
  ],
  Preview: ({ props }) => (
    <JarvisHero heading={p(props, "heading", "JARVIS")} subheading={p(props, "subheading")} description={p(props, "description")} cta1={p(props, "cta1", "Launch System")} cta2={p(props, "cta2", "Explore Interface")} accent={p(props, "accent", JV_ACCENT)} alert={p(props, "alert", JV_ALERT)} bg={p(props, "bg", JV_BG)} />
  ),
  emit: (props) => `<JarvisHero heading={${JSON.stringify(p(props, "heading", "JARVIS"))}} subheading={${JSON.stringify(p(props, "subheading"))}} description={${JSON.stringify(p(props, "description"))}} cta1={${JSON.stringify(p(props, "cta1", "Launch System"))}} cta2={${JSON.stringify(p(props, "cta2", "Explore Interface"))}} accent={${JSON.stringify(p(props, "accent", JV_ACCENT))}} alert={${JSON.stringify(p(props, "alert", JV_ALERT))}} bg={${JSON.stringify(p(props, "bg", JV_BG))}} />`,
};

const jarvisCards: SectionDef = {
  type: "jarvis-cards",
  name: "JARVIS — Capability Cards",
  category: "Features",
  blurb: "Six neon glass cards on deep black",
  defaults: {
    eyebrow: "Core Systems",
    title: "Intelligence, distributed.",
    items: [
      "Neural Intelligence::Real-time adaptive learning algorithms capable of processing millions of decisions every second.",
      "Tactical Analysis::Processes environmental data and predicts possible outcomes instantly.",
      "Autonomous Assistance::Voice-controlled AI capable of assisting users through intelligent automation.",
      "Energy Management::Monitors and distributes system resources efficiently.",
      "Threat Detection::Scans surroundings and detects anomalies using predictive intelligence.",
      "Global Connectivity::Synchronizes information across multiple systems in real time.",
    ].join(" | "),
  },
  fields: [
    f.text("eyebrow", "Eyebrow"),
    f.area("title", "Title"),
    f.list("items", "Cards", [{ key: "title", label: "Title" }, { key: "body", label: "Body", multiline: true }]),
  ],
  Preview: ({ props }) => {
    const items = parseTitleBody(p(props, "items"));
    return (
      <section className="w-full px-6 py-24" style={{ background: JV_BG, color: "#eaf6ff" }}>
        <div className="mx-auto max-w-6xl">
          <div className="mb-3 text-xs font-medium uppercase tracking-[0.3em]" style={{ color: JV_ACCENT }}>{p(props, "eyebrow")}</div>
          <h2 className="max-w-2xl text-3xl font-semibold tracking-tight @[768px]:text-4xl">{p(props, "title")}</h2>
          <div className="mt-10 grid gap-4 @[640px]:grid-cols-2 @[1024px]:grid-cols-3">
            {items.map(([tt, body], i) => (
              <div key={i} className="rounded-2xl border border-cyan-400/15 bg-white/[0.03] p-6 backdrop-blur-sm transition-colors hover:border-cyan-400/40">
                <span className="mb-4 inline-block h-2.5 w-2.5 rounded-full" style={{ background: JV_ACCENT, boxShadow: "0 0 12px " + JV_ACCENT }} />
                <div className="text-lg font-semibold">{tt}</div>
                <p className="mt-2 text-sm leading-relaxed text-white/55">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  },
  emit: (props) => {
    const items = parseTitleBody(p(props, "items"));
    return `<section className="w-full px-6 py-24" style={{ background: "${JV_BG}", color: "#eaf6ff" }}>
      <div className="mx-auto max-w-6xl">
        <div className="mb-3 text-xs font-medium uppercase tracking-[0.3em]" style={{ color: "${JV_ACCENT}" }}>${t(p(props, "eyebrow"))}</div>
        <h2 className="max-w-2xl text-3xl font-semibold tracking-tight md:text-4xl">${t(p(props, "title"))}</h2>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          ${items.map(([tt, body]) => `<div className="rounded-2xl border border-cyan-400/15 bg-white/[0.03] p-6 backdrop-blur-sm transition-colors hover:border-cyan-400/40">
            <span className="mb-4 inline-block h-2.5 w-2.5 rounded-full" style={{ background: "${JV_ACCENT}", boxShadow: "0 0 12px ${JV_ACCENT}" }} />
            <div className="text-lg font-semibold">${t(tt || "")}</div>
            <p className="mt-2 text-sm leading-relaxed text-white/55">${t(body || "")}</p>
          </div>`).join("\n          ")}
        </div>
      </div>
    </section>`;
  },
};

const jarvisDashboard: SectionDef = {
  type: "jarvis-dashboard",
  name: "JARVIS — Telemetry Dashboard",
  category: "Statistics",
  blurb: "Animated canvas gauges, live graph & resource meters",
  defaults: { title: "System Telemetry", subtitle: "Real-time diagnostics across every subsystem.", accent: JV_ACCENT, bg: JV_BG },
  fields: [f.text("title", "Title"), f.area("subtitle", "Subtitle"), f.color("accent", "Neon accent", "Style"), f.color("bg", "Background", "Style")],
  Preview: ({ props }) => <JarvisDashboard title={p(props, "title", "System Telemetry")} subtitle={p(props, "subtitle")} accent={p(props, "accent", JV_ACCENT)} bg={p(props, "bg", JV_BG)} />,
  emit: (props) => `<JarvisDashboard title={${JSON.stringify(p(props, "title", "System Telemetry"))}} subtitle={${JSON.stringify(p(props, "subtitle"))}} accent={${JSON.stringify(p(props, "accent", JV_ACCENT))}} bg={${JSON.stringify(p(props, "bg", JV_BG))}} />`,
};

const jarvisTimeline: SectionDef = {
  type: "jarvis-timeline",
  name: "JARVIS — Evolution Timeline",
  category: "Features",
  blurb: "Vertical neon timeline of AI milestones",
  defaults: {
    eyebrow: "Evolution",
    title: "From core to consciousness.",
    items: [
      "AI Core Initialization::The first spark — a self-contained reasoning kernel comes online.",
      "Machine Learning Integration::Continuous learning pipelines wire into every data stream.",
      "Neural Processing Upgrade::A deep multi-modal cortex for perception and language.",
      "Autonomous Decision Engine::Goal-driven action within strict, auditable guardrails.",
      "Quantum Computing Module::Parallel evaluation of vast decision spaces in real time.",
      "Global Defense Network::Federated intelligence synchronized across the grid.",
    ].join(" | "),
  },
  fields: [
    f.text("eyebrow", "Eyebrow"),
    f.area("title", "Title"),
    f.list("items", "Milestones", [{ key: "title", label: "Title" }, { key: "body", label: "Body", multiline: true }]),
  ],
  Preview: ({ props }) => {
    const items = parseTitleBody(p(props, "items"));
    return (
      <section className="w-full px-6 py-24" style={{ background: JV_BG, color: "#eaf6ff" }}>
        <div className="mx-auto max-w-3xl">
          <div className="mb-3 text-xs font-medium uppercase tracking-[0.3em]" style={{ color: JV_ACCENT }}>{p(props, "eyebrow")}</div>
          <h2 className="text-3xl font-semibold tracking-tight @[768px]:text-4xl">{p(props, "title")}</h2>
          <div className="mt-10 border-l border-cyan-400/25 pl-8">
            {items.map(([tt, body], i) => (
              <div key={i} className="relative pb-9 last:pb-0">
                <span className="absolute -left-[38px] top-1 grid h-4 w-4 place-items-center rounded-full" style={{ background: JV_BG, boxShadow: "0 0 0 2px " + JV_ACCENT }}>
                  <span className="h-1.5 w-1.5 rounded-full" style={{ background: JV_ACCENT, boxShadow: "0 0 10px " + JV_ACCENT }} />
                </span>
                <div className="text-[11px] tracking-widest text-white/40">{String(i + 1).padStart(2, "0")}</div>
                <div className="mt-1 text-lg font-semibold">{tt}</div>
                <p className="mt-1 text-sm leading-relaxed text-white/55">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  },
  emit: (props) => {
    const items = parseTitleBody(p(props, "items"));
    return `<section className="w-full px-6 py-24" style={{ background: "${JV_BG}", color: "#eaf6ff" }}>
      <div className="mx-auto max-w-3xl">
        <div className="mb-3 text-xs font-medium uppercase tracking-[0.3em]" style={{ color: "${JV_ACCENT}" }}>${t(p(props, "eyebrow"))}</div>
        <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">${t(p(props, "title"))}</h2>
        <div className="mt-10 border-l border-cyan-400/25 pl-8">
          ${items.map(([tt, body], i) => `<div className="relative pb-9 last:pb-0">
            <span className="absolute -left-[38px] top-1 grid h-4 w-4 place-items-center rounded-full" style={{ background: "${JV_BG}", boxShadow: "0 0 0 2px ${JV_ACCENT}" }}>
              <span className="h-1.5 w-1.5 rounded-full" style={{ background: "${JV_ACCENT}", boxShadow: "0 0 10px ${JV_ACCENT}" }} />
            </span>
            <div className="text-[11px] tracking-widest text-white/40">${t(String(i + 1).padStart(2, "0"))}</div>
            <div className="mt-1 text-lg font-semibold">${t(tt || "")}</div>
            <p className="mt-1 text-sm leading-relaxed text-white/55">${t(body || "")}</p>
          </div>`).join("\n          ")}
        </div>
      </div>
    </section>`;
  },
};

const jarvisTech: SectionDef = {
  type: "jarvis-tech",
  name: "JARVIS — Tech Tilt Cards",
  category: "Features",
  blurb: "Holographic tech cards with 3D cursor tilt",
  defaults: {
    eyebrow: "Technology",
    title: "The stack behind the intelligence.",
    items: [
      "Artificial Intelligence::Adaptive reasoning core that learns from every interaction.",
      "Computer Vision::Real-time perception and object tracking across feeds.",
      "Machine Learning::Continuous model refinement without downtime.",
      "Natural Language::Fluent, context-aware conversation in any channel.",
      "Quantum Computing::Parallel evaluation of millions of decision paths.",
      "Autonomous Systems::Self-directed operation within defined guardrails.",
      "Cloud Intelligence::Elastic compute synchronized across regions.",
      "Predictive Analytics::Forecasts outcomes before they unfold.",
    ].join(" | "),
    accent: JV_ACCENT,
    bg: JV_BG,
  },
  fields: [
    f.text("eyebrow", "Eyebrow"),
    f.area("title", "Title"),
    f.list("items", "Tech cards", [{ key: "title", label: "Title" }, { key: "body", label: "Body", multiline: true }]),
    f.color("accent", "Neon accent", "Style"),
    f.color("bg", "Background", "Style"),
  ],
  Preview: ({ props }) => (
    <JarvisTech
      eyebrow={p(props, "eyebrow", "Technology")}
      title={p(props, "title", "The stack behind the intelligence.")}
      items={parseTitleBody(p(props, "items")).map(([title, body]) => ({ title, body }))}
      accent={p(props, "accent", JV_ACCENT)}
      bg={p(props, "bg", JV_BG)}
    />
  ),
  emit: (props) => `<JarvisTech eyebrow={${JSON.stringify(p(props, "eyebrow", "Technology"))}} title={${JSON.stringify(p(props, "title", "The stack behind the intelligence."))}} items={${JSON.stringify(parseTitleBody(p(props, "items")).map(([title, body]) => ({ title, body })))}} accent={${JSON.stringify(p(props, "accent", JV_ACCENT))}} bg={${JSON.stringify(p(props, "bg", JV_BG))}} />`,
};

const jarvisFooter: SectionDef = {
  type: "jarvis-footer",
  name: "JARVIS — Command Console",
  category: "Contact",
  blurb: "Console footer with typewriter logs + status grid",
  defaults: {
    logs: [
      "> initializing neural lattice ...",
      "> calibrating optical sensors ... OK",
      "> handshake with satellite uplink ... OK",
      "> threat matrix nominal",
      "> all subsystems operational",
    ].join(" | "),
    accent: JV_ACCENT,
    alert: JV_ALERT,
    bg: JV_BG,
  },
  fields: [
    f.list("logs", "System logs", [{ key: "line", label: "Log line" }]),
    f.color("accent", "Arc-reactor accent", "Style"),
    f.color("alert", "Alert / error red", "Style"),
    f.color("bg", "Background", "Style"),
  ],
  Preview: ({ props }) => <JarvisFooter logs={list(p(props, "logs"))} accent={p(props, "accent", JV_ACCENT)} alert={p(props, "alert", JV_ALERT)} bg={p(props, "bg", JV_BG)} />,
  emit: (props) => `<JarvisFooter logs={${JSON.stringify(list(p(props, "logs")))}} accent={${JSON.stringify(p(props, "accent", JV_ACCENT))}} alert={${JSON.stringify(p(props, "alert", JV_ALERT))}} bg={${JSON.stringify(p(props, "bg", JV_BG))}} />`,
};

const sharinganHero: SectionDef = {
  type: "sharingan-hero",
  name: "Sharingan — Living Eye",
  category: "Hero",
  subcategory: "3D",
  blurb: "Anime eye shader: rotating tomoe, mouse tracking, auto-blink & breathing glow",
  defaults: {
    eyebrow: "写輪眼 — SHARINGAN",
    title: "It sees everything.",
    subtitle: "Two eyes watch from a storm of red chakra — Sharingan, Mangekyō, Amaterasu, Rinnegan — shifting with every blink.",
    japanese: "全てを見通す目",
    theme: "chakra",
    spinSpeed: 0.8, glowStrength: 1.0, irisColor: "#c1121f", glowColor: "#ff2a2a", bg: "#050307",
  },
  fields: [
    f.text("eyebrow", "Eyebrow"),
    f.text("title", "Title"),
    f.area("subtitle", "Subtitle"),
    f.text("japanese", "Japanese side text"),
    f.select("theme", "Scene theme", ["chakra", "thunder"]),
    f.range("spinSpeed", "Tomoe spin", 0, 3, 0.1, "Eye"),
    f.range("glowStrength", "Glow / bloom", 0, 2.5, 0.1, "Eye"),
    f.color("irisColor", "Iris color", "Eye"),
    f.color("glowColor", "Glow color", "Eye"),
    f.color("bg", "Background", "Scene"),
  ],
  Preview: ({ props, theme }) => (
    <SharinganHero
      eyebrow={p(props, "eyebrow")} title={p(props, "title")} subtitle={p(props, "subtitle")} japanese={p(props, "japanese", "全てを見通す目")}
      theme={(p(props, "theme", "chakra") === "thunder" ? "thunder" : "chakra")}
      spinSpeed={pn(props, "spinSpeed", 0.8)} glowStrength={pn(props, "glowStrength", 1)}
      irisColor={p(props, "irisColor", "#c1121f")} glowColor={p(props, "glowColor", "#ff2a2a")}
      accent={theme.primary} bg={p(props, "bg", "#050307")} fg={theme.foreground}
    />
  ),
  emit: (props) => `<SharinganHero eyebrow={${JSON.stringify(p(props, "eyebrow"))}} title={${JSON.stringify(p(props, "title"))}} subtitle={${JSON.stringify(p(props, "subtitle"))}} japanese={${JSON.stringify(p(props, "japanese", "全てを見通す目"))}} theme={${JSON.stringify(p(props, "theme", "chakra") === "thunder" ? "thunder" : "chakra")}} spinSpeed={${pn(props, "spinSpeed", 0.8)}} glowStrength={${pn(props, "glowStrength", 1)}} irisColor={${JSON.stringify(p(props, "irisColor", "#c1121f"))}} glowColor={${JSON.stringify(p(props, "glowColor", "#ff2a2a"))}} accent="var(--primary)" bg={${JSON.stringify(p(props, "bg", "#050307"))}} fg="var(--fg)" />`,
};

const waterfallScene: SectionDef = {
  type: "waterfall-scene",
  name: "Waterfall — Cliff & Pool",
  category: "Hero",
  subcategory: "Natural element",
  blurb: "Falling water crashing on wet rocks, sun-glinted pool, mist & fireflies",
  defaults: {
    eyebrow: "Wild Places",
    title: "Where the river falls.",
    subtitle: "Water tips over the cliff, shatters white on the rocks, and settles into a pool that catches the light.",
    weather: "sunny",
    flow: 1, spray: 0.1, mist: 0.05, fireflies: 0, waves: 0.3,
    sunX: 78, sunY: 30, sunColor: "#fff4d6", waterColor: "#22506b", exposure: 1.05, bg: "#8fb8d6",
  },
  fields: [
    f.text("eyebrow", "Eyebrow"),
    f.text("title", "Title"),
    f.area("subtitle", "Subtitle"),
    f.select("weather", "Weather", ["sunny", "cloudy", "rain", "storm"]),
    f.range("flow", "Water flow", 0.2, 3, 0.1, "Water"),
    f.range("spray", "Splash amount", 0, 1, 0.05, "Water"),
    f.range("mist", "Mist", 0, 1, 0.05, "Water"),
    f.range("waves", "Pool waves", 0.2, 2.5, 0.1, "Water"),
    f.range("fireflies", "Fireflies (jugnu)", 0, 160, 5, "Scene"),
    f.range("sunX", "Sun position X", 0, 100, 1, "Sun"),
    f.range("sunY", "Sun height", 0, 100, 1, "Sun"),
    f.color("sunColor", "Sun color", "Sun"),
    f.color("waterColor", "Water color", "Water"),
    f.color("bg", "Sky color", "Sun"),
    f.range("exposure", "Exposure", 0.4, 1.8, 0.05, "Scene"),
  ],
  Preview: ({ props, theme }) => (
    <WaterfallScene
      eyebrow={p(props, "eyebrow")} title={p(props, "title")} subtitle={p(props, "subtitle")}
      weather={(["sunny", "cloudy", "rain", "storm"].includes(p(props, "weather")) ? p(props, "weather") : "sunny") as "sunny" | "cloudy" | "rain" | "storm"}
      flow={pn(props, "flow", 1)} spray={pn(props, "spray", 0.1)} mist={pn(props, "mist", 0.05)} fireflies={pn(props, "fireflies", 0)} waves={pn(props, "waves", 0.3)}
      sunX={pn(props, "sunX", 78)} sunY={pn(props, "sunY", 30)} sunColor={p(props, "sunColor", "#fff4d6")} waterColor={p(props, "waterColor", "#22506b")} exposure={pn(props, "exposure", 1.05)}
      accent={theme.primary} bg={p(props, "bg", "#8fb8d6")} fg={theme.foreground}
    />
  ),
  emit: (props) => `<WaterfallScene eyebrow={${JSON.stringify(p(props, "eyebrow"))}} title={${JSON.stringify(p(props, "title"))}} subtitle={${JSON.stringify(p(props, "subtitle"))}} weather={${JSON.stringify(["sunny", "cloudy", "rain", "storm"].includes(p(props, "weather")) ? p(props, "weather") : "sunny")}} flow={${pn(props, "flow", 1)}} spray={${pn(props, "spray", 0.1)}}mist={${pn(props, "mist", 0.05)}} fireflies={${pn(props, "fireflies", 0)}} waves={${pn(props, "waves", 0.3)}} sunX={${pn(props, "sunX", 78)}} sunY={${pn(props, "sunY", 30)}} sunColor={${JSON.stringify(p(props, "sunColor", "#fff4d6"))}} waterColor={${JSON.stringify(p(props, "waterColor", "#22506b"))}} exposure={${pn(props, "exposure", 1.05)}} accent="var(--primary)" bg={${JSON.stringify(p(props, "bg", "#8fb8d6"))}} fg="var(--fg)" />`,
};

const saasApp: SectionDef = {
  type: "saas-app",
  name: "SaaS App — Login + Dashboard",
  category: "Auth",
  saas: true,
  blurb: "Full management app: login/guest, themed dashboard & API-driven CRUD data tables",
  defaults: {
    brand: "Acme Console",
    loginApi: "",
    dataApi: "",
    allowGuest: true,
    collections: ["Customers", "Invoices"].join(" | "),
    fields: ["name::Name", "email::Email", "status::Status"].join(" | "),
    settings: ["Email notifications", "Two-factor auth", "Compact tables"].join(" | "),
    accent: "#6366f1",
    defaultTheme: "dark",
  },
  fields: [
    f.text("brand", "Brand / app name"),
    f.url("loginApi", "Login API endpoint"),
    f.url("dataApi", "Data API base URL (REST)"),
    f.bool("allowGuest", "Allow guest login"),
    f.list("collections", "Dashboard sections", [{ key: "name", label: "Section" }]),
    f.list("fields", "Record fields (key::Label)", [{ key: "key", label: "key::Label" }]),
    f.list("settings", "Settings toggles", [{ key: "opt", label: "Option" }]),
    f.color("accent", "Accent color", "Style"),
    f.select("defaultTheme", "Default theme", ["dark", "light"]),
  ],
  Preview: ({ props }) => (
    <SaasApp
      brand={p(props, "brand", "Acme Console")}
      loginApi={p(props, "loginApi")}
      dataApi={p(props, "dataApi")}
      allowGuest={props.allowGuest !== false}
      collections={list(p(props, "collections"))}
      fields={list(p(props, "fields"))}
      settings={list(p(props, "settings"))}
      accent={p(props, "accent", "#6366f1")}
      defaultTheme={(p(props, "defaultTheme", "dark") === "light" ? "light" : "dark")}
    />
  ),
  emit: (props) => `<SaasApp brand={${JSON.stringify(p(props, "brand", "Acme Console"))}} loginApi={${JSON.stringify(p(props, "loginApi"))}} dataApi={${JSON.stringify(p(props, "dataApi"))}} allowGuest={${props.allowGuest !== false}} collections={${JSON.stringify(list(p(props, "collections")))}} fields={${JSON.stringify(list(p(props, "fields")))}} settings={${JSON.stringify(list(p(props, "settings")))}} accent={${JSON.stringify(p(props, "accent", "#6366f1"))}} defaultTheme={${JSON.stringify(p(props, "defaultTheme", "dark") === "light" ? "light" : "dark")}} />`,
};

const authCardBg = (theme: { foreground: string }) => theme.foreground + "0d";
const authBorder = (theme: { foreground: string }) => theme.foreground + "22";
const AUTH_IMG_SPLIT = "https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&w=1400&q=70";
const AUTH_IMG_COVER = "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1600&q=70";

/** Factory for the auth library — one AuthForm, several designs. */
const mkAuth = (type: string, name: string, mode: "signin" | "signup", variant: "card" | "split" | "cover", blurb: string, extra: Record<string, PropValue> = {}): SectionDef => ({
  type,
  name,
  category: "Auth",
  saas: true,
  blurb,
  defaults: {
    variant, brand: "Acme", logo: "", image: "", heading: "", subheading: "", api: "",
    allowGuest: true, redirectUrl: "/dashboard", sessionKey: "saas:session",
    googleLabel: mode === "signup" ? "Sign up with Google" : "Continue with Google",
    submitLabel: mode === "signup" ? "Create account" : "Sign in",
    ...extra,
  },
  fields: [
    f.select("variant", "Layout", ["card", "split", "cover"]),
    f.text("brand", "Brand"),
    f.img("logo", "Logo image"),
    f.img("image", "Side / background image"),
    f.text("heading", "Heading (optional)"),
    f.text("subheading", "Subheading (optional)"),
    f.url("api", mode === "signup" ? "Sign-up API endpoint" : "Login API endpoint"),
    ...(mode === "signin" ? [f.bool("allowGuest", "Allow guest login")] : []),
    f.text("redirectUrl", "After-login target (URL/route)"),
    f.text("sessionKey", "Session key (shared w/ dashboard)"),
    f.text("googleLabel", "Google button label"),
    f.text("submitLabel", "Submit label"),
  ],
  Preview: ({ props, theme }) => (
    <AuthForm
      mode={mode}
      variant={(p(props, "variant", variant) as "card" | "split" | "cover")}
      brand={p(props, "brand", "Acme")}
      logo={p(props, "logo")}
      image={p(props, "image")}
      heading={p(props, "heading")}
      subheading={p(props, "subheading")}
      api={p(props, "api")}
      allowGuest={mode === "signin" && props.allowGuest !== false}
      redirectUrl={p(props, "redirectUrl", "/dashboard")}
      sessionKey={p(props, "sessionKey", "saas:session")}
      googleLabel={p(props, "googleLabel")}
      submitLabel={p(props, "submitLabel")}
      accent={theme.primary}
      bg={theme.background}
      fg={theme.foreground}
      panel={authCardBg(theme)}
      border={authBorder(theme)}
      onNavigate={previewNav}
    />
  ),
  emit: (props) => `<AuthForm mode="${mode}" variant={${JSON.stringify(p(props, "variant", variant))}} brand={${JSON.stringify(p(props, "brand", "Acme"))}} logo={${JSON.stringify(p(props, "logo"))}} image={${JSON.stringify(p(props, "image"))}} heading={${JSON.stringify(p(props, "heading"))}} subheading={${JSON.stringify(p(props, "subheading"))}} api={${JSON.stringify(p(props, "api"))}} allowGuest={${mode === "signin" ? props.allowGuest !== false : false}} redirectUrl={${JSON.stringify(p(props, "redirectUrl", "/dashboard"))}} sessionKey={${JSON.stringify(p(props, "sessionKey", "saas:session"))}} googleLabel={${JSON.stringify(p(props, "googleLabel"))}} submitLabel={${JSON.stringify(p(props, "submitLabel"))}} accent="var(--primary)" bg="var(--bg)" fg="var(--fg)" panel="var(--card)" border="var(--border)" />`,
});

const authSignIn = mkAuth("auth-signin", "Auth — Sign In Card", "signin", "card", "Themed sign-in card with API, guest login & redirect");
const authSignInSplit = mkAuth("auth-signin-split", "Auth — Sign In Split", "signin", "split", "Split sign-in with a side image + logo", { image: AUTH_IMG_SPLIT });
const authSignInCover = mkAuth("auth-signin-cover", "Auth — Sign In Cover", "signin", "cover", "Full-bleed image sign-in with a glass card", { image: AUTH_IMG_COVER });
const authSignUp = mkAuth("auth-signup", "Auth — Sign Up Card", "signup", "card", "Themed sign-up card (name/email/password) with API");

const saasDashboard: SectionDef = {
  type: "saas-dashboard",
  name: "Dashboard Shell + Guard",
  category: "Layout",
  saas: true,
  blurb: "Auth-gated top bar with nav (Team/API/…), user & logout. Hides the page until logged in.",
  defaults: {
    brand: "Acme Console",
    nav: ["Overview::/dashboard", "Team::/team", "API::/api", "Settings::/settings"].join(" | "),
    user: "Alex Doe",
    loginUrl: "/login", sessionKey: "saas:session", showThemeToggle: true,
  },
  fields: [
    f.text("brand", "Brand"),
    f.list("nav", "Nav links (Label::/route)", [{ key: "label", label: "Label" }, { key: "href", label: "/route" }]),
    f.text("user", "User name"),
    f.text("loginUrl", "Login page (URL/route)"),
    f.text("sessionKey", "Session key (shared w/ auth)"),
    f.bool("showThemeToggle", "Show theme toggle"),
  ],
  Preview: ({ props, theme }) => (
    <SaasDashboard brand={p(props, "brand", "Acme Console")} nav={list(p(props, "nav"))} user={p(props, "user", "Alex Doe")} loginUrl={p(props, "loginUrl", "/login")} sessionKey={p(props, "sessionKey", "saas:session")} showThemeToggle={props.showThemeToggle !== false} accent={theme.primary} onNavigate={previewNav} />
  ),
  emit: (props) => `<SaasDashboard brand={${JSON.stringify(p(props, "brand", "Acme Console"))}} nav={${JSON.stringify(list(p(props, "nav")))}} user={${JSON.stringify(p(props, "user", "Alex Doe"))}} loginUrl={${JSON.stringify(p(props, "loginUrl", "/login"))}} sessionKey={${JSON.stringify(p(props, "sessionKey", "saas:session"))}} showThemeToggle={${props.showThemeToggle !== false}} accent="var(--primary)" />`,
};

const dashboardCollapsible: SectionDef = {
  type: "dashboard-collapsible",
  name: "Dashboard — Collapsible Sidebar",
  category: "Layout",
  saas: true,
  blurb: "Full dashboard: collapsible sidebar, stat cards, activity feed & dark toggle",
  defaults: { brand: "TomIsLoading", plan: "Pro Plan", welcomeTitle: "Dashboard", welcomeSubtitle: "Welcome back to your dashboard", defaultDark: false },
  fields: [
    f.text("brand", "Brand"),
    f.text("plan", "Plan label"),
    f.text("welcomeTitle", "Header title"),
    f.text("welcomeSubtitle", "Header subtitle"),
    f.bool("defaultDark", "Start in dark mode"),
  ],
  Preview: ({ props }) => (
    <DashboardCollapsible brand={p(props, "brand", "TomIsLoading")} plan={p(props, "plan", "Pro Plan")} welcomeTitle={p(props, "welcomeTitle", "Dashboard")} welcomeSubtitle={p(props, "welcomeSubtitle", "Welcome back to your dashboard")} defaultDark={props.defaultDark === true} />
  ),
  emit: (props) => `<DashboardCollapsible brand={${JSON.stringify(p(props, "brand", "TomIsLoading"))}} plan={${JSON.stringify(p(props, "plan", "Pro Plan"))}} welcomeTitle={${JSON.stringify(p(props, "welcomeTitle", "Dashboard"))}} welcomeSubtitle={${JSON.stringify(p(props, "welcomeSubtitle", "Welcome back to your dashboard"))}} defaultDark={${props.defaultDark === true}} />`,
};

const dashboardAnalytics: SectionDef = {
  type: "dashboard-analytics",
  name: "Dashboard — Analytics",
  category: "Layout",
  saas: true,
  blurb: "Analytics model: icon sidebar, KPI row, area + bar charts, orders table",
  defaults: {
    brand: "Efferd", title: "Analytics",
    kpis: ["Revenue::$84,254::+12.5%", "Orders::2,412::+3.2%", "Customers::1,210::+8.1%", "Refunds::$1,204::-2.4%"].join(" | "),
    series: "18,24,20,31,27,38,33,44,40,52",
    bars: ["Mon::40", "Tue::62", "Wed::48", "Thu::71", "Fri::58", "Sat::80", "Sun::66"].join(" | "),
    defaultDark: true,
  },
  fields: [
    f.text("brand", "Brand"),
    f.text("title", "Title"),
    f.list("kpis", "KPIs (label::value::delta)", [{ key: "label", label: "Label" }, { key: "value", label: "Value" }, { key: "delta", label: "Delta" }]),
    f.text("series", "Area series (comma values)"),
    f.list("bars", "Bars (label::value)", [{ key: "label", label: "Label" }, { key: "value", label: "Value" }]),
    f.bool("defaultDark", "Start in dark mode"),
  ],
  Preview: ({ props }) => (
    <DashboardAnalytics brand={p(props, "brand", "Efferd")} title={p(props, "title", "Analytics")} kpis={list(p(props, "kpis"))} series={[p(props, "series")]} bars={list(p(props, "bars"))} defaultDark={props.defaultDark !== false} />
  ),
  emit: (props) => `<DashboardAnalytics brand={${JSON.stringify(p(props, "brand", "Efferd"))}} title={${JSON.stringify(p(props, "title", "Analytics"))}} kpis={${JSON.stringify(list(p(props, "kpis")))}} series={${JSON.stringify([p(props, "series")])}} bars={${JSON.stringify(list(p(props, "bars")))}} defaultDark={${props.defaultDark !== false}} />`,
};

const dashboardKanban: SectionDef = {
  type: "dashboard-kanban",
  name: "Dashboard — Project Board",
  category: "Layout",
  saas: true,
  blurb: "Kanban model: columns of cards with per-column add",
  defaults: {
    brand: "Boardly", title: "Sprint board",
    columns: ["Backlog::Research competitors;Draft spec;Collect feedback", "In progress::Design system;Auth flow", "Review::Landing page", "Done::Project setup;CI pipeline"].join(" | "),
    defaultDark: true,
  },
  fields: [
    f.text("brand", "Brand"),
    f.text("title", "Title"),
    f.list("columns", "Columns (Name::Card;Card)", [{ key: "col", label: "Name::Card;Card" }]),
    f.bool("defaultDark", "Start in dark mode"),
  ],
  Preview: ({ props }) => (
    <DashboardKanban brand={p(props, "brand", "Boardly")} title={p(props, "title", "Sprint board")} columns={list(p(props, "columns"))} defaultDark={props.defaultDark !== false} />
  ),
  emit: (props) => `<DashboardKanban brand={${JSON.stringify(p(props, "brand", "Boardly"))}} title={${JSON.stringify(p(props, "title", "Sprint board"))}} columns={${JSON.stringify(list(p(props, "columns")))}} defaultDark={${props.defaultDark !== false}} />`,
};

const dashboardFinance: SectionDef = {
  type: "dashboard-finance",
  name: "Dashboard — Finance",
  category: "Layout",
  saas: true,
  blurb: "Finance model: balance card, spend donut & transactions list",
  defaults: {
    brand: "Vaultly", balance: "$48,920.50",
    categories: ["Housing::1200", "Food::640", "Transport::320", "Fun::280", "Other::180"].join(" | "),
    transactions: ["Apple Store::-$1,299::Today", "Salary::+$6,400::Yesterday", "Whole Foods::-$86::Mon", "Netflix::-$15::Sun", "Client payment::+$2,100::Sat"].join(" | "),
    defaultDark: true,
  },
  fields: [
    f.text("brand", "Brand"),
    f.text("balance", "Balance"),
    f.list("categories", "Spend (label::value)", [{ key: "label", label: "Label" }, { key: "value", label: "Value" }]),
    f.list("transactions", "Transactions (name::amount::date)", [{ key: "name", label: "Name" }, { key: "amount", label: "Amount" }, { key: "date", label: "Date" }]),
    f.bool("defaultDark", "Start in dark mode"),
  ],
  Preview: ({ props }) => (
    <DashboardFinance brand={p(props, "brand", "Vaultly")} balance={p(props, "balance", "$48,920.50")} categories={list(p(props, "categories"))} transactions={list(p(props, "transactions"))} defaultDark={props.defaultDark !== false} />
  ),
  emit: (props) => `<DashboardFinance brand={${JSON.stringify(p(props, "brand", "Vaultly"))}} balance={${JSON.stringify(p(props, "balance", "$48,920.50"))}} categories={${JSON.stringify(list(p(props, "categories")))}} transactions={${JSON.stringify(list(p(props, "transactions")))}} defaultDark={${props.defaultDark !== false}} />`,
};

const saasChart: SectionDef = {
  type: "saas-chart",
  name: "Chart — Bar / Line / Donut",
  category: "Statistics",
  saas: true,
  blurb: "Animated dashboard chart with configurable data",
  defaults: {
    title: "Weekly signups",
    variant: "bar",
    data: ["Mon::12", "Tue::19", "Wed::9", "Thu::22", "Fri::17", "Sat::25", "Sun::14"].join(" | "),
  },
  fields: [
    f.text("title", "Title"),
    f.select("variant", "Chart type", ["bar", "line", "donut"]),
    f.list("data", "Data (label::value)", [{ key: "label", label: "Label" }, { key: "value", label: "Value" }]),
  ],
  Preview: ({ props, theme }) => (
    <SaasChart title={p(props, "title", "Overview")} variant={(p(props, "variant", "bar") as "bar" | "line" | "donut")} data={list(p(props, "data"))} accent={theme.primary} bg={theme.background} fg={theme.foreground} muted={theme.muted} panel={authCardBg(theme)} border={authBorder(theme)} />
  ),
  emit: (props) => `<SaasChart title={${JSON.stringify(p(props, "title", "Overview"))}} variant={${JSON.stringify(p(props, "variant", "bar"))}} data={${JSON.stringify(list(p(props, "data")))}} accent="var(--primary)" bg="var(--bg)" fg="var(--fg)" muted="var(--muted)" panel="var(--card)" border="var(--border)" />`,
};

const saasDataTable: SectionDef = {
  type: "saas-data-table",
  name: "Data Table — CRUD",
  category: "Statistics",
  saas: true,
  blurb: "API-driven data viewer with add / edit / delete (localStorage fallback)",
  defaults: {
    title: "Customers",
    endpoint: "",
    fields: ["name::Name", "email::Email", "status::Status"].join(" | "),
  },
  fields: [
    f.text("title", "Title / collection"),
    f.url("endpoint", "REST endpoint URL"),
    f.list("fields", "Columns (key::Label)", [{ key: "col", label: "key::Label" }]),
  ],
  Preview: ({ props, theme }) => (
    <SaasDataTable title={p(props, "title", "Records")} endpoint={p(props, "endpoint")} fields={list(p(props, "fields"))} accent={theme.primary} bg={theme.background} fg={theme.foreground} panel={authCardBg(theme)} panel2={theme.foreground + "14"} border={authBorder(theme)} />
  ),
  emit: (props) => `<SaasDataTable title={${JSON.stringify(p(props, "title", "Records"))}} endpoint={${JSON.stringify(p(props, "endpoint"))}} fields={${JSON.stringify(list(p(props, "fields")))}} accent="var(--primary)" bg="var(--bg)" fg="var(--fg)" panel="var(--card)" panel2="var(--card)" border="var(--border)" />`,
};

const saasStatCards: SectionDef = {
  type: "saas-stat-cards",
  name: "Stat Cards",
  category: "Statistics",
  saas: true,
  blurb: "Metric cards row for a dashboard",
  defaults: {
    items: ["Revenue::$48.2k::+12%", "Active users::2,914::+4%", "Churn::1.8%::-0.3%", "Tickets::37::open"].join(" | "),
  },
  fields: [f.list("items", "Metrics (label::value::hint)", [{ key: "label", label: "Label" }, { key: "value", label: "Value" }, { key: "hint", label: "Hint" }])],
  Preview: ({ props }) => {
    const items = list(p(props, "items")).map((r) => r.split("::"));
    return (
      <section className="w-full p-6" style={{ background: "var(--bg)", color: "var(--fg)" }}>
        <div className="mx-auto grid max-w-5xl gap-4 @[640px]:grid-cols-2 @[1024px]:grid-cols-4">
          {items.map(([label, value, hint], i) => (
            <div key={i} className="rounded-xl border p-5" style={{ borderColor: "var(--border)", background: "var(--card)" }}>
              <div className="text-xs uppercase tracking-wide text-[var(--muted)]">{label}</div>
              <div className="mt-2 text-3xl font-semibold">{value}</div>
              {hint ? <div className="mt-1 text-xs" style={{ color: "var(--primary)" }}>{hint}</div> : null}
            </div>
          ))}
        </div>
      </section>
    );
  },
  emit: (props) => {
    const items = list(p(props, "items")).map((r) => r.split("::"));
    return `<section className="w-full p-6" style={{ background: "var(--bg)", color: "var(--fg)" }}>
      <div className="mx-auto grid max-w-5xl gap-4 sm:grid-cols-2 lg:grid-cols-4">
        ${items.map(([label, value, hint]) => `<div className="rounded-xl border p-5" style={{ borderColor: "var(--border)", background: "var(--card)" }}>
          <div className="text-xs uppercase tracking-wide ${MUTED}">${t(label || "")}</div>
          <div className="mt-2 text-3xl font-semibold">${t(value || "")}</div>
          ${hint ? `<div className="mt-1 text-xs" style={{ color: "var(--primary)" }}>${t(hint)}</div>` : ""}
        </div>`).join("\n        ")}
      </div>
    </section>`;
  },
};

const signInFlow: SectionDef = {
  type: "sign-in-flow",
  name: "Sign In — Shader Reveal",
  category: "Auth",
  saas: true,
  blurb: "Multi-step email→code→success sign-in over an animated dot-matrix canvas",
  defaults: {
    heading: "Welcome Developer",
    subheading: "Your sign in component",
    googleLabel: "Sign in with Google",
    emailPlaceholder: "info@gmail.com",
    apiUrl: "",
    redirectUrl: "/dashboard",
    continueLabel: "Continue to Dashboard",
    dotColor: "#ffffff",
    speed: 3,
  },
  fields: [
    f.text("heading", "Heading"),
    f.text("subheading", "Subheading"),
    f.text("googleLabel", "Google button label"),
    f.text("emailPlaceholder", "Email placeholder"),
    f.url("apiUrl", "Sign-in API endpoint"),
    f.text("redirectUrl", "After-login target (URL/route)"),
    f.text("continueLabel", "Success button label"),
    f.color("dotColor", "Dot color", "Style"),
    f.range("speed", "Reveal speed", 1, 10, 0.5, "Style"),
  ],
  Preview: ({ props }) => (
    <SignInFlow
      heading={p(props, "heading", "Welcome Developer")}
      subheading={p(props, "subheading", "Your sign in component")}
      googleLabel={p(props, "googleLabel", "Sign in with Google")}
      emailPlaceholder={p(props, "emailPlaceholder", "info@gmail.com")}
      apiUrl={p(props, "apiUrl")}
      redirectUrl={p(props, "redirectUrl", "/dashboard")}
      continueLabel={p(props, "continueLabel", "Continue to Dashboard")}
      dotColor={p(props, "dotColor", "#ffffff")}
      speed={pn(props, "speed", 3)}
    />
  ),
  emit: (props) => `<SignInFlow heading={${JSON.stringify(p(props, "heading", "Welcome Developer"))}} subheading={${JSON.stringify(p(props, "subheading", "Your sign in component"))}} googleLabel={${JSON.stringify(p(props, "googleLabel", "Sign in with Google"))}} emailPlaceholder={${JSON.stringify(p(props, "emailPlaceholder", "info@gmail.com"))}} apiUrl={${JSON.stringify(p(props, "apiUrl"))}} redirectUrl={${JSON.stringify(p(props, "redirectUrl", "/dashboard"))}} continueLabel={${JSON.stringify(p(props, "continueLabel", "Continue to Dashboard"))}} dotColor={${JSON.stringify(p(props, "dotColor", "#ffffff"))}} speed={${pn(props, "speed", 3)}} />`,
};

const campfireScene: SectionDef = {
  type: "campfire-scene",
  name: "Campfire — Night Fire",
  category: "Hero",
  subcategory: "Natural element",
  blurb: "Cinematic GLSL flames ringed by rocks, flickering light & embers",
  defaults: {
    eyebrow: "After Dark",
    title: "Gather by the Fire",
    subtitle: "Embers spiral into the night while the flames throw warm light across the stones.",
    fireIntensity: 1.2, flameHeight: 1.6, emberAmount: 0.7, scatter: 0.3,
    fireColor: "#ff7a1a", rockColor: "#3a3634", exposure: 1.05, bg: "#080606",
  },
  fields: [
    f.text("eyebrow", "Eyebrow"),
    f.text("title", "Title"),
    f.area("subtitle", "Subtitle"),
    f.range("fireIntensity", "Fire intensity", 0.2, 3, 0.1, "Fire"),
    f.range("flameHeight", "Flame height", 0.5, 3, 0.1, "Fire"),
    f.range("emberAmount", "Embers", 0, 1, 0.05, "Fire"),
    f.range("scatter", "Ember scatter", 0, 1, 0.05, "Fire"),
    f.color("fireColor", "Fire color", "Fire"),
    f.color("rockColor", "Rock color", "Scene"),
    f.color("bg", "Background", "Scene"),
    f.range("exposure", "Exposure", 0.4, 1.8, 0.05, "Scene"),
  ],
  Preview: ({ props, theme }) => (
    <CampfireScene
      eyebrow={p(props, "eyebrow")} title={p(props, "title")} subtitle={p(props, "subtitle")}
      fireIntensity={pn(props, "fireIntensity", 1.2)} flameHeight={pn(props, "flameHeight", 1.6)} emberAmount={pn(props, "emberAmount", 0.7)} scatter={pn(props, "scatter", 0.3)}
      fireColor={p(props, "fireColor", "#ff7a1a")} rockColor={p(props, "rockColor", "#3a3634")} exposure={pn(props, "exposure", 1.05)}
      accent={theme.primary} bg={p(props, "bg", "#080606")} fg={theme.foreground}
    />
  ),
  emit: (props) => `<CampfireScene eyebrow={${JSON.stringify(p(props, "eyebrow"))}} title={${JSON.stringify(p(props, "title"))}} subtitle={${JSON.stringify(p(props, "subtitle"))}} fireIntensity={${pn(props, "fireIntensity", 1.2)}} flameHeight={${pn(props, "flameHeight", 1.6)}} emberAmount={${pn(props, "emberAmount", 0.7)}} scatter={${pn(props, "scatter", 0.3)}} fireColor={${JSON.stringify(p(props, "fireColor", "#ff7a1a"))}} rockColor={${JSON.stringify(p(props, "rockColor", "#3a3634"))}} exposure={${pn(props, "exposure", 1.05)}} accent="var(--primary)" bg={${JSON.stringify(p(props, "bg", "#080606"))}} fg="var(--fg)" />`,
};

const fireWallScene: SectionDef = {
  type: "firewall-scene",
  name: "Fire Wall — Lit Text",
  category: "Hero",
  subcategory: "Natural element",
  blurb: "Rock wall + ground campfire; text revealed by gusting fire light & shadows",
  defaults: {
    eyebrow: "Firelight",
    title: "Written in the Stone",
    subtitle: "Letters carved into the rock catch the firelight — deepening as the flames flare, softening as they settle.",
    wallText: "STAY WILD | KEEP THE FIRE",
    fireIntensity: 1.4, flicker: 1, scatter: 0.3, fireColor: "#ff7a1a", wallColor: "#6a5d4e", textColor: "#c9b48c", exposure: 1.05, bg: "#0b0806",
  },
  fields: [
    f.text("eyebrow", "Eyebrow"),
    f.text("title", "Title"),
    f.area("subtitle", "Subtitle"),
    f.list("wallText", "Wall text lines", [{ key: "line", label: "Line" }]),
    f.range("fireIntensity", "Fire intensity", 0.3, 3, 0.1, "Fire"),
    f.range("flicker", "Flicker / gusting", 0, 2, 0.1, "Fire"),
    f.range("scatter", "Ember scatter", 0, 1, 0.05, "Fire"),
    f.color("fireColor", "Fire color", "Fire"),
    f.color("textColor", "Text color", "Wall"),
    f.color("wallColor", "Wall color", "Wall"),
    f.color("bg", "Background", "Wall"),
    f.range("exposure", "Exposure", 0.4, 1.8, 0.05, "Wall"),
  ],
  Preview: ({ props, theme }) => (
    <FireWallScene
      eyebrow={p(props, "eyebrow")} title={p(props, "title")} subtitle={p(props, "subtitle")}
      wallText={p(props, "wallText", "STAY WILD | KEEP THE FIRE")} fireIntensity={pn(props, "fireIntensity", 1.4)} flicker={pn(props, "flicker", 1)} scatter={pn(props, "scatter", 0.3)}
      fireColor={p(props, "fireColor", "#ff7a1a")} wallColor={p(props, "wallColor", "#6a5d4e")} textColor={p(props, "textColor", "#c9b48c")} exposure={pn(props, "exposure", 1.05)}
      accent={theme.primary} bg={p(props, "bg", "#0b0806")} fg={theme.foreground}
    />
  ),
  emit: (props) => `<FireWallScene eyebrow={${JSON.stringify(p(props, "eyebrow"))}} title={${JSON.stringify(p(props, "title"))}} subtitle={${JSON.stringify(p(props, "subtitle"))}} wallText={${JSON.stringify(p(props, "wallText", "STAY WILD | KEEP THE FIRE"))}} fireIntensity={${pn(props, "fireIntensity", 1.4)}} flicker={${pn(props, "flicker", 1)}} scatter={${pn(props, "scatter", 0.3)}} fireColor={${JSON.stringify(p(props, "fireColor", "#ff7a1a"))}} wallColor={${JSON.stringify(p(props, "wallColor", "#6a5d4e"))}} textColor={${JSON.stringify(p(props, "textColor", "#c9b48c"))}} exposure={${pn(props, "exposure", 1.05)}} accent="var(--primary)" bg={${JSON.stringify(p(props, "bg", "#0b0806"))}} fg="var(--fg)" />`,
};

const leafDropsSide: SectionDef = {
  type: "leaf-drops-side",
  name: "Leaf & Droplets — Sideways",
  category: "Hero",
  subcategory: "Natural element",
  blurb: "Tilted sideways leaf with big refractive drops falling from the edge",
  defaults: {
    eyebrow: "Still Life",
    title: "The Weight of a Drop",
    subtitle: "Held at the leaf's edge until gravity wins — big enough to hold the whole sky.",
    interval: 1.8, dropSize: 0.32,
    lightIntensity: 3.2, lightColor: "#fff4e0", reflectivity: 0.9,
    leafColor: "#3f8a3a", bgTop: "#d4ead2", bgBottom: "#1c3a26", exposure: 1.05,
  },
  fields: [
    f.text("eyebrow", "Eyebrow"),
    f.text("title", "Title"),
    f.area("subtitle", "Subtitle"),
    f.range("interval", "Drop interval (s)", 0.3, 6, 0.1, "Drops"),
    f.range("dropSize", "Droplet size", 0.12, 0.7, 0.02, "Drops"),
    f.range("reflectivity", "Droplet reflectivity", 0, 1, 0.05, "Drops"),
    f.range("lightIntensity", "Light intensity", 0, 8, 0.2, "Light"),
    f.color("lightColor", "Light color", "Light"),
    f.color("leafColor", "Leaf color", "Scene"),
    f.color("bgTop", "Background (top)", "Scene"),
    f.color("bgBottom", "Background (bottom)", "Scene"),
    f.range("exposure", "Exposure", 0.4, 1.8, 0.05, "Scene"),
  ],
  Preview: ({ props, theme }) => (
    <LeafDropsSide
      eyebrow={p(props, "eyebrow")} title={p(props, "title")} subtitle={p(props, "subtitle")}
      interval={pn(props, "interval", 1.8)} dropSize={pn(props, "dropSize", 0.32)} lightIntensity={pn(props, "lightIntensity", 3.2)} lightColor={p(props, "lightColor", "#fff4e0")} reflectivity={pn(props, "reflectivity", 0.9)}
      leafColor={p(props, "leafColor", "#3f8a3a")} bgTop={p(props, "bgTop", "#d4ead2")} bgBottom={p(props, "bgBottom", "#1c3a26")} exposure={pn(props, "exposure", 1.05)}
      accent={theme.primary} bg={theme.background} fg={theme.foreground}
    />
  ),
  emit: (props) => `<LeafDropsSide eyebrow={${JSON.stringify(p(props, "eyebrow"))}} title={${JSON.stringify(p(props, "title"))}} subtitle={${JSON.stringify(p(props, "subtitle"))}} interval={${pn(props, "interval", 1.8)}} dropSize={${pn(props, "dropSize", 0.32)}} lightIntensity={${pn(props, "lightIntensity", 3.2)}} lightColor={${JSON.stringify(p(props, "lightColor", "#fff4e0"))}} reflectivity={${pn(props, "reflectivity", 0.9)}} leafColor={${JSON.stringify(p(props, "leafColor", "#3f8a3a"))}} bgTop={${JSON.stringify(p(props, "bgTop", "#d4ead2"))}} bgBottom={${JSON.stringify(p(props, "bgBottom", "#1c3a26"))}} exposure={${pn(props, "exposure", 1.05)}} accent="var(--primary)" bg="var(--bg)" fg="var(--fg)" />`,
};

const beachScene: SectionDef = {
  type: "beach-scene",
  name: "Ocean — Sun Reflection",
  category: "Hero",
  subcategory: "Natural element",
  blurb: "Open Gerstner ocean with a shimmering sun-reflection path & whitecaps",
  defaults: {
    eyebrow: "Open Water",
    title: "Where the Ocean Meets the Light",
    subtitle: "Endless swells roll beneath a warm sky, the sun scattering in a long shimmer across the water.",
    time: "golden", waveHeight: 3.4, windSpeed: 1, windDir: 20,
    oceanDeep: "#08283a", oceanShallow: "#2f7fa0", foamAmount: 0.7,
    sunIntensity: 1, envLight: 1, fog: 1, exposure: 1,
  },
  fields: [
    f.text("eyebrow", "Eyebrow"),
    f.text("title", "Title"),
    f.area("subtitle", "Subtitle"),
    f.select("time", "Time of day", ["morning", "noon", "golden", "sunset", "bluehour", "night"]),
    f.range("waveHeight", "Wave height", 0.5, 8, 0.2, "Ocean"),
    f.range("windSpeed", "Wind speed", 0, 3, 0.1, "Ocean"),
    f.range("windDir", "Wind direction (°)", 0, 360, 5, "Ocean"),
    f.range("foamAmount", "Whitecap foam", 0, 1.5, 0.05, "Ocean"),
    f.color("oceanDeep", "Ocean deep color", "Ocean"),
    f.color("oceanShallow", "Ocean shallow color", "Ocean"),
    f.range("sunIntensity", "Sun intensity", 0, 3, 0.1, "Light"),
    f.range("envLight", "Environment light", 0, 3, 0.1, "Light"),
    f.range("fog", "Fog", 0, 3, 0.1, "Light"),
    f.range("exposure", "Exposure", 0.4, 1.8, 0.05, "Light"),
  ],
  Preview: ({ props, theme }) => (
    <BeachScene
      eyebrow={p(props, "eyebrow")} title={p(props, "title")} subtitle={p(props, "subtitle")}
      time={p(props, "time", "golden")} waveHeight={pn(props, "waveHeight", 3.4)} windSpeed={pn(props, "windSpeed", 1)} windDir={pn(props, "windDir", 20)}
      oceanDeep={p(props, "oceanDeep", "#08283a")} oceanShallow={p(props, "oceanShallow", "#2f7fa0")} foamAmount={pn(props, "foamAmount", 0.7)}
      sunIntensity={pn(props, "sunIntensity", 1)} envLight={pn(props, "envLight", 1)} fog={pn(props, "fog", 1)} exposure={pn(props, "exposure", 1)}
      accent={theme.primary} bg={theme.background} fg={theme.foreground}
    />
  ),
  emit: (props) => `<BeachScene eyebrow={${JSON.stringify(p(props, "eyebrow"))}} title={${JSON.stringify(p(props, "title"))}} subtitle={${JSON.stringify(p(props, "subtitle"))}} time={${JSON.stringify(p(props, "time", "golden"))}} waveHeight={${pn(props, "waveHeight", 3.4)}} windSpeed={${pn(props, "windSpeed", 1)}} windDir={${pn(props, "windDir", 20)}} oceanDeep={${JSON.stringify(p(props, "oceanDeep", "#08283a"))}} oceanShallow={${JSON.stringify(p(props, "oceanShallow", "#2f7fa0"))}} foamAmount={${pn(props, "foamAmount", 0.7)}} sunIntensity={${pn(props, "sunIntensity", 1)}} envLight={${pn(props, "envLight", 1)}} fog={${pn(props, "fog", 1)}} exposure={${pn(props, "exposure", 1)}} accent="var(--primary)" bg="var(--bg)" fg="var(--fg)" />`,
};

const underOcean: SectionDef = {
  type: "under-ocean",
  name: "Under Ocean — Interactive Reef",
  category: "Hero",
  subcategory: "Natural element",
  blurb: "Wandering fish (scatter on click), swaying grass, god-rays & rocks",
  defaults: {
    eyebrow: "Beneath the Surface",
    title: "The Quiet of the Deep",
    subtitle: "Sunlight filters down in slow columns while the reef drifts and turns. Click to scatter the shoal.",
    fishCount: 36, grass: 0.6, beams: 0.6, particles: 800, flow: 1.2,
    waterTop: "#2f7fa8", waterDeep: "#04141f", sandColor: "#12374a", plantColor: "#2f7d5b", fishColor: "#e9d18a", fogDensity: 0.006, exposure: 1,
  },
  fields: [
    f.text("eyebrow", "Eyebrow"),
    f.text("title", "Title"),
    f.area("subtitle", "Subtitle"),
    f.range("fishCount", "Fish count", 0, 90, 2, "Life"),
    f.color("fishColor", "Fish color", "Life"),
    f.range("grass", "Sea grass", 0, 1, 0.05, "Life"),
    f.color("plantColor", "Plant color", "Life"),
    f.range("flow", "Current / sway", 0, 4, 0.1, "Water"),
    f.range("beams", "Light beams", 0, 1, 0.05, "Water"),
    f.range("particles", "Marine snow", 0, 2000, 100, "Water"),
    f.color("waterTop", "Water (light)", "Water"),
    f.color("waterDeep", "Water (deep)", "Water"),
    f.color("sandColor", "Seabed color", "Water"),
    f.range("fogDensity", "Fog density", 0, 0.02, 0.001, "Water"),
    f.range("exposure", "Exposure", 0.4, 1.6, 0.05, "Water"),
  ],
  Preview: ({ props, theme }) => (
    <UnderOcean
      eyebrow={p(props, "eyebrow")} title={p(props, "title")} subtitle={p(props, "subtitle")}
      fishCount={pn(props, "fishCount", 36)} grass={pn(props, "grass", 0.6)} beams={pn(props, "beams", 0.6)} particles={pn(props, "particles", 800)} flow={pn(props, "flow", 1.2)}
      waterTop={p(props, "waterTop", "#2f7fa8")} waterDeep={p(props, "waterDeep", "#04141f")} sandColor={p(props, "sandColor", "#12374a")} plantColor={p(props, "plantColor", "#2f7d5b")} fishColor={p(props, "fishColor", "#e9d18a")} fogDensity={pn(props, "fogDensity", 0.006)} exposure={pn(props, "exposure", 1)}
      accent={theme.primary} bg={theme.background} fg={theme.foreground}
    />
  ),
  emit: (props) => `<UnderOcean eyebrow={${JSON.stringify(p(props, "eyebrow"))}} title={${JSON.stringify(p(props, "title"))}} subtitle={${JSON.stringify(p(props, "subtitle"))}} fishCount={${pn(props, "fishCount", 36)}} grass={${pn(props, "grass", 0.6)}} beams={${pn(props, "beams", 0.6)}} particles={${pn(props, "particles", 800)}} flow={${pn(props, "flow", 1.2)}} waterTop={${JSON.stringify(p(props, "waterTop", "#2f7fa8"))}} waterDeep={${JSON.stringify(p(props, "waterDeep", "#04141f"))}} sandColor={${JSON.stringify(p(props, "sandColor", "#12374a"))}} plantColor={${JSON.stringify(p(props, "plantColor", "#2f7d5b"))}} fishColor={${JSON.stringify(p(props, "fishColor", "#e9d18a"))}} fogDensity={${pn(props, "fogDensity", 0.006)}} exposure={${pn(props, "exposure", 1)}} accent="var(--primary)" bg="var(--bg)" fg="var(--fg)" />`,
};

const snowScene: SectionDef = {
  type: "snow-scene",
  name: "Snow Scene — Winter",
  category: "Hero",
  subcategory: "Natural element",
  blurb: "GPU snowfall, wind turbulence, cold sky, mountains & fog",
  defaults: {
    eyebrow: "Deep Winter",
    title: "Where the Snow Never Sleeps",
    subtitle: "A hush of falling white drifts over frozen hills, carried sideways on a cold and patient wind.",
    snowCount: 12000, snowSize: 2.2, snowSpeed: 60,
    wind: 6, windDir: 30, turbulence: 3,
    fogDensity: 0.0022, skyTop: "#5b7aa8", skyBottom: "#c9d8ea", groundColor: "#eef4fb", shadowColor: "#8fa9c9", relief: 26, snowColor: "#ffffff", exposure: 0.98,
  },
  fields: [
    f.text("eyebrow", "Eyebrow"),
    f.text("title", "Title"),
    f.area("subtitle", "Subtitle"),
    f.range("snowCount", "Snow amount", 0, 40000, 1000, "Snow"),
    f.range("snowSize", "Flake size", 0.5, 6, 0.2, "Snow"),
    f.range("snowSpeed", "Fall speed", 10, 200, 5, "Snow"),
    f.range("turbulence", "Turbulence", 0, 12, 0.5, "Snow"),
    f.color("snowColor", "Snow color", "Snow"),
    f.range("wind", "Wind strength", 0, 30, 1, "Wind"),
    f.range("windDir", "Wind direction (°)", 0, 360, 5, "Wind"),
    f.range("relief", "Terrain unevenness", 0, 70, 2, "Terrain"),
    f.color("groundColor", "Snow ground color", "Terrain"),
    f.color("shadowColor", "Crease/shadow tint", "Terrain"),
    f.color("skyTop", "Sky (top)", "Sky"),
    f.color("skyBottom", "Sky (horizon)", "Sky"),
    f.range("fogDensity", "Fog density", 0, 0.008, 0.0002, "Sky"),
    f.range("exposure", "Exposure", 0.4, 1.6, 0.05, "Sky"),
  ],
  Preview: ({ props, theme }) => (
    <SnowScene
      eyebrow={p(props, "eyebrow")} title={p(props, "title")} subtitle={p(props, "subtitle")}
      snowCount={pn(props, "snowCount", 12000)} snowSize={pn(props, "snowSize", 2.2)} snowSpeed={pn(props, "snowSpeed", 60)}
      wind={pn(props, "wind", 6)} windDir={pn(props, "windDir", 30)} turbulence={pn(props, "turbulence", 3)}
      fogDensity={pn(props, "fogDensity", 0.0022)} skyTop={p(props, "skyTop", "#5b7aa8")} skyBottom={p(props, "skyBottom", "#c9d8ea")} groundColor={p(props, "groundColor", "#eef4fb")} shadowColor={p(props, "shadowColor", "#8fa9c9")} relief={pn(props, "relief", 26)} snowColor={p(props, "snowColor", "#ffffff")} exposure={pn(props, "exposure", 0.98)}
      accent={theme.primary} bg={theme.background} fg={theme.foreground}
    />
  ),
  emit: (props) => `<SnowScene eyebrow={${JSON.stringify(p(props, "eyebrow"))}} title={${JSON.stringify(p(props, "title"))}} subtitle={${JSON.stringify(p(props, "subtitle"))}} snowCount={${pn(props, "snowCount", 12000)}} snowSize={${pn(props, "snowSize", 2.2)}} snowSpeed={${pn(props, "snowSpeed", 60)}} wind={${pn(props, "wind", 6)}} windDir={${pn(props, "windDir", 30)}} turbulence={${pn(props, "turbulence", 3)}} fogDensity={${pn(props, "fogDensity", 0.0022)}} skyTop={${JSON.stringify(p(props, "skyTop", "#5b7aa8"))}} skyBottom={${JSON.stringify(p(props, "skyBottom", "#c9d8ea"))}} groundColor={${JSON.stringify(p(props, "groundColor", "#eef4fb"))}} shadowColor={${JSON.stringify(p(props, "shadowColor", "#8fa9c9"))}} relief={${pn(props, "relief", 26)}} snowColor={${JSON.stringify(p(props, "snowColor", "#ffffff"))}} exposure={${pn(props, "exposure", 0.98)}} accent="var(--primary)" bg="var(--bg)" fg="var(--fg)" />`,
};

const oceanNightHero: SectionDef = {
  type: "ocean-night",
  name: "Ocean Night — Moon & Storm",
  category: "Hero",
  subcategory: "Natural element",
  blurb: "Gerstner ocean, PBR moon, GPU rain lit by lightning, wave ripples",
  defaults: {
    eyebrow: "Nightfall at sea",
    title: "The Ocean Remembers the Light",
    subtitle: "A calm, endless sea beneath a cold moon — until lightning wakes every falling drop.",
    waveHeight: 2.2, windSpeed: 1, windDir: 35,
    rainCount: 6000, rainFall: 120,
    moonAzimuth: 20, moonElevation: 24, moonSize: 26, moonColor: "#bfd8ff",
    lightMin: 8, lightMax: 20, flashColor: "#e8f0ff", clouds: 0.5,
    deepColor: "#04121f", shallowColor: "#0d3550", fogColor: "#0a1622", fogDensity: 0.0016, exposure: 0.95,
  },
  fields: [
    f.text("eyebrow", "Eyebrow"),
    f.text("title", "Title"),
    f.area("subtitle", "Subtitle"),
    f.range("waveHeight", "Wave height", 0.2, 6, 0.1, "Ocean"),
    f.range("windSpeed", "Wind speed", 0, 3, 0.1, "Ocean"),
    f.range("windDir", "Wind direction (°)", 0, 360, 5, "Ocean"),
    f.color("deepColor", "Deep water color", "Ocean"),
    f.color("shallowColor", "Shallow water color", "Ocean"),
    f.range("rainCount", "Rain amount", 0, 20000, 500, "Rain"),
    f.range("rainFall", "Rain speed", 40, 300, 10, "Rain"),
    f.range("moonAzimuth", "Moon azimuth (°)", -180, 180, 5, "Moon"),
    f.range("moonElevation", "Moon elevation (°)", 3, 70, 1, "Moon"),
    f.range("moonSize", "Moon size", 6, 80, 2, "Moon"),
    f.color("moonColor", "Moon color", "Moon"),
    f.range("lightMin", "Lightning min gap (s)", 2, 20, 1, "Lightning"),
    f.range("lightMax", "Lightning max gap (s)", 4, 40, 1, "Lightning"),
    f.color("flashColor", "Lightning color", "Lightning"),
    f.range("clouds", "Clouds", 0, 1, 0.05, "Clouds"),
    f.color("fogColor", "Fog color", "Atmosphere"),
    f.range("fogDensity", "Fog density", 0, 0.006, 0.0002, "Atmosphere"),
    f.range("exposure", "Exposure", 0.4, 1.6, 0.05, "Atmosphere"),
  ],
  Preview: ({ props, theme }) => (
    <OceanNightHero
      eyebrow={p(props, "eyebrow")} title={p(props, "title")} subtitle={p(props, "subtitle")}
      waveHeight={pn(props, "waveHeight", 2.2)} windSpeed={pn(props, "windSpeed", 1)} windDir={pn(props, "windDir", 35)}
      rainCount={pn(props, "rainCount", 6000)} rainFall={pn(props, "rainFall", 120)}
      moonAzimuth={pn(props, "moonAzimuth", 20)} moonElevation={pn(props, "moonElevation", 24)} moonSize={pn(props, "moonSize", 26)} moonColor={p(props, "moonColor", "#bfd8ff")}
      lightMin={pn(props, "lightMin", 8)} lightMax={pn(props, "lightMax", 20)} flashColor={p(props, "flashColor", "#e8f0ff")} clouds={pn(props, "clouds", 0.5)}
      deepColor={p(props, "deepColor", "#04121f")} shallowColor={p(props, "shallowColor", "#0d3550")} fogColor={p(props, "fogColor", "#0a1622")} fogDensity={pn(props, "fogDensity", 0.0016)} exposure={pn(props, "exposure", 0.95)}
      accent={theme.primary} bg={theme.background} fg={theme.foreground}
    />
  ),
  emit: (props) => `<OceanNightHero eyebrow={${JSON.stringify(p(props, "eyebrow"))}} title={${JSON.stringify(p(props, "title"))}} subtitle={${JSON.stringify(p(props, "subtitle"))}} waveHeight={${pn(props, "waveHeight", 2.2)}} windSpeed={${pn(props, "windSpeed", 1)}} windDir={${pn(props, "windDir", 35)}} rainCount={${pn(props, "rainCount", 6000)}} rainFall={${pn(props, "rainFall", 120)}} moonAzimuth={${pn(props, "moonAzimuth", 20)}} moonElevation={${pn(props, "moonElevation", 24)}} moonSize={${pn(props, "moonSize", 26)}} moonColor={${JSON.stringify(p(props, "moonColor", "#bfd8ff"))}} lightMin={${pn(props, "lightMin", 8)}} lightMax={${pn(props, "lightMax", 20)}} flashColor={${JSON.stringify(p(props, "flashColor", "#e8f0ff"))}} clouds={${pn(props, "clouds", 0.5)}} deepColor={${JSON.stringify(p(props, "deepColor", "#04121f"))}} shallowColor={${JSON.stringify(p(props, "shallowColor", "#0d3550"))}} fogColor={${JSON.stringify(p(props, "fogColor", "#0a1622"))}} fogDensity={${pn(props, "fogDensity", 0.0016)}} exposure={${pn(props, "exposure", 0.95)}} accent="var(--primary)" bg="var(--bg)" fg="var(--fg)" />`,
};

const waterfallSplit: SectionDef = {
  type: "waterfall-split",
  name: "Waterfall Split — Flow",
  category: "Hero",
  subcategory: "Rain",
  blurb: "Flowing waterfall canvas on one side, editable copy on the other",
  defaults: {
    side: "right",
    eyebrow: "The descent",
    title: "The water gathers and falls.",
    subtitle: "Fed by the storm above, the current carves its way downward — patient, relentless, alive.",
    cta: "Follow the flow",
    stat: "1,200 L/min · fed by rainfall",
    waterColor: "#8ec5e8",
    speed: 1,
    density: 220,
  },
  fields: [
    f.select("side", "Waterfall side", ["right", "left"]),
    f.text("eyebrow", "Eyebrow"),
    f.area("title", "Title"),
    f.area("subtitle", "Subtitle"),
    f.text("cta", "CTA (blank to hide)"),
    f.text("stat", "Stat line (blank to hide)"),
    f.color("waterColor", "Water color", "Water"),
    f.range("speed", "Flow speed", 0.3, 3, 0.1, "Water"),
    f.range("density", "Water density", 60, 500, 20, "Water"),
  ],
  Preview: ({ props, theme }) => (
    <WaterfallSplit
      side={p(props, "side", "right") === "left" ? "left" : "right"}
      eyebrow={p(props, "eyebrow")} title={p(props, "title")} subtitle={p(props, "subtitle")} cta={p(props, "cta")} stat={p(props, "stat")}
      waterColor={p(props, "waterColor", "#8ec5e8")} speed={pn(props, "speed", 1)} density={pn(props, "density", 220)}
      accent={theme.primary} bg={theme.background} fg={theme.foreground}
    />
  ),
  emit: (props) => `<WaterfallSplit side={${JSON.stringify(p(props, "side", "right") === "left" ? "left" : "right")}} eyebrow={${JSON.stringify(p(props, "eyebrow"))}} title={${JSON.stringify(p(props, "title"))}} subtitle={${JSON.stringify(p(props, "subtitle"))}} cta={${JSON.stringify(p(props, "cta"))}} stat={${JSON.stringify(p(props, "stat"))}} waterColor={${JSON.stringify(p(props, "waterColor", "#8ec5e8"))}} speed={${pn(props, "speed", 1)}} density={${pn(props, "density", 220)}} accent="var(--primary)" bg="var(--bg)" fg="var(--fg)" />`,
};

const pondReflect: SectionDef = {
  type: "pond-reflect",
  name: "Pond Reflect — Lightning",
  category: "Hero",
  subcategory: "Rain",
  blurb: "Still pond that mirrors lightning strikes with rippling reflections",
  defaults: {
    eyebrow: "Stillness",
    title: "And the water rests.",
    subtitle: "A mirror of black glass lit by the moon, dimpled by rain, woken by the storm.",
    interval: 2,
    waterColor: "#050c14",
    flashColor: "#cfe0ff",
    drizzle: 40,
    rain: 160,
    waves: 0.6,
    clouds: 0.6,
    moon: true,
    moonSize: 90,
    moonX: 72,
    moonY: 30,
    moonColor: "#eef2ff",
  },
  fields: [
    f.text("eyebrow", "Eyebrow"),
    f.text("title", "Title"),
    f.area("subtitle", "Subtitle"),
    f.range("interval", "Lightning interval (s)", 0.5, 8, 0.5, "Storm"),
    f.color("flashColor", "Lightning color", "Storm"),
    f.color("waterColor", "Pond color", "Water"),
    f.range("rain", "Rain into pond", 0, 500, 20, "Water"),
    f.range("waves", "Water movement", 0, 2, 0.1, "Water"),
    f.range("drizzle", "Extra drizzle", 0, 200, 10, "Water"),
    f.range("clouds", "Storm clouds", 0, 1, 0.05, "Clouds"),
    f.bool("moon", "Show moon", "Moon"),
    f.range("moonSize", "Moon size", 20, 220, 5, "Moon"),
    f.range("moonX", "Moon X (%)", 0, 100, 1, "Moon"),
    f.range("moonY", "Moon Y (%)", 0, 100, 1, "Moon"),
    f.color("moonColor", "Moon color", "Moon"),
  ],
  Preview: ({ props, theme }) => (
    <PondReflect
      eyebrow={p(props, "eyebrow")} title={p(props, "title")} subtitle={p(props, "subtitle")}
      interval={pn(props, "interval", 2)} waterColor={p(props, "waterColor", "#0a1420")} flashColor={p(props, "flashColor", "#cfe0ff")} drizzle={pn(props, "drizzle", 40)}
      rain={pn(props, "rain", 140)} waves={pn(props, "waves", 0.6)} clouds={pn(props, "clouds", 0.6)}
      moon={props.moon !== false} moonSize={pn(props, "moonSize", 90)} moonX={pn(props, "moonX", 78)} moonY={pn(props, "moonY", 26)} moonColor={p(props, "moonColor", "#eef2ff")}
      accent={theme.primary} bg={theme.background} fg={theme.foreground}
    />
  ),
  emit: (props) => `<PondReflect eyebrow={${JSON.stringify(p(props, "eyebrow"))}} title={${JSON.stringify(p(props, "title"))}} subtitle={${JSON.stringify(p(props, "subtitle"))}} interval={${pn(props, "interval", 2)}} waterColor={${JSON.stringify(p(props, "waterColor", "#0a1420"))}} flashColor={${JSON.stringify(p(props, "flashColor", "#cfe0ff"))}} drizzle={${pn(props, "drizzle", 40)}} rain={${pn(props, "rain", 140)}} waves={${pn(props, "waves", 0.6)}} clouds={${pn(props, "clouds", 0.6)}} moon={${props.moon !== false}} moonSize={${pn(props, "moonSize", 90)}} moonX={${pn(props, "moonX", 78)}} moonY={${pn(props, "moonY", 26)}} moonColor={${JSON.stringify(p(props, "moonColor", "#eef2ff"))}} accent="var(--primary)" bg="var(--bg)" fg="var(--fg)" />`,
};

/* ============================================================================
 * PINEHAVEN — luxury eco-retreat family (cream, forest green, sage/olive).
 * ========================================================================== */
const PINE_ICONS = [
  '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6"/></svg>',
  '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 2v7c0 1.1.9 2 2 2h0a2 2 0 0 0 2-2V2"/><path d="M5 2v20"/><path d="M15 2v7l4-1V2"/><path d="M19 2v20"/></svg>',
  '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v18"/><path d="M12 12a5 5 0 0 1 5-5 5 5 0 0 1-5 5Z"/><path d="M12 12a5 5 0 0 0-5-5 5 5 0 0 0 5 5Z"/></svg>',
  '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>',
];
const PINE_SOCIAL = [
  '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/></svg>',
  '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22z"/></svg>',
  '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>',
  '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.6" y1="13.5" x2="15.4" y2="17.5"/><line x1="15.4" y1="6.5" x2="8.6" y2="10.5"/></svg>',
];
const parseCards = (raw: string) => list(raw).map((r) => { const [img, name, price, specs] = r.split("::"); return { img: (img || "").trim(), name: (name || "").trim(), price: (price || "").trim(), specs: (specs || "").trim() }; });

const pineHero: SectionDef = {
  type: "pine-hero",
  name: "Eco Retreat Hero — Video",
  category: "Hero",
  subcategory: "2D",
  blurb: "Masked forest video, floating blobs, serif lockup & trust badge",
  defaults: {
    eyebrow: "Pinehaven Eco Retreats",
    head1: "Escape.",
    head2: "Recharge.",
    head3: "Reconnect.",
    sub: "Hidden among ancient pines, our carbon-neutral cabins pair barefoot luxury with the quiet of the forest.",
    cta1: "Explore Retreats",
    cta2: "View Experiences",
    rating: "4.9",
    ratingText: "from 2,400+ guest reviews",
    video: "https://strvid.nyc3.cdn.digitaloceanspaces.com/motionsite/forest_hero_bg_video.mp4",
    sage: "#8B9B88",
    olive: "#7B8266",
  },
  fields: [
    f.text("eyebrow", "Eyebrow"),
    f.text("head1", "Headline word 1"),
    f.text("head2", "Headline word 2 (italic)"),
    f.text("head3", "Headline word 3"),
    f.area("sub", "Subheadline"),
    f.text("cta1", "Primary CTA"),
    f.text("cta2", "Secondary CTA"),
    f.text("rating", "Rating value"),
    f.text("ratingText", "Rating caption"),
    f.text("video", "Hero video URL"),
    f.color("sage", "Blob color 1", "Style"),
    f.color("olive", "Blob color 2", "Style"),
  ],
  Preview: ({ props, theme }) => (
    <PineHero eyebrow={p(props, "eyebrow")} head1={p(props, "head1")} head2={p(props, "head2")} head3={p(props, "head3")} sub={p(props, "sub")} cta1={p(props, "cta1")} cta2={p(props, "cta2")} rating={p(props, "rating")} ratingText={p(props, "ratingText")} video={p(props, "video")} accent={theme.primary} sage={p(props, "sage", "#8B9B88")} olive={p(props, "olive", "#7B8266")} bg={theme.background} fg={theme.foreground} muted={theme.muted} />
  ),
  emit: (props) => `<PineHero eyebrow={${JSON.stringify(p(props, "eyebrow"))}} head1={${JSON.stringify(p(props, "head1"))}} head2={${JSON.stringify(p(props, "head2"))}} head3={${JSON.stringify(p(props, "head3"))}} sub={${JSON.stringify(p(props, "sub"))}} cta1={${JSON.stringify(p(props, "cta1"))}} cta2={${JSON.stringify(p(props, "cta2"))}} rating={${JSON.stringify(p(props, "rating"))}} ratingText={${JSON.stringify(p(props, "ratingText"))}} video={${JSON.stringify(p(props, "video"))}} accent="var(--primary)" sage={${JSON.stringify(p(props, "sage", "#8B9B88"))}} olive={${JSON.stringify(p(props, "olive", "#7B8266"))}} bg="var(--bg)" fg="var(--fg)" muted="var(--muted)" />`,
};

const pineFeatures: SectionDef = {
  type: "pine-features",
  name: "Pine — Amenities Grid",
  category: "Features",
  blurb: "Circular soft-icon amenity cards (4 across)",
  defaults: {
    heading: "Everything you need to unwind",
    items: "Sustainable Design::Solar-powered cabins built from reclaimed local timber. | Farm to Table::Seasonal menus grown in our own permaculture gardens. | Forest Spa::Wood-fired saunas and cold plunges beneath the canopy. | Guided Nature Walks::Dawn treks with resident naturalists and foragers.",
  },
  fields: [
    f.text("heading", "Heading"),
    f.list("items", "Amenities", [{ key: "title", label: "Title" }, { key: "desc", label: "Description", multiline: true }]),
  ],
  Preview: ({ props, theme }) => {
    const items = list(p(props, "items")).map((r) => r.split("::"));
    return (
      <section className="w-full px-6 py-24" style={{ background: theme.background, color: theme.foreground }}>
        <div className="mx-auto max-w-7xl">
          <h2 className="mb-14 max-w-xl" style={{ fontFamily: SERIF, fontSize: "clamp(28px,4vw,44px)", lineHeight: 1.1 }}>{p(props, "heading")}</h2>
          <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
            {items.map((it, i) => (
              <div key={i}>
                <div className="mb-5 grid h-14 w-14 place-items-center rounded-full" style={{ background: mix(theme.primary, 12), color: theme.primary }} dangerouslySetInnerHTML={{ __html: PINE_ICONS[i % PINE_ICONS.length] }} />
                <h3 className="text-lg font-medium">{(it[0] || "").trim()}</h3>
                <p className="mt-2 text-sm leading-relaxed" style={{ color: theme.muted }}>{(it[1] || "").trim()}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  },
  emit: (props) => {
    const items = list(p(props, "items")).map((r) => r.split("::"));
    return `<section className="w-full px-6 py-24" style={{ background: "var(--bg)", color: "var(--fg)" }}>
      <div className="mx-auto max-w-7xl">
        <h2 className="mb-14 max-w-xl" style={{ fontFamily: "${SERIF}", fontSize: "clamp(28px,4vw,44px)", lineHeight: 1.1 }}>${t(p(props, "heading"))}</h2>
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          ${items.map((it, i) => `<div>
            <div className="mb-5 grid h-14 w-14 place-items-center rounded-full" style={{ background: "color-mix(in srgb, var(--primary) 12%, transparent)", color: "var(--primary)" }} dangerouslySetInnerHTML={{ __html: ${JSON.stringify(PINE_ICONS[i % PINE_ICONS.length])} }} />
            <h3 className="text-lg font-medium">${t((it[0] || "").trim())}</h3>
            <p className="mt-2 text-sm leading-relaxed ${MUTED}">${t((it[1] || "").trim())}</p>
          </div>`).join("")}
        </div>
      </div>
    </section>`;
  },
};

const pineCards: SectionDef = {
  type: "pine-cards",
  name: "Pine — Retreat Cards",
  category: "Gallery",
  blurb: "Accommodation cards with image zoom, price & specs",
  defaults: {
    eyebrow: "Our cabins",
    heading: "Choose your hideaway",
    cards: "https://res.cloudinary.com/dprydfxok/image/upload/q_auto/f_auto/v1781620858/forest_cabin_wugege.jpg::Forest Cabin::$350::2 Beds · 1 Bath | https://res.cloudinary.com/dprydfxok/image/upload/q_auto/f_auto/v1781620858/lakeside_lodge_qr6syd.jpg::Lakeside Lodge::$520::3 Beds · 2 Baths | https://res.cloudinary.com/dprydfxok/image/upload/q_auto/f_auto/v1781620859/treehouse_o2o1nk.jpg::Treehouse::$650::1 Bed · 1 Bath",
  },
  fields: [
    f.text("eyebrow", "Eyebrow"),
    f.text("heading", "Heading"),
    f.list("cards", "Cabins", [{ key: "img", label: "Image URL" }, { key: "name", label: "Name" }, { key: "price", label: "Price" }, { key: "specs", label: "Specs" }]),
  ],
  Preview: ({ props, theme }) => {
    const cards = parseCards(p(props, "cards"));
    return (
      <section className="w-full px-6 py-24" style={{ background: theme.background, color: theme.foreground }}>
        <div className="mx-auto max-w-7xl">
          <div className="mb-12">
            <div className="mb-3 text-[11px] font-medium uppercase" style={{ letterSpacing: "0.22em", color: mix(theme.primary, 80) }}>{p(props, "eyebrow")}</div>
            <h2 style={{ fontFamily: SERIF, fontSize: "clamp(28px,4vw,48px)", lineHeight: 1.1 }}>{p(props, "heading")}</h2>
          </div>
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
            {cards.map((c, i) => (
              <div key={i} className={`group ${i % 2 === 1 ? "lg:mt-10" : ""}`}>
                <div className="overflow-hidden rounded-[2rem]" style={{ aspectRatio: "4 / 5" }}>
                  <img src={c.img} alt={c.name} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                </div>
                <div className="mt-5 flex items-start justify-between">
                  <div>
                    <h3 style={{ fontFamily: SERIF, fontSize: 24 }}>{c.name}</h3>
                    <div className="mt-1 text-sm" style={{ color: theme.muted }}>{c.specs}</div>
                  </div>
                  <div className="text-right"><span className="text-lg font-semibold">{c.price}</span><span className="text-sm" style={{ color: theme.muted }}>/night</span></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  },
  emit: (props) => {
    const cards = parseCards(p(props, "cards"));
    return `<section className="w-full px-6 py-24" style={{ background: "var(--bg)", color: "var(--fg)" }}>
      <div className="mx-auto max-w-7xl">
        <div className="mb-12">
          <div className="mb-3 text-[11px] font-medium uppercase" style={{ letterSpacing: "0.22em", color: "color-mix(in srgb, var(--primary) 80%, transparent)" }}>${t(p(props, "eyebrow"))}</div>
          <h2 style={{ fontFamily: "${SERIF}", fontSize: "clamp(28px,4vw,48px)", lineHeight: 1.1 }}>${t(p(props, "heading"))}</h2>
        </div>
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
          ${cards.map((c, i) => `<div className="group ${i % 2 === 1 ? "lg:mt-10" : ""}">
            <div className="overflow-hidden rounded-[2rem]" style={{ aspectRatio: "4 / 5" }}>
              <img src=${JSON.stringify(c.img)} alt=${JSON.stringify(c.name)} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
            </div>
            <div className="mt-5 flex items-start justify-between">
              <div>
                <h3 style={{ fontFamily: "${SERIF}", fontSize: 24 }}>${t(c.name)}</h3>
                <div className="mt-1 text-sm ${MUTED}">${t(c.specs)}</div>
              </div>
              <div className="text-right"><span className="text-lg font-semibold">${t(c.price)}</span><span className="text-sm ${MUTED}">/night</span></div>
            </div>
          </div>`).join("")}
        </div>
      </div>
    </section>`;
  },
};

const pineExperiences: SectionDef = {
  type: "pine-experiences",
  name: "Pine — Experiences",
  category: "Features",
  blurb: "Tall image left, staggered experience list right",
  defaults: {
    image: "https://res.cloudinary.com/dprydfxok/image/upload/q_auto/f_auto/v1781620859/story_interior_xccfu0.jpg",
    eyebrow: "Curated experiences",
    heading: "Days shaped by the forest",
    items: "Sunrise Forest Bathing::A slow, guided immersion through the mist. | Wild Foraging Table::Gather and cook a feast with our chefs. | Canoe the Still Lake::Glide past herons at golden hour. | Stargazing Deck::Zero light pollution, endless sky.",
  },
  fields: [
    f.img("image", "Image"),
    f.text("eyebrow", "Eyebrow"),
    f.text("heading", "Heading"),
    f.list("items", "Experiences", [{ key: "title", label: "Title" }, { key: "desc", label: "Description", multiline: true }]),
  ],
  Preview: ({ props, theme }) => {
    const items = list(p(props, "items")).map((r) => r.split("::"));
    return (
      <section className="w-full px-6 py-24" style={{ background: theme.background, color: theme.foreground }}>
        <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-2">
          <div className="overflow-hidden rounded-[2rem]" style={{ aspectRatio: "3 / 4" }}>
            <img src={p(props, "image")} alt="" className="h-full w-full object-cover" />
          </div>
          <div>
            <div className="mb-3 text-[11px] font-medium uppercase" style={{ letterSpacing: "0.22em", color: mix(theme.primary, 80) }}>{p(props, "eyebrow")}</div>
            <h2 className="mb-8" style={{ fontFamily: SERIF, fontSize: "clamp(28px,4vw,48px)", lineHeight: 1.1 }}>{p(props, "heading")}</h2>
            <div>
              {items.map((it, i) => (
                <div key={i} className="grid grid-cols-[auto_1fr] gap-5 border-t py-5" style={{ borderColor: mix(theme.foreground, 12) }}>
                  <span className="text-sm" style={{ color: mix(theme.primary, 80) }}>{String(i + 1).padStart(2, "0")}</span>
                  <div>
                    <h3 className="text-lg font-medium">{(it[0] || "").trim()}</h3>
                    <p className="mt-1 text-sm leading-relaxed" style={{ color: theme.muted }}>{(it[1] || "").trim()}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    );
  },
  emit: (props) => {
    const items = list(p(props, "items")).map((r) => r.split("::"));
    return `<section className="w-full px-6 py-24" style={{ background: "var(--bg)", color: "var(--fg)" }}>
      <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-2">
        <div className="overflow-hidden rounded-[2rem]" style={{ aspectRatio: "3 / 4" }}>
          <img src=${JSON.stringify(p(props, "image"))} alt="" className="h-full w-full object-cover" />
        </div>
        <div>
          <div className="mb-3 text-[11px] font-medium uppercase" style={{ letterSpacing: "0.22em", color: "color-mix(in srgb, var(--primary) 80%, transparent)" }}>${t(p(props, "eyebrow"))}</div>
          <h2 className="mb-8" style={{ fontFamily: "${SERIF}", fontSize: "clamp(28px,4vw,48px)", lineHeight: 1.1 }}>${t(p(props, "heading"))}</h2>
          <div>
            ${items.map((it, i) => `<div className="grid grid-cols-[auto_1fr] gap-5 border-t py-5" style={{ borderColor: "color-mix(in srgb, var(--fg) 12%, transparent)" }}>
              <span className="text-sm" style={{ color: "color-mix(in srgb, var(--primary) 80%, transparent)" }}>${t(String(i + 1).padStart(2, "0"))}</span>
              <div>
                <h3 className="text-lg font-medium">${t((it[0] || "").trim())}</h3>
                <p className="mt-1 text-sm leading-relaxed ${MUTED}">${t((it[1] || "").trim())}</p>
              </div>
            </div>`).join("")}
          </div>
        </div>
      </div>
    </section>`;
  },
};

const pineStory: SectionDef = {
  type: "pine-story",
  name: "Pine — Story (Dark)",
  category: "About",
  blurb: "Deep-forest section with overlapping image and cream text",
  defaults: {
    eyebrow: "Our story",
    heading: "Luxury that leaves no trace.",
    body: "Pinehaven began as a single reclaimed cabin and a promise: to prove that indulgence and stewardship belong together. A decade on, we run entirely on renewables, rewild more land than we build on, and share every lesson openly.",
    image: "https://res.cloudinary.com/dprydfxok/image/upload/q_auto/f_auto/v1781620859/story_interior_xccfu0.jpg",
    cta: "Read our pledge",
  },
  fields: [f.text("eyebrow", "Eyebrow"), f.area("heading", "Heading"), f.area("body", "Body"), f.img("image", "Image"), f.text("cta", "CTA")],
  Preview: ({ props, theme }) => (
    <section className="w-full px-6 py-28" style={{ background: theme.foreground, color: theme.background }}>
      <div className="mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-2">
        <div>
          <div className="mb-4 text-[11px] font-medium uppercase" style={{ letterSpacing: "0.24em", color: mix(theme.background, 60) }}>{p(props, "eyebrow")}</div>
          <h2 style={{ fontFamily: SERIF, fontSize: "clamp(30px,4.5vw,56px)", lineHeight: 1.08 }}>{p(props, "heading")}</h2>
          <p className="mt-7 max-w-md leading-relaxed" style={{ color: mix(theme.background, 70) }}>{p(props, "body")}</p>
          <button className="mt-9 rounded-full px-8 py-4 text-sm font-medium transition-transform hover:scale-[1.02]" style={{ background: theme.background, color: theme.foreground }}>{p(props, "cta")}</button>
        </div>
        <div className="overflow-hidden rounded-[2rem]" style={{ aspectRatio: "4 / 3" }}>
          <img src={p(props, "image")} alt="" className="h-full w-full object-cover" />
        </div>
      </div>
    </section>
  ),
  emit: (props) => `<section className="w-full px-6 py-28" style={{ background: "var(--fg)", color: "var(--bg)" }}>
      <div className="mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-2">
        <div>
          <div className="mb-4 text-[11px] font-medium uppercase" style={{ letterSpacing: "0.24em", color: "color-mix(in srgb, var(--bg) 60%, transparent)" }}>${t(p(props, "eyebrow"))}</div>
          <h2 style={{ fontFamily: "${SERIF}", fontSize: "clamp(30px,4.5vw,56px)", lineHeight: 1.08 }}>${t(p(props, "heading"))}</h2>
          <p className="mt-7 max-w-md leading-relaxed" style={{ color: "color-mix(in srgb, var(--bg) 70%, transparent)" }}>${t(p(props, "body"))}</p>
          <button onClick={() => console.log("Button Clicked")} className="mt-9 rounded-full px-8 py-4 text-sm font-medium transition-transform hover:scale-[1.02]" style={{ background: "var(--bg)", color: "var(--fg)" }}>${t(p(props, "cta"))}</button>
        </div>
        <div className="overflow-hidden rounded-[2rem]" style={{ aspectRatio: "4 / 3" }}>
          <img src=${JSON.stringify(p(props, "image"))} alt="" className="h-full w-full object-cover" />
        </div>
      </div>
    </section>`,
};

const pineNewsletter: SectionDef = {
  type: "pine-newsletter",
  name: "Pine — Newsletter",
  category: "Call To Action",
  blurb: "Wide rounded forest card with email capture",
  defaults: {
    heading: "Get travel inspiration & exclusive offers.",
    sub: "Join 20,000 slow travellers. One thoughtful email a month, never spam.",
    placeholder: "you@email.com",
    cta: "Subscribe",
    image: "https://res.cloudinary.com/dprydfxok/image/upload/q_auto/f_auto/v1781620858/forest_cabin_wugege.jpg",
  },
  fields: [f.area("heading", "Heading"), f.area("sub", "Subheading"), f.text("placeholder", "Input placeholder"), f.text("cta", "Submit button"), f.img("image", "Background image")],
  Preview: ({ props, theme }) => (
    <section className="w-full px-6 py-24" style={{ background: theme.background }}>
      <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[3rem] px-8 py-20 text-center md:px-16" style={{ background: theme.foreground, color: theme.background }}>
        <img src={p(props, "image")} alt="" className="pointer-events-none absolute inset-0 h-full w-full object-cover" style={{ opacity: 0.18 }} />
        <div className="relative mx-auto max-w-2xl">
          <h2 style={{ fontFamily: SERIF, fontSize: "clamp(28px,4vw,48px)", lineHeight: 1.1 }}>{p(props, "heading")}</h2>
          <p className="mx-auto mt-4 max-w-md text-sm" style={{ color: mix(theme.background, 70) }}>{p(props, "sub")}</p>
          <form className="mx-auto mt-8 flex max-w-md flex-col gap-3 sm:flex-row" onSubmit={(e) => e.preventDefault()}>
            <input placeholder={p(props, "placeholder")} className="flex-1 rounded-full border bg-transparent px-5 py-3.5 text-sm outline-none" style={{ borderColor: mix(theme.background, 30), color: theme.background }} />
            <button type="submit" className="rounded-full px-7 py-3.5 text-sm font-medium transition-transform hover:scale-[1.02]" style={{ background: theme.background, color: theme.foreground }}>{p(props, "cta")}</button>
          </form>
        </div>
      </div>
    </section>
  ),
  emit: (props) => `<section className="w-full px-6 py-24" style={{ background: "var(--bg)" }}>
      <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[3rem] px-8 py-20 text-center md:px-16" style={{ background: "var(--fg)", color: "var(--bg)" }}>
        <img src=${JSON.stringify(p(props, "image"))} alt="" className="pointer-events-none absolute inset-0 h-full w-full object-cover" style={{ opacity: 0.18 }} />
        <div className="relative mx-auto max-w-2xl">
          <h2 style={{ fontFamily: "${SERIF}", fontSize: "clamp(28px,4vw,48px)", lineHeight: 1.1 }}>${t(p(props, "heading"))}</h2>
          <p className="mx-auto mt-4 max-w-md text-sm" style={{ color: "color-mix(in srgb, var(--bg) 70%, transparent)" }}>${t(p(props, "sub"))}</p>
          <form className="mx-auto mt-8 flex max-w-md flex-col gap-3 sm:flex-row">
            <input placeholder=${JSON.stringify(p(props, "placeholder"))} className="flex-1 rounded-full border bg-transparent px-5 py-3.5 text-sm outline-none" style={{ borderColor: "color-mix(in srgb, var(--bg) 30%, transparent)", color: "var(--bg)" }} />
            <button type="submit" className="rounded-full px-7 py-3.5 text-sm font-medium transition-transform hover:scale-[1.02]" style={{ background: "var(--bg)", color: "var(--fg)" }}>${t(p(props, "cta"))}</button>
          </form>
        </div>
      </div>
    </section>`,
};

const pineFooter: SectionDef = {
  type: "pine-footer",
  name: "Pine — Footer",
  category: "Call To Action",
  blurb: "Five-column eco footer with circular social icons",
  defaults: {
    brand: "Pinehaven",
    tagline: "Carbon-neutral eco retreats hidden in the ancient pines.",
    col1title: "Stays",
    col1: "Forest Cabins | Lakeside Lodges | Treehouses | Group Retreats",
    col2title: "Company",
    col2: "About Us | Sustainability | Journal | Careers",
    col3title: "Support",
    col3: "Contact | FAQ | Booking Terms | Gift Cards",
    copyright: "© 2026 Pinehaven Eco Retreats.",
  },
  fields: [
    f.text("brand", "Brand"),
    f.area("tagline", "Tagline"),
    f.text("col1title", "Column 1 title"),
    f.list("col1", "Column 1 links", [{ key: "l", label: "Link" }]),
    f.text("col2title", "Column 2 title"),
    f.list("col2", "Column 2 links", [{ key: "l", label: "Link" }]),
    f.text("col3title", "Column 3 title"),
    f.list("col3", "Column 3 links", [{ key: "l", label: "Link" }]),
    f.text("copyright", "Copyright"),
  ],
  Preview: ({ props, theme }) => {
    const cols: [string, string][] = [[p(props, "col1title"), p(props, "col1")], [p(props, "col2title"), p(props, "col2")], [p(props, "col3title"), p(props, "col3")]];
    return (
      <footer className="w-full px-6 py-20" style={{ background: theme.background, color: theme.foreground }}>
        <div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <div className="flex items-center gap-2" style={{ fontFamily: SERIF, fontSize: 24 }}>
              <span className="grid h-8 w-8 place-items-center rounded-full" style={{ background: mix(theme.primary, 14), color: theme.primary }} dangerouslySetInnerHTML={{ __html: PINE_ICONS[0] }} />{p(props, "brand")}
            </div>
            <p className="mt-4 max-w-xs text-sm leading-relaxed" style={{ color: theme.muted }}>{p(props, "tagline")}</p>
            <div className="mt-6 flex gap-3">
              {PINE_SOCIAL.map((s, i) => <a key={i} href="#" className="grid h-9 w-9 place-items-center rounded-full border transition-colors hover:bg-black/5" style={{ borderColor: mix(theme.foreground, 18), color: theme.foreground }} dangerouslySetInnerHTML={{ __html: s }} />)}
            </div>
          </div>
          {cols.map(([title, links], i) => (
            <div key={i}>
              <div className="mb-4 text-[11px] font-medium uppercase" style={{ letterSpacing: "0.18em", color: mix(theme.primary, 80) }}>{title}</div>
              <div className="flex flex-col gap-2.5 text-sm">{list(links).map((l, j) => <a key={j} href="#" className="hover:opacity-70" style={{ color: theme.muted }}>{l}</a>)}</div>
            </div>
          ))}
        </div>
        <div className="mx-auto mt-14 max-w-7xl border-t pt-6 text-xs" style={{ borderColor: mix(theme.foreground, 12), color: theme.muted }}>{p(props, "copyright")}</div>
      </footer>
    );
  },
  emit: (props) => {
    const cols: [string, string][] = [[p(props, "col1title"), p(props, "col1")], [p(props, "col2title"), p(props, "col2")], [p(props, "col3title"), p(props, "col3")]];
    return `<footer className="w-full px-6 py-20" style={{ background: "var(--bg)", color: "var(--fg)" }}>
      <div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-2 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <div className="flex items-center gap-2" style={{ fontFamily: "${SERIF}", fontSize: 24 }}>
            <span className="grid h-8 w-8 place-items-center rounded-full" style={{ background: "color-mix(in srgb, var(--primary) 14%, transparent)", color: "var(--primary)" }} dangerouslySetInnerHTML={{ __html: ${JSON.stringify(PINE_ICONS[0])} }} />${t(p(props, "brand"))}
          </div>
          <p className="mt-4 max-w-xs text-sm leading-relaxed ${MUTED}">${t(p(props, "tagline"))}</p>
          <div className="mt-6 flex gap-3">
            ${PINE_SOCIAL.map((s) => `<a href="#" className="grid h-9 w-9 place-items-center rounded-full border transition-colors hover:bg-black/5 ${FG}" style={{ borderColor: "color-mix(in srgb, var(--fg) 18%, transparent)" }} dangerouslySetInnerHTML={{ __html: ${JSON.stringify(s)} }} />`).join("")}
          </div>
        </div>
        ${cols.map(([title, links]) => `<div>
          <div className="mb-4 text-[11px] font-medium uppercase" style={{ letterSpacing: "0.18em", color: "color-mix(in srgb, var(--primary) 80%, transparent)" }}>${t(title)}</div>
          <div className="flex flex-col gap-2.5 text-sm">${list(links).map((l) => `<a href="#" className="hover:opacity-70 ${MUTED}">${t(l)}</a>`).join("")}</div>
        </div>`).join("")}
      </div>
      <div className="mx-auto mt-14 max-w-7xl border-t pt-6 text-xs ${MUTED}" style={{ borderColor: "color-mix(in srgb, var(--fg) 12%, transparent)" }}>${t(p(props, "copyright"))}</div>
    </footer>`;
  },
};

/* ============================================================================
 * ALTO STUDIO — luxury interior-design family (serif, cream, gold accents).
 * ========================================================================== */
const SERIF = "'Playfair Display', Georgia, serif";
const altoHero: SectionDef = {
  type: "alto-hero",
  name: "Alto Hero — Luxury Interior",
  category: "Hero",
  subcategory: "2D",
  blurb: "Layered video→outline reveal, glass project card, serif headline & stats",
  defaults: {
    eyebrow: "Alto Studio — Interior Architecture",
    head1: "Spaces that hold",
    headItalic: "light, warmth",
    head3: "and a quiet sense of luxury.",
    primaryCta: "Explore Projects",
    secondaryCta: "Book Consultation",
    stats: "12::Years | 240::Projects | 18::Awards",
    baseImg: "https://res.cloudinary.com/dprydfxok/image/upload/v1782973434/interior-desing-hero_pahfv0.png",
    outlineImg: "https://res.cloudinary.com/dprydfxok/image/upload/v1782973999/interior-desing-hero-outline_bahcaa.png",
    video: "https://res.cloudinary.com/dprydfxok/video/upload/v1782477674/hero-interior-design-video_uumnpx.webm",
    cardTag: "Featured",
    cardTitle: "Luxury Penthouse",
    cardLocation: "Dubai Marina",
    cardMeta: "Area::640 m² | Scope::Full Interior | Year::2026",
    vertical: "Curated Spaces — 2026",
  },
  fields: [
    f.text("eyebrow", "Eyebrow"),
    f.text("head1", "Headline line 1"),
    f.text("headItalic", "Headline line 2 (italic accent)"),
    f.text("head3", "Headline line 3"),
    f.text("primaryCta", "Primary CTA"),
    f.text("secondaryCta", "Secondary CTA"),
    f.list("stats", "Stats", [{ key: "value", label: "Value" }, { key: "label", label: "Label" }]),
    f.img("baseImg", "Base image"),
    f.img("outlineImg", "Outline image"),
    f.text("video", "Hero video URL"),
    f.text("cardTag", "Card tag"),
    f.text("cardTitle", "Card title"),
    f.text("cardLocation", "Card location"),
    f.list("cardMeta", "Card meta", [{ key: "k", label: "Label" }, { key: "v", label: "Value" }]),
    f.text("vertical", "Vertical right text"),
  ],
  Preview: ({ props, theme }) => (
    <AltoHero
      eyebrow={p(props, "eyebrow")} head1={p(props, "head1")} headItalic={p(props, "headItalic")} head3={p(props, "head3")}
      primaryCta={p(props, "primaryCta")} secondaryCta={p(props, "secondaryCta")} stats={p(props, "stats")}
      baseImg={p(props, "baseImg")} outlineImg={p(props, "outlineImg")} video={p(props, "video")}
      cardTag={p(props, "cardTag")} cardTitle={p(props, "cardTitle")} cardLocation={p(props, "cardLocation")} cardMeta={p(props, "cardMeta")}
      vertical={p(props, "vertical")} accent={theme.primary} bg={theme.background} fg={theme.foreground}
    />
  ),
  emit: (props) => `<AltoHero eyebrow={${JSON.stringify(p(props, "eyebrow"))}} head1={${JSON.stringify(p(props, "head1"))}} headItalic={${JSON.stringify(p(props, "headItalic"))}} head3={${JSON.stringify(p(props, "head3"))}} primaryCta={${JSON.stringify(p(props, "primaryCta"))}} secondaryCta={${JSON.stringify(p(props, "secondaryCta"))}} stats={${JSON.stringify(p(props, "stats"))}} baseImg={${JSON.stringify(p(props, "baseImg"))}} outlineImg={${JSON.stringify(p(props, "outlineImg"))}} video={${JSON.stringify(p(props, "video"))}} cardTag={${JSON.stringify(p(props, "cardTag"))}} cardTitle={${JSON.stringify(p(props, "cardTitle"))}} cardLocation={${JSON.stringify(p(props, "cardLocation"))}} cardMeta={${JSON.stringify(p(props, "cardMeta"))}} vertical={${JSON.stringify(p(props, "vertical"))}} accent="var(--primary)" bg="var(--bg)" fg="var(--fg)" />`,
};

const altoServices: SectionDef = {
  type: "alto-services",
  name: "Alto — Services List",
  category: "Features",
  blurb: "Numbered serif service rows with hairline dividers",
  defaults: {
    eyebrow: "What we do",
    heading: "A full-service studio for considered interiors.",
    items: "01::Interior Architecture::Spatial planning, joinery and material palettes drawn to the millimetre. | 02::Turnkey Delivery::From concept to handover, managed end-to-end with trusted makers. | 03::Furniture & Styling::Bespoke pieces and curated collections that finish a room. | 04::Art & Advisory::Sourcing and placement that gives every space a point of view.",
  },
  fields: [
    f.text("eyebrow", "Eyebrow"),
    f.area("heading", "Heading"),
    f.list("items", "Services", [{ key: "no", label: "Number" }, { key: "title", label: "Title" }, { key: "desc", label: "Description", multiline: true }]),
  ],
  Preview: ({ props, theme }) => {
    const items = list(p(props, "items")).map((r) => r.split("::"));
    return (
      <section className="w-full px-6 py-28 md:px-16" style={{ background: theme.background, color: theme.foreground }}>
        <div className="mx-auto max-w-[1440px]">
          <div className="mb-16 max-w-2xl">
            <div className="mb-4 text-[11px] font-medium uppercase" style={{ letterSpacing: "0.26em", color: theme.primary }}>{p(props, "eyebrow")}</div>
            <h2 style={{ fontFamily: SERIF, fontSize: "clamp(28px,4vw,52px)", lineHeight: 1.1, letterSpacing: "-0.02em" }}>{p(props, "heading")}</h2>
          </div>
          <div>
            {items.map((it, i) => (
              <div key={i} className="group grid grid-cols-1 gap-4 border-t py-8 transition-colors md:grid-cols-[80px_1fr_1.2fr]" style={{ borderColor: mix(theme.foreground, 12) }}>
                <div className="text-sm" style={{ color: theme.primary }}>{(it[0] || "").trim()}</div>
                <h3 style={{ fontFamily: SERIF, fontSize: 26, letterSpacing: "-0.01em" }}>{(it[1] || "").trim()}</h3>
                <p className="text-sm leading-relaxed" style={{ color: theme.muted }}>{(it[2] || "").trim()}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  },
  emit: (props) => {
    const items = list(p(props, "items")).map((r) => r.split("::"));
    return `<section className="w-full px-6 py-28 md:px-16" style={{ background: "var(--bg)", color: "var(--fg)" }}>
      <div className="mx-auto max-w-[1440px]">
        <div className="mb-16 max-w-2xl">
          <div className="mb-4 text-[11px] font-medium uppercase" style={{ letterSpacing: "0.26em", color: "var(--primary)" }}>${t(p(props, "eyebrow"))}</div>
          <h2 style={{ fontFamily: "${SERIF}", fontSize: "clamp(28px,4vw,52px)", lineHeight: 1.1, letterSpacing: "-0.02em" }}>${t(p(props, "heading"))}</h2>
        </div>
        <div>
          ${items.map((it) => `<div className="group grid grid-cols-1 gap-4 border-t py-8 transition-colors md:grid-cols-[80px_1fr_1.2fr]" style={{ borderColor: "color-mix(in srgb, var(--fg) 12%, transparent)" }}>
            <div className="text-sm" style={{ color: "var(--primary)" }}>${t((it[0] || "").trim())}</div>
            <h3 style={{ fontFamily: "${SERIF}", fontSize: 26, letterSpacing: "-0.01em" }}>${t((it[1] || "").trim())}</h3>
            <p className="text-sm leading-relaxed ${MUTED}">${t((it[2] || "").trim())}</p>
          </div>`).join("")}
        </div>
      </div>
    </section>`;
  },
};

const altoProjects: SectionDef = {
  type: "alto-projects",
  name: "Alto — Featured Projects",
  category: "Gallery",
  blurb: "Serif-titled project cards with slow hover zoom",
  defaults: {
    eyebrow: "Selected work",
    heading: "Recent projects",
    link: "View all",
    projects: "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?q=80&w=800&auto=format&fit=crop::Residential::Penthouse Marina | https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?q=80&w=800&auto=format&fit=crop::Hospitality::The Cedar Hotel | https://images.unsplash.com/photo-1615529182904-14819c35db37?q=80&w=800&auto=format&fit=crop::Residential::Villa Amara",
  },
  fields: [
    f.text("eyebrow", "Eyebrow"),
    f.text("heading", "Heading"),
    f.text("link", "Link label"),
    f.list("projects", "Projects", [{ key: "img", label: "Image URL" }, { key: "category", label: "Category" }, { key: "title", label: "Title" }]),
  ],
  Preview: ({ props, theme }) => {
    const projects = parseWork(p(props, "projects"));
    return (
      <section className="w-full px-6 py-28 md:px-16" style={{ background: theme.background, color: theme.foreground }}>
        <div className="mx-auto max-w-[1440px]">
          <div className="mb-14 flex items-end justify-between">
            <div>
              <div className="mb-4 text-[11px] font-medium uppercase" style={{ letterSpacing: "0.26em", color: theme.primary }}>{p(props, "eyebrow")}</div>
              <h2 style={{ fontFamily: SERIF, fontSize: "clamp(28px,4vw,52px)", letterSpacing: "-0.02em" }}>{p(props, "heading")}</h2>
            </div>
            <a href="#" className="border-b pb-0.5 text-sm" style={{ borderColor: mix(theme.foreground, 25), color: theme.foreground }}>{p(props, "link")}</a>
          </div>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {projects.map((pr, i) => (
              <a key={i} href="#" className="group block">
                <div className="overflow-hidden rounded-lg" style={{ aspectRatio: "4 / 5" }}>
                  <img src={pr.img} alt={pr.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                </div>
                <div className="mt-4 text-[11px] uppercase" style={{ letterSpacing: "0.18em", color: theme.primary }}>{pr.category}</div>
                <div className="mt-1" style={{ fontFamily: SERIF, fontSize: 22 }}>{pr.title}</div>
              </a>
            ))}
          </div>
        </div>
      </section>
    );
  },
  emit: (props) => {
    const projects = parseWork(p(props, "projects"));
    return `<section className="w-full px-6 py-28 md:px-16" style={{ background: "var(--bg)", color: "var(--fg)" }}>
      <div className="mx-auto max-w-[1440px]">
        <div className="mb-14 flex items-end justify-between">
          <div>
            <div className="mb-4 text-[11px] font-medium uppercase" style={{ letterSpacing: "0.26em", color: "var(--primary)" }}>${t(p(props, "eyebrow"))}</div>
            <h2 style={{ fontFamily: "${SERIF}", fontSize: "clamp(28px,4vw,52px)", letterSpacing: "-0.02em" }}>${t(p(props, "heading"))}</h2>
          </div>
          <a href="#" className="border-b pb-0.5 text-sm ${FG}" style={{ borderColor: "color-mix(in srgb, var(--fg) 25%, transparent)" }}>${t(p(props, "link"))}</a>
        </div>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          ${projects.map((pr) => `<a href="#" className="group block">
            <div className="overflow-hidden rounded-lg" style={{ aspectRatio: "4 / 5" }}>
              <img src=${JSON.stringify(pr.img)} alt=${JSON.stringify(pr.title)} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
            </div>
            <div className="mt-4 text-[11px] uppercase" style={{ letterSpacing: "0.18em", color: "var(--primary)" }}>${t(pr.category)}</div>
            <div className="mt-1" style={{ fontFamily: "${SERIF}", fontSize: 22 }}>${t(pr.title)}</div>
          </a>`).join("")}
        </div>
      </div>
    </section>`;
  },
};

const altoAbout: SectionDef = {
  type: "alto-about",
  name: "Alto — Philosophy",
  category: "About",
  blurb: "Serif split statement with an image and signature",
  defaults: {
    eyebrow: "Our philosophy",
    head1: "We design for how a room",
    headItalic: "should feel",
    head3: "long before how it looks.",
    body: "Every project begins with light, proportion and the way people move. We compose materials that age beautifully and details that reward a second glance — restraint over noise, always.",
    signature: "Alto Studio — Est. 2014",
    image: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?q=80&w=900&auto=format&fit=crop",
  },
  fields: [
    f.text("eyebrow", "Eyebrow"),
    f.text("head1", "Headline line 1"),
    f.text("headItalic", "Headline line 2 (italic accent)"),
    f.text("head3", "Headline line 3"),
    f.area("body", "Body"),
    f.text("signature", "Signature"),
    f.img("image", "Image"),
  ],
  Preview: ({ props, theme }) => (
    <section className="w-full px-6 py-28 md:px-16" style={{ background: theme.background, color: theme.foreground }}>
      <div className="mx-auto grid max-w-[1440px] items-center gap-14 md:grid-cols-2">
        <div>
          <div className="mb-5 text-[11px] font-medium uppercase" style={{ letterSpacing: "0.26em", color: theme.primary }}>{p(props, "eyebrow")}</div>
          <h2 style={{ fontFamily: SERIF, fontSize: "clamp(28px,3.4vw,46px)", lineHeight: 1.12, letterSpacing: "-0.02em" }}>
            <span className="block">{p(props, "head1")}</span>
            <span className="block italic" style={{ color: theme.primary }}>{p(props, "headItalic")}</span>
            <span className="block">{p(props, "head3")}</span>
          </h2>
          <p className="mt-8 max-w-md text-sm leading-relaxed" style={{ color: theme.muted }}>{p(props, "body")}</p>
          <div className="mt-8 text-[11px] uppercase" style={{ letterSpacing: "0.2em", color: theme.muted }}>{p(props, "signature")}</div>
        </div>
        <div className="overflow-hidden rounded-lg" style={{ aspectRatio: "4 / 3" }}>
          <img src={p(props, "image")} alt="" className="h-full w-full object-cover" />
        </div>
      </div>
    </section>
  ),
  emit: (props) => `<section className="w-full px-6 py-28 md:px-16" style={{ background: "var(--bg)", color: "var(--fg)" }}>
      <div className="mx-auto grid max-w-[1440px] items-center gap-14 md:grid-cols-2">
        <div>
          <div className="mb-5 text-[11px] font-medium uppercase" style={{ letterSpacing: "0.26em", color: "var(--primary)" }}>${t(p(props, "eyebrow"))}</div>
          <h2 style={{ fontFamily: "${SERIF}", fontSize: "clamp(28px,3.4vw,46px)", lineHeight: 1.12, letterSpacing: "-0.02em" }}>
            <span className="block">${t(p(props, "head1"))}</span>
            <span className="block italic" style={{ color: "var(--primary)" }}>${t(p(props, "headItalic"))}</span>
            <span className="block">${t(p(props, "head3"))}</span>
          </h2>
          <p className="mt-8 max-w-md text-sm leading-relaxed ${MUTED}">${t(p(props, "body"))}</p>
          <div className="mt-8 text-[11px] uppercase ${MUTED}" style={{ letterSpacing: "0.2em" }}>${t(p(props, "signature"))}</div>
        </div>
        <div className="overflow-hidden rounded-lg" style={{ aspectRatio: "4 / 3" }}>
          <img src=${JSON.stringify(p(props, "image"))} alt="" className="h-full w-full object-cover" />
        </div>
      </div>
    </section>`,
};

const altoFooter: SectionDef = {
  type: "alto-footer",
  name: "Alto — Footer CTA",
  category: "Call To Action",
  blurb: "Serif closing statement, email CTA & elegant columns",
  defaults: {
    head1: "Let's create something",
    headItalic: "timeless",
    email: "studio@alto.design",
    nav: "Projects | Services | About | Journal | Contact",
    socials: "Instagram | Pinterest | LinkedIn",
    copyright: "© 2026 Alto Studio. All rights reserved.",
  },
  fields: [
    f.text("head1", "Headline line 1"),
    f.text("headItalic", "Headline line 2 (italic accent)"),
    f.text("email", "Email"),
    f.list("nav", "Nav links", [{ key: "label", label: "Link" }]),
    f.list("socials", "Socials", [{ key: "label", label: "Network" }]),
    f.text("copyright", "Copyright"),
  ],
  Preview: ({ props, theme }) => (
    <footer className="w-full px-6 py-24 md:px-16" style={{ background: theme.background, color: theme.foreground }}>
      <div className="mx-auto max-w-[1440px]">
        <div className="border-b pb-16" style={{ borderColor: mix(theme.foreground, 12) }}>
          <h2 style={{ fontFamily: SERIF, fontSize: "clamp(36px,6vw,84px)", lineHeight: 1.02, letterSpacing: "-0.025em" }}>
            <span>{p(props, "head1")} </span><span className="italic" style={{ color: theme.primary }}>{p(props, "headItalic")}.</span>
          </h2>
          <a href="#" className="mt-8 inline-block border-b pb-1 text-lg" style={{ borderColor: theme.primary, color: theme.foreground }}>{p(props, "email")}</a>
        </div>
        <div className="flex flex-col gap-8 py-12 md:flex-row md:justify-between">
          <div className="flex flex-wrap gap-6 text-sm" style={{ color: theme.muted }}>{list(p(props, "nav")).map((l, i) => <a key={i} href="#" className="hover:opacity-70">{l}</a>)}</div>
          <div className="flex flex-wrap gap-6 text-sm" style={{ color: theme.muted }}>{list(p(props, "socials")).map((l, i) => <a key={i} href="#" className="hover:opacity-70">{l}</a>)}</div>
        </div>
        <div className="text-[11px] uppercase" style={{ letterSpacing: "0.18em", color: theme.muted }}>{p(props, "copyright")}</div>
      </div>
    </footer>
  ),
  emit: (props) => `<footer className="w-full px-6 py-24 md:px-16" style={{ background: "var(--bg)", color: "var(--fg)" }}>
      <div className="mx-auto max-w-[1440px]">
        <div className="border-b pb-16" style={{ borderColor: "color-mix(in srgb, var(--fg) 12%, transparent)" }}>
          <h2 style={{ fontFamily: "${SERIF}", fontSize: "clamp(36px,6vw,84px)", lineHeight: 1.02, letterSpacing: "-0.025em" }}>
            <span>${t(p(props, "head1"))} </span><span className="italic" style={{ color: "var(--primary)" }}>${t(p(props, "headItalic"))}.</span>
          </h2>
          <a href="#" className="mt-8 inline-block border-b pb-1 text-lg ${FG}" style={{ borderColor: "var(--primary)" }}>${t(p(props, "email"))}</a>
        </div>
        <div className="flex flex-col gap-8 py-12 md:flex-row md:justify-between">
          <div className="flex flex-wrap gap-6 text-sm ${MUTED}">${list(p(props, "nav")).map((l) => `<a href="#" className="hover:opacity-70">${t(l)}</a>`).join("")}</div>
          <div className="flex flex-wrap gap-6 text-sm ${MUTED}">${list(p(props, "socials")).map((l) => `<a href="#" className="hover:opacity-70">${t(l)}</a>`).join("")}</div>
        </div>
        <div className="text-[11px] uppercase ${MUTED}" style={{ letterSpacing: "0.18em" }}>${t(p(props, "copyright"))}</div>
      </div>
    </footer>`,
};

/* ============================================================================
 * MATRIX / NEXUS — cyberpunk section family (digital rain, neon green glass).
 * ========================================================================== */
const matrixHero: SectionDef = {
  type: "matrix-hero",
  name: "Matrix Hero — Digital Rain",
  category: "Hero",
  subcategory: "3D",
  blurb: "Cyberpunk hero: canvas digital rain, glass navbar, neon headline",
  defaults: {
    logo: "NEXUS",
    links: "About | Services | Solutions | AI Products | FAQ",
    navCta: "Book Demo",
    headline: "Awaken to the Real World",
    sub: "Jack into the network. From automation to smart insights, our deep learning solutions rewrite what's possible.",
    cta: "> Initialize System",
    partners: "Visa | Square | Vercel | Google | Uber",
    accent2: "#008f11",
  },
  fields: [
    f.text("logo", "Logo text"),
    f.list("links", "Nav links", [{ key: "label", label: "Link" }]),
    f.text("navCta", "Nav button"),
    f.text("headline", "Headline"),
    f.area("sub", "Subheadline"),
    f.text("cta", "CTA button"),
    f.list("partners", "Partners", [{ key: "name", label: "Name" }]),
    f.color("accent2", "Secondary green", "Style"),
  ],
  Preview: ({ props, theme }) => (
    <MatrixHero logo={p(props, "logo")} links={p(props, "links")} navCta={p(props, "navCta")} headline={p(props, "headline")} sub={p(props, "sub")} cta={p(props, "cta")} partners={p(props, "partners")} accent={theme.primary} accent2={p(props, "accent2", "#008f11")} bg={theme.background} fg={theme.foreground} />
  ),
  emit: (props) => `<MatrixHero logo={${JSON.stringify(p(props, "logo"))}} links={${JSON.stringify(p(props, "links"))}} navCta={${JSON.stringify(p(props, "navCta"))}} headline={${JSON.stringify(p(props, "headline"))}} sub={${JSON.stringify(p(props, "sub"))}} cta={${JSON.stringify(p(props, "cta"))}} partners={${JSON.stringify(p(props, "partners"))}} accent="var(--primary)" accent2={${JSON.stringify(p(props, "accent2", "#008f11"))}} bg="var(--bg)" fg="var(--fg)" />`,
};

const matrixFeatures: SectionDef = {
  type: "matrix-features",
  name: "Matrix — Neon Feature Grid",
  category: "Features",
  blurb: "Glassmorphism cards with neon top-border and mono labels",
  defaults: {
    heading: "System Capabilities",
    sub: "// modular protocols engineered for the network",
    items: "01::Neural Automation::Self-optimizing pipelines that learn from every request. | 02::Deep Insights::Real-time analytics decoded straight from the data stream. | 03::Zero-Trust Security::End-to-end encryption with adaptive threat response. | 04::Edge Compute::Sub-millisecond inference deployed across the mesh.",
  },
  fields: [
    f.text("heading", "Heading"),
    f.text("sub", "Subheading (mono)"),
    f.list("items", "Features", [{ key: "no", label: "Number" }, { key: "title", label: "Title" }, { key: "desc", label: "Description", multiline: true }]),
  ],
  Preview: ({ props, theme }) => {
    const items = list(p(props, "items")).map((r) => r.split("::"));
    return (
      <section className="w-full px-4 py-24 sm:px-6" style={{ background: theme.background, color: theme.foreground }}>
        <div className="mx-auto max-w-6xl">
          <div className="mb-14">
            <h2 className="text-3xl font-semibold tracking-tight @[768px]:text-5xl" style={{ textShadow: `0 0 20px ${mix(theme.primary, 30)}` }}>{p(props, "heading")}</h2>
            <p className="mt-3 font-mono text-sm" style={{ color: "#a0d2ab" }}>{p(props, "sub")}</p>
          </div>
          <div className="grid grid-cols-1 gap-5 @[640px]:grid-cols-2 @[1024px]:grid-cols-4">
            {items.map((it, i) => (
              <div key={i} className="rounded-xl border p-6" style={{ background: "rgba(255,255,255,0.05)", borderColor: mix(theme.primary, 30), borderTop: `2px solid ${theme.primary}`, backdropFilter: "blur(12px)" }}>
                <div className="font-mono text-xs" style={{ color: theme.primary }}>{(it[0] || "").trim()}</div>
                <h3 className="mt-3 text-lg font-semibold">{(it[1] || "").trim()}</h3>
                <p className="mt-2 text-sm leading-relaxed" style={{ color: "#a0d2ab" }}>{(it[2] || "").trim()}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  },
  emit: (props) => {
    const items = list(p(props, "items")).map((r) => r.split("::"));
    return `<section className="w-full px-4 py-24 sm:px-6" style={{ background: "var(--bg)", color: "var(--fg)" }}>
      <div className="mx-auto max-w-6xl">
        <div className="mb-14">
          <h2 className="text-3xl font-semibold tracking-tight md:text-5xl" style={{ textShadow: "0 0 20px color-mix(in srgb, var(--primary) 30%, transparent)" }}>${t(p(props, "heading"))}</h2>
          <p className="mt-3 font-mono text-sm" style={{ color: "#a0d2ab" }}>${t(p(props, "sub"))}</p>
        </div>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          ${items.map((it) => `<div className="rounded-xl border p-6" style={{ background: "rgba(255,255,255,0.05)", borderColor: "color-mix(in srgb, var(--primary) 30%, transparent)", borderTop: "2px solid var(--primary)", backdropFilter: "blur(12px)" }}>
            <div className="font-mono text-xs" style={{ color: "var(--primary)" }}>${t((it[0] || "").trim())}</div>
            <h3 className="mt-3 text-lg font-semibold">${t((it[1] || "").trim())}</h3>
            <p className="mt-2 text-sm leading-relaxed" style={{ color: "#a0d2ab" }}>${t((it[2] || "").trim())}</p>
          </div>`).join("")}
        </div>
      </div>
    </section>`;
  },
};

const matrixTerminal: SectionDef = {
  type: "matrix-terminal",
  name: "Matrix — Terminal Window",
  category: "Features",
  blurb: "Faux terminal window printing mono command lines",
  defaults: {
    title: "nexus@core:~",
    heading: "Deploy in three commands",
    lines: "npm install @nexus/core | nexus init --network mainnet | nexus deploy --prod ✓ live in 1.2s",
  },
  fields: [
    f.text("title", "Window title"),
    f.text("heading", "Heading"),
    f.list("lines", "Command lines", [{ key: "cmd", label: "Command" }]),
  ],
  Preview: ({ props, theme }) => (
    <section className="w-full px-4 py-24 sm:px-6" style={{ background: theme.background, color: theme.foreground }}>
      <div className="mx-auto max-w-3xl">
        <h2 className="mb-8 text-center text-3xl font-semibold tracking-tight @[768px]:text-4xl" style={{ textShadow: `0 0 20px ${mix(theme.primary, 30)}` }}>{p(props, "heading")}</h2>
        <div className="overflow-hidden rounded-xl border" style={{ background: "rgba(255,255,255,0.03)", borderColor: mix(theme.primary, 30), backdropFilter: "blur(12px)" }}>
          <div className="flex items-center gap-2 border-b px-4 py-3" style={{ borderColor: "rgba(255,255,255,0.1)" }}>
            <span className="h-3 w-3 rounded-full" style={{ background: "#ff5f56" }} /><span className="h-3 w-3 rounded-full" style={{ background: "#ffbd2e" }} /><span className="h-3 w-3 rounded-full" style={{ background: "#27c93f" }} />
            <span className="ml-3 font-mono text-xs" style={{ color: "#a0d2ab" }}>{p(props, "title")}</span>
          </div>
          <div className="space-y-2 p-6 font-mono text-sm">
            {list(p(props, "lines")).map((l, i) => (
              <div key={i} className="flex gap-2"><span style={{ color: theme.primary }}>$</span><span style={{ color: "#a0d2ab" }}>{l}</span></div>
            ))}
          </div>
        </div>
      </div>
    </section>
  ),
  emit: (props) => `<section className="w-full px-4 py-24 sm:px-6" style={{ background: "var(--bg)", color: "var(--fg)" }}>
      <div className="mx-auto max-w-3xl">
        <h2 className="mb-8 text-center text-3xl font-semibold tracking-tight md:text-4xl" style={{ textShadow: "0 0 20px color-mix(in srgb, var(--primary) 30%, transparent)" }}>${t(p(props, "heading"))}</h2>
        <div className="overflow-hidden rounded-xl border" style={{ background: "rgba(255,255,255,0.03)", borderColor: "color-mix(in srgb, var(--primary) 30%, transparent)", backdropFilter: "blur(12px)" }}>
          <div className="flex items-center gap-2 border-b px-4 py-3" style={{ borderColor: "rgba(255,255,255,0.1)" }}>
            <span className="h-3 w-3 rounded-full" style={{ background: "#ff5f56" }} /><span className="h-3 w-3 rounded-full" style={{ background: "#ffbd2e" }} /><span className="h-3 w-3 rounded-full" style={{ background: "#27c93f" }} />
            <span className="ml-3 font-mono text-xs" style={{ color: "#a0d2ab" }}>${t(p(props, "title"))}</span>
          </div>
          <div className="space-y-2 p-6 font-mono text-sm">
            ${list(p(props, "lines")).map((l) => `<div className="flex gap-2"><span style={{ color: "var(--primary)" }}>$</span><span style={{ color: "#a0d2ab" }}>${t(l)}</span></div>`).join("")}
          </div>
        </div>
      </div>
    </section>`,
};

const matrixCta: SectionDef = {
  type: "matrix-cta",
  name: "Matrix — Neon CTA",
  category: "Call To Action",
  blurb: "Glowing centered CTA band with a monospace button",
  defaults: { heading: "Ready to jack in?", sub: "Deploy your first agent on the network in minutes.", cta: "> Initialize System" },
  fields: [f.area("heading", "Heading"), f.area("sub", "Subheading"), f.text("cta", "Button")],
  Preview: ({ props, theme }) => (
    <section className="relative w-full overflow-hidden px-4 py-28 text-center sm:px-6" style={{ background: theme.background, color: theme.foreground }}>
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[300px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full" style={{ background: mix(theme.primary, 10), filter: "blur(120px)" }} />
      <div className="relative mx-auto max-w-2xl">
        <h2 className="text-3xl font-semibold tracking-tight @[768px]:text-5xl" style={{ textShadow: `0 0 20px ${mix(theme.primary, 30)}` }}>{p(props, "heading")}</h2>
        <p className="mx-auto mt-4 max-w-xl font-mono text-sm" style={{ color: "#a0d2ab" }}>{p(props, "sub")}</p>
        <button className="mt-8 rounded-full px-10 py-4 font-mono tracking-wide transition-all hover:bg-white/10" style={{ background: "rgba(255,255,255,0.05)", border: `1px solid ${mix(theme.primary, 40)}`, color: theme.primary, boxShadow: `0 0 30px ${mix(theme.primary, 20)}` }}>{p(props, "cta")}</button>
      </div>
    </section>
  ),
  emit: (props) => `<section className="relative w-full overflow-hidden px-4 py-28 text-center sm:px-6" style={{ background: "var(--bg)", color: "var(--fg)" }}>
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[300px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full" style={{ background: "color-mix(in srgb, var(--primary) 10%, transparent)", filter: "blur(120px)" }} />
      <div className="relative mx-auto max-w-2xl">
        <h2 className="text-3xl font-semibold tracking-tight md:text-5xl" style={{ textShadow: "0 0 20px color-mix(in srgb, var(--primary) 30%, transparent)" }}>${t(p(props, "heading"))}</h2>
        <p className="mx-auto mt-4 max-w-xl font-mono text-sm" style={{ color: "#a0d2ab" }}>${t(p(props, "sub"))}</p>
        <button onClick={() => console.log("Button Clicked")} className="mt-8 rounded-full px-10 py-4 font-mono tracking-wide transition-all hover:bg-white/10" style={{ background: "rgba(255,255,255,0.05)", border: "1px solid color-mix(in srgb, var(--primary) 40%, transparent)", color: "var(--primary)", boxShadow: "0 0 30px color-mix(in srgb, var(--primary) 20%, transparent)" }}>${t(p(props, "cta"))}</button>
      </div>
    </section>`,
};

const matrixFooter: SectionDef = {
  type: "matrix-footer",
  name: "Matrix — Terminal Footer",
  category: "Call To Action",
  blurb: "Monospace footer with neon divider and link columns",
  defaults: {
    brand: "NEXUS",
    tagline: "// building the network layer for autonomous systems",
    nav: "About | Services | Solutions | Docs",
    socials: "GitHub | X | Discord | LinkedIn",
    copyright: "© 2026 NEXUS Systems. All rights reserved.",
  },
  fields: [
    f.text("brand", "Brand"),
    f.text("tagline", "Tagline (mono)"),
    f.list("nav", "Nav links", [{ key: "label", label: "Link" }]),
    f.list("socials", "Socials", [{ key: "label", label: "Network" }]),
    f.text("copyright", "Copyright"),
  ],
  Preview: ({ props, theme }) => (
    <footer className="w-full px-4 py-16 sm:px-6" style={{ background: theme.background, color: theme.foreground, borderTop: `1px solid ${mix(theme.primary, 25)}` }}>
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-8 @[900px]:grid-cols-4">
        <div className="col-span-2">
          <div className="font-mono text-2xl font-bold tracking-widest">{p(props, "brand")}<span style={{ color: theme.primary }}>_</span></div>
          <p className="mt-3 max-w-xs font-mono text-xs" style={{ color: "#a0d2ab" }}>{p(props, "tagline")}</p>
        </div>
        <div>
          <div className="mb-3 font-mono text-xs uppercase tracking-widest" style={{ color: theme.primary }}>Nav</div>
          <div className="flex flex-col gap-2 text-sm">{list(p(props, "nav")).map((l, i) => <a key={i} href="#" className="hover:opacity-70" style={{ color: "#a0d2ab" }}>{l}</a>)}</div>
        </div>
        <div>
          <div className="mb-3 font-mono text-xs uppercase tracking-widest" style={{ color: theme.primary }}>Social</div>
          <div className="flex flex-col gap-2 text-sm">{list(p(props, "socials")).map((l, i) => <a key={i} href="#" className="hover:opacity-70" style={{ color: "#a0d2ab" }}>{l}</a>)}</div>
        </div>
      </div>
      <div className="mx-auto mt-12 max-w-6xl border-t pt-6 font-mono text-xs" style={{ borderColor: "rgba(255,255,255,0.1)", color: theme.muted }}>{p(props, "copyright")}</div>
    </footer>
  ),
  emit: (props) => `<footer className="w-full px-4 py-16 sm:px-6" style={{ background: "var(--bg)", color: "var(--fg)", borderTop: "1px solid color-mix(in srgb, var(--primary) 25%, transparent)" }}>
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-8 md:grid-cols-4">
        <div className="col-span-2">
          <div className="font-mono text-2xl font-bold tracking-widest">${t(p(props, "brand"))}<span style={{ color: "var(--primary)" }}>_</span></div>
          <p className="mt-3 max-w-xs font-mono text-xs" style={{ color: "#a0d2ab" }}>${t(p(props, "tagline"))}</p>
        </div>
        <div>
          <div className="mb-3 font-mono text-xs uppercase tracking-widest" style={{ color: "var(--primary)" }}>Nav</div>
          <div className="flex flex-col gap-2 text-sm">${list(p(props, "nav")).map((l) => `<a href="#" className="hover:opacity-70" style={{ color: "#a0d2ab" }}>${t(l)}</a>`).join("")}</div>
        </div>
        <div>
          <div className="mb-3 font-mono text-xs uppercase tracking-widest" style={{ color: "var(--primary)" }}>Social</div>
          <div className="flex flex-col gap-2 text-sm">${list(p(props, "socials")).map((l) => `<a href="#" className="hover:opacity-70" style={{ color: "#a0d2ab" }}>${t(l)}</a>`).join("")}</div>
        </div>
      </div>
      <div className="mx-auto mt-12 max-w-6xl border-t pt-6 font-mono text-xs ${MUTED}" style={{ borderColor: "rgba(255,255,255,0.1)" }}>${t(p(props, "copyright"))}</div>
    </footer>`,
};

/* ============================================================================
 * CRIPTON HERO — R3F DeFi hero: bitcoin coin, particles, wireframe terrain.
 * ========================================================================== */
const criptonHero: SectionDef = {
  type: "cripton-hero",
  name: "DeFi Hero — 3D Coin",
  category: "Hero",
  subcategory: "3D",
  blurb: "R3F spinning coin, floating particles & wireframe terrain + glass nav",
  defaults: {
    logo: "Cripton",
    links: "Home | Markets | Features | About | Docs",
    navCta: "Get Started",
    label: "Future of Finance",
    headPre: "The Next Generation of",
    gradientWord: "Crypto",
    paragraph: "Cripton is a decentralized finance ecosystem built for speed, security, and scalability — trade, stake, and grow across chains.",
    cta1: "Start Trading",
    cta2: "Explore Features",
    accent2: "#3b82f6",
  },
  fields: [
    f.text("logo", "Logo text"),
    f.list("links", "Nav links", [{ key: "label", label: "Link" }]),
    f.text("navCta", "Nav button"),
    f.text("label", "Eyebrow label"),
    f.text("headPre", "Headline (before gradient word)"),
    f.text("gradientWord", "Gradient word"),
    f.area("paragraph", "Paragraph"),
    f.text("cta1", "Primary CTA"),
    f.text("cta2", "Secondary CTA"),
    f.color("accent2", "Gradient 2nd color", "Style"),
  ],
  Preview: ({ props, theme }) => (
    <CriptonHero
      logo={p(props, "logo")}
      links={p(props, "links")}
      navCta={p(props, "navCta")}
      label={p(props, "label")}
      headPre={p(props, "headPre")}
      gradientWord={p(props, "gradientWord")}
      paragraph={p(props, "paragraph")}
      cta1={p(props, "cta1")}
      cta2={p(props, "cta2")}
      accent={theme.primary}
      accent2={p(props, "accent2", "#3b82f6")}
      bg={theme.background}
      fg={theme.foreground}
    />
  ),
  emit: (props) => `<CriptonHero logo={${JSON.stringify(p(props, "logo"))}} links={${JSON.stringify(p(props, "links"))}} navCta={${JSON.stringify(p(props, "navCta"))}} label={${JSON.stringify(p(props, "label"))}} headPre={${JSON.stringify(p(props, "headPre"))}} gradientWord={${JSON.stringify(p(props, "gradientWord"))}} paragraph={${JSON.stringify(p(props, "paragraph"))}} cta1={${JSON.stringify(p(props, "cta1"))}} cta2={${JSON.stringify(p(props, "cta2"))}} accent="var(--primary)" accent2={${JSON.stringify(p(props, "accent2", "#3b82f6"))}} bg="var(--bg)" fg="var(--fg)" />`,
};

/* ============================================================================
 * AURORA AGENCY — a themed section family (hero, clients, services, work,
 * about, pricing, contact, footer) for a premium dark digital-agency site.
 * ========================================================================== */
const AG_HEX = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>';
const AG_ICONS = [
  '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19l7-7 3 3-7 7-3-3z"/><path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/><circle cx="11" cy="11" r="2"/></svg>',
  '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.09-3.09a2 2 0 0 0-2.82 0L6 21"/></svg>',
  '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>',
  '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></svg>',
];
const AG_TICKER_CSS = "@keyframes ag-ticker{from{transform:translateX(0)}to{transform:translateX(-50%)}}.ag-track{animation:ag-ticker 40s linear infinite}";
const parseWork = (raw: string) => list(raw).map((r) => { const [img, category, title] = r.split("::"); return { img: (img || "").trim(), category: (category || "").trim(), title: (title || "").trim() }; });
const parseTiers = (raw: string) => list(raw).map((r) => { const [name, price, period, feats, featured] = r.split("::"); return { name: (name || "").trim(), price: (price || "").trim(), period: (period || "").trim(), feats: (feats || "").split(";").map((s) => s.trim()).filter(Boolean), featured: (featured || "").trim() === "1" }; });

const agencyHero: SectionDef = {
  type: "agency-hero",
  name: "Agency Hero — Scroll Mask",
  category: "Hero",
  subcategory: "2D",
  blurb: "Sketch→reality city reveal via an expanding scroll clip circle",
  defaults: {
    outlineImg: "https://res.cloudinary.com/dprydfxok/image/upload/v1782890197/hero_city_outline_fzg37d.jpg",
    realImg: "https://res.cloudinary.com/dprydfxok/image/upload/v1782890197/hero_city_iglhwn.jpg",
    headline1: "Imagine the Future",
    headline2: "Build the Reality",
    sub: "We design and build digital experiences that move brands forward.",
    cta: "Start Project",
    accent2: "#b026ff",
  },
  fields: [
    f.img("outlineImg", "Outline (base) image"),
    f.img("realImg", "Realistic (reveal) image"),
    f.text("headline1", "Base headline"),
    f.text("headline2", "Reveal headline"),
    f.area("sub", "Subtitle"),
    f.text("cta", "CTA button"),
    f.color("accent2", "Gradient 2nd color", "Style"),
  ],
  Preview: ({ props, theme }) => (
    <AgencyHero outlineImg={p(props, "outlineImg")} realImg={p(props, "realImg")} headline1={p(props, "headline1")} headline2={p(props, "headline2")} sub={p(props, "sub")} cta={p(props, "cta")} accent={theme.primary} accent2={p(props, "accent2", "#b026ff")} bg={theme.background} fg={theme.foreground} />
  ),
  emit: (props) => `<AgencyHero outlineImg={${JSON.stringify(p(props, "outlineImg"))}} realImg={${JSON.stringify(p(props, "realImg"))}} headline1={${JSON.stringify(p(props, "headline1"))}} headline2={${JSON.stringify(p(props, "headline2"))}} sub={${JSON.stringify(p(props, "sub"))}} cta={${JSON.stringify(p(props, "cta"))}} accent="var(--primary)" accent2={${JSON.stringify(p(props, "accent2", "#b026ff"))}} bg="var(--bg)" fg="var(--fg)" />`,
};

const agencyClients: SectionDef = {
  type: "agency-clients",
  name: "Agency — Clients Ticker",
  category: "Logos",
  blurb: "Infinite logo ticker with fade edges + 'trusted by' header",
  defaults: {
    heading: "Trusted by 300+ businesses",
    badge: "Interested",
    clients: "Instagram | Shopify | HubSpot | CNBC | Business Insider | stripe",
  },
  fields: [
    f.text("heading", "Heading"),
    f.text("badge", "Badge"),
    f.list("clients", "Clients", [{ key: "name", label: "Name" }]),
  ],
  Preview: ({ props, theme }) => {
    const clients = list(p(props, "clients"));
    const loop = [...clients, ...clients];
    return (
      <section className="w-full overflow-hidden py-20" style={{ background: theme.background, color: theme.foreground }}>
        <style>{AG_TICKER_CSS}</style>
        <div className="mx-auto mb-10 flex max-w-6xl flex-col items-center gap-3 px-4 text-center">
          <span className="rounded-full border px-3 py-1 text-xs font-bold uppercase tracking-widest" style={{ borderColor: mix(theme.primary, 40), color: theme.primary }}>{p(props, "badge")}</span>
          <div className="text-lg font-medium" style={{ color: theme.muted }}>{p(props, "heading")}</div>
        </div>
        <div className="relative">
          <div className="flex w-max ag-track gap-16">
            {loop.map((n, i) => (
              <div key={i} className="flex items-center gap-2 text-lg font-semibold opacity-60" style={{ color: theme.foreground }}>
                <span dangerouslySetInnerHTML={{ __html: AG_HEX }} />{n}
              </div>
            ))}
          </div>
          <div className="pointer-events-none absolute inset-y-0 left-0 w-32" style={{ background: `linear-gradient(to right, ${theme.background}, transparent)` }} />
          <div className="pointer-events-none absolute inset-y-0 right-0 w-32" style={{ background: `linear-gradient(to left, ${theme.background}, transparent)` }} />
        </div>
      </section>
    );
  },
  emit: (props) => {
    const clients = list(p(props, "clients"));
    const loop = [...clients, ...clients];
    return `<section className="w-full overflow-hidden py-20" style={{ background: "var(--bg)", color: "var(--fg)" }}>
      <style>{${JSON.stringify(AG_TICKER_CSS)}}</style>
      <div className="mx-auto mb-10 flex max-w-6xl flex-col items-center gap-3 px-4 text-center">
        <span className="rounded-full border px-3 py-1 text-xs font-bold uppercase tracking-widest" style={{ borderColor: "color-mix(in srgb, var(--primary) 40%, transparent)", color: "var(--primary)" }}>${t(p(props, "badge"))}</span>
        <div className="text-lg font-medium ${MUTED}">${t(p(props, "heading"))}</div>
      </div>
      <div className="relative">
        <div className="flex w-max ag-track gap-16">
          ${loop.map((n) => `<div className="flex items-center gap-2 text-lg font-semibold opacity-60 ${FG}"><span dangerouslySetInnerHTML={{ __html: ${JSON.stringify(AG_HEX)} }} />${t(n)}</div>`).join("")}
        </div>
        <div className="pointer-events-none absolute inset-y-0 left-0 w-32" style={{ background: "linear-gradient(to right, var(--bg), transparent)" }} />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-32" style={{ background: "linear-gradient(to left, var(--bg), transparent)" }} />
      </div>
    </section>`;
  },
};

const agencyServices: SectionDef = {
  type: "agency-services",
  name: "Agency — Services Grid",
  category: "Features",
  blurb: "2×2 glassmorphism cards with corner icons",
  defaults: {
    heading: "Services Built Specifically for your Business",
    sub: "Everything you need to design, launch, and scale.",
    items: "UI/UX Design::Human-centred interfaces that are a joy to use and easy to ship. | Visual Graphic::Bold brand systems, motion, and assets that command attention. | Strategy::Research-led roadmaps that turn ambition into measurable outcomes. | Business Growth::Conversion-focused funnels and experiments that compound.",
  },
  fields: [
    f.text("heading", "Heading"),
    f.area("sub", "Subheading"),
    f.list("items", "Services", [{ key: "title", label: "Title" }, { key: "desc", label: "Description", multiline: true }]),
  ],
  Preview: ({ props, theme }) => {
    const items = list(p(props, "items")).map((r) => r.split("::"));
    return (
      <section className="w-full px-4 py-24 sm:px-6" style={{ background: theme.background, color: theme.foreground }}>
        <div className="mx-auto max-w-6xl">
          <div className="mb-14 max-w-2xl">
            <h2 className="text-3xl font-black leading-tight tracking-tighter @[768px]:text-5xl">{p(props, "heading")}</h2>
            <p className="mt-4 text-base" style={{ color: theme.muted }}>{p(props, "sub")}</p>
          </div>
          <div className="grid grid-cols-1 gap-5 @[768px]:grid-cols-2">
            {items.map((it, i) => (
              <div key={i} className="relative overflow-hidden rounded-3xl border p-8 pt-14" style={{ background: "rgba(255,255,255,0.05)", borderColor: "rgba(255,255,255,0.1)", backdropFilter: "blur(12px)" }}>
                <div className="absolute right-0 top-0 grid h-16 w-16 place-items-center rounded-bl-[2rem]" style={{ background: mix(theme.primary, 18), color: theme.primary }} dangerouslySetInnerHTML={{ __html: AG_ICONS[i % AG_ICONS.length] }} />
                <h3 className="text-xl font-bold">{(it[0] || "").trim()}</h3>
                <p className="mt-3 text-sm leading-relaxed" style={{ color: theme.muted }}>{(it[1] || "").trim()}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  },
  emit: (props) => {
    const items = list(p(props, "items")).map((r) => r.split("::"));
    return `<section className="w-full px-4 py-24 sm:px-6" style={{ background: "var(--bg)", color: "var(--fg)" }}>
      <div className="mx-auto max-w-6xl">
        <div className="mb-14 max-w-2xl">
          <h2 className="text-3xl font-black leading-tight tracking-tighter md:text-5xl">${t(p(props, "heading"))}</h2>
          <p className="mt-4 text-base ${MUTED}">${t(p(props, "sub"))}</p>
        </div>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          ${items.map((it, i) => `<div className="relative overflow-hidden rounded-3xl border p-8 pt-14" style={{ background: "rgba(255,255,255,0.05)", borderColor: "rgba(255,255,255,0.1)", backdropFilter: "blur(12px)" }}>
            <div className="absolute right-0 top-0 grid h-16 w-16 place-items-center rounded-bl-[2rem]" style={{ background: "color-mix(in srgb, var(--primary) 18%, transparent)", color: "var(--primary)" }} dangerouslySetInnerHTML={{ __html: ${JSON.stringify(AG_ICONS[i % AG_ICONS.length])} }} />
            <h3 className="text-xl font-bold">${t((it[0] || "").trim())}</h3>
            <p className="mt-3 text-sm leading-relaxed ${MUTED}">${t((it[1] || "").trim())}</p>
          </div>`).join("")}
        </div>
      </div>
    </section>`;
  },
};

const agencyWork: SectionDef = {
  type: "agency-work",
  name: "Agency — Expanding Gallery",
  category: "Gallery",
  blurb: "Hover-to-expand horizontal project gallery",
  defaults: {
    heading: "Our Works",
    link: "View All Projects",
    projects: "https://strvid.nyc3.cdn.digitaloceanspaces.com/motionitems/1781522720269-Pixzen.webp::Branding::Pixzen | https://strvid.nyc3.cdn.digitaloceanspaces.com/motionitems/1781631791578-Wander_Hero.webp::Product::Wander | https://strvid.nyc3.cdn.digitaloceanspaces.com/motionitems/1781671943344-Agentify_Hero.webp::AI SaaS::Agentify | https://strvid.nyc3.cdn.digitaloceanspaces.com/motionitems/1781679053418-Future_Carousel.webp::Web::Future | https://strvid.nyc3.cdn.digitaloceanspaces.com/motionitems/1781670271708-Genova_Hero.webp::Identity::Genova",
  },
  fields: [
    f.text("heading", "Heading"),
    f.text("link", "Link label"),
    f.list("projects", "Projects", [{ key: "img", label: "Image URL" }, { key: "category", label: "Category" }, { key: "title", label: "Title" }]),
  ],
  Preview: ({ props, theme }) => {
    const projects = parseWork(p(props, "projects"));
    return (
      <section className="w-full px-4 py-24 sm:px-6" style={{ background: theme.background, color: theme.foreground }}>
        <div className="mx-auto max-w-[1400px]">
          <div className="mb-10 flex items-end justify-between">
            <h2 className="text-3xl font-black tracking-tighter @[768px]:text-5xl">{p(props, "heading")}</h2>
            <a href="#" className="text-sm font-medium hover:opacity-70" style={{ color: theme.primary }}>{p(props, "link")} →</a>
          </div>
          <div className="flex h-[400px] flex-col gap-3 @[768px]:flex-row">
            {projects.map((pr, i) => (
              <div key={i} className="group relative flex-1 overflow-hidden rounded-2xl transition-all duration-500 ease-out @[768px]:hover:flex-[3]" style={{ minHeight: 0 }}>
                <img src={pr.img} alt={pr.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-1000 group-hover:scale-105" />
                <div className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(0,0,0,0.9), rgba(0,0,0,0.2), transparent)" }} />
                <div className="absolute bottom-0 left-0 p-6">
                  <div className="text-xs font-bold uppercase tracking-widest" style={{ color: theme.primary }}>{pr.category}</div>
                  <div className="mt-1 text-2xl font-bold text-white">{pr.title}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  },
  emit: (props) => {
    const projects = parseWork(p(props, "projects"));
    return `<section className="w-full px-4 py-24 sm:px-6" style={{ background: "var(--bg)", color: "var(--fg)" }}>
      <div className="mx-auto max-w-[1400px]">
        <div className="mb-10 flex items-end justify-between">
          <h2 className="text-3xl font-black tracking-tighter md:text-5xl">${t(p(props, "heading"))}</h2>
          <a href="#" className="text-sm font-medium hover:opacity-70" style={{ color: "var(--primary)" }}>${t(p(props, "link"))} →</a>
        </div>
        <div className="flex h-[400px] flex-col gap-3 md:flex-row">
          ${projects.map((pr) => `<div className="group relative flex-1 overflow-hidden rounded-2xl transition-all duration-500 ease-out md:hover:flex-[3]" style={{ minHeight: 0 }}>
            <img src=${JSON.stringify(pr.img)} alt=${JSON.stringify(pr.title)} loading="lazy" className="h-full w-full object-cover transition-transform duration-1000 group-hover:scale-105" />
            <div className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(0,0,0,0.9), rgba(0,0,0,0.2), transparent)" }} />
            <div className="absolute bottom-0 left-0 p-6">
              <div className="text-xs font-bold uppercase tracking-widest" style={{ color: "var(--primary)" }}>${t(pr.category)}</div>
              <div className="mt-1 text-2xl font-bold text-white">${t(pr.title)}</div>
            </div>
          </div>`).join("")}
        </div>
      </div>
    </section>`;
  },
};

const agencyAbout: SectionDef = {
  type: "agency-about",
  name: "Agency — About + Stats",
  category: "About",
  blurb: "Split headline / paragraph with stats and a blurred glow",
  defaults: {
    headline: "Design is not just what it looks like. It's how it feels.",
    body: "We're a multidisciplinary studio pairing sharp strategy with meticulous craft. From first sketch to final ship, we obsess over the details that make products feel effortless.",
    stats: "10+::Years Experience | 150+::Global Clients",
  },
  fields: [
    f.area("headline", "Headline"),
    f.area("body", "Body"),
    f.list("stats", "Stats", [{ key: "value", label: "Value" }, { key: "label", label: "Label" }]),
  ],
  Preview: ({ props, theme }) => {
    const stats = list(p(props, "stats")).map((r) => r.split("::"));
    return (
      <section className="relative w-full overflow-hidden px-4 py-28 sm:px-6" style={{ background: theme.background, color: theme.foreground }}>
        <div className="pointer-events-none absolute left-1/2 top-1/2 h-[400px] w-[400px] -translate-x-1/2 -translate-y-1/2 rounded-full" style={{ background: "rgba(176,38,255,0.06)", filter: "blur(120px)" }} />
        <div className="relative mx-auto grid max-w-6xl gap-12 @[900px]:grid-cols-2">
          <h2 className="text-3xl font-black leading-[1.1] tracking-tighter @[768px]:text-5xl">{p(props, "headline")}</h2>
          <div>
            <p className="text-base leading-relaxed" style={{ color: theme.muted }}>{p(props, "body")}</p>
            <div className="mt-10 flex gap-12">
              {stats.map((s, i) => (
                <div key={i}>
                  <div className="text-4xl font-black" style={{ color: theme.primary }}>{(s[0] || "").trim()}</div>
                  <div className="mt-1 text-sm" style={{ color: theme.muted }}>{(s[1] || "").trim()}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    );
  },
  emit: (props) => {
    const stats = list(p(props, "stats")).map((r) => r.split("::"));
    return `<section className="relative w-full overflow-hidden px-4 py-28 sm:px-6" style={{ background: "var(--bg)", color: "var(--fg)" }}>
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[400px] w-[400px] -translate-x-1/2 -translate-y-1/2 rounded-full" style={{ background: "rgba(176,38,255,0.06)", filter: "blur(120px)" }} />
      <div className="relative mx-auto grid max-w-6xl gap-12 md:grid-cols-2">
        <h2 className="text-3xl font-black leading-[1.1] tracking-tighter md:text-5xl">${t(p(props, "headline"))}</h2>
        <div>
          <p className="text-base leading-relaxed ${MUTED}">${t(p(props, "body"))}</p>
          <div className="mt-10 flex gap-12">
            ${stats.map((s) => `<div><div className="text-4xl font-black" style={{ color: "var(--primary)" }}>${t((s[0] || "").trim())}</div><div className="mt-1 text-sm ${MUTED}">${t((s[1] || "").trim())}</div></div>`).join("")}
          </div>
        </div>
      </div>
    </section>`;
  },
};

const agencyPricing: SectionDef = {
  type: "agency-pricing",
  name: "Agency — Glass Pricing",
  category: "Pricing",
  blurb: "Three glassmorphism tiers with a highlighted plan",
  defaults: {
    heading: "Simple, transparent pricing",
    sub: "Pick a plan that scales with your ambition.",
    tiers: "Starter::$2k::/project::Landing page;Basic brand kit;2 revisions::0 | Growth::$6k::/project::Full website;Design system;Motion;Priority support::1 | Scale::Custom::::Dedicated team;Unlimited scope;Quarterly strategy::0",
  },
  fields: [
    f.text("heading", "Heading"),
    f.area("sub", "Subheading"),
    f.list("tiers", "Tiers", [
      { key: "name", label: "Name" },
      { key: "price", label: "Price" },
      { key: "period", label: "Period" },
      { key: "feats", label: "Features (; separated)", multiline: true },
      { key: "featured", label: "Featured? 1/0" },
    ]),
  ],
  Preview: ({ props, theme }) => {
    const tiers = parseTiers(p(props, "tiers"));
    return (
      <section className="w-full px-4 py-24 sm:px-6" style={{ background: theme.background, color: theme.foreground }}>
        <div className="mx-auto max-w-6xl">
          <div className="mb-14 text-center">
            <h2 className="text-3xl font-black tracking-tighter @[768px]:text-5xl">{p(props, "heading")}</h2>
            <p className="mt-4 text-base" style={{ color: theme.muted }}>{p(props, "sub")}</p>
          </div>
          <div className="grid grid-cols-1 gap-5 @[900px]:grid-cols-3">
            {tiers.map((tr, i) => (
              <div key={i} className="rounded-3xl border p-8" style={tr.featured ? { background: mix(theme.primary, 12), borderColor: theme.primary, boxShadow: `0 0 40px ${mix(theme.primary, 25)}` } : { background: "rgba(255,255,255,0.05)", borderColor: "rgba(255,255,255,0.1)" }}>
                <div className="text-sm font-bold uppercase tracking-widest" style={{ color: theme.primary }}>{tr.name}</div>
                <div className="mt-4 flex items-end gap-1"><span className="text-4xl font-black">{tr.price}</span><span className="text-sm" style={{ color: theme.muted }}>{tr.period}</span></div>
                <ul className="mt-6 space-y-2 text-sm" style={{ color: theme.muted }}>
                  {tr.feats.map((ft, j) => <li key={j} className="flex items-center gap-2"><span style={{ color: theme.primary }}>✓</span>{ft}</li>)}
                </ul>
                <button className="mt-8 w-full rounded-full py-3 text-sm font-semibold transition-transform hover:scale-105" style={tr.featured ? { background: theme.primary, color: "#fff" } : { background: "rgba(255,255,255,0.08)", color: theme.foreground }}>Get started</button>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  },
  emit: (props) => {
    const tiers = parseTiers(p(props, "tiers"));
    return `<section className="w-full px-4 py-24 sm:px-6" style={{ background: "var(--bg)", color: "var(--fg)" }}>
      <div className="mx-auto max-w-6xl">
        <div className="mb-14 text-center">
          <h2 className="text-3xl font-black tracking-tighter md:text-5xl">${t(p(props, "heading"))}</h2>
          <p className="mt-4 text-base ${MUTED}">${t(p(props, "sub"))}</p>
        </div>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          ${tiers.map((tr) => `<div className="rounded-3xl border p-8" style={${tr.featured ? `{ background: "color-mix(in srgb, var(--primary) 12%, transparent)", borderColor: "var(--primary)", boxShadow: "0 0 40px color-mix(in srgb, var(--primary) 25%, transparent)" }` : `{ background: "rgba(255,255,255,0.05)", borderColor: "rgba(255,255,255,0.1)" }`}}>
            <div className="text-sm font-bold uppercase tracking-widest" style={{ color: "var(--primary)" }}>${t(tr.name)}</div>
            <div className="mt-4 flex items-end gap-1"><span className="text-4xl font-black">${t(tr.price)}</span><span className="text-sm ${MUTED}">${t(tr.period)}</span></div>
            <ul className="mt-6 space-y-2 text-sm ${MUTED}">
              ${tr.feats.map((ft) => `<li className="flex items-center gap-2"><span style={{ color: "var(--primary)" }}>✓</span>${t(ft)}</li>`).join("")}
            </ul>
            <button onClick={() => console.log("Button Clicked")} className="mt-8 w-full rounded-full py-3 text-sm font-semibold transition-transform hover:scale-105" style={${tr.featured ? `{ background: "var(--primary)", color: "#fff" }` : `{ background: "rgba(255,255,255,0.08)", color: "var(--fg)" }`}}>Get started</button>
          </div>`).join("")}
        </div>
      </div>
    </section>`;
  },
};

const agencyContact: SectionDef = {
  type: "agency-contact",
  name: "Agency — Contact Form",
  category: "Contact",
  blurb: "Glassmorphism contact form with neon focus rings",
  defaults: {
    heading: "Let's talk about your project",
    sub: "Tell us what you're building — we'll get back within 24 hours.",
    cta: "Send message",
  },
  fields: [f.text("heading", "Heading"), f.area("sub", "Subheading"), f.text("cta", "Submit button")],
  Preview: ({ props, theme }) => (
    <section className="w-full px-4 py-24 sm:px-6" style={{ background: theme.background, color: theme.foreground }}>
      <div className="mx-auto max-w-2xl">
        <div className="mb-10 text-center">
          <h2 className="text-3xl font-black tracking-tighter @[768px]:text-5xl">{p(props, "heading")}</h2>
          <p className="mt-4 text-base" style={{ color: theme.muted }}>{p(props, "sub")}</p>
        </div>
        <form className="rounded-3xl border p-8" style={{ background: "rgba(255,255,255,0.05)", borderColor: "rgba(255,255,255,0.1)", backdropFilter: "blur(12px)" }} onSubmit={(e) => e.preventDefault()}>
          <div className="grid gap-4 @[640px]:grid-cols-2">
            <input placeholder="Name" className="rounded-xl border bg-transparent px-4 py-3 text-sm outline-none" style={{ borderColor: "rgba(255,255,255,0.12)", color: theme.foreground }} />
            <input placeholder="Email" className="rounded-xl border bg-transparent px-4 py-3 text-sm outline-none" style={{ borderColor: "rgba(255,255,255,0.12)", color: theme.foreground }} />
          </div>
          <textarea placeholder="Tell us about your project" rows={4} className="mt-4 w-full rounded-xl border bg-transparent px-4 py-3 text-sm outline-none" style={{ borderColor: "rgba(255,255,255,0.12)", color: theme.foreground }} />
          <button type="submit" className="mt-6 w-full rounded-full py-3.5 text-sm font-semibold text-white transition-transform hover:scale-105" style={{ background: theme.primary }}>{p(props, "cta")}</button>
        </form>
      </div>
    </section>
  ),
  emit: (props) => `<section className="w-full px-4 py-24 sm:px-6" style={{ background: "var(--bg)", color: "var(--fg)" }}>
      <div className="mx-auto max-w-2xl">
        <div className="mb-10 text-center">
          <h2 className="text-3xl font-black tracking-tighter md:text-5xl">${t(p(props, "heading"))}</h2>
          <p className="mt-4 text-base ${MUTED}">${t(p(props, "sub"))}</p>
        </div>
        <form className="rounded-3xl border p-8" style={{ background: "rgba(255,255,255,0.05)", borderColor: "rgba(255,255,255,0.1)", backdropFilter: "blur(12px)" }}>
          <div className="grid gap-4 sm:grid-cols-2">
            <input placeholder="Name" className="rounded-xl border bg-transparent px-4 py-3 text-sm outline-none ${FG}" style={{ borderColor: "rgba(255,255,255,0.12)" }} />
            <input placeholder="Email" className="rounded-xl border bg-transparent px-4 py-3 text-sm outline-none ${FG}" style={{ borderColor: "rgba(255,255,255,0.12)" }} />
          </div>
          <textarea placeholder="Tell us about your project" rows={4} className="mt-4 w-full rounded-xl border bg-transparent px-4 py-3 text-sm outline-none ${FG}" style={{ borderColor: "rgba(255,255,255,0.12)" }} />
          <button type="submit" className="mt-6 w-full rounded-full py-3.5 text-sm font-semibold text-white transition-transform hover:scale-105" style={{ background: "var(--primary)" }}>${t(p(props, "cta"))}</button>
        </form>
      </div>
    </section>`,
};

const agencyFooter: SectionDef = {
  type: "agency-footer",
  name: "Agency — CTA Footer",
  category: "Call To Action",
  blurb: "Massive CTA headline + link columns + bottom bar",
  defaults: {
    headline: "Let's create something epic.",
    cta: "Start a Project",
    brand: "Aurora",
    tagline: "A digital studio building brands and products people love.",
    nav: "Services | Work | Agency | Contact",
    socials: "Twitter | Instagram | LinkedIn | Dribbble",
    copyright: "© 2026 Aurora Studio. All rights reserved.",
  },
  fields: [
    f.area("headline", "CTA headline"),
    f.text("cta", "CTA button"),
    f.text("brand", "Brand"),
    f.area("tagline", "Tagline"),
    f.list("nav", "Nav links", [{ key: "label", label: "Link" }]),
    f.list("socials", "Socials", [{ key: "label", label: "Network" }]),
    f.text("copyright", "Copyright"),
  ],
  Preview: ({ props, theme }) => (
    <footer className="w-full px-4 py-24 sm:px-6" style={{ background: theme.background, color: theme.foreground }}>
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col items-start gap-8 border-b pb-16 @[768px]:flex-row @[768px]:items-center @[768px]:justify-between" style={{ borderColor: "rgba(255,255,255,0.1)" }}>
          <h2 className="text-4xl font-black leading-[1.05] tracking-tighter @[768px]:text-7xl">{p(props, "headline")}</h2>
          <button className="shrink-0 rounded-full bg-white px-8 py-4 text-sm font-semibold text-black transition-transform hover:scale-105 active:scale-95" style={{ boxShadow: "0 0 20px rgba(255,255,255,0.2)" }}>{p(props, "cta")}</button>
        </div>
        <div className="grid grid-cols-2 gap-8 py-14 @[900px]:grid-cols-4">
          <div className="col-span-2 @[900px]:col-span-2">
            <div className="text-xl font-black">{p(props, "brand")}</div>
            <p className="mt-3 max-w-xs text-sm" style={{ color: theme.muted }}>{p(props, "tagline")}</p>
          </div>
          <div>
            <div className="mb-3 text-xs font-bold uppercase tracking-widest" style={{ color: theme.muted }}>Navigation</div>
            <div className="flex flex-col gap-2 text-sm">{list(p(props, "nav")).map((l, i) => <a key={i} href="#" className="hover:opacity-70" style={{ color: theme.foreground }}>{l}</a>)}</div>
          </div>
          <div>
            <div className="mb-3 text-xs font-bold uppercase tracking-widest" style={{ color: theme.muted }}>Social</div>
            <div className="flex flex-col gap-2 text-sm">{list(p(props, "socials")).map((l, i) => <a key={i} href="#" className="hover:opacity-70" style={{ color: theme.foreground }}>{l}</a>)}</div>
          </div>
        </div>
        <div className="flex flex-col gap-2 border-t pt-8 text-xs @[640px]:flex-row @[640px]:justify-between" style={{ borderColor: "rgba(255,255,255,0.1)", color: theme.muted }}>
          <span>{p(props, "copyright")}</span>
          <span className="flex gap-4"><a href="#" className="hover:opacity-70">Privacy Policy</a><a href="#" className="hover:opacity-70">Terms of Service</a></span>
        </div>
      </div>
    </footer>
  ),
  emit: (props) => `<footer className="w-full px-4 py-24 sm:px-6" style={{ background: "var(--bg)", color: "var(--fg)" }}>
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col items-start gap-8 border-b pb-16 md:flex-row md:items-center md:justify-between" style={{ borderColor: "rgba(255,255,255,0.1)" }}>
          <h2 className="text-4xl font-black leading-[1.05] tracking-tighter md:text-7xl">${t(p(props, "headline"))}</h2>
          <button onClick={() => console.log("Button Clicked")} className="shrink-0 rounded-full bg-white px-8 py-4 text-sm font-semibold text-black transition-transform hover:scale-105 active:scale-95" style={{ boxShadow: "0 0 20px rgba(255,255,255,0.2)" }}>${t(p(props, "cta"))}</button>
        </div>
        <div className="grid grid-cols-2 gap-8 py-14 md:grid-cols-4">
          <div className="col-span-2 md:col-span-2">
            <div className="text-xl font-black">${t(p(props, "brand"))}</div>
            <p className="mt-3 max-w-xs text-sm ${MUTED}">${t(p(props, "tagline"))}</p>
          </div>
          <div>
            <div className="mb-3 text-xs font-bold uppercase tracking-widest ${MUTED}">Navigation</div>
            <div className="flex flex-col gap-2 text-sm">${list(p(props, "nav")).map((l) => `<a href="#" className="hover:opacity-70 ${FG}">${t(l)}</a>`).join("")}</div>
          </div>
          <div>
            <div className="mb-3 text-xs font-bold uppercase tracking-widest ${MUTED}">Social</div>
            <div className="flex flex-col gap-2 text-sm">${list(p(props, "socials")).map((l) => `<a href="#" className="hover:opacity-70 ${FG}">${t(l)}</a>`).join("")}</div>
          </div>
        </div>
        <div className="flex flex-col gap-2 border-t pt-8 text-xs sm:flex-row sm:justify-between ${MUTED}" style={{ borderColor: "rgba(255,255,255,0.1)" }}>
          <span>${t(p(props, "copyright"))}</span>
          <span className="flex gap-4"><a href="#" className="hover:opacity-70">Privacy Policy</a><a href="#" className="hover:opacity-70">Terms of Service</a></span>
        </div>
      </div>
    </footer>`,
};

/* ============================================================================
 * QUANTUM HERO — interactive 3D neural-network background + glass nav.
 * ========================================================================== */
const quantumHero: SectionDef = {
  type: "quantum-hero",
  name: "Neural Network Hero",
  category: "Hero",
  subcategory: "3D",
  blurb: "3D node-network background (click ripples) + glass nav, centered copy",
  defaults: {
    logo: "Quantum",
    links: "Platform | Solutions | Resources | Pricing",
    navCta: "Sign In",
    pill: "Version 3.0",
    headline: "Worldwide Experts",
    subheadline: "Simplify and automate your IT environment by working with Quantum's worldwide experts and service offerings.",
    cta1: "Get Started",
    cta2: "Our Products",
    accent1: "#667eea",
    accent2: "#764ba2",
  },
  fields: [
    f.text("logo", "Logo text"),
    f.list("links", "Nav links", [{ key: "label", label: "Link" }]),
    f.text("navCta", "Nav button"),
    f.text("pill", "Version pill"),
    f.area("headline", "Headline"),
    f.area("subheadline", "Subheadline"),
    f.text("cta1", "Primary CTA"),
    f.text("cta2", "Secondary CTA"),
    f.color("accent1", "Gradient color 1", "Style"),
    f.color("accent2", "Gradient color 2", "Style"),
  ],
  Preview: ({ props, theme }) => (
    <QuantumHero
      logo={p(props, "logo")}
      links={p(props, "links")}
      navCta={p(props, "navCta")}
      pill={p(props, "pill")}
      headline={p(props, "headline")}
      subheadline={p(props, "subheadline")}
      cta1={p(props, "cta1")}
      cta2={p(props, "cta2")}
      accent1={p(props, "accent1", "#667eea")}
      accent2={p(props, "accent2", "#764ba2")}
      bg={theme.background}
      fg={theme.foreground}
    />
  ),
  emit: (props) => `<QuantumHero logo={${JSON.stringify(p(props, "logo"))}} links={${JSON.stringify(p(props, "links"))}} navCta={${JSON.stringify(p(props, "navCta"))}} pill={${JSON.stringify(p(props, "pill"))}} headline={${JSON.stringify(p(props, "headline"))}} subheadline={${JSON.stringify(p(props, "subheadline"))}} cta1={${JSON.stringify(p(props, "cta1"))}} cta2={${JSON.stringify(p(props, "cta2"))}} accent1={${JSON.stringify(p(props, "accent1", "#667eea"))}} accent2={${JSON.stringify(p(props, "accent2", "#764ba2"))}} bg="var(--bg)" fg="var(--fg)" />`,
};

/* ============================================================================
 * FLUXO SAAS HERO — liquid-glass navbar + TubesCursor 3D background (CDN).
 * ========================================================================== */
const fluxoHero: SectionDef = {
  type: "fluxo-hero",
  name: "SaaS Hero — Liquid Glass",
  category: "Hero",
  subcategory: "2D",
  blurb: "Glass navbar + 3D tubes background, badge, gradient headline, logos",
  defaults: {
    logo: "Fluxo",
    links: "Features | Solutions | Pricing | Resources | Changelog",
    loginLabel: "Log in",
    navCta: "Start for free",
    badgeTag: "New",
    badgeText: "AI Assistant is now live →",
    title: "The all-in-one platform to scale your",
    gradientWord: "SaaS",
    subheadline: "Build, launch, and grow your SaaS faster with powerful tools, beautiful analytics, and AI that works for you.",
    cta1: "Start for free →",
    cta2: "Book a demo",
    trusted: "Trusted by 10,000+ teams worldwide",
    logos: "Linear | loom | Remix | raycast | tailwindcss",
    reviewText: "5.0/5 from 1,200+ reviews",
    brand2: "#3b82f6",
  },
  fields: [
    f.text("logo", "Logo text"),
    f.list("links", "Nav links", [{ key: "label", label: "Link" }]),
    f.text("loginLabel", "Log-in label"),
    f.text("navCta", "Nav button"),
    f.text("badgeTag", "Badge tag"),
    f.text("badgeText", "Badge text"),
    f.area("title", "Headline (before gradient word)"),
    f.text("gradientWord", "Gradient word"),
    f.area("subheadline", "Subheadline"),
    f.text("cta1", "Primary CTA"),
    f.text("cta2", "Secondary CTA"),
    f.text("trusted", "Trusted-by text"),
    f.list("logos", "Company logos", [{ key: "name", label: "Name" }]),
    f.text("reviewText", "Review text"),
    f.color("brand2", "Gradient second color", "Style"),
  ],
  Preview: ({ props, theme }) => (
    <FluxoHero
      logo={p(props, "logo")}
      links={p(props, "links")}
      loginLabel={p(props, "loginLabel")}
      navCta={p(props, "navCta")}
      badgeTag={p(props, "badgeTag")}
      badgeText={p(props, "badgeText")}
      title={p(props, "title")}
      gradientWord={p(props, "gradientWord")}
      subheadline={p(props, "subheadline")}
      cta1={p(props, "cta1")}
      cta2={p(props, "cta2")}
      trusted={p(props, "trusted")}
      logos={p(props, "logos")}
      reviewText={p(props, "reviewText")}
      accent={theme.primary}
      brand2={p(props, "brand2", "#3b82f6")}
      bg={theme.background}
      fg={theme.foreground}
    />
  ),
  emit: (props) => `<FluxoHero logo={${JSON.stringify(p(props, "logo"))}} links={${JSON.stringify(p(props, "links"))}} loginLabel={${JSON.stringify(p(props, "loginLabel"))}} navCta={${JSON.stringify(p(props, "navCta"))}} badgeTag={${JSON.stringify(p(props, "badgeTag"))}} badgeText={${JSON.stringify(p(props, "badgeText"))}} title={${JSON.stringify(p(props, "title"))}} gradientWord={${JSON.stringify(p(props, "gradientWord"))}} subheadline={${JSON.stringify(p(props, "subheadline"))}} cta1={${JSON.stringify(p(props, "cta1"))}} cta2={${JSON.stringify(p(props, "cta2"))}} trusted={${JSON.stringify(p(props, "trusted"))}} logos={${JSON.stringify(p(props, "logos"))}} reviewText={${JSON.stringify(p(props, "reviewText"))}} accent="var(--primary)" brand2={${JSON.stringify(p(props, "brand2", "#3b82f6"))}} bg="var(--bg)" fg="var(--fg)" />`,
};

/* ============================================================================
 * FLOW LINES HERO — cursor-following spring-trail canvas (editable color/pattern).
 * ========================================================================== */
const flowHero: SectionDef = {
  type: "flow-hero",
  name: "Flow Lines Hero (Trails)",
  category: "Hero",
  subcategory: "3D",
  blurb: "Neon spring-trails that follow the cursor — pick color & pattern",
  defaults: {
    eyebrow: "Introducing Designali",
    title: "Your complete platform for the Design.",
    subtitle: "I craft enchanting visuals for brands, and conjure design resources to empower others.",
    cta1: "Start Project",
    cta2: "Book a call",
    pattern: "silk",
    rainbow: true,
    color: "#b380ff",
    bg: "#000000",
  },
  fields: [
    f.text("eyebrow", "Eyebrow pill"),
    f.area("title", "Title"),
    f.area("subtitle", "Subtitle"),
    f.text("cta1", "Primary CTA"),
    f.text("cta2", "Secondary CTA"),
    f.select("pattern", "Pattern", ["silk", "web", "wisps", "neon"]),
    f.bool("rainbow", "Rainbow cycle"),
    f.color("color", "Trail color (solid mode)"),
    f.color("bg", "Background"),
  ],
  Preview: ({ props }) => (
    <section className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden px-4 text-center">
      <FlowLines pattern={p(props, "pattern", "silk")} rainbow={props.rainbow !== false} color={p(props, "color", "#b380ff")} bg={p(props, "bg", "#000000")} />
      <div className="relative z-10 flex flex-col items-center">
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs text-white/70" style={{ borderColor: "rgba(255,255,255,0.15)", background: "rgba(255,255,255,0.05)" }}>◆ {p(props, "eyebrow")}</div>
        <h1 className="mx-auto max-w-4xl text-5xl font-semibold leading-none tracking-tight text-white @[768px]:text-7xl">{p(props, "title")}</h1>
        <div className="mt-6 flex items-center justify-center gap-1.5">
          <span className="relative flex h-3 w-3 items-center justify-center"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-500 opacity-75" /><span className="relative inline-flex h-2 w-2 rounded-full bg-green-500" /></span>
          <p className="text-xs text-green-500">Available Now</p>
        </div>
        <p className="mx-auto mt-6 max-w-2xl text-sm text-white/60 @[768px]:text-lg">{p(props, "subtitle")}</p>
        <div className="mt-10 flex justify-center gap-2">
          <button className="rounded-md bg-white px-8 py-3 text-sm font-semibold text-black transition-colors hover:bg-gray-200">{p(props, "cta1")}</button>
          <button className="rounded-md border px-8 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/10" style={{ borderColor: "rgba(255,255,255,0.25)" }}>{p(props, "cta2")}</button>
        </div>
      </div>
    </section>
  ),
  emit: (props) => `<section className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden px-4 text-center">
      <FlowLines pattern=${JSON.stringify(p(props, "pattern", "silk"))} rainbow={${props.rainbow !== false}} color=${JSON.stringify(p(props, "color", "#b380ff"))} bg=${JSON.stringify(p(props, "bg", "#000000"))} />
      <div className="relative z-10 flex flex-col items-center">
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs text-white/70" style={{ borderColor: "rgba(255,255,255,0.15)", background: "rgba(255,255,255,0.05)" }}>◆ ${t(p(props, "eyebrow"))}</div>
        <h1 className="mx-auto max-w-4xl text-5xl font-semibold leading-none tracking-tight text-white md:text-7xl">${t(p(props, "title"))}</h1>
        <div className="mt-6 flex items-center justify-center gap-1.5">
          <span className="relative flex h-3 w-3 items-center justify-center"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-500 opacity-75" /><span className="relative inline-flex h-2 w-2 rounded-full bg-green-500" /></span>
          <p className="text-xs text-green-500">Available Now</p>
        </div>
        <p className="mx-auto mt-6 max-w-2xl text-sm text-white/60 md:text-lg">${t(p(props, "subtitle"))}</p>
        <div className="mt-10 flex justify-center gap-2">
          <button onClick={() => console.log("Button Clicked")} className="rounded-md bg-white px-8 py-3 text-sm font-semibold text-black transition-colors hover:bg-gray-200">${t(p(props, "cta1"))}</button>
          <button onClick={() => console.log("Button Clicked")} className="rounded-md border px-8 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/10" style={{ borderColor: "rgba(255,255,255,0.25)" }}>${t(p(props, "cta2"))}</button>
        </div>
      </div>
    </section>`,
};

/* ============================================================================
 * AETHER FLOW HERO — canvas-2D particle network (cursor-reactive) + hero overlay.
 * ========================================================================== */
const AETHER_CSS = "@keyframes af-up{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:none}}.af-in{opacity:0;animation:af-up .8s ease forwards}@media(prefers-reduced-motion:reduce){.af-in{opacity:1;animation:none}}";
const ZAP_SVG = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/></svg>';
const aetherHero: SectionDef = {
  type: "aether-hero",
  name: "Aether Flow Hero (Particles)",
  category: "Hero",
  subcategory: "3D",
  blurb: "Cursor-reactive particle network behind a centered hero",
  defaults: {
    badge: "Dynamic Rendering Engine",
    title: "Aether Flow",
    description: "An intelligent, adaptive framework for creating fluid digital experiences that feel alive and respond to user interaction in real-time.",
    cta: "Explore the Engine",
    color: "#bf80ff",
    bg: "#000000",
  },
  fields: [
    f.text("badge", "Badge"),
    f.text("title", "Title"),
    f.area("description", "Description"),
    f.text("cta", "CTA label"),
    f.color("color", "Particle color"),
    f.color("bg", "Background"),
  ],
  Preview: ({ props }) => (
    <section className="relative flex h-screen w-full flex-col items-center justify-center overflow-hidden">
      <style>{AETHER_CSS}</style>
      <AetherFlow color={p(props, "color", "#bf80ff")} bg={p(props, "bg", "#000000")} />
      <div className="relative z-10 p-6 text-center">
        <div className="af-in mb-6 inline-flex items-center gap-2 rounded-full border px-4 py-1.5 backdrop-blur-sm" style={{ animationDelay: "0.5s", background: mix(p(props, "color", "#bf80ff"), 10), borderColor: mix(p(props, "color", "#bf80ff"), 20) }}>
          <span style={{ color: p(props, "color", "#bf80ff") }} dangerouslySetInnerHTML={{ __html: ZAP_SVG }} />
          <span className="text-sm font-medium text-gray-200">{p(props, "badge")}</span>
        </div>
        <h1 className="af-in mb-6 bg-gradient-to-b from-white to-gray-400 bg-clip-text text-5xl font-bold tracking-tighter text-transparent @[768px]:text-8xl" style={{ animationDelay: "0.7s" }}>{p(props, "title")}</h1>
        <p className="af-in mx-auto mb-10 max-w-2xl text-lg text-gray-400" style={{ animationDelay: "0.9s" }}>{p(props, "description")}</p>
        <button className="af-in mx-auto flex items-center gap-2 rounded-lg bg-white px-8 py-4 font-semibold text-black shadow-lg transition-colors hover:bg-gray-200" style={{ animationDelay: "1.1s" }}>{p(props, "cta")} →</button>
      </div>
    </section>
  ),
  emit: (props) => `<section className="relative flex h-screen w-full flex-col items-center justify-center overflow-hidden">
      <style>{${JSON.stringify(AETHER_CSS)}}</style>
      <AetherFlow color=${JSON.stringify(p(props, "color", "#bf80ff"))} bg=${JSON.stringify(p(props, "bg", "#000000"))} />
      <div className="relative z-10 p-6 text-center">
        <div className="af-in mb-6 inline-flex items-center gap-2 rounded-full border px-4 py-1.5 backdrop-blur-sm" style={{ animationDelay: "0.5s", background: "color-mix(in srgb, ${p(props, "color", "#bf80ff")} 10%, transparent)", borderColor: "color-mix(in srgb, ${p(props, "color", "#bf80ff")} 20%, transparent)" }}>
          <span style={{ color: ${JSON.stringify(p(props, "color", "#bf80ff"))} }} dangerouslySetInnerHTML={{ __html: ${JSON.stringify(ZAP_SVG)} }} />
          <span className="text-sm font-medium text-gray-200">${t(p(props, "badge"))}</span>
        </div>
        <h1 className="af-in mb-6 bg-gradient-to-b from-white to-gray-400 bg-clip-text text-5xl font-bold tracking-tighter text-transparent md:text-8xl" style={{ animationDelay: "0.7s" }}>${t(p(props, "title"))}</h1>
        <p className="af-in mx-auto mb-10 max-w-2xl text-lg text-gray-400" style={{ animationDelay: "0.9s" }}>${t(p(props, "description"))}</p>
        <button className="af-in mx-auto flex items-center gap-2 rounded-lg bg-white px-8 py-4 font-semibold text-black shadow-lg transition-colors hover:bg-gray-200" style={{ animationDelay: "1.1s" }}>${t(p(props, "cta") + " →")}</button>
      </div>
    </section>`,
};

/* ============================================================================
 * BALLPIT HERO — three.js physics spheres that follow the cursor, + hero overlay.
 * ========================================================================== */
const MAIL_SVG = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 5L2 7"/></svg>';
const ballpitHero: SectionDef = {
  type: "ballpit-hero",
  name: "Ballpit Hero (Physics)",
  category: "Hero",
  subcategory: "3D",
  blurb: "Physics spheres that collide & follow the cursor, behind a hero",
  defaults: {
    brand: "NEXUS",
    links: "About | Blog | Contact",
    title: "Innovation Meets Simplicity",
    description: "Engage users with dynamic, physics-based animations that respond to their every move.",
    placeholder: "Enter your email",
    cta: "Get Notified",
    colors: "#8b8bf0 | #6366f1 | #a855f7",
    count: 120,
    gravity: 0.5,
  },
  fields: [
    f.text("brand", "Brand"),
    f.list("links", "Nav links", [{ key: "label", label: "Link" }]),
    f.area("title", "Title"),
    f.area("description", "Description"),
    f.text("placeholder", "Email placeholder"),
    f.text("cta", "CTA label"),
    f.list("colors", "Sphere colors", [{ key: "hex", label: "Color" }]),
    f.range("count", "Sphere count", 30, 300, 10, "Style"),
    f.range("gravity", "Gravity", 0.1, 1, 0.05, "Style"),
  ],
  Preview: ({ props, theme }) => (
    <section className="relative h-screen w-full overflow-hidden" style={{ background: theme.background }}>
      <Ballpit count={pn(props, "count", 120)} gravity={pn(props, "gravity", 0.5)} colors={list(p(props, "colors"))} />
      <header className="relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between p-6 @[768px]:p-8">
        <a href="#" className="text-2xl font-bold tracking-tight" style={{ color: theme.foreground }}>{p(props, "brand")}</a>
        <nav className="hidden items-center gap-2 text-sm font-medium @[768px]:flex" style={{ color: theme.muted }}>{list(p(props, "links")).map((l, i) => <a key={i} href="#" className="rounded-md px-3 py-2 transition-colors hover:opacity-100">{l}</a>)}</nav>
        <span className="h-6 w-6" />
      </header>
      <main className="relative z-10 flex h-[calc(100%-100px)] items-center justify-center px-4 text-center">
        <div className="max-w-3xl">
          <h1 className="text-4xl font-bold tracking-tighter @[640px]:text-5xl @[768px]:text-6xl" style={{ color: theme.foreground }}>{p(props, "title")}</h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg" style={{ color: theme.muted }}>{p(props, "description")}</p>
          <form className="mx-auto mt-8 flex max-w-md flex-col items-center justify-center gap-3 @[640px]:flex-row" onSubmit={(e) => e.preventDefault()}>
            <div className="relative w-full">
              <span className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: theme.muted }} dangerouslySetInnerHTML={{ __html: MAIL_SVG }} />
              <input type="email" placeholder={p(props, "placeholder")} className="w-full rounded-full border py-3 pl-11 pr-4 font-medium outline-none" style={{ background: mix(theme.foreground, 6), borderColor: mix(theme.foreground, 12), color: theme.foreground }} />
            </div>
            <button type="submit" className="flex w-full flex-shrink-0 items-center justify-center gap-2 rounded-full px-6 py-3 font-semibold text-white @[640px]:w-auto" style={{ background: theme.primary }}>{p(props, "cta")} →</button>
          </form>
        </div>
      </main>
    </section>
  ),
  emit: (props) => `<section className="relative h-screen w-full overflow-hidden" style={{ background: "var(--bg)" }}>
      <Ballpit count={${pn(props, "count", 120)}} gravity={${pn(props, "gravity", 0.5)}} colors={${JSON.stringify(list(p(props, "colors")))}} />
      <header className="relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between p-6 md:p-8">
        <a href="#" className="text-2xl font-bold tracking-tight ${FG}">${t(p(props, "brand"))}</a>
        <nav className="hidden items-center gap-2 text-sm font-medium md:flex ${MUTED}">${list(p(props, "links")).map((l) => `<a href="#" className="rounded-md px-3 py-2 transition-colors hover:opacity-100">${t(l)}</a>`).join("")}</nav>
        <span className="h-6 w-6" />
      </header>
      <main className="relative z-10 flex h-[calc(100%-100px)] items-center justify-center px-4 text-center">
        <div className="max-w-3xl">
          <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl md:text-6xl ${FG}">${t(p(props, "title"))}</h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg ${MUTED}">${t(p(props, "description"))}</p>
          <form className="mx-auto mt-8 flex max-w-md flex-col items-center justify-center gap-3 sm:flex-row">
            <div className="relative w-full">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 ${MUTED}" dangerouslySetInnerHTML={{ __html: ${JSON.stringify(MAIL_SVG)} }} />
              <input type="email" placeholder=${JSON.stringify(p(props, "placeholder"))} className="w-full rounded-full border py-3 pl-11 pr-4 font-medium outline-none ${FG}" style={{ background: "color-mix(in srgb, var(--fg) 6%, transparent)", borderColor: "color-mix(in srgb, var(--fg) 12%, transparent)" }} />
            </div>
            <button type="submit" className="flex w-full flex-shrink-0 items-center justify-center gap-2 rounded-full px-6 py-3 font-semibold text-white sm:w-auto" style={{ background: "var(--primary)" }}>${t(p(props, "cta") + " →")}</button>
          </form>
        </div>
      </main>
    </section>`,
};

/* ============================================================================
 * THEME TOGGLE HERO — navbar + hero with a View-Transitions GIF-mask theme toggle.
 * ========================================================================== */
const themeToggleHero: SectionDef = {
  type: "theme-toggle-hero",
  name: "Theme Toggle Hero (Mask)",
  category: "Hero",
  subcategory: "2D",
  blurb: "Navbar + hero with a GIF-mask view-transition dark/light toggle",
  defaults: {
    brand: "UI Labs",
    links: "Components | Templates | Showcase | Docs",
    cta: "Get Started",
    headline: "Supercharge your web design experience.",
    subtitle: "Toggle the theme button in the navigation bar to experience a smooth view-transition with a customized GIF mask overlay!",
    footer: "Press the toggle button to switch themes",
    maskGif: "https://media.tenor.com/cyORI7kwShQAAAAi/shigure-ui-dance.gif",
    duration: "3s",
    accent: "#4f46e5",
  },
  fields: [
    f.text("brand", "Brand"),
    f.list("links", "Nav links", [{ key: "label", label: "Link" }]),
    f.text("cta", "CTA label"),
    f.area("headline", "Headline"),
    f.area("subtitle", "Subtitle"),
    f.text("footer", "Footer note"),
    f.img("maskGif", "Mask GIF (reveal shape)"),
    f.text("duration", "Transition duration"),
    f.color("accent", "Accent"),
  ],
  Preview: ({ props }) => (
    <ThemeToggleHero brand={p(props, "brand")} links={list(p(props, "links"))} cta={p(props, "cta")} headline={p(props, "headline")} subtitle={p(props, "subtitle")} footer={p(props, "footer")} maskGif={p(props, "maskGif")} duration={p(props, "duration", "3s")} accent={p(props, "accent", "#4f46e5")} />
  ),
  emit: (props) => `<ThemeToggleHero brand={${JSON.stringify(p(props, "brand"))}} links={${JSON.stringify(list(p(props, "links")))}} cta={${JSON.stringify(p(props, "cta"))}} headline={${JSON.stringify(p(props, "headline"))}} subtitle={${JSON.stringify(p(props, "subtitle"))}} footer={${JSON.stringify(p(props, "footer"))}} maskGif={${JSON.stringify(p(props, "maskGif"))}} duration={${JSON.stringify(p(props, "duration", "3s"))}} accent={${JSON.stringify(p(props, "accent", "#4f46e5"))}} />`,
};

/* ============================================================================
 * LUNAR HERO — R3F card: textured moon + particle ring + asteroid belt.
 * ========================================================================== */
const MOON_TEX = "https://raw.githubusercontent.com/mrdoob/three.js/master/examples/textures/planets/moon_1024.jpg";
const lunarHero: SectionDef = {
  type: "lunar-hero",
  name: "Lunar Hero (3D Moon)",
  category: "Hero",
  subcategory: "3D",
  blurb: "Textured 3D moon with a glowing particle ring + asteroid belt",
  defaults: { title: "Lunar", titleAccent: "Gravity.", description: "Embed highly realistic astrophysics directly into your project. Zero configuration, fully interactive, and flawlessly smooth.", texture: MOON_TEX },
  fields: [
    f.text("title", "Title line 1"),
    f.text("titleAccent", "Title line 2 (gradient)"),
    f.area("description", "Description"),
    f.img("texture", "Moon texture (image)"),
  ],
  Preview: ({ props }) => (
    <section className="relative flex min-h-screen w-full items-center justify-center bg-zinc-950 p-4 @[768px]:p-10">
      <div className="relative flex min-h-[700px] w-full max-w-[1000px] flex-col overflow-hidden rounded-[2.5rem] border border-white/10 bg-black shadow-2xl @[768px]:h-[540px] @[768px]:min-h-0 @[768px]:flex-row">
        <div className="pointer-events-none absolute inset-0 z-10 h-[60%] w-full bg-gradient-to-b from-black via-black/90 to-transparent @[768px]:h-full @[768px]:w-[60%] @[768px]:bg-gradient-to-r" />
        <div className="pointer-events-none relative z-20 flex w-full flex-col justify-center px-10 py-12 @[768px]:w-[45%] @[768px]:pl-16">
          <h2 className="mb-6 text-6xl font-bold leading-[0.9] tracking-tighter @[768px]:text-7xl">
            <span className="text-zinc-50">{p(props, "title")}</span><br />
            <span className="bg-gradient-to-b from-white via-zinc-400 to-zinc-800 bg-clip-text text-transparent">{p(props, "titleAccent")}</span>
          </h2>
          <p className="max-w-[340px] text-base font-medium leading-relaxed text-zinc-400 @[768px]:text-lg">{p(props, "description")}</p>
        </div>
        <div className="relative z-0 h-[450px] w-full @[768px]:absolute @[768px]:right-0 @[768px]:top-0 @[768px]:h-full @[768px]:w-[65%]">
          <div className="absolute inset-0"><LunarScene texture={p(props, "texture", MOON_TEX)} /></div>
        </div>
      </div>
    </section>
  ),
  emit: (props) => `<section className="relative flex min-h-screen w-full items-center justify-center bg-zinc-950 p-4 md:p-10">
      <div className="relative flex min-h-[700px] w-full max-w-[1000px] flex-col overflow-hidden rounded-[2.5rem] border border-white/10 bg-black shadow-2xl md:h-[540px] md:min-h-0 md:flex-row">
        <div className="pointer-events-none absolute inset-0 z-10 h-[60%] w-full bg-gradient-to-b from-black via-black/90 to-transparent md:h-full md:w-[60%] md:bg-gradient-to-r" />
        <div className="pointer-events-none relative z-20 flex w-full flex-col justify-center px-10 py-12 md:w-[45%] md:pl-16">
          <h2 className="mb-6 text-6xl font-bold leading-[0.9] tracking-tighter md:text-7xl">
            <span className="text-zinc-50">${t(p(props, "title"))}</span><br />
            <span className="bg-gradient-to-b from-white via-zinc-400 to-zinc-800 bg-clip-text text-transparent">${t(p(props, "titleAccent"))}</span>
          </h2>
          <p className="max-w-[340px] text-base font-medium leading-relaxed text-zinc-400 md:text-lg">${t(p(props, "description"))}</p>
        </div>
        <div className="relative z-0 h-[450px] w-full md:absolute md:right-0 md:top-0 md:h-full md:w-[65%]">
          <div className="absolute inset-0"><LunarScene texture=${JSON.stringify(p(props, "texture", MOON_TEX))} /></div>
        </div>
      </div>
    </section>`,
};

/* ============================================================================
 * MARQUEE HERO — staggered word title + scrolling rotated image-card marquee.
 * ========================================================================== */
const MARQUEE_HERO_IMGS = [
  "photo-1506744038136-46273834b3fb", "photo-1519681393784-d120267933ba", "photo-1441974231531-c6227db76b6e", "photo-1470071459604-3b5ec3a7fe05",
  "photo-1469474968028-56623f02e42e", "photo-1500534314209-a25ddb2bd429", "photo-1490481651871-ab68de25d43d", "photo-1441984904996-e0b6ba687e04",
];
const marqueeHero: SectionDef = {
  type: "marquee-hero",
  name: "Marquee Hero — Cards",
  category: "Hero",
  subcategory: "2D",
  blurb: "Staggered word title over a scrolling rotated image marquee",
  defaults: {
    tagline: "Join over 100,000 happy creators",
    title: "Engage Audiences\nwith Stunning Videos",
    description: "Boost your brand with high-impact short videos from our expert content creators. Our team is ready to propel your business forward.",
    cta: "Get Started",
    accent: "#ef4444",
    images: MARQUEE_HERO_IMGS.map((id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&q=60&w=600&h=800`).join(" | "),
  },
  fields: [
    f.text("tagline", "Tagline pill"),
    f.area("title", "Title (line breaks)"),
    f.area("description", "Description"),
    f.text("cta", "CTA label"),
    f.color("accent", "CTA accent"),
    f.list("images", "Marquee images", [{ key: "src", label: "Image URL" }]),
  ],
  Preview: ({ props, theme }) => (
    <MarqueeHero tagline={p(props, "tagline")} title={p(props, "title")} description={p(props, "description")} cta={p(props, "cta")} images={list(p(props, "images"))} bg={theme.background} fg={theme.foreground} muted={theme.muted} border={`color-mix(in srgb, ${theme.foreground} 15%, transparent)`} accent={p(props, "accent", "#ef4444")} />
  ),
  emit: (props) => `<MarqueeHero tagline={${JSON.stringify(p(props, "tagline"))}} title={${JSON.stringify(p(props, "title"))}} description={${JSON.stringify(p(props, "description"))}} cta={${JSON.stringify(p(props, "cta"))}} images={${JSON.stringify(list(p(props, "images")))}} bg="var(--bg)" fg="var(--fg)" muted="var(--muted)" border="color-mix(in srgb, var(--fg) 15%, transparent)" accent={${JSON.stringify(p(props, "accent", "#ef4444"))}} />`,
};

/* ============================================================================
 * PROGRESSIVE HERO — video background + cycling animated headline word.
 * ========================================================================== */
const progressiveHero: SectionDef = {
  type: "progressive-hero",
  name: "Video Hero — Cycling Word",
  category: "Hero",
  subcategory: "2D",
  blurb: "Video background with a cycling animated headline word",
  defaults: {
    video: "https://videos.pexels.com/video-files/18526841/uhd_30fps.mp4",
    topLabel: "Explore VividCore vision",
    prefix: "Welcome to",
    words: "vivid | progressive | limitless",
    description: "VividCore is igniting the future of computation with vibrant, progressive technology. Join us as we shape a world where energy, speed, and creativity converge.",
    cta: "Request a VividCore",
    accent: "#ef4444",
    accent2: "#fb923c",
  },
  fields: [
    f.url("video", "Background video (mp4)"),
    f.text("topLabel", "Top pill label"),
    f.text("prefix", "Headline prefix"),
    f.list("words", "Cycling words", [{ key: "word", label: "Word" }]),
    f.area("description", "Description"),
    f.text("cta", "CTA label"),
    f.color("accent", "Accent (border/prefix)"),
    f.color("accent2", "Accent 2 (word)"),
  ],
  Preview: ({ props }) => (
    <ProgressiveHero video={p(props, "video")} topLabel={p(props, "topLabel")} prefix={p(props, "prefix")} words={list(p(props, "words"))} description={p(props, "description")} cta={p(props, "cta")} accent={p(props, "accent", "#ef4444")} accent2={p(props, "accent2", "#fb923c")} />
  ),
  emit: (props) => `<ProgressiveHero video={${JSON.stringify(p(props, "video"))}} topLabel={${JSON.stringify(p(props, "topLabel"))}} prefix={${JSON.stringify(p(props, "prefix"))}} words={${JSON.stringify(list(p(props, "words")))}} description={${JSON.stringify(p(props, "description"))}} cta={${JSON.stringify(p(props, "cta"))}} accent={${JSON.stringify(p(props, "accent", "#ef4444"))}} accent2={${JSON.stringify(p(props, "accent2", "#fb923c"))}} />`,
};

/* ============================================================================
 * HERO ODYSSEY — code-generated WebGL lightning + planet glow + hue slider.
 * ========================================================================== */
const parseFeatures = (raw: string) => list(raw).map((r) => { const [name, value] = r.split("::"); return { name: (name || "").trim(), value: (value || "").trim() }; });
const heroOdyssey: SectionDef = {
  type: "hero-odyssey",
  name: "Hero — Odyssey (Lightning)",
  category: "Hero",
  subcategory: "3D",
  blurb: "WebGL lightning shader, planet glow, live hue slider",
  defaults: {
    eyebrow: "Join us for free world",
    title: "Hero Odyssey",
    subtitle: "Lighting Up The Future",
    description: "Lightning animation is 100% code generated, so feel free to customize it to your liking.",
    cta: "Discover Those Worlds",
    hue: 220,
    features: "React::for base | Tailwind::for styles | Framer-motion::for animations | Shaders::for lightning",
  },
  fields: [
    f.text("eyebrow", "Eyebrow pill"),
    f.text("title", "Title"),
    f.text("subtitle", "Subtitle (gradient)"),
    f.area("description", "Description"),
    f.text("cta", "CTA label"),
    f.range("hue", "Lightning hue", 0, 360, 1, "Style"),
    f.list("features", "Floating features", [{ key: "name", label: "Name" }, { key: "value", label: "Value" }]),
  ],
  Preview: ({ props }) => (
    <HeroOdyssey eyebrow={p(props, "eyebrow")} title={p(props, "title")} subtitle={p(props, "subtitle")} description={p(props, "description")} cta={p(props, "cta")} hue={pn(props, "hue", 220)} features={parseFeatures(p(props, "features"))} />
  ),
  emit: (props) => `<HeroOdyssey eyebrow={${JSON.stringify(p(props, "eyebrow"))}} title={${JSON.stringify(p(props, "title"))}} subtitle={${JSON.stringify(p(props, "subtitle"))}} description={${JSON.stringify(p(props, "description"))}} cta={${JSON.stringify(p(props, "cta"))}} hue={${pn(props, "hue", 220)}} features={${JSON.stringify(parseFeatures(p(props, "features")))}} />`,
};

/* ============================================================================
 * SPLINE HERO — interactive 3D Spline scene (web component) + overlay title.
 * ========================================================================== */
const splineHero: SectionDef = {
  type: "spline-hero",
  name: "3D Spline Hero",
  category: "Hero",
  subcategory: "3D",
  blurb: "Interactive 3D Spline scene with an overlay title",
  defaults: {
    scene: "https://prod.spline.design/PyzDhpQ9E5f1E3MT/scene.splinecode",
    title: "This is interactive 3D robot Whobee",
    subtitle: "Drag to rotate · scroll to explore",
  },
  fields: [
    f.text("scene", "Spline scene URL (.splinecode)"),
    f.area("title", "Title"),
    f.area("subtitle", "Subtitle (optional)"),
  ],
  Preview: ({ props }) => (
    <SplineHero scene={p(props, "scene")} title={p(props, "title")} subtitle={p(props, "subtitle")} />
  ),
  emit: (props) => `<SplineHero scene={${JSON.stringify(p(props, "scene"))}} title={${JSON.stringify(p(props, "title"))}} subtitle={${JSON.stringify(p(props, "subtitle"))}} />`,
};

/* ============================================================================
 * FUTURISTIC HERO — depth-parallax image with a red scan-flow shader + glitch title.
 * ========================================================================== */
const futuristicHero: SectionDef = {
  type: "futuristic-hero",
  name: "Shader Hero — Depth Scan",
  category: "Hero",
  subcategory: "3D",
  blurb: "Depth-parallax image, red scan-flow shader, glitchy word reveal",
  defaults: {
    colorImg: "https://i.postimg.cc/XYwvXN8D/img-4.png",
    depthImg: "https://i.postimg.cc/2SHKQh2q/raw-4.webp",
    title: "Build Your Dreams",
    subtitle: "AI-powered creativity for the next generation.",
    cta: "Scroll to explore",
  },
  fields: [
    f.img("colorImg", "Image (color)"),
    f.img("depthImg", "Depth map (grayscale)"),
    f.text("title", "Title (word reveal)"),
    f.area("subtitle", "Subtitle"),
    f.text("cta", "Scroll label"),
  ],
  Preview: ({ props }) => (
    <FuturisticHero colorImg={p(props, "colorImg")} depthImg={p(props, "depthImg")} title={p(props, "title")} subtitle={p(props, "subtitle")} cta={p(props, "cta")} />
  ),
  emit: (props) => `<FuturisticHero colorImg={${JSON.stringify(p(props, "colorImg"))}} depthImg={${JSON.stringify(p(props, "depthImg"))}} title={${JSON.stringify(p(props, "title"))}} subtitle={${JSON.stringify(p(props, "subtitle"))}} cta={${JSON.stringify(p(props, "cta"))}} />`,
};

/* ============================================================================
 * SHADER LINES HERO — animated radial mosaic-lines WebGL background + title.
 * ========================================================================== */
const shaderLinesHero: SectionDef = {
  type: "shader-lines-hero",
  name: "Shader Hero — Lines",
  category: "Hero",
  subcategory: "3D",
  blurb: "Animated radial mosaic-lines shader background + title",
  defaults: { heading: "Shader Lines", subtitle: "", cta: "" },
  fields: [f.area("heading", "Heading"), f.area("subtitle", "Subtitle (optional)"), f.text("cta", "CTA (optional)")],
  Preview: ({ props }) => (
    <ShaderLinesHero heading={p(props, "heading")} subtitle={p(props, "subtitle")} cta={p(props, "cta")} />
  ),
  emit: (props) => `<ShaderLinesHero heading={${JSON.stringify(p(props, "heading"))}} subtitle={${JSON.stringify(p(props, "subtitle"))}} cta={${JSON.stringify(p(props, "cta"))}} />`,
};

/* ============================================================================
 * EXPAND CARDS GALLERY — hover/tap a card to expand it, others shrink.
 * ========================================================================== */
const EXPAND_IMGS = [
  "photo-1506744038136-46273834b3fb", "photo-1519681393784-d120267933ba", "photo-1441974231531-c6227db76b6e",
  "photo-1470071459604-3b5ec3a7fe05", "photo-1469474968028-56623f02e42e", "photo-1500534314209-a25ddb2bd429",
  "photo-1490481651871-ab68de25d43d", "photo-1441984904996-e0b6ba687e04", "photo-1504384308090-c894fdcc538d",
];
const expandCards: SectionDef = {
  type: "expand-cards",
  name: "Expand Cards Gallery",
  category: "Gallery",
  blurb: "Hover a card to expand it while the others shrink",
  defaults: {
    images: EXPAND_IMGS.map((id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&q=80&w=600&h=800`).join(" | "),
  },
  fields: [f.list("images", "Images", [{ key: "src", label: "Image URL" }])],
  Preview: ({ props, theme }) => (
    <ExpandCards images={list(p(props, "images"))} bg={theme.background} />
  ),
  emit: (props) => `<ExpandCards images={${JSON.stringify(list(p(props, "images")))}} bg="var(--bg)" />`,
};

/* ============================================================================
 * MARKETING HERO VARIATIONS (theme-token, static) — glow-split / stats / bold.
 * ========================================================================== */
const mix = (c: string, pct: number) => `color-mix(in srgb, ${c} ${pct}%, transparent)`;
const rnd = (seed: number) => { const x = Math.sin(seed * 12.9898) * 43758.5453; return x - Math.floor(x); };
const isLightHexLocal = (hex: string) => { const m = (hex || "").replace("#", ""); if (m.length < 6) return true; return 0.2126 * parseInt(m.slice(0, 2), 16) + 0.7152 * parseInt(m.slice(2, 4), 16) + 0.0722 * parseInt(m.slice(4, 6), 16) > 140; };
const heroGlowSplit: SectionDef = {
  type: "hero-glow-split",
  name: "Hero — Glow Split",
  category: "Hero",
  subcategory: "2D",
  blurb: "Two columns, blurred glow blobs, social proof",
  defaults: { badge: "NEW RELEASE", title: "Transform your workflow with intelligent automation", subtitle: "Streamline operations, boost productivity, and scale your business with a platform built for modern teams.", cta1: "Start Free Trial", cta2: "Schedule Demo", socialCount: "10,000+ teams", socialLabel: "already using our platform", glyph: "🚀" },
  fields: [f.text("badge", "Badge"), f.area("title", "Title"), f.area("subtitle", "Subtitle"), f.text("cta1", "Primary CTA"), f.text("cta2", "Secondary CTA"), f.text("socialCount", "Social count"), f.text("socialLabel", "Social label"), f.text("glyph", "Panel glyph/emoji")],
  Preview: ({ props, theme }) => (
    <section className="relative flex min-h-screen w-full items-center justify-center overflow-hidden" style={{ background: theme.background }}>
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute left-1/4 top-1/4 h-96 w-96 rounded-full blur-3xl" style={{ background: mix(theme.primary, 20) }} />
        <div className="absolute bottom-1/4 right-1/4 h-96 w-96 rounded-full blur-3xl" style={{ background: mix("#a855f7", 20) }} />
      </div>
      <div className="relative z-10 mx-auto grid max-w-6xl items-center gap-12 px-6 @[1024px]:grid-cols-2">
        <div className="space-y-6">
          <span className="inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-semibold text-white" style={{ background: theme.primary }}>⚡ {p(props, "badge")}</span>
          <h1 className="text-4xl font-extrabold leading-tight tracking-tight @[768px]:text-6xl" style={{ color: theme.foreground }}>{p(props, "title")}</h1>
          <p className="text-lg" style={{ color: theme.muted }}>{p(props, "subtitle")}</p>
          <div className="flex flex-wrap gap-3">
            <button className="rounded-md px-6 py-3 text-sm font-semibold text-white" style={{ background: theme.primary }}>{p(props, "cta1")}</button>
            <button className="rounded-md px-6 py-3 text-sm font-semibold" style={{ background: mix(theme.foreground, 8), color: theme.foreground }}>{p(props, "cta2")}</button>
          </div>
          <div className="flex items-center gap-4 pt-2">
            <div className="flex -space-x-2">{[0, 1, 2, 3].map((i) => <div key={i} className="h-10 w-10 rounded-full border-2" style={{ background: mix(theme.primary, 25), borderColor: theme.background }} />)}</div>
            <div className="text-sm"><div className="font-semibold" style={{ color: theme.foreground }}>{p(props, "socialCount")}</div><div style={{ color: theme.muted }}>{p(props, "socialLabel")}</div></div>
          </div>
        </div>
        <div className="hidden @[1024px]:block">
          <div className="aspect-square rounded-2xl border p-8" style={{ borderColor: mix(theme.foreground, 12), background: `linear-gradient(135deg, ${mix(theme.primary, 20)}, ${mix("#a855f7", 20)})` }}>
            <div className="flex h-full w-full items-center justify-center rounded-xl text-7xl" style={{ background: mix(theme.background, 50) }}>{p(props, "glyph")}</div>
          </div>
        </div>
      </div>
    </section>
  ),
  emit: (props) => `<section className="relative flex min-h-screen w-full items-center justify-center overflow-hidden" style={{ background: "var(--bg)" }}>
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute left-1/4 top-1/4 h-96 w-96 rounded-full blur-3xl" style={{ background: "color-mix(in srgb, var(--primary) 20%, transparent)" }} />
        <div className="absolute bottom-1/4 right-1/4 h-96 w-96 rounded-full blur-3xl" style={{ background: "color-mix(in srgb, #a855f7 20%, transparent)" }} />
      </div>
      <div className="relative z-10 mx-auto grid max-w-6xl items-center gap-12 px-6 @[1024px]:grid-cols-2">
        <div className="space-y-6">
          <span className="inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-semibold text-white" style={{ background: "var(--primary)" }}>⚡ ${t(p(props, "badge"))}</span>
          <h1 className="text-4xl font-extrabold leading-tight tracking-tight @[768px]:text-6xl ${FG}">${t(p(props, "title"))}</h1>
          <p className="text-lg ${MUTED}">${t(p(props, "subtitle"))}</p>
          <div className="flex flex-wrap gap-3">
            <button onClick={() => console.log("Button Clicked")} className="rounded-md px-6 py-3 text-sm font-semibold text-white" style={{ background: "var(--primary)" }}>${t(p(props, "cta1"))}</button>
            <button onClick={() => console.log("Button Clicked")} className="rounded-md px-6 py-3 text-sm font-semibold ${FG}" style={{ background: "color-mix(in srgb, var(--fg) 8%, transparent)" }}>${t(p(props, "cta2"))}</button>
          </div>
          <div className="flex items-center gap-4 pt-2">
            <div className="flex -space-x-2">{[0, 1, 2, 3].map((i) => <div key={i} className="h-10 w-10 rounded-full border-2" style={{ background: "color-mix(in srgb, var(--primary) 25%, transparent)", borderColor: "var(--bg)" }} />)}</div>
            <div className="text-sm"><div className="font-semibold ${FG}">${t(p(props, "socialCount"))}</div><div className="${MUTED}">${t(p(props, "socialLabel"))}</div></div>
          </div>
        </div>
        <div className="hidden @[1024px]:block">
          <div className="aspect-square rounded-2xl border p-8" style={{ borderColor: "color-mix(in srgb, var(--fg) 12%, transparent)", background: "linear-gradient(135deg, color-mix(in srgb, var(--primary) 20%, transparent), color-mix(in srgb, #a855f7 20%, transparent))" }}>
            <div className="flex h-full w-full items-center justify-center rounded-xl text-7xl" style={{ background: "color-mix(in srgb, var(--bg) 50%, transparent)" }}>${t(p(props, "glyph"))}</div>
          </div>
        </div>
      </div>
    </section>`,
};

const heroStatsSplit: SectionDef = {
  type: "hero-stats-split",
  name: "Hero — Stats Split",
  category: "Hero",
  subcategory: "2D",
  blurb: "Copy on the left, 2×2 metric cards on the right",
  defaults: { badge: "Launch Week Special", title: "Ship products\nyour customers love", subtitle: "Build, iterate, and scale with confidence. The tools and insights to create exceptional user experiences.", cta1: "Start Building", cta2: "View Pricing", stats: "25K+::Active Users | 50K+::Projects | 75K+::Deploys | 100K+::API Calls" },
  fields: [f.text("badge", "Badge"), f.area("title", "Title (line breaks)"), f.area("subtitle", "Subtitle"), f.text("cta1", "Primary CTA"), f.text("cta2", "Secondary CTA"), f.list("stats", "Stat cards", [{ key: "value", label: "Value" }, { key: "label", label: "Label" }])],
  Preview: ({ props, theme }) => {
    const stats = list(p(props, "stats")).map((r) => r.split("::"));
    return (
      <section className="relative flex min-h-screen w-full items-center justify-center overflow-hidden" style={{ background: theme.background }}>
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-12 px-6 @[1024px]:flex-row">
          <div className="flex-1 space-y-6">
            <span className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm font-medium" style={{ borderColor: mix(theme.primary, 30), background: mix(theme.primary, 10), color: theme.primary }}>🚀 {p(props, "badge")}</span>
            <h1 className="text-4xl font-bold tracking-tight @[768px]:text-6xl" style={{ color: theme.foreground, whiteSpace: "pre-line" }}>{p(props, "title")}</h1>
            <p className="max-w-xl text-lg" style={{ color: theme.muted }}>{p(props, "subtitle")}</p>
            <div className="flex flex-wrap gap-3">
              <button className="rounded-md px-8 py-3 text-sm font-semibold text-white" style={{ background: theme.primary }}>{p(props, "cta1")} →</button>
              <button className="rounded-md border px-8 py-3 text-sm font-semibold" style={{ borderColor: mix(theme.foreground, 15), color: theme.foreground }}>{p(props, "cta2")}</button>
            </div>
          </div>
          <div className="grid flex-1 grid-cols-2 gap-4">
            {stats.map(([v, l], i) => (
              <div key={i} className="flex aspect-square items-center justify-center rounded-2xl border p-6 text-center" style={{ borderColor: mix(theme.foreground, 12), background: `linear-gradient(135deg, ${mix(theme.primary, 10)}, ${mix("#a855f7", 10)})` }}>
                <div><div className="mb-2 text-3xl font-bold" style={{ color: theme.foreground }}>{v}</div><div className="text-sm" style={{ color: theme.muted }}>{l}</div></div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  },
  emit: (props) => {
    const stats = list(p(props, "stats")).map((r) => r.split("::"));
    const cards = stats.map(([v, l]) => `<div className="flex aspect-square items-center justify-center rounded-2xl border p-6 text-center" style={{ borderColor: "color-mix(in srgb, var(--fg) 12%, transparent)", background: "linear-gradient(135deg, color-mix(in srgb, var(--primary) 10%, transparent), color-mix(in srgb, #a855f7 10%, transparent))" }}><div><div className="mb-2 text-3xl font-bold ${FG}">${t(v || "")}</div><div className="text-sm ${MUTED}">${t(l || "")}</div></div></div>`).join("\n            ");
    return `<section className="relative flex min-h-screen w-full items-center justify-center overflow-hidden" style={{ background: "var(--bg)" }}>
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-12 px-6 @[1024px]:flex-row">
        <div className="flex-1 space-y-6">
          <span className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm font-medium" style={{ borderColor: "color-mix(in srgb, var(--primary) 30%, transparent)", background: "color-mix(in srgb, var(--primary) 10%, transparent)", color: "var(--primary)" }}>🚀 ${t(p(props, "badge"))}</span>
          <h1 className="text-4xl font-bold tracking-tight @[768px]:text-6xl ${FG}" style={{ whiteSpace: "pre-line" }}>${t(p(props, "title"))}</h1>
          <p className="max-w-xl text-lg ${MUTED}">${t(p(props, "subtitle"))}</p>
          <div className="flex flex-wrap gap-3">
            <button onClick={() => console.log("Button Clicked")} className="rounded-md px-8 py-3 text-sm font-semibold text-white" style={{ background: "var(--primary)" }}>${t(p(props, "cta1") + " →")}</button>
            <button onClick={() => console.log("Button Clicked")} className="rounded-md border px-8 py-3 text-sm font-semibold ${FG}" style={{ borderColor: "color-mix(in srgb, var(--fg) 15%, transparent)" }}>${t(p(props, "cta2"))}</button>
          </div>
        </div>
        <div className="grid flex-1 grid-cols-2 gap-4">
            ${cards}
        </div>
      </div>
    </section>`;
  },
};

const heroBold: SectionDef = {
  type: "hero-bold",
  name: "Hero — Bold Statement",
  category: "Hero",
  subcategory: "2D",
  blurb: "Huge centered wordmark, floating dots, stat bar",
  defaults: { line1: "NEXT-GEN", line2: "PLATFORM", subtitle: "Experience the future of productivity with a revolutionary platform built for ambitious teams.", cta1: "Join Waitlist", cta2: "Watch Video", stats: "500K+::Users | 99.9%::Uptime | 24/7::Support" },
  fields: [f.text("line1", "Line 1"), f.text("line2", "Line 2 (accent)"), f.area("subtitle", "Subtitle"), f.text("cta1", "Primary CTA"), f.text("cta2", "Secondary CTA"), f.list("stats", "Stat bar", [{ key: "value", label: "Value" }, { key: "label", label: "Label" }])],
  Preview: ({ props, theme }) => {
    const stats = list(p(props, "stats")).map((r) => r.split("::"));
    return (
      <section className="relative flex min-h-screen w-full items-center justify-center overflow-hidden" style={{ background: `linear-gradient(135deg, ${theme.background}, ${mix(theme.primary, 8)}, ${theme.background})` }}>
        <div className="pointer-events-none absolute inset-0">{Array.from({ length: 20 }).map((_, i) => <div key={i} className="absolute h-2 w-2 animate-pulse rounded-full" style={{ left: `${(rnd(i) * 100).toFixed(1)}%`, top: `${(rnd(i + 50) * 100).toFixed(1)}%`, background: mix(theme.primary, 25) }} />)}</div>
        <div className="relative z-10 mx-auto max-w-4xl space-y-10 px-6 text-center">
          <h1 className="text-5xl font-black tracking-tighter @[768px]:text-8xl" style={{ color: theme.foreground }}>{p(props, "line1")}<span className="block" style={{ color: theme.primary }}>{p(props, "line2")}</span></h1>
          <p className="mx-auto max-w-2xl text-xl font-light @[768px]:text-2xl" style={{ color: theme.muted }}>{p(props, "subtitle")}</p>
          <div className="flex flex-col justify-center gap-4 @[640px]:flex-row">
            <button className="rounded-full px-10 py-4 text-lg font-semibold text-white" style={{ background: theme.primary }}>{p(props, "cta1")}</button>
            <button className="rounded-full border px-10 py-4 text-lg font-semibold" style={{ borderColor: mix(theme.foreground, 20), color: theme.foreground }}>▶ {p(props, "cta2")}</button>
          </div>
          <div className="inline-flex items-center gap-8 rounded-full border px-8 py-4" style={{ borderColor: mix(theme.foreground, 12), background: mix(theme.background, 50) }}>
            {stats.map(([v, l], i) => <div key={i} className="flex items-center gap-8">{i > 0 && <span className="h-8 w-px" style={{ background: mix(theme.foreground, 15) }} />}<div className="text-center"><div className="text-2xl font-bold" style={{ color: theme.foreground }}>{v}</div><div className="text-xs" style={{ color: theme.muted }}>{l}</div></div></div>)}
          </div>
        </div>
      </section>
    );
  },
  emit: (props) => {
    const stats = list(p(props, "stats")).map((r) => r.split("::"));
    const dots = Array.from({ length: 20 }).map((_, i) => `<div className="absolute h-2 w-2 animate-pulse rounded-full" style={{ left: "${(rnd(i) * 100).toFixed(1)}%", top: "${(rnd(i + 50) * 100).toFixed(1)}%", background: "color-mix(in srgb, var(--primary) 25%, transparent)" }} />`).join("");
    const bar = stats.map(([v, l], i) => `<div className="flex items-center gap-8">${i > 0 ? `<span className="h-8 w-px" style={{ background: "color-mix(in srgb, var(--fg) 15%, transparent)" }} />` : ""}<div className="text-center"><div className="text-2xl font-bold ${FG}">${t(v || "")}</div><div className="text-xs ${MUTED}">${t(l || "")}</div></div></div>`).join("");
    return `<section className="relative flex min-h-screen w-full items-center justify-center overflow-hidden" style={{ background: "linear-gradient(135deg, var(--bg), color-mix(in srgb, var(--primary) 8%, transparent), var(--bg))" }}>
      <div className="pointer-events-none absolute inset-0">${dots}</div>
      <div className="relative z-10 mx-auto max-w-4xl space-y-10 px-6 text-center">
        <h1 className="text-5xl font-black tracking-tighter @[768px]:text-8xl ${FG}">${t(p(props, "line1"))}<span className="block" style={{ color: "var(--primary)" }}>${t(p(props, "line2"))}</span></h1>
        <p className="mx-auto max-w-2xl text-xl font-light @[768px]:text-2xl ${MUTED}">${t(p(props, "subtitle"))}</p>
        <div className="flex flex-col justify-center gap-4 @[640px]:flex-row">
          <button onClick={() => console.log("Button Clicked")} className="rounded-full px-10 py-4 text-lg font-semibold text-white" style={{ background: "var(--primary)" }}>${t(p(props, "cta1"))}</button>
          <button onClick={() => console.log("Button Clicked")} className="rounded-full border px-10 py-4 text-lg font-semibold ${FG}" style={{ borderColor: "color-mix(in srgb, var(--fg) 20%, transparent)" }}>${t("▶ " + p(props, "cta2"))}</button>
        </div>
        <div className="inline-flex items-center gap-8 rounded-full border px-8 py-4" style={{ borderColor: "color-mix(in srgb, var(--fg) 12%, transparent)", background: "color-mix(in srgb, var(--bg) 50%, transparent)" }}>
          ${bar}
        </div>
      </div>
    </section>`;
  },
};

/* ============================================================================
 * MID / FOOTER SECTIONS (themed after the reference prompts)
 * ========================================================================== */
const ANTON = '"Anton", system-ui, sans-serif';
const footerMega: SectionDef = {
  type: "footer-mega",
  name: "Footer — Mega Type",
  category: "Call To Action",
  blurb: "Oversized brand wordmark + link columns + fine print",
  defaults: { brand: "TOONHUB", tagline: "Collectible 3D figurines, shipped worldwide.", links: "Work | About | Blog | Contact", email: "studio@toonhub.com", copyright: "© 2026 TOONHUB. All rights reserved." },
  fields: [f.text("brand", "Brand"), f.area("tagline", "Tagline"), f.list("links", "Links", [{ key: "label", label: "Link" }]), f.text("email", "Email"), f.text("copyright", "Copyright")],
  Preview: ({ props, theme }) => (
    <footer className="w-full px-6 pt-16 pb-8 @[768px]:px-12" style={{ background: theme.background, color: theme.foreground }}>
      <div className="mx-auto max-w-[1400px]">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <a href={`mailto:${p(props, "email")}`} className="text-sm font-semibold underline underline-offset-4" style={{ color: theme.muted }}>{p(props, "email")}</a>
          <div className="flex flex-wrap gap-x-8 gap-y-2">{list(p(props, "links")).map((l, i) => <a key={i} href="#" className="text-sm font-semibold uppercase tracking-wide hover:opacity-60" style={{ color: theme.foreground }}>{l}</a>)}</div>
        </div>
        <p className="mt-8 max-w-md text-sm" style={{ color: theme.muted }}>{p(props, "tagline")}</p>
        <div className="mt-6 select-none leading-[0.8]" style={{ fontFamily: ANTON, fontSize: "clamp(64px,18vw,260px)", letterSpacing: "-0.03em", color: theme.foreground }}>{p(props, "brand")}</div>
        <div className="mt-6 border-t pt-5 text-xs" style={{ borderColor: `${theme.foreground}22`, color: theme.muted }}>{p(props, "copyright")}</div>
      </div>
    </footer>
  ),
  emit: (props) => `<footer className="w-full px-6 pt-16 pb-8 @[768px]:px-12" style={{ background: "var(--bg)", color: "var(--fg)" }}>
      <div className="mx-auto max-w-[1400px]">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <a href=${JSON.stringify(`mailto:${p(props, "email")}`)} className="text-sm font-semibold underline underline-offset-4 ${MUTED}">${t(p(props, "email"))}</a>
          <div className="flex flex-wrap gap-x-8 gap-y-2">${list(p(props, "links")).map((l) => `<a href="#" className="text-sm font-semibold uppercase tracking-wide hover:opacity-60 ${FG}">${t(l)}</a>`).join("")}</div>
        </div>
        <p className="mt-8 max-w-md text-sm ${MUTED}">${t(p(props, "tagline"))}</p>
        <div className="mt-6 select-none leading-[0.8] ${FG}" style={{ fontFamily: ${JSON.stringify(ANTON)}, fontSize: "clamp(64px,18vw,260px)", letterSpacing: "-0.03em" }}>${t(p(props, "brand"))}</div>
        <div className="mt-6 border-t pt-5 text-xs ${MUTED}" style={{ borderColor: "color-mix(in srgb, var(--fg) 13%, transparent)" }}>${t(p(props, "copyright"))}</div>
      </div>
    </footer>`,
};

const REVIEW_IMGS = ["photo-1506794778202-cad84cf45f1d", "photo-1507003211169-0a1dd7228f2d", "photo-1534528741775-53994a69daeb", "photo-1539571696357-5a69c17a67c6", "photo-1524504388940-b1c1722653e1"];
const parseReviews = (raw: string) => list(raw).map((row) => {
  const [name, affiliation, quote, imageSrc, thumbnailSrc] = row.split("::");
  return { name: (name || "").trim(), affiliation: (affiliation || "").trim(), quote: (quote || "").trim(), imageSrc: (imageSrc || "").trim(), thumbnailSrc: (thumbnailSrc || imageSrc || "").trim() };
});
const testimonialSlider: SectionDef = {
  type: "testimonial-slider",
  name: "Testimonial — Slider",
  category: "Testimonials",
  blurb: "Animated slider with portrait, quote & thumbnail nav",
  defaults: {
    reviews: [
      `Ashley Right::Pinterest::Professionals in their craft! All products were super amazing with strong attention to details and overall vibe.::https://images.unsplash.com/${REVIEW_IMGS[0]}?w=400&h=600&fit=crop&q=80`,
      `Jacob Jose::New York Times::Unlimited, instant access to hundreds of premium quality resources created by designers for designers.::https://images.unsplash.com/${REVIEW_IMGS[1]}?w=400&h=600&fit=crop&q=80`,
      `Elara Sands::Behance::The attention to detail is immaculate. Every component feels polished and ready for production.::https://images.unsplash.com/${REVIEW_IMGS[2]}?w=400&h=600&fit=crop&q=80`,
      `Marcus Cole::Dribbble::A true time-saver. I can focus on my core logic instead of pixel-pushing. Highly recommended.::https://images.unsplash.com/${REVIEW_IMGS[3]}?w=400&h=600&fit=crop&q=80`,
      `Serena V.::Figma::This is the design system I have been waiting for. It's flexible, accessible, and beautiful.::https://images.unsplash.com/${REVIEW_IMGS[4]}?w=400&h=600&fit=crop&q=80`,
    ].join(" | "),
  },
  fields: [
    f.list("reviews", "Reviews", [
      { key: "name", label: "Name" },
      { key: "affiliation", label: "Affiliation" },
      { key: "quote", label: "Quote", multiline: true },
      { key: "imageSrc", label: "Portrait URL" },
      { key: "thumbnailSrc", label: "Thumbnail URL" },
    ]),
  ],
  Preview: ({ props, theme }) => (
    <TestimonialSlider reviews={parseReviews(p(props, "reviews"))} bg={theme.background} fg={theme.foreground} muted={theme.muted} primary={theme.primary} />
  ),
  emit: (props) => `<TestimonialSlider reviews={${JSON.stringify(parseReviews(p(props, "reviews")))}} bg="var(--bg)" fg="var(--fg)" muted="var(--muted)" primary="var(--primary)" />`,
};

const SOCIAL_SVG: Record<string, string> = {
  facebook: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>',
  twitter: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z"/></svg>',
  instagram: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2" width="20" height="20" rx="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>',
  linkedin: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/></svg>',
};
const LOGO_SVG = '<svg width="24" height="24" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="32" stroke-linecap="round" stroke-linejoin="round"><line x1="208" y1="128" x2="128" y2="208"/><line x1="192" y1="40" x2="40" y2="192"/></svg>';
const footerStacked: SectionDef = {
  type: "footer-stacked",
  name: "Footer — Stacked Circular",
  category: "Call To Action",
  blurb: "Centered logo badge, nav, socials & newsletter",
  defaults: { nav: "Home | About | Services | Products | Contact", subscribe: "Subscribe", placeholder: "Enter your email", copyright: "© 2026 Your Company. All rights reserved." },
  fields: [
    f.list("nav", "Nav links", [{ key: "label", label: "Link" }]),
    f.text("placeholder", "Email placeholder"),
    f.text("subscribe", "Subscribe button"),
    f.text("copyright", "Copyright"),
  ],
  Preview: ({ props, theme }) => (
    <footer className="w-full py-12" style={{ background: theme.background, color: theme.foreground }}>
      <div className="mx-auto flex max-w-4xl flex-col items-center px-4 text-center">
        <div className="mb-8 grid h-20 w-20 place-items-center rounded-full" style={{ background: mix(theme.primary, 12), color: theme.primary }} dangerouslySetInnerHTML={{ __html: LOGO_SVG }} />
        <nav className="mb-8 flex flex-wrap justify-center gap-6">{list(p(props, "nav")).map((l, i) => <a key={i} href="#" className="hover:opacity-70" style={{ color: theme.foreground }}>{l}</a>)}</nav>
        <div className="mb-8 flex gap-4">
          {["facebook", "twitter", "instagram", "linkedin"].map((s) => <a key={s} href="#" className="grid h-9 w-9 place-items-center rounded-full border transition-colors" style={{ borderColor: mix(theme.foreground, 20), color: theme.foreground }} dangerouslySetInnerHTML={{ __html: SOCIAL_SVG[s] }} />)}
        </div>
        <form className="mb-8 flex w-full max-w-md gap-2" onSubmit={(e) => e.preventDefault()}>
          <input type="email" placeholder={p(props, "placeholder")} className="flex-grow rounded-full border px-4 py-2 text-sm outline-none" style={{ borderColor: mix(theme.foreground, 20), background: "transparent", color: theme.foreground }} />
          <button type="submit" className="rounded-full px-5 py-2 text-sm font-semibold text-white" style={{ background: theme.primary }}>{p(props, "subscribe")}</button>
        </form>
        <p className="text-sm" style={{ color: theme.muted }}>{p(props, "copyright")}</p>
      </div>
    </footer>
  ),
  emit: (props) => `<footer className="w-full py-12" style={{ background: "var(--bg)", color: "var(--fg)" }}>
      <div className="mx-auto flex max-w-4xl flex-col items-center px-4 text-center">
        <div className="mb-8 grid h-20 w-20 place-items-center rounded-full" style={{ background: "color-mix(in srgb, var(--primary) 12%, transparent)", color: "var(--primary)" }} dangerouslySetInnerHTML={{ __html: ${JSON.stringify(LOGO_SVG)} }} />
        <nav className="mb-8 flex flex-wrap justify-center gap-6">${list(p(props, "nav")).map((l) => `<a href="#" className="hover:opacity-70 ${FG}">${t(l)}</a>`).join("")}</nav>
        <div className="mb-8 flex gap-4">
          ${["facebook", "twitter", "instagram", "linkedin"].map((s) => `<a href="#" className="grid h-9 w-9 place-items-center rounded-full border transition-colors ${FG}" style={{ borderColor: "color-mix(in srgb, var(--fg) 20%, transparent)" }} dangerouslySetInnerHTML={{ __html: ${JSON.stringify(SOCIAL_SVG[s])} }} />`).join("")}
        </div>
        <form className="mb-8 flex w-full max-w-md gap-2">
          <input type="email" placeholder=${JSON.stringify(p(props, "placeholder"))} className="flex-grow rounded-full border px-4 py-2 text-sm outline-none ${FG}" style={{ borderColor: "color-mix(in srgb, var(--fg) 20%, transparent)", background: "transparent" }} />
          <button type="submit" className="rounded-full px-5 py-2 text-sm font-semibold text-white" style={{ background: "var(--primary)" }}>${t(p(props, "subscribe"))}</button>
        </form>
        <p className="text-sm ${MUTED}">${t(p(props, "copyright"))}</p>
      </div>
    </footer>`,
};

const testimonialSpotlight: SectionDef = {
  type: "testimonial-spotlight",
  name: "Testimonial — Spotlight",
  category: "Testimonials",
  blurb: "One large serif quote, centered",
  defaults: { quote: "This is the most beautiful builder I have ever shipped with. Our launch felt effortless.", author: "Alex Rivera", role: "CTO, Vertex Studio" },
  fields: [f.area("quote", "Quote"), f.text("author", "Author"), f.text("role", "Role")],
  Preview: ({ props, theme }) => (
    <section className="flex min-h-[70vh] w-full items-center justify-center px-6 py-24 text-center" style={{ background: theme.background }}>
      <div className="mx-auto max-w-4xl">
        <p className="text-3xl @[768px]:text-5xl" style={{ fontFamily: "'Playfair Display', Georgia, serif", fontStyle: "italic", lineHeight: 1.2, color: theme.foreground }}>“{p(props, "quote")}”</p>
        <div className="mt-8 text-sm font-semibold uppercase tracking-widest" style={{ color: theme.primary }}>{p(props, "author")}</div>
        <div className="text-sm" style={{ color: theme.muted }}>{p(props, "role")}</div>
      </div>
    </section>
  ),
  emit: (props) => `<section className="flex min-h-[70vh] w-full items-center justify-center px-6 py-24 text-center" style={{ background: "var(--bg)" }}>
      <div className="mx-auto max-w-4xl">
        <p className="text-3xl @[768px]:text-5xl ${FG}" style={{ fontFamily: "'Playfair Display', Georgia, serif", fontStyle: "italic", lineHeight: 1.2 }}>${t("“" + p(props, "quote") + "”")}</p>
        <div className="mt-8 text-sm font-semibold uppercase tracking-widest" style={{ color: "var(--primary)" }}>${t(p(props, "author"))}</div>
        <div className="text-sm ${MUTED}">${t(p(props, "role"))}</div>
      </div>
    </section>`,
};

/* ============================================================================
 * TESTIMONIAL — SCATTERED CARDS (rotated absolute cards on desktop, stack on mobile)
 * ========================================================================== */
const parseTestimonialCards = (raw: string) =>
  list(raw).map((row) => {
    const [name, handle, quote, avatar, link] = row.split("::");
    return { name: (name || "").trim(), handle: (handle || "").trim(), quote: (quote || "").trim(), avatar: (avatar || "").trim(), link: (link || "#").trim() };
  });
// Deterministic scatter layout, cycled by index so any card count looks good.
const SCATTER_SLOTS: { style: Record<string, string>; rot: number; z: number }[] = [
  { style: { right: "5%", top: "2%" }, rot: 8, z: 4 },
  { style: { right: "26%", top: "14%" }, rot: -5, z: 3 },
  { style: { left: "4%", top: "8%" }, rot: 3, z: 2 },
  { style: { left: "19%", top: "40%" }, rot: -8, z: 1 },
  { style: { right: "14%", top: "48%" }, rot: 6, z: 2 },
  { style: { left: "35%", top: "60%" }, rot: -3, z: 3 },
];
const testimonialScatter: SectionDef = {
  type: "testimonial-scatter",
  name: "Testimonial — Scattered Cards",
  category: "Testimonials",
  blurb: "Rotated, overlapping quote cards (stacks on mobile)",
  defaults: {
    headline: "Loved by builders, trusted by teams",
    subheadline: "Join thousands who've made it their daily driver for visual communication.",
    items: [
      "Olivia::@olivialawson::Whew that UI is so polished and crispy. Between the open source code, self hosted vids, editing features and price point — this is going to give the big names some real competition.::https://i.pravatar.cc/96?img=47::#",
      "Abdul::@NerdyProgramme2::Hands down the best screen recorder I've ever used. The instant sharing feature saves me so much time. Highly recommend it!::https://i.pravatar.cc/96?img=12::#",
      "Bilal Budhani::@BilalBudhani::Just discovered this and I'm impressed! Clean UI, fast recording, and the fact that it's open source makes it even better.::https://i.pravatar.cc/96?img=33::#",
      "Greg::@Greg__LD::Finally a tool that respects my privacy and gives me full control over my data. Exactly what I needed.::https://i.pravatar.cc/96?img=15::#",
      "evening kid::@eveningkid::The Studio Mode is a game changer. Editing locally before sharing is so valuable for creating polished content.::https://i.pravatar.cc/96?img=8::#",
      "Hrushi::@BorhadeHrushi::The AI features are surprisingly useful. Auto-generated titles and transcriptions save me tons of time on every recording.::https://i.pravatar.cc/96?img=51::#",
    ].join(" | "),
  },
  fields: [
    f.text("headline", "Headline"),
    f.area("subheadline", "Subheadline"),
    f.list("items", "Testimonials", [
      { key: "name", label: "Name" },
      { key: "handle", label: "Handle" },
      { key: "quote", label: "Quote", multiline: true },
      { key: "avatar", label: "Avatar URL" },
      { key: "link", label: "Link" },
    ]),
  ],
  Preview: ({ props, theme }) => {
    const items = parseTestimonialCards(p(props, "items"));
    const cardStyle = { background: theme.background, borderColor: mix(theme.foreground, 12) };
    const Body = ({ it }: { it: ReturnType<typeof parseTestimonialCards>[number] }) => (
      <>
        <div className="mb-4 flex items-center">
          <img src={it.avatar} alt={it.name} className="mr-3 h-12 w-12 rounded-full border-2 object-cover" style={{ borderColor: mix(theme.foreground, 10) }} />
          <div>
            <h4 className="text-lg font-semibold" style={{ color: theme.foreground }}>{it.name}</h4>
            <p className="text-sm" style={{ color: theme.muted }}>{it.handle}</p>
          </div>
        </div>
        <p className="text-sm leading-relaxed" style={{ color: theme.muted }}>{it.quote}</p>
      </>
    );
    return (
      <section className="w-full py-24 @[768px]:py-32" style={{ background: theme.background }}>
        <div className="mx-auto w-full max-w-[1200px] px-5">
          <div className="mb-16 px-5 text-center">
            <h2 className="mx-auto mb-3 text-4xl font-medium" style={{ color: theme.foreground }}>{p(props, "headline")}</h2>
            <p className="mx-auto max-w-[400px] text-lg leading-relaxed" style={{ color: theme.muted }}>{p(props, "subheadline")}</p>
          </div>
          {/* desktop scatter */}
          <div className="relative hidden min-h-[600px] w-full py-10 @[768px]:block">
            {items.map((it, i) => {
              const s = SCATTER_SLOTS[i % SCATTER_SLOTS.length];
              return (
                <a key={i} href={it.link} target="_blank" rel="noopener noreferrer" className="absolute w-full max-w-[300px] rounded-xl border p-6 shadow-lg transition-shadow hover:shadow-2xl" style={{ ...s.style, transform: `rotate(${s.rot}deg)`, zIndex: s.z, ...cardStyle }}>
                  <Body it={it} />
                </a>
              );
            })}
          </div>
          {/* mobile stack */}
          <div className="flex flex-col gap-4 px-5 @[768px]:hidden">
            {items.map((it, i) => (
              <a key={i} href={it.link} target="_blank" rel="noopener noreferrer" className="rounded-xl border p-6 shadow-lg transition-shadow hover:shadow-xl" style={cardStyle}>
                <Body it={it} />
              </a>
            ))}
          </div>
        </div>
      </section>
    );
  },
  emit: (props) => {
    const items = parseTestimonialCards(p(props, "items"));
    const inner = (it: ReturnType<typeof parseTestimonialCards>[number]) => `<div className="mb-4 flex items-center">
          <img src=${JSON.stringify(it.avatar)} alt=${JSON.stringify(it.name)} className="mr-3 h-12 w-12 rounded-full border-2 object-cover" style={{ borderColor: "color-mix(in srgb, var(--fg) 10%, transparent)" }} />
          <div>
            <h4 className="text-lg font-semibold text-[var(--fg)]">${t(it.name)}</h4>
            <p className="text-sm text-[var(--muted)]">${t(it.handle)}</p>
          </div>
        </div>
        <p className="text-sm leading-relaxed text-[var(--muted)]">${t(it.quote)}</p>`;
    const desktop = items
      .map((it, i) => {
        const s = SCATTER_SLOTS[i % SCATTER_SLOTS.length];
        const pos = Object.entries(s.style).map(([k, v]) => `${k}: ${JSON.stringify(v)}`).join(", ");
        return `<a href=${JSON.stringify(it.link)} target="_blank" rel="noopener noreferrer" className="absolute w-full max-w-[300px] rounded-xl border p-6 shadow-lg transition-shadow hover:shadow-2xl" style={{ ${pos}, transform: "rotate(${s.rot}deg)", zIndex: ${s.z}, background: "var(--bg)", borderColor: "color-mix(in srgb, var(--fg) 12%, transparent)" }}>
        ${inner(it)}
      </a>`;
      })
      .join("\n      ");
    const mobile = items
      .map(
        (it) => `<a href=${JSON.stringify(it.link)} target="_blank" rel="noopener noreferrer" className="rounded-xl border p-6 shadow-lg transition-shadow hover:shadow-xl" style={{ background: "var(--bg)", borderColor: "color-mix(in srgb, var(--fg) 12%, transparent)" }}>
        ${inner(it)}
      </a>`
      )
      .join("\n      ");
    return `<section className="w-full py-24 @[768px]:py-32" style={{ background: "var(--bg)" }}>
      <div className="mx-auto w-full max-w-[1200px] px-5">
        <div className="mb-16 px-5 text-center">
          <h2 className="mx-auto mb-3 text-4xl font-medium text-[var(--fg)]">${t(p(props, "headline"))}</h2>
          <p className="mx-auto max-w-[400px] text-lg leading-relaxed text-[var(--muted)]">${t(p(props, "subheadline"))}</p>
        </div>
        <div className="relative hidden min-h-[600px] w-full py-10 @[768px]:block">
        ${desktop}
        </div>
        <div className="flex flex-col gap-4 px-5 @[768px]:hidden">
        ${mobile}
        </div>
      </div>
    </section>`;
  },
};

const contactBand: SectionDef = {
  type: "contact-band",
  saas: true,
  name: "Contact — Details Band",
  category: "Contact",
  blurb: "Email, socials & a booking CTA",
  defaults: { heading: "Let's build something great.", email: "hello@studio.com", socials: "Instagram | Behance | Dribbble | LinkedIn", cta: "Book a call" },
  fields: [f.area("heading", "Heading"), f.text("email", "Email"), f.list("socials", "Socials", [{ key: "label", label: "Network" }]), f.text("cta", "CTA")],
  Preview: ({ props, theme }) => (
    <section className="w-full px-6 py-20 @[768px]:px-12" style={{ background: theme.background, color: theme.foreground }}>
      <div className="mx-auto flex max-w-[1200px] flex-col gap-8 @[768px]:flex-row @[768px]:items-end @[768px]:justify-between">
        <h2 className="max-w-xl text-3xl font-bold tracking-tight @[768px]:text-5xl" style={{ color: theme.foreground }}>{p(props, "heading")}</h2>
        <div className="flex flex-col items-start gap-4">
          <a href={`mailto:${p(props, "email")}`} className="text-xl font-semibold underline underline-offset-4 @[768px]:text-2xl" style={{ color: theme.foreground }}>{p(props, "email")}</a>
          <div className="flex flex-wrap gap-4">{list(p(props, "socials")).map((s, i) => <a key={i} href="#" className="text-sm underline underline-offset-2" style={{ color: theme.muted }}>{s}</a>)}</div>
          <button className="rounded-full px-7 py-3.5 text-sm font-semibold text-white transition-transform hover:scale-105" style={{ background: theme.primary }}>{p(props, "cta")}</button>
        </div>
      </div>
    </section>
  ),
  emit: (props) => `<section className="w-full px-6 py-20 @[768px]:px-12" style={{ background: "var(--bg)", color: "var(--fg)" }}>
      <div className="mx-auto flex max-w-[1200px] flex-col gap-8 @[768px]:flex-row @[768px]:items-end @[768px]:justify-between">
        <h2 className="max-w-xl text-3xl font-bold tracking-tight @[768px]:text-5xl ${FG}">${t(p(props, "heading"))}</h2>
        <div className="flex flex-col items-start gap-4">
          <a href=${JSON.stringify(`mailto:${p(props, "email")}`)} className="text-xl font-semibold underline underline-offset-4 @[768px]:text-2xl ${FG}">${t(p(props, "email"))}</a>
          <div className="flex flex-wrap gap-4">${list(p(props, "socials")).map((s) => `<a href="#" className="text-sm underline underline-offset-2 ${MUTED}">${t(s)}</a>`).join("")}</div>
          <button onClick={() => console.log("Button Clicked")} className="rounded-full px-7 py-3.5 text-sm font-semibold text-white transition-transform hover:scale-105" style={{ background: "var(--primary)" }}>${t(p(props, "cta"))}</button>
        </div>
      </div>
    </section>`,
};

/* ============================================================================
 * SCATTER GALLERY — scattered image grid; cards scale in/out on scroll.
 * Uses CSS scroll-driven animations (animation-timeline: view()) so it works
 * identically in the editor preview and the exported static site (no JS).
 * ========================================================================== */
const SCATTER_CSS = ".sg-card{transform:scale(1);will-change:transform}@supports (animation-timeline:view()){.sg-card{animation:sg-pop linear both;animation-timeline:view();animation-range:entry 0% exit 100%}}@keyframes sg-pop{0%{transform:scale(0)}24%,76%{transform:scale(1)}100%{transform:scale(0)}}@media (prefers-reduced-motion:reduce){.sg-card{animation:none!important;transform:scale(1)}}";
/** Sparse layout: returns a flat list of cells (image index, or -1 for a spacer). */
function scatterCells(count: number, cols: number): number[] {
  const cells: number[] = []; let img = 0, r = 0;
  while (img < count && r < 60) {
    const row = new Array(cols).fill(-1);
    const a = (r * 2 + (r % 2)) % cols;
    row[a] = img++;
    if (img < count && r % 3 === 0) { let b = (a + 2) % cols; if (b === a) b = (a + 1) % cols; row[b] = img++; }
    cells.push(...row); r++;
  }
  return cells;
}
const scatterGallery: SectionDef = {
  type: "scatter-gallery",
  saas: true,
  name: "Scatter Gallery",
  category: "Gallery",
  blurb: "Scattered images that scale in/out as you scroll",
  defaults: {
    title: "",
    images: [
      "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260629_104530_521b2f85-c0f3-4d0e-9704-b578315b4cb9.png&w=1920&q=85",
      "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260629_103711_76ccdb8b-5043-4f47-9c54-4379713393ea.png&w=1920&q=85",
      "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260629_103728_394f6a1b-85e2-4386-a4f6-408472a0a5b7.png&w=1920&q=85",
      "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260629_103748_b2215dc8-a3a7-470d-b19a-5b87fa7d0c37.png&w=1920&q=85",
      "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260629_103808_013583d0-3386-4547-9832-37c7d8edb3ac.png&w=1920&q=85",
      "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260629_103937_a0c49d0a-33eb-4ead-aea6-c1baf241acbc.png&w=1920&q=85",
    ].join(" | "),
  },
  fields: [
    f.text("title", "Heading (optional)"),
    f.list("images", "Images", [{ key: "url", label: "Image URL" }]),
  ],
  Preview: ({ props, theme }) => {
    void theme;
    const imgs = list(p(props, "images"));
    const cols = 4;
    const cells = scatterCells(imgs.length, cols);
    return (
      <section className="relative w-full bg-black px-2 py-16 @[640px]:px-4" style={{ fontFamily: IT }}>
        <style>{SCATTER_CSS}</style>
        {p(props, "title") && <h2 className="mb-10 px-4 text-center text-3xl font-semibold uppercase text-white" style={{ letterSpacing: "-0.04em" }}>{p(props, "title")}</h2>}
        <div className="grid grid-cols-2 gap-2 @[640px]:grid-cols-3 @[1024px]:grid-cols-4 @[640px]:gap-4">
          {cells.map((idx, i) => idx < 0
            ? <div key={i} className="hidden @[640px]:block" style={{ aspectRatio: "2/3" }} />
            : <div key={i} className="sg-card overflow-hidden rounded-lg" style={{ aspectRatio: "2/3", transformOrigin: (i % cols) < cols / 2 ? "right bottom" : "left bottom" }}>
                <img src={imgs[idx]} alt="" loading="lazy" className="h-full w-full object-cover" />
              </div>)}
        </div>
      </section>
    );
  },
  emit: (props) => {
    const imgs = list(p(props, "images"));
    const cols = 4;
    const cells = scatterCells(imgs.length, cols);
    const items = cells.map((idx, i) => idx < 0
      ? `<div className="hidden @[640px]:block" style={{ aspectRatio: "2/3" }} />`
      : `<div className="sg-card overflow-hidden rounded-lg" style={{ aspectRatio: "2/3", transformOrigin: ${JSON.stringify((i % cols) < cols / 2 ? "right bottom" : "left bottom")} }}><img src=${JSON.stringify(imgs[idx])} alt="" loading="lazy" className="h-full w-full object-cover" /></div>`
    ).join("\n          ");
    return `<section className="relative w-full bg-black px-2 py-16 @[640px]:px-4" style={{ fontFamily: ${JSON.stringify(IT)} }}>
      <style>{${JSON.stringify(SCATTER_CSS)}}</style>
      ${p(props, "title") ? `<h2 className="mb-10 px-4 text-center text-3xl font-semibold uppercase text-white" style={{ letterSpacing: "-0.04em" }}>${t(p(props, "title"))}</h2>` : ""}
      <div className="grid grid-cols-2 gap-2 @[640px]:grid-cols-3 @[1024px]:grid-cols-4 @[640px]:gap-4">
          ${items}
      </div>
    </section>`;
  },
};

/* ============================================================================
 * FEATURES GRID
 * ========================================================================== */
const FEATURE_ICONS = ["✦", "◈", "❍", "⬡", "✸", "❖"];
const featuresGrid: SectionDef = {
  type: "features-grid",
  saas: true,
  name: "Features Grid",
  category: "Features",
  blurb: "Responsive grid of feature cards",
  defaults: {
    title: "Everything you need to ship",
    subtitle: "A complete toolkit — from pixel-perfect layout to one-click deploy.",
    layout: "grid",
    cols: 3,
    items:
      "Visual editor::Drag, drop and align with smart guides.|Code export::Clean, typed Next.js you actually own.|Animations::GSAP & Framer Motion, no timeline headaches.|3D ready::React Three Fiber baked in.|Responsive::Every breakpoint, automatically.|Deploy::Push to Vercel in one click.",
  },
  fields: [
    f.text("title", "Title"),
    f.area("subtitle", "Subtitle"),
    ...LAYOUT_FIELDS(3),
    f.list("items", "Features", [
      { key: "title", label: "Title" },
      { key: "desc", label: "Description", multiline: true },
    ]),
  ],
  Preview: ({ props, theme }) => {
    const items = list(p(props, "items")).map((s) => s.split("::"));
    return (
      <section className="px-6 @[640px]:px-12 py-20" style={{ background: theme.background }}>
        <div className="max-w-2xl mb-12">
          <h2 className="text-3xl @[640px]:text-4xl font-semibold tracking-tight" style={{ color: theme.foreground }}>{p(props, "title")}</h2>
          <p className="mt-3" style={{ color: theme.muted }}>{p(props, "subtitle")}</p>
        </div>
        <div className={layoutClass(p(props, "layout", "grid"), pn(props, "cols", 3))}>
          {items.map((it, i) => (
            <div key={i} className="rounded-2xl p-6" style={{ background: `${theme.foreground}06`, border: `1px solid ${theme.foreground}14` }}>
              <div className="grid place-items-center w-11 h-11 rounded-xl text-white text-lg mb-4" style={{ background: theme.primary }}>{FEATURE_ICONS[i % 6]}</div>
              <h3 className="font-semibold text-lg" style={{ color: theme.foreground }}>{it[0]}</h3>
              <p className="mt-1.5 text-sm" style={{ color: theme.muted }}>{it[1]}</p>
            </div>
          ))}
        </div>
      </section>
    );
  },
  emit: (props) => {
    const items = list(p(props, "items")).map((s) => s.split("::"));
    return `<section className="px-6 @[640px]:px-12 py-20" style={{ background: "var(--bg)" }}>
      <div className="max-w-2xl mb-12">
        <h2 className="text-3xl @[640px]:text-4xl font-semibold tracking-tight ${FG}">${t(p(props, "title"))}</h2>
        <p className="mt-3 ${MUTED}">${t(p(props, "subtitle"))}</p>
      </div>
      <div className=${JSON.stringify(layoutClass(p(props, "layout", "grid"), pn(props, "cols", 3)))}>
        ${items
          .map(
            (it, i) => `<div className="rounded-2xl p-6 border ${BORDER} ${CARD}">
          <div className="grid place-items-center w-11 h-11 rounded-xl text-white text-lg mb-4" style={{ background: "var(--primary)" }}>${t(FEATURE_ICONS[i % 6])}</div>
          <h3 className="font-semibold text-lg ${FG}">${t(it[0] ?? "")}</h3>
          <p className="mt-1.5 text-sm ${MUTED}">${t(it[1] ?? "")}</p>
        </div>`
          )
          .join("\n        ")}
      </div>
    </section>`;
  },
};

/* ============================================================================
 * STATS
 * ========================================================================== */
const stats: SectionDef = {
  type: "stats",
  saas: true,
  name: "Stats Band",
  category: "Statistics",
  blurb: "Four headline metrics",
  defaults: { items: "120k+::Sites shipped|99.99%::Uptime|4.9/5::Avg rating|<20ms::Edge latency" },
  fields: [
    f.list("items", "Stats", [
      { key: "value", label: "Value" },
      { key: "label", label: "Label" },
    ]),
  ],
  Preview: ({ props, theme }) => {
    const items = list(p(props, "items")).map((s) => s.split("::"));
    return (
      <section className="px-6 py-16" style={{ background: theme.background, borderTop: `1px solid ${theme.foreground}0d`, borderBottom: `1px solid ${theme.foreground}0d` }}>
        <div className="grid grid-cols-2 @[768px]:grid-cols-4 gap-6 text-center">
          {items.map((it, i) => (
            <div key={i}>
              <div className="text-4xl font-semibold tracking-tight" style={{ color: theme.foreground }}>{it[0]}</div>
              <div className="mt-1 text-sm" style={{ color: theme.muted }}>{it[1]}</div>
            </div>
          ))}
        </div>
      </section>
    );
  },
  emit: (props) => {
    const items = list(p(props, "items")).map((s) => s.split("::"));
    return `<section className="px-6 py-16 border-y ${BORDER}" style={{ background: "var(--bg)" }}>
      <div className="grid grid-cols-2 @[768px]:grid-cols-4 gap-6 text-center">
        ${items
          .map(
            (it) => `<div>
          <div className="text-4xl font-semibold tracking-tight ${FG}">${t(it[0] ?? "")}</div>
          <div className="mt-1 text-sm ${MUTED}">${t(it[1] ?? "")}</div>
        </div>`
          )
          .join("\n        ")}
      </div>
    </section>`;
  },
};

/* ============================================================================
 * PRICING
 * ========================================================================== */
const pricing: SectionDef = {
  type: "pricing",
  name: "Pricing",
  category: "Pricing",
  blurb: "Three-tier pricing with highlight",
  defaults: {
    title: "Simple, transparent pricing",
    tiers:
      "Starter::$0::For hobby projects::Up to 3 sites / Community support / Basic export|Pro::$24::For professionals::Unlimited sites / 3D mode / Priority export / Custom domains|Team::$99::For studios::Everything in Pro / Collaboration / SSO / Audit log",
    highlight: "Pro",
  },
  fields: [
    f.text("title", "Title"),
    f.list("tiers", "Tiers", [
      { key: "name", label: "Name" },
      { key: "price", label: "Price (e.g. $24)" },
      { key: "desc", label: "Description" },
      { key: "feat", label: "Features (/ separated)", multiline: true },
    ]),
    f.text("highlight", "Highlighted tier"),
  ],
  Preview: ({ props, theme }) => {
    const tiers = list(p(props, "tiers")).map((s) => s.split("::"));
    const hl = p(props, "highlight");
    return (
      <section className="px-6 @[640px]:px-12 py-20" style={{ background: theme.background }}>
        <h2 className="text-3xl @[640px]:text-4xl font-semibold tracking-tight text-center mb-12" style={{ color: theme.foreground }}>{p(props, "title")}</h2>
        <div className="grid @[768px]:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {tiers.map((tr, i) => {
            const featured = tr[0] === hl;
            return (
              <div key={i} className="rounded-3xl p-7" style={{ background: featured ? theme.primary : `${theme.foreground}06`, border: `1px solid ${featured ? theme.primary : theme.foreground + "14"}`, color: featured ? "#fff" : theme.foreground }}>
                <div className="text-sm font-semibold opacity-80">{tr[0]}</div>
                <div className="mt-2 text-4xl font-semibold">{tr[1]}<span className="text-base font-medium opacity-60">/mo</span></div>
                <p className="mt-1 text-sm opacity-70">{tr[2]}</p>
                <ul className="mt-5 space-y-2 text-sm">
                  {(tr[3] ?? "").split("/").map((feat, j) => (
                    <li key={j} className="flex gap-2 opacity-90"><span>✓</span>{feat.trim()}</li>
                  ))}
                </ul>
                <div className="mt-6"><span className="block text-center rounded-full px-5 py-2.5 text-sm font-semibold" style={{ background: featured ? "#fff" : theme.primary, color: featured ? theme.primary : "#fff" }}>Choose {tr[0]}</span></div>
              </div>
            );
          })}
        </div>
      </section>
    );
  },
  emit: (props, theme) => {
    const tiers = list(p(props, "tiers")).map((s) => s.split("::"));
    const hl = p(props, "highlight");
    return `<section className="px-6 @[640px]:px-12 py-20" style={{ background: "var(--bg)" }}>
      <h2 className="text-3xl @[640px]:text-4xl font-semibold tracking-tight text-center mb-12 ${FG}">${t(p(props, "title"))}</h2>
      <div className="grid @[768px]:grid-cols-3 gap-6 max-w-5xl mx-auto">
        ${tiers
          .map((tr) => {
            const featured = tr[0] === hl;
            const feats = (tr[3] ?? "").split("/").map((feat) => `<li className="flex gap-2 opacity-90"><span>✓</span>${t(feat.trim())}</li>`).join("\n            ");
            const cardClass = featured ? "text-white" : `${FG} ${CARD} ${BORDER}`;
            const cardStyle = featured ? `{{ background: "var(--primary)" }}` : `{{}}`;
            return `<div className="rounded-3xl p-7 border ${cardClass}" style=${cardStyle}>
          <div className="text-sm font-semibold opacity-80">${t(tr[0] ?? "")}</div>
          <div className="mt-2 text-4xl font-semibold">${t(tr[1] ?? "")}<span className="text-base font-medium opacity-60">/mo</span></div>
          <p className="mt-1 text-sm opacity-70">${t(tr[2] ?? "")}</p>
          <ul className="mt-5 space-y-2 text-sm">
            ${feats}
          </ul>
          <button onClick={() => console.log("Button Clicked")} className="mt-6 w-full rounded-full px-5 py-2.5 text-sm font-semibold" style={{ background: "${featured ? "#fff" : theme.primary}", color: "${featured ? theme.primary : "#fff"}" }}>${t("Choose " + (tr[0] ?? ""))}</button>
        </div>`;
          })
          .join("\n        ")}
      </div>
    </section>`;
  },
};

/* ============================================================================
 * TESTIMONIALS
 * ========================================================================== */
const testimonials: SectionDef = {
  type: "testimonials",
  name: "Testimonials",
  category: "Testimonials",
  blurb: "Quote cards with avatars",
  defaults: {
    title: "Loved by builders everywhere",
    layout: "grid",
    cols: 3,
    items:
      "This replaced three tools in our stack.::Ava Chen::Design Lead, Northwind|The code export is shockingly clean.::Marcus Reid::Founder, Dataloop|We shipped our launch site in a weekend.::Priya Nair::CTO, Hatchways",
  },
  fields: [
    f.text("title", "Title"),
    ...LAYOUT_FIELDS(3),
    f.list("items", "Testimonials", [
      { key: "quote", label: "Quote", multiline: true },
      { key: "name", label: "Name" },
      { key: "role", label: "Role" },
    ]),
  ],
  Preview: ({ props, theme }) => {
    const items = list(p(props, "items")).map((s) => s.split("::"));
    return (
      <section className="px-6 @[640px]:px-12 py-20" style={{ background: theme.background }}>
        <h2 className="text-3xl @[640px]:text-4xl font-semibold tracking-tight text-center mb-12" style={{ color: theme.foreground }}>{p(props, "title")}</h2>
        <div className={`${layoutClass(p(props, "layout", "grid"), pn(props, "cols", 3))} max-w-5xl mx-auto`}>
          {items.map((it, i) => (
            <figure key={i} className="rounded-2xl p-6" style={{ background: `${theme.foreground}06`, border: `1px solid ${theme.foreground}14` }}>
              <blockquote className="text-lg leading-relaxed" style={{ color: theme.foreground }}>“{it[0]}”</blockquote>
              <figcaption className="mt-5 flex items-center gap-3">
                <img src={ph(it[1] ?? String(i), 80, 80)} className="w-10 h-10 rounded-full object-cover" alt="" />
                <div><div className="text-sm font-semibold" style={{ color: theme.foreground }}>{it[1]}</div><div className="text-xs" style={{ color: theme.muted }}>{it[2]}</div></div>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>
    );
  },
  emit: (props) => {
    const items = list(p(props, "items")).map((s) => s.split("::"));
    return `<section className="px-6 @[640px]:px-12 py-20" style={{ background: "var(--bg)" }}>
      <h2 className="text-3xl @[640px]:text-4xl font-semibold tracking-tight text-center mb-12 ${FG}">${t(p(props, "title"))}</h2>
      <div className=${JSON.stringify(layoutClass(p(props, "layout", "grid"), pn(props, "cols", 3)) + " max-w-5xl mx-auto")}>
        ${items
          .map(
            (it, i) => `<figure className="rounded-2xl p-6 border ${BORDER} ${CARD}">
          <blockquote className="text-lg leading-relaxed ${FG}">${t("“" + (it[0] ?? "") + "”")}</blockquote>
          <figcaption className="mt-5 flex items-center gap-3">
            <img src=${JSON.stringify(ph(it[1] ?? String(i), 80, 80))} className="w-10 h-10 rounded-full object-cover" alt="" />
            <div><div className="text-sm font-semibold ${FG}">${t(it[1] ?? "")}</div><div className="text-xs ${MUTED}">${t(it[2] ?? "")}</div></div>
          </figcaption>
        </figure>`
          )
          .join("\n        ")}
      </div>
    </section>`;
  },
};

/* ============================================================================
 * GALLERY
 * ========================================================================== */
/** Curated gallery patterns — reactive (container queries) + mobile-first. */
const GALLERY_PATTERNS: Record<string, { wrap: string; item: (i: number) => string; h: (i: number) => number }> = {
  "grid-2": { wrap: "grid grid-cols-1 @[640px]:grid-cols-2 gap-4", item: () => "aspect-[4/3] w-full rounded-2xl object-cover", h: () => 600 },
  "grid-3": { wrap: "grid grid-cols-2 @[768px]:grid-cols-3 gap-4", item: () => "aspect-square w-full rounded-2xl object-cover", h: () => 600 },
  "grid-4": { wrap: "grid grid-cols-2 @[1024px]:grid-cols-4 gap-3", item: () => "aspect-square w-full rounded-xl object-cover", h: () => 500 },
  masonry: { wrap: "columns-2 @[768px]:columns-3 gap-4", item: () => "w-full rounded-2xl object-cover mb-4", h: (i) => (i % 3 === 0 ? 800 : 500) },
  featured: {
    wrap: "grid grid-cols-2 @[768px]:grid-cols-4 gap-3 auto-rows-[150px] @[768px]:auto-rows-[190px]",
    item: (i) => (i === 0 ? "col-span-2 row-span-2 h-full w-full rounded-2xl object-cover" : "h-full w-full rounded-xl object-cover"),
    h: (i) => (i === 0 ? 900 : 500),
  },
  strip: { wrap: "flex gap-4 overflow-x-auto pb-4", item: () => "h-64 w-[280px] @[768px]:w-[420px] shrink-0 rounded-2xl object-cover", h: () => 600 },
};

/** Resolve gallery layout: "grid" honours the cols slider; others are presets. */
function galleryLayout(pattern: string, cols: number): { wrap: string; item: (i: number) => string; h: (i: number) => number } {
  if (pattern === "grid") return { wrap: layoutClass("grid", cols).replace("gap-5", "gap-4"), item: () => "aspect-square w-full rounded-2xl object-cover", h: () => 600 };
  return GALLERY_PATTERNS[pattern] ?? GALLERY_PATTERNS.masonry;
}

const gallery: SectionDef = {
  type: "gallery",
  saas: true,
  name: "Gallery",
  category: "Gallery",
  blurb: "Image grid — pick a pattern, count is responsive on mobile",
  defaults: { title: "Selected work", count: 6, pattern: "grid", cols: 3 },
  fields: [
    f.text("title", "Title"),
    f.select("pattern", "Pattern", ["grid", "masonry", "featured", "strip"]),
    f.range("cols", "Columns (grid)", 2, 6, 1, "Layout"),
    f.range("count", "Image count", 2, 16, 1, "Content"),
  ],
  Preview: ({ props, theme }) => {
    const n = pn(props, "count", 6);
    const off = pn(props, "_imgSeed", 0);
    const g = galleryLayout(p(props, "pattern", "grid"), pn(props, "cols", 3));
    return (
      <section className="px-6 @[640px]:px-12 py-20" style={{ background: theme.background }}>
        <h2 className="text-3xl @[640px]:text-4xl font-semibold tracking-tight mb-10" style={{ color: theme.foreground }}>{p(props, "title")}</h2>
        <div className={g.wrap}>
          {Array.from({ length: n }).map((_, i) => (
            <img key={i} src={asset(i + off, 700, g.h(i))} className={g.item(i)} alt="" />
          ))}
        </div>
      </section>
    );
  },
  emit: (props) => {
    const n = pn(props, "count", 6);
    const off = pn(props, "_imgSeed", 0);
    const g = galleryLayout(p(props, "pattern", "grid"), pn(props, "cols", 3));
    const imgs = Array.from({ length: n })
      .map((_, i) => `<img src=${JSON.stringify(asset(i + off, 700, g.h(i)))} className=${JSON.stringify(g.item(i))} alt="" />`)
      .join("\n        ");
    return `<section className="px-6 @[640px]:px-12 py-20" style={{ background: "var(--bg)" }}>
      <h2 className="text-3xl @[640px]:text-4xl font-semibold tracking-tight mb-10 ${FG}">${t(p(props, "title"))}</h2>
      <div className=${JSON.stringify(g.wrap)}>
        ${imgs}
      </div>
    </section>`;
  },
};

/* ============================================================================
 * CTA — classy bordered panel (not a rainbow gradient)
 * ========================================================================== */
const cta: SectionDef = {
  type: "cta",
  name: "Call To Action",
  category: "Call To Action",
  blurb: "Refined CTA panel",
  defaults: { title: "Ready to build something great?", subtitle: "Start free. Upgrade when you grow.", button: "Start building" },
  fields: [f.text("title", "Title"), f.text("subtitle", "Subtitle"), f.text("button", "Button")],
  Preview: ({ props, theme }) => (
    <section className="px-6 py-20" style={{ background: theme.background }}>
      <div className="relative overflow-hidden rounded-3xl px-8 py-16 text-center max-w-4xl mx-auto" style={{ background: `${theme.foreground}06`, border: `1px solid ${theme.foreground}1a` }}>
        <div className="pointer-events-none absolute -top-20 left-1/2 -translate-x-1/2 h-60 w-96 rounded-full blur-3xl opacity-20" style={{ background: theme.primary }} />
        <h2 className="relative text-3xl @[640px]:text-4xl font-semibold tracking-tight" style={{ color: theme.foreground }}>{p(props, "title")}</h2>
        <p className="relative mt-3" style={{ color: theme.muted }}>{p(props, "subtitle")}</p>
        <div className="relative mt-7"><Btn theme={theme}>{p(props, "button")} →</Btn></div>
      </div>
    </section>
  ),
  emit: (props) => `<section className="px-6 py-20" style={{ background: "var(--bg)" }}>
      <div className="relative overflow-hidden rounded-3xl px-8 py-16 text-center max-w-4xl mx-auto border ${BORDER} ${CARD}">
        <div className="pointer-events-none absolute -top-20 left-1/2 -translate-x-1/2 h-60 w-96 rounded-full blur-3xl opacity-20" style={{ background: "var(--primary)" }} />
        <h2 className="relative text-3xl @[640px]:text-4xl font-semibold tracking-tight ${FG}">${t(p(props, "title"))}</h2>
        <p className="relative mt-3 ${MUTED}">${t(p(props, "subtitle"))}</p>
        <button onClick={() => console.log("Button Clicked")} className="relative mt-7 rounded-full px-7 py-3 font-semibold text-white" style={{ background: "var(--primary)" }}>${t(p(props, "button") + " →")}</button>
      </div>
    </section>`,
};

/* ============================================================================
 * FAQ
 * ========================================================================== */
const faq: SectionDef = {
  type: "faq",
  saas: true,
  name: "FAQ",
  category: "FAQ",
  blurb: "Accordion of common questions",
  defaults: {
    title: "Frequently asked questions",
    items:
      "Do I own the exported code?::Yes — it's plain Next.js + Tailwind, no runtime lock-in.|Can I deploy to Vercel?::One click. The export is Vercel-ready out of the box.|Does it support 3D?::Yes, via React Three Fiber and Drei.|Is there a free plan?::Always. Start building at no cost.",
  },
  fields: [
    f.text("title", "Title"),
    f.list("items", "Questions", [
      { key: "q", label: "Question" },
      { key: "a", label: "Answer", multiline: true },
    ]),
  ],
  Preview: ({ props, theme }) => {
    const items = list(p(props, "items")).map((s) => s.split("::"));
    return (
      <section className="px-6 @[640px]:px-12 py-20" style={{ background: theme.background }}>
        <h2 className="text-3xl @[640px]:text-4xl font-semibold tracking-tight mb-10 text-center" style={{ color: theme.foreground }}>{p(props, "title")}</h2>
        <div className="max-w-2xl mx-auto divide-y" style={{ borderColor: `${theme.foreground}14` }}>
          {items.map((it, i) => (
            <details key={i} className="py-4" {...(i === 0 ? { open: true } : {})}>
              <summary className="cursor-pointer font-medium list-none flex justify-between" style={{ color: theme.foreground }}>{it[0]}<span style={{ color: theme.primary }}>+</span></summary>
              <p className="mt-2 text-sm" style={{ color: theme.muted }}>{it[1]}</p>
            </details>
          ))}
        </div>
      </section>
    );
  },
  emit: (props) => {
    const items = list(p(props, "items")).map((s) => s.split("::"));
    return `<section className="px-6 @[640px]:px-12 py-20" style={{ background: "var(--bg)" }}>
      <h2 className="text-3xl @[640px]:text-4xl font-semibold tracking-tight mb-10 text-center ${FG}">${t(p(props, "title"))}</h2>
      <div className="max-w-2xl mx-auto divide-y ${BORDER}">
        ${items
          .map(
            (it, i) => `<details className="py-4"${i === 0 ? " open" : ""}>
          <summary className="cursor-pointer font-medium list-none flex justify-between ${FG}">${t(it[0] ?? "")}<span style={{ color: "var(--primary)" }}>+</span></summary>
          <p className="mt-2 text-sm ${MUTED}">${t(it[1] ?? "")}</p>
        </details>`
          )
          .join("\n        ")}
      </div>
    </section>`;
  },
};

/* ============================================================================
 * CONTACT
 * ========================================================================== */
const contact: SectionDef = {
  type: "contact",
  saas: true,
  name: "Contact Form",
  category: "Contact",
  blurb: "Name / email / message form",
  defaults: { title: "Let's talk", subtitle: "Tell us about your project and we'll get back within 24h.", button: "Send message" },
  fields: [f.text("title", "Title"), f.area("subtitle", "Subtitle"), f.text("button", "Button")],
  Preview: ({ props, theme }) => (
    <section className="px-6 @[640px]:px-12 py-20" style={{ background: theme.background }}>
      <div className="max-w-xl mx-auto">
        <h2 className="text-3xl @[640px]:text-4xl font-semibold tracking-tight" style={{ color: theme.foreground }}>{p(props, "title")}</h2>
        <p className="mt-3" style={{ color: theme.muted }}>{p(props, "subtitle")}</p>
        <div className="mt-8 space-y-4">
          <input placeholder="Name" className="w-full rounded-xl px-4 py-3 text-sm" style={{ background: `${theme.foreground}0a`, border: `1px solid ${theme.foreground}1a`, color: theme.foreground }} />
          <input placeholder="Email" className="w-full rounded-xl px-4 py-3 text-sm" style={{ background: `${theme.foreground}0a`, border: `1px solid ${theme.foreground}1a`, color: theme.foreground }} />
          <textarea placeholder="Message" rows={4} className="w-full rounded-xl px-4 py-3 text-sm" style={{ background: `${theme.foreground}0a`, border: `1px solid ${theme.foreground}1a`, color: theme.foreground }} />
          <span className="inline-block rounded-full px-6 py-3 text-sm font-semibold text-white" style={{ background: theme.primary }}>{p(props, "button")}</span>
        </div>
      </div>
    </section>
  ),
  emit: (props) => `<section className="px-6 @[640px]:px-12 py-20" style={{ background: "var(--bg)" }}>
      <div className="max-w-xl mx-auto">
        <h2 className="text-3xl @[640px]:text-4xl font-semibold tracking-tight ${FG}">${t(p(props, "title"))}</h2>
        <p className="mt-3 ${MUTED}">${t(p(props, "subtitle"))}</p>
        {/* Add your custom code here — wire this form to your backend / email service */}
        <form onSubmit={(e) => { e.preventDefault(); console.log("Form submitted"); }} className="mt-8 space-y-4">
          <input required placeholder="Name" className="w-full rounded-xl px-4 py-3 text-sm border ${BORDER} ${CARD} ${FG}" />
          <input required type="email" placeholder="Email" className="w-full rounded-xl px-4 py-3 text-sm border ${BORDER} ${CARD} ${FG}" />
          <textarea required placeholder="Message" rows={4} className="w-full rounded-xl px-4 py-3 text-sm border ${BORDER} ${CARD} ${FG}" />
          <button type="submit" className="rounded-full px-6 py-3 text-sm font-semibold text-white" style={{ background: "var(--primary)" }}>${t(p(props, "button"))}</button>
        </form>
      </div>
    </section>`,
};

/* ============================================================================
 * TEAM
 * ========================================================================== */
const team: SectionDef = {
  type: "team",
  saas: true,
  name: "Team",
  category: "Team",
  blurb: "Team member grid",
  defaults: { title: "Meet the team", items: "Ava Chen::Design|Marcus Reid::Engineering|Priya Nair::Product|Leo Park::Growth" },
  fields: [
    f.text("title", "Title"),
    ...LAYOUT_FIELDS(4),
    f.list("items", "Members", [
      { key: "name", label: "Name" },
      { key: "role", label: "Role" },
    ]),
  ],
  Preview: ({ props, theme }) => {
    const items = list(p(props, "items")).map((s) => s.split("::"));
    return (
      <section className="px-6 @[640px]:px-12 py-20" style={{ background: theme.background }}>
        <h2 className="text-3xl @[640px]:text-4xl font-semibold tracking-tight mb-10" style={{ color: theme.foreground }}>{p(props, "title")}</h2>
        <div className={layoutClass(p(props, "layout", "grid"), pn(props, "cols", 4))}>
          {items.map((it, i) => (
            <div key={i} className="text-center">
              <img src={ph(`team-${it[0]}`, 300, 300)} className="w-full aspect-square rounded-2xl object-cover" alt="" />
              <div className="mt-3 font-semibold" style={{ color: theme.foreground }}>{it[0]}</div>
              <div className="text-sm" style={{ color: theme.muted }}>{it[1]}</div>
            </div>
          ))}
        </div>
      </section>
    );
  },
  emit: (props) => {
    const items = list(p(props, "items")).map((s) => s.split("::"));
    return `<section className="px-6 @[640px]:px-12 py-20" style={{ background: "var(--bg)" }}>
      <h2 className="text-3xl @[640px]:text-4xl font-semibold tracking-tight mb-10 ${FG}">${t(p(props, "title"))}</h2>
      <div className=${JSON.stringify(layoutClass(p(props, "layout", "grid"), pn(props, "cols", 4)))}>
        ${items
          .map(
            (it) => `<div className="text-center">
          <img src=${JSON.stringify(ph(`team-${it[0]}`, 300, 300))} className="w-full aspect-square rounded-2xl object-cover" alt="" />
          <div className="mt-3 font-semibold ${FG}">${t(it[0] ?? "")}</div>
          <div className="text-sm ${MUTED}">${t(it[1] ?? "")}</div>
        </div>`
          )
          .join("\n        ")}
      </div>
    </section>`;
  },
};

/* ============================================================================
 * FOOTER
 * ========================================================================== */
const footer: SectionDef = {
  type: "footer",
  name: "Footer",
  category: "Navigation",
  blurb: "Multi-column footer",
  defaults: {
    brand: "Lumen",
    tagline: "The design tool that writes its own code.",
    columns: "Product::Features / Pricing / Changelog|Company::About / Blog / Careers|Legal::Privacy / Terms",
  },
  fields: [
    f.text("brand", "Brand"),
    f.text("tagline", "Tagline"),
    f.list("columns", "Columns", [
      { key: "title", label: "Column title" },
      { key: "links", label: "Links (/ separated)" },
    ]),
  ],
  Preview: ({ props, theme }) => {
    const cols = list(p(props, "columns")).map((s) => s.split("::"));
    return (
      <footer className="px-6 @[640px]:px-12 py-16" style={{ background: theme.background, borderTop: `1px solid ${theme.foreground}14` }}>
        <div className="grid @[768px]:grid-cols-4 gap-8">
          <div>
            <div className="font-bold text-lg" style={{ color: theme.foreground }}>{p(props, "brand")}</div>
            <p className="mt-2 text-sm max-w-xs" style={{ color: theme.muted }}>{p(props, "tagline")}</p>
          </div>
          {cols.map((c, i) => (
            <div key={i}>
              <div className="text-sm font-semibold mb-3" style={{ color: theme.foreground }}>{c[0]}</div>
              <ul className="space-y-2 text-sm" style={{ color: theme.muted }}>
                {(c[1] ?? "").split("/").map((l, j) => <li key={j}>{l.trim()}</li>)}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-12 pt-6 text-xs" style={{ color: theme.muted, borderTop: `1px solid ${theme.foreground}0d` }}>© {new Date().getFullYear()} {p(props, "brand")}. Built with Create Site.</div>
      </footer>
    );
  },
  emit: (props) => {
    const cols = list(p(props, "columns")).map((s) => s.split("::"));
    return `<footer className="px-6 @[640px]:px-12 py-16 border-t ${BORDER}" style={{ background: "var(--bg)" }}>
      <div className="grid @[768px]:grid-cols-4 gap-8">
        <div>
          <div className="font-bold text-lg ${FG}">${t(p(props, "brand"))}</div>
          <p className="mt-2 text-sm max-w-xs ${MUTED}">${t(p(props, "tagline"))}</p>
        </div>
        ${cols
          .map(
            (c) => `<div>
          <div className="text-sm font-semibold mb-3 ${FG}">${t(c[0] ?? "")}</div>
          <ul className="space-y-2 text-sm ${MUTED}">
            ${(c[1] ?? "").split("/").map((l) => `<li><a href="#" className="hover:opacity-100 opacity-80 transition-opacity">${t(l.trim())}</a></li>`).join("\n            ")}
          </ul>
        </div>`
          )
          .join("\n        ")}
      </div>
      <div className="mt-12 pt-6 text-xs ${MUTED} border-t ${BORDER}">${t("© " + new Date().getFullYear() + " " + p(props, "brand") + ". Built with Create Site.")}</div>
    </footer>`;
  },
};

/* ============================================================================
 * ELEMENT — Image (select it and apply hover / animation directly)
 * ========================================================================== */
const imageEl: SectionDef = {
  type: "image",
  name: "Image (Cover)",
  category: "Elements",
  blurb: "Full-bleed cover image — edit, hover, scroll & overlay content",
  defaults: {
    src: asset(0, 1600, 1000),
    alt: "Cover image",
    height: 70,
    fit: "cover",
    tint: 0.2,
    radius: 0,
    imgHover: "zoom",
  },
  fields: [
    f.img("src", "Image URL"),
    f.text("alt", "Alt text"),
    f.range("height", "Height (vh)", 30, 100, 5, "Layout"),
    f.select("fit", "Object fit", ["cover", "contain"]),
    f.range("tint", "Dark overlay", 0, 0.8, 0.05, "Style"),
    f.range("radius", "Corner radius", 0, 48, 1, "Style"),
    f.select("imgHover", "Hover effect", ["none", "zoom", "zoom-out", "grayscale", "brighten", "blur", "tilt"]),
  ],
  Preview: ({ props, theme }) => (
    <section
      className="group relative w-full overflow-hidden"
      style={{ height: `${pn(props, "height", 70)}vh`, borderRadius: pn(props, "radius", 0), background: theme.background }}
    >
      <img
        src={p(props, "src")}
        alt={p(props, "alt")}
        className={`absolute inset-0 h-full w-full ${p(props, "fit", "cover") === "contain" ? "object-contain" : "object-cover"} ${imgHoverClass(p(props, "imgHover", "zoom"))}`}
      />
      {pn(props, "tint", 0.2) > 0 && <div className="absolute inset-0" style={{ background: `rgba(0,0,0,${pn(props, "tint", 0.2)})` }} />}
    </section>
  ),
  emit: (props) => `<section className="group relative w-full overflow-hidden" style={{ height: "${pn(props, "height", 70)}vh", borderRadius: ${pn(props, "radius", 0)}, background: "var(--bg)" }}>
      <img src=${JSON.stringify(p(props, "src"))} alt=${JSON.stringify(p(props, "alt"))} className="absolute inset-0 h-full w-full ${p(props, "fit", "cover") === "contain" ? "object-contain" : "object-cover"} ${imgHoverClass(p(props, "imgHover", "zoom"))}" />
      ${pn(props, "tint", 0.2) > 0 ? `<div className="absolute inset-0" style={{ background: "rgba(0,0,0,${pn(props, "tint", 0.2)})" }} />` : ""}
    </section>`,
};

/* ============================================================================
 * ELEMENT — Heading
 * ========================================================================== */
const headingEl: SectionDef = {
  type: "heading",
  name: "Heading",
  category: "Elements",
  blurb: "Editable headline / text block",
  defaults: { text: "A bold statement goes here", size: "4xl", align: "center", padY: 56, gradient: false },
  fields: [
    f.area("text", "Text"),
    f.select("size", "Size", ["2xl", "3xl", "4xl", "5xl", "6xl"]),
    f.select("align", "Align", ["left", "center", "right"]),
    f.range("padY", "Vertical padding", 0, 160, 4, "Style"),
    f.bool("gradient", "Gradient text"),
  ],
  Preview: ({ props, theme }) => {
    const grad = !!props.gradient;
    return (
      <div style={{ background: theme.background, padding: `${pn(props, "padY", 56)}px 24px`, textAlign: p(props, "align", "center") as any }}>
        <h2
          className={`font-semibold tracking-tight leading-tight text-${p(props, "size", "4xl")}`}
          style={
            grad
              ? { backgroundImage: `linear-gradient(90deg, ${theme.primary}, ${ACCENT})`, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }
              : { color: theme.foreground }
          }
        >
          {p(props, "text")}
        </h2>
      </div>
    );
  },
  emit: (props) => {
    const grad = !!props.gradient;
    const style = grad
      ? `{{ backgroundImage: "linear-gradient(90deg, var(--primary), ${ACCENT})", WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}`
      : `{{ color: "var(--fg)" }}`;
    return `<div style={{ background: "var(--bg)", padding: "${pn(props, "padY", 56)}px 24px", textAlign: "${p(props, "align", "center")}" }}>
      <h2 className="font-semibold tracking-tight leading-tight text-${p(props, "size", "4xl")}" style=${style}>${t(p(props, "text"))}</h2>
    </div>`;
  },
};

/* ============================================================================
 * ELEMENT — Button (action flow)
 * ========================================================================== */
const buttonEl: SectionDef = {
  type: "button",
  name: "Button",
  category: "Elements",
  blurb: "Standalone button with an action",
  defaults: { label: "Click me", variant: "solid", action: "Open Link", padY: 40 },
  fields: [
    f.text("label", "Label"),
    f.select("variant", "Variant", ["solid", "outline", "ghost", "glow"]),
    f.select("action", "On click", ["Open Link", "Scroll To", "Open Modal", "Run Function"]),
    f.range("padY", "Vertical padding", 0, 120, 4, "Style"),
  ],
  Preview: ({ props, theme }) => {
    const v = p(props, "variant", "solid");
    const style: React.CSSProperties =
      v === "solid"
        ? { background: theme.primary, color: "#fff" }
        : v === "glow"
        ? { background: theme.primary, color: "#fff", boxShadow: `0 12px 40px -6px ${theme.primary}` }
        : v === "outline"
        ? { border: `1px solid ${theme.foreground}33`, color: theme.foreground }
        : { color: theme.foreground };
    return (
      <div style={{ background: theme.background, padding: `${pn(props, "padY", 40)}px 24px` }} className="flex justify-center">
        <span className="inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold" style={style}>
          {p(props, "label")}
        </span>
      </div>
    );
  },
  emit: (props) => {
    const v = p(props, "variant", "solid");
    const style =
      v === "solid"
        ? `{{ background: "var(--primary)", color: "#fff" }}`
        : v === "glow"
        ? `{{ background: "var(--primary)", color: "#fff", boxShadow: "0 12px 40px -6px var(--primary)" }}`
        : v === "outline"
        ? `{{ border: "1px solid var(--fg)", color: "var(--fg)" }}`
        : `{{ color: "var(--fg)" }}`;
    return `<div className="flex justify-center" style={{ background: "var(--bg)", padding: "${pn(props, "padY", 40)}px 24px" }}>
      {/* Button Click Event — action: ${p(props, "action", "Open Link")} */}
      <button onClick={() => console.log("Button Clicked")} className="inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold" style=${style}>
        ${t(p(props, "label"))}
      </button>
    </div>`;
  },
};

/* ============================================================================
 * 3D — Particle Field (live Three.js)
 * ========================================================================== */
const particles3d: SectionDef = {
  type: "particles",
  name: "3D Particles",
  category: "3D",
  slot: true,
  blurb: "WebGL particle field — drop headings / buttons on top",
  defaults: { count: 2500, color: "#a78bfa", size: 0.05, spread: 12, speed: 1, height: 70, bg: "#06060c" },
  fields: [
    f.range("count", "Particles", 200, 8000, 100, "Particles"),
    f.color("color", "Color", "Particles"),
    f.range("size", "Point size", 0.01, 0.2, 0.005, "Particles"),
    f.range("spread", "Spread", 4, 24, 0.5, "Particles"),
    f.range("speed", "Rotation speed", 0, 3, 0.1, "Motion"),
    f.range("height", "Height (vh)", 40, 100, 5, "Layout"),
    f.color("bg", "Background", "Layout"),
  ],
  Preview: ({ props, slot }) => (
    <div className="relative overflow-hidden" style={{ height: `${pn(props, "height", 70)}vh`, background: p(props, "bg", "#06060c") }}>
      <ParticleFieldLive count={pn(props, "count", 2500)} color={p(props, "color", "#a78bfa")} size={pn(props, "size", 0.05)} spread={pn(props, "spread", 12)} speed={pn(props, "speed", 1)} />
      <div className="pointer-events-none absolute inset-0 grid place-items-center px-6 text-center">
        <div className="pointer-events-auto flex flex-col items-center gap-3">{slot}</div>
      </div>
    </div>
  ),
  emit: (props, _theme, slot) => `<section className="relative overflow-hidden" style={{ height: "${pn(props, "height", 70)}vh", background: ${JSON.stringify(p(props, "bg", "#06060c"))} }}>
      <ParticleField count={${pn(props, "count", 2500)}} color=${JSON.stringify(p(props, "color", "#a78bfa"))} size={${pn(props, "size", 0.05)}} spread={${pn(props, "spread", 12)}} speed={${pn(props, "speed", 1)}} />
      <div className="pointer-events-none absolute inset-0 grid place-items-center px-6 text-center">
        <div className="pointer-events-auto flex flex-col items-center gap-3">
          ${slot || ""}
        </div>
      </div>
    </section>`,
};

/* ============================================================================
 * SHADER BACKGROUND (slot) — animated GLSL backdrop with overlay content
 * ========================================================================== */
const shaderBg: SectionDef = {
  type: "shader-bg",
  name: "Shader Background",
  category: "3D",
  slot: true,
  blurb: "Animated GLSL backdrop — overlay any content",
  defaults: { preset: "aurora", color: "#6366f1", height: 80 },
  fields: [
    f.select("preset", "Shader", ["aurora", "plasma", "waves", "mesh"]),
    f.color("color", "Color"),
    f.range("height", "Height (vh)", 40, 100, 5, "Layout"),
  ],
  Preview: ({ props, slot }) => (
    <div className="relative overflow-hidden" style={{ height: `${pn(props, "height", 80)}vh` }}>
      <ShaderBackgroundLive preset={p(props, "preset", "aurora")} color={p(props, "color", "#6366f1")} />
      <div className="pointer-events-none absolute inset-0 grid place-items-center px-6 text-center">
        <div className="pointer-events-auto flex flex-col items-center gap-3">{slot}</div>
      </div>
    </div>
  ),
  emit: (props, _theme, slot) => `<section className="relative overflow-hidden" style={{ height: "${pn(props, "height", 80)}vh" }}>
      <ShaderBackground preset=${JSON.stringify(p(props, "preset", "aurora"))} color=${JSON.stringify(p(props, "color", "#6366f1"))} />
      <div className="pointer-events-none absolute inset-0 grid place-items-center px-6 text-center">
        <div className="pointer-events-auto flex flex-col items-center gap-3">
          ${slot || ""}
        </div>
      </div>
    </section>`,
};

/* ============================================================================
 * HORIZONTAL SCROLL GALLERY — pinned; images move/scale/fade on scroll
 * ========================================================================== */
/** Pinned horizontal scroll for View mode: vertical scroll pans the image row,
 *  then normal vertical scrolling resumes. Mirrors the exported HorizontalScroll. */
function HScrollView({ title, theme, imgs, effect }: { title: string; theme: ThemeTokens; imgs: string[]; effect: string }) {
  const secRef = React.useRef<HTMLElement>(null);
  const trackRef = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    let raf = 0;
    const tick = () => {
      const sec = secRef.current, track = trackRef.current;
      if (sec && track) {
        const rect = sec.getBoundingClientRect();
        const vh = window.innerHeight || 1;
        const dist = rect.height - vh; // vertical distance the section is pinned for
        const prog = dist > 0 ? Math.min(1, Math.max(0, -rect.top / dist)) : 0;
        const maxX = Math.max(0, track.scrollWidth - track.clientWidth);
        const sc = effect === "pan" ? 1 : 0.92 + 0.08 * Math.sin(prog * Math.PI);
        track.style.transform = `translate3d(${(-prog * maxX).toFixed(1)}px,0,0) scale(${sc.toFixed(3)})`;
        if (effect === "fade-zoom") track.style.opacity = String(0.4 + 0.6 * Math.sin(Math.min(1, prog * 1.2) * Math.PI));
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [effect]);
  return (
    <section ref={secRef} className="relative" style={{ height: `${imgs.length * 38 + 120}vh`, background: theme.background }}>
      <div className="sticky top-0 flex h-screen flex-col justify-center overflow-hidden">
        {title && <h2 className="px-8 @[640px]:px-16 pb-6 text-3xl font-semibold" style={{ color: theme.foreground }}>{title}</h2>}
        <div ref={trackRef} className="flex gap-6 px-8 @[640px]:px-16 will-change-transform">
          {imgs.map((src, i) => (
            <img key={i} src={src} alt="" className="h-[60vh] w-[44vw] shrink-0 rounded-3xl object-cover" />
          ))}
        </div>
      </div>
    </section>
  );
}

const horizontalScroll: SectionDef = {
  type: "horizontal-scroll",
  name: "Horizontal Scroll",
  category: "Scroll FX",
  blurb: "Pinned section: images pan, zoom & fade as you scroll",
  defaults: { title: "Scroll to explore", count: 6, seed: "horizon", effect: "pan-zoom" },
  fields: [
    f.text("title", "Title"),
    f.range("count", "Slides", 3, 10, 1, "Content"),
    f.text("seed", "Image seed"),
    f.select("effect", "Effect", ["pan-zoom", "pan", "fade-zoom"]),
  ],
  Preview: ({ props, theme, play }) => {
    const n = pn(props, "count", 6);
    const seed = p(props, "seed", "horizon");
    const effect = p(props, "effect", "pan-zoom");
    const imgs = Array.from({ length: n }).map((_, i) => ph(`${seed}-${i}`, 1000, 700));
    // In View mode (play), pin the section and convert vertical scroll → horizontal pan.
    if (play) return <HScrollView title={p(props, "title")} theme={theme} imgs={imgs} effect={effect} />;
    // In the editor canvas, just show a static, manually-scrollable strip.
    return (
      <section className="relative overflow-hidden" style={{ background: theme.background, padding: "64px 0" }}>
        <h2 className="mb-6 px-6 @[640px]:px-12 text-2xl font-semibold" style={{ color: theme.foreground }}>{p(props, "title")} <span className="text-sm font-normal" style={{ color: theme.muted }}>· (scrolls horizontally in View)</span></h2>
        <div className="flex gap-4 overflow-x-auto px-6 @[640px]:px-12 pb-4 scroll-thin">
          {imgs.map((src, i) => (
            <img key={i} src={src} className="h-64 w-[420px] shrink-0 rounded-2xl object-cover" alt="" />
          ))}
        </div>
      </section>
    );
  },
  emit: (props) => {
    const n = pn(props, "count", 6);
    const seed = p(props, "seed", "horizon");
    const imgs = Array.from({ length: n })
      .map((_, i) => `{ src: ${JSON.stringify(ph(`${seed}-${i}`, 1000, 700))} }`)
      .join(", ");
    return `<HorizontalScroll title=${JSON.stringify(p(props, "title"))} effect=${JSON.stringify(p(props, "effect", "pan-zoom"))} slides={[${imgs}]} />`;
  },
};

/* ============================================================================
 * PARTICLE MORPH — particles form shapes / text, morph while scrolling (2-way)
 * ========================================================================== */
const particleMorph: SectionDef = {
  type: "particle-morph",
  name: "Particle Morph",
  category: "3D",
  slot: false,
  blurb: "Particles morph between a shape and your text on scroll",
  defaults: { shapeA: "sphere", text: "CREATE", color: "#a78bfa", count: 6000, height: 160, bg: "#05060d" },
  fields: [
    f.select("shapeA", "Start shape", ["sphere", "cube", "torus", "ring", "spiral"]),
    f.text("text", "Morph-to text"),
    f.color("color", "Color"),
    f.range("count", "Particles", 1000, 12000, 500, "Particles"),
    f.range("height", "Scroll length (vh)", 100, 300, 10, "Layout"),
    f.color("bg", "Background", "Layout"),
  ],
  Preview: ({ props }) => (
    <div className="relative overflow-hidden" style={{ height: "70vh", background: p(props, "bg", "#05060d") }}>
      <ParticleMorphLive shapeA={p(props, "shapeA", "sphere")} text={p(props, "text", "CREATE")} color={p(props, "color", "#a78bfa")} count={pn(props, "count", 6000)} preview />
      <div className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-white/5 px-3 py-1 text-[11px] text-white/50 border border-white/10">
        Scroll in View mode to morph → “{p(props, "text", "CREATE")}”
      </div>
    </div>
  ),
  emit: (props) => `<ParticleMorph shapeA=${JSON.stringify(p(props, "shapeA", "sphere"))} text=${JSON.stringify(p(props, "text", "CREATE"))} color=${JSON.stringify(p(props, "color", "#a78bfa"))} count={${pn(props, "count", 6000)}} height={${pn(props, "height", 160)}} bg=${JSON.stringify(p(props, "bg", "#05060d"))} />`,
};

/* ============================================================================
 * 3D — Object (live Three.js mesh with transform controls)
 * ========================================================================== */
const object3d: SectionDef = {
  type: "object3d",
  name: "3D Object",
  category: "3D",
  blurb: "Live 3D mesh / model — full transform, materials & custom shaders",
  defaults: {
    shape: "torusKnot",
    modelUrl: "",
    shading: "metal",
    interaction: "pointer",
    color: "#6366f1",
    metalness: 0.85,
    roughness: 0.2,
    emissive: "#000000",
    opacity: 1,
    wireframe: false,
    flatShading: false,
    shaderCode: DEFAULT_SHADER,
    colorA: "#7d5bff",
    colorB: "#22d3ee",
    angle: 0.6,
    speed: 0.3,
    scale: 1,
    posX: 0,
    posY: 0,
    posZ: 0,
    rotX: 0,
    rotY: 0,
    rotZ: 0,
    rotateSpeed: 0.6,
    autoRotate: true,
    float: false,
    height: 80,
    bg: "#05050b",
  },
  fields: [
    f.select("shape", "Geometry", ["box", "sphere", "torus", "torusKnot", "cone", "icosahedron", "model"]),
    f.url("modelUrl", "Model URL (.glb/.gltf)", "Geometry"),
    f.select("shading", "Shading", ["standard", "metal", "glass", "wireframe", "normal", "toon", "custom"]),
    f.select("interaction", "Mouse", ["none", "pointer", "orbit"]),
    f.color("color", "Color", "Material"),
    f.range("metalness", "Metalness", 0, 1, 0.05, "Material"),
    f.range("roughness", "Roughness", 0, 1, 0.05, "Material"),
    f.color("emissive", "Emissive", "Material"),
    f.range("opacity", "Opacity", 0, 1, 0.05, "Material"),
    f.bool("wireframe", "Wireframe", "Material"),
    f.bool("flatShading", "Flat shading", "Material"),
    f.area("shaderCode", "Shader code (shading = custom)", "Custom Shader"),
    f.color("colorA", "uColorA", "Custom Shader"),
    f.color("colorB", "uColorB", "Custom Shader"),
    f.range("angle", "uAngle", 0, 6.28, 0.05, "Custom Shader"),
    f.range("speed", "uSpeed", 0, 3, 0.05, "Custom Shader"),
    f.range("scale", "Scale", 0.3, 3, 0.05, "Transform"),
    f.range("posX", "Position X", -3, 3, 0.1, "Transform"),
    f.range("posY", "Position Y", -3, 3, 0.1, "Transform"),
    f.range("posZ", "Position Z", -3, 3, 0.1, "Transform"),
    f.range("rotX", "Rotate X", -3.14, 3.14, 0.05, "Transform"),
    f.range("rotY", "Rotate Y", -3.14, 3.14, 0.05, "Transform"),
    f.range("rotZ", "Rotate Z", -3.14, 3.14, 0.05, "Transform"),
    f.range("rotateSpeed", "Spin speed", 0, 3, 0.1, "Motion"),
    f.bool("autoRotate", "Auto rotate", "Motion"),
    f.bool("float", "Float (bob)", "Motion"),
    f.range("height", "Height (vh)", 40, 100, 5, "Layout"),
    f.color("bg", "Background", "Layout"),
  ],
  Preview: ({ props }) => (
    <div className="relative overflow-hidden" style={{ height: `${pn(props, "height", 80)}vh`, background: p(props, "bg", "#05050b") }}>
      <MeshObjectLive
        shape={p(props, "shape", "torusKnot")}
        modelUrl={p(props, "modelUrl", "")}
        shading={p(props, "shading", "metal")}
        interaction={p(props, "interaction", "pointer")}
        color={p(props, "color", "#6366f1")}
        metalness={pn(props, "metalness", 0.85)}
        roughness={pn(props, "roughness", 0.2)}
        emissive={p(props, "emissive", "#000000")}
        opacity={pn(props, "opacity", 1)}
        wireframe={props.wireframe === true}
        flatShading={props.flatShading === true}
        shaderCode={p(props, "shaderCode", "")}
        colorA={p(props, "colorA", "#7d5bff")}
        colorB={p(props, "colorB", "#22d3ee")}
        angle={pn(props, "angle", 0.6)}
        speed={pn(props, "speed", 0.3)}
        scale={pn(props, "scale", 1)}
        posX={pn(props, "posX", 0)}
        posY={pn(props, "posY", 0)}
        posZ={pn(props, "posZ", 0)}
        rotX={pn(props, "rotX", 0)}
        rotY={pn(props, "rotY", 0)}
        rotZ={pn(props, "rotZ", 0)}
        rotateSpeed={pn(props, "rotateSpeed", 0.6)}
        autoRotate={props.autoRotate !== false}
        float={props.float === true}
      />
    </div>
  ),
  emit: (props) => {
    const a = (k: string, fb: any) => (typeof props[k] === "number" ? props[k] : fb);
    return `<section className="relative overflow-hidden" style={{ height: "${pn(props, "height", 80)}vh", background: ${JSON.stringify(p(props, "bg", "#05050b"))} }}>
      <MeshObject
        shape=${JSON.stringify(p(props, "shape", "torusKnot"))}
        modelUrl=${JSON.stringify(p(props, "modelUrl", ""))}
        shading=${JSON.stringify(p(props, "shading", "metal"))}
        interaction=${JSON.stringify(p(props, "interaction", "pointer"))}
        color=${JSON.stringify(p(props, "color", "#6366f1"))}
        metalness={${a("metalness", 0.85)}} roughness={${a("roughness", 0.2)}}
        emissive=${JSON.stringify(p(props, "emissive", "#000000"))} opacity={${a("opacity", 1)}}
        wireframe={${props.wireframe === true}} flatShading={${props.flatShading === true}}
        shaderCode={${JSON.stringify(p(props, "shaderCode", ""))}}
        colorA=${JSON.stringify(p(props, "colorA", "#7d5bff"))} colorB=${JSON.stringify(p(props, "colorB", "#22d3ee"))}
        angle={${a("angle", 0.6)}} speed={${a("speed", 0.3)}}
        scale={${a("scale", 1)}} posX={${a("posX", 0)}} posY={${a("posY", 0)}} posZ={${a("posZ", 0)}}
        rotX={${a("rotX", 0)}} rotY={${a("rotY", 0)}} rotZ={${a("rotZ", 0)}}
        rotateSpeed={${a("rotateSpeed", 0.6)}} autoRotate={${props.autoRotate !== false}} float={${props.float === true}}
      />
    </section>`;
  },
};

/* ============================================================================
 * CHILD ELEMENTS — compact pieces you drop inside a Container / overlay
 * (childOnly: hidden from the section library, shown in the child palette)
 * ========================================================================== */
const ALIGN_MAP: Record<string, string> = { start: "flex-start", center: "center", end: "flex-end", stretch: "stretch" };
const JUSTIFY_MAP: Record<string, string> = { start: "flex-start", center: "center", end: "flex-end", between: "space-between" };

const elHeading: SectionDef = {
  type: "el-heading",
  name: "Heading",
  category: "Elements",
  childOnly: true,
  blurb: "Headline text",
  defaults: { text: "Section heading", size: "3xl", align: "left", gradient: false, font: "Inherit", weight: "600", tracking: "tight" },
  fields: [f.area("text", "Text"), f.select("size", "Size", ["xl", "2xl", "3xl", "4xl", "5xl"]), f.select("align", "Align", ["left", "center", "right"]), f.select("font", "Font", TYPE_FONTS), f.select("weight", "Weight", TYPE_WEIGHTS), f.select("tracking", "Letter spacing", ["tighter", "tight", "normal", "wide"]), f.bool("gradient", "Gradient")],
  Preview: ({ props, theme }) => (
    <h3
      className={`leading-tight text-${p(props, "size", "3xl")} tracking-${p(props, "tracking", "tight")}`}
      style={{ ...typeStyle(props), ...(props.gradient
        ? { backgroundImage: `linear-gradient(90deg, ${theme.primary}, ${ACCENT})`, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", textAlign: p(props, "align", "left") as any }
        : { color: theme.foreground, textAlign: p(props, "align", "left") as any }) }}
    >
      {p(props, "text")}
    </h3>
  ),
  emit: (props) => {
    const base = props.gradient
      ? `backgroundImage: "linear-gradient(90deg, var(--primary), ${ACCENT})", WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", textAlign: "${p(props, "align", "left")}"`
      : `color: "var(--fg)", textAlign: "${p(props, "align", "left")}"`;
    return `<h3 className="leading-tight text-${p(props, "size", "3xl")} tracking-${p(props, "tracking", "tight")}" style={{ ${typeStyleEmit(props)}${base} }}>${t(p(props, "text"))}</h3>`;
  },
};

const elText: SectionDef = {
  type: "el-text",
  name: "Text",
  category: "Elements",
  childOnly: true,
  blurb: "Paragraph",
  defaults: { text: "Add your paragraph text here. Click to edit it in the properties panel.", size: "base", align: "left", font: "Inherit", weight: "400", tracking: "normal" },
  fields: [f.area("text", "Text"), f.select("size", "Size", ["sm", "base", "lg", "xl", "2xl"]), f.select("align", "Align", ["left", "center", "right"]), f.select("font", "Font", TYPE_FONTS), f.select("weight", "Weight", TYPE_WEIGHTS), f.select("tracking", "Letter spacing", ["tighter", "tight", "normal", "wide"])],
  Preview: ({ props, theme }) => (
    <p className={`text-${p(props, "size", "base")} leading-relaxed tracking-${p(props, "tracking", "normal")}`} style={{ ...typeStyle(props), color: theme.muted, textAlign: p(props, "align", "left") as any }}>
      {p(props, "text")}
    </p>
  ),
  emit: (props) => `<p className="text-${p(props, "size", "base")} leading-relaxed tracking-${p(props, "tracking", "normal")} text-[var(--muted)]" style={{ ${typeStyleEmit(props)}textAlign: "${p(props, "align", "left")}" }}>${t(p(props, "text"))}</p>`,
};

const elImage: SectionDef = {
  type: "el-image",
  name: "Image",
  category: "Elements",
  childOnly: true,
  blurb: "Image",
  defaults: { src: asset(1, 800, 600), alt: "", radius: 16, ratio: "auto", imgHover: "zoom" },
  fields: [
    f.img("src", "Image URL"),
    f.text("alt", "Alt"),
    f.range("radius", "Radius", 0, 40, 1, "Style"),
    f.select("ratio", "Aspect", ["auto", "1/1", "4/3", "16/9"]),
    f.select("imgHover", "Hover effect", ["none", "zoom", "zoom-out", "grayscale", "brighten", "blur", "tilt"]),
  ],
  Preview: ({ props }) => {
    const r = p(props, "ratio", "auto");
    return (
      <div className="group overflow-hidden" style={{ borderRadius: pn(props, "radius", 16) }}>
        <img
          src={p(props, "src")}
          alt={p(props, "alt")}
          className={`w-full object-cover ${imgHoverClass(p(props, "imgHover", "zoom"))}`}
          style={{ aspectRatio: r === "auto" ? undefined : r.replace("/", " / ") }}
        />
      </div>
    );
  },
  emit: (props) => {
    const r = p(props, "ratio", "auto");
    const ar = r === "auto" ? "" : ` aspectRatio: "${r.replace("/", " / ")}"`;
    return `<div className="group overflow-hidden" style={{ borderRadius: ${pn(props, "radius", 16)} }}>
        <img src=${JSON.stringify(p(props, "src"))} alt=${JSON.stringify(p(props, "alt"))} className="w-full object-cover ${imgHoverClass(p(props, "imgHover", "zoom"))}" style={{${ar} }} />
      </div>`;
  },
};

const elButton: SectionDef = {
  type: "el-button",
  name: "Button",
  category: "Elements",
  childOnly: true,
  blurb: "Button with action",
  defaults: { label: "Get started", variant: "solid", action: "Open Link" },
  fields: [f.text("label", "Label"), f.select("variant", "Variant", ["solid", "outline", "ghost", "glow"]), f.select("action", "On click", ["Open Link", "Scroll To", "Open Modal", "Run Function"])],
  Preview: ({ props, theme }) => {
    const v = p(props, "variant", "solid");
    const style: React.CSSProperties =
      v === "solid" ? { background: theme.primary, color: "#fff" }
      : v === "glow" ? { background: theme.primary, color: "#fff", boxShadow: `0 12px 40px -6px ${theme.primary}` }
      : v === "outline" ? { border: `1px solid ${theme.foreground}33`, color: theme.foreground }
      : { color: theme.foreground };
    return <span className="inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold" style={style}>{p(props, "label")}</span>;
  },
  emit: (props) => {
    const v = p(props, "variant", "solid");
    const style =
      v === "solid" ? `{{ background: "var(--primary)", color: "#fff" }}`
      : v === "glow" ? `{{ background: "var(--primary)", color: "#fff", boxShadow: "0 12px 40px -6px var(--primary)" }}`
      : v === "outline" ? `{{ border: "1px solid var(--fg)", color: "var(--fg)" }}`
      : `{{ color: "var(--fg)" }}`;
    return `<button onClick={() => console.log("Button Clicked")} className="inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold" style=${style}>${t(p(props, "label"))}</button>`;
  },
};

const elLink: SectionDef = {
  type: "el-link",
  name: "Link",
  category: "Elements",
  childOnly: true,
  blurb: "Text link",
  defaults: { text: "Learn more →", href: "#", underline: true },
  fields: [f.text("text", "Text"), f.url("href", "URL"), f.bool("underline", "Underline")],
  Preview: ({ props, theme }) => (
    <a href={p(props, "href", "#")} onClick={(e) => e.preventDefault()} className="inline-flex items-center gap-1 text-sm font-medium" style={{ color: theme.primary, textDecoration: props.underline === false ? "none" : "underline" }}>
      {p(props, "text")}
    </a>
  ),
  emit: (props) => `<a href=${JSON.stringify(p(props, "href", "#"))} className="inline-flex items-center gap-1 text-sm font-medium" style={{ color: "var(--primary)", textDecoration: "${props.underline === false ? "none" : "underline"}" }}>${t(p(props, "text"))}</a>`,
};

const elCard: SectionDef = {
  type: "el-card",
  name: "Card",
  category: "Elements",
  childOnly: true,
  blurb: "Image + title + text card",
  defaults: { title: "Card title", body: "Short supporting copy for the card goes here.", image: asset(2, 600, 360), showImage: true },
  fields: [f.text("title", "Title"), f.area("body", "Body"), f.img("image", "Image"), f.bool("showImage", "Show image")],
  Preview: ({ props, theme }) => (
    <div className="overflow-hidden rounded-2xl" style={{ background: `${theme.foreground}06`, border: `1px solid ${theme.foreground}14` }}>
      {props.showImage !== false && <img src={p(props, "image")} alt="" className="h-40 w-full object-cover" />}
      <div className="p-5">
        <div className="font-semibold" style={{ color: theme.foreground }}>{p(props, "title")}</div>
        <p className="mt-1.5 text-sm" style={{ color: theme.muted }}>{p(props, "body")}</p>
      </div>
    </div>
  ),
  emit: (props) => `<div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)]">
        ${props.showImage !== false ? `<img src=${JSON.stringify(p(props, "image"))} alt="" className="h-40 w-full object-cover" />` : ""}
        <div className="p-5">
          <div className="font-semibold text-[var(--fg)]">${t(p(props, "title"))}</div>
          <p className="mt-1.5 text-sm text-[var(--muted)]">${t(p(props, "body"))}</p>
        </div>
      </div>`,
};

const elObject3d: SectionDef = {
  type: "el-object3d",
  name: "3D Object",
  category: "Elements",
  childOnly: true,
  blurb: "Drop a 3D shape or imported model into any section",
  defaults: { shape: "torusKnot", modelUrl: "", shading: "metal", color: "#6366f1", height: 240, rotateSpeed: 0.6, autoRotate: true, interaction: "pointer" },
  fields: [
    f.select("shape", "Geometry", ["box", "sphere", "torus", "torusKnot", "cone", "icosahedron", "model"]),
    f.url("modelUrl", "Model URL (.glb/.gltf)", "Geometry"),
    f.select("shading", "Shading", ["standard", "metal", "glass", "wireframe", "normal", "toon"]),
    f.color("color", "Color"),
    f.select("interaction", "Mouse", ["none", "pointer", "orbit"]),
    f.range("height", "Height (px)", 120, 600, 10, "Layout"),
    f.range("rotateSpeed", "Spin speed", 0, 3, 0.1, "Motion"),
    f.bool("autoRotate", "Auto rotate", "Motion"),
  ],
  Preview: ({ props }) => (
    <div className="relative w-full overflow-hidden rounded-xl" style={{ height: pn(props, "height", 240) }}>
      <MeshObjectLive
        shape={p(props, "shape", "torusKnot")}
        modelUrl={p(props, "modelUrl", "")}
        shading={p(props, "shading", "metal")}
        interaction={p(props, "interaction", "pointer")}
        color={p(props, "color", "#6366f1")}
        rotateSpeed={pn(props, "rotateSpeed", 0.6)}
        autoRotate={props.autoRotate !== false}
      />
    </div>
  ),
  emit: (props) =>
    `<div className="relative w-full overflow-hidden rounded-xl" style={{ height: ${pn(props, "height", 240)} }}>
        <MeshObject shape=${JSON.stringify(p(props, "shape", "torusKnot"))} modelUrl=${JSON.stringify(p(props, "modelUrl", ""))} shading=${JSON.stringify(p(props, "shading", "metal"))} interaction=${JSON.stringify(p(props, "interaction", "pointer"))} color=${JSON.stringify(p(props, "color", "#6366f1"))} rotateSpeed={${pn(props, "rotateSpeed", 0.6)}} autoRotate={${props.autoRotate !== false}} />
      </div>`,
};

/* ============================================================================
 * CONTAINER / DIV BUILDER (slot section)
 * ========================================================================== */
const container: SectionDef = {
  type: "container",
  name: "Div / Container",
  category: "Layout",
  slot: true,
  blurb: "Flexible box — stack, row or grid of any elements",
  defaults: {
    layout: "grid",
    columns: 3,
    gap: 20,
    align: "stretch",
    justify: "center",
    maxW: 1100,
    minH: 0,
    padY: 64,
    padX: 24,
    bg: "transparent",
    bgColor: "#0f1018",
    radius: 0,
  },
  fields: [
    f.select("layout", "Layout", ["stack", "row", "grid"]),
    f.range("columns", "Grid columns", 1, 6, 1, "Layout"),
    f.range("gap", "Gap", 0, 64, 2, "Layout"),
    f.select("align", "Align items", ["start", "center", "end", "stretch"], "Layout"),
    f.select("justify", "Justify", ["start", "center", "end", "between"], "Layout"),
    f.range("maxW", "Max width", 320, 1400, 20, "Layout"),
    f.range("minH", "Min height (vh)", 0, 100, 5, "Layout"),
    f.range("padY", "Padding Y", 0, 160, 4, "Spacing"),
    f.range("padX", "Padding X", 0, 120, 4, "Spacing"),
    f.select("bg", "Background", ["transparent", "card", "custom"]),
    f.color("bgColor", "Custom bg", "Style"),
    f.range("radius", "Radius", 0, 40, 1, "Style"),
  ],
  Preview: ({ props, theme, slot }) => {
    const layout = p(props, "layout", "grid");
    const cols = pn(props, "columns", 3);
    const innerStyle: React.CSSProperties = {
      display: layout === "grid" ? "grid" : "flex",
      flexDirection: layout === "stack" ? "column" : "row",
      flexWrap: layout === "row" ? "wrap" : undefined,
      gridTemplateColumns: layout === "grid" ? `repeat(${cols}, minmax(0,1fr))` : undefined,
      gap: pn(props, "gap", 20),
      alignItems: ALIGN_MAP[p(props, "align", "stretch")],
      justifyContent: JUSTIFY_MAP[p(props, "justify", "center")],
      maxWidth: pn(props, "maxW", 1100),
      margin: "0 auto",
    };
    const bg = p(props, "bg", "transparent");
    return (
      <section
        style={{
          background: bg === "card" ? `${theme.foreground}06` : bg === "custom" ? p(props, "bgColor") : theme.background,
          padding: `${pn(props, "padY", 64)}px ${pn(props, "padX", 24)}px`,
          minHeight: pn(props, "minH", 0) ? `${pn(props, "minH", 0)}vh` : undefined,
          borderRadius: pn(props, "radius", 0),
        }}
      >
        <div style={innerStyle}>{slot}</div>
      </section>
    );
  },
  emit: (props, theme, slot) => {
    const layout = p(props, "layout", "grid");
    const cols = pn(props, "columns", 3);
    const inner = `{ display: "${layout === "grid" ? "grid" : "flex"}", flexDirection: "${layout === "stack" ? "column" : "row"}", flexWrap: "${layout === "row" ? "wrap" : "nowrap"}", ${layout === "grid" ? `gridTemplateColumns: "repeat(${cols}, minmax(0,1fr))", ` : ""}gap: ${pn(props, "gap", 20)}, alignItems: "${ALIGN_MAP[p(props, "align", "stretch")]}", justifyContent: "${JUSTIFY_MAP[p(props, "justify", "center")]}", maxWidth: ${pn(props, "maxW", 1100)}, margin: "0 auto" }`;
    const bg = p(props, "bg", "transparent");
    const bgVal = bg === "card" ? "var(--card)" : bg === "custom" ? p(props, "bgColor") : "var(--bg)";
    const minH = pn(props, "minH", 0) ? `minHeight: "${pn(props, "minH", 0)}vh", ` : "";
    return `<section style={{ background: ${JSON.stringify(bgVal)}, padding: "${pn(props, "padY", 64)}px ${pn(props, "padX", 24)}px", ${minH}borderRadius: ${pn(props, "radius", 0)} }}>
      <div style={${inner}}>
        ${slot || "{/* Add elements here */}"}
      </div>
    </section>`;
  },
};

/* ============================================================================
 * Registry
 * ========================================================================== */
export const SECTIONS: SectionDef[] = [
  navbar,
  navbarVertical,
  heroCenter,
  heroSplit,
  hero3d,
  heroShader,
  logos,
  logosMarquee,
  videoHero,
  spotlightHero,
  bentoMosaic,
  toonhubHero,
  orbitHero,
  shaderHero,
  heroParallax,
  halideHero,
  heroGlowSplit,
  heroStatsSplit,
  heroBold,
  zoomParallax,
  expandCards,
  shaderLinesHero,
  futuristicHero,
  splineHero,
  heroOdyssey,
  progressiveHero,
  marqueeHero,
  lunarHero,
  themeToggleHero,
  ballpitHero,
  aetherHero,
  flowHero,
  glslHillsHero,
  particleHero,
  zedianHero,
  eathanHero,
  fluxoHero,
  econexaHero,
  quantumHero,
  criptonHero,
  matrixHero,
  matrixFeatures,
  matrixTerminal,
  matrixCta,
  matrixFooter,
  altoHero,
  altoServices,
  altoProjects,
  altoAbout,
  altoFooter,
  pineHero,
  pineFeatures,
  pineCards,
  pineExperiences,
  pineStory,
  pineNewsletter,
  pineFooter,
  stormScene,
  snowScene,
  underOcean,
  beachScene,
  leafDrops,
  leafDropsSide,
  lavaScene,
  measuredHero,
  measuredFeatures,
  measuredMetrics,
  measuredTestimonials,
  measuredCta,
  asmeHero,
  asmeAbout,
  asmeFeatured,
  asmePhilosophy,
  asmeServices,
  kineticGridHero,
  kineticFeatures,
  kineticCta,
  orbitingGlobeHero,
  orbitingIntegrations,
  boomerangHero,
  boomerangCapabilities,
  jarvisHero,
  jarvisCards,
  jarvisDashboard,
  jarvisTimeline,
  jarvisTech,
  jarvisFooter,
  sharinganHero,
  waterfallScene,
  saasApp,
  authSignIn,
  authSignInSplit,
  authSignInCover,
  authSignUp,
  saasDashboard,
  dashboardCollapsible,
  dashboardAnalytics,
  dashboardKanban,
  dashboardFinance,
  saasChart,
  saasDataTable,
  saasStatCards,
  signInFlow,
  campfireScene,
  fireWallScene,
  oceanNightHero,
  waterfallSplit,
  pondReflect,
  agencyHero,
  agencyClients,
  agencyServices,
  agencyWork,
  agencyAbout,
  agencyPricing,
  agencyContact,
  agencyFooter,
  promoHero,
  footerMega,
  footerStacked,
  testimonialSpotlight,
  testimonialSlider,
  testimonialScatter,
  contactBand,
  scatterGallery,
  featuresGrid,
  stats,
  pricing,
  testimonials,
  gallery,
  cta,
  faq,
  contact,
  team,
  footer,
  imageEl,
  headingEl,
  buttonEl,
  particles3d,
  object3d,
  shaderBg,
  particleMorph,
  horizontalScroll,
  container,
  elHeading,
  elText,
  elImage,
  elButton,
  elLink,
  elCard,
  elObject3d,
];

/** Elements available inside Containers / overlays. */
export const CHILD_PALETTE = SECTIONS.filter((s) => s.childOnly);

const BY_TYPE = new Map(SECTIONS.map((s) => [s.type, s]));
export const getSection = (type: string): SectionDef | undefined => BY_TYPE.get(type);

/** Anchor id used for in-page navigation. */
export const sectionAnchor = (blockId: string) => `sec-${blockId}`;

/** Build navbar links from the page's sections (skips nav/footer + hidden ids). */
export function buildNav(blocks: Block[], hideIds: string[] = []): NavItem[] {
  return blocks
    .filter((b) => {
      const d = getSection(b.type);
      return d && d.category !== "Navigation" && !d.childOnly;
    })
    .map((b) => ({ id: sectionAnchor(b.id), label: getSection(b.type)!.category }))
    .filter((n) => !hideIds.includes(n.id));
}

/** Ordered category list for the library dropdown. */
export const CATEGORIES = [
  "Elements",
  "Layout",
  "Navigation",
  "Hero",
  "Social Proof",
  "Features",
  "Statistics",
  "Pricing",
  "Testimonials",
  "Gallery",
  "Call To Action",
  "FAQ",
  "Contact",
  "Team",
  "Auth",
  "3D",
  "Scroll FX",
];
