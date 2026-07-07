import { motion } from "framer-motion";

const FADE = { hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 100, damping: 20 } } } as const;

/** Centered staggered-word hero with a scrolling marquee of rotated image cards. */
export default function MarqueeHero({ tagline, title, description, cta, images, bg, fg, muted, border, accent }: {
  tagline: string; title: string; description: string; cta: string; images: string[]; bg: string; fg: string; muted: string; border: string; accent: string;
}) {
  const lines = title.split("\n");
  const loop = [...images, ...images];
  return (
    <section className="relative flex h-screen w-full flex-col items-center justify-center overflow-hidden px-4 text-center" style={{ background: bg }}>
      <div className="z-10 flex flex-col items-center">
        <motion.div initial="hidden" animate="show" variants={FADE} className="mb-4 inline-block rounded-full border px-4 py-1.5 text-sm font-medium backdrop-blur-sm" style={{ borderColor: border, background: `color-mix(in srgb, ${fg} 6%, transparent)`, color: muted }}>{tagline}</motion.div>
        <motion.h1 initial="hidden" animate="show" variants={{ hidden: {}, show: { transition: { staggerChildren: 0.1 } } }} className="text-5xl font-bold tracking-tighter @[768px]:text-7xl" style={{ color: fg }}>
          {lines.map((line, li) => (
            <span key={li} className="block">
              {line.split(" ").map((w, i) => <motion.span key={i} variants={FADE} className="inline-block">{w}&nbsp;</motion.span>)}
            </span>
          ))}
        </motion.h1>
        <motion.p initial="hidden" animate="show" variants={FADE} transition={{ delay: 0.5 }} className="mt-6 max-w-xl text-lg" style={{ color: muted }}>{description}</motion.p>
        <motion.div initial="hidden" animate="show" variants={FADE} transition={{ delay: 0.6 }}>
          <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="mt-8 rounded-full px-8 py-3 font-semibold text-white shadow-lg transition-colors" style={{ background: accent }}>{cta}</motion.button>
        </motion.div>
      </div>
      <div className="absolute bottom-0 left-0 h-1/3 w-full @[768px]:h-2/5" style={{ WebkitMaskImage: "linear-gradient(to bottom,transparent,black 20%,black 80%,transparent)", maskImage: "linear-gradient(to bottom,transparent,black 20%,black 80%,transparent)" }}>
        <motion.div className="flex gap-4" animate={{ x: ["-100%", "0%"] }} transition={{ ease: "linear", duration: 40, repeat: Infinity }}>
          {loop.map((src, i) => (
            <div key={i} className="relative aspect-[3/4] h-48 flex-shrink-0 @[768px]:h-64" style={{ rotate: `${i % 2 === 0 ? -2 : 5}deg` }}>
              <img src={src} alt="" className="h-full w-full rounded-2xl object-cover shadow-md" />
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
