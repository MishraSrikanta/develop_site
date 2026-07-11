import { useEffect, useRef, useState } from "react";

const ALTO_CSS = `@keyframes alto-tagPulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.5;transform:scale(.75)}}
.alto-tag-pulse{animation:alto-tagPulse 2.4s ease-in-out infinite}
@keyframes alto-scrollLine{0%{clip-path:inset(0 0 100% 0);opacity:0}30%{clip-path:inset(0 0 0 0);opacity:.6}70%{clip-path:inset(0 0 0 0);opacity:.6}100%{clip-path:inset(100% 0 0 0);opacity:0}}
.alto-scroll-line{animation:alto-scrollLine 2.8s ease-in-out infinite}
@keyframes alto-softSweep{0%{-webkit-mask-position:200% 0;mask-position:200% 0;opacity:0}15%{opacity:1}85%{opacity:1}100%{-webkit-mask-position:-100% 0;mask-position:-100% 0;opacity:0}}
.alto-sweep{-webkit-mask-image:linear-gradient(to right,transparent 0%,black 20%,black 80%,transparent 100%);mask-image:linear-gradient(to right,transparent 0%,black 20%,black 80%,transparent 100%);-webkit-mask-size:200% 100%;mask-size:200% 100%;-webkit-mask-repeat:no-repeat;mask-repeat:no-repeat;animation:alto-softSweep 8s infinite linear;opacity:0}`;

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
  head1 = "Spaces that hold",
  headItalic = "light, warmth",
  head3 = "and a quiet sense of luxury.",
  primaryCta = "Explore Projects",
  secondaryCta = "Book Consultation",
  stats = "12::Years | 240::Projects | 18::Awards",
  baseImg = "https://res.cloudinary.com/dprydfxok/image/upload/v1782973434/interior-desing-hero_pahfv0.png",
  outlineImg = "https://res.cloudinary.com/dprydfxok/image/upload/v1782973999/interior-desing-hero-outline_bahcaa.png",
  video = "https://res.cloudinary.com/dprydfxok/video/upload/v1782477674/hero-interior-design-video_uumnpx.webm",
  cardTag = "Featured",
  cardTitle = "Luxury Penthouse",
  cardLocation = "Dubai Marina",
  cardMeta = "Area::640 m² | Scope::Full Interior | Year::2026",
  vertical = "Curated Spaces — 2026",
  accent = "#C9A56A",
  bg = "#FAF8F4",
  fg = "#111111",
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

      {/* background layers */}
      <img src={baseImg} alt="" className="absolute inset-0 z-0 h-full w-full object-cover" draggable={false} />
      <img src={outlineImg} alt="" className={`absolute inset-0 z-[1] h-full w-full object-cover invert ${ended ? "alto-sweep" : ""}`} style={{ opacity: 0 }} draggable={false} />
      <video src={video} autoPlay muted playsInline onEnded={() => setEnded(true)} className={`absolute inset-0 z-[2] h-full w-full object-cover transition-opacity duration-1000 ${ended ? "opacity-0" : "opacity-100"}`} />

      {/* grading overlays */}
      <div className="pointer-events-none absolute inset-0 z-[3]" style={{ background: `linear-gradient(to right, ${bg}ee 0%, ${bg}c7 28%, ${bg}6b 52%, ${bg}10 72%, ${bg}00 88%)` }} />
      <div className="pointer-events-none absolute inset-0 z-[3]" style={{ background: "linear-gradient(155deg, rgba(201,165,106,0.08) 0%, rgba(180,120,60,0.05) 40%, rgba(20,14,6,0.18) 100%)", mixBlendMode: "multiply" }} />
      <div className="pointer-events-none absolute inset-x-0 top-0 z-[3] h-[250px]" style={{ background: `linear-gradient(to bottom, ${bg}4d, transparent)` }} />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[3] h-[35%]" style={{ background: "linear-gradient(to top, rgba(0,0,0,0.12), transparent)" }} />
      <div className="pointer-events-none absolute z-[3]" style={{ top: "-5%", right: "5%", width: "45%", height: "55%", background: "radial-gradient(circle, rgba(255,220,150,0.10), transparent 70%)", filter: "blur(40px)" }} />

      {/* content */}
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
            <button className="group inline-flex items-center gap-2 rounded-full text-white transition-all hover:-translate-y-0.5" style={{ background: accent, padding: "17px 34px", fontSize: 14, letterSpacing: "0.07em" }}>
              {primaryCta}
              <svg className="transition-transform group-hover:translate-x-1" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M12 5l7 7-7 7" /></svg>
            </button>
            <button className="border-b pb-0.5 font-light transition-colors" style={{ color: "#6E6E6E", fontSize: 15, borderColor: "rgba(110,110,110,0.35)" }}>{secondaryCta}</button>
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

      {/* floating glass card */}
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

      {/* scroll indicator */}
      <div className="absolute bottom-8 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-3">
        <span className="text-[9px] uppercase" style={{ letterSpacing: "0.22em", color: "#555555" }}>Scroll</span>
        <span className="alto-scroll-line h-14 w-px" style={{ background: `linear-gradient(to bottom, transparent, ${accent})` }} />
      </div>

      {/* vertical right text */}
      <div className="absolute right-4 top-1/2 z-10 hidden -translate-y-1/2 rotate-90 text-[9px] uppercase md:block" style={{ letterSpacing: "0.30em", color: "rgba(255,255,255,0.3)" }}>{vertical}</div>
    </section>
  );
}
