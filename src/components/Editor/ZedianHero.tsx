import { motion } from "framer-motion";

interface ZedianHeroProps {
  eyebrow?: string;
  titleLine1?: string;
  titleLine2?: string;
  body?: string;
  cta1?: string;
  cta2?: string;
  portrait?: string;
  cardName?: string;
  cardRole?: string;
  bgWord?: string;
  accent?: string;
  bg?: string;
  fg?: string;
}

/** Premium dark portfolio hero: outline headline + draggable floating ID card. */
export default function ZedianHero({
  eyebrow = "UX/UI DESIGNER",
  titleLine1 = "DIGITAL",
  titleLine2 = "EXPERIENCES",
  body = "I craft high-end digital experiences where bold design meets flawless engineering — turning ideas into interfaces people remember.",
  cta1 = "View My Work",
  cta2 = "Contact Me",
  portrait = "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?q=80&w=600&auto=format&fit=crop",
  cardName = "Zedian.",
  cardRole = "Lead UX/UI Designer",
  bgWord = "DESIGN",
  accent = "#00df8f",
  bg = "#0d1116",
  fg = "#ffffff",
}: ZedianHeroProps) {
  return (
    <section className="relative flex min-h-screen w-full items-center overflow-hidden px-6 py-24 @[900px]:px-12" style={{ background: bg, color: fg }}>
      {/* faint grid overlay */}
      <div
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          backgroundImage: `linear-gradient(${fg}14 1px, transparent 1px), linear-gradient(90deg, ${fg}14 1px, transparent 1px)`,
          backgroundSize: "40px 40px",
          opacity: 0.15,
        }}
      />
      {/* giant background word */}
      <div className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center overflow-hidden">
        <span className="select-none font-black leading-none tracking-tighter" style={{ fontSize: "20vw", color: fg, opacity: 0.02 }}>{bgWord}</span>
      </div>

      <div className="relative z-10 mx-auto grid w-full max-w-[1200px] items-center gap-16 @[900px]:grid-cols-2">
        {/* LEFT — text */}
        <div>
          <div className="mb-6 flex items-center gap-2 text-sm font-semibold uppercase tracking-widest" style={{ color: fg }}>
            <span className="inline-block h-2 w-2 rounded-full" style={{ background: accent }} />
            {eyebrow}
          </div>
          <h1 className="font-black leading-[0.9] tracking-tighter" style={{ fontSize: "clamp(2.75rem, 8vw, 5.5rem)" }}>
            <span className="block" style={{ color: fg }}>{titleLine1}</span>
            <span className="block" style={{ color: "transparent", WebkitTextStroke: `2px ${accent}` }}>
              {titleLine2}<span style={{ color: accent, WebkitTextStroke: "0" }}>.</span>
            </span>
          </h1>
          <p className="mt-8 max-w-md text-base leading-relaxed" style={{ color: `${fg}99` }}>{body}</p>
          <div className="mt-10 flex flex-wrap items-center gap-4">
            <button className="group inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-semibold text-black transition-transform hover:scale-105" style={{ background: `linear-gradient(to right, ${accent}, ${accent}cc)` }}>
              {cta1}
              <span className="grid h-6 w-6 place-items-center rounded-full bg-black/20 transition-transform group-hover:translate-x-0.5">→</span>
            </button>
            <button className="inline-flex items-center gap-2 rounded-full border px-7 py-3.5 text-sm font-semibold transition-colors hover:bg-white/5" style={{ borderColor: `${fg}33`, color: fg }}>
              <span className="inline-block h-2 w-2 rounded-full" style={{ background: accent }} />
              {cta2}
            </button>
          </div>
        </div>

        {/* RIGHT — draggable ID card */}
        <div className="relative flex items-center justify-center">
          <motion.div
            drag
            dragElastic={0.2}
            dragConstraints={{ top: -60, left: -60, right: 60, bottom: 60 }}
            dragTransition={{ bounceStiffness: 600, bounceDamping: 20 }}
            animate={{ y: [0, -15, 0], rotateZ: [-1, 1, -1] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            whileDrag={{ scale: 1.03, cursor: "grabbing" }}
            className="relative w-[300px] cursor-grab"
          >
            {/* lanyard strip going up out of view */}
            <div className="absolute -top-[100vh] left-1/2 z-0 h-[100vh] w-3 -translate-x-1/2" style={{ background: `linear-gradient(to bottom, ${accent}00, ${accent})` }} />
            {/* badge clip */}
            <div className="absolute -top-2 left-1/2 z-20 h-4 w-14 -translate-x-1/2 rounded-full border" style={{ background: bg, borderColor: `${fg}33` }} />
            {/* card body */}
            <div className="relative z-10 overflow-hidden rounded-3xl border p-3 shadow-2xl" style={{ background: "#1b2029", borderColor: `${fg}1f` }}>
              <div className="relative overflow-hidden rounded-2xl">
                <img src={portrait} alt={cardName} className="aspect-[3/4] w-full object-cover" draggable={false} />
                <div className="absolute inset-x-0 bottom-0 p-5" style={{ background: "linear-gradient(to top, rgba(0,0,0,0.85), transparent)" }}>
                  <div className="text-2xl font-bold" style={{ color: fg }}>{cardName}</div>
                  <div className="text-sm" style={{ color: accent }}>{cardRole}</div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
