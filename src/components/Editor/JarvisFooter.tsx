"use client";
import { useEffect, useRef, useState } from "react";

interface JarvisFooterProps {
  logs?: string[];
  accent?: string;
  alert?: string;
  bg?: string;
}

const STATUS = [
  ["SYSTEM STATUS", "ONLINE", false],
  ["AI CORE", "ACTIVE", false],
  ["NETWORK", "CONNECTED", false],
  ["POWER", "100%", false],
  ["THREAT LEVEL", "ELEVATED", true],
  ["SECURITY LEVEL", "MAXIMUM", false],
] as const;

const isErr = (l: string) => /warn|error|alert|lost|overload|fail/i.test(l);

/** JARVIS footer — a command console with a typewriter log stream + status grid. */
export default function JarvisFooter({
  logs = [
    "> initializing neural lattice ...",
    "> calibrating optical sensors ... OK",
    "> WARNING: reactor flux 87% — recalibrating",
    "> handshake with satellite uplink ... OK",
    "> ALERT: sector-7 anomaly detected",
    "> all subsystems operational",
  ],
  accent = "#9bd6ff",
  alert = "#ff3b30",
  bg = "#050608",
}: JarvisFooterProps) {
  const [lines, setLines] = useState<string[]>([]);
  const [typed, setTyped] = useState("");
  const idxRef = useRef(0);
  const charRef = useRef(0);

  useEffect(() => {
    setLines([]);
    setTyped("");
    idxRef.current = 0;
    charRef.current = 0;
    let raf = 0;
    let last = 0;
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (now - last < 45) return;
      last = now;
      const li = idxRef.current;
      if (li >= logs.length) {
        // hold, then restart
        if (now % 4000 < 45) { setLines([]); setTyped(""); idxRef.current = 0; charRef.current = 0; }
        return;
      }
      const full = logs[li];
      charRef.current++;
      if (charRef.current <= full.length) {
        setTyped(full.slice(0, charRef.current));
      } else {
        setLines((prev) => [...prev, full]);
        setTyped("");
        idxRef.current++;
        charRef.current = 0;
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [logs]);

  return (
    <footer className="relative w-full overflow-hidden px-6 py-16" style={{ background: bg, color: "#eaf6ff" }}>
      <div className="mx-auto max-w-6xl">
        <div className="grid gap-6 md:grid-cols-2">
          {/* console */}
          <div className="rounded-2xl border border-white/10 bg-black/40 p-5 font-mono text-[13px] leading-relaxed backdrop-blur-sm">
            <div className="mb-3 flex items-center gap-2 text-[11px] tracking-widest text-white/40">
              <span className="h-2 w-2 rounded-full" style={{ background: accent, boxShadow: "0 0 10px " + accent }} />
              COMMAND CONSOLE
            </div>
            {lines.map((l, i) => (
              <div key={i} style={{ color: isErr(l) ? alert : accent }}>{l}</div>
            ))}
            {typed && (
              <div style={{ color: isErr(typed) ? alert : accent }}>
                {typed}
                <span className="ml-0.5 inline-block h-3.5 w-1.5 animate-pulse align-middle" style={{ background: isErr(typed) ? alert : accent }} />
              </div>
            )}
          </div>

          {/* status grid */}
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {STATUS.map(([k, v, danger]) => {
              const c = danger ? alert : accent;
              return (
                <div key={k} className="flex items-center justify-between rounded-xl border px-4 py-3 backdrop-blur-sm" style={{ borderColor: danger ? "rgba(255,59,48,0.3)" : "rgba(255,255,255,0.1)", background: danger ? "rgba(255,59,48,0.05)" : "rgba(255,255,255,0.02)" }}>
                  <span className="text-[11px] tracking-widest text-white/50">{k}</span>
                  <span className="flex items-center gap-2 text-sm font-medium" style={{ color: c }}>
                    <span className="h-1.5 w-1.5 rounded-full" style={{ background: c, boxShadow: "0 0 8px " + c }} />
                    {v}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
        <div className="mt-8 text-center text-[11px] tracking-[0.3em] text-white/30">JARVIS · ADVANCED INTELLIGENCE INTERFACE</div>
      </div>
    </footer>
  );
}
