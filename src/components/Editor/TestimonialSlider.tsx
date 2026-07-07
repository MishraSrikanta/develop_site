import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

export interface Review { name: string; affiliation: string; quote: string; imageSrc: string; thumbnailSrc: string }

const ArrowL = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5" /><path d="M12 19l-7-7 7-7" /></svg>;
const ArrowR = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14" /><path d="M12 5l7 7-7 7" /></svg>;

const EASE = [0.4, 0, 0.2, 1] as const;
const imageV = { enter: (d: string) => ({ y: d === "right" ? "100%" : "-100%", opacity: 0 }), center: { y: 0, opacity: 1 }, exit: (d: string) => ({ y: d === "right" ? "-100%" : "100%", opacity: 0 }) };
const textV = { enter: (d: string) => ({ x: d === "right" ? 50 : -50, opacity: 0 }), center: { x: 0, opacity: 1 }, exit: (d: string) => ({ x: d === "right" ? -50 : 50, opacity: 0 }) };

/** Animated testimonial slider: sliding image + text, thumbnail nav, prev/next. */
export default function TestimonialSlider({ reviews, bg, fg, muted, primary }: { reviews: Review[]; bg: string; fg: string; muted: string; primary: string }) {
  const [i, setI] = useState(0);
  const [dir, setDir] = useState<"left" | "right">("right");
  if (!reviews.length) return null;
  const a = reviews[i];
  const next = () => { setDir("right"); setI((p) => (p + 1) % reviews.length); };
  const prev = () => { setDir("left"); setI((p) => (p - 1 + reviews.length) % reviews.length); };
  const pick = (idx: number) => { setDir(idx > i ? "right" : "left"); setI(idx); };
  const thumbs = reviews.map((r, idx) => ({ r, idx })).filter((x) => x.idx !== i).slice(0, 3);
  return (
    <div className="relative w-full min-h-[600px] overflow-hidden p-8 @[768px]:p-12" style={{ background: bg, color: fg }}>
      <div className="grid grid-cols-1 gap-8 @[768px]:grid-cols-12">
        <div className="order-2 flex flex-col justify-between @[768px]:order-1 @[768px]:col-span-3">
          <div className="flex flex-row justify-between @[768px]:flex-col @[768px]:justify-start @[768px]:space-y-4">
            <span className="font-mono text-sm" style={{ color: muted }}>{String(i + 1).padStart(2, "0")} / {String(reviews.length).padStart(2, "0")}</span>
            <h2 className="hidden text-sm font-medium uppercase tracking-widest @[768px]:block" style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }}>Reviews</h2>
          </div>
          <div className="mt-8 flex space-x-2 @[768px]:mt-0">
            {thumbs.map(({ r, idx }) => (
              <button key={idx} onClick={() => pick(idx)} className="h-20 w-16 overflow-hidden rounded-md opacity-70 transition-opacity hover:opacity-100 @[768px]:h-24 @[768px]:w-20" aria-label={`View review from ${r.name}`}>
                <img src={r.thumbnailSrc || r.imageSrc} alt={r.name} className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        </div>
        <div className="relative order-1 min-h-[400px] @[768px]:order-2 @[768px]:col-span-4 @[768px]:min-h-[500px]">
          <AnimatePresence initial={false} custom={dir}>
            <motion.img key={i} src={a.imageSrc} alt={a.name} custom={dir} variants={imageV} initial="enter" animate="center" exit="exit" transition={{ duration: 0.6, ease: EASE }} className="absolute inset-0 h-full w-full rounded-lg object-cover" />
          </AnimatePresence>
        </div>
        <div className="order-3 flex flex-col justify-between @[768px]:col-span-5 @[768px]:pl-8">
          <div className="relative min-h-[200px] overflow-hidden pt-4 @[768px]:pt-24">
            <AnimatePresence initial={false} custom={dir} mode="wait">
              <motion.div key={i} custom={dir} variants={textV} initial="enter" animate="center" exit="exit" transition={{ duration: 0.6, ease: EASE }}>
                <p className="text-sm font-medium" style={{ color: muted }}>{a.affiliation}</p>
                <h3 className="mt-1 text-xl font-semibold">{a.name}</h3>
                <blockquote className="mt-6 text-2xl font-medium leading-snug @[768px]:text-3xl">&ldquo;{a.quote}&rdquo;</blockquote>
              </motion.div>
            </AnimatePresence>
          </div>
          <div className="mt-8 flex items-center space-x-2 @[768px]:mt-0">
            <button onClick={prev} aria-label="Previous review" className="flex h-12 w-12 items-center justify-center rounded-full border" style={{ borderColor: muted, color: fg }}><ArrowL /></button>
            <button onClick={next} aria-label="Next review" className="flex h-12 w-12 items-center justify-center rounded-full text-white transition-opacity hover:opacity-90" style={{ background: primary }}><ArrowR /></button>
          </div>
        </div>
      </div>
    </div>
  );
}
