import { useMemo, useState } from "react";
import JSZip from "jszip";
import { saveAs } from "file-saver";
import { X, Download, FileCode2, Loader2, Check, Package } from "lucide-react";
import clsx from "clsx";
import { useStory } from "./store";
import { generateStory } from "./export/generateStory";

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "story";

export default function StoryExportModal() {
  const project = useStory((s) => s.current())!;
  const assets = useStory((s) => s.assets);
  const setShowExport = useStory((s) => s.setShowExport);
  const { files, models } = useMemo(() => generateStory(project, assets), [project, assets]);
  const paths = useMemo(() => Object.keys(files).sort(), [files]);
  const [active, setActive] = useState(paths.find((p) => p.includes("StoryExperience")) ?? paths[0]);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  const download = async () => {
    setBusy(true);
    const zip = new JSZip();
    const root = slug(project.name);
    for (const [path, content] of Object.entries(files)) zip.file(`${root}/${path}`, content);
    // bundle local imported models into public/models (base64 from data URLs)
    for (const m of models) {
      const base64 = (m.dataUrl.split(",")[1] || "");
      if (base64) zip.file(`${root}/${m.path}`, base64, { base64: true });
    }
    const blob = await zip.generateAsync({ type: "blob" });
    saveAs(blob, `${root}.zip`);
    setBusy(false);
    setDone(true);
    setTimeout(() => setDone(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/70 p-3 sm:p-6" onClick={() => setShowExport(false)}>
      <div className="flex h-full max-h-[88vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-ink-600 bg-ink-900" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-ink-700 px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand text-white"><Package size={16} /></span>
            <div>
              <div className="font-semibold">Export Storytelling Site</div>
              <div className="text-[11px] text-slate-400">{paths.length} files{models.length ? ` + ${models.length} model${models.length > 1 ? "s" : ""}` : ""} · Next.js + R3F · Vercel ready</div>
            </div>
          </div>
          <button onClick={() => setShowExport(false)} className="text-slate-400 hover:text-white"><X size={20} /></button>
        </div>

        <div className="grid min-h-0 flex-1 grid-cols-1 sm:grid-cols-[240px_1fr]">
          <div className="hidden sm:block overflow-y-auto scroll-thin border-r border-ink-700 p-2">
            {paths.map((path) => (
              <button key={path} onClick={() => setActive(path)} className={clsx("flex w-full items-center gap-1.5 rounded-md px-2 py-1.5 text-left text-xs", active === path ? "bg-brand/15 text-white" : "text-slate-400 hover:bg-ink-800")}>
                <FileCode2 size={12} className="shrink-0" /><span className="truncate">{path}</span>
              </button>
            ))}
          </div>
          <div className="min-h-0 overflow-auto scroll-thin bg-ink-950">
            <div className="sticky top-0 border-b border-ink-700/60 bg-ink-950/90 px-4 py-2 text-xs font-mono text-brand-400 backdrop-blur">{active}</div>
            <pre className="whitespace-pre-wrap break-words p-4 font-mono text-[11px] leading-relaxed text-slate-300">{files[active]}</pre>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-ink-700 px-5 py-3.5">
          <div className="text-xs text-slate-400">Unzip, then <code className="rounded bg-ink-800 px-1.5 py-0.5">npm install &amp;&amp; npm run dev</code></div>
          <button onClick={download} disabled={busy} className="btn-primary">
            {busy ? <Loader2 size={16} className="animate-spin" /> : done ? <Check size={16} /> : <Download size={16} />}
            {busy ? "Zipping…" : done ? "Downloaded!" : "Download ZIP"}
          </button>
        </div>
      </div>
    </div>
  );
}
