"use client";
import { useEffect, useRef, useState } from "react";

interface JarvisHeroProps {
  heading?: string;
  subheading?: string;
  description?: string;
  cta1?: string;
  cta2?: string;
  accent?: string;
  alert?: string;
  bg?: string;
}

const JARVIS_CSS =
  "@keyframes jv-spin{to{transform:rotate(360deg)}}" +
  "@keyframes jv-spin-rev{to{transform:rotate(-360deg)}}" +
  "@keyframes jv-pulse{0%,100%{opacity:.55;transform:scale(1)}50%{opacity:1;transform:scale(1.06)}}" +
  "@keyframes jv-blink{0%,100%{opacity:.15}50%{opacity:1}}" +
  "@keyframes jv-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-12px)}}" +
  "@keyframes jv-scan{0%{transform:translateY(-10%);opacity:0}10%{opacity:.7}90%{opacity:.7}100%{transform:translateY(110%);opacity:0}}" +
  "@keyframes jv-alert{0%,100%{opacity:.35;box-shadow:0 0 0 0 rgba(255,59,48,0)}50%{opacity:1;box-shadow:0 0 22px 2px rgba(255,59,48,0.35)}}";

// HUD "windows" drifting behind the eye. err:true = red alert window.
const WINDOWS = [
  { l: "4%", t: "16%", w: 210, title: "CORE.TEMP", err: false, lines: ["42.6°C", "NOMINAL"], d: 0, dur: 9 },
  { l: "77%", t: "12%", w: 220, title: "POWER.DIST", err: false, lines: ["98.2%", "STABLE"], d: 1.4, dur: 11 },
  { l: "3%", t: "58%", w: 205, title: "NEURAL.NET", err: false, lines: ["ACTIVE", "12.8M ops/s"], d: 0.8, dur: 10 },
  { l: "78%", t: "56%", w: 225, title: "SATELLITE", err: false, lines: ["LOCKED", "GEO-4471"], d: 2.1, dur: 12 },
  { l: "40%", t: "6%", w: 180, title: "RADAR.SWEEP", err: false, lines: ["SCANNING…"], d: 1.1, dur: 8 },
  { l: "62%", t: "76%", w: 200, title: "ARMOR.INT", err: false, lines: ["100%"], d: 1.9, dur: 13 },
  { l: "18%", t: "80%", w: 210, title: "REACTOR.FLUX", err: true, lines: ["⚠ OVERLOAD", "87% → RISING"], d: 0.5, dur: 9.5 },
  { l: "70%", t: "34%", w: 190, title: "SIGNAL", err: true, lines: ["⚠ SIGNAL LOST", "RECONNECTING"], d: 1.7, dur: 10.5 },
];

/** JARVIS hero — Iron-Man palette (arc-reactor blue-white + alert red) with a
 *  rotating holographic eye, drifting HUD windows, error/alert panels, corner
 *  brackets, scanning beam and cursor-reactive parallax. */
export default function JarvisHero({
  heading = "JARVIS",
  subheading = "An Advanced Artificial Intelligence Interface",
  description = "Experience the future of intelligent computing through a cinematic AI operating system that analyzes, learns, visualizes, and responds in real time.",
  cta1 = "Launch System",
  cta2 = "Explore Interface",
  accent = "#9bd6ff",
  alert = "#ff3b30",
  bg = "#050608",
}: JarvisHeroProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const eyeRef = useRef<HTMLDivElement>(null);
  const panelWrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hot, setHot] = useState(false);

  useEffect(() => {
    if (!document.getElementById("jarvis-css")) {
      const s = document.createElement("style");
      s.id = "jarvis-css";
      s.textContent = JARVIS_CSS;
      document.head.appendChild(s);
    }
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    let raf = 0;
    let tx = 0, ty = 0, cx = 0, cy = 0;
    const onMove = (e: MouseEvent) => {
      const r = section.getBoundingClientRect();
      tx = (e.clientX - r.left) / r.width - 0.5;
      ty = (e.clientY - r.top) / r.height - 0.5;
    };
    const onLeave = () => { tx = 0; ty = 0; };
    section.addEventListener("mousemove", onMove);
    section.addEventListener("mouseleave", onLeave);
    const loop = () => {
      raf = requestAnimationFrame(loop);
      cx += (tx - cx) * 0.06;
      cy += (ty - cy) * 0.06;
      if (eyeRef.current)
        eyeRef.current.style.transform =
          "translate(" + (cx * 26).toFixed(2) + "px," + (cy * 26).toFixed(2) + "px) perspective(900px) rotateY(" + (cx * 16).toFixed(2) + "deg) rotateX(" + (-cy * 16).toFixed(2) + "deg)";
      if (panelWrapRef.current)
        panelWrapRef.current.style.transform = "translate(" + (cx * -42).toFixed(2) + "px," + (cy * -42).toFixed(2) + "px)";
    };
    loop();
    return () => {
      cancelAnimationFrame(raf);
      section.removeEventListener("mousemove", onMove);
      section.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    if (!section || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let w = 0, h = 0;
    const resize = () => {
      const r = section.getBoundingClientRect();
      w = canvas.width = Math.max(1, Math.round(r.width));
      h = canvas.height = Math.max(1, Math.round(r.height));
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(section);
    const N = 95;
    const ps = Array.from({ length: N }, () => ({ x: Math.random(), y: Math.random(), s: 0.4 + Math.random() * 1.6, v: 0.02 + Math.random() * 0.06, a: Math.random(), red: Math.random() < 0.15 }));
    let raf = 0;
    const draw = () => {
      raf = requestAnimationFrame(draw);
      ctx.clearRect(0, 0, w, h);
      for (const p of ps) {
        p.y -= p.v / 100;
        if (p.y < 0) p.y = 1;
        p.a += 0.02;
        ctx.beginPath();
        ctx.arc(p.x * w, p.y * h, p.s, 0, Math.PI * 2);
        ctx.fillStyle = p.red ? alert : accent;
        ctx.globalAlpha = 0.12 + Math.abs(Math.sin(p.a)) * 0.38;
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };
    draw();
    return () => { cancelAnimationFrame(raf); ro.disconnect(); };
  }, [accent, alert]);

  const spd = hot ? 0.55 : 1;
  const ring = (size: number, dur: number, rev: boolean, opts: React.CSSProperties) => (
    <div className="absolute rounded-full" style={{ width: size, height: size, left: "50%", top: "50%", marginLeft: -size / 2, marginTop: -size / 2, animation: (rev ? "jv-spin-rev " : "jv-spin ") + (dur * spd) + "s linear infinite", ...opts }} />
  );
  const bracket = (pos: React.CSSProperties) => (
    <div className="absolute h-10 w-10" style={{ ...pos, borderColor: accent, opacity: 0.5 }} />
  );

  return (
    <section ref={sectionRef} className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden px-6 py-24 text-center" style={{ background: bg, color: "#eaf6ff" }}>
      <div className="pointer-events-none absolute inset-0" style={{ background: "radial-gradient(60% 50% at 50% 45%, rgba(155,214,255,0.12), transparent 70%), radial-gradient(45% 40% at 82% 82%, rgba(255,59,48,0.08), transparent 70%)" }} />
      <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 z-0 h-full w-full" />

      {/* scanning beam */}
      <div className="pointer-events-none absolute inset-x-0 z-0 h-24" style={{ background: "linear-gradient(180deg, transparent, " + accent + "22, transparent)", animation: "jv-scan 6s linear infinite" }} />

      {/* corner HUD brackets */}
      <div className="pointer-events-none absolute inset-6 z-0">
        {bracket({ left: 0, top: 0, borderLeft: "2px solid", borderTop: "2px solid" })}
        {bracket({ right: 0, top: 0, borderRight: "2px solid", borderTop: "2px solid" })}
        {bracket({ left: 0, bottom: 0, borderLeft: "2px solid", borderBottom: "2px solid" })}
        {bracket({ right: 0, bottom: 0, borderRight: "2px solid", borderBottom: "2px solid" })}
      </div>

      {/* top system status strip */}
      <div className="pointer-events-none absolute left-1/2 top-6 z-10 flex -translate-x-1/2 items-center gap-4 rounded-full border px-5 py-1.5 text-[10px] tracking-[0.25em] backdrop-blur-sm" style={{ borderColor: "rgba(155,214,255,0.25)", background: "rgba(155,214,255,0.04)" }}>
        <span className="flex items-center gap-1.5" style={{ color: accent }}><span className="h-1.5 w-1.5 rounded-full" style={{ background: accent, boxShadow: "0 0 8px " + accent }} /> SYS.LINK ONLINE</span>
        <span className="text-white/30">FLUX 98%</span>
        <span className="flex items-center gap-1.5" style={{ color: alert }}><span className="h-1.5 w-1.5 rounded-full" style={{ background: alert, animation: "jv-blink 1s ease-in-out infinite" }} /> SECTOR-7 ALERT</span>
      </div>

      {/* HUD windows */}
      <div ref={panelWrapRef} className="pointer-events-none absolute inset-0 z-0">
        {WINDOWS.map((win, i) => {
          const c = win.err ? alert : accent;
          return (
            <div key={i} className="absolute overflow-hidden rounded-lg border backdrop-blur-sm" style={{ left: win.l, top: win.t, width: win.w, borderColor: win.err ? "rgba(255,59,48,0.4)" : "rgba(155,214,255,0.25)", background: win.err ? "rgba(255,59,48,0.05)" : "rgba(155,214,255,0.03)", opacity: win.err ? 0.6 : 0.22, animation: (win.err ? "jv-alert 1.6s ease-in-out infinite, " : "") + "jv-float " + win.dur + "s ease-in-out " + win.d + "s infinite" }}>
              {/* title bar */}
              <div className="flex items-center justify-between px-2.5 py-1" style={{ borderBottom: "1px solid " + (win.err ? "rgba(255,59,48,0.3)" : "rgba(155,214,255,0.2)") }}>
                <span className="flex items-center gap-1">
                  <span className="h-1.5 w-1.5 rounded-full" style={{ background: c }} />
                  <span className="h-1.5 w-1.5 rounded-full" style={{ background: c, opacity: 0.5 }} />
                  <span className="h-1.5 w-1.5 rounded-full" style={{ background: c, opacity: 0.3 }} />
                </span>
                <span className="text-[8px] tracking-[0.25em]" style={{ color: c }}>{win.title}</span>
              </div>
              <div className="px-3 py-2 text-left">
                {win.lines.map((ln, k) => (
                  <div key={k} className={k === 0 ? "text-sm font-semibold" : "text-[10px]"} style={{ color: k === 0 ? "#eaf6ff" : c }}>{ln}</div>
                ))}
                <div className="mt-2 flex gap-0.5">
                  {Array.from({ length: 12 }).map((_, b) => (
                    <span key={b} className="h-3 w-1 rounded-sm" style={{ background: c, opacity: 0.2 + ((b + i) % 4) * 0.2 }} />
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* AI EYE */}
      <div ref={eyeRef} className="relative z-10 mb-12" style={{ width: 340, height: 340, transition: "filter .4s", filter: hot ? "brightness(1.45)" : "brightness(1)" }} onMouseEnter={() => setHot(true)} onMouseLeave={() => setHot(false)}>
        {ring(360, 22, false, { border: "1px solid rgba(255,59,48,0.35)", animation: "jv-alert 2.4s ease-in-out infinite" })}
        {ring(340, 26, false, { border: "1px solid rgba(155,214,255,0.4)", boxShadow: "0 0 40px rgba(155,214,255,0.18) inset" })}
        {ring(300, 20, true, { border: "1px dashed rgba(155,214,255,0.5)" })}
        {ring(250, 14, false, { border: "2px solid transparent", borderTopColor: accent, borderRightColor: "rgba(155,214,255,0.3)" })}
        {ring(200, 30, true, { border: "1px solid rgba(255,255,255,0.12)" })}
        {ring(250, 6, false, { background: "conic-gradient(from 0deg, " + accent + "66, transparent 42%)", maskImage: "radial-gradient(circle, transparent 55%, #000 56%)", WebkitMaskImage: "radial-gradient(circle, transparent 55%, #000 56%)" })}
        {Array.from({ length: 12 }).map((_, i) => (
          <span key={i} className="absolute h-1.5 w-1.5 rounded-full" style={{ left: "50%", top: "50%", background: i % 6 === 0 ? alert : accent, transform: "rotate(" + i * 30 + "deg) translateY(-158px)", transformOrigin: "0 0", marginLeft: -3, marginTop: -3, animation: "jv-blink " + (1.4 + (i % 5) * 0.3) + "s ease-in-out infinite" }} />
        ))}
        {/* arc-reactor core (blue-white) */}
        <div className="absolute rounded-full" style={{ width: 120, height: 120, left: "50%", top: "50%", marginLeft: -60, marginTop: -60, background: "radial-gradient(circle, #ffffff 0%, " + accent + " 40%, rgba(155,214,255,0.15) 70%, transparent 72%)", boxShadow: "0 0 70px " + accent, animation: "jv-pulse 2.6s ease-in-out infinite" }} />
        <div className="absolute rounded-full" style={{ width: 34, height: 34, left: "50%", top: "50%", marginLeft: -17, marginTop: -17, background: "#ffffff", boxShadow: "0 0 34px #fff" }} />
      </div>

      {/* Hero text */}
      <div className="relative z-10">
        <h1 className="text-6xl font-bold tracking-[0.15em] sm:text-8xl" style={{ textShadow: "0 0 40px " + accent + "aa", background: "linear-gradient(180deg,#ffffff, " + accent + ")", WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>{heading}</h1>
        <p className="mt-4 text-sm uppercase tracking-[0.35em]" style={{ color: accent }}>{subheading}</p>
        <p className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-white/60 sm:text-base">{description}</p>
        <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
          <button className="rounded-md px-7 py-3 text-sm font-medium tracking-wide transition-all" style={{ color: "#050608", background: accent, boxShadow: "0 0 30px " + accent + "88" }}>{cta1}</button>
          <button className="rounded-md border px-7 py-3 text-sm font-medium tracking-wide transition-all" style={{ borderColor: alert, color: alert, boxShadow: "0 0 20px " + alert + "33 inset" }}>{cta2}</button>
        </div>
      </div>
    </section>
  );
}
