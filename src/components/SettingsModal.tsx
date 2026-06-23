import { X, Sun, Moon, Settings as SettingsIcon } from "lucide-react";
import clsx from "clsx";
import { useStore } from "@/store/useStore";

/** App-level settings: switch the builder's appearance (dark / light). */
export default function SettingsModal() {
  const open = useStore((s) => s.showSettings);
  const setOpen = useStore((s) => s.setShowSettings);
  const appTheme = useStore((s) => s.appTheme);
  const setAppTheme = useStore((s) => s.setAppTheme);
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 p-4" onClick={() => setOpen(false)}>
      <div className="w-full max-w-md rounded-2xl border border-ink-700 bg-ink-900 p-5 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2 font-semibold text-slate-100">
            <SettingsIcon size={17} className="text-brand-400" /> Settings
          </div>
          <button onClick={() => setOpen(false)} className="text-slate-400 hover:text-slate-100">
            <X size={18} />
          </button>
        </div>

        <div className="space-y-2">
          <div className="field-label">App appearance</div>
          <div className="grid grid-cols-2 gap-3">
            {([
              { id: "light", label: "Light", icon: <Sun size={18} />, sw: ["#ffffff", "#f0f0f3", "#d2d3da"] },
              { id: "dark", label: "Dark", icon: <Moon size={18} />, sw: ["#0a0a0c", "#16161d", "#2a2c38"] },
            ] as const).map((opt) => (
              <button
                key={opt.id}
                onClick={() => setAppTheme(opt.id)}
                className={clsx(
                  "rounded-xl border p-3 text-left transition-colors",
                  appTheme === opt.id ? "border-brand bg-brand/10" : "border-ink-700 bg-ink-850 hover:border-ink-600"
                )}
              >
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-sm font-medium text-slate-100">
                    {opt.icon} {opt.label}
                  </span>
                  {appTheme === opt.id && <span className="h-2 w-2 rounded-full bg-brand" />}
                </div>
                <div className="mt-3 flex gap-1">
                  {opt.sw.map((c) => (
                    <span key={c} className="h-5 flex-1 rounded" style={{ background: c, border: "1px solid rgba(127,127,127,.25)" }} />
                  ))}
                </div>
              </button>
            ))}
          </div>
          <p className="pt-1 text-[11px] text-slate-500">
            This changes the builder interface only. Each website you create has its own theme (set it in the <b className="text-slate-300">Colors</b> tab).
          </p>
        </div>
      </div>
    </div>
  );
}
