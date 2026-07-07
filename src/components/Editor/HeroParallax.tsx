import { useEffect, useRef } from "react";

export interface ParallaxProduct { title: string; link: string; thumbnail: string }

function Row({ items, rowRef }: { items: ParallaxProduct[]; rowRef: React.RefObject<HTMLDivElement> }) {
  return (
    <div ref={rowRef} className="mb-8 flex gap-6 @[768px]:mb-20 @[768px]:gap-20" style={{ willChange: "transform" }}>
      {items.map((pr, i) => (
        <a key={i} href={pr.link || "#"} className="group/p relative h-60 w-[22rem] shrink-0 @[768px]:h-96 @[768px]:w-[30rem]">
          <img src={pr.thumbnail} alt={pr.title} className="absolute inset-0 h-full w-full rounded-lg object-cover object-left-top" />
          <div className="pointer-events-none absolute inset-0 rounded-lg bg-black opacity-0 transition-opacity duration-300 group-hover/p:opacity-70" />
          <h2 className="absolute bottom-4 left-4 text-white opacity-0 transition-opacity duration-300 group-hover/p:opacity-100">{pr.title}</h2>
        </a>
      ))}
    </div>
  );
}

/** Aceternity-style hero parallax: 3 rows slide opposite ways with a 3D tilt as you scroll. */
export default function HeroParallax({ products, heading, subtitle }: { products: ParallaxProduct[]; heading: string; subtitle: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const r1 = useRef<HTMLDivElement>(null);
  const r2 = useRef<HTMLDivElement>(null);
  const r3 = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let raf = 0, cur = 0;
    const loop = () => {
      const el = ref.current;
      if (el) {
        const rect = el.getBoundingClientRect();
        const vh = window.innerHeight || 1;
        const dist = rect.height - vh;
        const target = dist > 0 ? Math.min(1, Math.max(0, -rect.top / dist)) : 0;
        cur += (target - cur) * 0.1;
        const p = cur, e = Math.min(1, p / 0.2);
        if (inner.current) { inner.current.style.transform = `rotateX(${(15 - 15 * e).toFixed(2)}deg) rotateZ(${(20 - 20 * e).toFixed(2)}deg) translateY(${(-700 + 1200 * e).toFixed(1)}px)`; inner.current.style.opacity = (0.2 + 0.8 * e).toFixed(3); }
        const tx = p * 800;
        if (r1.current) r1.current.style.transform = `translateX(${tx.toFixed(1)}px)`;
        if (r2.current) r2.current.style.transform = `translateX(${(-tx).toFixed(1)}px)`;
        if (r3.current) r3.current.style.transform = `translateX(${tx.toFixed(1)}px)`;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);
  const row1 = products.slice(0, 5), row2 = products.slice(5, 10), row3 = products.slice(10, 15);
  return (
    <div ref={ref} className="relative flex h-[300vh] flex-col overflow-hidden py-20 @[768px]:py-40" style={{ perspective: "1000px", transformStyle: "preserve-3d" }}>
      <div className="relative mx-auto w-full max-w-7xl px-4 py-16 @[768px]:py-40">
        <h1 className="text-2xl font-bold @[768px]:text-7xl" style={{ whiteSpace: "pre-line" }}>{heading}</h1>
        <p className="mt-8 max-w-2xl text-base @[768px]:text-xl" style={{ opacity: 0.8 }}>{subtitle}</p>
      </div>
      <div ref={inner}>
        <div className="flex flex-row-reverse justify-end">{/* row 1 */}<Row items={row1} rowRef={r1} /></div>
        <div className="flex flex-row"><Row items={row2} rowRef={r2} /></div>
        <div className="flex flex-row-reverse justify-end"><Row items={row3} rowRef={r3} /></div>
      </div>
    </div>
  );
}
