import { useRef, useState } from "react";
import clsx from "clsx";
import { ArrowUp, ArrowDown, Copy, Trash2, GripVertical } from "lucide-react";
import { useStore } from "@/store/useStore";
import { getSection, sectionAnchor } from "@/data/sections";
import type { Block, ThemeTokens, NavItem } from "@/types";
import BlockFrame from "./BlockFrame";
import StyleWrap from "./StyleWrap";

export default function SectionRenderer({
  block,
  index,
  total,
  theme,
  navCandidates = [],
}: {
  block: Block;
  index: number;
  total: number;
  theme: ThemeTokens;
  navCandidates?: NavItem[];
}) {
  const selectedBlockId = useStore((s) => s.selectedBlockId);
  const seamless = useStore((s) => s.current()?.seamless === true);
  const selectBlock = useStore((s) => s.selectBlock);
  const removeBlock = useStore((s) => s.removeBlock);
  const duplicateBlock = useStore((s) => s.duplicateBlock);
  const moveBlock = useStore((s) => s.moveBlock);
  const addBlock = useStore((s) => s.addBlock);
  const [armed, setArmed] = useState(false);
  const [dropEdge, setDropEdge] = useState<"top" | "bottom" | null>(null);

  const def = getSection(block.type);
  const selected = selectedBlockId === block.id;
  if (!def) return <div className="bg-red-900/40 p-4 text-sm text-red-300">Unknown section: {block.type}</div>;

  const Preview = def.Preview;
  const minH = typeof block.props._minH === "number" ? (block.props._minH as number) : 0;
  const sd = typeof block.props._secScale === "number" ? (block.props._secScale as number) : 1;
  const sm = typeof block.props._secScaleM === "number" ? (block.props._secScaleM as number) : 1;
  const scaled = sd !== 1 || sm !== 1;
  const scaleStyle = scaled ? ({ ["--sz"]: sd, ["--szm"]: sm } as React.CSSProperties) : undefined;
  const ZOOM_CLS = "[zoom:var(--szm)] @[640px]:[zoom:var(--sz)]";
  const sticky = (block.props._sticky as string) || "none";
  const gx = block.props._gx, gy = block.props._gy, gs = block.props._gscale;
  const hasG = [gx, gy, gs].some((v) => typeof v === "number");
  const gobjAttrs = hasG ? { "data-gobj": "", "data-gx": String(gx ?? 0), "data-gy": String(gy ?? 0), "data-gs": String(gs ?? 1) } : {};
  const navHide = ((block.props._navHide as string) || "").split("|").filter(Boolean);
  const nav = navCandidates.filter((c) => !navHide.includes(c.id));

  const wrapStyle: React.CSSProperties = {
    ...(minH ? { minHeight: `${minH}vh`, display: "flex", flexDirection: "column" } : {}),
    ...(sticky === "top" ? { position: "sticky", top: 0, zIndex: 30 } : sticky === "bottom" ? { position: "sticky", bottom: 0, zIndex: 30 } : {}),
  };

  return (
    <div
      {...gobjAttrs}
      id={sectionAnchor(block.id)}
      className={clsx("relative group/section", selected && "z-10")}
      style={wrapStyle}
      draggable={armed}
      onDragStart={(e) => {
        e.dataTransfer.setData("text/block-index", String(index));
        e.dataTransfer.effectAllowed = "move";
      }}
      onDragEnd={() => {
        setArmed(false);
        setDropEdge(null);
      }}
      onDragOver={(e) => {
        const types = e.dataTransfer.types;
        if (!types.includes("text/block-index") && !types.includes("text/section")) return;
        e.preventDefault();
        const r = e.currentTarget.getBoundingClientRect();
        setDropEdge(e.clientY < r.top + r.height / 2 ? "top" : "bottom");
      }}
      onDragLeave={() => setDropEdge(null)}
      onDrop={(e) => {
        const edge = dropEdge;
        setDropEdge(null);
        const newType = e.dataTransfer.getData("text/section");
        if (newType) {
          // insert a new section from the library above/below this one
          e.preventDefault();
          e.stopPropagation();
          addBlock(newType, edge === "top" ? index : index + 1);
          return;
        }
        const raw = e.dataTransfer.getData("text/block-index");
        if (raw === "") return;
        e.preventDefault();
        const from = Number(raw);
        let to = index;
        if (from < index && edge === "top") to = index - 1;
        if (from > index && edge === "bottom") to = index + 1;
        if (from !== to) moveBlock(from, to);
      }}
      onClick={(e) => {
        e.stopPropagation();
        selectBlock(block.id);
      }}
    >
      {/* drop indicator */}
      {dropEdge && <div className={clsx("absolute left-0 right-0 z-40 h-1 bg-brand", dropEdge === "top" ? "top-0" : "bottom-0")} />}

      {/* selection ring */}
      <div
        className={clsx(
          "pointer-events-none absolute inset-0 z-20 ring-inset transition",
          selected ? "ring-2 ring-brand" : seamless ? "ring-0" : "ring-0 group-hover/section:ring-1 group-hover/section:ring-brand/40"
        )}
      />

      {/* floating toolbar — above any section content (fixed navbars, z-[999] overlays, etc.) */}
      <div
        className={clsx(
          "absolute -top-3 right-3 z-[9999] flex items-center gap-0.5 rounded-lg border border-ink-600 bg-ink-850 p-0.5 shadow-lg transition",
          selected ? "opacity-100" : "opacity-0 group-hover/section:opacity-100"
        )}
      >
        <span className="px-1.5 text-[10px] font-medium text-brand-400">{def.name}</span>
        <Tool icon={<ArrowUp size={13} />} disabled={index === 0} onClick={() => moveBlock(index, index - 1)} />
        <Tool icon={<ArrowDown size={13} />} disabled={index === total - 1} onClick={() => moveBlock(index, index + 1)} />
        <Tool icon={<Copy size={13} />} onClick={() => duplicateBlock(block.id)} />
        <Tool icon={<Trash2 size={13} />} danger onClick={() => removeBlock(block.id)} />
        <span
          className="cursor-grab px-0.5 text-slate-500 hover:text-slate-200 active:cursor-grabbing"
          title="Drag to reorder"
          onMouseDown={() => setArmed(true)}
          onMouseUp={() => setArmed(false)}
        >
          <GripVertical size={13} />
        </span>
      </div>

      <div className={scaled ? ZOOM_CLS : undefined} style={scaleStyle}>
      <BlockFrame block={block} play={false}>
        <StyleWrap styleId={(block.props._style as string) || theme.style} primary={theme.primary} foreground={theme.foreground}>
          <div className="relative">
            <Preview
              props={block.props}
              theme={block.props._transparent === true ? { ...theme, background: "transparent" } : theme}
              slot={def.slot ? <SlotChildren parent={block} theme={theme} /> : undefined}
              nav={nav}
            />
            {/* free-positioned overlay elements for non-container sections */}
            {!def.slot && <OverlayLayer parent={block} theme={theme} />}
          </div>
        </StyleWrap>
      </BlockFrame>
      </div>
    </div>
  );
}

/** Flow children for the Container/Div section. */
function SlotChildren({ parent, theme }: { parent: Block; theme: ThemeTokens }) {
  const selectedChildId = useStore((s) => s.selectedChildId);
  const selectBlock = useStore((s) => s.selectBlock);
  const selectChild = useStore((s) => s.selectChild);
  const children = parent.children ?? [];

  if (children.length === 0) {
    return (
      <div className="col-span-full grid w-full place-items-center rounded-xl border border-dashed border-white/20 px-6 py-10 text-center text-sm text-white/50">
        Empty container — select it and use “Add element”.
      </div>
    );
  }
  return (
    <>
      {children.map((child) => {
        const cdef = getSection(child.type);
        if (!cdef) return null;
        const CPreview = cdef.Preview;
        const sel = selectedChildId === child.id;
        return (
          <div
            key={child.id}
            onClick={(e) => {
              e.stopPropagation();
              selectBlock(parent.id);
              selectChild(child.id);
            }}
            className={clsx("relative cursor-pointer rounded-lg transition", sel ? "ring-2 ring-accent ring-offset-2 ring-offset-transparent" : "hover:ring-1 hover:ring-accent/40")}
          >
            <BlockFrame block={child} play={false}>
              <CPreview props={child.props} theme={theme} />
            </BlockFrame>
          </div>
        );
      })}
    </>
  );
}

/** Absolutely-positioned, draggable overlay elements for any non-container section. */
function OverlayLayer({ parent, theme }: { parent: Block; theme: ThemeTokens }) {
  const layerRef = useRef<HTMLDivElement>(null);
  const children = parent.children ?? [];
  if (children.length === 0) return null;
  return (
    <div ref={layerRef} className="pointer-events-none absolute inset-0 z-[15]">
      {children.map((child) => (
        <PositionedChild key={child.id} parent={parent} child={child} theme={theme} layerRef={layerRef} />
      ))}
    </div>
  );
}

function PositionedChild({
  parent,
  child,
  theme,
  layerRef,
}: {
  parent: Block;
  child: Block;
  theme: ThemeTokens;
  layerRef: React.RefObject<HTMLDivElement>;
}) {
  const selectedChildId = useStore((s) => s.selectedChildId);
  const selectBlock = useStore((s) => s.selectBlock);
  const selectChild = useStore((s) => s.selectChild);
  const updateChildProp = useStore((s) => s.updateChildProp);
  const cdef = getSection(child.type);
  const moved = useRef(false);
  const start = useRef<{ px: number; py: number } | null>(null);
  if (!cdef) return null;
  const CPreview = cdef.Preview;
  const sel = selectedChildId === child.id;
  const x = typeof child.props._x === "number" ? (child.props._x as number) : 50;
  const y = typeof child.props._y === "number" ? (child.props._y as number) : 50;
  const scale = typeof child.props._scale === "number" ? (child.props._scale as number) : 1;
  const w = typeof child.props._w === "number" ? (child.props._w as number) : 0;

  const onMove = (e: PointerEvent) => {
    if (!start.current || !layerRef.current) return;
    if (!moved.current && Math.hypot(e.clientX - start.current.px, e.clientY - start.current.py) < 4) return;
    moved.current = true;
    const r = layerRef.current.getBoundingClientRect();
    const nx = Math.max(0, Math.min(100, ((e.clientX - r.left) / r.width) * 100));
    const ny = Math.max(0, Math.min(100, ((e.clientY - r.top) / r.height) * 100));
    updateChildProp(parent.id, child.id, "_x", Math.round(nx));
    updateChildProp(parent.id, child.id, "_y", Math.round(ny));
  };
  const onUp = () => {
    start.current = null;
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("pointerup", onUp);
  };

  return (
    <div
      className={clsx("pointer-events-auto absolute rounded-md transition", sel ? "ring-2 ring-accent cursor-move" : "cursor-pointer hover:ring-1 hover:ring-accent/50")}
      style={{ left: `${x}%`, top: `${y}%`, transform: `translate(-50%, -50%) scale(${scale})`, width: w ? `${w}%` : undefined }}
      onClick={(e) => {
        e.stopPropagation();
        if (moved.current) {
          moved.current = false;
          return;
        }
        selectBlock(parent.id);
        selectChild(child.id);
      }}
      onPointerDown={(e) => {
        e.stopPropagation();
        // select immediately, then allow drag-to-move
        selectBlock(parent.id);
        selectChild(child.id);
        moved.current = false;
        start.current = { px: e.clientX, py: e.clientY };
        window.addEventListener("pointermove", onMove);
        window.addEventListener("pointerup", onUp);
      }}
    >
      <BlockFrame block={child} play={false}>
        <CPreview props={child.props} theme={theme} />
      </BlockFrame>
    </div>
  );
}

function Tool({ icon, onClick, disabled, danger }: { icon: React.ReactNode; onClick: () => void; disabled?: boolean; danger?: boolean }) {
  return (
    <button
      disabled={disabled}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      className={clsx("rounded-md p-1.5 transition-colors disabled:opacity-30", danger ? "text-slate-300 hover:bg-red-500/20 hover:text-red-400" : "text-slate-300 hover:bg-ink-700 hover:text-slate-100")}
    >
      {icon}
    </button>
  );
}
