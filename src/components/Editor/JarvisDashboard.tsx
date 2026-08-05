"use client";
import { useEffect, useRef } from "react";

interface JarvisDashboardProps {
  title?: string;
  subtitle?: string;
  accent?: string;
  bg?: string;
}

/** JARVIS interactive dashboard — continuously animated canvas gauges, a live
 *  line graph and resource meters. */
export default function JarvisDashboard({
  title = "System Telemetry",
  subtitle = "Real-time diagnostics across every subsystem.",
  accent = "#22d3ee",
  bg = "#050608",
}: JarvisDashboardProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let w = 0, h = 0;
    const resize = () => {
      const r = wrap.getBoundingClientRect();
      w = canvas.width = Math.max(1, Math.round(r.width));
      h = canvas.height = Math.max(1, Math.round(r.height));
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    const hist: number[] = Array.from({ length: 120 }, () => 0.5);
    let raf = 0;
    let t = 0;

    const gauge = (cx: number, cy: number, rad: number, val: number, label: string) => {
      ctx.beginPath();
      ctx.arc(cx, cy, rad, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(255,255,255,0.08)";
      ctx.lineWidth = 6;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy, rad, -Math.PI / 2, -Math.PI / 2 + val * Math.PI * 2);
      ctx.strokeStyle = accent;
      ctx.lineWidth = 6;
      ctx.lineCap = "round";
      ctx.stroke();
      ctx.fillStyle = "#eaf6ff";
      ctx.textAlign = "center";
      ctx.font = "600 " + Math.round(rad * 0.5) + "px Inter, sans-serif";
      ctx.fillText(Math.round(val * 100) + "%", cx, cy + rad * 0.16);
      ctx.fillStyle = "rgba(234,246,255,0.5)";
      ctx.font = "500 11px Inter, sans-serif";
      ctx.fillText(label, cx, cy + rad + 20);
    };

    const draw = () => {
      raf = requestAnimationFrame(draw);
      t += 0.016;
      ctx.clearRect(0, 0, w, h);

      const cpu = 0.5 + Math.sin(t * 0.9) * 0.25 + Math.sin(t * 3.1) * 0.08;
      const mem = 0.55 + Math.sin(t * 0.5 + 1) * 0.2;
      const net = 0.5 + Math.sin(t * 1.4 + 2) * 0.3;

      const gy = h * 0.34;
      const gr = Math.min(w / 9, 46);
      gauge(w * 0.22, gy, gr, Math.max(0.02, Math.min(0.99, cpu)), "CPU");
      gauge(w * 0.5, gy, gr, Math.max(0.02, Math.min(0.99, mem)), "MEMORY");
      gauge(w * 0.78, gy, gr, Math.max(0.02, Math.min(0.99, net)), "NETWORK");

      // live line graph
      hist.push(0.5 + Math.sin(t * 2) * 0.28 + (Math.sin(t * 7) * 0.06));
      hist.shift();
      const gx0 = w * 0.08, gx1 = w * 0.92, gyBase = h * 0.82, gh = h * 0.28;
      ctx.beginPath();
      hist.forEach((v, i) => {
        const x = gx0 + (i / (hist.length - 1)) * (gx1 - gx0);
        const y = gyBase - v * gh;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      });
      ctx.strokeStyle = accent;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.lineTo(gx1, gyBase);
      ctx.lineTo(gx0, gyBase);
      ctx.closePath();
      const grd = ctx.createLinearGradient(0, gyBase - gh, 0, gyBase);
      grd.addColorStop(0, "rgba(34,211,238,0.25)");
      grd.addColorStop(1, "rgba(34,211,238,0)");
      ctx.fillStyle = grd;
      ctx.fill();
    };
    draw();
    return () => { cancelAnimationFrame(raf); ro.disconnect(); };
  }, [accent]);

  const alert = "#ff3b30";
  const meters = [
    { label: "POWER OUTPUT", v: 92, danger: false },
    { label: "THREAT LEVEL", v: 68, danger: true },
    { label: "CORE LOAD", v: 64, danger: false },
    { label: "SIGNAL", v: 88, danger: false },
  ];

  return (
    <section className="relative w-full overflow-hidden px-6 py-24" style={{ background: bg, color: "#eaf6ff" }}>
      <div className="mx-auto max-w-6xl">
        <div className="mb-3 text-xs font-medium uppercase tracking-[0.3em]" style={{ color: accent }}>Interactive Dashboard</div>
        <h2 className="max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h2>
        <p className="mt-3 max-w-lg text-sm text-white/50">{subtitle}</p>

        <div className="mt-10 grid gap-4 md:grid-cols-[2fr_1fr]">
          <div ref={wrapRef} className="relative h-[360px] rounded-2xl border border-white/10 bg-white/[0.02] p-4 backdrop-blur-sm">
            <canvas ref={canvasRef} className="h-full w-full" />
          </div>
          <div className="flex flex-col justify-center gap-5 rounded-2xl border border-white/10 bg-white/[0.02] p-6 backdrop-blur-sm">
            {meters.map((m) => {
              const c = m.danger ? alert : accent;
              return (
                <div key={m.label}>
                  <div className="mb-2 flex justify-between text-[11px] tracking-widest text-white/50">
                    <span>{m.label}</span>
                    <span style={{ color: c }}>{m.v}%</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                    <div className="h-full rounded-full" style={{ width: m.v + "%", background: c, boxShadow: "0 0 12px " + c }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
