import { useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronLeft,
  Monitor,
  Laptop,
  Tablet,
  Smartphone,
  RotateCw,
  ZoomIn,
  ZoomOut,
  Download,
  Wand2,
  Eye,
  Undo2,
  Redo2,
  Settings,
  Save,
  Check,
  Trash2,
} from "lucide-react";
import clsx from "clsx";
import { useStore } from "@/store/useStore";
import type { DeviceId } from "@/types";

const DEVICES: { id: DeviceId; icon: React.ReactNode; label: string }[] = [
  { id: "desktop", icon: <Monitor size={16} />, label: "Desktop" },
  { id: "laptop", icon: <Laptop size={16} />, label: "Laptop" },
  { id: "tablet", icon: <Tablet size={16} />, label: "Tablet" },
  { id: "mobile", icon: <Smartphone size={16} />, label: "Mobile" },
];

export default function TopBar() {
  const project = useStore((s) => s.current());
  const goDashboard = useStore((s) => s.goDashboard);
  const device = useStore((s) => s.device);
  const setDevice = useStore((s) => s.setDevice);
  const orientation = useStore((s) => s.orientation);
  const setOrientation = useStore((s) => s.setOrientation);
  const zoom = useStore((s) => s.zoom);
  const setZoom = useStore((s) => s.setZoom);
  const setShowExport = useStore((s) => s.setShowExport);
  const setShowAssistant = useStore((s) => s.setShowAssistant);
  const showAssistant = useStore((s) => s.showAssistant);
  const renameProject = useStore((s) => s.renameProject);
  const currentPageId = useStore((s) => s.currentPageId);
  const setCurrentPage = useStore((s) => s.setCurrentPage);
  const saveProject = useStore((s) => s.saveProject);
  const unsaved = useStore((s) => (s.currentProjectId ? s.unsavedIds.includes(s.currentProjectId) : false));
  const canUndo = useStore((s) => s.past.length > 0);
  const canRedo = useStore((s) => s.future.length > 0);
  const [editing, setEditing] = useState(false);
  const [justSaved, setJustSaved] = useState(false);
  const [askSave, setAskSave] = useState(false);

  if (!project) return null;

  const doSave = () => {
    saveProject();
    setJustSaved(true);
    setTimeout(() => setJustSaved(false), 1600);
  };

  const handleBack = () => {
    if (unsaved) setAskSave(true);
    else goDashboard();
  };

  return (
    <header className="flex items-center gap-2 sm:gap-3 border-b border-ink-700/70 bg-ink-900 px-2 sm:px-3 py-2">
      <button onClick={handleBack} className="btn-ghost !px-2" title="Back to dashboard">
        <ChevronLeft size={18} />
      </button>

      <div className="flex items-center">
        <button
          onClick={() => useStore.getState().undo()}
          disabled={!canUndo}
          className="btn-ghost !px-2 disabled:opacity-30"
          title="Undo (Ctrl+Z)"
        >
          <Undo2 size={16} />
        </button>
        <button
          onClick={() => useStore.getState().redo()}
          disabled={!canRedo}
          className="btn-ghost !px-2 disabled:opacity-30"
          title="Redo (Ctrl+Shift+Z)"
        >
          <Redo2 size={16} />
        </button>
      </div>

      <div className="flex items-center gap-2 min-w-0">
        <span
          className="hidden sm:grid h-7 w-7 shrink-0 place-items-center rounded-lg text-slate-100 text-xs"
          style={{ background: project.theme.primary }}
        >
          {project.mode === "3d" ? "3D" : "2D"}
        </span>
        {editing ? (
          <input
            autoFocus
            defaultValue={project.name}
            onBlur={(e) => {
              renameProject(project.id, e.target.value.trim() || project.name);
              setEditing(false);
            }}
            onKeyDown={(e) => e.key === "Enter" && (e.target as HTMLInputElement).blur()}
            className="input !py-1 w-40"
          />
        ) : (
          <button onClick={() => setEditing(true)} className="truncate text-sm font-semibold hover:text-brand-400">
            {project.name}
          </button>
        )}
      </div>

      {/* SaaS Login ⇄ Dashboard page switcher */}
      {project.kind === "saas" && project.pages.length > 1 && (
        <div className="hidden sm:flex items-center rounded-lg bg-ink-800 p-1" title="Switch between the login and after-login pages">
          {project.pages.map((pg) => (
            <button
              key={pg.id}
              onClick={() => setCurrentPage(pg.id)}
              className={clsx(
                "rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
                currentPageId === pg.id ? "bg-brand text-white" : "text-slate-400 hover:text-slate-100",
              )}
            >
              {pg.name}
            </button>
          ))}
        </div>
      )}

      {/* Device switcher */}
      <div className="ml-auto hidden md:flex items-center rounded-lg bg-ink-800 p-1">
        {DEVICES.map((d) => (
          <button
            key={d.id}
            onClick={() => setDevice(d.id)}
            title={d.label}
            className={clsx(
              "rounded-md p-1.5 transition-colors",
              device === d.id ? "bg-brand text-slate-100" : "text-slate-400 hover:text-slate-100"
            )}
          >
            {d.icon}
          </button>
        ))}
        <button
          onClick={() => setOrientation(orientation === "portrait" ? "landscape" : "portrait")}
          title="Rotate"
          className="ml-1 rounded-md p-1.5 text-slate-400 hover:text-slate-100"
        >
          <RotateCw size={15} className={orientation === "portrait" ? "rotate-90" : ""} />
        </button>
      </div>

      {/* Zoom */}
      <div className="hidden lg:flex items-center gap-1 rounded-lg bg-ink-800 p-1">
        <button onClick={() => setZoom(zoom - 0.1)} className="rounded-md p-1.5 text-slate-400 hover:text-slate-100">
          <ZoomOut size={15} />
        </button>
        <span className="w-10 text-center text-xs tabular-nums text-slate-300">{Math.round(zoom * 100)}%</span>
        <button onClick={() => setZoom(zoom + 0.1)} className="rounded-md p-1.5 text-slate-400 hover:text-slate-100">
          <ZoomIn size={15} />
        </button>
        <button onClick={() => setZoom(1)} className="rounded-md p-1.5 text-slate-400 hover:text-slate-100" title="Reset zoom">
          <Undo2 size={14} />
        </button>
      </div>

      <button
        onClick={() => setShowAssistant(!showAssistant)}
        className={clsx("btn-outline !px-2.5", showAssistant && "border-brand text-slate-100")}
        title="AI Assistant"
      >
        <Wand2 size={15} />
        <span className="hidden sm:inline">AI</span>
      </button>

      <button
        onClick={() => useStore.getState().setShowView(true)}
        className="btn-outline !px-2.5"
        title="View live site (animations + particles)"
      >
        <Eye size={16} />
        <span className="hidden sm:inline">View</span>
      </button>

      <button
        onClick={() => useStore.getState().setShowSettings(true)}
        className="btn-ghost !px-2"
        title="Settings (app appearance)"
      >
        <Settings size={16} />
      </button>

      <button
        onClick={doSave}
        disabled={!unsaved && !justSaved}
        className={clsx(
          "btn-outline !px-2.5 transition-colors",
          unsaved ? "border-amber-500/60 text-amber-300 hover:border-amber-400" : "text-emerald-400 border-emerald-500/30",
        )}
        title={unsaved ? "Save project to your library" : "All changes saved"}
      >
        {unsaved ? <Save size={15} /> : <Check size={15} />}
        <span className="hidden sm:inline">{unsaved ? "Save" : justSaved ? "Saved!" : "Saved"}</span>
      </button>

      <button onClick={() => setShowExport(true)} className="btn-primary !px-3">
        <Download size={15} />
        <span className="hidden sm:inline">Export Project</span>
      </button>

      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {askSave && (
              <motion.div
                className="fixed inset-0 z-[200] flex items-center justify-center p-4"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setAskSave(false)} />
                <motion.div
                  role="alertdialog"
                  aria-modal="true"
                  initial={{ opacity: 0, scale: 0.94, y: 14 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96, y: 8 }}
                  transition={{ type: "spring", stiffness: 320, damping: 26 }}
                  className="relative w-full max-w-md overflow-hidden rounded-2xl border border-ink-700 bg-ink-900 shadow-2xl"
                >
                  <div className="flex gap-4 p-5">
                    <span className="mt-0.5 grid h-10 w-10 shrink-0 place-items-center rounded-full bg-amber-500/15 text-amber-400">
                      <Save size={19} />
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-base font-semibold text-slate-100">Save “{project.name}”?</h3>
                      <p className="mt-1 text-sm leading-relaxed text-slate-400">
                        This project isn’t in your library yet. Save it to keep it, or leave without saving — it won’t be stored.
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap justify-end gap-2 border-t border-ink-700/70 bg-ink-850/60 px-5 py-3.5">
                    <button
                      onClick={() => {
                        setAskSave(false);
                        useStore.getState().deleteProject(project.id);
                        goDashboard();
                      }}
                      className="mr-auto flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-red-400 hover:bg-red-500/10"
                    >
                      <Trash2 size={14} /> Discard
                    </button>
                    <button
                      onClick={() => {
                        setAskSave(false);
                        goDashboard();
                      }}
                      className="rounded-lg px-4 py-2 text-sm font-medium text-slate-300 hover:bg-ink-800"
                    >
                      Don’t save
                    </button>
                    <button
                      onClick={() => {
                        saveProject();
                        setAskSave(false);
                        goDashboard();
                      }}
                      className="flex items-center gap-1.5 rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-brand-600"
                    >
                      <Save size={14} /> Save & exit
                    </button>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </header>
  );
}
