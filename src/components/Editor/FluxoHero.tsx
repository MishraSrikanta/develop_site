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
  const primaryBtn: React.CSSProperties = { background: `linear-gradient(135deg, ${accent}, ${brand2})`, color: "#fff" };
  const glassBtn: React.CSSProperties = { background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.1)", color: fg };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let inst: any;
    let alive = true;
    import(/* webpackIgnore: true */ /* @vite-ignore */ TUBES_URL)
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

      {/* liquid glass navbar */}
      <div className="relative z-20 mx-auto mt-6 flex h-16 w-full max-w-[1200px] items-center justify-between rounded-[100px] px-6 @[768px]:h-20" style={glass}>
        <div className="flex items-center gap-2 font-bold text-lg">
          <span className="grid h-7 w-7 place-items-center rounded-md" style={{ background: `linear-gradient(135deg, ${accent}, ${brand2})` }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="#fff"><rect x="3" y="3" width="8" height="8" rx="2" /><rect x="13" y="3" width="8" height="8" rx="2" opacity="0.7" /><rect x="3" y="13" width="8" height="8" rx="2" opacity="0.7" /><rect x="13" y="13" width="8" height="8" rx="2" opacity="0.5" /></svg>
          </span>
          {logo}
        </div>
        <nav className="hidden items-center gap-7 text-sm @[900px]:flex" style={{ color: "#a1a1aa" }}>
          {linkArr.map((l, i) => <a key={i} href="#" className="transition-colors hover:text-white">{l}{chevs.has(l) && CHEVRON}</a>)}
        </nav>
        <div className="hidden items-center gap-4 @[900px]:flex">
          <a href="#" className="text-sm transition-colors hover:text-white" style={{ color: "#a1a1aa" }}>{loginLabel}</a>
          <button className="rounded-full px-5 py-2.5 text-sm font-semibold transition-transform hover:scale-105" style={primaryBtn}>{navCta}</button>
        </div>
        <button onClick={() => setOpen((o) => !o)} className="grid h-10 w-10 place-items-center rounded-full @[900px]:hidden" style={glassBtn} aria-label="Menu">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M3 12h18M3 6h18M3 18h18" /></svg>
        </button>
      </div>

      {/* mobile drawer */}
      {open && (
        <div className="relative z-20 mx-auto mt-3 w-full max-w-[1200px] rounded-2xl p-4 @[900px]:hidden" style={glass}>
          <div className="flex flex-col gap-1">
            {linkArr.map((l, i) => <a key={i} href="#" className="rounded-lg px-3 py-2.5 text-sm transition-colors hover:bg-white/5" style={{ color: "#a1a1aa" }}>{l}</a>)}
          </div>
          <button className="mt-3 w-full rounded-full px-5 py-3 text-sm font-semibold" style={primaryBtn}>{navCta}</button>
        </div>
      )}

      {/* hero */}
      <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-2 pb-16 pt-20 text-center">
        <div className="mb-8 inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.1)" }}>
          <span className="rounded-full px-2 py-0.5 text-xs font-semibold" style={{ background: accent, color: "#fff" }}>{badgeTag}</span>
          <span style={{ color: "#a1a1aa" }}>{badgeText}</span>
        </div>
        <h1 className="mx-auto max-w-4xl font-bold leading-[1.1]" style={{ fontSize: "clamp(2.2rem, 6vw, 4.5rem)" }}>
          {title}{" "}
          <span style={{ background: "linear-gradient(135deg, #60a5fa, #c084fc, #f472b6)", WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>{gradientWord}</span>
        </h1>
        <p className="mx-auto mt-6 max-w-[600px] text-lg @[768px]:text-xl" style={{ color: "#a1a1aa" }}>{subheadline}</p>
        <div className="mt-10 flex w-full flex-col items-center justify-center gap-3 @[768px]:w-auto @[768px]:flex-row">
          <button className="w-full max-w-[320px] rounded-full px-7 py-3.5 text-sm font-semibold transition-transform hover:scale-105 @[768px]:w-auto" style={primaryBtn}>{cta1}</button>
          <button className="w-full max-w-[320px] rounded-full px-7 py-3.5 text-sm font-semibold transition-colors hover:bg-white/5 @[768px]:w-auto" style={glassBtn}>{cta2}</button>
        </div>
      </div>

      {/* social proof */}
      <div className="relative z-10 mx-auto w-full max-w-[1200px] px-2 pb-20 pt-10 text-center" style={{ borderTop: "1px solid rgba(255,255,255,0.05)" }}>
        <p className="text-sm" style={{ color: "#71717a" }}>{trusted}</p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-8 @[1024px]:gap-12">
          {logoArr.map((l, i) => <span key={i} className="text-lg font-semibold opacity-60 transition-opacity hover:opacity-100" style={{ color: fg }}>{l}</span>)}
        </div>
        <div className="mt-8 flex flex-col items-center justify-center gap-2 @[480px]:flex-row">
          <span className="flex gap-1">{[0, 1, 2, 3, 4].map((i) => <span key={i}>{STAR}</span>)}</span>
          <span className="text-sm" style={{ color: "#a1a1aa" }}>{reviewText}</span>
        </div>
      </div>
    </section>
  );
}
