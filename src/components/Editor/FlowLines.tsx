import { useEffect, useRef } from "react";

/** Pattern presets → tune the spring-trail look. */
export const FLOW_PATTERNS: Record<string, { trails: number; size: number; spring: number; friction: number; dampening: number; tension: number; lineWidth: number }> = {
  silk: { trails: 80, size: 50, spring: 0.45, friction: 0.5, dampening: 0.025, tension: 0.99, lineWidth: 10 },
  web: { trails: 120, size: 30, spring: 0.5, friction: 0.5, dampening: 0.02, tension: 0.98, lineWidth: 6 },
  wisps: { trails: 40, size: 60, spring: 0.4, friction: 0.45, dampening: 0.03, tension: 0.995, lineWidth: 14 },
  neon: { trails: 100, size: 40, spring: 0.48, friction: 0.52, dampening: 0.022, tension: 0.985, lineWidth: 8 },
};

function hexHue(hex: string): number {
  const h = hex.replace("#", "");
  const r = parseInt(h.slice(0, 2) || "b3", 16) / 255, g = parseInt(h.slice(2, 4) || "80", 16) / 255, b = parseInt(h.slice(4, 6) || "ff", 16) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
  if (!d) return 270;
  let hue = 0;
  if (max === r) hue = ((g - b) / d) % 6; else if (max === g) hue = (b - r) / d + 2; else hue = (r - g) / d + 4;
  return Math.round(hue * 60 + 360) % 360;
}

/** Cursor-following spring-trail canvas, sized to its parent section. */
export default function FlowLines({ pattern = "silk", rainbow = true, color = "#b380ff", bg = "#000000" }: {
  pattern?: string; rainbow?: boolean; color?: string; bg?: string;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const E = FLOW_PATTERNS[pattern] || FLOW_PATTERNS.silk;
    const baseHue = hexHue(color);
    const pos = { x: canvas.clientWidth / 2, y: canvas.clientHeight / 2 };
    let lines: Line[] = [];
    let raf = 0, running = true, phase = Math.random() * Math.PI * 2;

    class Node { x = pos.x; y = pos.y; vx = 0; vy = 0; }
    class Line {
      spring: number; friction: number; nodes: Node[] = [];
      constructor(spring: number) {
        this.spring = spring + 0.1 * Math.random() - 0.05;
        this.friction = E.friction + 0.01 * Math.random() - 0.005;
        for (let i = 0; i < E.size; i++) { const n = new Node(); n.x = pos.x; n.y = pos.y; this.nodes.push(n); }
      }
      update() {
        let e = this.spring; const t0 = this.nodes[0];
        t0.vx += (pos.x - t0.x) * e; t0.vy += (pos.y - t0.y) * e;
        for (let i = 0, a = this.nodes.length; i < a; i++) {
          const t = this.nodes[i];
          if (i > 0) { const n = this.nodes[i - 1]; t.vx += (n.x - t.x) * e; t.vy += (n.y - t.y) * e; t.vx += n.vx * E.dampening; t.vy += n.vy * E.dampening; }
          t.vx *= this.friction; t.vy *= this.friction; t.x += t.vx; t.y += t.vy; e *= E.tension;
        }
      }
      draw() {
        let n = this.nodes[0].x, i = this.nodes[0].y, e, t;
        ctx!.beginPath(); ctx!.moveTo(n, i);
        let a = 1; const o = this.nodes.length - 2;
        for (; a < o; a++) { e = this.nodes[a]; t = this.nodes[a + 1]; n = 0.5 * (e.x + t.x); i = 0.5 * (e.y + t.y); ctx!.quadraticCurveTo(e.x, e.y, n, i); }
        e = this.nodes[a]; t = this.nodes[a + 1]; ctx!.quadraticCurveTo(e.x, e.y, t.x, t.y);
        ctx!.stroke(); ctx!.closePath();
      }
    }
    const build = () => { lines = []; for (let i = 0; i < E.trails; i++) lines.push(new Line(0.45 + (i / E.trails) * 0.025)); };
    const resize = () => { canvas.width = canvas.clientWidth || 1; canvas.height = canvas.clientHeight || 1; };
    const onMove = (ev: MouseEvent | TouchEvent) => {
      const r = canvas.getBoundingClientRect();
      const src: any = "touches" in ev ? ev.touches[0] : ev;
      pos.x = src.clientX - r.left; pos.y = src.clientY - r.top;
    };
    const render = () => {
      if (!running) return;
      ctx.globalCompositeOperation = "source-over";
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.globalCompositeOperation = "lighter";
      phase += 0.0015;
      const hue = rainbow ? Math.round(285 + Math.sin(phase) * 85) : baseHue;
      ctx.strokeStyle = `hsla(${hue},100%,55%,${rainbow ? 0.025 : 0.05})`;
      ctx.lineWidth = E.lineWidth;
      for (const l of lines) { l.update(); l.draw(); }
      raf = requestAnimationFrame(render);
    };
    resize();
    build();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    window.addEventListener("mousemove", onMove);
    window.addEventListener("touchmove", onMove, { passive: true });
    render();
    return () => { running = false; cancelAnimationFrame(raf); ro.disconnect(); window.removeEventListener("mousemove", onMove); window.removeEventListener("touchmove", onMove); };
  }, [pattern, rainbow, color, bg]);
  return <canvas ref={ref} className="absolute inset-0 z-0 h-full w-full" style={{ background: bg }} />;
}
