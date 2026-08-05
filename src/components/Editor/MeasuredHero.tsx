"use client";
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
].join("\n");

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
}
