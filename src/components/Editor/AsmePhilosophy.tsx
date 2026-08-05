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

interface AsmePhilosophyProps {
  headingLead?: string;
  headingEm?: string;
  headingTail?: string;
  video?: string;
  label1?: string;
  body1?: string;
  label2?: string;
  body2?: string;
}

/** Asme "Innovation x Vision" — video beside two scroll-revealed text blocks. */
export default function AsmePhilosophy({
  headingLead = "Innovation",
  headingEm = "x",
  headingTail = "Vision",
  video = "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260307_083826_e938b29f-a43a-41ec-a153-3d4730578ab8.mp4",
  label1 = "Choose your space",
  body1 = "Every meaningful breakthrough begins at the intersection of disciplined strategy and remarkable creative vision. We operate at that crossroads, turning bold thinking into tangible outcomes that move people and reshape industries.",
  label2 = "Shape the future",
  body2 = "We believe that the best work emerges when curiosity meets conviction. Our process is designed to uncover hidden opportunities and translate them into experiences that resonate long after the first impression.",
}: AsmePhilosophyProps) {
  useAsmeStyle();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section className="overflow-hidden bg-black px-6 py-28 md:py-40">
      <div ref={ref} className="mx-auto max-w-6xl">
        <motion.h2
          initial={{ opacity: 0, y: 40 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8 }}
          className="mb-16 text-5xl tracking-tight text-white md:mb-24 md:text-7xl lg:text-8xl"
        >
          {headingLead} <em className="asme-serif italic text-white/40">{headingEm}</em> {headingTail}
        </motion.h2>

        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 md:gap-12">
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.8 }}
            className="aspect-[4/3] overflow-hidden rounded-3xl"
          >
            <video src={video} muted autoPlay loop playsInline preload="auto" className="h-full w-full object-cover" />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 40 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.8 }}
            className="flex flex-col justify-center gap-8"
          >
            <div>
              <div className="mb-4 text-xs uppercase tracking-widest text-white/40">{label1}</div>
              <p className="text-base leading-relaxed text-white/70 md:text-lg">{body1}</p>
            </div>
            <div className="h-px w-full bg-white/10" />
            <div>
              <div className="mb-4 text-xs uppercase tracking-widest text-white/40">{label2}</div>
              <p className="text-base leading-relaxed text-white/70 md:text-lg">{body2}</p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
