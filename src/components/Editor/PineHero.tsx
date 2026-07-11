import { motion } from "framer-motion";

const STAR = (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="#E0B44A"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" /></svg>
);

interface PineHeroProps {
  eyebrow?: string; head1?: string; head2?: string; head3?: string;
  sub?: string; cta1?: string; cta2?: string; rating?: string; ratingText?: string;
  video?: string; accent?: string; sage?: string; olive?: string; bg?: string; fg?: string; muted?: string;
}

/** Luxury eco-retreat hero: masked autoplay video + floating blobs + serif lockup. */
export default function PineHero({
  eyebrow = "Pinehaven Eco Retreats",
  head1 = "Escape.",
  head2 = "Recharge.",
  head3 = "Reconnect.",
  sub = "Hidden among ancient pines, our carbon-neutral cabins pair barefoot luxury with the quiet of the forest.",
  cta1 = "Explore Retreats",
  cta2 = "View Experiences",
  rating = "4.9",
  ratingText = "from 2,400+ guest reviews",
  video = "https://strvid.nyc3.cdn.digitaloceanspaces.com/motionsite/forest_hero_bg_video.mp4",
  accent = "#2C3A2D",
  sage = "#8B9B88",
  olive = "#7B8266",
  bg = "#F7F3EA",
  fg = "#182019",
  muted = "#4A544C",
}: PineHeroProps) {
  const mask = "radial-gradient(ellipse at center, black 40%, transparent 70%)";
  return (
    <section className="relative min-h-screen w-full overflow-hidden" style={{ background: bg, color: fg }}>
      {/* floating blobs */}
      <motion.div animate={{ y: [0, 15, 0], rotate: [0, 5, 0] }} transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }} className="pointer-events-none absolute -left-20 top-24 h-80 w-80 rounded-full" style={{ background: sage, opacity: 0.25, filter: "blur(90px)" }} />
      <motion.div animate={{ y: [0, -20, 0], rotate: [0, -6, 0] }} transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }} className="pointer-events-none absolute -right-16 bottom-10 h-96 w-96 rounded-full" style={{ background: olive, opacity: 0.22, filter: "blur(100px)" }} />

      <div className="relative z-10 mx-auto grid min-h-screen max-w-7xl items-center gap-10 px-6 py-28 lg:grid-cols-2 lg:px-8">
        {/* left lockup */}
        <div>
          <div className="mb-6 flex items-center gap-3">
            <span className="h-px w-9" style={{ background: accent }} />
            <span className="text-[11px] font-medium uppercase" style={{ letterSpacing: "0.24em", color: olive }}>{eyebrow}</span>
          </div>
          <h1 style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: "clamp(3rem, 6.5vw, 5.5rem)", lineHeight: 1.05, letterSpacing: "-0.02em", color: fg }}>
            <span className="block">{head1}</span>
            <span className="block italic" style={{ color: olive }}>{head2}</span>
            <span className="block">{head3}</span>
          </h1>
          <p className="mt-7 max-w-md leading-relaxed" style={{ color: muted }}>{sub}</p>
          <div className="mt-9 flex flex-wrap items-center gap-4">
            <button className="rounded-full px-8 py-4 text-sm font-medium text-white transition-all duration-300 hover:scale-[1.02] hover:shadow-xl" style={{ background: accent }}>{cta1}</button>
            <button className="rounded-full border px-8 py-4 text-sm font-medium transition-colors hover:bg-black/5" style={{ borderColor: `${fg}33`, color: fg }}>{cta2}</button>
          </div>
          <div className="mt-10 flex items-center gap-3">
            <div className="flex gap-0.5">{[0, 1, 2, 3, 4].map((i) => <span key={i}>{STAR}</span>)}</div>
            <span className="text-sm font-semibold" style={{ color: fg }}>{rating}/5</span>
            <span className="text-sm" style={{ color: muted }}>{ratingText}</span>
          </div>
        </div>

        {/* right masked video */}
        <div className="relative h-[380px] lg:h-[560px]">
          <video src={video} autoPlay muted loop playsInline className="absolute inset-0 h-full w-full object-cover" style={{ maskImage: mask, WebkitMaskImage: mask, transform: "scale(1.5)" }} />
        </div>
      </div>
    </section>
  );
}
