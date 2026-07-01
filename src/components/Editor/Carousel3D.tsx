import { useEffect, useRef, useState } from "react";

export interface CarouselItem { src: string; bg: string }

const EASE = "cubic-bezier(0.4,0,0.2,1)";
const GRAIN = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.08'/%3E%3C/svg%3E\")";

function roleStyle(role: string, mobile: boolean): React.CSSProperties {
  const base: React.CSSProperties = { position: "absolute", aspectRatio: "0.6 / 1", transition: `transform 650ms ${EASE}, filter 650ms ${EASE}, opacity 650ms ${EASE}, left 650ms ${EASE}`, willChange: "transform, filter, opacity" };
  if (role === "center") return { ...base, left: "50%", bottom: mobile ? "22%" : 0, height: mobile ? "60%" : "92%", transform: `translateX(-50%) scale(${mobile ? 1.25 : 1.68})`, filter: "none", opacity: 1, zIndex: 20 };
  if (role === "back") return { ...base, left: "50%", bottom: mobile ? "32%" : "12%", height: mobile ? "13%" : "22%", transform: "translateX(-50%) scale(1)", filter: "blur(4px)", opacity: 1, zIndex: 5 };
  const isLeft = role === "left";
  return { ...base, left: mobile ? (isLeft ? "20%" : "80%") : isLeft ? "30%" : "70%", bottom: mobile ? "32%" : "12%", height: mobile ? "16%" : "28%", transform: "translateX(-50%) scale(1)", filter: "blur(2px)", opacity: 0.85, zIndex: 10 };
}
const Arrow = ({ dir }: { dir: "left" | "right" }) => (
  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.25} strokeLinecap="round" strokeLinejoin="round">
    {dir === "left" ? <><path d="M19 12H5" /><path d="M12 19l-7-7 7-7" /></> : <><path d="M5 12h14" /><path d="M12 5l7 7-7 7" /></>}
  </svg>
);

/** TOONHUB-style figurine carousel: role-based positions crossfade over 650ms. */
export default function Carousel3D({ items, brand, ghost, headline, paragraph, discover }: {
  items: CarouselItem[]; brand: string; ghost: string; headline: string; paragraph: string; discover: string;
}) {
  const [active, setActive] = useState(0);
  const lock = useRef(false);
  const [mobile, setMobile] = useState(false);
  useEffect(() => { const f = () => setMobile(window.innerWidth < 640); f(); window.addEventListener("resize", f); return () => window.removeEventListener("resize", f); }, []);
  const n = items.length || 1;
  const nav = (dir: "next" | "prev") => {
    if (lock.current) return;
    lock.current = true;
    setActive((p) => (dir === "next" ? (p + 1) % n : (p + n - 1) % n));
    setTimeout(() => { lock.current = false; }, 650);
  };
  const center = active, left = (active + n - 1) % n, right = (active + 1) % n, back = (active + 2) % n;
  const roleOf = (i: number) => (i === center ? "center" : i === left ? "left" : i === right ? "right" : i === back ? "back" : "back");
  const bg = items[active]?.bg || "#F4845F";
  return (
    <div className="relative w-full overflow-hidden" style={{ backgroundColor: bg, transition: `background-color 650ms ${EASE}`, fontFamily: "Inter, sans-serif" }}>
      <div className="relative w-full" style={{ height: "100vh", overflow: "hidden" }}>
        <div className="pointer-events-none absolute inset-0" style={{ zIndex: 50, opacity: 0.4, backgroundImage: GRAIN, backgroundSize: "200px 200px", backgroundRepeat: "repeat" }} />
        <div className="pointer-events-none absolute inset-x-0 flex select-none items-center justify-center" style={{ zIndex: 2, top: "18%", fontFamily: "Anton, sans-serif", fontSize: "clamp(90px,28vw,380px)", fontWeight: 900, color: "#fff", lineHeight: 1, textTransform: "uppercase", letterSpacing: "-0.02em", whiteSpace: "nowrap" }}>{ghost}</div>
        <div className="absolute left-4 top-6 sm:left-8" style={{ zIndex: 60, color: "#fff", opacity: 0.9, letterSpacing: "0.18em" }}><span className="text-xs font-semibold uppercase">{brand}</span></div>
        <div className="absolute inset-0" style={{ zIndex: 3 }}>
          {items.map((it, i) => (
            <div key={i} style={roleStyle(roleOf(i), mobile)}>
              <img src={it.src} alt="" draggable={false} style={{ width: "100%", height: "100%", objectFit: "contain", objectPosition: "bottom center" }} />
            </div>
          ))}
        </div>
        <div className="absolute bottom-6 left-4 sm:bottom-20 sm:left-24" style={{ zIndex: 60, maxWidth: 320 }}>
          <p className="mb-2 text-base font-bold uppercase tracking-widest sm:mb-3 sm:text-[22px]" style={{ color: "#fff", opacity: 0.95, letterSpacing: "0.02em" }}>{headline}</p>
          <p className="mb-4 hidden text-xs sm:mb-5 sm:block sm:text-sm" style={{ color: "#fff", opacity: 0.85, lineHeight: 1.6 }}>{paragraph}</p>
          <div className="flex gap-3">
            {(["prev", "next"] as const).map((d) => (
              <button key={d} onClick={() => nav(d)} className="flex h-12 w-12 items-center justify-center rounded-full sm:h-16 sm:w-16" style={{ background: "transparent", border: "2px solid #fff", color: "#fff", transition: "transform 150ms, background-color 150ms" }}
                onMouseEnter={(e) => { e.currentTarget.style.transform = "scale(1.08)"; e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.12)"; }}
                onMouseLeave={(e) => { e.currentTarget.style.transform = "scale(1)"; e.currentTarget.style.backgroundColor = "transparent"; }}>
                <Arrow dir={d === "prev" ? "left" : "right"} />
              </button>
            ))}
          </div>
        </div>
        <a href="#" className="absolute bottom-6 right-4 flex items-center sm:bottom-20 sm:right-10" style={{ zIndex: 60, fontFamily: "Anton, sans-serif", fontSize: "clamp(20px,4vw,56px)", fontWeight: 400, color: "#fff", opacity: 0.95, letterSpacing: "-0.02em", lineHeight: 1, textTransform: "uppercase", textDecoration: "none" }}>
          {discover}<span className="ml-2"><Arrow dir="right" /></span>
        </a>
      </div>
    </div>
  );
}
