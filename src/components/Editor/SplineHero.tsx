import React, { useEffect } from "react";

const VIEWER_SRC = "https://unpkg.com/@splinetool/viewer@1.9.48/build/spline-viewer.js";

/** Interactive Spline 3D scene hero via the official <spline-viewer> web component. */
export default function SplineHero({ scene, title, subtitle }: { scene: string; title: string; subtitle: string }) {
  useEffect(() => {
    const id = "spline-viewer-script";
    if (!document.getElementById(id)) {
      const s = document.createElement("script");
      s.id = id;
      s.type = "module";
      s.src = VIEWER_SRC;
      document.head.appendChild(s);
    }
  }, []);
  return (
    <section className="relative min-h-screen w-full overflow-hidden bg-gray-900">
      <div className="absolute inset-0 z-0">
        {React.createElement("spline-viewer", { url: scene, style: { width: "100%", height: "100%", display: "block" } })}
      </div>
      <div className="pointer-events-none absolute inset-0 z-10 flex justify-center px-4 pt-24 @[768px]:pt-40">
        <div className="mx-auto w-full max-w-2xl text-center text-white drop-shadow-lg">
          <h1 className="text-2xl font-bold @[768px]:text-4xl @[1024px]:text-5xl">{title}</h1>
          {subtitle && <p className="mt-4 text-sm text-white/80 @[768px]:text-lg">{subtitle}</p>}
        </div>
      </div>
    </section>
  );
}
