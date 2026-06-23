import { useState } from "react";
import { MousePointerClick, LayoutTemplate } from "lucide-react";
import clsx from "clsx";
import { useStore } from "@/store/useStore";
import type { DeviceId, Orientation } from "@/types";
import SectionRenderer from "./SectionRenderer";
import { buildNav } from "@/data/sections";
import { BackgroundEffect } from "./CanvasEffects";
import PageScene from "./PageScene";

const WIDTHS: Record<DeviceId, number> = {
  desktop: 1280,
  laptop: 1024,
  tablet: 768,
  mobile: 390,
};

function frameWidth(device: DeviceId, orientation: Orientation) {
  const w = WIDTHS[device];
  if (device === "mobile" || device === "tablet") {
    return orientation === "landscape" ? Math.round(w * 1.6) : w;
  }
  return w;
}

export default function Canvas() {
  const project = useStore((s) => s.current());
  const page = useStore((s) => s.currentPage());
  const device = useStore((s) => s.device);
  const orientation = useStore((s) => s.orientation);
  const zoom = useStore((s) => s.zoom);
  const selectBlock = useStore((s) => s.selectBlock);
  const addBlock = useStore((s) => s.addBlock);
  const [dragOver, setDragOver] = useState(false);

  if (!project || !page) return null;
  const width = frameWidth(device, orientation);
  const cursorPreview = project.effects.cursor;

  return (
    <main
      className="canvas-grid relative flex-1 overflow-auto scroll-thin bg-ink-950"
      onClick={() => selectBlock(null)}
    >
      {/* status strip */}
      <div className="sticky top-0 z-30 flex items-center justify-between border-b border-ink-700/40 bg-ink-950/80 px-4 py-1.5 text-[11px] text-slate-500 backdrop-blur">
        <span className="capitalize">
          {device} · {width}px {cursorPreview !== "none" && `· ${cursorPreview} cursor`}
        </span>
        <span className="flex items-center gap-1">
          <MousePointerClick size={12} /> Click a section to edit · drag from library to add
        </span>
      </div>

      <div className="flex min-h-full justify-center px-4 py-10">
        <div
          style={{
            width,
            transform: `scale(${zoom})`,
            transformOrigin: "top center",
          }}
          className="shrink-0 transition-[width] duration-300"
        >
          {/* device frame */}
          <div
            className={clsx(
              "relative overflow-hidden rounded-2xl border bg-white shadow-2xl",
              dragOver ? "border-brand" : "border-ink-700"
            )}
            style={{ minHeight: 400 }}
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragOver(false);
              const type = e.dataTransfer.getData("text/section");
              if (type) addBlock(type);
            }}
          >
            <div
              className="relative"
              style={{
                color: project.theme.foreground,
                fontFamily: `"${project.theme.font}", system-ui, sans-serif`,
              }}
            >
              {/* base color (bottom) */}
              <div className="absolute inset-0 z-0" style={{ background: project.theme.background }} />
              {/* animated background + page scene — pinned to one viewport height
                  (h-screen + sticky, with -mb-[100vh] so it doesn't reserve space).
                  This matches the exported fixed-viewport canvas, so the 3D object
                  renders at the same size as the export. */}
              <div className="pointer-events-none sticky top-0 z-[1] h-screen -mb-[100vh] overflow-hidden">
                <BackgroundEffect type={project.effects.background} primary={project.theme.primary} image={project.effects.bgImage} />
                <PageScene scene={project.scene} />
              </div>
              <div className="relative z-10 @container">
                {/* @container: sections respond to this frame's width, so the
                    device switcher (incl. mobile) previews real responsive layout */}
                {page.blocks.length === 0 ? (
                  <EmptyState />
                ) : (
                  page.blocks.map((block, i) => (
                    <SectionRenderer
                      key={block.id}
                      block={block}
                      index={i}
                      total={page.blocks.length}
                      theme={project.theme}
                      navCandidates={buildNav(page.blocks)}
                    />
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

function EmptyState() {
  const setLeftTab = useStore((s) => s.setLeftTab);
  return (
    <div className="grid place-items-center py-32 text-center text-slate-400">
      <LayoutTemplate size={40} className="mb-4 opacity-40" />
      <p className="text-lg font-semibold text-slate-300">This page is empty</p>
      <p className="mt-1 text-sm">Drag a section here, or open the library.</p>
      <button onClick={() => setLeftTab("sections")} className="btn-primary mt-5">
        Open Section Library
      </button>
    </div>
  );
}
