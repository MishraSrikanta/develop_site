import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import clsx from "clsx";
import {
  Boxes,
  Layers,
  Plus,
  Sparkles,
  Trash2,
  Clock,
  Store,
  Image as ImageIcon,
  Wand2,
  ArrowRight,
  Settings,
  ChevronDown,
  Film,
  CheckSquare,
  Square,
  ListChecks,
  LayoutGrid,
  LayoutDashboard,
  X,
} from "lucide-react";
import { useStore } from "@/store/useStore";
import { useStory } from "@/story/store";
import { TEMPLATES, TEMPLATE_CATEGORIES, type TemplateMeta, type TemplateCategory } from "@/data/templates";
import ConfirmDialog, { type ConfirmDialogProps } from "@/components/ui/ConfirmDialog";
import type { SiteMode } from "@/types";

type Ask = Omit<ConfirmDialogProps, "open" | "onCancel">;

function timeAgo(ts: number) {
  const s = Math.floor((Date.now() - ts) / 1000);
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
}

export default function Dashboard() {
  const projects = useStore((s) => s.projects);
  const createProject = useStore((s) => s.createProject);
  const createFromTemplate = useStore((s) => s.createFromTemplate);
  const openProject = useStore((s) => s.openProject);
  const deleteProject = useStore((s) => s.deleteProject);
  const deleteProjects = useStore((s) => s.deleteProjects);
  const deleteAllProjects = useStore((s) => s.deleteAllProjects);
  const [name, setName] = useState("Untitled Site");
  const [heading, setHeading] = useState("");
  const [image, setImage] = useState("");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [selecting, setSelecting] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [ask, setAsk] = useState<Ask | null>(null);
  const [tplCat, setTplCat] = useState<TemplateCategory | "All">("All");
  const [libOpen, setLibOpen] = useState(false);
  const unsavedIds = useStore((s) => s.unsavedIds);

  const toggleSel = (id: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  const exitSelect = () => { setSelecting(false); setSelected(new Set()); };

  const start = (mode: SiteMode) =>
    createProject(name.trim() || "Untitled Site", mode, true, { heading: heading.trim(), image: image.trim() });

  return (
    <div className="h-full overflow-y-auto scroll-thin bg-ink-950 text-slate-100">
      {/* ambient glow — single, restrained tone */}
      <div className="pointer-events-none fixed inset-0 opacity-50">
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 h-[460px] w-[680px] rounded-full bg-brand/15 blur-[140px]" />
      </div>

      <div className="relative mx-auto max-w-6xl px-5 sm:px-8 py-8 sm:py-12">
        {/* Header */}
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="grid h-9 w-9 place-items-center rounded-xl bg-brand text-white shadow-glow">
              <Sparkles size={18} />
            </div>
            <div>
              <div className="text-lg font-extrabold leading-none">Create Site</div>
              <div className="text-[11px] text-slate-400">AI Website Builder</div>
            </div>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-slate-400">
            <span className="hidden sm:inline rounded-full bg-ink-800 px-3 py-1.5">Next.js export</span>
            <span className="hidden sm:inline rounded-full bg-ink-800 px-3 py-1.5">Vercel ready</span>
            <button
              onClick={() => useStore.getState().setShowSettings(true)}
              className="grid h-8 w-8 place-items-center rounded-full bg-ink-800 hover:bg-ink-700 text-slate-300 hover:text-slate-100"
              title="Settings"
            >
              <Settings size={15} />
            </button>
          </div>
        </header>

        {/* Hero / create */}
        <section className="mt-12 sm:mt-16">
          <motion.h1
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-4xl text-5xl font-semibold tracking-tight leading-[1.04] sm:text-6xl lg:text-7xl"
          >
            Design it visually.
            <br />
            <span className="text-brand-500">Export production code.</span>
          </motion.h1>
          <p className="mt-6 max-w-xl text-lg text-slate-400">
            A Framer-grade editor that generates clean, deployable Next.js. Pick a canvas to begin.
          </p>

          {/* Project settings — collapsible dropdown */}
          <div className="panel mt-8 max-w-3xl overflow-hidden rounded-2xl">
            <button
              onClick={() => setSettingsOpen((v) => !v)}
              className="flex w-full items-center justify-between px-4 py-3 text-left hover:bg-ink-800/60 transition-colors"
            >
              <span className="flex items-center gap-2 text-sm">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-400">Project settings</span>
                <span className="truncate text-slate-300">· {name || "Untitled Site"}</span>
              </span>
              <ChevronDown size={16} className={clsx("text-slate-400 transition-transform", settingsOpen && "rotate-180")} />
            </button>
            {settingsOpen && (
            <div className="grid gap-3 border-t border-ink-700/70 p-4 sm:grid-cols-[1fr_auto] sm:items-start">
              <div className="space-y-3">
                <label className="block">
                  <span className="mb-1 block text-[11px] text-slate-400">Project name</span>
                  <input value={name} onChange={(e) => setName(e.target.value)} className="input !py-2.5" placeholder="Untitled Site" />
                </label>
                <label className="block">
                  <span className="mb-1 block text-[11px] text-slate-400">Project heading</span>
                  <input value={heading} onChange={(e) => setHeading(e.target.value)} className="input !py-2.5" placeholder="A short tagline for this project" />
                </label>
                <label className="block">
                  <span className="mb-1 block text-[11px] text-slate-400">Project image (URL)</span>
                  <input value={image} onChange={(e) => setImage(e.target.value)} className="input !py-2.5" placeholder="https://…  (cover thumbnail)" />
                </label>
              </div>
              {/* live preview of the card */}
              <div className="w-full sm:w-44 overflow-hidden rounded-xl border border-ink-700 bg-ink-850">
                <div className="h-20 bg-cover bg-center bg-ink-800" style={image ? { backgroundImage: `url(${image})` } : undefined} />
                <div className="p-2.5">
                  <div className="truncate text-sm font-semibold">{name || "Untitled Site"}</div>
                  <div className="truncate text-[11px] text-slate-400">{heading || "No heading yet"}</div>
                </div>
              </div>
            </div>
            )}
          </div>

          <div className="mt-6 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <ModeCard
              icon={<Layers size={24} />}
              title="Create 2D Website"
              desc="Modern marketing sites, portfolios & dashboards with scroll & motion."
              onClick={() => start("2d")}
            />
            <ModeCard
              icon={<Boxes size={24} />}
              title="Create 3D Website"
              desc="Immersive WebGL sections with React Three Fiber + Drei."
              onClick={() => start("3d")}
            />
            <ModeCard
              icon={<Film size={24} />}
              title="Create 3D Storytelling"
              desc="Cinematic, scroll-driven WebGL stories with a keyframed camera."
              onClick={() => useStory.getState().createAndOpen(name.trim() || "Untitled Story")}
            />
            <ModeCard
              icon={<LayoutDashboard size={24} />}
              title="Create SaaS Website"
              desc="A management app: a Login page + an after-login Dashboard you fill with API-driven data."
              onClick={() => useStore.getState().createSaasProject(name.trim() || "Management App")}
            />
          </div>
        </section>

        {/* Quick rail */}
        <section className="mt-10 grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { icon: <Wand2 size={16} />, label: "AI Assistant" },
            { icon: <ImageIcon size={16} />, label: "Assets" },
            { icon: <Store size={16} />, label: "Marketplace" },
            { icon: <Sparkles size={16} />, label: "What's new" },
          ].map((q) => (
            <button
              key={q.label}
              className="panel flex items-center gap-2.5 rounded-xl px-4 py-3 text-sm text-slate-300 hover:border-brand/60 hover:text-slate-100 transition-colors"
            >
              <span className="text-brand-400">{q.icon}</span>
              {q.label}
            </button>
          ))}
        </section>

        {/* Templates — infinite marquee rows per category, fading edges */}
        <section className="mt-16">
          <style>{"@keyframes dash-marq{from{transform:translateX(0)}to{transform:translateX(-50%)}}"}</style>
          <div className="mb-12 text-center">
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">Start from a template</h2>
            <p className="mt-1.5 text-sm text-slate-400">{TEMPLATES.length} curated layouts, always in motion — hover to pause, click to build</p>
          </div>

          {TEMPLATE_CATEGORIES.map((cat, ci) => {
            const items = TEMPLATES.filter((t) => t.category === cat);
            if (items.length === 0) return null;
            const track = [...items, ...items]; // duplicated for a seamless loop
            const dur = Math.max(20, items.length * 7);
            return (
              <div key={cat} className="mb-14 last:mb-0">
                {/* large centered sub-heading with a per-row Open Library option */}
                <div className="relative mb-6 flex items-center justify-center">
                  <h3 className="text-xl font-semibold tracking-tight text-slate-100 sm:text-2xl">{cat}</h3>
                  <button
                    onClick={() => { setTplCat(cat); setLibOpen(true); }}
                    className="absolute right-0 flex items-center gap-1.5 rounded-full border border-brand/40 bg-brand/10 px-3.5 py-1.5 text-xs font-medium text-brand-300 transition-colors hover:bg-brand hover:text-white"
                  >
                    <LayoutGrid size={13} />
                    <span className="hidden sm:inline">Open Library</span>
                  </button>
                </div>

                {/* infinite marquee with faded edges */}
                <div
                  className="group relative overflow-hidden"
                  style={{ maskImage: "linear-gradient(90deg, transparent, #000 7%, #000 93%, transparent)", WebkitMaskImage: "linear-gradient(90deg, transparent, #000 7%, #000 93%, transparent)" }}
                >
                  <div
                    className="flex w-max gap-4 group-hover:[animation-play-state:paused]"
                    style={{ animation: "dash-marq " + dur + "s linear infinite", animationDirection: ci % 2 ? "reverse" : "normal" }}
                  >
                    {track.map((tpl, i) => (
                      <button
                        key={tpl.id + "-" + i}
                        onClick={() => createFromTemplate(tpl)}
                        className="group/card panel w-64 shrink-0 overflow-hidden rounded-2xl text-left transition-colors hover:border-brand/60"
                      >
                        <TemplateCover tpl={tpl} />
                        <div className="flex items-center justify-between p-3.5">
                          <div className="min-w-0">
                            <div className="truncate text-sm font-semibold">{tpl.name}</div>
                            <div className="text-[11px] text-slate-400">{tpl.tag}</div>
                          </div>
                          <ArrowRight size={16} className="shrink-0 text-slate-500 transition-colors group-hover/card:text-brand-400" />
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </section>

        {/* 3D Stories (isolated module) */}
        <StoriesStrip />

        {/* Recent projects */}
        <section className="mt-12 pb-16">
          <SectionHead
            title="Recent Projects"
            hint={`${projects.length - unsavedIds.length} saved locally`}
            action={
              projects.length > 0 ? (
                <div className="flex items-center gap-2 text-xs">
                  {selecting ? (
                    <>
                      <span className="text-slate-500">{selected.size} selected</span>
                      <button
                        disabled={selected.size === 0}
                        onClick={() =>
                          setAsk({
                            title: `Delete ${selected.size} project${selected.size > 1 ? "s" : ""}?`,
                            message: "The selected projects will be permanently removed from this browser. This can't be undone.",
                            confirmLabel: "Delete selected",
                            onConfirm: () => { deleteProjects([...selected]); exitSelect(); setAsk(null); },
                          })
                        }
                        className="rounded-lg bg-red-500/90 px-3 py-1.5 font-medium text-white enabled:hover:bg-red-600 disabled:opacity-40"
                      >
                        <Trash2 size={13} className="mr-1 inline" /> Delete selected
                      </button>
                      <button onClick={exitSelect} className="rounded-lg bg-ink-800 px-3 py-1.5 font-medium text-slate-300 hover:bg-ink-700">Cancel</button>
                    </>
                  ) : (
                    <>
                      <button onClick={() => setSelecting(true)} className="flex items-center gap-1.5 rounded-lg bg-ink-800 px-3 py-1.5 font-medium text-slate-300 hover:bg-ink-700">
                        <ListChecks size={14} /> Select
                      </button>
                      <button
                        onClick={() =>
                          setAsk({
                            title: "Delete all projects?",
                            message: `All ${projects.length} saved project${projects.length > 1 ? "s" : ""} will be permanently removed from this browser. This can't be undone.`,
                            confirmLabel: "Delete all",
                            onConfirm: () => { deleteAllProjects(); exitSelect(); setAsk(null); },
                          })
                        }
                        className="flex items-center gap-1.5 rounded-lg bg-ink-800 px-3 py-1.5 font-medium text-slate-300 hover:bg-red-500/90 hover:text-white"
                      >
                        <Trash2 size={14} /> Delete all
                      </button>
                    </>
                  )}
                </div>
              ) : undefined
            }
          />
          {projects.length === 0 ? (
            <div className="panel rounded-2xl p-10 text-center text-slate-400">
              <Clock className="mx-auto mb-3 opacity-50" />
              No projects yet. Create one above to get started.
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {projects.map((proj) => {
                const isSel = selected.has(proj.id);
                return (
                <div
                  key={proj.id}
                  className={clsx(
                    "group panel relative overflow-hidden rounded-2xl transition-colors cursor-pointer",
                    selecting && isSel ? "border-brand ring-2 ring-brand/60" : "hover:border-brand/60",
                  )}
                  onClick={() => (selecting ? toggleSel(proj.id) : openProject(proj.id))}
                >
                  {selecting && (
                    <span className={clsx("absolute right-2.5 top-2.5 z-10 grid h-6 w-6 place-items-center rounded-md", isSel ? "bg-brand text-white" : "bg-black/50 text-white/80")}>
                      {isSel ? <CheckSquare size={15} /> : <Square size={15} />}
                    </span>
                  )}
                  {/* cover image */}
                  {proj.image ? (
                    <div className="h-24 bg-cover bg-center" style={{ backgroundImage: `url(${proj.image})` }} />
                  ) : (
                    <div className="h-24" style={{ background: `linear-gradient(135deg, ${proj.theme.primary}, ${proj.theme.background})` }} />
                  )}
                  <div className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-white"
                        style={{ background: proj.theme.primary }}
                      >
                        {proj.mode === "3d" ? <Boxes size={16} /> : <Layers size={16} />}
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="truncate font-semibold text-sm leading-tight">{proj.name}</span>
                          {unsavedIds.includes(proj.id) && (
                            <span className="shrink-0 rounded-full bg-amber-500/15 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-amber-400" title="Not saved to local storage yet">
                              Unsaved
                            </span>
                          )}
                        </div>
                        {proj.heading ? (
                          <div className="truncate text-[11px] text-slate-300">{proj.heading}</div>
                        ) : null}
                        <div className="text-[11px] text-slate-400">
                          {proj.pages.length} page{proj.pages.length > 1 ? "s" : ""} · {timeAgo(proj.updatedAt)}
                        </div>
                      </div>
                    </div>
                    {!selecting && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setAsk({
                          title: "Delete project?",
                          message: <>“<span className="text-slate-200">{proj.name}</span>” will be permanently removed from this browser. This can't be undone.</>,
                          confirmLabel: "Delete",
                          onConfirm: () => { deleteProject(proj.id); setAsk(null); },
                        });
                      }}
                      className="opacity-0 group-hover:opacity-100 text-slate-500 hover:text-red-400 transition"
                    >
                      <Trash2 size={15} />
                    </button>
                    )}
                  </div>
                  <div className="mt-3 flex flex-wrap gap-1">
                    {proj.pages[0].blocks.slice(0, 5).map((b) => (
                      <span key={b.id} className="rounded bg-ink-800 px-1.5 py-0.5 text-[10px] text-slate-400">
                        {b.type}
                      </span>
                    ))}
                  </div>
                  </div>
                </div>
                );
              })}
            </div>
          )}
        </section>

        <ConfirmDialog
          open={!!ask}
          title={ask?.title ?? ""}
          message={ask?.message ?? ""}
          confirmLabel={ask?.confirmLabel}
          onConfirm={() => ask?.onConfirm()}
          onCancel={() => setAsk(null)}
        />

        {/* Full template library overlay */}
        <AnimatePresence>
          {libOpen && (
            <motion.div
              className="fixed inset-0 z-[120] flex flex-col bg-ink-950/95 backdrop-blur-md"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <div className="flex items-center justify-between border-b border-ink-700/70 px-5 py-4 sm:px-8">
                <div className="flex items-center gap-2.5">
                  <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand/15 text-brand-300"><LayoutGrid size={16} /></span>
                  <div>
                    <div className="text-sm font-semibold text-slate-100">Template Library</div>
                    <div className="text-[11px] text-slate-400">{TEMPLATES.length} layouts · select one to start</div>
                  </div>
                </div>
                <button onClick={() => setLibOpen(false)} className="grid h-9 w-9 place-items-center rounded-full text-slate-400 hover:bg-ink-800 hover:text-slate-100" aria-label="Close library">
                  <X size={18} />
                </button>
              </div>

              {/* category filter chips */}
              <div className="flex flex-wrap gap-2 border-b border-ink-800/70 px-5 py-3.5 sm:px-8">
                {(["All", ...TEMPLATE_CATEGORIES] as const).map((c) => {
                  const count = c === "All" ? TEMPLATES.length : TEMPLATES.filter((t) => t.category === c).length;
                  const active = tplCat === c;
                  return (
                    <button
                      key={c}
                      onClick={() => setTplCat(c)}
                      className={clsx(
                        "flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors",
                        active ? "bg-brand text-white shadow-glow" : "bg-ink-800 text-slate-300 hover:bg-ink-700 hover:text-slate-100",
                      )}
                    >
                      {c}
                      <span className={clsx("rounded-full px-1.5 text-[10px] tabular-nums", active ? "bg-white/20" : "bg-black/30 text-slate-400")}>{count}</span>
                    </button>
                  );
                })}
              </div>

              {/* all templates (filtered) */}
              <div className="scroll-thin flex-1 overflow-y-auto px-5 pb-12 pt-6 sm:px-8">
                <div className="mx-auto grid max-w-6xl grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
                  {TEMPLATES.filter((t) => tplCat === "All" || t.category === tplCat).map((tpl, i) => (
                    <button
                      key={tpl.id + i}
                      onClick={() => { setLibOpen(false); createFromTemplate(tpl); }}
                      className="group panel overflow-hidden rounded-2xl text-left transition-colors hover:border-brand/60"
                    >
                      <TemplateCover tpl={tpl} />
                      <div className="flex items-center justify-between p-3.5">
                        <div className="min-w-0">
                          <div className="truncate text-sm font-semibold">{tpl.name}</div>
                          <div className="text-[11px] text-slate-400">{tpl.category}</div>
                        </div>
                        <ArrowRight size={16} className="shrink-0 text-slate-500 transition-colors group-hover:text-brand-400" />
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function ModeCard({
  icon,
  title,
  desc,
  onClick,
}: {
  icon: React.ReactNode;
  title: string;
  desc: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="group relative panel overflow-hidden rounded-2xl p-6 text-left hover:border-brand/60 transition-colors"
    >
      <div className="mb-4 grid h-12 w-12 place-items-center rounded-xl bg-brand/10 text-brand-500 ring-1 ring-brand/30">
        {icon}
      </div>
      <div className="flex items-center gap-2 text-xl font-semibold">
        {title}
        <Plus size={16} className="text-slate-500 group-hover:text-brand-400 transition" />
      </div>
      <p className="mt-1.5 text-[15px] text-slate-400">{desc}</p>
    </button>
  );
}

function StoriesStrip() {
  const stories = useStory((s) => s.projects);
  const open = useStory((s) => s.open);
  const remove = useStory((s) => s.remove);
  const [ask, setAsk] = useState<Ask | null>(null);
  if (stories.length === 0) return null;
  return (
    <section className="mt-12">
      <ConfirmDialog open={!!ask} title={ask?.title ?? ""} message={ask?.message ?? ""} confirmLabel={ask?.confirmLabel} onConfirm={() => ask?.onConfirm()} onCancel={() => setAsk(null)} />
      <SectionHead title="3D Stories" hint={`${stories.length} saved locally`} />
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {stories.map((s) => (
          <div key={s.id} className="group panel flex items-center justify-between rounded-2xl p-4 hover:border-brand/60 transition-colors cursor-pointer" onClick={() => open(s.id)}>
            <div className="flex items-center gap-2 min-w-0">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-brand text-white"><Film size={16} /></span>
              <div className="min-w-0">
                <div className="truncate text-sm font-semibold">{s.name}</div>
                <div className="text-[11px] text-slate-400">{s.sections.length} sections · {s.objects.length} objects</div>
              </div>
            </div>
            <button onClick={(e) => { e.stopPropagation(); setAsk({ title: "Delete story?", message: <>“<span className="text-slate-200">{s.name}</span>” will be permanently removed. This can't be undone.</>, confirmLabel: "Delete", onConfirm: () => { remove(s.id); setAsk(null); } }); }} className="opacity-0 group-hover:opacity-100 text-slate-500 hover:text-red-400"><Trash2 size={15} /></button>
          </div>
        ))}
      </div>
    </section>
  );
}

/** Schematic cover for a template card: a mini hero wireframe + one slab per section. */
function TemplateCover({ tpl }: { tpl: TemplateMeta }) {
  const rest = tpl.blocks.slice(1, 5);
  const extra = tpl.blocks.length - 1 - rest.length;
  return (
    <div className="relative h-40 w-full overflow-hidden" style={{ background: tpl.gradient }}>
      {/* legibility scrim so the white wireframe reads on any gradient */}
      <div className="absolute inset-0 bg-black/25" />
      <div className="absolute inset-0 flex flex-col gap-1.5 p-3">
        {/* nav */}
        <div className="flex items-center justify-between">
          <div className="h-1.5 w-8 rounded-full bg-white/80" />
          <div className="flex gap-1">
            {[0, 1, 2].map((i) => <div key={i} className="h-1.5 w-3 rounded-full bg-white/40" />)}
          </div>
        </div>
        {/* hero */}
        <div className="mt-2 flex flex-col items-start gap-1.5">
          <div className="h-2.5 w-3/5 rounded-full bg-white/85" />
          <div className="h-2.5 w-2/5 rounded-full bg-white/85" />
          <div className="mt-0.5 h-1.5 w-1/2 rounded-full bg-white/45" />
          <div className="mt-1 flex gap-1.5">
            <div className="h-3.5 w-12 rounded-full bg-white" />
            <div className="h-3.5 w-10 rounded-full border border-white/60" />
          </div>
        </div>
        {/* one slab per remaining section */}
        <div className="mt-auto flex items-center gap-1">
          {rest.map((_, i) => <div key={i} className="h-4 flex-1 rounded bg-white/20" />)}
          {extra > 0 && <span className="pl-1 text-[9px] font-medium text-white/70">+{extra}</span>}
        </div>
      </div>
      <span className="absolute right-2 top-2 rounded-full bg-black/40 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-white/90">{tpl.mode}</span>
    </div>
  );
}

function SectionHead({ title, hint, action }: { title: string; hint: string; action?: React.ReactNode }) {
  return (
    <div className="mb-4 flex items-end justify-between gap-3">
      <h2 className="text-lg font-bold">{title}</h2>
      {action ?? <span className="text-xs text-slate-500">{hint}</span>}
    </div>
  );
}
