import { useEffect, useRef } from "react";

import { ShaderBackgroundLive } from "@/components/three/ThreeLive";

/** Visual preview of the site-wide background effects inside the canvas. */
export function BackgroundEffect({ type, primary, image }: { type: string; primary: string; image?: string }) {
  if (type === "none") return null;
  if (type === "shader")
    return (
      <div className="pointer-events-none absolute inset-0">
        <ShaderBackgroundLive preset="aurora" color={primary} />
      </div>
    );
  if (type === "image")
    return (
      <div
        className="pointer-events-none absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: image ? `url(${image})` : undefined, opacity: 0.5 }}
      />
    );
  if (type === "grid")
    return (
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.15]"
        style={{
          backgroundImage: `linear-gradient(${primary}33 1px, transparent 1px), linear-gradient(90deg, ${primary}33 1px, transparent 1px)`,
          backgroundSize: "40px 40px",
        }}
      />
    );
  if (type === "aurora")
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-20 left-10 h-72 w-72 rounded-full blur-3xl opacity-40 animate-aurora" style={{ background: primary }} />
        <div className="absolute bottom-0 right-10 h-72 w-72 rounded-full blur-3xl opacity-30 animate-aurora" style={{ background: "#27e8c8", animationDelay: "-4s" }} />
      </div>
    );
  if (type === "mesh")
    return (
      <div
        className="pointer-events-none absolute inset-0 opacity-50"
        style={{
          background: `radial-gradient(at 20% 20%, ${primary}55, transparent 40%), radial-gradient(at 80% 0%, #27e8c855, transparent 40%), radial-gradient(at 50% 90%, #ec489955, transparent 40%)`,
        }}
      />
    );
  if (type === "noise")
    return (
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
        }}
      />
    );
  if (type === "blobs")
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute h-72 w-72 rounded-full blur-3xl opacity-40 animate-aurora" style={{ background: primary, top: "8%", left: "12%" }} />
        <div className="absolute h-80 w-80 rounded-full blur-3xl opacity-30 animate-aurora" style={{ background: "#a78bfa", bottom: "4%", right: "8%", animationDelay: "-3s" }} />
        <div className="absolute h-64 w-64 rounded-full blur-3xl opacity-30 animate-aurora" style={{ background: "#22d3ee", top: "42%", left: "55%", animationDelay: "-6s" }} />
      </div>
    );
  if (type === "particles" || type === "stars" || type === "rain" || type === "snow" || type === "fireflies")
    return <CanvasField variant={type} primary={primary} />;
  return null;
}

/** Canvas particle field — particles | stars | rain | snow | fireflies. */
function CanvasField({ variant, primary }: { variant: string; primary: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext("2d")!;
    let raf = 0;
    const resize = () => { c.width = c.offsetWidth; c.height = c.offsetHeight; };
    resize();
    const N = variant === "stars" ? 160 : variant === "rain" ? 130 : variant === "snow" ? 90 : variant === "fireflies" ? 36 : 55;
    const mk = () => ({ x: Math.random() * c.width, y: Math.random() * c.height, vx: (Math.random() - 0.5) * 0.4, vy: (Math.random() - 0.5) * 0.4, v: 0.5 + Math.random() * 2, r: Math.random() * 2 + 0.6, a: Math.random() * Math.PI * 2, len: 8 + Math.random() * 16 });
    const pts = Array.from({ length: N }, mk);
    const loop = () => {
      ctx.clearRect(0, 0, c.width, c.height);
      for (const p of pts) {
        if (variant === "rain") {
          p.y += p.v * 7; if (p.y > c.height) { p.y = -20; p.x = Math.random() * c.width; }
          ctx.strokeStyle = "rgba(150,170,255,0.35)"; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x, p.y + p.len); ctx.stroke();
        } else if (variant === "snow") {
          p.y += p.v * 0.8; p.x += Math.sin((p.y + p.a) * 0.02) * 0.6; if (p.y > c.height) { p.y = -10; p.x = Math.random() * c.width; }
          ctx.fillStyle = "rgba(255,255,255,0.85)"; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
        } else if (variant === "stars") {
          p.a += 0.02; ctx.fillStyle = "rgba(255,255,255," + (0.3 + 0.5 * Math.abs(Math.sin(p.a))).toFixed(3) + ")";
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 0.8, 0, Math.PI * 2); ctx.fill();
        } else if (variant === "fireflies") {
          p.a += 0.03; p.x += Math.cos(p.a) * 0.5; p.y += Math.sin(p.a * 0.7) * 0.5;
          p.x = (p.x + c.width) % c.width; p.y = (p.y + c.height) % c.height;
          ctx.shadowBlur = 12; ctx.shadowColor = primary; ctx.globalAlpha = 0.35 + 0.5 * Math.abs(Math.sin(p.a));
          ctx.fillStyle = primary; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
          ctx.globalAlpha = 1; ctx.shadowBlur = 0;
        } else {
          p.x = (p.x + p.vx + c.width) % c.width; p.y = (p.y + p.vy + c.height) % c.height;
          ctx.globalAlpha = 0.5; ctx.fillStyle = primary; ctx.beginPath(); ctx.arc(p.x, p.y, 1.5, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
        }
      }
      raf = requestAnimationFrame(loop);
    };
    loop();
    window.addEventListener("resize", resize);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); };
  }, [variant, primary]);
  return <canvas ref={ref} className="pointer-events-none absolute inset-0 h-full w-full opacity-70" />;
}
