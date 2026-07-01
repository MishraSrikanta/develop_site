import React from "react";
import type { PropValue, SectionDef, ThemeTokens, FieldDef, Block, NavItem } from "@/types";
import { ParticleFieldLive, MeshObjectLive, ShaderBackgroundLive, ParticleMorphLive } from "@/components/three/ThreeLive";
import MosaicGrid from "@/components/Editor/MosaicGrid";
import Carousel3D from "@/components/Editor/Carousel3D";
import OrbitHero from "@/components/Editor/OrbitHero";
import { asset } from "@/data/assets";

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
  name: "Bento Mosaic Hero",
  category: "Hero",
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

const contactBand: SectionDef = {
  type: "contact-band",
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
  footerMega,
  testimonialSpotlight,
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
  "3D",
  "Scroll FX",
];
