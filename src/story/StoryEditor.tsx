import { useEffect, useRef, useState } from "react";
import {
  ChevronLeft, Play, Pause, Eye, Download, Plus, Trash2, Copy, Box, Sun, Image as ImageIcon, Film, Camera, Spline, Boxes, AlertTriangle,
} from "lucide-react";
import clsx from "clsx";
import { useStory } from "./store";
import { ASSET_MODELS } from "./assets";
import { SCENE_PRESETS, SCENE_JOURNEYS } from "./presets";
import StoryCanvas, { OverlayCard, ElementView, AnimStyles } from "./StoryCanvas";
import { EL_FONTS, EL_WEIGHTS, EL_TRANSFORMS, EL_ALIGNS, TEXT_DESIGNS, BTN_DESIGNS } from "./elStyle";
import { EL_ANIMS } from "./anim";
import { SECTION_TEMPLATES } from "./templates";
import { SCENE_LIBRARY } from "./sceneLibrary";
import type { LightType } from "./types";
import StoryPreview from "./StoryPreview";
import StoryExportModal from "./StoryExportModal";
import type { ObjShape } from "./types";

const PRIMS: ObjShape[] = ["box", "sphere", "torus", "torusKnot", "cone", "cylinder", "plane", "icosahedron"];

export default function StoryEditor() {
  const project = useStory((s) => s.current());
  const close = useStory((s) => s.close);
  const progress = useStory((s) => s.progress);
  const setProgress = useStory((s) => s.setProgress);
  const setCurrentSection = useStory((s) => s.setCurrentSection);
  const leftTab = useStory((s) => s.leftTab);
  const setLeftTab = useStory((s) => s.setLeftTab);
  const showExport = useStory((s) => s.showExport);
  const setShowExport = useStory((s) => s.setShowExport);
  const showPath = useStory((s) => s.showPath);
  const setShowPath = useStory((s) => s.setShowPath);
  const [preview, setPreview] = useState(false);
  const [playing, setPlaying] = useState(false);

  // playback animates the scrub
  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    const dur = Math.max(4, (project?.sections.length ?? 2) * 1.6) * 1000;
    const step = (now: number) => {
      const dt = now - last;
      last = now;
      const next = useStory.getState().progress + dt / dur;
      if (next >= 1) {
        setProgress(1);
        setPlaying(false);
        return;
      }
      setProgress(next);
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [playing, project, setProgress]);

  if (!project) return null;
  const n = project.sections.length;
  const curIdx = Math.round(progress * (n - 1));
  const curSection = project.sections[curIdx] ?? project.sections[0];

  return (
    <div className="fixed inset-0 z-[60] flex flex-col bg-ink-950 text-slate-100">
      {/* top bar */}
      <header className="flex items-center gap-2 border-b border-ink-700/70 bg-ink-900 px-3 py-2">
        <button onClick={close} className="btn-ghost !px-2" title="Back to dashboard"><ChevronLeft size={18} /></button>
        <span className="grid h-7 w-7 place-items-center rounded-lg bg-brand text-white text-[11px]">3D</span>
        <span className="text-sm font-semibold">{project.name}</span>
        <span className="ml-1 rounded-full bg-ink-800 px-2 py-0.5 text-[10px] text-slate-400">Storytelling</span>

        <div className="ml-auto flex items-center gap-1.5">
          <button onClick={() => setShowPath(!showPath)} className={clsx("btn-outline !px-2.5", showPath && "border-brand text-brand-400")} title="Toggle camera path">
            <Spline size={15} /><span className="hidden sm:inline">Path</span>
          </button>
          <button onClick={() => setPlaying((p) => !p)} className="btn-outline !px-2.5" title="Play timeline">
            {playing ? <Pause size={15} /> : <Play size={15} />}
          </button>
          <button onClick={() => setPreview(true)} className="btn-outline !px-2.5"><Eye size={15} /><span className="hidden sm:inline">Preview</span></button>
          <button onClick={() => setShowExport(true)} className="btn-primary !px-3"><Download size={15} /><span className="hidden sm:inline">Export</span></button>
        </div>
      </header>

      <div className="flex min-h-0 flex-1">
        {/* left rail */}
        <aside className="flex w-14 flex-col items-center gap-1 border-r border-ink-700/70 bg-ink-900 py-2">
          {[
            { id: "scenes", icon: <Film size={18} />, label: "Story" },
            { id: "objects", icon: <Box size={18} />, label: "Objects" },
            { id: "background", icon: <ImageIcon size={18} />, label: "World" },
            { id: "lights", icon: <Sun size={18} />, label: "Lights" },
          ].map((r) => (
            <button key={r.id} onClick={() => setLeftTab(r.id)} className={clsx("flex w-12 flex-col items-center gap-0.5 rounded-lg py-2 text-[9px]", leftTab === r.id ? "bg-brand/15 text-brand-400" : "text-slate-400 hover:bg-ink-800")}>
              {r.icon}{r.label}
            </button>
          ))}
        </aside>

        <LeftPanel tab={leftTab} curIdx={curIdx} />

        {/* viewport */}
        <main className="relative flex-1 overflow-hidden bg-black">
          <StoryCanvas project={project} getProgress={() => useStory.getState().progress} showPath={showPath} />
          {/* current section overlay preview */}
          <div className={clsx("pointer-events-none absolute inset-0 flex items-center px-10 @container", curSection.overlay.align === "center" ? "justify-center" : curSection.overlay.align === "right" ? "justify-end" : "justify-start")}>
            <div className="scale-90 opacity-95"><OverlayCard overlay={curSection.overlay} /></div>
          </div>
          {/* draggable per-section overlay elements */}
          <EditorElements section={curSection} />
          <div className="pointer-events-none absolute left-3 top-3 rounded-full bg-black/40 px-3 py-1 text-[11px] text-white/70 backdrop-blur">
            <Camera size={11} className="mr-1 inline" /> Section {curIdx + 1}/{n}: {curSection.name}
          </div>

          {/* timeline */}
          <Timeline />
        </main>

        {/* right inspector */}
        <Inspector curIdx={curIdx} />
      </div>

      {preview && <StoryPreview onClose={() => setPreview(false)} />}
      {showExport && <StoryExportModal />}
      <ConfirmDialog />
    </div>
  );
}

function ConfirmDialog() {
  const confirm = useStory((s) => s.confirm);
  const close = useStory((s) => s.closeConfirm);
  if (!confirm) return null;
  return (
    <div className="fixed inset-0 z-[95] flex items-center justify-center bg-black/60 p-4" onClick={close}>
      <div className="w-full max-w-sm rounded-2xl border border-ink-600 bg-ink-900 p-5 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="mb-1 flex items-center gap-2 text-sm font-semibold text-slate-100">
          <span className="grid h-7 w-7 place-items-center rounded-lg bg-brand/15 text-brand-400"><AlertTriangle size={15} /></span>
          Confirm
        </div>
        <p className="mb-4 mt-2 text-sm leading-relaxed text-slate-300">{confirm.message}</p>
        <div className="flex justify-end gap-2">
          <button onClick={close} className="btn-ghost">Cancel</button>
          <button onClick={() => { confirm.onYes(); close(); }} className="btn-primary">Confirm</button>
        </div>
      </div>
    </div>
  );
}

/* ---------------- left panel ---------------- */
function LeftPanel({ tab, curIdx }: { tab: string; curIdx: number }) {
  const project = useStory((s) => s.current())!;
  const addObject = useStory((s) => s.addObject);
  const addModel = useStory((s) => s.addModel);
  const removeObject = useStory((s) => s.removeObject);
  const selectObject = useStory((s) => s.selectObject);
  const selectedObjectId = useStory((s) => s.selectedObjectId);
  const addSection = useStory((s) => s.addSection);
  const addTemplate = useStory((s) => s.addTemplate);
  const removeSection = useStory((s) => s.removeSection);
  const setCurrentSection = useStory((s) => s.setCurrentSection);
  const patchBackground = useStory((s) => s.patchBackground);
  const patchProject = useStory((s) => s.patchProject);
  const applyPreset = useStory((s) => s.applyPreset);
  const composeScenesTop = useStory((s) => s.composeScenes);
  const ask = useStory((s) => s.ask);
  const importModel = useStory((s) => s.importModel);
  const loadSceneAsset = useStory((s) => s.loadSceneAsset);
  const addLight = useStory((s) => s.addLight);
  const addLightPreset = useStory((s) => s.addLightPreset);
  const removeLight = useStory((s) => s.removeLight);
  const selectLight = useStory((s) => s.selectLight);
  const selectedLightId = useStory((s) => s.selectedLightId);

  return (
    <div className="hidden w-60 flex-col overflow-y-auto scroll-thin border-r border-ink-700/70 bg-ink-900 sm:flex">
      {tab === "scenes" && (
        <Section title="Inbuilt Scenes">
          {[...new Set(SCENE_PRESETS.map((s) => s.group))].map((group) => (
            <div key={group} className="mb-2">
              <div className="field-label mb-1">{group}</div>
              <div className="grid grid-cols-2 gap-1.5">
                {SCENE_PRESETS.filter((s) => s.group === group).map((s) => (
                  <button key={s.id} onClick={() => ask(`Replace the current scene with the “${s.name}” preset? This clears your current objects, lights and sections.`, () => applyPreset(s.id))} className="rounded-lg border border-ink-700 bg-ink-850 px-2 py-2.5 text-[11px] text-slate-300 hover:border-brand/60">
                    <div className="text-base leading-none">{s.emoji}</div>{s.name}
                  </button>
                ))}
              </div>
            </div>
          ))}
          <p className="mt-1 text-[10px] text-slate-500">Presets replace the current background, objects, lights & sections.</p>
        </Section>
      )}
      {tab === "scenes" && (
        <Section title="Story Journeys ✨">
          <p className="mb-1.5 text-[10px] leading-relaxed text-slate-500">One-click cinematic sequences — scroll from one scene into the next with built-in transitions.</p>
          <div className="space-y-1">
            {SCENE_JOURNEYS.map((j) => (
              <button key={j.id} onClick={() => ask(`Build the “${j.name}” journey (${j.scenes.length} scenes)? This replaces the current scene, objects, lights & sections.`, () => composeScenesTop(j.scenes))} className="flex w-full items-center gap-2 rounded-lg border border-ink-700 bg-ink-850 px-2.5 py-2 text-left text-[12px] text-slate-300 hover:border-brand/60">
                <span className="text-base leading-none">{j.emoji}</span>
                <span className="min-w-0"><span className="block truncate font-medium text-slate-200">{j.name}</span><span className="text-[9px] text-slate-500">{j.scenes.length} scenes</span></span>
              </button>
            ))}
          </div>
        </Section>
      )}
      {tab === "scenes" && (
        <Section title="Scene Library (GLB)">
          {SCENE_LIBRARY.length === 0 ? (
            <p className="text-[11px] leading-relaxed text-slate-500">
              Drop <b className="text-slate-300">.glb / .gltf</b> files into <b className="text-slate-300">src/story/scenes/</b> and they appear here automatically. Selecting one loads it into the scene and bundles it into the export.
            </p>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-1.5">
                {SCENE_LIBRARY.map((sc) => (
                  <button key={sc.id} onClick={() => loadSceneAsset(sc)} className="flex items-center gap-1.5 rounded-lg border border-ink-700 bg-ink-850 px-2 py-2 text-left text-[11px] text-slate-300 hover:border-brand/60">
                    <Boxes size={13} className="shrink-0 text-brand-400" /><span className="truncate">{sc.name}</span>
                  </button>
                ))}
              </div>
              <p className="mt-1 text-[10px] text-slate-500">Loaded models are added to the scene & bundled into the exported app's <b className="text-slate-400">/public/models</b>.</p>
            </>
          )}
        </Section>
      )}
      {tab === "scenes" && <SceneJourney />}
      {tab === "scenes" && (
        <Section title="Story Sections" action={<button onClick={addSection} className="text-brand-400 hover:text-brand"><Plus size={15} /></button>}>
          {project.sections.map((s, i) => (
            <div key={s.id} className={clsx("group flex items-center justify-between rounded-lg px-2.5 py-2 text-sm cursor-pointer", i === curIdx ? "bg-brand/15 text-white" : "text-slate-300 hover:bg-ink-800")} onClick={() => setCurrentSection(i)}>
              <span className="truncate">{i + 1}. {s.name}</span>
              {project.sections.length > 1 && <button onClick={(e) => { e.stopPropagation(); removeSection(s.id); }} className="opacity-0 group-hover:opacity-100 text-slate-500 hover:text-red-400"><Trash2 size={13} /></button>}
            </div>
          ))}
          <p className="px-1 pt-2 text-[11px] text-slate-500">Each section is a scroll point with its own camera keyframe + overlay. Edit them on the right.</p>
        </Section>
      )}
      {tab === "scenes" && (
        <Section title="Section Library">
          <p className="mb-1.5 text-[10px] text-slate-500">Insert a ready-made section — heading, layout, animations & a stepped camera, all editable.</p>
          <div className="grid grid-cols-2 gap-1.5">
            {SECTION_TEMPLATES.map((t) => (
              <button key={t.id} onClick={() => addTemplate(t.id)} className="rounded-lg border border-ink-700 bg-ink-850 px-2 py-2 text-left text-[11px] text-slate-300 hover:border-brand/60">
                <div className="truncate font-medium text-slate-200">{t.label}</div>
                <div className="text-[9px] text-slate-500">{t.group}</div>
              </button>
            ))}
          </div>
        </Section>
      )}

      {tab === "objects" && (
        <Section title="Add Object">
          <div className="grid grid-cols-2 gap-1.5">
            {PRIMS.map((s) => (
              <button key={s} onClick={() => addObject(s)} className="rounded-lg border border-ink-700 bg-ink-850 px-2 py-2 text-[11px] capitalize text-slate-300 hover:border-brand/60">{s}</button>
            ))}
          </div>
          <div className="field-label mt-3 mb-1 flex items-center gap-1"><Boxes size={12} /> Model Library</div>
          <div className="space-y-1">
            {ASSET_MODELS.map((m) => (
              <button key={m.name} onClick={() => addModel(m.url, m.name, m.scale)} className="flex w-full items-center justify-between rounded-lg border border-ink-700 bg-ink-850 px-2.5 py-2 text-[11px] text-slate-300 hover:border-brand/60">
                {m.name}<Plus size={12} className="text-slate-500" />
              </button>
            ))}
          </div>
          <label className="mt-2 flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-dashed border-brand/50 bg-brand/5 px-2 py-2.5 text-[11px] text-brand-400 hover:bg-brand/10">
            <Plus size={13} /> Import .glb / .gltf from computer
            <input type="file" accept=".glb,.gltf,model/gltf-binary,model/gltf+json" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) importModel(f); e.currentTarget.value = ""; }} />
          </label>
          <p className="mt-1 text-[10px] text-slate-500">Local files are bundled into the exported app's <b className="text-slate-400">/public/models</b> folder. Deleting the object removes it from the project too.</p>
          <div className="field-label mt-3 mb-1">Objects ({project.objects.length})</div>
          {project.objects.map((o) => (
            <div key={o.id} className={clsx("group flex items-center justify-between rounded-md px-2 py-1.5 text-xs cursor-pointer", selectedObjectId === o.id ? "bg-brand/15 text-white" : "text-slate-300 hover:bg-ink-800")} onClick={() => selectObject(o.id)}>
              <span className="truncate capitalize">{o.name}</span>
              <button onClick={(e) => { e.stopPropagation(); removeObject(o.id); }} className="opacity-0 group-hover:opacity-100 text-slate-500 hover:text-red-400"><Trash2 size={12} /></button>
            </div>
          ))}
        </Section>
      )}

      {tab === "background" && (
        <Section title="World / Background">
          <Field label="Type">
            <select className="input" value={project.background.type} onChange={(e) => patchBackground({ type: e.target.value as any })}>
              {["space", "stars", "gradient", "aurora", "fog", "solid", "shader", "image", "hdri"].map((t) => <option key={t}>{t}</option>)}
            </select>
          </Field>
          {project.background.type === "shader" && (
            <>
              <Toggle label="Custom shader" on={project.background.useCustomShader} onClick={() => patchBackground({ useCustomShader: !project.background.useCustomShader })} />
              {project.background.useCustomShader ? (
                <Field label="Shader code"><textarea rows={5} className="input font-mono !text-[10px]" value={project.background.shaderCode} onChange={(e) => patchBackground({ shaderCode: e.target.value })} /></Field>
              ) : (
                <Field label="Preset"><select className="input" value={project.background.shaderPreset} onChange={(e) => patchBackground({ shaderPreset: e.target.value })}>{["aurora", "plasma", "waves", "mesh"].map((s) => <option key={s}>{s}</option>)}</select></Field>
              )}
            </>
          )}
          {project.background.type === "image" && <Field label="Image URL"><input className="input" placeholder="https://…" value={project.background.image} onChange={(e) => patchBackground({ image: e.target.value })} /></Field>}
          {project.background.type === "hdri" && <Field label="HDRI preset"><select className="input" value={project.background.hdri} onChange={(e) => patchBackground({ hdri: e.target.value })}>{["apartment", "city", "dawn", "forest", "lobby", "night", "park", "studio", "sunset", "warehouse"].map((s) => <option key={s}>{s}</option>)}</select></Field>}
          <Field label="Color A"><ColorRow value={project.background.colorA} onChange={(v) => patchBackground({ colorA: v })} /></Field>
          <Field label="Color B"><ColorRow value={project.background.colorB} onChange={(v) => patchBackground({ colorB: v })} /></Field>
          <Toggle label="Fog" on={project.background.fog} onClick={() => patchBackground({ fog: !project.background.fog })} />
          {project.background.fog && <Field label="Fog color"><ColorRow value={project.background.fogColor} onChange={(v) => patchBackground({ fogColor: v })} /></Field>}
          <div className="field-label mt-2">Import global scene</div>
          <Field label="World model (.glb/.gltf)"><input className="input" placeholder="https://…/world.glb" value={project.background.worldModel} onChange={(e) => patchBackground({ worldModel: e.target.value })} /></Field>
          <div className="mt-2 h-px bg-ink-700/70" />
          <Toggle label="Orbit controls (free look)" on={project.orbit} onClick={() => patchProject({ orbit: !project.orbit })} />
          <p className="text-[10px] text-slate-500">When on, the viewer can orbit/zoom the scene freely and the scroll-driven camera is disabled.</p>
          <div className="mt-2 h-px bg-ink-700/70" />
          <div className="field-label mt-1">Interactions</div>
          <Toggle label="Scroll progress bar" on={!!project.scrollProgress} onClick={() => patchProject({ scrollProgress: !project.scrollProgress })} />
          <Toggle label="Cursor spotlight" on={project.cursor === "spotlight"} onClick={() => patchProject({ cursor: project.cursor === "spotlight" ? "none" : "spotlight" })} />
        </Section>
      )}

      {tab === "lights" && (
        <Section title="Lighting">
          <Slider label={`Base ambient ${project.ambient.toFixed(2)}`} min={0} max={2} step={0.05} value={project.ambient} onChange={(v) => patchProject({ ambient: v })} />
          <Slider label={`Base key ${project.keyLight.toFixed(2)}`} min={0} max={5} step={0.1} value={project.keyLight} onChange={(v) => patchProject({ keyLight: v })} />
          <div className="field-label mt-2">Add light</div>
          <div className="grid grid-cols-3 gap-1">
            {(["sun", "moon", "bulb"] as const).map((p2) => (
              <button key={p2} onClick={() => addLightPreset(p2)} className="rounded-md border border-ink-700 bg-ink-850 px-1 py-1.5 text-[10px] capitalize text-slate-300 hover:border-brand/60">{p2}</button>
            ))}
          </div>
          <div className="grid grid-cols-3 gap-1">
            {(["directional", "point", "spot", "hemisphere", "rectarea", "ambient"] as LightType[]).map((tp) => (
              <button key={tp} onClick={() => addLight(tp)} className="rounded-md border border-ink-700 bg-ink-850 px-1 py-1.5 text-[9px] capitalize text-slate-300 hover:border-brand/60">{tp === "rectarea" ? "rect" : tp}</button>
            ))}
          </div>
          {project.lights.length > 0 && (
            <div className="mt-2 space-y-1">
              {project.lights.map((l) => (
                <div key={l.id} className={clsx("group flex items-center justify-between rounded-md px-2 py-1.5 text-xs cursor-pointer", selectedLightId === l.id ? "bg-brand/15 text-white" : "text-slate-300 hover:bg-ink-800")} onClick={() => selectLight(l.id)}>
                  <span className="truncate capitalize">{l.name}</span>
                  <button onClick={(e) => { e.stopPropagation(); removeLight(l.id); }} className="opacity-0 group-hover:opacity-100 text-slate-500 hover:text-red-400"><Trash2 size={12} /></button>
                </div>
              ))}
            </div>
          )}
        </Section>
      )}
    </div>
  );
}

/* ---------------- draggable overlay elements (editor viewport) ---------------- */
function EditorElements({ section }: { section: { id: string; elements: any[] } }) {
  const patchElement = useStory((s) => s.patchElement);
  const selectEl = useStory((s) => s.selectEl);
  const selectedElId = useStory((s) => s.selectedElId);
  const layer = useRef<HTMLDivElement>(null);
  return (
    <div ref={layer} className="absolute inset-0">
      <AnimStyles />
      {section.elements.map((el) => {
        const drag = (e: React.PointerEvent) => {
          e.stopPropagation();
          selectEl(el.id);
          const move = (ev: PointerEvent) => {
            const r = layer.current?.getBoundingClientRect();
            if (!r) return;
            patchElement(section.id, el.id, { x: Math.max(0, Math.min(100, ((ev.clientX - r.left) / r.width) * 100)), y: Math.max(0, Math.min(100, ((ev.clientY - r.top) / r.height) * 100)) });
          };
          const up = () => { window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); };
          window.addEventListener("pointermove", move);
          window.addEventListener("pointerup", up);
        };
        return (
          <div key={el.id} onPointerDown={drag} className={clsx("cursor-move", selectedElId === el.id && "outline outline-2 outline-brand")} style={{ position: "absolute", left: `${el.x}%`, top: `${el.y}%`, transform: "translate(-50%,-50%)", width: el.boxW ? `${el.boxW}%` : undefined, display: "flex", justifyContent: "center" }}>
            <ElementView el={el} reveal={false} />
          </div>
        );
      })}
    </div>
  );
}

/* ---------------- timeline ---------------- */
function Timeline() {
  const project = useStory((s) => s.current())!;
  const progress = useStory((s) => s.progress);
  const setProgress = useStory((s) => s.setProgress);
  const setCurrentSection = useStory((s) => s.setCurrentSection);
  const n = project.sections.length;
  return (
    <div className="absolute inset-x-0 bottom-0 border-t border-white/10 bg-black/60 px-4 py-3 backdrop-blur">
      <div className="relative mb-2 h-6">
        {project.sections.map((s, i) => (
          <button key={s.id} onClick={() => setCurrentSection(i)} title={s.name}
            className="absolute -translate-x-1/2 rounded-md bg-brand px-2 py-0.5 text-[10px] text-white"
            style={{ left: `${n > 1 ? (i / (n - 1)) * 100 : 0}%` }}>
            {i + 1}
          </button>
        ))}
      </div>
      <input type="range" min={0} max={1} step={0.001} value={progress} onChange={(e) => setProgress(Number(e.target.value))} className="w-full accent-brand" />
      <div className="mt-0.5 text-center text-[10px] text-white/40">Scroll timeline — drag to scrub the camera through the story</div>
    </div>
  );
}

/* ---------------- inspector ---------------- */
function Inspector({ curIdx }: { curIdx: number }) {
  const project = useStory((s) => s.current())!;
  const selectedObjectId = useStory((s) => s.selectedObjectId);
  const patchObject = useStory((s) => s.patchObject);
  const duplicateObject = useStory((s) => s.duplicateObject);
  const removeObject = useStory((s) => s.removeObject);
  const patchSection = useStory((s) => s.patchSection);
  const patchCamera = useStory((s) => s.patchCamera);

  const selectedElId = useStory((s) => s.selectedElId);
  const selectEl = useStory((s) => s.selectEl);
  const patchElement = useStory((s) => s.patchElement);
  const selectedLightId = useStory((s) => s.selectedLightId);
  const selectLight = useStory((s) => s.selectLight);
  const patchLight = useStory((s) => s.patchLight);
  const removeLight = useStory((s) => s.removeLight);

  const obj = project.objects.find((o) => o.id === selectedObjectId);
  const sec = project.sections[curIdx];
  const el = sec?.elements.find((e) => e.id === selectedElId);
  const light = project.lights.find((l) => l.id === selectedLightId);

  return (
    <aside className="hidden w-72 flex-col overflow-y-auto scroll-thin border-l border-ink-700/70 bg-ink-900 lg:flex">
      {light ? (
        <Section title={`Light: ${light.type}`} action={<div className="flex gap-1"><button onClick={() => selectLight(null)} className="text-slate-400 hover:text-white"><ChevronLeft size={14} /></button><button onClick={() => removeLight(light.id)} className="text-slate-400 hover:text-red-400"><Trash2 size={13} /></button></div>}>
          <Field label="Name"><input className="input" value={light.name} onChange={(e) => patchLight(light.id, { name: e.target.value })} /></Field>
          <Field label="Color"><ColorRow value={light.color} onChange={(v) => patchLight(light.id, { color: v })} /></Field>
          {light.type === "hemisphere" && <Field label="Ground color"><ColorRow value={light.color2} onChange={(v) => patchLight(light.id, { color2: v })} /></Field>}
          <Slider label={`Intensity ${light.intensity.toFixed(2)}`} min={0} max={10} step={0.1} value={light.intensity} onChange={(v) => patchLight(light.id, { intensity: v })} />
          {light.type !== "ambient" && light.type !== "hemisphere" && (
            <Vec3 label="Position" items={[
              { l: "X", v: light.px, min: -50, max: 50, step: 0.5, on: (v) => patchLight(light.id, { px: v }) },
              { l: "Y", v: light.py, min: -50, max: 50, step: 0.5, on: (v) => patchLight(light.id, { py: v }) },
              { l: "Z", v: light.pz, min: -50, max: 50, step: 0.5, on: (v) => patchLight(light.id, { pz: v }) },
            ]} />
          )}
          {(light.type === "point" || light.type === "spot") && <Slider label={`Distance ${light.distance}`} min={0} max={120} step={1} value={light.distance} onChange={(v) => patchLight(light.id, { distance: v })} />}
          {light.type === "spot" && <><Slider label={`Angle ${light.angle.toFixed(2)}`} min={0} max={1.5} step={0.05} value={light.angle} onChange={(v) => patchLight(light.id, { angle: v })} /><Slider label={`Penumbra ${light.penumbra.toFixed(2)}`} min={0} max={1} step={0.05} value={light.penumbra} onChange={(v) => patchLight(light.id, { penumbra: v })} /></>}
          {light.type === "rectarea" && <div className="grid grid-cols-2 gap-2"><Slider label={`Width ${light.width}`} min={0.5} max={30} step={0.5} value={light.width} onChange={(v) => patchLight(light.id, { width: v })} /><Slider label={`Height ${light.height}`} min={0.5} max={30} step={0.5} value={light.height} onChange={(v) => patchLight(light.id, { height: v })} /></div>}
        </Section>
      ) : el && sec ? (
        <Section title={`Element: ${el.type}`} action={<button onClick={() => selectEl(null)} className="text-slate-400 hover:text-white"><ChevronLeft size={14} /></button>}>
          {el.type === "image" ? (
            <>
              <Field label="Image URL"><input className="input" value={el.src} onChange={(e) => patchElement(sec.id, el.id, { src: e.target.value })} /></Field>
              <Slider label={`Width ${el.size}px`} min={80} max={900} step={10} value={Number(el.size) || 320} onChange={(v) => patchElement(sec.id, el.id, { size: String(v) })} />
            </>
          ) : el.type === "divider" ? (
            <>
              <Field label="Style"><select className="input" value={el.variant ?? "gradient"} onChange={(e) => patchElement(sec.id, el.id, { variant: e.target.value })}>{["line", "gradient", "dots"].map((v) => <option key={v}>{v}</option>)}</select></Field>
              <Field label="Color"><ColorRow value={el.color} onChange={(v) => patchElement(sec.id, el.id, { color: v })} /></Field>
              <Slider label={`Width ${el.boxW ?? 40}%`} min={10} max={100} step={5} value={el.boxW ?? 40} onChange={(v) => patchElement(sec.id, el.id, { boxW: v })} />
            </>
          ) : el.type === "gallery" ? (
            <>
              <Field label="Image URLs (one per line)"><textarea rows={5} className="input" value={el.items ?? ""} onChange={(e) => patchElement(sec.id, el.id, { items: e.target.value })} /></Field>
              <Field label="Layout"><select className="input" value={el.variant ?? "grid"} onChange={(e) => patchElement(sec.id, el.id, { variant: e.target.value })}>{["grid", "masonry", "strip"].map((v) => <option key={v}>{v}</option>)}</select></Field>
              <Slider label={`Width ${el.boxW ?? 70}%`} min={30} max={100} step={5} value={el.boxW ?? 70} onChange={(v) => patchElement(sec.id, el.id, { boxW: v })} />
            </>
          ) : el.type === "marquee" ? (
            <>
              <Field label="Items (comma or newline)"><textarea rows={3} className="input" value={el.items ?? ""} onChange={(e) => patchElement(sec.id, el.id, { items: e.target.value })} /></Field>
              <div className="grid grid-cols-2 gap-2">
                <Field label="Direction"><select className="input" value={el.variant ?? "ltr"} onChange={(e) => patchElement(sec.id, el.id, { variant: e.target.value })}>{["ltr", "rtl"].map((v) => <option key={v}>{v === "ltr" ? "Left ←" : "Right →"}</option>)}</select></Field>
                <Field label="Size"><select className="input" value={el.size} onChange={(e) => patchElement(sec.id, el.id, { size: e.target.value })}>{["md", "lg", "xl", "2xl", "3xl"].map((s) => <option key={s}>{s}</option>)}</select></Field>
                <Field label="Font"><select className="input" value={el.font ?? "sans"} onChange={(e) => patchElement(sec.id, el.id, { font: e.target.value })}>{EL_FONTS.map((f) => <option key={f.id} value={f.id}>{f.label}</option>)}</select></Field>
                <Field label="Weight"><select className="input" value={el.weight ?? "700"} onChange={(e) => patchElement(sec.id, el.id, { weight: e.target.value })}>{EL_WEIGHTS.map((w) => <option key={w.id} value={w.id}>{w.label}</option>)}</select></Field>
              </div>
              <Field label="Color"><ColorRow value={el.color} onChange={(v) => patchElement(sec.id, el.id, { color: v })} /></Field>
              <Slider label={`Width ${el.boxW ?? 90}%`} min={40} max={100} step={5} value={el.boxW ?? 90} onChange={(v) => patchElement(sec.id, el.id, { boxW: v })} />
              <Toggle label="Blur edges" on={!!el.blurEdges} onClick={() => patchElement(sec.id, el.id, { blurEdges: !el.blurEdges })} />
            </>
          ) : el.type === "stat" ? (
            <>
              <div className="grid grid-cols-2 gap-2">
                <Field label="Number"><input type="number" className="input" value={el.value ?? 0} onChange={(e) => patchElement(sec.id, el.id, { value: Number(e.target.value) })} /></Field>
                <Field label="Suffix"><input className="input" placeholder="% + k" value={el.suffix ?? ""} onChange={(e) => patchElement(sec.id, el.id, { suffix: e.target.value })} /></Field>
              </div>
              <Field label="Label"><input className="input" value={el.label ?? ""} onChange={(e) => patchElement(sec.id, el.id, { label: e.target.value })} /></Field>
              <Field label="Size"><select className="input" value={el.size} onChange={(e) => patchElement(sec.id, el.id, { size: e.target.value })}>{["2xl", "3xl", "4xl", "5xl", "6xl"].map((s) => <option key={s}>{s}</option>)}</select></Field>
              <Field label="Color"><ColorRow value={el.color} onChange={(v) => patchElement(sec.id, el.id, { color: v })} /></Field>
            </>
          ) : (
            <>
              <Field label="Text"><textarea rows={2} className="input" value={el.text} onChange={(e) => patchElement(sec.id, el.id, { text: e.target.value })} /></Field>

              <div className="field-label mt-1">Design</div>
              <Field label={el.type === "button" ? "Button style" : "Text style"}>
                <select className="input" value={el.design ?? (el.type === "button" ? "solid" : el.type === "heading" ? "shadow" : "plain")} onChange={(e) => patchElement(sec.id, el.id, { design: e.target.value })}>
                  {(el.type === "button" ? BTN_DESIGNS : TEXT_DESIGNS).map((d) => <option key={d.id} value={d.id}>{d.label}</option>)}
                </select>
              </Field>
              <Field label={el.type === "button" ? "Size" : "Text size"}>
                <select className="input" value={el.size} onChange={(e) => patchElement(sec.id, el.id, { size: e.target.value })}>
                  {(el.type === "button" ? ["sm", "md", "lg", "xl"] : ["sm", "md", "lg", "xl", "2xl", "3xl", "4xl", "5xl", "6xl"]).map((s) => <option key={s}>{s}</option>)}
                </select>
              </Field>
              <Field label="Color"><ColorRow value={el.color} onChange={(v) => patchElement(sec.id, el.id, { color: v })} /></Field>

              <div className="field-label mt-1">Typography</div>
              <div className="grid grid-cols-2 gap-2">
                <Field label="Font"><select className="input" value={el.font ?? "sans"} onChange={(e) => patchElement(sec.id, el.id, { font: e.target.value })}>{EL_FONTS.map((f) => <option key={f.id} value={f.id}>{f.label}</option>)}</select></Field>
                <Field label="Weight"><select className="input" value={el.weight ?? (el.type === "text" ? "400" : "600")} onChange={(e) => patchElement(sec.id, el.id, { weight: e.target.value })}>{EL_WEIGHTS.map((w) => <option key={w.id} value={w.id}>{w.label}</option>)}</select></Field>
                <Field label="Case"><select className="input" value={el.transform ?? "none"} onChange={(e) => patchElement(sec.id, el.id, { transform: e.target.value })}>{EL_TRANSFORMS.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}</select></Field>
                <Field label="Align"><select className="input" value={el.align ?? "center"} onChange={(e) => patchElement(sec.id, el.id, { align: e.target.value as "left" | "center" | "right" })}>{EL_ALIGNS.map((a) => <option key={a.id} value={a.id}>{a.label}</option>)}</select></Field>
              </div>
              <Toggle label="Italic" on={!!el.italic} onClick={() => patchElement(sec.id, el.id, { italic: !el.italic })} />

              {el.type === "button" && (
                <>
                  <div className="field-label mt-1">Link (click ref)</div>
                  <Field label="URL / anchor"><input className="input" placeholder="https://…  or  #section" value={el.href ?? ""} onChange={(e) => patchElement(sec.id, el.id, { href: e.target.value })} /></Field>
                  <Toggle label="Open in new tab" on={!!el.newTab} onClick={() => patchElement(sec.id, el.id, { newTab: !el.newTab })} />
                </>
              )}
            </>
          )}

          {el.type !== "divider" && (
            <>
              <div className="field-label mt-1">Animation</div>
              <Field label="Effect"><select className="input" value={el.anim ?? "none"} onChange={(e) => patchElement(sec.id, el.id, { anim: e.target.value })}>{EL_ANIMS.map((a) => <option key={a.id} value={a.id}>{a.label}</option>)}</select></Field>
              <Slider label={`Speed ${(el.animSpeed ?? 1).toFixed(1)}×`} min={0.3} max={3} step={0.1} value={el.animSpeed ?? 1} onChange={(v) => patchElement(sec.id, el.id, { animSpeed: v })} />
            </>
          )}

          <div className="grid grid-cols-2 gap-2">
            <Slider label={`X ${el.x.toFixed(0)}%`} min={0} max={100} step={1} value={el.x} onChange={(v) => patchElement(sec.id, el.id, { x: v })} />
            <Slider label={`Y ${el.y.toFixed(0)}%`} min={0} max={100} step={1} value={el.y} onChange={(v) => patchElement(sec.id, el.id, { y: v })} />
          </div>
          <p className="text-[10.5px] text-slate-500">Drag the element on the canvas to position it. Percent-based, so it stays responsive on mobile.</p>
        </Section>
      ) : obj ? (
        <Section title="Object" action={<div className="flex gap-1"><button onClick={() => duplicateObject(obj.id)} className="text-slate-400 hover:text-white"><Copy size={13} /></button><button onClick={() => removeObject(obj.id)} className="text-slate-400 hover:text-red-400"><Trash2 size={13} /></button></div>}>
          <Field label="Name"><input className="input" value={obj.name} onChange={(e) => patchObject(obj.id, { name: e.target.value })} /></Field>
          <Field label="Shape"><select className="input" value={obj.shape} onChange={(e) => patchObject(obj.id, { shape: e.target.value as any })}>{[...PRIMS, "model"].map((s) => <option key={s}>{s}</option>)}</select></Field>
          {obj.shape === "model" && <Field label="Model URL (.glb/.gltf)"><input className="input" placeholder="https://…/model.glb" value={obj.modelUrl ?? ""} onChange={(e) => patchObject(obj.id, { modelUrl: e.target.value })} /></Field>}
          <Field label="Shading"><select className="input" value={obj.shading} onChange={(e) => patchObject(obj.id, { shading: e.target.value as any })}>{["standard", "metal", "glass", "wireframe", "normal", "toon", "emissive", "custom"].map((s) => <option key={s}>{s}</option>)}</select></Field>
          {obj.shading === "custom" ? (
            <>
              <Field label="Shader code (Three.ShaderMaterial)"><textarea rows={5} className="input font-mono !text-[10px]" placeholder="// paste fragmentShader / uniforms" value={obj.shaderCode ?? ""} onChange={(e) => patchObject(obj.id, { shaderCode: e.target.value })} /></Field>
              <Field label="uColorA"><ColorRow value={obj.colorA ?? "#7d5bff"} onChange={(v) => patchObject(obj.id, { colorA: v })} /></Field>
              <Field label="uColorB"><ColorRow value={obj.colorB ?? "#22d3ee"} onChange={(v) => patchObject(obj.id, { colorB: v })} /></Field>
            </>
          ) : (
            <Field label="Color"><ColorRow value={obj.color} onChange={(v) => patchObject(obj.id, { color: v })} /></Field>
          )}
          <Slider label={`Scale ${obj.scale.toFixed(2)}`} min={0.1} max={5} step={0.05} value={obj.scale} onChange={(v) => patchObject(obj.id, { scale: v })} />
          <Vec3 label="Stretch (per-axis)" items={[
            { l: "X", v: obj.scaleX ?? 1, min: 0.05, max: 30, step: 0.05, on: (v) => patchObject(obj.id, { scaleX: v }) },
            { l: "Y", v: obj.scaleY ?? 1, min: 0.05, max: 30, step: 0.05, on: (v) => patchObject(obj.id, { scaleY: v }) },
            { l: "Z", v: obj.scaleZ ?? 1, min: 0.05, max: 30, step: 0.05, on: (v) => patchObject(obj.id, { scaleZ: v }) },
          ]} />
          <Vec3 label="Position" items={[
            { l: "X", v: obj.px, min: -20, max: 20, step: 0.1, on: (v) => patchObject(obj.id, { px: v }) },
            { l: "Y", v: obj.py, min: -20, max: 20, step: 0.1, on: (v) => patchObject(obj.id, { py: v }) },
            { l: "Z", v: obj.pz, min: -20, max: 20, step: 0.1, on: (v) => patchObject(obj.id, { pz: v }) },
          ]} />
          <Vec3 label="Rotation" items={[
            { l: "X", v: obj.rx, min: -3.14, max: 3.14, step: 0.05, on: (v) => patchObject(obj.id, { rx: v }) },
            { l: "Y", v: obj.ry, min: -3.14, max: 3.14, step: 0.05, on: (v) => patchObject(obj.id, { ry: v }) },
            { l: "Z", v: obj.rz, min: -3.14, max: 3.14, step: 0.05, on: (v) => patchObject(obj.id, { rz: v }) },
          ]} />
          <Slider label={`Metalness ${obj.metalness.toFixed(2)}`} min={0} max={1} step={0.05} value={obj.metalness} onChange={(v) => patchObject(obj.id, { metalness: v })} />
          <Slider label={`Roughness ${obj.roughness.toFixed(2)}`} min={0} max={1} step={0.05} value={obj.roughness} onChange={(v) => patchObject(obj.id, { roughness: v })} />
          <Slider label={`Spin ${obj.spin.toFixed(2)}`} min={0} max={3} step={0.05} value={obj.spin} onChange={(v) => patchObject(obj.id, { spin: v })} />
          <Toggle label="Float" on={obj.float} onClick={() => patchObject(obj.id, { float: !obj.float })} />
        </Section>
      ) : sec ? (
        <Section title={`Section ${curIdx + 1}: Camera & Overlay`}>
          <Field label="Name"><input className="input" value={sec.name} onChange={(e) => patchSection(sec.id, { name: e.target.value })} /></Field>
          <Slider label={`Scroll length ${(sec.dur ?? 1).toFixed(1)}×`} min={0.3} max={5} step={0.1} value={sec.dur ?? 1} onChange={(v) => patchSection(sec.id, { dur: v })} />
          <Field label="Transition in"><select className="input" value={sec.transition ?? "none"} onChange={(e) => patchSection(sec.id, { transition: e.target.value })}>{["none", "fade", "dark", "light", "flash", "circle", "glass", "zoom"].map((s) => <option key={s}>{s}</option>)}</select></Field>
          <div className="field-label mt-1">Camera keyframe</div>
          <Vec3 label="Position" items={[
            { l: "X", v: sec.camera.px, min: -50, max: 50, step: 0.1, on: (v) => patchCamera(sec.id, { px: v }) },
            { l: "Y", v: sec.camera.py, min: -50, max: 50, step: 0.1, on: (v) => patchCamera(sec.id, { py: v }) },
            { l: "Z", v: sec.camera.pz, min: -50, max: 50, step: 0.1, on: (v) => patchCamera(sec.id, { pz: v }) },
          ]} />
          <Vec3 label="Look-at target" items={[
            { l: "X", v: sec.camera.tx, min: -50, max: 50, step: 0.1, on: (v) => patchCamera(sec.id, { tx: v }) },
            { l: "Y", v: sec.camera.ty, min: -50, max: 50, step: 0.1, on: (v) => patchCamera(sec.id, { ty: v }) },
            { l: "Z", v: sec.camera.tz, min: -50, max: 50, step: 0.1, on: (v) => patchCamera(sec.id, { tz: v }) },
          ]} />
          <Slider label={`FOV ${sec.camera.fov.toFixed(0)}`} min={1} max={500} step={1} value={sec.camera.fov} onChange={(v) => patchCamera(sec.id, { fov: v })} />
          <Field label="Ease"><select className="input" value={sec.ease} onChange={(e) => patchSection(sec.id, { ease: e.target.value })}>{["linear", "ease", "easeIn", "easeOut", "easeInOut"].map((s) => <option key={s}>{s}</option>)}</select></Field>
          <div className="field-label mt-2">Overlay (HTML)</div>
          <Field label="Heading"><input className="input" value={sec.overlay.heading} onChange={(e) => patchSection(sec.id, { overlay: { ...sec.overlay, heading: e.target.value } })} /></Field>
          <Field label="Text"><textarea rows={2} className="input" value={sec.overlay.text} onChange={(e) => patchSection(sec.id, { overlay: { ...sec.overlay, text: e.target.value } })} /></Field>
          <Field label="Button"><input className="input" value={sec.overlay.cta} onChange={(e) => patchSection(sec.id, { overlay: { ...sec.overlay, cta: e.target.value } })} /></Field>
          <Field label="Align"><select className="input" value={sec.overlay.align} onChange={(e) => patchSection(sec.id, { overlay: { ...sec.overlay, align: e.target.value as any } })}>{["left", "center", "right"].map((s) => <option key={s}>{s}</option>)}</select></Field>
          <Toggle label="Glass card" on={sec.overlay.glass} onClick={() => patchSection(sec.id, { overlay: { ...sec.overlay, glass: !sec.overlay.glass } })} />
          <ElementsManager section={sec} />
        </Section>
      ) : null}
    </aside>
  );
}

/** Pick several scenes (in order) → build one scroll-driven journey through them. */
function SceneJourney() {
  const composeScenes = useStory((s) => s.composeScenes);
  const ask = useStory((s) => s.ask);
  const [order, setOrder] = useState<string[]>([]);
  const toggle = (id: string) => setOrder((o) => (o.includes(id) ? o.filter((x) => x !== id) : [...o, id]));
  return (
    <Section title="Scene Journey (scroll)">
      <p className="mb-2 text-[10px] leading-relaxed text-slate-500">
        Pick scenes in order — they're chained into a single story so the viewer <b className="text-slate-300">scrolls from one scene to the next</b>, with a transition + fog covering each change. Edit each section's transition / overlay afterwards.
      </p>
      <div className="space-y-1">
        {SCENE_PRESETS.map((sc) => {
          const idx = order.indexOf(sc.id);
          const sel = idx >= 0;
          return (
            <button key={sc.id} onClick={() => toggle(sc.id)} className={clsx("flex w-full items-center justify-between rounded-lg border px-2.5 py-2 text-[12px]", sel ? "border-brand bg-brand/10 text-white" : "border-ink-700 bg-ink-850 text-slate-300 hover:border-brand/50")}>
              <span className="flex items-center gap-2"><span>{sc.emoji}</span>{sc.name}</span>
              {sel && <span className="grid h-5 w-5 place-items-center rounded-full bg-brand text-[10px] font-bold text-white">{idx + 1}</span>}
            </button>
          );
        })}
      </div>
      <button
        disabled={order.length < 2}
        onClick={() => ask(`Build a scrolling journey through ${order.length} scenes? This replaces the current scene, objects, lights & sections.`, () => { composeScenes(order); setOrder([]); })}
        className="mt-2 w-full rounded-lg bg-brand px-3 py-2 text-sm font-semibold text-white enabled:hover:bg-brand-600 disabled:opacity-40"
      >
        Build journey ({order.length})
      </button>
      {order.length === 1 && <p className="mt-1 text-[10px] text-amber-400/80">Pick at least 2 scenes to chain them.</p>}
    </Section>
  );
}

function ElementsManager({ section }: { section: { id: string; elements: any[] } }) {
  const addElement = useStory((s) => s.addElement);
  const removeElement = useStory((s) => s.removeElement);
  const selectEl = useStory((s) => s.selectEl);
  return (
    <div className="mt-2 rounded-lg border border-ink-700 bg-ink-850 p-2.5">
      <div className="field-label mb-1.5">Add element</div>
      <div className="grid grid-cols-4 gap-1">
        {(["heading", "text", "image", "button", "marquee", "stat", "gallery", "divider"] as const).map((tp) => (
          <button key={tp} onClick={() => addElement(section.id, tp)} className="rounded-md border border-ink-700 bg-ink-900 px-1 py-1.5 text-[10px] capitalize text-slate-300 hover:border-brand/60">{tp}</button>
        ))}
      </div>
      {section.elements.length > 0 && (
        <div className="mt-2 space-y-1">
          {section.elements.map((e, i) => (
            <div key={e.id} className="group flex items-center justify-between rounded bg-ink-900 px-2 py-1 text-xs">
              <button onClick={() => selectEl(e.id)} className="flex-1 truncate text-left capitalize text-slate-300 hover:text-white">{i + 1}. {e.type} — {e.text || e.src.slice(0, 16)}</button>
              <button onClick={() => removeElement(section.id, e.id)} className="text-slate-500 hover:text-red-400"><Trash2 size={12} /></button>
            </div>
          ))}
        </div>
      )}
      <p className="mt-1.5 text-[10.5px] text-slate-500">Elements overlay this section; drag them on the canvas to place.</p>
    </div>
  );
}

/* ---------------- tiny field primitives ---------------- */
function Section({ title, action, children }: { title: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="border-b border-ink-700/70 p-3">
      <div className="mb-2 flex items-center justify-between text-[11px] font-semibold uppercase tracking-wide text-slate-400">{title}{action}</div>
      <div className="space-y-2.5">{children}</div>
    </div>
  );
}
function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="block"><span className="mb-1 block text-[11px] text-slate-400">{label}</span>{children}</label>;
}
function Slider({ label, min, max, step, value, onChange, compact }: { label: string; min: number; max: number; step: number; value: number; onChange: (n: number) => void; compact?: boolean }) {
  return (
    <label className="block min-w-0">
      <span className="mb-0.5 block truncate text-[10px] text-slate-400">{label}</span>
      <div className="flex items-center gap-1.5">
        <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="min-w-0 flex-1 accent-brand" />
        {!compact && (
          <input type="number" step={step} value={value} onChange={(e) => onChange(e.target.value === "" ? 0 : Number(e.target.value))} className="w-12 shrink-0 rounded-md border border-ink-700 bg-ink-900 px-1 py-0.5 text-[10px] text-slate-200 outline-none focus:border-brand" />
        )}
      </div>
    </label>
  );
}

/** Labeled XYZ row — three full-width sliders stacked so the number boxes never overlap. */
function Vec3({ label, items }: { label: string; items: { l: string; v: number; on: (n: number) => void; min: number; max: number; step: number }[] }) {
  return (
    <div className="rounded-md border border-ink-700/60 bg-ink-900/40 p-2">
      <div className="mb-1 text-[10px] font-medium uppercase tracking-wide text-slate-500">{label}</div>
      <div className="space-y-1.5">
        {items.map((it) => (
          <Slider key={it.l} label={it.l} min={it.min} max={it.max} step={it.step} value={it.v} onChange={it.on} />
        ))}
      </div>
    </div>
  );
}
function ColorRow({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return <div className="flex items-center gap-2"><input type="color" value={value} onChange={(e) => onChange(e.target.value)} className="h-8 w-10 rounded bg-ink-900 border border-ink-700" /><input className="input" value={value} onChange={(e) => onChange(e.target.value)} /></div>;
}
function Toggle({ label, on, onClick }: { label: string; on: boolean; onClick: () => void }) {
  return <div className="flex items-center justify-between"><span className="text-[11px] text-slate-300">{label}</span><button onClick={onClick} className={`h-6 w-11 rounded-full ${on ? "bg-brand" : "bg-ink-700"}`}><span className={`block h-5 w-5 rounded-full bg-white transition-transform ${on ? "translate-x-5" : "translate-x-0.5"}`} /></button></div>;
}
