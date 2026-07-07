import { useEffect, useRef } from "react";

export interface ZoomImage { src: string; alt?: string }

const SCALES = [4, 5, 6, 5, 6, 8, 9];
/** Per-index inner-div placement (exact offsets from the source component). */
const OFFSETS: Record<number, string> = {
  1: "[&>div]:!-top-[30vh] [&>div]:!left-[5vw] [&>div]:!h-[30vh] [&>div]:!w-[35vw]",
  2: "[&>div]:!-top-[10vh] [&>div]:!-left-[25vw] [&>div]:!h-[45vh] [&>div]:!w-[20vw]",
  3: "[&>div]:!left-[27.5vw] [&>div]:!h-[25vh] [&>div]:!w-[25vw]",
  4: "[&>div]:!top-[27.5vh] [&>div]:!left-[5vw] [&>div]:!h-[25vh] [&>div]:!w-[20vw]",
  5: "[&>div]:!top-[27.5vh] [&>div]:!-left-[22.5vw] [&>div]:!h-[25vh] [&>div]:!w-[30vw]",
  6: "[&>div]:!top-[22.5vh] [&>div]:!left-[25vw] [&>div]:!h-[15vh] [&>div]:!w-[15vw]",
};

/** Scroll-driven zoom-parallax gallery: images scale up + fan out over a 300vh pin. */
export default function ZoomParallax({ images, heading }: { images: ZoomImage[]; heading?: string }) {
  const container = useRef<HTMLDivElement>(null);
  const items = useRef<HTMLDivElement[]>([]);
  useEffect(() => {
    let raf = 0;
    const loop = () => {
      const el = container.current;
      if (el) {
        const rect = el.getBoundingClientRect();
        const vh = window.innerHeight || 1;
        const dist = rect.height - vh;
        const p = dist > 0 ? Math.min(1, Math.max(0, -rect.top / dist)) : 0;
        items.current.forEach((it, i) => { if (it) it.style.transform = `scale(${(1 + p * (SCALES[i % SCALES.length] - 1)).toFixed(3)})`; });
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);
  return (
    <section className="relative w-full">
      {heading && <div className="flex h-[50vh] items-center justify-center px-6"><h2 className="text-center text-3xl font-bold @[768px]:text-4xl">{heading}</h2></div>}
      <div ref={container} className="relative h-[300vh]">
        <div className="sticky top-0 h-screen overflow-hidden">
          {images.slice(0, 7).map(({ src, alt }, index) => (
            <div key={index} ref={(el) => { if (el) items.current[index] = el; }} style={{ willChange: "transform" }} className={`absolute top-0 flex h-full w-full items-center justify-center ${OFFSETS[index] || ""}`}>
              <div className="relative h-[25vh] w-[25vw]">
                <img src={src || "/placeholder.svg"} alt={alt || `Parallax image ${index + 1}`} className="h-full w-full object-cover" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
