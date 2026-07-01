import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import { useStory } from "./store";
import StoryCanvas, { OverlayCard, ElementView, AnimStyles } from "./StoryCanvas";
import { veilAt, veilStyle } from "./StoryScene";
import type { StorySection } from "./types";

/** Top scroll-progress bar (rAF-driven). */
function ProgressBar({ getProgress }: { getProgress: () => number }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let raf = 0;
    const loop = () => { if (ref.current) ref.current.style.width = (getProgress() * 100).toFixed(2) + "%"; raf = requestAnimationFrame(loop); };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [getProgress]);
  return <div ref={ref} className="sa-progress" />;
}

/** Custom cursor spotlight following the pointer. */
function CursorSpotlight() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const move = (e: MouseEvent) => { if (ref.current) { ref.current.style.left = e.clientX + "px"; ref.current.style.top = e.clientY + "px"; } };
    window.addEventListener("mousemove", move);
    return () => window.removeEventListener("mousemove", move);
  }, []);
  return <div ref={ref} className="sa-cursor" />;
}

function Veil({ sections, getProgress }: { sections: StorySection[]; getProgress: () => number }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let raf = 0;
    const loop = () => {
      const el = ref.current;
      if (el) { const s = veilStyle(veilAt(sections, getProgress())); for (const k in s) (el.style as any)[k] = s[k]; }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [sections, getProgress]);
  return <div ref={ref} className="pointer-events-none fixed inset-0 z-[85]" style={{ opacity: 0 }} />;
}

/** Full-screen, scroll-driven playback of the story. */
export default function StoryPreview({ onClose }: { onClose: () => void }) {
  const project = useStory((s) => s.current());
  const progress = useRef(0);
  const scrollRef = useRef<HTMLDivElement>(null);
  if (!project) return null;

  const onScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const max = el.scrollHeight - el.clientHeight;
    progress.current = max > 0 ? el.scrollTop / max : 0;
  };

  return (
    <div className="fixed inset-0 z-[80] bg-black">
      <AnimStyles />
      {project.scrollProgress && <ProgressBar getProgress={() => progress.current} />}
      {project.cursor === "spotlight" && <CursorSpotlight />}
      <button onClick={onClose} className="fixed right-4 top-4 z-[90] flex items-center gap-1 rounded-full bg-white/10 px-3 py-1.5 text-sm text-white backdrop-blur hover:bg-white/20">
        <X size={15} /> Close
      </button>
      {/* fixed WebGL canvas behind everything (interactive when orbit is on) */}
      <div className={`fixed inset-0 ${project.orbit ? "" : "pointer-events-none"}`}>
        <StoryCanvas project={project} getProgress={() => progress.current} />
      </div>
      <Veil sections={project.sections} getProgress={() => progress.current} />
      {/* scrolling HTML overlay layer (non-interactive in orbit mode so the canvas can be dragged) */}
      <div ref={scrollRef} onScroll={onScroll} className={`@container relative h-full overflow-y-auto ${project.orbit ? "pointer-events-none" : ""}`}>
        {project.sections.map((s) => (
          <section
            key={s.id}
            style={{ height: `${(s.dur || 1) * 100}vh` }}
            className={`relative flex items-center px-8 @[640px]:px-20 ${s.overlay.align === "center" ? "justify-center" : s.overlay.align === "right" ? "justify-end" : "justify-start"}`}
          >
            <OverlayCard overlay={s.overlay} />
            {s.elements.map((el) => (
              <div key={el.id} style={{ position: "absolute", left: `${el.x}%`, top: `${el.y}%`, transform: "translate(-50%,-50%)", width: el.boxW ? `${el.boxW}%` : undefined, display: "flex", justifyContent: "center" }}>
                <ElementView el={el} />
              </div>
            ))}
          </section>
        ))}
      </div>
    </div>
  );
}
