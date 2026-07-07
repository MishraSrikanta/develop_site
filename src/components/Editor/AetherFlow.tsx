import { useEffect, useRef } from "react";

/** Canvas-2D particle network: dots drift, connect with lines, repelled by the cursor.
 *  Sized to its parent section (not the window) so it stays composable. */
export default function AetherFlow({ color = "#bf80ff", bg = "#000000" }: { color?: string; bg?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const rgb = (() => { const h = color.replace("#", ""); return [parseInt(h.slice(0, 2) || "bf", 16), parseInt(h.slice(2, 4) || "80", 16), parseInt(h.slice(4, 6) || "ff", 16)]; })();
    const mouse = { x: null as number | null, y: null as number | null, radius: 200 };
    let particles: any[] = [];
    let raf = 0;

    class P {
      x: number; y: number; dx: number; dy: number; size: number;
      constructor(x: number, y: number, dx: number, dy: number, size: number) { this.x = x; this.y = y; this.dx = dx; this.dy = dy; this.size = size; }
      draw() { ctx!.beginPath(); ctx!.arc(this.x, this.y, this.size, 0, Math.PI * 2); ctx!.fillStyle = `rgba(${rgb[0]},${rgb[1]},${rgb[2]},0.8)`; ctx!.fill(); }
      update() {
        if (this.x > canvas!.width || this.x < 0) this.dx = -this.dx;
        if (this.y > canvas!.height || this.y < 0) this.dy = -this.dy;
        if (mouse.x !== null && mouse.y !== null) {
          const ddx = mouse.x - this.x, ddy = mouse.y - this.y, dist = Math.sqrt(ddx * ddx + ddy * ddy);
          if (dist < mouse.radius + this.size) { const f = (mouse.radius - dist) / mouse.radius; this.x -= (ddx / dist) * f * 5; this.y -= (ddy / dist) * f * 5; }
        }
        this.x += this.dx; this.y += this.dy; this.draw();
      }
    }
    const init = () => {
      particles = [];
      const n = (canvas.height * canvas.width) / 9000;
      for (let i = 0; i < n; i++) {
        const size = Math.random() * 2 + 1;
        particles.push(new P(Math.random() * (canvas.width - size * 4) + size * 2, Math.random() * (canvas.height - size * 4) + size * 2, Math.random() * 0.4 - 0.2, Math.random() * 0.4 - 0.2, size));
      }
    };
    const resize = () => { canvas.width = canvas.clientWidth || 1; canvas.height = canvas.clientHeight || 1; init(); };
    const connect = () => {
      for (let a = 0; a < particles.length; a++) {
        for (let b = a; b < particles.length; b++) {
          const d = (particles[a].x - particles[b].x) ** 2 + (particles[a].y - particles[b].y) ** 2;
          if (d < (canvas.width / 7) * (canvas.height / 7)) {
            const op = 1 - d / 20000;
            const dm = mouse.x !== null ? Math.hypot(particles[a].x - mouse.x, particles[a].y - (mouse.y ?? 0)) : Infinity;
            ctx.strokeStyle = mouse.x !== null && dm < mouse.radius ? `rgba(255,255,255,${op})` : `rgba(${Math.min(255, rgb[0] + 40)},${Math.min(255, rgb[1] + 40)},${Math.min(255, rgb[2])},${op})`;
            ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(particles[a].x, particles[a].y); ctx.lineTo(particles[b].x, particles[b].y); ctx.stroke();
          }
        }
      }
    };
    const animate = () => { raf = requestAnimationFrame(animate); ctx.fillStyle = bg; ctx.fillRect(0, 0, canvas.width, canvas.height); for (const p of particles) p.update(); connect(); };
    const onMove = (e: MouseEvent) => { const r = canvas.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; };
    const onOut = () => { mouse.x = null; mouse.y = null; };
    resize();
    animate();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseout", onOut);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); window.removeEventListener("mousemove", onMove); window.removeEventListener("mouseout", onOut); };
  }, [color, bg]);
  return <canvas ref={ref} className="absolute inset-0 z-0 h-full w-full" />;
}
