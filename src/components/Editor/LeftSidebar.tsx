import { useState } from "react";
import {
  FileStack,
  LayoutGrid,
  Component,
  Film,
  Type,
  Palette,
  Sparkles,
  MousePointer2,
  Plus,
  Trash2,
  Search,
  Box,
  Layers3,
  Code2,
  Sliders,
  Image as ImageIcon,
  Copy,
  Upload,
  ChevronDown,
} from "lucide-react";
import clsx from "clsx";
import { useStore, defaultThemeToggle, defaultScrollStory } from "@/store/useStore";
import { SECTIONS, CATEGORIES } from "@/data/sections";
import { SITE_THEMES, SITE_THEME_GROUPS } from "@/data/siteThemes";
import {
  ANIMATION_LIST,
  HOVER_LIST,
  ANIM_KEY,
  HOVER_KEY,
  readMotion,
} from "@/data/animations";

const GOOGLE_FONTS = [
  "Inter",
  "Inter Tight",
  "Sora",
  "Poppins",
  "Space Grotesk",
  "Manrope",
  "Playfair Display",
  "DM Sans",
  "Outfit",
  "Bricolage Grotesque",
  "Instrument Serif",
  "Anton",
  "Urbanist",
  "Syncopate",
];

function isLightHex(hex: string): boolean {
  const m = hex.replace("#", "");
  if (m.length < 6) return false;
  const r = parseInt(m.slice(0, 2), 16);
  const g = parseInt(m.slice(2, 4), 16);
  const b = parseInt(m.slice(4, 6), 16);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 150;
}

type RailItem = { id: string; icon: React.ReactNode; label: string };

const RAIL: RailItem[] = [
  { id: "pages", icon: <FileStack size={18} />, label: "Pages" },
  { id: "sections", icon: <Component size={18} />, label: "Library" },
  { id: "animations", icon: <Film size={18} />, label: "Animations" },
  { id: "typography", icon: <Type size={18} />, label: "Fonts" },
  { id: "assets", icon: <ImageIcon size={18} />, label: "Assets" },
  { id: "colors", icon: <Palette size={18} />, label: "Colors" },
  { id: "effects", icon: <Sparkles size={18} />, label: "Effects" },
  { id: "three", icon: <Box size={18} />, label: "3D" },
  { id: "timeline", icon: <Layers3 size={18} />, label: "Timeline" },
  { id: "variables", icon: <Sliders size={18} />, label: "Variables" },
  { id: "api", icon: <Code2 size={18} />, label: "API" },
];

export default function LeftSidebar() {
  const leftTab = useStore((s) => s.leftTab);
  const setLeftTab = useStore((s) => s.setLeftTab);
  const [open, setOpen] = useState(true);

  return (
    <aside className="flex border-r border-ink-700/70 bg-ink-900">
      {/* icon rail */}
      <div className="flex w-14 flex-col items-center gap-1 overflow-y-auto scroll-thin py-2">
        {RAIL.map((r) => (
          <button
            key={r.id}
            onClick={() => {
              setLeftTab(r.id);
              setOpen(true);
            }}
            title={r.label}
            className={clsx(
              "flex w-12 flex-col items-center gap-0.5 rounded-lg py-2 text-[9px] font-medium transition-colors",
              leftTab === r.id ? "bg-brand/15 text-brand-400" : "text-slate-400 hover:bg-ink-800 hover:text-slate-100"
            )}
          >
            {r.icon}
            {r.label}
          </button>
        ))}
      </div>

      {/* panel */}
      {open && (
        <div className="hidden sm:flex w-64 flex-col">
          <Panel tab={leftTab} />
        </div>
      )}
    </aside>
  );
}

function Panel({ tab }: { tab: string }) {
  switch (tab) {
    case "pages":
      return <PagesPanel />;
    case "colors":
      return <ColorsPanel />;
    case "effects":
    case "cursor":
      return <EffectsPanel />;
    case "sections":
    case "components":
      return <SectionsPanel />;
    case "animations":
      return <AnimationsPanel />;
    case "typography":
      return <FontsPanel />;
    case "assets":
      return <AssetsPanel />;
    case "three":
      return <ThreePanel />;
    case "timeline":
      return <TimelinePanel />;
    default:
      return <LibraryPanel tab={tab} />;
  }
}

function PanelHead({ title }: { title: string }) {
  return (
    <div className="border-b border-ink-700/70 px-3 py-2.5 text-xs font-semibold uppercase tracking-wide text-slate-400">
      {title}
    </div>
  );
}

/** Project-wide asset library: add by URL/path, upload, rename, copy, delete. */
function AssetsPanel() {
  const project = useStore((s) => s.current());
  const addAsset = useStore((s) => s.addAsset);
  const uploadAsset = useStore((s) => s.uploadAsset);
  const removeAsset = useStore((s) => s.removeAsset);
  const renameAsset = useStore((s) => s.renameAsset);
  const [url, setUrl] = useState("");
  const [copied, setCopied] = useState<string | null>(null);
  const assets = project?.assets ?? [];

  const add = () => { if (url.trim()) { addAsset({ url }); setUrl(""); } };
  const copy = (a: { id: string; url: string }) => {
    navigator.clipboard?.writeText(a.url).catch(() => {});
    setCopied(a.id);
    setTimeout(() => setCopied((c) => (c === a.id ? null : c)), 1200);
  };

  return (
    <div className="flex h-full flex-col">
      <PanelHead title="Assets" />
      <div className="flex-1 overflow-y-auto scroll-thin p-3">
        <p className="mb-2 text-[11px] leading-relaxed text-slate-500">Add images/videos by <b className="text-slate-300">link or public path</b>, or <b className="text-slate-300">upload</b> from your computer. Use them in any image field.</p>
        <div className="flex gap-1.5">
          <input className="input flex-1" placeholder="https://…  or  /assets/pic.jpg" value={url} onChange={(e) => setUrl(e.target.value)} onKeyDown={(e) => e.key === "Enter" && add()} />
          <button onClick={add} className="shrink-0 rounded-lg bg-brand px-2.5 text-white hover:bg-brand-600" title="Add"><Plus size={15} /></button>
        </div>
        <label className="mt-2 flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-dashed border-brand/50 bg-brand/5 px-2 py-2.5 text-[11px] text-brand-400 hover:bg-brand/10">
          <Upload size={13} /> Upload image / video
          <input type="file" accept="image/*,video/*" multiple className="hidden" onChange={(e) => { Array.from(e.target.files ?? []).forEach((f) => uploadAsset(f)); e.currentTarget.value = ""; }} />
        </label>

        <div className="mt-3 grid grid-cols-2 gap-2">
          {assets.map((a) => (
            <div key={a.id} className="group relative overflow-hidden rounded-lg border border-ink-700 bg-ink-850">
              <div className="aspect-square bg-ink-900">
                {a.kind === "video"
                  ? <video src={a.url} muted className="h-full w-full object-cover" />
                  : <img src={a.url} alt="" className="h-full w-full object-cover" />}
              </div>
              <div className="absolute inset-x-0 top-0 flex justify-end gap-1 p-1 opacity-0 transition-opacity group-hover:opacity-100">
                <button onClick={() => copy(a)} className="grid h-6 w-6 place-items-center rounded bg-black/60 text-white hover:bg-black/80" title="Copy URL/path"><Copy size={12} /></button>
                <button onClick={() => removeAsset(a.id)} className="grid h-6 w-6 place-items-center rounded bg-black/60 text-white hover:bg-red-500" title="Delete"><Trash2 size={12} /></button>
              </div>
              {copied === a.id && <div className="absolute inset-x-0 top-0 bg-emerald-500/90 py-0.5 text-center text-[9px] font-medium text-white">Copied!</div>}
              <input className="w-full border-t border-ink-700 bg-transparent px-1.5 py-1 text-[10px] text-slate-300 outline-none" value={a.name} onChange={(e) => renameAsset(a.id, e.target.value)} />
            </div>
          ))}
        </div>
        {assets.length === 0 && <p className="mt-6 text-center text-[11px] text-slate-600">No assets yet.</p>}
      </div>
    </div>
  );
}

function PagesPanel() {
  const project = useStore((s) => s.current());
  const currentPageId = useStore((s) => s.currentPageId);
  const setCurrentPage = useStore((s) => s.setCurrentPage);
  const addPage = useStore((s) => s.addPage);
  const removePage = useStore((s) => s.removePage);
  const setSeamless = useStore((s) => s.setSeamless);
  const updateScrollStory = useStore((s) => s.updateScrollStory);
  if (!project) return null;
  const seamless = project.seamless === true;
  const story = { ...defaultScrollStory(), ...project.scrollStory };
  const scrollModes: { id: "vertical" | "horizontal" | "snap"; label: string }[] = [
    { id: "vertical", label: "Vertical" },
    { id: "horizontal", label: "Horizontal" },
    { id: "snap", label: "Snap" },
  ];

  return (
    <div className="flex flex-col">
      <PanelHead title="Pages" />
      <div className="flex-1 overflow-y-auto scroll-thin p-2">
        {project.pages.map((pg) => (
          <div
            key={pg.id}
            className={clsx(
              "group flex items-center justify-between rounded-lg px-2.5 py-2 text-sm cursor-pointer",
              currentPageId === pg.id ? "bg-brand/15 text-slate-100" : "text-slate-300 hover:bg-ink-800"
            )}
            onClick={() => setCurrentPage(pg.id)}
          >
            <span className="truncate">
              {pg.name}
              <span className="ml-1 text-[10px] text-slate-500">/{pg.slug || ""}</span>
            </span>
            {project.pages.length > 1 && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  removePage(pg.id);
                }}
                className="opacity-0 group-hover:opacity-100 text-slate-500 hover:text-red-400"
              >
                <Trash2 size={13} />
              </button>
            )}
          </div>
        ))}
      </div>
      <div className="space-y-2 border-t border-ink-700/70 p-2">
        <button
          onClick={() => {
            const name = prompt("Page name", "New Page");
            if (name) addPage(name);
          }}
          className="btn-outline w-full"
        >
          <Plus size={14} /> Add Page
        </button>
        <div className="rounded-lg bg-ink-850 p-2.5">
          <div className="flex items-center justify-between">
            <div className="field-label">Merge sections</div>
            <button
              onClick={() => setSeamless(!seamless)}
              className={clsx("h-5 w-9 rounded-full transition-colors", seamless ? "bg-brand" : "bg-ink-700")}
              aria-label="Merge sections"
            >
              <span className={clsx("block h-4 w-4 rounded-full bg-white transition-transform", seamless ? "translate-x-4" : "translate-x-0.5")} />
            </button>
          </div>
          <p className="mt-1.5 text-[10.5px] leading-relaxed text-slate-500">
            Blends every section into one seamless page — the hover boundary outlines between sections stop appearing. Optional; the selected section still highlights so you can keep editing.
          </p>
        </div>

        <div className="rounded-lg bg-ink-850 p-2.5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="field-label">Scroll Story</div>
            <button
              onClick={() => updateScrollStory({ enabled: !story.enabled })}
              className={clsx("h-5 w-9 rounded-full transition-colors", story.enabled ? "bg-brand" : "bg-ink-700")}
              aria-label="Scroll story"
            >
              <span className={clsx("block h-4 w-4 rounded-full bg-white transition-transform", story.enabled ? "translate-x-4" : "translate-x-0.5")} />
            </button>
          </div>
          <p className="text-[10.5px] leading-relaxed text-slate-500">
            Turns the whole page into a scroll-driven story. Baked into the export. Open <b>View</b> to experience it.
          </p>
          {story.enabled && (
            <>
              <div>
                <div className="field-label mb-1.5">Scroll mode</div>
                <div className="grid grid-cols-3 gap-1.5">
                  {scrollModes.map((m) => (
                    <button
                      key={m.id}
                      onClick={() => updateScrollStory({ mode: m.id })}
                      className={clsx(
                        "rounded-md py-1.5 text-[11px] transition-colors",
                        story.mode === m.id ? "bg-brand text-slate-100" : "bg-ink-800 text-slate-300 hover:text-slate-100"
                      )}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
                <p className="mt-1.5 text-[10.5px] leading-relaxed text-slate-500">
                  {story.mode === "horizontal"
                    ? "Sections become full-screen panels; scrolling glides sideways."
                    : story.mode === "snap"
                    ? "Each section snaps cleanly into view as you scroll."
                    : "Classic top-to-bottom flow with scroll-linked motion."}
                </p>
              </div>
              <div className="flex items-center justify-between">
                <div className="field-label">Progress bar</div>
                <button
                  onClick={() => updateScrollStory({ progress: !story.progress })}
                  className={clsx("h-5 w-9 rounded-full transition-colors", story.progress ? "bg-brand" : "bg-ink-700")}
                  aria-label="Progress bar"
                >
                  <span className={clsx("block h-4 w-4 rounded-full bg-white transition-transform", story.progress ? "translate-x-4" : "translate-x-0.5")} />
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

const SUBCAT_ORDER = ["2D", "3D", "Natural element", "Rain", "Other"];

function SectionsPanel() {
  const addBlock = useStore((s) => s.addBlock);
  const isSaas = useStore((s) => s.current()?.kind === "saas");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<Record<string, boolean>>({ Hero: true, Auth: true, Statistics: true });
  const [subOpen, setSubOpen] = useState<Record<string, boolean>>({});
  const searching = q.trim() !== "";
  const match = (s: (typeof SECTIONS)[number]) => (s.name + s.blurb + s.category + (s.subcategory ?? "")).toLowerCase().includes(q.toLowerCase());

  // SaaS projects get a curated library (auth + dashboard blocks only).
  const groups = CATEGORIES.map((c) => ({
    cat: c,
    items: SECTIONS.filter((s) => !s.childOnly && s.category === c && (!isSaas || s.saas) && (!searching || match(s))),
  })).filter((g) => g.items.length > 0);
  const total = groups.reduce((n, g) => n + g.items.length, 0);

  const Card = (s: (typeof SECTIONS)[number]) => (
    <button
      key={s.type}
      onClick={() => addBlock(s.type)}
      draggable
      onDragStart={(e) => e.dataTransfer.setData("text/section", s.type)}
      className="group w-full rounded-xl border border-ink-700 bg-ink-850 p-2.5 text-left hover:border-brand/60 transition-colors"
    >
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-slate-200">{s.name}</span>
        <Plus size={14} className="text-slate-500 group-hover:text-brand-400" />
      </div>
      <p className="mt-0.5 text-[11px] text-slate-500 line-clamp-1">{s.blurb}</p>
    </button>
  );

  /** Render a category's items — flat, or split into collapsible sub-groups when
   *  the category uses subcategories (e.g. Hero → 2D / 3D / Natural element / Rain). */
  const renderGroupItems = (g: { cat: string; items: (typeof SECTIONS)[number][] }) => {
    const hasSubs = g.items.some((s) => s.subcategory);
    if (!hasSubs) return <div className="space-y-2">{g.items.map(Card)}</div>;

    const bySub = new Map<string, (typeof SECTIONS)[number][]>();
    for (const s of g.items) {
      const key = s.subcategory || "Other";
      (bySub.get(key) ?? bySub.set(key, []).get(key)!).push(s);
    }
    const orderedSubs = [
      ...SUBCAT_ORDER.filter((k) => bySub.has(k)),
      ...[...bySub.keys()].filter((k) => !SUBCAT_ORDER.includes(k)),
    ];
    return (
      <div className="space-y-1.5">
        {orderedSubs.map((sc) => {
          const items = bySub.get(sc)!;
          const skey = g.cat + "::" + sc;
          const sOpen = searching || subOpen[skey] !== false; // sub-groups open by default
          return (
            <div key={skey} className="rounded-lg border border-ink-700/50 bg-ink-900/40">
              <button
                onClick={() => setSubOpen((o) => ({ ...o, [skey]: sOpen ? false : true }))}
                className="flex w-full items-center justify-between px-2.5 py-1.5 text-left hover:bg-ink-800/50"
              >
                <span className="text-[10px] font-semibold uppercase tracking-wider text-brand-400/90">{sc}</span>
                <span className="flex items-center gap-1 text-[10px] text-slate-500">
                  {items.length}
                  <ChevronDown size={12} className={clsx("transition-transform", sOpen && "rotate-180")} />
                </span>
              </button>
              {sOpen && <div className="space-y-2 p-2 pt-0.5">{items.map(Card)}</div>}
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="flex flex-col min-h-0">
      <PanelHead title="Section Library" />
      <div className="border-b border-ink-700/70 p-2">
        <div className="relative">
          <Search size={14} className="absolute left-2.5 top-2.5 text-slate-500" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search sections…" className="input !pl-8" />
        </div>
      </div>
      <div className="flex-1 overflow-y-auto scroll-thin p-2">
        {groups.map((g) => {
          const isOpen = searching || open[g.cat];
          return (
            <div key={g.cat} className="mb-1.5 overflow-hidden rounded-xl border border-ink-700/70">
              <button
                onClick={() => setOpen((o) => ({ ...o, [g.cat]: !o[g.cat] }))}
                className="flex w-full items-center justify-between bg-ink-850/70 px-3 py-2 text-left hover:bg-ink-800"
              >
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-300">{g.cat}</span>
                <span className="flex items-center gap-1.5 text-[10px] text-slate-500">
                  {g.items.length}
                  <ChevronDown size={13} className={clsx("transition-transform", isOpen && "rotate-180")} />
                </span>
              </button>
              {isOpen && <div className="p-2">{renderGroupItems(g)}</div>}
            </div>
          );
        })}
        {total === 0 && <p className="p-4 text-center text-xs text-slate-500">No matches.</p>}
      </div>
    </div>
  );
}

function ColorsPanel() {
  const project = useStore((s) => s.current());
  const updateTheme = useStore((s) => s.updateTheme);
  const setThemeMode = useStore((s) => s.setThemeMode);
  if (!project) return null;
  const activePreset = SITE_THEMES.find(
    (t) => t.tokens.primary === project.theme.primary && t.tokens.background === project.theme.background
  );
  const swatches = ["#6366f1", "#4f46e5", "#0ea5e9", "#0d9488", "#059669", "#d97706", "#e11d48", "#db2777"];
  const styles = ["minimal", "glassmorphism", "luxury", "aurora", "clay", "neo-brutalism", "cyberpunk", "dark"];
  const isLight = isLightHex(project.theme.background);
  return (
    <div className="flex flex-col overflow-y-auto scroll-thin">
      <PanelHead title="Theme & Colors" />
      <div className="p-3 space-y-4">
        <div>
          <div className="field-label mb-2">Theme presets</div>
          {SITE_THEME_GROUPS.map((group) => (
            <div key={group} className="mb-2.5">
              <div className="mb-1 text-[10px] uppercase tracking-wide text-slate-500">{group}</div>
              <div className="grid grid-cols-2 gap-1.5">
                {SITE_THEMES.filter((t) => t.group === group).map((t) => (
                  <button
                    key={t.id}
                    onClick={() => updateTheme(t.tokens)}
                    className={clsx(
                      "rounded-lg border p-2 text-left transition-colors",
                      activePreset?.id === t.id ? "border-brand bg-brand/10" : "border-ink-700 bg-ink-850 hover:border-brand/50"
                    )}
                  >
                    <div className="flex gap-1">
                      <span className="h-4 w-4 rounded" style={{ background: t.tokens.background, border: "1px solid rgba(127,127,127,.3)" }} />
                      <span className="h-4 w-4 rounded" style={{ background: t.tokens.primary }} />
                      <span className="h-4 w-4 rounded" style={{ background: t.tokens.foreground, border: "1px solid rgba(127,127,127,.3)" }} />
                    </div>
                    <div className="mt-1.5 truncate text-[11px] text-slate-300">{t.name}</div>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="h-px bg-ink-700/70" />

        <div>
          <div className="field-label mb-2">Appearance</div>
          <div className="grid grid-cols-2 gap-1.5 rounded-lg bg-ink-800 p-1">
            {(["dark", "light"] as const).map((m) => {
              const active = m === "light" ? isLight : !isLight;
              return (
                <button
                  key={m}
                  onClick={() => setThemeMode(m)}
                  className={clsx(
                    "rounded-md py-1.5 text-xs font-medium capitalize transition-colors",
                    active ? "bg-brand text-slate-100" : "text-slate-300 hover:text-slate-100"
                  )}
                >
                  {m}
                </button>
              );
            })}
          </div>
        </div>
        <div>
          <div className="field-label mb-2">Primary</div>
          <div className="grid grid-cols-8 gap-1.5">
            {swatches.map((c) => (
              <button
                key={c}
                onClick={() => updateTheme({ primary: c })}
                className={clsx("h-6 w-6 rounded-md ring-2", project.theme.primary === c ? "ring-white" : "ring-transparent")}
                style={{ background: c }}
              />
            ))}
          </div>
          <input
            type="color"
            value={project.theme.primary}
            onChange={(e) => updateTheme({ primary: e.target.value })}
            className="mt-2 h-9 w-full rounded-md bg-ink-900 border border-ink-700"
          />
        </div>
        <div>
          <div className="field-label mb-2">UI Style</div>
          <div className="grid grid-cols-2 gap-1.5">
            {styles.map((st) => (
              <button
                key={st}
                onClick={() => updateTheme({ style: st })}
                className={clsx(
                  "rounded-lg px-2 py-1.5 text-xs capitalize transition-colors",
                  project.theme.style === st ? "bg-brand text-slate-100" : "bg-ink-800 text-slate-300 hover:text-slate-100"
                )}
              >
                {st}
              </button>
            ))}
          </div>
        </div>
        <div>
          <div className="field-label mb-2">Radius — {project.theme.radius}px</div>
          <input
            type="range"
            min={0}
            max={32}
            value={project.theme.radius}
            onChange={(e) => updateTheme({ radius: Number(e.target.value) })}
            className="w-full accent-brand"
          />
        </div>
      </div>
    </div>
  );
}

function EffectsPanel() {
  const project = useStore((s) => s.current());
  const updateEffects = useStore((s) => s.updateEffects);
  const updateThemeToggle = useStore((s) => s.updateThemeToggle);
  const resetThemeToggle = useStore((s) => s.resetThemeToggle);
  if (!project) return null;
  const tt = { ...defaultThemeToggle(), ...project.themeToggle };
  const corners: { id: "tl" | "tr" | "bl" | "br"; label: string }[] = [
    { id: "tl", label: "Top Left" },
    { id: "tr", label: "Top Right" },
    { id: "bl", label: "Bottom Left" },
    { id: "br", label: "Bottom Right" },
  ];
  const groups: { key: "cursor" | "background" | "scroll"; label: string; options: string[] }[] = [
    { key: "cursor", label: "Mouse Cursor", options: ["none", "dot", "glow", "ring", "trail", "spotlight", "magnetic"] },
    { key: "background", label: "Background", options: ["none", "aurora", "blobs", "particles", "stars", "rain", "snow", "fireflies", "mesh", "noise", "shader", "grid", "image"] },
    { key: "scroll", label: "Scroll", options: ["native", "smooth-lenis"] },
  ];
  return (
    <div className="flex flex-col overflow-y-auto scroll-thin">
      <PanelHead title="Effects" />
      <div className="p-3 space-y-4">
        {groups.map((g) => (
          <div key={g.key}>
            <div className="field-label mb-2">{g.label}</div>
            <div className="grid grid-cols-2 gap-1.5">
              {g.options.map((opt) => (
                <button
                  key={opt}
                  onClick={() => updateEffects({ [g.key]: opt } as any)}
                  className={clsx(
                    "rounded-lg px-2 py-1.5 text-xs capitalize transition-colors",
                    project.effects[g.key] === opt ? "bg-brand text-slate-100" : "bg-ink-800 text-slate-300 hover:text-slate-100"
                  )}
                >
                  {opt.replace("-", " ")}
                </button>
              ))}
            </div>
            {g.key === "background" && project.effects.background === "image" && (
              <input
                className="input mt-2"
                placeholder="Background image URL"
                value={project.effects.bgImage ?? ""}
                onChange={(e) => updateEffects({ bgImage: e.target.value })}
              />
            )}
          </div>
        ))}
        {project.effects.cursor === "magnetic" && (
          <p className="rounded-lg bg-brand/10 border border-brand/30 p-2 text-[11px] text-slate-300">
            Magnetic: buttons &amp; links pull toward the cursor. Open <b>View</b> to try it.
          </p>
        )}
        <div className="h-px bg-ink-700/70" />

        {/* SITE-WIDE DARK/LIGHT TOGGLE */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="field-label">Dark / Light Toggle</div>
            <button
              onClick={() => updateThemeToggle({ enabled: !tt.enabled })}
              className={clsx("h-5 w-9 rounded-full transition-colors", tt.enabled ? "bg-brand" : "bg-ink-700")}
              aria-label="Enable theme toggle"
            >
              <span className={clsx("block h-4 w-4 rounded-full bg-white transition-transform", tt.enabled ? "translate-x-4" : "translate-x-0.5")} />
            </button>
          </div>
          <p className="text-[11px] text-slate-500">
            Adds a floating button over the hero that flips the whole site between dark and light. The exported site remembers each visitor's choice.
          </p>
          {tt.enabled && (
            <>
              <div>
                <div className="field-label mb-1.5">Corner</div>
                <div className="grid grid-cols-2 gap-1.5">
                  {corners.map((c) => (
                    <button
                      key={c.id}
                      onClick={() => updateThemeToggle({ position: c.id })}
                      className={clsx(
                        "rounded-lg px-2 py-1.5 text-xs transition-colors",
                        tt.position === c.id ? "bg-brand text-slate-100" : "bg-ink-800 text-slate-300 hover:text-slate-100"
                      )}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <div className="field-label mb-1.5">Default mode</div>
                <div className="grid grid-cols-2 gap-1.5 rounded-lg bg-ink-800 p-1">
                  {(["dark", "light"] as const).map((m) => (
                    <button
                      key={m}
                      onClick={() => updateThemeToggle({ defaultMode: m })}
                      className={clsx(
                        "rounded-md py-1.5 text-xs font-medium capitalize transition-colors",
                        tt.defaultMode === m ? "bg-brand text-slate-100" : "text-slate-300 hover:text-slate-100"
                      )}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>
              <button onClick={resetThemeToggle} className="btn-outline w-full text-xs">
                Reset to default
              </button>
            </>
          )}
        </div>

        <p className="text-[11px] text-slate-500">
          Effects are baked into the exported project (cursor, animated background, Lenis smooth scroll).
        </p>
      </div>
    </div>
  );
}

/** A small banner shown when an action needs a selected block. */
function SelectHint({ what }: { what: string }) {
  return (
    <div className="m-2 rounded-lg border border-dashed border-ink-600 bg-ink-850 p-3 text-[11px] text-slate-400">
      Select a section on the canvas, then click {what} to apply it instantly.
    </div>
  );
}

function AnimationsPanel() {
  const selected = useStore((s) => s.selectedBlock());
  const updateBlockProp = useStore((s) => s.updateBlockProp);
  const current = selected ? readMotion(selected.props) : null;

  return (
    <div className="flex flex-col min-h-0">
      <PanelHead title="Animations" />
      {!selected && <SelectHint what="an animation" />}
      <div className="flex-1 overflow-y-auto scroll-thin p-2 space-y-3">
        <div>
          <div className="field-label mb-1.5 px-1">Entrance</div>
          <div className="grid grid-cols-2 gap-1.5">
            {ANIMATION_LIST.map((a) => (
              <button
                key={a.id}
                disabled={!selected}
                onClick={() => selected && updateBlockProp(selected.id, ANIM_KEY, a.id)}
                className={clsx(
                  "rounded-lg border px-2 py-2 text-xs transition-colors disabled:opacity-40",
                  current?.anim === a.id
                    ? "border-brand bg-brand/15 text-slate-100"
                    : "border-ink-700 bg-ink-850 text-slate-300 hover:border-brand/50"
                )}
              >
                {a.label}
              </button>
            ))}
          </div>
        </div>
        <div>
          <div className="field-label mb-1.5 px-1">Hover</div>
          <div className="grid grid-cols-2 gap-1.5">
            {HOVER_LIST.map((h) => (
              <button
                key={h.id}
                disabled={!selected}
                onClick={() => selected && updateBlockProp(selected.id, HOVER_KEY, h.id)}
                className={clsx(
                  "rounded-lg border px-2 py-2 text-xs transition-colors disabled:opacity-40",
                  current?.hover === h.id
                    ? "border-brand bg-brand/15 text-slate-100"
                    : "border-ink-700 bg-ink-850 text-slate-300 hover:border-brand/50"
                )}
              >
                {h.label}
              </button>
            ))}
          </div>
        </div>
        {selected && (
          <button
            onClick={() => {
              updateBlockProp(selected.id, ANIM_KEY, "");
              updateBlockProp(selected.id, HOVER_KEY, "");
            }}
            className="btn-ghost w-full text-xs"
          >
            Clear motion
          </button>
        )}
      </div>
    </div>
  );
}

function FontsPanel() {
  const project = useStore((s) => s.current());
  const updateTheme = useStore((s) => s.updateTheme);
  if (!project) return null;
  return (
    <div className="flex flex-col min-h-0">
      <PanelHead title="Fonts" />
      <div className="flex-1 overflow-y-auto scroll-thin p-2 space-y-1.5">
        {GOOGLE_FONTS.map((font) => (
          <button
            key={font}
            onClick={() => updateTheme({ font })}
            className={clsx(
              "w-full rounded-lg border px-3 py-2.5 text-left transition-colors",
              project.theme.font === font ? "border-brand bg-brand/10" : "border-ink-700 bg-ink-850 hover:border-brand/50"
            )}
            style={{ fontFamily: `"${font}", sans-serif` }}
          >
            <div className="text-sm text-slate-100">{font}</div>
            <div className="text-xs text-slate-400">Aa Bb Cc 123 — the quick brown fox</div>
          </button>
        ))}
        <p className="px-1 pt-2 text-[11px] text-slate-500">
          Fonts load live from Google Fonts and apply to the whole site (and the export).
        </p>
      </div>
    </div>
  );
}

function ThreePanel() {
  const addBlock = useStore((s) => s.addBlock);
  const project = useStore((s) => s.current());
  const updateScene = useStore((s) => s.updateScene);
  const scene = project?.scene ?? {
    type: "none", shape: "torusKnot", shading: "metal", color: "#6366f1", interaction: "pointer", preset: "aurora", count: 4000, opacity: 0.9,
  };
  const items: { type: string; label: string; desc: string }[] = [
    { type: "object3d", label: "3D Object", desc: "Mesh + shading + mouse interaction" },
    { type: "particles", label: "3D Particles", desc: "Particle field + overlay content" },
    { type: "particle-morph", label: "Particle Morph", desc: "Particles form text on scroll" },
    { type: "shader-bg", label: "Shader Background", desc: "Animated GLSL backdrop" },
    { type: "hero-3d", label: "3D Hero Scene", desc: "Interactive hero with overlay" },
  ];
  const sceneTypes = ["none", "object", "particles", "shader", "image"];

  return (
    <div className="flex flex-col min-h-0">
      <PanelHead title="3D / WebGL" />
      <div className="flex-1 overflow-y-auto scroll-thin p-2 space-y-2">
        {items.map((it) => (
          <button
            key={it.type}
            onClick={() => addBlock(it.type)}
            draggable
            onDragStart={(e) => e.dataTransfer.setData("text/section", it.type)}
            className="group w-full rounded-xl border border-ink-700 bg-ink-850 p-3 text-left hover:border-brand/60 transition-colors"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-100">{it.label}</span>
              <Plus size={14} className="text-slate-500 group-hover:text-brand-400" />
            </div>
            <p className="mt-0.5 text-[11px] text-slate-500">{it.desc}</p>
          </button>
        ))}

        {/* Page-wide 3D / shader background */}
        <div className="mt-3 rounded-xl border border-ink-700/70 bg-ink-850 p-3 space-y-2.5">
          <div className="field-label">Page Background (whole page)</div>
          <div className="grid grid-cols-4 gap-1">
            {sceneTypes.map((tpe) => (
              <button
                key={tpe}
                onClick={() => updateScene({ type: tpe as any })}
                className={clsx("rounded-md py-1.5 text-[10px] capitalize", scene.type === tpe ? "bg-brand text-slate-100" : "bg-ink-900 text-slate-400 hover:text-slate-100")}
              >
                {tpe}
              </button>
            ))}
          </div>
          {scene.type === "object" && (
            <>
              <Labeled label="Shape">
                <select className="input" value={scene.shape} onChange={(e) => updateScene({ shape: e.target.value })}>
                  {["box", "sphere", "torus", "torusKnot", "cone", "icosahedron"].map((s) => <option key={s}>{s}</option>)}
                </select>
              </Labeled>
              <Labeled label="Shading">
                <select className="input" value={scene.shading} onChange={(e) => updateScene({ shading: e.target.value })}>
                  {["standard", "metal", "glass", "wireframe", "normal", "toon"].map((s) => <option key={s}>{s}</option>)}
                </select>
              </Labeled>
            </>
          )}
          {scene.type === "shader" && (
            <Labeled label="Shader">
              <select className="input" value={scene.preset} onChange={(e) => updateScene({ preset: e.target.value })}>
                {["aurora", "plasma", "waves", "mesh"].map((s) => <option key={s}>{s}</option>)}
              </select>
            </Labeled>
          )}
          {scene.type === "particles" && (
            <Labeled label={`Count ${scene.count}`}>
              <input type="range" min={500} max={10000} step={500} value={scene.count} onChange={(e) => updateScene({ count: Number(e.target.value) })} className="w-full accent-brand" />
            </Labeled>
          )}
          {scene.type === "image" && (
            <Labeled label="Image URL">
              <input className="input" placeholder="https://…" value={scene.image ?? ""} onChange={(e) => updateScene({ image: e.target.value })} />
            </Labeled>
          )}
          {scene.type !== "none" && scene.type !== "image" && (
            <>
              <Labeled label="Color">
                <input type="color" value={scene.color} onChange={(e) => updateScene({ color: e.target.value })} className="h-8 w-full rounded bg-ink-900 border border-ink-700" />
              </Labeled>
              <Labeled label={`Opacity ${scene.opacity}`}>
                <input type="range" min={0.1} max={1} step={0.05} value={scene.opacity} onChange={(e) => updateScene({ opacity: Number(e.target.value) })} className="w-full accent-brand" />
              </Labeled>
              <p className="text-[10px] text-slate-500">Use transparent section backgrounds (Div → Background: transparent) to reveal it.</p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function Labeled({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-[11px] text-slate-400">{label}</span>
      {children}
    </label>
  );
}

function TimelinePanel() {
  const page = useStore((s) => s.currentPage());
  const selectBlock = useStore((s) => s.selectBlock);
  const selectedBlockId = useStore((s) => s.selectedBlockId);
  const updateBlockProp = useStore((s) => s.updateBlockProp);
  if (!page) return null;

  return (
    <div className="flex flex-col min-h-0">
      <PanelHead title="Timeline" />
      <div className="flex-1 overflow-y-auto scroll-thin p-2 space-y-2">
        {page.blocks.length === 0 && <p className="p-3 text-xs text-slate-500">No blocks yet.</p>}
        {page.blocks.map((b, i) => {
          const m = readMotion(b.props);
          const def = SECTIONS.find((s) => s.type === b.type);
          return (
            <div
              key={b.id}
              onClick={() => selectBlock(b.id)}
              className={clsx(
                "rounded-lg border p-2 cursor-pointer transition-colors",
                selectedBlockId === b.id ? "border-brand bg-brand/10" : "border-ink-700 bg-ink-850 hover:border-ink-600"
              )}
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-200">
                  {i + 1}. {def?.name ?? b.type}
                </span>
                <span className="text-[10px] text-slate-500">{m.anim || "no anim"}</span>
              </div>
              {/* track lane visualising delay + duration */}
              <div className="mt-2 h-3 rounded bg-ink-900 relative overflow-hidden">
                <div
                  className="absolute top-0 h-full rounded bg-brand/70"
                  style={{ left: `${(m.delay / 2.5) * 100}%`, width: `${Math.max(6, (m.dur / 2.5) * 100)}%` }}
                />
              </div>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <label className="text-[10px] text-slate-400">
                  Delay {m.delay}s
                  <input
                    type="range"
                    min={0}
                    max={1.5}
                    step={0.05}
                    value={m.delay}
                    onClick={(e) => e.stopPropagation()}
                    onChange={(e) => updateBlockProp(b.id, "_animDelay", Number(e.target.value))}
                    className="w-full accent-brand"
                  />
                </label>
                <label className="text-[10px] text-slate-400">
                  Dur {m.dur}s
                  <input
                    type="range"
                    min={0.1}
                    max={2}
                    step={0.1}
                    value={m.dur}
                    onClick={(e) => e.stopPropagation()}
                    onChange={(e) => updateBlockProp(b.id, "_animDur", Number(e.target.value))}
                    className="w-full accent-brand"
                  />
                </label>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/** Generic browsable library for the remaining rail items. */
function LibraryPanel({ tab }: { tab: string }) {
  const LIB: Record<string, string[]> = {
    components: ["Button", "Card", "Badge", "Tabs", "Accordion", "Navbar", "Modal", "Toast", "Carousel", "Avatar"],
    animations: ["Fade", "Slide", "Scale", "Typing", "Glitch", "Scramble", "Blur Reveal", "Split Text", "Wave", "Bounce"],
    typography: ["Inter", "Sora", "Poppins", "Space Grotesk", "Manrope", "Playfair Display", "Gradient Text", "Stroke Text"],
    three: ["Particles", "Stars", "Galaxy", "Water", "Terrain", "Fog", "HDRI Env", "Orbit Controls", "Post Processing"],
    timeline: ["Track", "Keyframe", "Ease", "Loop", "Reverse", "ScrollTrigger", "Pin", "Parallax"],
    variables: ["--primary", "--radius", "--font", "--gap", "--maxWidth"],
    api: ["GET /api/leads", "POST /api/contact", "Webhook", "Env vars", "Server action"],
  };
  const items = LIB[tab] ?? [];
  return (
    <div className="flex flex-col">
      <PanelHead title={tab} />
      <div className="flex-1 overflow-y-auto scroll-thin p-2 space-y-1.5">
        {items.map((it) => (
          <div
            key={it}
            className="rounded-lg border border-ink-700 bg-ink-850 px-3 py-2 text-sm text-slate-300 hover:border-brand/50 transition-colors"
          >
            {it}
          </div>
        ))}
        <p className="px-1 pt-2 text-[11px] text-slate-500">
          Browse the {tab} library. Drag sections from the Sections tab onto the canvas to compose your page.
        </p>
      </div>
    </div>
  );
}
