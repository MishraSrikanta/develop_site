import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import type { Block } from "@/types";
import { ANIM_VARIANTS, HOVER_VARIANTS, readMotion } from "@/data/animations";

/**
 * Wraps a block's rendered output with its motion + hover + scroll behaviour.
 * - editor (play=false): hover is live; entrance settled.
 * - View mode (play=true): entrance plays; "scrub-*"/parallax are scroll-linked
 *   and 2-way (animate down AND back up).
 */
export default function BlockFrame({ block, play, children }: { block: Block; play: boolean; children: React.ReactNode }) {
  const { anim, dur, delay, hover, hoverDur, scroll } = readMotion(block.props);
  const variant = anim ? ANIM_VARIANTS[anim] : null;
  const hoverProps = hover ? HOVER_VARIANTS[hover]?.props : undefined;

  const scrub = play && (scroll === "parallax" || scroll.startsWith("scrub"));
  if (scrub) return <ScrubFrame scroll={scroll} hoverProps={hoverProps} hoverDur={hoverDur} children={children} />;

  if (!variant && !hoverProps) return <>{children}</>;

  if (play && variant) {
    const once = scroll !== "replay";
    return (
      <motion.div
        initial={variant.initial}
        whileInView={variant.animate}
        whileHover={hoverProps}
        viewport={{ once, margin: "-12% 0px" }}
        transition={{ duration: dur, delay, ease: [0.22, 1, 0.36, 1] }}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div whileHover={hoverProps} transition={{ duration: hoverDur, ease: "easeOut" }}>
      {children}
    </motion.div>
  );
}

function ScrubFrame({
  scroll,
  hoverProps,
  hoverDur,
  children,
}: {
  scroll: string;
  hoverProps?: Record<string, any>;
  hoverDur: number;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const opacity = useTransform(scrollYProgress, [0, 0.28, 0.72, 1], [0, 1, 1, 0]);
  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [0.78, 1, 0.78]);
  const rotate = useTransform(scrollYProgress, [0, 1], [-10, 10]);
  const y = useTransform(scrollYProgress, [0, 1], [90, -90]);
  const x = useTransform(scrollYProgress, [0, 0.5, 1], [-140, 0, 140]);

  const style =
    scroll === "scrub-fade"
      ? { opacity }
      : scroll === "scrub-zoom"
      ? { scale }
      : scroll === "scrub-rotate"
      ? { rotate }
      : scroll === "scrub-x"
      ? { x }
      : { y }; // parallax

  return (
    <motion.div ref={ref} style={style} whileHover={hoverProps} transition={{ duration: hoverDur, ease: "easeOut" }}>
      {children}
    </motion.div>
  );
}
