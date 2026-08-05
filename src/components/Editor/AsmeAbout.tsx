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

interface AsmeAboutProps {
  label?: string;
  lead?: string;
  emphasis?: string;
  mid?: string;
  tail?: string;
}

/** Asme "About Us" — scroll-revealed serif statement with italic emphasis. */
export default function AsmeAbout({
  label = "About Us",
  lead = "Pioneering",
  emphasis = "ideas",
  mid = "for",
  tail = "minds that create, build, and inspire.",
}: AsmeAboutProps) {
  useAsmeStyle();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section className="relative overflow-hidden bg-black px-6 pb-10 pt-32 md:pb-14 md:pt-44">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(255,255,255,0.03)_0%,_transparent_70%)]" />
      <div ref={ref} className="relative mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-sm uppercase tracking-widest text-white/40"
        >
          {label}
        </motion.div>
        <motion.h2
          initial={{ opacity: 0, y: 40 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, delay: 0.1 }}
          className="mt-6 text-4xl leading-[1.1] tracking-tight text-white md:text-6xl lg:text-7xl"
        >
          <span className="asme-serif italic text-white/60">{lead} {emphasis}</span> {mid}
          <br className="hidden md:block" />
          <span className="asme-serif italic text-white/60"> {tail}</span>
        </motion.h2>
      </div>
    </section>
  );
}
