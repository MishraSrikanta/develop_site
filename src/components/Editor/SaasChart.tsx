"use client";
import { useEffect, useRef, useState } from "react";

interface SaasChartProps {
  title?: string;
  variant?: "bar" | "line" | "donut";
  data?: string[];         // "label::value"
  accent?: string;
  bg?: string;
  fg?: string;
  muted?: string;
  panel?: string;
  border?: string;
}

const parse = (arr: string[]) => arr.map((r) => { const [label, value] = r.split("::"); return { label: (label || "").trim(), value: Number(value) || 0 }; });
const DONUT_COLORS = ["#6366f1", "#22d3ee", "#34d399", "#f59e0b", "#f472b6", "#a78bfa"];

/** Lightweight animated SVG chart (bar / line / donut) for dashboards. */
export default function SaasChart({
  title = "Overview",
  variant = "bar",
  data = ["Mon::12", "Tue::19", "Wed::9", "Thu::22", "Fri::17", "Sat::25", "Sun::14"],
  accent = "#6366f1",
  bg = "#0b0d12",
  fg = "#e7eaf0",
  muted = "#8b93a3",
  panel = "#12151c",
  border = "#232833",
}: SaasChartProps) {
  const items = parse(data);
  const max = Math.max(1, ...items.map((i) => i.value));
  const total = Math.max(1, items.reduce((s, i) => s + i.value, 0));
  const [t, setT] = useState(0);
  const raf = useRef(0);

  useEffect(() => {
    const start = performance.now();
    const tick = (now: number) => {
      const k = Math.min(1, (now - start) / 800);
      setT(k < 1 ? 1 - Math.pow(1 - k, 3) : 1);
      if (k < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [data.join("|"), variant]);

  return (
    <section className="w-full p-6" style={{ background: bg, color: fg }}>
      <div className="mx-auto max-w-5xl rounded-xl border p-6" style={{ background: panel, borderColor: border }}>
        <div className="mb-5 text-sm font-semibold">{title}</div>

        {variant === "bar" && (
          <div className="flex h-48 items-end gap-3">
            {items.map((it, i) => (
              <div key={i} className="flex flex-1 flex-col items-center gap-2">
                <div className="flex w-full flex-1 items-end">
                  <div className="w-full rounded-t-md transition-none" style={{ height: (it.value / max) * 100 * t + "%", background: accent, minHeight: 2 }} />
                </div>
                <div className="text-[11px]" style={{ color: muted }}>{it.label}</div>
              </div>
            ))}
          </div>
        )}

        {variant === "line" && (
          <svg viewBox="0 0 300 140" className="h-48 w-full" preserveAspectRatio="none">
            {(() => {
              const n = items.length;
              const pts = items.map((it, i) => [n === 1 ? 0 : (i / (n - 1)) * 300, 130 - (it.value / max) * 120 * t]);
              const d = pts.map((p, i) => (i === 0 ? "M" : "L") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" ");
              const area = d + " L300 140 L0 140 Z";
              return (
                <>
                  <path d={area} fill={accent} opacity={0.12} />
                  <path d={d} fill="none" stroke={accent} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
                  {pts.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={3} fill={accent} />)}
                </>
              );
            })()}
          </svg>
        )}

        {variant === "donut" && (
          <div className="flex items-center gap-8">
            <svg viewBox="0 0 42 42" className="h-40 w-40 -rotate-90">
              {(() => {
                let offset = 0;
                return items.map((it, i) => {
                  const frac = (it.value / total) * t;
                  const dash = frac * 100;
                  const seg = (
                    <circle key={i} cx="21" cy="21" r="15.9155" fill="transparent" stroke={DONUT_COLORS[i % DONUT_COLORS.length]} strokeWidth="6" strokeDasharray={dash + " " + (100 - dash)} strokeDashoffset={-offset} />
                  );
                  offset += dash;
                  return seg;
                });
              })()}
            </svg>
            <div className="space-y-2">
              {items.map((it, i) => (
                <div key={i} className="flex items-center gap-2 text-sm">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: DONUT_COLORS[i % DONUT_COLORS.length] }} />
                  <span>{it.label}</span>
                  <span style={{ color: muted }}>{it.value}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
