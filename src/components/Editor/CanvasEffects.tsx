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
  if (type === "particles") return <Particles primary={primary} />;
  return null;
}

function Particles({ primary }: { primary: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext("2d")!;
    let raf = 0;
    const resize = () => {
      c.width = c.offsetWidth;
      c.height = c.offsetHeight;
    };
    resize();
    const pts = Array.from({ length: 50 }, () => ({
      x: Math.random() * c.width,
      y: Math.random() * c.height,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
    }));
    const loop = () => {
      ctx.clearRect(0, 0, c.width, c.height);
      ctx.fillStyle = primary;
      for (const p of pts) {
        p.x = (p.x + p.vx + c.width) % c.width;
        p.y = (p.y + p.vy + c.height) % c.height;
        ctx.globalAlpha = 0.5;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
      raf = requestAnimationFrame(loop);
    };
    loop();
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, [primary]);
  return <canvas ref={ref} className="pointer-events-none absolute inset-0 h-full w-full opacity-50" />;
}
