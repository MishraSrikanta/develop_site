"use client";
import { useEffect, useRef } from "react";
import { motion, useInView } from "framer-motion";

const ASME_CSS =
  ".liquid-glass{background:rgba(255,255,255,0.01);background-blend-mode:luminosity;backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px);border:none;box-shadow:inset 0 1px 1px rgba(255,255,255,0.1);position:relative;overflow:hidden}" +
  ".liquid-glass::before{content:'';position:absolute;inset:0;border-radius:inherit;padding:1.4px;background:linear-gradient(180deg,rgba(255,255,255,0.45) 0%,rgba(255,255,255,0.15) 20%,rgba(255,255,255,0) 40%,rgba(255,255,255,0) 60%,rgba(255,255,255,0.15) 80%,rgba(255,255,255,0.45) 100%);-webkit-mask:linear-gradient(#fff 0 0) content-box,linear-gradient(#fff 0 0);-webkit-mask-composite:xor;mask-composite:exclude;pointer-events:none}" +
  ".asme-serif{font-family:'Instrument Serif',serif}";
function useAsmeStyle() {
  useEffect(() => {
    if (!document.getElementById("asme-style")) {
      const s = document.createElement("style");
      s.id = "asme-style";
      s.textContent = ASME_CSS;
      document.head.appendChild(s);
    }
    if (!document.getElementById("asme-font")) {
      const l = document.createElement("link");
      l.id = "asme-font";
      l.rel = "stylesheet";
      l.href = "https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&display=swap";
      document.head.appendChild(l);
    }
  }, []);
}

interface AsmeFeaturedProps {
  video?: string;
  label?: string;
  body?: string;
  button?: string;
}

/** Asme featured video — a large rounded video with a frosted "Our Approach" card. */
export default function AsmeFeatured({
  video = "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260402_054547_9875cfc5-155a-4229-8ec8-b7ba7125cbf8.mp4",
  label = "Our Approach",
  body = "We believe in the power of curiosity-driven exploration. Every project starts with a question, and every answer opens a new door to innovation.",
  button = "Explore more",
}: AsmeFeaturedProps) {
  useAsmeStyle();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section className="overflow-hidden bg-black px-6 pb-20 pt-6 md:pb-32 md:pt-10">
      <div ref={ref} className="mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 60 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.9 }}
          className="relative aspect-video overflow-hidden rounded-3xl"
        >
          <video src={video} muted autoPlay loop playsInline preload="auto" className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 flex flex-col gap-6 p-6 md:flex-row md:items-end md:justify-between md:p-10">
            <div className="liquid-glass max-w-md rounded-2xl p-6 md:p-8">
              <div className="mb-3 text-xs uppercase tracking-widest text-white/50">{label}</div>
              <p className="text-sm leading-relaxed text-white md:text-base">{body}</p>
            </div>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="liquid-glass shrink-0 rounded-full px-8 py-3 text-sm font-medium text-white"
            >
              {button}
            </motion.button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
