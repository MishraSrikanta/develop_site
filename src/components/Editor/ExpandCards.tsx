import { useState } from "react";

/** Row of image cards; hovering (or tapping) one expands it while the rest shrink. */
export default function ExpandCards({ images, bg }: { images: string[]; bg: string }) {
  const [active, setActive] = useState(Math.min(3, Math.max(0, images.length - 1)));
  return (
    <section className="w-full py-12" style={{ background: bg }}>
      <div className="mx-auto max-w-6xl px-5">
        <div className="flex w-full items-center justify-start gap-1 overflow-x-auto @[768px]:justify-center">
          {images.map((src, i) => (
            <div
              key={i}
              onMouseEnter={() => setActive(i)}
              onClick={() => setActive(i)}
              className="relative shrink-0 cursor-pointer overflow-hidden rounded-3xl transition-all duration-500 ease-in-out"
              style={{ width: i === active ? "24rem" : "5rem", height: "24rem" }}
            >
              <img src={src} alt={`Image ${i + 1}`} className="h-full w-full object-cover" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
