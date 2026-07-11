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
    // rgb of the trailing fade, from the bg hex
    const m = bg.replace("#", "");
    const rr = parseInt(m.slice(0, 2) || "05", 16), gg = parseInt(m.slice(2, 4) || "05", 16), bb = parseInt(m.slice(4, 6) || "05", 16);
    let raf = 0, last = 0;
    const draw = (t: number) => {
      raf = requestAnimationFrame(draw);
      if (t - last < 33) return; // ~30fps for the choppy terminal look
      last = t;
      ctx.fillStyle = `rgba(${rr},${gg},${bb},0.05)`;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = color;
      ctx.font = `${font}px monospace`;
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

/** Cyberpunk "Matrix" hero: digital-rain canvas, glass navbar, neon headline. */
export default function MatrixHero({
  logo = "NEXUS",
  links = "About | Services | Solutions | AI Products | FAQ",
  navCta = "Book Demo",
  headline = "Awaken to the Real World",
  sub = "Jack into the network. From automation to smart insights, our deep learning solutions rewrite what's possible.",
  cta = "> Initialize System",
  partners = "Visa | Square | Vercel | Google | Uber",
  accent = "#00ff41",
  accent2 = "#008f11",
  bg = "#050505",
  fg = "#ffffff",
}: MatrixHeroProps) {
  const linkArr = links.split("|").map((s) => s.trim()).filter(Boolean);
  const partnerArr = partners.split("|").map((s) => s.trim()).filter(Boolean);
  const glass: React.CSSProperties = { background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", backdropFilter: "blur(12px)", WebkitBackdropFilter: "blur(12px)" };

  return (
    <section className="relative flex min-h-screen w-full flex-col items-center overflow-hidden" style={{ background: bg, color: fg }}>
      <MatrixRain color={accent} bg={bg} />
      <div className="pointer-events-none absolute inset-0 z-[1]" style={{ background: "rgba(0,0,0,0.4)" }} />
      {/* glow orbs */}
      <div className="pointer-events-none absolute left-[-10%] top-[-20%] z-[1] h-1/2 w-1/2 rounded-full" style={{ background: accent, opacity: 0.04, filter: "blur(120px)" }} />
      <div className="pointer-events-none absolute right-[-10%] top-[10%] z-[1] h-2/5 w-2/5 rounded-full" style={{ background: accent2, opacity: 0.04, filter: "blur(100px)" }} />

      {/* navbar */}
      <motion.nav initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.8, ease: "easeOut" }} className="relative z-50 flex w-full items-center justify-between px-8 py-8 @[900px]:px-16">
        <div className="flex items-center gap-3">
          <span className="grid place-items-center rounded-md p-3" style={{ color: accent, background: `${accent}1a`, border: `1px solid ${accent}4d` }}>
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="4 17 10 11 4 5" /><line x1="12" y1="19" x2="20" y2="19" /></svg>
          </span>
          <span className="font-mono text-2xl font-bold tracking-widest @[768px]:text-3xl">{logo}<span className="animate-pulse" style={{ color: accent }}>_</span></span>
        </div>
        <div className="hidden items-center gap-10 rounded-full px-10 py-4 @[1024px]:flex" style={glass}>
          {linkArr.map((l, i) => <a key={i} href="#" className="text-base text-gray-300 transition-colors hover:text-white">{l}</a>)}
        </div>
        <button className="rounded-full px-6 py-3 font-mono text-sm font-medium transition-all hover:bg-white/10" style={{ ...glass, color: accent, borderColor: `${accent}4d` }}>{navCta}</button>
      </motion.nav>

      {/* hero */}
      <div className="relative z-10 mx-auto flex w-full max-w-5xl flex-col items-center px-6 pb-20 pt-24 text-center @[768px]:pt-36">
        <motion.h1 initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 1, delay: 0.2 }} className="font-semibold leading-[1.1] tracking-tight" style={{ fontSize: "clamp(3rem, 9vw, 5rem)", textShadow: `0 0 20px ${accent}66` }}>{headline}</motion.h1>
        <motion.p initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 1, delay: 0.4 }} className="mt-6 max-w-2xl font-mono leading-relaxed @[768px]:text-xl" style={{ color: "#a0d2ab" }}>{sub}</motion.p>
        <motion.button initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.8, delay: 0.6 }} className="mt-10 rounded-full px-10 py-4 font-mono tracking-wide transition-all hover:bg-white/10 @[768px]:text-xl" style={{ ...glass, color: accent, borderColor: `${accent}66`, boxShadow: `0 0 30px ${accent}33` }}>{cta}</motion.button>
      </div>

      {/* partners */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1, delay: 0.8 }} className="relative z-10 mx-auto mb-16 mt-4 flex w-full max-w-4xl flex-wrap items-center justify-center gap-10 px-6 opacity-60 transition-opacity hover:opacity-100 @[768px]:gap-16">
        {partnerArr.map((n, i) => <span key={i} className="font-mono text-lg font-semibold text-gray-300">{n}</span>)}
      </motion.div>
    </section>
  );
}
