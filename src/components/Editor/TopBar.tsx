import { useState } from "react";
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
  Sparkles,
  Wand2,
  Eye,
  Undo2,
  Redo2,
  Settings,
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
  const canUndo = useStore((s) => s.past.length > 0);
  const canRedo = useStore((s) => s.future.length > 0);
  const [editing, setEditing] = useState(false);

  if (!project) return null;

  return (
    <header className="flex items-center gap-2 sm:gap-3 border-b border-ink-700/70 bg-ink-900 px-2 sm:px-3 py-2">
      <button onClick={goDashboard} className="btn-ghost !px-2" title="Back to dashboard">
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

      <button onClick={() => setShowExport(true)} className="btn-primary !px-3">
        <Download size={15} />
        <span className="hidden sm:inline">Export Project</span>
      </button>
    </header>
  );
}
