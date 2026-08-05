"use client";
import { useRef } from "react";

interface TechItem { title: string; body: string; }
interface JarvisTechProps {
  eyebrow?: string;
  title?: string;
  items?: TechItem[];
  accent?: string;
  bg?: string;
}

const DEFAULT_ITEMS: TechItem[] = [
  { title: "Artificial Intelligence", body: "Adaptive reasoning core that learns from every interaction." },
  { title: "Computer Vision", body: "Real-time perception and object tracking across feeds." },
  { title: "Machine Learning", body: "Continuous model refinement without downtime." },
  { title: "Natural Language", body: "Fluent, context-aware conversation in any channel." },
  { title: "Quantum Computing", body: "Parallel evaluation of millions of decision paths." },
  { title: "Autonomous Systems", body: "Self-directed operation within defined guardrails." },
  { title: "Cloud Intelligence", body: "Elastic compute synchronized across regions." },
  { title: "Predictive Analytics", body: "Forecasts outcomes before they unfold." },
];

/** JARVIS technology showcase — holographic cards that tilt in 3D toward the cursor. */
export default function JarvisTech({
  eyebrow = "Technology",
  title = "The stack behind the intelligence.",
  items = DEFAULT_ITEMS,
  accent = "#22d3ee",
  bg = "#050608",
}: JarvisTechProps) {
  return (
    <section className="relative w-full overflow-hidden px-6 py-24" style={{ background: bg, color: "#eaf6ff" }}>
      <div className="mx-auto max-w-6xl">
        <div className="mb-3 text-xs font-medium uppercase tracking-[0.3em]" style={{ color: accent }}>{eyebrow}</div>
        <h2 className="max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h2>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((it, i) => <TiltCard key={i} item={it} accent={accent} />)}
        </div>
      </div>
    </section>
  );
}

function TiltCard({ item, accent }: { item: TechItem; accent: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const onMove = (e: React.MouseEvent) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = "perspective(700px) rotateY(" + (px * 12).toFixed(2) + "deg) rotateX(" + (-py * 12).toFixed(2) + "deg) translateZ(6px)";
  };
  const reset = () => {
    if (ref.current) ref.current.style.transform = "perspective(700px) rotateY(0deg) rotateX(0deg)";
  };
  return (
    <div
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={reset}
      className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-sm transition-transform duration-150 will-change-transform"
      style={{ boxShadow: "0 0 0 1px rgba(34,211,238,0.05) inset" }}
    >
      <span className="mb-4 inline-block h-2.5 w-2.5 rounded-full" style={{ background: accent, boxShadow: "0 0 12px " + accent }} />
      <div className="text-base font-semibold">{item.title}</div>
      <p className="mt-2 text-sm leading-relaxed text-white/55">{item.body}</p>
    </div>
  );
}
