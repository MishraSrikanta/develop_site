import { useEffect, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import StoryScene from "./StoryScene";
import type { StoryProject, StoryEl } from "./types";
import { textStyle, buttonStyle, buttonLabel } from "./elStyle";
import { ANIM_CSS, isLoopAnim, isSplitAnim, splitTokens } from "./anim";

/** Inject the animation stylesheet once. */
export function AnimStyles() {
  return <style dangerouslySetInnerHTML={{ __html: ANIM_CSS }} />;
}

function parseList(s: string): string[] {
  return String(s || "").split(/[\n,]/).map((x) => x.trim()).filter(Boolean);
}

/** Resolve the animation wrapper className + CSS vars for an element. */
function animClass(el: StoryEl): { cls: string; style: any } {
  const a = el.anim;
  if (!a || a === "none") return { cls: "", style: {} };
  const dur = el.animSpeed && el.animSpeed > 0 ? 0.8 / el.animSpeed : 0.8;
  const style: any = { "--sa-dur": dur + "s" };
  if (isLoopAnim(a)) return { cls: `sa-${a}`, style: {} };
  if (isSplitAnim(a)) return { cls: `sa-anim sa-split sa-${a}`, style };
  return { cls: `sa-anim sa-${a}`, style };
}

/** Count-up number that animates when it scrolls into view. */
function Counter({ el, run }: { el: StoryEl; run: boolean }) {
  const target = Number(el.value) || 0;
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!run) return;
    let raf = 0; const t0 = performance.now(); const dur = 1500;
    const tick = (t: number) => {
      const k = Math.min(1, (t - t0) / dur);
      setN(Math.round(target * (1 - Math.pow(1 - k, 3))));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [run, target]);
  return (
    <div style={{ textAlign: "center" }}>
      <div style={{ ...textStyle({ ...el, type: "heading" }), margin: 0 }}>{n}{el.suffix || ""}</div>
      {el.label && <div style={{ color: "#94a3b8", fontSize: "0.95rem", marginTop: 6 }}>{el.label}</div>}
    </div>
  );
}

/** The raw visual for an element (no animation wrapper, no positioning). */
function elInner(el: StoryEl, inView: boolean) {
  switch (el.type) {
    case "heading":
    case "text": {
      const Tag: any = el.type === "heading" ? "h2" : "p";
      if (isSplitAnim(el.anim)) {
        const toks = splitTokens(el.text, el.anim);
        return <Tag style={textStyle(el)}>{toks.map((t, i) => <span key={i} className="sa-tok" style={{ ["--i" as any]: i }}>{t}</span>)}</Tag>;
      }
      return <Tag style={textStyle(el)}>{el.text}</Tag>;
    }
    case "image":
      return <img src={el.src} alt="" style={{ display: "block", width: Number(el.size) || 320, maxWidth: "70vw", borderRadius: 14, boxShadow: "0 20px 60px -20px rgba(0,0,0,.6)" }} />;
    case "button":
      return el.href
        ? <a href={el.href} target={el.newTab ? "_blank" : undefined} rel={el.newTab ? "noreferrer" : undefined} style={buttonStyle(el)}>{buttonLabel(el)}</a>
        : <button type="button" style={buttonStyle(el)}>{buttonLabel(el)}</button>;
    case "stat":
      return <Counter el={el} run={inView} />;
    case "divider": {
      if (el.variant === "dots") return <div style={{ width: "100%", textAlign: "center", color: el.color || "#475569", letterSpacing: "0.6em", fontSize: 12 }}>● ● ●</div>;
      const bg = el.variant === "gradient" ? `linear-gradient(90deg,transparent,${el.color || "#475569"},transparent)` : (el.color || "#475569");
      return <div style={{ width: "100%", height: 2, background: bg, borderRadius: 2 }} />;
    }
    case "marquee": {
      const items = parseList(el.items || "");
      const mask = el.blurEdges ? "linear-gradient(90deg,transparent,#000 8%,#000 92%,transparent)" : "none";
      const row = (key: string) => (
        <div className="sa-marquee-track" key={key} aria-hidden={key === "b"}>
          {items.map((it, i) => <span key={i} style={{ ...textStyle({ ...el, type: "heading", design: "plain" }), fontSize: undefined, whiteSpace: "nowrap" }}>{it}</span>)}
        </div>
      );
      return (
        <div className={`sa-marquee ${el.variant === "rtl" ? "sa-rev" : ""}`} style={{ width: "100%", ["--sa-mask" as any]: mask, fontSize: textStyle(el).fontSize }}>
          {row("a")}{row("b")}
        </div>
      );
    }
    case "gallery": {
      const imgs = parseList(el.items || "");
      const variant = el.variant || "grid";
      const cls = variant === "masonry" ? "sa-gal sa-gal-masonry sa-hoverzoom" : variant === "strip" ? "sa-gal sa-gal-strip sa-hoverzoom" : "sa-gal sa-gal-grid sa-hoverzoom";
      return <div className={cls} style={{ width: "100%", ["--sa-cols" as any]: 3 }}>{imgs.map((src, i) => <img key={i} src={src} alt="" loading="lazy" />)}</div>;
    }
    default:
      return null;
  }
}

/** Renders one overlay element's visual (NO positioning — the parent positions it).
 *  When `reveal` is true (live preview), scroll-into-view triggers reveal animations. */
export function ElementView({ el, reveal = true }: { el: StoryEl; reveal?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(!reveal);
  useEffect(() => {
    if (!reveal) { setInView(true); return; }
    const node = ref.current; if (!node) return;
    const io = new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting) setInView(true); }), { threshold: 0.12 });
    io.observe(node);
    return () => io.disconnect();
  }, [reveal]);
  const { cls, style } = animClass(el);
  return <div ref={ref} className={`${cls} ${inView ? "sa-in" : ""}`} style={style}>{elInner(el, inView)}</div>;
}

export default function StoryCanvas({ project, getProgress, showPath }: { project: StoryProject; getProgress: () => number; showPath?: boolean }) {
  return (
    <Canvas camera={{ position: [0, 0, 8], fov: 50 }} dpr={[1, 1.8]} className="!absolute inset-0" gl={{ antialias: true }}>
      <StoryScene project={project} getProgress={getProgress} showPath={showPath} />
    </Canvas>
  );
}

export function OverlayCard({ overlay }: { overlay: StoryProject["sections"][number]["overlay"] }) {
  const align = overlay.align;
  const inner = (
    <div className={`flex max-w-xl flex-col gap-4 ${align === "center" ? "items-center text-center" : align === "right" ? "items-end text-right" : "items-start text-left"}`}>
      <h1 className="text-4xl @[640px]:text-6xl font-semibold tracking-tight text-white drop-shadow-lg">{overlay.heading}</h1>
      {overlay.text && <p className="text-base @[640px]:text-lg text-white/80">{overlay.text}</p>}
      {overlay.cta && <span className="rounded-full bg-white/90 px-6 py-3 text-sm font-semibold text-black">{overlay.cta}</span>}
    </div>
  );
  if (!overlay.glass) return inner;
  return (
    <div className="rounded-3xl border border-white/15 bg-white/5 p-8 backdrop-blur-md">{inner}</div>
  );
}
