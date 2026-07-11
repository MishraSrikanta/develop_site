import { useState } from "react";
import { X, Monitor, Tablet, Smartphone, Sun, Moon } from "lucide-react";
import clsx from "clsx";
import { useStore } from "@/store/useStore";
import { getSection, buildNav, sectionAnchor } from "@/data/sections";
import BlockFrame from "./BlockFrame";
import StyleWrap from "./StyleWrap";
import { BackgroundEffect } from "./CanvasEffects";
import PageScene from "./PageScene";
import LiveCursor from "./LiveCursor";
import ScrollStory from "./ScrollStory";

const WIDTHS: Record<string, number | null> = { desktop: null, tablet: 820, mobile: 414 };
const TT_CORNER: Record<string, string> = { tl: "top-16 left-4", tr: "top-16 right-4", bl: "bottom-4 left-4", br: "bottom-4 right-4" };

function isLightBg(hex: string): boolean {
  const m = hex.replace("#", "");
  if (m.length < 6) return false;
  return 0.2126 * parseInt(m.slice(0, 2), 16) + 0.7152 * parseInt(m.slice(2, 4), 16) + 0.0722 * parseInt(m.slice(4, 6), 16) > 150;
}

export default function ViewMode() {
  const project = useStore((s) => s.current());
  const page = useStore((s) => s.currentPage());
  const setShowView = useStore((s) => s.setShowView);
  const setThemeMode = useStore((s) => s.setThemeMode);
  const [device, setDevice] = useState<"desktop" | "tablet" | "mobile">("desktop");
  if (!project || !page) return null;
  const width = WIDTHS[device];
  const tt = project.themeToggle;
  const currentLight = isLightBg(project.theme.background);

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-ink-950">
      {/* preview toolbar */}
      <div className="flex items-center justify-between border-b border-ink-700 bg-ink-900/90 px-4 py-2 backdrop-blur">
        <div className="flex items-center gap-2 text-sm">
          <span className="h-2 w-2 rounded-full bg-emerald-400" />
          <span className="font-medium text-slate-200">Live Preview</span>
          <span className="text-xs text-slate-500">— {project.name} / {page.name}</span>
        </div>
        <div className="flex items-center rounded-lg bg-ink-800 p-1">
          {(["desktop", "tablet", "mobile"] as const).map((d) => {
            const Icon = d === "desktop" ? Monitor : d === "tablet" ? Tablet : Smartphone;
            return (
              <button
                key={d}
                onClick={() => setDevice(d)}
                className={clsx("rounded-md p-1.5", device === d ? "bg-brand text-white" : "text-slate-400 hover:text-white")}
              >
                <Icon size={15} />
              </button>
            );
          })}
        </div>
        <button onClick={() => setShowView(false)} className="btn-outline !px-3">
          <X size={15} /> Close
        </button>
      </div>

      {/* site-wide dark/light toggle (as it appears on the exported site) */}
      {tt?.enabled && (
        <button
          onClick={() => setThemeMode(currentLight ? "dark" : "light")}
          aria-label="Toggle dark mode"
          className={clsx("absolute z-[60] flex h-10 w-10 items-center justify-center rounded-full border shadow-lg backdrop-blur transition-colors", TT_CORNER[tt.position] || TT_CORNER.tr)}
          style={{ borderColor: project.theme.foreground + "33", background: project.theme.background + "b3", color: project.theme.foreground }}
        >
          {currentLight ? <Moon size={18} /> : <Sun size={18} />}
        </button>
      )}

      {/* the running site */}
      <div className="relative flex-1 overflow-y-auto scroll-thin">
        <LiveCursor variant={project.effects.cursor} />
        <div
          className="relative mx-auto min-h-full"
          style={{
            width: width ?? "100%",
            maxWidth: "100%",
            color: project.theme.foreground,
            fontFamily: `"${project.theme.font}", system-ui, sans-serif`,
          }}
        >
          {/* base color */}
          <div className="absolute inset-0 z-0" style={{ background: project.theme.background }} />
          {/* animated background + page scene — pinned to one viewport height so the
              3D object matches the exported (fixed-viewport) rendering exactly. */}
          <div className="pointer-events-none sticky top-0 z-[1] h-screen -mb-[100vh] overflow-hidden">
            <BackgroundEffect type={project.effects.background} primary={project.theme.primary} image={project.effects.bgImage} />
            <PageScene scene={project.scene} />
          </div>
          <div data-site className="relative z-10 @container">{/* @container -> real responsive preview at any device width */}
            <ScrollStory enabled={project.scrollStory?.enabled === true} mode={project.scrollStory?.mode} progress={project.scrollStory?.progress !== false} accent={project.theme.primary}>
            {page.blocks.map((block) => {
              const navAll = buildNav(page.blocks);
              const navHide = ((block.props._navHide as string) || "").split("|").filter(Boolean);
              const navItems = navAll.filter((c) => !navHide.includes(c.id));
              const def = getSection(block.type);
              if (!def) return null;
              const Preview = def.Preview;
              const minH = typeof block.props._minH === "number" ? (block.props._minH as number) : 0;
              const slot = def.slot ? (
                <>
                  {(block.children ?? []).map((child) => {
                    const cdef = getSection(child.type);
                    if (!cdef) return null;
                    const CPreview = cdef.Preview;
                    return (
                      <BlockFrame key={child.id} block={child} play>
                        <CPreview props={child.props} theme={project.theme} />
                      </BlockFrame>
                    );
                  })}
                </>
              ) : undefined;
              const overlay = !def.slot
                ? (block.children ?? []).map((child) => {
                    const cdef = getSection(child.type);
                    if (!cdef) return null;
                    const CPreview = cdef.Preview;
                    const x = typeof child.props._x === "number" ? (child.props._x as number) : 50;
                    const y = typeof child.props._y === "number" ? (child.props._y as number) : 50;
                    const sc = typeof child.props._scale === "number" ? (child.props._scale as number) : 1;
                    const w = typeof child.props._w === "number" ? (child.props._w as number) : 0;
                    return (
                      <div key={child.id} className="absolute" style={{ left: `${x}%`, top: `${y}%`, transform: `translate(-50%, -50%) scale(${sc})`, width: w ? `${w}%` : undefined }}>
                        <BlockFrame block={child} play>
                          <CPreview props={child.props} theme={project.theme} />
                        </BlockFrame>
                      </div>
                    );
                  })
                : null;
              const sd = typeof block.props._secScale === "number" ? (block.props._secScale as number) : 1;
              const sm = typeof block.props._secScaleM === "number" ? (block.props._secScaleM as number) : 1;
              const scaled = sd !== 1 || sm !== 1;
              const sticky = (block.props._sticky as string) || "none";
              const gx = block.props._gx, gy = block.props._gy, gs = block.props._gscale;
              const gAttrs = [gx, gy, gs].some((v) => typeof v === "number")
                ? { "data-gobj": "", "data-gx": String(gx ?? 0), "data-gy": String(gy ?? 0), "data-gs": String(gs ?? 1) }
                : {};
              return (
                <div
                  key={block.id}
                  {...gAttrs}
                  id={sectionAnchor(block.id)}
                  className={scaled ? "[zoom:var(--szm)] @[640px]:[zoom:var(--sz)]" : undefined}
                  style={{
                    ...(minH ? { minHeight: `${minH}vh` } : {}),
                    ...(scaled ? ({ ["--sz"]: sd, ["--szm"]: sm } as React.CSSProperties) : {}),
                    ...(sticky === "top" ? { position: "sticky", top: 0, zIndex: 30 } : sticky === "bottom" ? { position: "sticky", bottom: 0, zIndex: 30 } : {}),
                  }}
                >
                  <BlockFrame block={block} play>
                    <StyleWrap styleId={(block.props._style as string) || project.theme.style} primary={project.theme.primary} foreground={project.theme.foreground}>
                      <div className="relative">
                        <Preview props={block.props} theme={block.props._transparent === true ? { ...project.theme, background: "transparent" } : project.theme} slot={slot} nav={navItems} play />
                        {overlay && <div className="pointer-events-none absolute inset-0 [&>*]:pointer-events-auto">{overlay}</div>}
                      </div>
                    </StyleWrap>
                  </BlockFrame>
                </div>
              );
            })}
            </ScrollStory>
          </div>
        </div>
      </div>
    </div>
  );
}
