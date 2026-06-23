import { Canvas } from "@react-three/fiber";
import StoryScene from "./StoryScene";
import type { StoryProject, StoryEl } from "./types";
import { textStyle, buttonStyle, buttonLabel } from "./elStyle";

/** Renders one overlay element's visual (NO positioning — the parent positions it). */
export function ElementView({ el }: { el: StoryEl }) {
  if (el.type === "heading")
    return <h2 style={textStyle(el)}>{el.text}</h2>;
  if (el.type === "text")
    return <p style={textStyle(el)}>{el.text}</p>;
  if (el.type === "image")
    return <img src={el.src} alt="" style={{ display: "block", width: Number(el.size) || 320, maxWidth: "70vw", borderRadius: 14, boxShadow: "0 20px 60px -20px rgba(0,0,0,.6)" }} />;
  // button — renders as a link when an href is set, otherwise a plain button
  if (el.href)
    return <a href={el.href} target={el.newTab ? "_blank" : undefined} rel={el.newTab ? "noreferrer" : undefined} style={buttonStyle(el)}>{buttonLabel(el)}</a>;
  return <button type="button" style={buttonStyle(el)}>{buttonLabel(el)}</button>;
}

export default function StoryCanvas({ project, getProgress, showPath }: { project: StoryProject; getProgress: () => number; showPath?: boolean }) {
  return (
    <Canvas camera={{ position: [0, 0, 8], fov: 50 }} dpr={[1, 1.8]} className="!absolute inset-0" gl={{ antialias: true }}>
      <StoryScene project={project} getProgress={getProgress} showPath={showPath} />
    </Canvas>
  );
}

export function OverlayCard({ overlay }: { overlay: StoryProject["sections"][number]["overlay"] }) {
  const align = overlay.align;
  const inner = (
    <div className={`flex max-w-xl flex-col gap-4 ${align === "center" ? "items-center text-center" : align === "right" ? "items-end text-right" : "items-start text-left"}`}>
      <h1 className="text-4xl @[640px]:text-6xl font-semibold tracking-tight text-white drop-shadow-lg">{overlay.heading}</h1>
      {overlay.text && <p className="text-base @[640px]:text-lg text-white/80">{overlay.text}</p>}
      {overlay.cta && <span className="rounded-full bg-white/90 px-6 py-3 text-sm font-semibold text-black">{overlay.cta}</span>}
    </div>
  );
  if (!overlay.glass) return inner;
  return (
    <div className="rounded-3xl border border-white/15 bg-white/5 p-8 backdrop-blur-md">{inner}</div>
  );
}
