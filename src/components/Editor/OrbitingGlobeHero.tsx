"use client";
import { useEffect, useRef } from "react";

interface IconDef { src: string; alt: string; }
interface OrbitingGlobeHeroProps {
  eyebrow?: string;
  heading?: string;
  subtitle?: string;
  cta?: string;
  accent?: string;
  bg?: string;
  icons?: IconDef[];
}

const DEFAULT_ICONS: IconDef[] = [
  { src: "https://images.shadcnspace.com/assets/svgs/supabase.svg", alt: "Supabase" },
  { src: "https://images.shadcnspace.com/assets/svgs/gemini.svg", alt: "Gemini" },
  { src: "https://images.shadcnspace.com/assets/svgs/make.svg", alt: "Make" },
  { src: "https://images.shadcnspace.com/assets/svgs/figma.svg", alt: "Figma" },
  { src: "https://images.shadcnspace.com/assets/svgs/slack.svg", alt: "Slack" },
  { src: "https://images.shadcnspace.com/assets/svgs/clude.svg", alt: "Claude" },
  { src: "https://images.shadcnspace.com/assets/svgs/react.svg", alt: "React" },
  { src: "https://images.shadcnspace.com/assets/svgs/python.svg", alt: "Python" },
];

// ring geometry: [tailwind size classes, duration s, per-icon angles, icon count]
const ORBITS = [
  { size: "w-[26rem] h-[26rem] md:w-[45rem] md:h-[45rem]", duration: 18, angles: [-60, 0, 60] },
  { size: "w-[36rem] h-[36rem] md:w-[55rem] md:h-[55rem]", duration: 24, angles: [0, -90] },
  { size: "w-[44rem] h-[44rem] md:w-[66rem] md:h-[66rem]", duration: 30, angles: [-60, 0, 60] },
];

const ORBIT_CSS =
  "@keyframes og-cw{from{transform:rotate(var(--start-angle))}to{transform:rotate(calc(var(--start-angle) + 360deg))}}" +
  "@keyframes og-ccw{from{transform:rotate(var(--start-angle))}to{transform:rotate(calc(var(--start-angle) - 360deg))}}" +
  "@keyframes og-counter-cw{from{transform:rotate(var(--counter-offset,0deg))}to{transform:rotate(calc(var(--counter-offset,0deg) - 360deg))}}" +
  "@keyframes og-counter-ccw{from{transform:rotate(var(--counter-offset,0deg))}to{transform:rotate(calc(var(--counter-offset,0deg) + 360deg))}}";

/** Rotating point-cloud sphere on a canvas (replaces the external ParticleSphereAnimation). */
function ParticleSphere({ accent }: { accent: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const N = 640;
    const pts: { x: number; y: number; z: number }[] = [];
    const phi = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < N; i++) {
      const y = 1 - (i / (N - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const th = phi * i;
      pts.push({ x: Math.cos(th) * r, y, z: Math.sin(th) * r });
    }

    let size = 0;
    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      size = Math.max(1, Math.round(Math.min(rect.width, rect.height)));
      canvas.width = size;
      canvas.height = size;
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    let raf = 0;
    let a = 0;
    const tilt = 0.42;
    const draw = () => {
      raf = requestAnimationFrame(draw);
      a += 0.0035;
      ctx.clearRect(0, 0, size, size);
      const R = size * 0.46;
      const cx = size / 2;
      const cy = size / 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      const ct = Math.cos(tilt), st = Math.sin(tilt);
      for (const p of pts) {
        // rotate around Y then X
        const x1 = p.x * ca - p.z * sa;
        const z1 = p.x * sa + p.z * ca;
        const y1 = p.y * ct - z1 * st;
        const z2 = p.y * st + z1 * ct;
        const depth = (z2 + 1) / 2; // 0 back .. 1 front
        const sx = cx + x1 * R;
        const sy = cy - y1 * R;
        const dot = 0.5 + depth * 1.6;
        ctx.beginPath();
        ctx.arc(sx, sy, dot, 0, Math.PI * 2);
        ctx.fillStyle = accent;
        ctx.globalAlpha = 0.15 + depth * 0.85;
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };
    draw();
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [accent]);

  return (
    <div ref={wrapRef} className="pointer-events-none absolute bottom-0 left-1/2 z-10 aspect-square w-72 -translate-x-1/2 translate-y-1/2 md:w-[36rem]">
      <canvas ref={canvasRef} className="h-full w-full" />
    </div>
  );
}

/** Orbiting-circles hero: a rotating particle globe rising from the bottom, ringed
 *  by counter-rotating integration logos, beneath centered headline copy. */
export default function OrbitingGlobeHero({
  eyebrow = "Integrations",
  heading = "Connect your entire stack.",
  subtitle = "One hub that orbits around the tools your team already loves — synced, automated, always in motion.",
  cta = "Explore integrations",
  accent = "#6366f1",
  bg = "#08080b",
  icons = DEFAULT_ICONS,
}: OrbitingGlobeHeroProps) {
  const slices = [icons.slice(0, 3), icons.slice(3, 5), icons.slice(5, 8)];

  return (
    <section className="relative flex min-h-screen w-full flex-col overflow-hidden" style={{ background: bg, color: "#fff" }}>
      <style>{ORBIT_CSS}</style>

      <div className="relative z-20 mx-auto max-w-2xl px-6 pt-24 text-center md:pt-28">
        {eyebrow && (
          <span className="mb-5 inline-block rounded-full border border-white/15 px-3 py-1 text-xs font-medium uppercase tracking-[0.25em] text-white/70">
            {eyebrow}
          </span>
        )}
        <h1 className="text-4xl font-semibold tracking-tight sm:text-6xl">{heading}</h1>
        <p className="mx-auto mt-4 max-w-md text-base text-white/50">{subtitle}</p>
        {cta && (
          <button className="mt-8 rounded-full px-7 py-3 text-sm font-medium text-white" style={{ background: accent }}>
            {cta}
          </button>
        )}
      </div>

      {/* orbit assembly, anchored to bottom center */}
      <div className="relative w-full flex-1">
        <ParticleSphere accent={accent} />

        {ORBITS.map((orbit, index) => {
          const isCW = index % 2 === 0;
          const orbitAnim = isCW ? "og-cw" : "og-ccw";
          const counterAnim = isCW ? "og-counter-cw" : "og-counter-ccw";
          const base = slices[index] ?? [];
          const allIcons = [
            ...base.map((ic, i) => ({ ...ic, angle: orbit.angles[i] ?? 0 })),
            ...base.map((ic, i) => ({ ...ic, angle: (orbit.angles[i] ?? 0) + 180, alt: ic.alt + "-mirror" })),
          ];
          return (
            <div
              key={index}
              className={"absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 rounded-full border border-white/10 " + orbit.size}
            >
              {allIcons.map((iconData, iconIndex) => (
                <div
                  key={iconIndex}
                  className="absolute left-1/2 top-0 -ml-8 flex h-1/2 origin-bottom flex-col items-center justify-start"
                  style={{ ["--start-angle" as string]: iconData.angle + "deg", animation: orbitAnim + " " + orbit.duration + "s linear infinite" }}
                >
                  <div
                    className="relative z-10 -mt-8 rounded-full border border-white/10 p-3 sm:p-4"
                    style={{ ["--counter-offset" as string]: -iconData.angle + "deg", animation: counterAnim + " " + orbit.duration + "s linear infinite", background: bg }}
                  >
                    <img src={iconData.src} alt={iconData.alt} width={32} height={32} className="h-6 w-6 md:h-8 md:w-8" />
                  </div>
                </div>
              ))}
            </div>
          );
        })}
      </div>
    </section>
  );
}
