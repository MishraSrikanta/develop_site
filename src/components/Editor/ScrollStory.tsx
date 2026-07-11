import { useRef, Children } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "framer-motion";

function Progress({ value, accent }: { value: MotionValue<number>; accent: string }) {
  return <motion.div className="fixed left-0 top-0 z-[200] h-1 w-full origin-left" style={{ scaleX: value, background: accent }} />;
}

/**
 * Scroll-storytelling engine. Wraps the page's sections and drives how the
 * story unfolds:
 *  - vertical: normal flow + a scroll progress bar.
 *  - horizontal: sections become full-viewport panels; vertical wheel scroll is
 *    mapped to a horizontal translate (Motion), pinned via a sticky rail.
 *  - snap: a self-contained mandatory scroll-snap column.
 * All hooks run every render (order-stable) regardless of the active mode.
 */
export default function ScrollStory({
  mode = "vertical",
  progress = true,
  accent = "var(--primary)",
  enabled = true,
  children,
}: {
  mode?: string;
  progress?: boolean;
  accent?: string;
  enabled?: boolean;
  children: React.ReactNode;
}) {
  const kids = Children.toArray(children);
  const n = Math.max(kids.length, 1);
  const ref = useRef<HTMLDivElement>(null);
  const container = useScroll({ container: ref });
  const win = useScroll();
  const x = useTransform(container.scrollYProgress, [0, 1], ["0vw", `-${(n - 1) * 100}vw`]);

  if (!enabled) return <>{children}</>;

  if (mode === "horizontal") {
    return (
      <div ref={ref} className="h-screen overflow-y-auto overflow-x-hidden">
        {progress && <Progress value={container.scrollYProgress} accent={accent} />}
        <div style={{ height: `${n * 100}vh` }} className="relative">
          <div className="sticky top-0 flex h-screen overflow-hidden">
            <motion.div className="flex h-full" style={{ x }}>
              {kids.map((c, i) => (
                <div key={i} className="h-screen w-screen shrink-0 overflow-hidden">{c}</div>
              ))}
            </motion.div>
          </div>
        </div>
      </div>
    );
  }

  if (mode === "snap") {
    return (
      <div ref={ref} className="h-screen snap-y snap-mandatory overflow-y-auto">
        {progress && <Progress value={container.scrollYProgress} accent={accent} />}
        {kids.map((c, i) => (
          <div key={i} className="snap-start">{c}</div>
        ))}
      </div>
    );
  }

  return (
    <>
      {progress && <Progress value={win.scrollYProgress} accent={accent} />}
      {children}
    </>
  );
}
