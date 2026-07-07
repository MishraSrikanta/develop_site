import { useEffect, useState } from "react";
import { motion } from "framer-motion";

const ArrowR = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>;
const Phone = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" /></svg>;

/** Video-background hero with a cycling animated headline word. */
export default function ProgressiveHero({ video, topLabel, prefix, words, description, cta, accent, accent2 }: {
  video: string; topLabel: string; prefix: string; words: string[]; description: string; cta: string; accent: string; accent2: string;
}) {
  const list = words.length ? words : ["vivid"];
  const [i, setI] = useState(0);
  useEffect(() => { const t = setTimeout(() => setI(i === list.length - 1 ? 0 : i + 1), 2000); return () => clearTimeout(t); }, [i, list.length]);
  return (
    <section className="relative min-h-screen w-full overflow-hidden bg-black font-sans">
      <video className="absolute inset-0 z-0 h-full w-full object-cover" src={video} autoPlay loop muted playsInline />
      <div className="absolute inset-0 z-10 bg-black/80" />
      <div className="relative z-20 flex min-h-screen w-full flex-col items-center justify-center gap-8 px-4 py-20 text-center">
        <button className="inline-flex items-center gap-3 rounded-md border px-4 py-2 text-sm font-semibold shadow-md" style={{ background: "rgba(0,0,0,0.7)", borderColor: accent, color: accent2, boxShadow: `0 4px 14px ${accent}44` }}>
          {topLabel} <ArrowR />
        </button>
        <div className="flex flex-col gap-4">
          <h1 className="max-w-2xl text-5xl font-extrabold tracking-tight @[768px]:text-7xl" style={{ color: accent }}>
            <span className="font-extrabold">{prefix}</span>
            <span className="relative flex w-full justify-center overflow-hidden text-center @[768px]:pb-4 @[768px]:pt-1">
              &nbsp;
              {list.map((w, idx) => (
                <motion.span key={idx} className="absolute font-extrabold" style={{ color: accent2 }}
                  initial={{ opacity: 0, y: -100 }} transition={{ type: "spring", stiffness: 50 }}
                  animate={i === idx ? { y: 0, opacity: 1 } : { y: i > idx ? -150 : 150, opacity: 0 }}>
                  {w}
                </motion.span>
              ))}
            </span>
          </h1>
          <p className="mx-auto max-w-2xl text-lg leading-relaxed tracking-tight @[768px]:text-xl" style={{ color: `color-mix(in srgb, ${accent2} 55%, white)` }}>{description}</p>
        </div>
        <button className="inline-flex items-center gap-3 rounded-md border px-10 py-3 text-lg font-semibold shadow-md" style={{ borderColor: accent, color: accent2, boxShadow: `0 4px 14px ${accent}44` }}>
          {cta} <Phone />
        </button>
      </div>
    </section>
  );
}
