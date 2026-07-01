import { useEffect, useRef, useState } from "react";

export interface OrbitSlot { ring: number; angle: number; r: number; size: number; sq: boolean; glow: string }
export const ORBIT_SLOTS: OrbitSlot[] = [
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

export const ORBIT_CSS = [
  "@property --mt-a{syntax:'<angle>';initial-value:0deg;inherits:false}",
  "@keyframes mt-spin-l{to{transform:translate(-50%,-50%) rotate(-360deg)}}",
  "@keyframes mt-spin-r{to{transform:translate(-50%,-50%) rotate(360deg)}}",
  "@keyframes mt-blink{50%{opacity:0}}",
  "@keyframes mt-rot{to{--mt-a:360deg}}",
  ".mt-orbit{position:absolute;top:50%;left:50%;border-radius:50%;transform:translate(-50%,-50%)}",
  ".mt-orbit::before{content:'';position:absolute;inset:0;border-radius:50%;padding:1px;background:linear-gradient(180deg,rgba(217,161,255,0) 0%,rgba(217,161,255,1) 43%,rgba(217,161,255,0) 100%);-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude}",
  ".mt-brd{position:relative;border-radius:50px;overflow:hidden}",
  ".mt-brd::before{content:'';position:absolute;inset:-3px;border-radius:inherit;padding:3px;background:conic-gradient(from var(--mt-a),#A068FF,#070319,#A068FF,#070319,#A068FF);-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude;animation:mt-rot 3s linear infinite}",
  "@media (prefers-reduced-motion:reduce){.mt-orbit,.mt-brd::before{animation:none!important}}",
].join("");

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

export default function OrbitHero({ bgImage, heading, splitAt, cta, stat, statSuffix, statLabel, accent, avatars }: {
  bgImage: string; heading: string; splitAt: number; cta: string; stat: number; statSuffix: string; statLabel: string; accent: string; avatars: string[];
}) {
  const [typed, setTyped] = useState(0);
  const done = typed >= heading.length;
  useEffect(() => {
    let i = 0; let timer: any;
    const start = setTimeout(function step() { i++; setTyped(i); if (i < heading.length) timer = setTimeout(step, 35); }, 400);
    return () => { clearTimeout(start); clearTimeout(timer); };
  }, [heading]);
  const n = useCountUp(stat);
  const shown = heading.slice(0, typed);
  const darkPart = shown.slice(0, splitAt);
  const lightPart = shown.slice(splitAt);

  return (
    <section className="relative w-full overflow-hidden" style={{ minHeight: "100vh", background: `url("${bgImage}") center center / cover no-repeat`, fontFamily: "Inter, sans-serif" }}>
      <style>{ORBIT_CSS}</style>
      <div className="mx-auto flex min-h-screen max-w-[1920px] flex-col items-center gap-8 px-8 pt-28 @[1024px]:flex-row @[1024px]:justify-between @[1024px]:px-16">
        {/* left */}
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
        {/* right — orbits */}
        <div className="relative shrink-0 scale-[0.4] @[480px]:scale-50 @[768px]:scale-75 @[1024px]:scale-90 @[1280px]:scale-100" style={{ width: 720, height: 720 }}>
          {RINGS.map((d, ri) => (
            <div key={ri} className="mt-orbit" style={{ width: d, height: d, animation: `${RING_ANIM[ri]} linear infinite` }}>
              {ORBIT_SLOTS.filter((s) => s.ring === ri).map((s, k) => {
                const idx = ORBIT_SLOTS.indexOf(s);
                const src = avatars[idx] || avatars[idx % Math.max(1, avatars.length)] || "";
                return (
                  <img key={k} src={src} alt="" draggable={false}
                    style={{ position: "absolute", top: "50%", left: "50%", width: s.size, height: s.size, objectFit: "cover", borderRadius: s.sq ? 20 : "50%", boxShadow: `0 0 24px ${s.glow}aa`, transform: `translate(-50%,-50%) rotate(${s.angle}deg) translate(${d / 2}px) rotate(${-s.angle}deg)` }} />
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
