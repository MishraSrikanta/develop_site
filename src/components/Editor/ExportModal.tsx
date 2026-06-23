import { useMemo, useState } from "react";
import JSZip from "jszip";
import { saveAs } from "file-saver";
import { X, Download, FileCode2, Folder, Loader2, Check, Package, Rocket } from "lucide-react";
import clsx from "clsx";
import { useStore } from "@/store/useStore";
import { generateProject } from "@/lib/export/generateProject";

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "create-site-export";

export default function ExportModal() {
  const project = useStore((s) => s.current())!;
  const setShowExport = useStore((s) => s.setShowExport);
  const files = useMemo(() => generateProject(project), [project]);
  const paths = useMemo(() => Object.keys(files).sort(), [files]);
  const [active, setActive] = useState<string>(paths.find((p) => p === "app/page.tsx") ?? paths[0]);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  const totalBytes = useMemo(
    () => Object.values(files).reduce((a, c) => a + c.length, 0),
    [files]
  );

  const download = async () => {
    setBusy(true);
    const zip = new JSZip();
    const root = slugify(project.name);
    for (const [path, content] of Object.entries(files)) {
      zip.file(`${root}/${path}`, content);
    }
    const blob = await zip.generateAsync({ type: "blob" });
    saveAs(blob, `${root}.zip`);
    setBusy(false);
    setDone(true);
    setTimeout(() => setDone(false), 2500);
  };

  const downloadJson = () => {
    const blob = new Blob([JSON.stringify(project, null, 2)], { type: "application/json" });
    saveAs(blob, `${slugify(project.name)}.project.json`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-3 sm:p-6" onClick={() => setShowExport(false)}>
      <div
        className="flex h-full max-h-[88vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-ink-600 bg-ink-900 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* header */}
        <div className="flex items-center justify-between border-b border-ink-700 px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand text-slate-100">
              <Package size={16} />
            </span>
            <div>
              <div className="font-semibold">Export Project</div>
              <div className="text-[11px] text-slate-400">
                {paths.length} files · {(totalBytes / 1024).toFixed(1)} KB · Next.js 14 · Vercel ready
              </div>
            </div>
          </div>
          <button onClick={() => setShowExport(false)} className="text-slate-400 hover:text-slate-100">
            <X size={20} />
          </button>
        </div>

        {/* export targets */}
        <div className="flex flex-wrap gap-2 border-b border-ink-700 px-5 py-3">
          {["Next.js", "Vercel", "Netlify", "GitHub", "ZIP"].map((t, i) => (
            <span
              key={t}
              className={clsx(
                "rounded-full px-3 py-1 text-xs",
                i === 0 ? "bg-brand text-slate-100" : "bg-ink-800 text-slate-400"
              )}
            >
              {t}
            </span>
          ))}
        </div>

        {/* body: file tree + preview */}
        <div className="grid min-h-0 flex-1 grid-cols-1 sm:grid-cols-[240px_1fr]">
          <div className="hidden sm:block overflow-y-auto scroll-thin border-r border-ink-700 p-2">
            {paths.map((path) => (
              <button
                key={path}
                onClick={() => setActive(path)}
                className={clsx(
                  "flex w-full items-center gap-1.5 rounded-md px-2 py-1.5 text-left text-xs transition-colors",
                  active === path ? "bg-brand/15 text-slate-100" : "text-slate-400 hover:bg-ink-800 hover:text-slate-200"
                )}
              >
                {path.includes("/") ? <FileCode2 size={12} className="shrink-0" /> : <Folder size={12} className="shrink-0" />}
                <span className="truncate">{path}</span>
              </button>
            ))}
          </div>
          <div className="min-h-0 overflow-auto scroll-thin bg-ink-950">
            <div className="sticky top-0 border-b border-ink-700/60 bg-ink-950/90 px-4 py-2 text-xs font-mono text-brand-400 backdrop-blur">
              {active}
            </div>
            <pre className="p-4 text-[11px] leading-relaxed text-slate-300 font-mono whitespace-pre-wrap break-words">
              {files[active]}
            </pre>
          </div>
        </div>

        {/* footer */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-ink-700 px-5 py-3.5">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Rocket size={14} className="text-accent" />
            Unzip, then <code className="rounded bg-ink-800 px-1.5 py-0.5">npm install &amp;&amp; npm run dev</code>
          </div>
          <div className="flex gap-2">
            <button onClick={downloadJson} className="btn-outline">
              Save .project.json
            </button>
            <button onClick={download} disabled={busy} className="btn-primary">
              {busy ? <Loader2 size={16} className="animate-spin" /> : done ? <Check size={16} /> : <Download size={16} />}
              {busy ? "Zipping…" : done ? "Downloaded!" : "Download ZIP"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
