import { useEffect, useRef } from "react";

export const HALIDE_CSS = `
.hl-body{position:relative;background:#0a0a0a;color:#e0e0e0;font-family:'Syncopate',sans-serif;overflow:hidden;height:100vh;width:100%;display:flex;align-items:center;justify-content:center}
.hl-grain{position:absolute;inset:0;pointer-events:none;z-index:100;opacity:0.15}
.hl-viewport{perspective:2000px;width:100%;height:100vh;display:flex;align-items:center;justify-content:center;overflow:hidden}
.hl-canvas{position:relative;width:min(800px,86vw);height:min(500px,54vh);transform-style:preserve-3d;transition:transform 0.8s cubic-bezier(0.16,1,0.3,1)}
.hl-layer{position:absolute;inset:0;border:1px solid rgba(224,224,224,0.1);background-size:cover;background-position:center;transition:transform 0.5s ease}
.hl-l1{filter:grayscale(1) contrast(1.2) brightness(0.5)}
.hl-l2{filter:grayscale(1) contrast(1.1) brightness(0.7);opacity:0.6;mix-blend-mode:screen}
.hl-l3{filter:grayscale(1) contrast(1.3) brightness(0.8);opacity:0.4;mix-blend-mode:overlay}
.hl-contours{position:absolute;width:200%;height:200%;top:-50%;left:-50%;background-image:repeating-radial-gradient(circle at 50% 50%,transparent 0,transparent 40px,rgba(255,255,255,0.05) 41px,transparent 42px);transform:translateZ(120px);pointer-events:none}
.hl-grid{position:absolute;inset:0;padding:2rem;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:auto 1fr auto;z-index:10;pointer-events:none}
@media(min-width:768px){.hl-grid{padding:4rem}}
.hl-title{grid-column:1 / -1;align-self:center;font-size:clamp(3rem,10vw,10rem);line-height:0.85;letter-spacing:-0.04em;mix-blend-mode:difference;margin:0}
.hl-cta{pointer-events:auto;background:#e0e0e0;color:#0a0a0a;padding:1rem 2rem;text-decoration:none;font-weight:700;clip-path:polygon(0 0,100% 0,100% 70%,85% 100%,0 100%);transition:0.3s}
.hl-cta:hover{background:var(--hl-accent,#ff3c00);transform:translateY(-5px)}
.hl-scroll{position:absolute;bottom:2rem;left:50%;width:1px;height:60px;background:linear-gradient(to bottom,#e0e0e0,transparent);animation:hl-flow 2s infinite ease-in-out}
@keyframes hl-flow{0%,100%{transform:scaleY(0);transform-origin:top}50%{transform:scaleY(1);transform-origin:top}51%{transform:scaleY(1);transform-origin:bottom}}
@media(prefers-reduced-motion:reduce){.hl-canvas,.hl-layer,.hl-scroll{transition:none!important;animation:none!important}}
`;

/** Halide topographical hero: 3D-tilted image-layer stack with mouse parallax. */
export default function HalideHero({ img1, img2, img3, brand, coord1, coord2, title, archiveA, archiveB, cta, accent }: {
  img1: string; img2: string; img3: string; brand: string; coord1: string; coord2: string; title: string; archiveA: string; archiveB: string; cta: string; accent: string;
}) {
  const canvasRef = useRef<HTMLDivElement>(null);
  const layersRef = useRef<HTMLDivElement[]>([]);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const onMove = (e: MouseEvent) => {
      const x = (window.innerWidth / 2 - e.pageX) / 25;
      const y = (window.innerHeight / 2 - e.pageY) / 25;
      canvas.style.transform = `rotateX(${55 + y / 2}deg) rotateZ(${-25 + x / 2}deg)`;
      layersRef.current.forEach((layer, index) => {
        if (!layer) return;
        const depth = (index + 1) * 15;
        layer.style.transform = `translateZ(${depth}px) translate(${x * (index + 1) * 0.2}px, ${y * (index + 1) * 0.2}px)`;
      });
    };
    canvas.style.opacity = "0";
    canvas.style.transform = "rotateX(90deg) rotateZ(0deg) scale(0.8)";
    const to = setTimeout(() => { canvas.style.transition = "all 2.5s cubic-bezier(0.16,1,0.3,1)"; canvas.style.opacity = "1"; canvas.style.transform = "rotateX(55deg) rotateZ(-25deg) scale(1)"; }, 300);
    window.addEventListener("mousemove", onMove);
    return () => { window.removeEventListener("mousemove", onMove); clearTimeout(to); };
  }, []);
  const titleLines = title.split("\n");
  return (
    <section className="hl-body" style={{ ["--hl-accent" as any]: accent }}>
      <style>{HALIDE_CSS}</style>
      <svg style={{ position: "absolute", width: 0, height: 0 }} aria-hidden><filter id="hl-grain"><feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves={3} /><feColorMatrix type="saturate" values="0" /></filter></svg>
      <div className="hl-grain" style={{ filter: "url(#hl-grain)" }} />
      <div className="hl-grid">
        <div style={{ fontWeight: 700 }}>{brand}</div>
        <div style={{ textAlign: "right", fontFamily: "monospace", color: accent, fontSize: "0.7rem" }}><div>{coord1}</div><div>{coord2}</div></div>
        <h1 className="hl-title">{titleLines.map((l, i) => <span key={i}>{l}{i < titleLines.length - 1 && <br />}</span>)}</h1>
        <div style={{ gridColumn: "1 / -1", display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: "1rem", flexWrap: "wrap" }}>
          <div style={{ fontFamily: "monospace", fontSize: "0.75rem" }}><p>{archiveA}</p><p>{archiveB}</p></div>
          <a href="#" className="hl-cta">{cta}</a>
        </div>
      </div>
      <div className="hl-viewport">
        <div className="hl-canvas" ref={canvasRef}>
          <div className="hl-layer hl-l1" ref={(el) => { if (el) layersRef.current[0] = el; }} style={{ backgroundImage: `url('${img1}')` }} />
          <div className="hl-layer hl-l2" ref={(el) => { if (el) layersRef.current[1] = el; }} style={{ backgroundImage: `url('${img2}')` }} />
          <div className="hl-layer hl-l3" ref={(el) => { if (el) layersRef.current[2] = el; }} style={{ backgroundImage: `url('${img3}')` }} />
          <div className="hl-contours" />
        </div>
      </div>
      <div className="hl-scroll" />
    </section>
  );
}
