import { useEffect, useRef } from "react";

interface WaterfallSplitProps {
  side?: "left" | "right"; // which side the waterfall sits on
  eyebrow?: string; title?: string; subtitle?: string; cta?: string; stat?: string;
  waterColor?: string; speed?: number; density?: number;
  accent?: string; bg?: string; fg?: string;
}

function hexToRgb(hex: string) {
  const h = hex.replace("#", "");
  return [parseInt(h.slice(0, 2) || "7f", 16), parseInt(h.slice(2, 4) || "b2", 16), parseInt(h.slice(4, 6) || "d9", 16)];
}

/** A section-height waterfall canvas (streaks + falling droplets + splash pool)
 *  on one side, with editable copy on the other. Water flows to the bottom. */
export default function WaterfallSplit({
  side = "right",
  eyebrow = "The descent",
  title = "The water gathers and falls.",
  subtitle = "Fed by the storm above, the current carves its way downward — patient, relentless, alive.",
  cta = "Follow the flow",
  stat = "1,200 L/min · fed by rainfall",
  waterColor = "#8ec5e8",
  speed = 1,
  density = 220,
  accent = "#8fb3ff",
  bg = "#070d14",
  fg = "#ffffff",
}: WaterfallSplitProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const params = useRef({ waterColor, speed, density, bg });
  params.current = { waterColor, speed, density, bg };

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let W = 1, H = 1, pool = 1;
    type Streak = { x: number; y: number; len: number; v: number; a: number };
    type Spray = { x: number; y: number; vx: number; vy: number; life: number };
    let streaks: Streak[] = [];
    const spray: Spray[] = [];
    const rnd = (a: number, b: number) => a + Math.random() * (b - a);
    const seed = (): Streak => ({ x: rnd(0, W), y: rnd(-H, H), len: rnd(30, 120), v: rnd(600, 1400), a: rnd(0.05, 0.35) });
    const resize = () => { W = canvas.clientWidth || 1; H = canvas.clientHeight || 1; canvas.width = W; canvas.height = H; pool = H * 0.86; };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    let raf = 0, last = performance.now();
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      const P = params.current;
      const [r, gg, b] = hexToRgb(P.waterColor);

      // sync streak count to density
      if (streaks.length < P.density) for (let i = streaks.length; i < P.density; i++) streaks.push(seed());
      else if (streaks.length > P.density) streaks.length = P.density;

      // water column background gradient
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, P.bg);
      g.addColorStop(0.85, `rgba(${r},${gg},${b},0.10)`);
      g.addColorStop(1, `rgba(${r},${gg},${b},0.22)`);
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

      // falling streaks
      ctx.lineCap = "round";
      for (const s of streaks) {
        s.y += s.v * P.speed * dt;
        if (s.y - s.len > pool) {
          if (spray.length < 500) for (let k = 0; k < 3; k++) spray.push({ x: s.x, y: pool, vx: rnd(-90, 90), vy: -rnd(40, 160), life: 1 });
          s.x = rnd(0, W); s.y = rnd(-H * 0.4, 0); s.len = rnd(30, 120); s.v = rnd(600, 1400); s.a = rnd(0.05, 0.35);
        }
        const yy = Math.min(s.y, pool);
        ctx.strokeStyle = `rgba(${r + 40},${gg + 30},${b + 20},${s.a})`;
        ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(s.x, yy - s.len); ctx.lineTo(s.x, yy); ctx.stroke();
      }

      // splash pool — bright blurred band + rising spray
      const pg = ctx.createLinearGradient(0, pool - 30, 0, H);
      pg.addColorStop(0, "rgba(0,0,0,0)");
      pg.addColorStop(0.4, `rgba(${r + 50},${gg + 45},${b + 40},0.28)`);
      pg.addColorStop(1, `rgba(${r},${gg},${b},0.10)`);
      ctx.fillStyle = pg; ctx.fillRect(0, pool - 30, W, H - pool + 30);
      ctx.save();
      ctx.shadowBlur = 18; ctx.shadowColor = `rgba(${r + 60},${gg + 55},${b + 50},0.5)`;
      for (let i = spray.length - 1; i >= 0; i--) {
        const p = spray[i];
        p.vy += 520 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt * 1.9;
        if (p.life <= 0) { spray.splice(i, 1); continue; }
        ctx.fillStyle = `rgba(${r + 60},${gg + 55},${b + 50},${p.life * 0.7})`;
        ctx.fillRect(p.x, p.y, 1.8, 1.8);
      }
      ctx.restore();
    };
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); };
  }, []);

  const Canvas = (
    <div className="relative h-[380px] overflow-hidden rounded-3xl lg:h-[620px]" style={{ background: bg }}>
      <canvas ref={ref} className="absolute inset-0 h-full w-full" />
      <div className="pointer-events-none absolute inset-0" style={{ boxShadow: `inset 0 0 120px ${bg}` }} />
    </div>
  );
  const Copy = (
    <div>
      <div className="mb-5 text-xs font-medium uppercase tracking-[0.28em]" style={{ color: accent }}>{eyebrow}</div>
      <h2 className="font-semibold leading-[1.08] tracking-tight" style={{ fontSize: "clamp(2rem, 4.5vw, 3.5rem)" }}>{title}</h2>
      <p className="mt-6 max-w-md leading-relaxed" style={{ color: `${fg}b3` }}>{subtitle}</p>
      {stat && <div className="mt-6 text-sm font-medium" style={{ color: accent }}>{stat}</div>}
      {cta && <button className="mt-8 rounded-full px-7 py-3.5 text-sm font-medium transition-transform hover:scale-105" style={{ background: accent, color: bg }}>{cta}</button>}
    </div>
  );

  return (
    <section className="w-full px-6 py-24 md:px-12" style={{ background: bg, color: fg }}>
      <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-2">
        {side === "left" ? <>{Canvas}{Copy}</> : <>{Copy}{Canvas}</>}
      </div>
    </section>
  );
}
