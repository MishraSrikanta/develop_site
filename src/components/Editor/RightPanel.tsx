import { useState, useEffect, useRef } from "react";
import { useStore } from "@/store/useStore";
import { getSection, CHILD_PALETTE, buildNav } from "@/data/sections";
import type { FieldDef, PropValue, Block } from "@/types";
import {
  SlidersHorizontal,
  Sparkles,
  MousePointer2,
  Gauge,
  Accessibility,
  ChevronLeft,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Maximize2,
  Palette,
  Move,
  Boxes,
  Upload,
} from "lucide-react";
import { UI_STYLES } from "@/data/uiStyles";
import {
  ANIMATION_LIST,
  HOVER_LIST,
  ANIM_KEY,
  ANIM_DUR,
  ANIM_DELAY,
  HOVER_KEY,
  HOVER_DUR,
  SCROLL_KEY,
  SCROLL_LIST,
  readMotion,
} from "@/data/animations";

export default function RightPanel() {
  const block = useStore((s) => s.selectedBlock());
  const child = useStore((s) => s.selectedChild());
  const project = useStore((s) => s.current());
  const selectChild = useStore((s) => s.selectChild);
  const updateBlockProp = useStore((s) => s.updateBlockProp);
  const updateChildProp = useStore((s) => s.updateChildProp);
  if (!project) return null;

  const blockDef = block ? getSection(block.type) : null;
  const target = child ?? block;
  const targetDef = target ? getSection(target.type) : null;
  const setProp = (k: string, v: PropValue) =>
    child && block ? updateChildProp(block.id, child.id, k, v) : block ? updateBlockProp(block.id, k, v) : undefined;

  return (
    <aside className="hidden lg:flex w-72 flex-col border-l border-ink-700/70 bg-ink-900">
      <div className="border-b border-ink-700/70 px-3 py-2.5 flex items-center gap-2">
        {child ? (
          <button onClick={() => selectChild(null)} className="text-slate-400 hover:text-slate-100" title="Back to container">
            <ChevronLeft size={15} />
          </button>
        ) : (
          <SlidersHorizontal size={15} className="text-brand-400" />
        )}
        <span className="text-xs font-semibold uppercase tracking-wide text-slate-300">
          {targetDef ? targetDef.name : "Properties"}
          {child && <span className="ml-1 text-slate-500">(child)</span>}
        </span>
      </div>

      <div className="flex-1 overflow-y-auto scroll-thin">
        {!target || !targetDef ? (
          <PageSettings />
        ) : (
          <div className="p-3 space-y-5">
            {groupFields(targetDef.fields).map(([group, fields]) => (
              <div key={group}>
                <div className="field-label mb-2">{group}</div>
                <div className="space-y-2.5">
                  {fields.map((field) => (
                    <Field key={field.key} field={field} value={target.props[field.key]} onChange={(v) => setProp(field.key, v)} />
                  ))}
                </div>
              </div>
            ))}

            {child && !blockDef?.slot && <ChildLayoutEditor target={child} set={setProp} />}

            {!child && <StyleEditor target={target} set={setProp} siteStyle={project.theme.style} />}

            <MotionEditor target={target} set={setProp} />

            {!child && <FrameEditor target={target} set={setProp} />}

            {!child && block && <GlobalObjectEditor target={block} set={setProp} />}

            {!child && block && (block.type === "navbar" || block.type === "navbar-vertical") && <NavLinksEditor block={block} set={setProp} />}

            {/* Add Element — available on every section */}
            {!child && block && <ChildrenManager parent={block} isContainer={!!blockDef?.slot} />}

            <Capability icon={<Gauge size={13} />} title="Performance" items={["Lazy load", "Code split", "Image optimize"]} />
            <Capability icon={<Accessibility size={13} />} title="Accessibility" items={["Semantic tags", "Alt text", "Focus order"]} />
          </div>
        )}
      </div>
    </aside>
  );
}

function groupFields(fields: FieldDef[]): [string, FieldDef[]][] {
  const map = new Map<string, FieldDef[]>();
  for (const f of fields) {
    const g = f.group ?? "Content";
    if (!map.has(g)) map.set(g, []);
    map.get(g)!.push(f);
  }
  return Array.from(map.entries());
}

function Field({ field, value, onChange }: { field: FieldDef; value: PropValue | undefined; onChange: (v: PropValue) => void }) {
  const v = value ?? "";
  const common = "input";
  return (
    <label className="block">
      <span className="mb-1 block text-[11px] text-slate-400">{field.label}</span>
      {field.type === "textarea" ? (
        <textarea rows={3} className={common} value={String(v)} placeholder={field.placeholder} onChange={(e) => onChange(e.target.value)} />
      ) : field.type === "color" ? (
        <div className="flex items-center gap-2">
          <input type="color" value={String(v) || "#000000"} onChange={(e) => onChange(e.target.value)} className="h-8 w-10 rounded bg-ink-900 border border-ink-700" />
          <input className={common} value={String(v)} onChange={(e) => onChange(e.target.value)} />
        </div>
      ) : field.type === "number" ? (
        <input type="number" className={common} value={Number(v)} min={field.min} max={field.max} step={field.step} onChange={(e) => onChange(Number(e.target.value))} />
      ) : field.type === "range" ? (
        <div className="flex items-center gap-2">
          <input type="range" className="flex-1 accent-brand" value={Number(v)} min={field.min} max={field.max} step={field.step} onChange={(e) => onChange(Number(e.target.value))} />
          <span className="w-12 shrink-0 text-right text-[11px] tabular-nums text-slate-400">{Number(v)}</span>
        </div>
      ) : field.type === "boolean" ? (
        <button onClick={() => onChange(!v)} className={`h-6 w-11 rounded-full transition-colors ${v ? "bg-brand" : "bg-ink-700"}`}>
          <span className={`block h-5 w-5 rounded-full bg-white transition-transform ${v ? "translate-x-5" : "translate-x-0.5"}`} />
        </button>
      ) : field.type === "select" ? (
        <select className={common} value={String(v)} onChange={(e) => onChange(e.target.value)}>
          {field.options?.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      ) : field.type === "list" ? (
        <ListEditor field={field} value={String(v)} onChange={onChange} />
      ) : field.type === "image" || field.type === "url" ? (
        <ImageField value={String(v)} placeholder={field.placeholder} onChange={onChange} />
      ) : (
        <input className={common} value={String(v)} placeholder={field.placeholder} onChange={(e) => onChange(e.target.value)} />
      )}
    </label>
  );
}

/** Image/URL field with an asset-library picker + inline upload + preview. */
function ImageField({ value, placeholder, onChange }: { value: string; placeholder?: string; onChange: (v: PropValue) => void }) {
  const project = useStore((s) => s.current());
  const addAsset = useStore((s) => s.addAsset);
  const assets = project?.assets ?? [];
  const isVideo = /\.(mp4|webm|mov|m4v)(\?|$)/i.test(value) || value.startsWith("data:video");
  return (
    <div className="space-y-1.5">
      <input className="input" value={value} placeholder={placeholder || "https://… or /assets/…"} onChange={(e) => onChange(e.target.value)} />
      <div className="flex gap-1.5">
        {assets.length > 0 && (
          <select className="input flex-1 !py-1 text-[11px]" value="" onChange={(e) => { if (e.target.value) onChange(e.target.value); }}>
            <option value="">Pick from assets…</option>
            {assets.map((a) => <option key={a.id} value={a.url}>{a.name}</option>)}
          </select>
        )}
        <label className="flex shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-ink-700 px-2 py-1.5 text-[11px] text-slate-300 hover:border-brand/60">
          <Upload size={12} /> Upload
          <input type="file" accept="image/*,video/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) { const reader = new FileReader(); reader.onload = () => { const u = String(reader.result || ""); onChange(u); addAsset({ name: f.name, url: u, kind: f.type.startsWith("video") ? "video" : "image" }); }; reader.readAsDataURL(f); } e.currentTarget.value = ""; }} />
        </label>
      </div>
      {value && (
        <div className="overflow-hidden rounded-lg border border-ink-700">
          {isVideo ? <video src={value} muted className="h-20 w-full object-cover" /> : <img src={value} alt="" className="h-20 w-full object-cover" />}
        </div>
      )}
    </div>
  );
}

/** Repeatable-items editor: add / edit / reorder / delete rows. */
function ListEditor({ field, value, onChange }: { field: FieldDef; value: string; onChange: (v: PropValue) => void }) {
  const itemSep = field.itemSep ?? "|";
  const partSep = field.partSep ?? "::";
  const parts = field.parts ?? [{ key: "v", label: "Item" }];
  const pack = (rs: string[][]) => rs.map((r) => r.join(partSep)).join(itemSep);
  const parse = (v: string) => v.split(itemSep).map((s) => s.trim()).filter(Boolean).map((it) => it.split(partSep));

  // Local state so editing (incl. clearing a field to empty) never drops the
  // row. Re-derive only when the value changes from outside (e.g. new block).
  const [rows, setRows] = useState<string[][]>(() => parse(value));
  const lastEmit = useRef(value);
  useEffect(() => {
    if (value !== lastEmit.current) {
      setRows(parse(value));
      lastEmit.current = value;
    }
  }, [value]);

  const commit = (next: string[][]) => {
    setRows(next);
    const packed = pack(next);
    lastEmit.current = packed;
    onChange(packed);
  };
  const clean = (s: string) => s.split(itemSep).join("/").split(partSep).join(":"); // keep separators safe

  const setPart = (i: number, pi: number, val: string) => {
    const next = rows.map((r) => [...r]);
    while (next[i].length < parts.length) next[i].push("");
    next[i][pi] = clean(val);
    commit(next);
  };
  const addItem = () => commit([...rows, parts.map(() => "New")]);
  const removeItem = (i: number) => commit(rows.filter((_, j) => j !== i));
  const moveItem = (i: number, d: number) => {
    const next = [...rows];
    const to = i + d;
    if (to < 0 || to >= next.length) return;
    const [m] = next.splice(i, 1);
    next.splice(to, 0, m);
    commit(next);
  };

  return (
    <div className="space-y-2">
      {rows.map((r, i) => (
        <div key={i} className="rounded-lg border border-ink-700 bg-ink-900 p-2">
          <div className="mb-1.5 flex items-center justify-between">
            <span className="text-[10px] font-medium text-slate-500">Item {i + 1}</span>
            <div className="flex items-center gap-0.5">
              <button disabled={i === 0} onClick={() => moveItem(i, -1)} className="text-slate-500 hover:text-slate-100 disabled:opacity-30"><ArrowUp size={12} /></button>
              <button disabled={i === rows.length - 1} onClick={() => moveItem(i, 1)} className="text-slate-500 hover:text-slate-100 disabled:opacity-30"><ArrowDown size={12} /></button>
              <button onClick={() => removeItem(i)} className="text-slate-500 hover:text-red-400"><Trash2 size={12} /></button>
            </div>
          </div>
          <div className="space-y-1.5">
            {parts.map((part, pi) =>
              part.multiline ? (
                <textarea key={part.key} rows={2} className="input !py-1.5" placeholder={part.label} value={r[pi] ?? ""} onChange={(e) => setPart(i, pi, e.target.value)} />
              ) : (
                <input key={part.key} className="input !py-1.5" placeholder={part.label} value={r[pi] ?? ""} onChange={(e) => setPart(i, pi, e.target.value)} />
              )
            )}
          </div>
        </div>
      ))}
      <button onClick={addItem} className="btn-outline w-full text-xs">
        <Plus size={13} /> Add item
      </button>
    </div>
  );
}

function MotionEditor({ target, set }: { target: Block; set: (k: string, v: PropValue) => void }) {
  const { anim, dur, delay, hover, hoverDur, scroll } = readMotion(target.props);
  return (
    <div className="rounded-xl border border-ink-700/70 bg-ink-850 p-3 space-y-4">
      {/* ENTRANCE */}
      <div className="space-y-2.5">
        <div className="flex items-center gap-1.5 text-[11px] font-semibold text-brand-400">
          <Sparkles size={13} /> Entrance Animation
        </div>
        <select className="input" value={anim} onChange={(e) => set(ANIM_KEY, e.target.value)}>
          <option value="">None</option>
          {ANIMATION_LIST.map((a) => (
            <option key={a.id} value={a.id}>
              {a.label}
            </option>
          ))}
        </select>
        {anim && (
          <div className="grid grid-cols-2 gap-2">
            <Slider label={`Duration ${dur}s`} min={0.1} max={2} step={0.1} value={dur} onChange={(n) => set(ANIM_DUR, n)} />
            <Slider label={`Delay ${delay}s`} min={0} max={1.5} step={0.05} value={delay} onChange={(n) => set(ANIM_DELAY, n)} />
          </div>
        )}
      </div>

      <div className="h-px bg-ink-700/70" />

      {/* HOVER */}
      <div className="space-y-2.5">
        <div className="flex items-center gap-1.5 text-[11px] font-semibold text-accent">
          <MousePointer2 size={13} /> Hover Interaction
        </div>
        <select className="input" value={hover} onChange={(e) => set(HOVER_KEY, e.target.value)}>
          <option value="">None</option>
          {HOVER_LIST.map((h) => (
            <option key={h.id} value={h.id}>
              {h.label}
            </option>
          ))}
        </select>
        {hover && <Slider label={`Hover speed ${hoverDur}s`} min={0.05} max={1} step={0.05} value={hoverDur} onChange={(n) => set(HOVER_DUR, n)} />}
      </div>

      <div className="h-px bg-ink-700/70" />

      {/* SCROLL (2-way) */}
      <div className="space-y-2.5">
        <div className="text-[11px] font-semibold text-slate-300">Scroll Behaviour</div>
        <select className="input" value={scroll} onChange={(e) => set(SCROLL_KEY, e.target.value)}>
          {SCROLL_LIST.map((s) => (
            <option key={s.id} value={s.id}>
              {s.label}
            </option>
          ))}
        </select>
        <p className="text-[10.5px] leading-relaxed text-slate-500">
          Scrub options are <b className="text-slate-300">2-way</b>: they animate both as you scroll down and back up. Press <b className="text-slate-300">View</b> to watch.
        </p>
      </div>
    </div>
  );
}

function ChildLayoutEditor({ target, set }: { target: Block; set: (k: string, v: PropValue) => void }) {
  const x = typeof target.props._x === "number" ? (target.props._x as number) : 50;
  const y = typeof target.props._y === "number" ? (target.props._y as number) : 50;
  const scale = typeof target.props._scale === "number" ? (target.props._scale as number) : 1;
  const w = typeof target.props._w === "number" ? (target.props._w as number) : 0;
  return (
    <div className="rounded-xl border border-ink-700/70 bg-ink-850 p-3 space-y-2.5">
      <div className="flex items-center gap-1.5 text-[11px] font-semibold text-accent">
        <Move size={13} /> Position &amp; Size
      </div>
      <div className="grid grid-cols-2 gap-2">
        <Slider label={`X ${x}%`} min={0} max={100} step={1} value={x} onChange={(n) => set("_x", n)} />
        <Slider label={`Y ${y}%`} min={0} max={100} step={1} value={y} onChange={(n) => set("_y", n)} />
      </div>
      <Slider label={`Scale ${scale.toFixed(2)}×`} min={0.3} max={3} step={0.05} value={scale} onChange={(n) => set("_scale", n)} />
      <Slider label={w ? `Width ${w}%` : "Width (auto)"} min={0} max={100} step={1} value={w} onChange={(n) => set("_w", n)} />
      <p className="text-[10.5px] leading-relaxed text-slate-500">
        Drag the element on the canvas, or fine-tune here. Position is percentage-based, so it stays <b className="text-slate-300">responsive</b> on mobile and every device.
      </p>
    </div>
  );
}

function NavLinksEditor({ block, set }: { block: Block; set: (k: string, v: PropValue) => void }) {
  const page = useStore((s) => s.currentPage());
  if (!page) return null;
  const candidates = buildNav(page.blocks);
  const auto = block.props.auto !== false;
  const hide = ((block.props._navHide as string) || "").split("|").filter(Boolean);
  const toggle = (id: string) => {
    const next = hide.includes(id) ? hide.filter((h) => h !== id) : [...hide, id];
    set("_navHide", next.join("|"));
  };
  return (
    <div className="rounded-xl border border-ink-700/70 bg-ink-850 p-3 space-y-2">
      <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-300">Navbar links</div>
      {!auto ? (
        <p className="text-[10.5px] text-slate-500">Auto links are off — using the manual list. Turn “Auto links from sections” on to list your sections here.</p>
      ) : candidates.length === 0 ? (
        <p className="text-[10.5px] text-slate-500">No sections yet. Add sections and they'll appear here.</p>
      ) : (
        <>
          <p className="text-[10.5px] text-slate-500">Toggle which sections appear in the nav. Clicking a link smooth-scrolls to it.</p>
          <div className="space-y-1">
            {candidates.map((c) => {
              const shown = !hide.includes(c.id);
              return (
                <div key={c.id} className="flex items-center justify-between rounded-md bg-ink-900 px-2.5 py-1.5 text-xs">
                  <span className={shown ? "text-slate-200" : "text-slate-500 line-through"}>{c.label}</span>
                  <button onClick={() => toggle(c.id)} className={`h-5 w-9 rounded-full transition-colors ${shown ? "bg-brand" : "bg-ink-700"}`}>
                    <span className={`block h-4 w-4 rounded-full bg-white transition-transform ${shown ? "translate-x-4" : "translate-x-0.5"}`} />
                  </button>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

function GlobalObjectEditor({ target, set }: { target: Block; set: (k: string, v: PropValue) => void }) {
  const project = useStore((s) => s.current())!;
  const updateScene = useStore((s) => s.updateScene);
  const clearBlockProps = useStore((s) => s.clearBlockProps);
  const hasObject = project.scene?.type === "object";
  const gx = typeof target.props._gx === "number" ? (target.props._gx as number) : 0;
  const gy = typeof target.props._gy === "number" ? (target.props._gy as number) : 0;
  const gs = typeof target.props._gscale === "number" ? (target.props._gscale as number) : 1;
  const set3 = (v: number) => v;

  return (
    <div className="rounded-xl border border-ink-700/70 bg-ink-850 p-3 space-y-2.5">
      <div className="flex items-center gap-1.5 text-[11px] font-semibold text-accent">
        <Boxes size={13} /> Global 3D Object
      </div>
      {!hasObject ? (
        <>
          <button onClick={() => updateScene({ type: "object" })} className="btn-outline w-full text-xs">
            <Plus size={13} /> Add global 3D object
          </button>
          <p className="text-[10.5px] text-slate-500">A single 3D object that floats over the whole page. Configure its look in the <b className="text-slate-300">3D</b> tab.</p>
        </>
      ) : (
        <>
          <p className="text-[10.5px] text-slate-500">Where the global object moves to when <b className="text-slate-300">this section</b> scrolls into view:</p>
          <div className="grid grid-cols-3 gap-2">
            <Slider label={`X ${gx.toFixed(1)}`} min={-3} max={3} step={0.1} value={gx} onChange={(n) => set("_gx", set3(n))} />
            <Slider label={`Y ${gy.toFixed(1)}`} min={-3} max={3} step={0.1} value={gy} onChange={(n) => set("_gy", n)} />
            <Slider label={`Scale ${gs.toFixed(1)}`} min={0.3} max={2.5} step={0.1} value={gs} onChange={(n) => set("_gscale", n)} />
          </div>
          <button onClick={() => clearBlockProps(target.id, ["_gx", "_gy", "_gscale"])} className="btn-ghost w-full text-[11px]">
            Clear this section's target
          </button>
        </>
      )}
    </div>
  );
}

function StyleEditor({ target, set, siteStyle }: { target: Block; set: (k: string, v: PropValue) => void; siteStyle: string }) {
  const cur = (target.props._style as string) || "";
  return (
    <div className="rounded-xl border border-ink-700/70 bg-ink-850 p-3 space-y-2">
      <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-300">
        <Palette size={13} /> UI Style (this section)
      </div>
      <select className="input" value={cur} onChange={(e) => set("_style", e.target.value)}>
        <option value="">Inherit site style ({siteStyle})</option>
        {UI_STYLES.filter((s) => s !== "inherit").map((s) => (
          <option key={s} value={s} className="capitalize">
            {s}
          </option>
        ))}
      </select>
      <p className="text-[10.5px] text-slate-500">
        Skins this section (glass, aurora, cyberpunk, neo-brutalism…). Set the whole-site style in the <b className="text-slate-300">Colors</b> tab.
      </p>
    </div>
  );
}

function FrameEditor({ target, set }: { target: Block; set: (k: string, v: PropValue) => void }) {
  const minH = typeof target.props._minH === "number" ? (target.props._minH as number) : 0;
  const transparent = target.props._transparent === true;
  const sd = typeof target.props._secScale === "number" ? (target.props._secScale as number) : 1;
  const sm = typeof target.props._secScaleM === "number" ? (target.props._secScaleM as number) : 1;
  return (
    <div className="rounded-xl border border-ink-700/70 bg-ink-850 p-3 space-y-3">
      <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-300">
        <Maximize2 size={13} /> Reshape Section
      </div>
      <Slider label={minH ? `Min height ${minH}vh` : "Min height (auto)"} min={0} max={100} step={5} value={minH} onChange={(n) => set("_minH", n)} />
      <div className="grid grid-cols-2 gap-2">
        <Slider label={`Scale ${sd.toFixed(2)}×`} min={0.5} max={1.5} step={0.05} value={sd} onChange={(n) => set("_secScale", n)} />
        <Slider label={`Mobile ${sm.toFixed(2)}×`} min={0.5} max={1.5} step={0.05} value={sm} onChange={(n) => set("_secScaleM", n)} />
      </div>

      <div className="flex items-center justify-between">
        <span className="text-[11px] text-slate-300">Transparent background</span>
        <button onClick={() => set("_transparent", !transparent)} className={`h-6 w-11 rounded-full transition-colors ${transparent ? "bg-brand" : "bg-ink-700"}`}>
          <span className={`block h-5 w-5 rounded-full bg-white transition-transform ${transparent ? "translate-x-5" : "translate-x-0.5"}`} />
        </button>
      </div>

      <div>
        <div className="field-label mb-1.5">Fixed / sticky</div>
        <div className="grid grid-cols-3 gap-1">
          {(["none", "top", "bottom"] as const).map((opt) => {
            const cur = (target.props._sticky as string) || "none";
            return (
              <button
                key={opt}
                onClick={() => set("_sticky", opt)}
                className={`rounded-md py-1.5 text-[11px] capitalize ${cur === opt ? "bg-brand text-white" : "bg-ink-900 text-slate-400 hover:text-slate-100"}`}
              >
                {opt}
              </button>
            );
          })}
        </div>
        <p className="mt-1 text-[10.5px] text-slate-500">Pins this section to the top/bottom while scrolling (stays in flow, so other sections never collide).</p>
      </div>
      <p className="text-[10.5px] leading-relaxed text-slate-500">
        Makes this section's background see-through so the page <b className="text-slate-300">background / image / particles / 3D object</b> shows behind the text &amp; elements. Set the page background in the <b className="text-slate-300">Effects</b> or <b className="text-slate-300">3D</b> tab.
      </p>
    </div>
  );
}

function Slider({ label, min, max, step, value, onChange }: { label: string; min: number; max: number; step: number; value: number; onChange: (n: number) => void }) {
  return (
    <label className="block">
      <span className="mb-1 block text-[11px] text-slate-400">{label}</span>
      <input type="range" className="w-full accent-brand" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} />
    </label>
  );
}

function ChildrenManager({ parent, isContainer }: { parent: Block; isContainer: boolean }) {
  const addChild = useStore((s) => s.addChild);
  const removeChild = useStore((s) => s.removeChild);
  const moveChild = useStore((s) => s.moveChild);
  const selectChild = useStore((s) => s.selectChild);
  const children = parent.children ?? [];

  return (
    <div className="rounded-xl border border-ink-700/70 bg-ink-850 p-3 space-y-3">
      <div className="flex items-center gap-1.5 text-[11px] font-semibold text-brand-400">
        <Plus size={13} /> Add Element
      </div>
      <p className="text-[10.5px] text-slate-500">
        {isContainer ? "Elements flow in the container layout." : "Elements overlay this section — drag them on the canvas to position."}
      </p>
      <div className="grid grid-cols-3 gap-1.5">
        {CHILD_PALETTE.map((el) => (
          <button
            key={el.type}
            onClick={() => addChild(parent.id, el.type)}
            className="rounded-lg border border-ink-700 bg-ink-900 px-2 py-2 text-[11px] text-slate-300 hover:border-brand/60 hover:text-slate-100"
          >
            {el.name}
          </button>
        ))}
      </div>

      {children.length > 0 && (
        <div className="space-y-1 pt-1">
          <div className="field-label">Children ({children.length})</div>
          {children.map((c, i) => {
            const cdef = getSection(c.type);
            return (
              <div key={c.id} className="group flex items-center gap-1 rounded-md bg-ink-900 px-2 py-1.5 text-xs">
                <button onClick={() => selectChild(c.id)} className="flex-1 text-left text-slate-300 hover:text-slate-100 truncate">
                  {i + 1}. {cdef?.name ?? c.type}
                </button>
                <button disabled={i === 0} onClick={() => moveChild(parent.id, i, i - 1)} className="text-slate-500 hover:text-slate-100 disabled:opacity-30">
                  <ArrowUp size={12} />
                </button>
                <button disabled={i === children.length - 1} onClick={() => moveChild(parent.id, i, i + 1)} className="text-slate-500 hover:text-slate-100 disabled:opacity-30">
                  <ArrowDown size={12} />
                </button>
                <button onClick={() => removeChild(parent.id, c.id)} className="text-slate-500 hover:text-red-400">
                  <Trash2 size={12} />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function Capability({ icon, title, items }: { icon: React.ReactNode; title: string; items: string[] }) {
  return (
    <div className="rounded-xl border border-ink-700/70 bg-ink-850 p-3">
      <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-300">
        {icon} {title}
      </div>
      <div className="mt-2 flex flex-wrap gap-1">
        {items.map((i) => (
          <span key={i} className="rounded bg-ink-800 px-1.5 py-0.5 text-[10px] text-slate-400">
            {i}
          </span>
        ))}
      </div>
    </div>
  );
}

function PageSettings() {
  const project = useStore((s) => s.current())!;
  const updateTheme = useStore((s) => s.updateTheme);
  return (
    <div className="p-3 space-y-5">
      <p className="text-xs text-slate-500">No section selected. Editing page-level settings.</p>
      <div>
        <div className="field-label mb-2">Background</div>
        <div className="flex items-center gap-2">
          <input type="color" value={project.theme.background} onChange={(e) => updateTheme({ background: e.target.value })} className="h-8 w-10 rounded bg-ink-900 border border-ink-700" />
          <input className="input" value={project.theme.background} onChange={(e) => updateTheme({ background: e.target.value })} />
        </div>
      </div>
      <div>
        <div className="field-label mb-2">Foreground</div>
        <div className="flex items-center gap-2">
          <input type="color" value={project.theme.foreground} onChange={(e) => updateTheme({ foreground: e.target.value })} className="h-8 w-10 rounded bg-ink-900 border border-ink-700" />
          <input className="input" value={project.theme.foreground} onChange={(e) => updateTheme({ foreground: e.target.value })} />
        </div>
      </div>
      <p className="rounded-lg bg-ink-850 p-3 text-[11px] text-slate-500">
        Select any section to edit it. Use the <b className="text-slate-300">3D</b> tab on the left to add a page-wide 3D / shader background.
      </p>
    </div>
  );
}
