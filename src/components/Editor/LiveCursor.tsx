import { useEffect, useRef } from "react";

/**
 * Live custom cursor for View mode. Mirrors the exported Cursor component.
 * Variants: dot | glow | ring | trail | spotlight | magnetic.
 * "magnetic" also pulls nearby buttons/links toward the pointer.
 */
export default function LiveCursor({ variant }: { variant: string }) {
  const ref = useRef<HTMLDivElement>(null);

  // follower dot
  useEffect(() => {
    if (variant === "none") return;
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    let x = window.innerWidth / 2;
    let y = window.innerHeight / 2;
    let tx = x;
    let ty = y;
    const onMove = (e: MouseEvent) => {
      tx = e.clientX;
      ty = e.clientY;
    };
    const loop = () => {
      const ease = variant === "trail" ? 0.1 : 0.3;
      x += (tx - x) * ease;
      y += (ty - y) * ease;
      el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
      raf = requestAnimationFrame(loop);
    };
    loop();
    window.addEventListener("mousemove", onMove);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("mousemove", onMove);
    };
  }, [variant]);

  // magnetic buttons
  useEffect(() => {
    if (variant !== "magnetic") return;
    const radius = 120;
    const onMove = (e: MouseEvent) => {
      const targets = document.querySelectorAll<HTMLElement>("[data-site] button, [data-site] a");
      targets.forEach((t) => {
        const r = t.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        const dist = Math.hypot(dx, dy);
        if (dist < radius) {
          const f = 1 - dist / radius;
          t.style.transition = "transform 0.12s ease-out";
          t.style.transform = `translate(${dx * 0.4 * f}px, ${dy * 0.4 * f}px)`;
        } else if (t.style.transform) {
          t.style.transform = "";
        }
      });
    };
    window.addEventListener("mousemove", onMove);
    return () => {
      window.removeEventListener("mousemove", onMove);
      document.querySelectorAll<HTMLElement>("[data-site] button, [data-site] a").forEach((t) => (t.style.transform = ""));
    };
  }, [variant]);

  if (variant === "none") return null;
  const size = variant === "spotlight" ? 380 : variant === "glow" ? 30 : variant === "ring" ? 34 : 14;
  const style: React.CSSProperties =
    variant === "spotlight"
      ? { width: size, height: size, background: "radial-gradient(circle, rgba(99,102,241,0.20), transparent 70%)" }
      : variant === "ring"
      ? { width: size, height: size, border: "2px solid rgba(99,102,241,0.8)", background: "transparent" }
      : { width: size, height: size, background: "rgba(99,102,241,0.7)", filter: variant === "glow" ? "blur(2px)" : undefined };

  return <div ref={ref} aria-hidden className="pointer-events-none fixed left-0 top-0 z-[60] rounded-full mix-blend-screen" style={style} />;
}
