import { useEffect, useRef } from "react";

interface StormSceneProps {
  title?: string;
  subtitle?: string;
  eyebrow?: string;
  rainCount?: number;   // rain quantity
  wind?: number;        // airflow (px/s, +right / -left) → tilts the rain
  fallSpeed?: number;   // base fall speed (px/s)
  dropLength?: number;  // streak length (px)
  interval?: number;    // seconds between lightning strikes
  flashColor?: string;  // lightning tint (reflected by drops)
  rainColor?: string;
  clouds?: number;      // storm-cloud amount (0 = none) — glows on lightning
  accent?: string; bg?: string; fg?: string;
}

function hexToRgb(hex: string) {
  const h = hex.replace("#", "");
  return [parseInt(h.slice(0, 2) || "9d", 16), parseInt(h.slice(2, 4) || "b4", 16), parseInt(h.slice(4, 6) || "d0", 16)];
}

/** Dark rain + thunderstorm scene: tilt-by-wind rain, ground splash shatter,
 *  lightning bolts every ~interval seconds at varying intensity that the
 *  raindrops reflect. Everything is prop-driven. */
export default function StormScene({
  title = "The Storm Breaks",
  subtitle = "Rain falls sideways in the wind while lightning splits the dark.",
  eyebrow = "Nocturne",
  rainCount = 600,
  wind = 120,
  fallSpeed = 900,
  dropLength = 70,
  interval = 2,
  flashColor = "#dbe8ff",
  rainColor = "#9db4d0",
  clouds = 0.6,
  accent = "#8fb3ff",
  bg = "#05070d",
  fg = "#ffffff",
}: StormSceneProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  // live-updating params so slider changes apply without restarting the loop
  const params = useRef({ rainCount, wind, fallSpeed, dropLength, interval, flashColor, rainColor, clouds, bg });
  params.current = { rainCount, wind, fallSpeed, dropLength, interval, flashColor, rainColor, clouds, bg };

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let W = 1, H = 1, ground = 1;
    type Drop = { x: number; y: number; z: number };
    type Shard = { x: number; y: number; vx: number; vy: number; life: number };
    type Bolt = { pts: [number, number][]; branches: [number, number][][]; life: number; intensity: number };
    let drops: Drop[] = [];
    const shards: Shard[] = [];
    let bolts: Bolt[] = [];
    let flash = 0; // full-scene brightness 0..1
    let sinceStrike = 0;
    let nextStrike = params.current.interval;

    const rnd = (a: number, b: number) => a + Math.random() * (b - a);
    const newDrop = (top = false): Drop => ({ x: rnd(-0.2 * W, 1.2 * W), y: top ? rnd(-H, 0) : rnd(-H, ground), z: Math.random() });
    // storm clouds — dark billows near the top that glow when lightning fires
    type Cloud = { nx: number; ny: number; r: number; spd: number; o: number };
    const clouds: Cloud[] = Array.from({ length: 20 }, () => ({ nx: Math.random() * 1.3 - 0.15, ny: rnd(0.03, 0.36), r: rnd(0.14, 0.34), spd: rnd(0.003, 0.02) * (Math.random() < 0.5 ? -1 : 1), o: rnd(0.5, 1) }));
    const resize = () => {
      W = canvas.clientWidth || 1; H = canvas.clientHeight || 1;
      canvas.width = W; canvas.height = H; ground = H * 0.92;
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const buildBolt = (): Bolt => {
      const pts: [number, number][] = [];
      let x = rnd(W * 0.15, W * 0.85), y = 0;
      const targetX = x + rnd(-W * 0.12, W * 0.12);
      const steps = 18;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const cx = x + (targetX - x) * t + rnd(-1, 1) * W * 0.05 * (1 - t * 0.4);
        pts.push([cx, y]);
        y += ground / steps;
      }
      const branches: [number, number][][] = [];
      for (let b = 0; b < 3; b++) {
        const start = Math.floor(rnd(3, steps - 3));
        const br: [number, number][] = [pts[start]];
        let bx = pts[start][0], by = pts[start][1];
        const dir = Math.random() < 0.5 ? -1 : 1;
        for (let i = 0; i < 5; i++) { bx += dir * rnd(10, 40); by += rnd(20, 50); br.push([bx, by]); }
        branches.push(br);
      }
      return { pts, branches, life: 1, intensity: rnd(0.45, 1) };
    };
    const strike = () => { const bolt = buildBolt(); bolts.push(bolt); flash = Math.max(flash, bolt.intensity); };

    let raf = 0, last = performance.now();
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      const P = params.current;
      const [fr, fg2, fb] = hexToRgb(P.flashColor);
      const [rr, rg, rb] = hexToRgb(P.rainColor);

      // sync drop count to rain quantity
      if (drops.length < P.rainCount) for (let i = drops.length; i < P.rainCount; i++) drops.push(newDrop());
      else if (drops.length > P.rainCount) drops.length = P.rainCount;

      // background — dark vertical gradient
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, P.bg); g.addColorStop(1, "#020306");
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

      // lightning timing
      sinceStrike += dt;
      if (sinceStrike >= nextStrike) { strike(); sinceStrike = 0; nextStrike = P.interval * rnd(0.7, 1.3); }
      flash = Math.max(0, flash - dt * 2.8);

      // full-scene flash wash + ground bloom
      if (flash > 0.002) {
        ctx.fillStyle = `rgba(${fr},${fg2},${fb},${flash * 0.28})`;
        ctx.fillRect(0, 0, W, H);
        const bloom = ctx.createLinearGradient(0, ground - H * 0.4, 0, ground);
        bloom.addColorStop(0, "rgba(0,0,0,0)");
        bloom.addColorStop(1, `rgba(${fr},${fg2},${fb},${flash * 0.18})`);
        ctx.fillStyle = bloom; ctx.fillRect(0, ground - H * 0.4, W, H * 0.4);
      }

      // storm clouds — dark base, lit + glowing during lightning
      const cN = Math.round((P.clouds || 0) * clouds.length);
      for (let i = 0; i < cN; i++) {
        const c = clouds[i];
        const span = W * 1.3;
        const cx = (((c.nx * W + now * 0.001 * c.spd * W) % span) + span) % span - W * 0.15;
        const cy = c.ny * H;
        const rad = c.r * W * 0.5;
        const glow = flash * 0.9;
        const cr = Math.min(255, Math.round(26 + fr * glow)), cg = Math.min(255, Math.round(30 + fg2 * glow)), cb = Math.min(255, Math.round(42 + fb * glow));
        const cg2 = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad);
        cg2.addColorStop(0, `rgba(${cr},${cg},${cb},${(0.4 + glow * 0.6) * c.o})`);
        cg2.addColorStop(1, `rgba(${cr},${cg},${cb},0)`);
        ctx.fillStyle = cg2; ctx.beginPath(); ctx.ellipse(cx, cy, rad, rad * 0.55, 0, 0, Math.PI * 2); ctx.fill();
      }

      // bolts
      ctx.save();
      ctx.lineCap = "round"; ctx.lineJoin = "round";
      bolts = bolts.filter((b) => (b.life -= dt * 5) > 0);
      for (const b of bolts) {
        const a = Math.min(1, b.life) * b.intensity;
        ctx.shadowBlur = 24; ctx.shadowColor = `rgba(${fr},${fg2},${fb},${a})`;
        ctx.strokeStyle = `rgba(255,255,255,${a})`;
        ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.moveTo(b.pts[0][0], b.pts[0][1]);
        for (const [px, py] of b.pts) ctx.lineTo(px, py);
        ctx.stroke();
        ctx.lineWidth = 1; ctx.strokeStyle = `rgba(${fr},${fg2},${fb},${a * 0.7})`;
        for (const br of b.branches) { ctx.beginPath(); ctx.moveTo(br[0][0], br[0][1]); for (const [px, py] of br) ctx.lineTo(px, py); ctx.stroke(); }
      }
      ctx.restore();

      // rain — angle comes from (wind, fallSpeed)
      const lit = Math.min(1, flash * 1.6); // how strongly drops reflect the strike
      for (const d of drops) {
        const zf = 0.45 + d.z * 0.9;
        const vx = P.wind * zf, vy = P.fallSpeed * zf;
        d.x += vx * dt; d.y += vy * dt;
        if (d.y >= ground) {
          // shatter on impact
          if (shards.length < 700) for (let s = 0; s < 4; s++) shards.push({ x: d.x, y: ground, vx: rnd(-160, 160) + P.wind * 0.15, vy: -rnd(60, 220), life: 1 });
          d.y = rnd(-40, -4); d.x = rnd(-0.2 * W, 1.2 * W); d.z = Math.random();
          continue;
        }
        if (d.x < -0.25 * W) d.x += 1.4 * W; else if (d.x > 1.25 * W) d.x -= 1.4 * W;
        const len = P.dropLength * zf * 0.5;
        const inv = 1 / Math.hypot(vx, vy);
        const ex = d.x - vx * inv * len, ey = d.y - vy * inv * len;
        const baseA = 0.12 + d.z * 0.4;
        const cr = Math.round(rr + (fr - rr) * lit), cg = Math.round(rg + (fg2 - rg) * lit), cb = Math.round(rb + (fb - rb) * lit);
        ctx.strokeStyle = `rgba(${cr},${cg},${cb},${Math.min(0.9, baseA + lit * 0.5)})`;
        ctx.lineWidth = 0.6 + d.z * 1.3;
        ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(ex, ey); ctx.stroke();
      }

      // splashes
      for (let i = shards.length - 1; i >= 0; i--) {
        const s = shards[i];
        s.vy += 900 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt * 2.2;
        if (s.life <= 0) { shards.splice(i, 1); continue; }
        const a = s.life * (0.4 + lit * 0.5);
        ctx.fillStyle = `rgba(${Math.round(rr + (fr - rr) * lit)},${Math.round(rg + (fg2 - rg) * lit)},${Math.round(rb + (fb - rb) * lit)},${a})`;
        ctx.fillRect(s.x, s.y, 1.6, 1.6);
      }
    };
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); };
  }, []);

  return (
    <section className="relative flex min-h-screen w-full items-center justify-center overflow-hidden" style={{ background: bg, color: fg }}>
      <canvas ref={ref} className="pointer-events-none absolute inset-0 z-0 h-full w-full" />
      <div className="relative z-10 mx-auto max-w-3xl px-6 text-center">
        <div className="mb-5 text-xs font-medium uppercase tracking-[0.3em]" style={{ color: accent }}>{eyebrow}</div>
        <h1 className="font-semibold leading-[1.05] tracking-tight" style={{ fontSize: "clamp(2.75rem, 8vw, 6rem)", textShadow: `0 0 40px ${accent}55` }}>{title}</h1>
        <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed @[768px]:text-lg" style={{ color: `${fg}b3` }}>{subtitle}</p>
      </div>
    </section>
  );
}
