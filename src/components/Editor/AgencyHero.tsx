import { useRef, useState, useEffect } from "react";

interface AgencyHeroProps {
  outlineImg?: string; realImg?: string; headline1?: string; headline2?: string;
  sub?: string; cta?: string; accent?: string; accent2?: string; bg?: string; fg?: string;
}

/** Scroll-driven mask reveal: sketch city → realistic city as a clip circle expands.
 *  Progress is measured from the section's own rect (capture-phase scroll listener),
 *  so it works whether the scroller is the window or a nested overflow container. */
export default function AgencyHero({
  outlineImg = "https://res.cloudinary.com/dprydfxok/image/upload/v1782890197/hero_city_outline_fzg37d.jpg",
  realImg = "https://res.cloudinary.com/dprydfxok/image/upload/v1782890197/hero_city_iglhwn.jpg",
  headline1 = "Imagine the Future",
  headline2 = "Build the Reality",
  sub = "We design and build digital experiences that move brands forward.",
  cta = "Start Project",
  accent = "#00f0ff",
  accent2 = "#b026ff",
  bg = "#0c1128",
  fg = "#ffffff",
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
    // capture: true → also catches scroll from a nested overflow-y-auto container
    window.addEventListener("scroll", onScroll, true);
    window.addEventListener("resize", onScroll);
    return () => { window.removeEventListener("scroll", onScroll, true); window.removeEventListener("resize", onScroll); cancelAnimationFrame(raf); };
  }, []);

  const clip = `circle(${prog * 150}% at 50% 50%)`;
  const scale = 1 + prog * 0.15;

  return (
    <section ref={ref} className="relative w-full" style={{ height: "300vh", background: bg, color: fg }}>
      <div className="sticky top-0 flex h-screen w-full items-center justify-center overflow-hidden">
        {/* base layer — sketch outline */}
        <div className="absolute inset-0" style={{ transform: `scale(${scale})` }}>
          <img src={outlineImg} alt="" className="h-full w-full object-cover opacity-70" />
          <div className="absolute inset-0" style={{ background: `${bg}66` }} />
        </div>
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center px-6 text-center">
          <h1 className="font-black leading-[1.1] tracking-tighter" style={{ fontSize: "clamp(2.5rem, 9vw, 7rem)", color: fg }}>{headline1}</h1>
        </div>

        {/* top layer — realistic, revealed by expanding clip circle */}
        <div className="absolute inset-0" style={{ clipPath: clip, WebkitClipPath: clip }}>
          <img src={realImg} alt="City skyline" className="h-full w-full object-cover" style={{ transform: `scale(${scale})` }} />
          <div className="absolute inset-0" style={{ background: `linear-gradient(to top, ${bg}, ${bg}66 40%, transparent)` }} />
          <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
            <h1 className="font-black leading-[1.1] tracking-tighter" style={{ fontSize: "clamp(2.5rem, 9vw, 7rem)", backgroundImage: `linear-gradient(135deg, ${accent}, ${accent2})`, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>{headline2}</h1>
            <p className="mt-6 max-w-xl text-base @[768px]:text-lg" style={{ color: "#d1d5db" }}>{sub}</p>
            <button className="mt-8 rounded-full bg-white px-8 py-3.5 text-sm font-semibold text-black transition-transform hover:scale-105 active:scale-95" style={{ boxShadow: "0 0 20px rgba(255,255,255,0.2)" }}>{cta}</button>
          </div>
        </div>

        {/* scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce" style={{ color: fg, opacity: 1 - prog }}>
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6" /></svg>
        </div>
      </div>
    </section>
  );
}
