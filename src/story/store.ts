import { create } from "zustand";
import { nanoid } from "nanoid";
import type { StoryProject, StorySection, SceneObject, CameraKey, StoryEl, StoryElType, SceneLight, LightType } from "./types";
import { SCENE_PRESETS } from "./presets";
import { buildTemplateSection } from "./templates";

const KEY = "create-site:story:v1";

function load(): StoryProject[] {
  try {
    const projects: StoryProject[] = JSON.parse(localStorage.getItem(KEY) || "{}").projects ?? [];
    // migrate older saves so new fields always exist
    return projects.map((p) => ({
      ...p,
      lights: p.lights ?? [],
      orbit: p.orbit ?? false,
      scrollProgress: p.scrollProgress ?? false,
      cursor: p.cursor ?? "none",
      background: { ...p.background, shaderPreset: p.background?.shaderPreset ?? "aurora", useCustomShader: p.background?.useCustomShader ?? false, shaderCode: p.background?.shaderCode ?? "", image: p.background?.image ?? "", hdri: p.background?.hdri ?? "night", worldModel: p.background?.worldModel ?? "" },
      sections: (p.sections ?? []).map((s) => ({ ...s, dur: s.dur ?? 1, transition: s.transition ?? "none", elements: s.elements ?? [] })),
    }));
  } catch {
    return [];
  }
}
function save(projects: StoryProject[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ projects }));
  } catch {
    /* ignore */
  }
}

const camAt = (px: number, py: number, pz: number, fov = 50): CameraKey => ({ px, py, pz, tx: 0, ty: 0, tz: 0, fov });

function section(name: string, cam: CameraKey, heading: string, text: string): StorySection {
  return {
    id: nanoid(6),
    name,
    camera: cam,
    overlay: { heading, text, cta: "", align: "left", glass: true },
    ease: "easeInOut",
    elements: [],
    dur: 1,
    transition: "none",
  };
}

const LIGHT_PRESETS: Record<string, Partial<SceneLight>> = {
  sun: { name: "Sun", type: "directional", color: "#fff2cc", intensity: 2.2, px: 8, py: 14, pz: 6 },
  moon: { name: "Moon", type: "directional", color: "#9fb4ff", intensity: 1.1, px: -6, py: 12, pz: -8 },
  bulb: { name: "Bulb", type: "point", color: "#ffd9a0", intensity: 2, px: 0, py: 4, pz: 2, distance: 30 },
};

function makeLight(type: LightType): SceneLight {
  return { id: nanoid(6), name: type, type, color: "#ffffff", color2: "#404040", intensity: 1.4, px: 4, py: 6, pz: 4, tx: 0, ty: 0, tz: 0, distance: 0, angle: 0.6, penumbra: 0.4, width: 4, height: 4 };
}

export function newStoryProject(name: string): StoryProject {
  const now = Date.now();
  return {
    id: nanoid(8),
    name,
    background: {
      type: "space",
      colorA: "#0a0a1f",
      colorB: "#1b1b3a",
      fog: true,
      fogColor: "#0a0a1f",
      shaderPreset: "aurora",
      useCustomShader: false,
      shaderCode: "",
      image: "",
      hdri: "night",
      worldModel: "",
    },
    ambient: 0.6,
    keyLight: 2.2,
    objects: [
      { id: nanoid(6), name: "Hero Knot", shape: "torusKnot", shading: "metal", color: "#6366f1", px: 0, py: 0, pz: 0, rx: 0, ry: 0, rz: 0, scale: 1.4, metalness: 1, roughness: 0.15, spin: 0.4, float: true },
      { id: nanoid(6), name: "Orb", shape: "sphere", shading: "glass", color: "#22d3ee", px: 3.5, py: 1.2, pz: -2, rx: 0, ry: 0, rz: 0, scale: 0.9, metalness: 0.2, roughness: 0.05, spin: 0, float: true },
    ],
    lights: [],
    orbit: false,
    scrollProgress: false,
    cursor: "none",
    sections: [
      section("Hero", camAt(0, 0, 8, 50), "A story in motion", "Scroll to begin the journey."),
      section("Introduction", camAt(4, 1, 5, 45), "Built with WebGL", "Cinematic, scroll-driven, deployable."),
      section("Features", camAt(-3, 2, 6, 55), "Every frame is yours", "Keyframe the camera through your world."),
      section("Ending", camAt(0, 4, 12, 60), "Ship it", "Export a production Next.js experience."),
    ],
    createdAt: now,
    updatedAt: now,
  };
}

interface StoryStore {
  active: boolean;
  projects: StoryProject[];
  currentId: string | null;
  selectedObjectId: string | null;
  currentSection: number;
  progress: number; // 0..1 scrubbed timeline position
  leftTab: string;
  showExport: boolean;
  playing: boolean;
  showPath: boolean;

  current: () => StoryProject | null;

  createAndOpen: (name: string) => void;
  open: (id: string) => void;
  close: () => void;
  remove: (id: string) => void;

  setProgress: (t: number) => void;
  setCurrentSection: (i: number) => void;
  selectObject: (id: string | null) => void;
  setLeftTab: (t: string) => void;
  setShowExport: (b: boolean) => void;
  setPlaying: (b: boolean) => void;

  patchProject: (patch: Partial<StoryProject>) => void;
  patchBackground: (patch: Partial<StoryProject["background"]>) => void;

  addObject: (shape: SceneObject["shape"]) => void;
  addModel: (url: string, name: string, scale?: number) => void;
  importModel: (file: File) => void;
  loadSceneAsset: (asset: { id: string; name: string; url: string }, scale?: number) => void;
  setShowPath: (b: boolean) => void;
  removeObject: (id: string) => void;

  /* local imported model assets (NOT persisted — re-import per session) */
  assets: Record<string, { name: string; url: string }>;

  /* lights */
  selectedLightId: string | null;
  selectLight: (id: string | null) => void;
  addLight: (type: LightType) => void;
  addLightPreset: (preset: string) => void;
  removeLight: (id: string) => void;
  patchLight: (id: string, patch: Partial<SceneLight>) => void;

  applyPreset: (id: string) => void;
  composeScenes: (ids: string[]) => void;

  /* styled confirm dialog */
  confirm: { message: string; onYes: () => void } | null;
  ask: (message: string, onYes: () => void) => void;
  closeConfirm: () => void;
  duplicateObject: (id: string) => void;
  patchObject: (id: string, patch: Partial<SceneObject>) => void;

  addSection: () => void;
  addTemplate: (templateId: string) => void;
  removeSection: (id: string) => void;
  patchSection: (id: string, patch: Partial<StorySection>) => void;
  patchCamera: (id: string, patch: Partial<CameraKey>) => void;
  snapCameraFromView: (id: string, cam: CameraKey) => void;

  selectedElId: string | null;
  selectEl: (id: string | null) => void;
  addElement: (sectionId: string, type: StoryElType) => void;
  removeElement: (sectionId: string, elId: string) => void;
  patchElement: (sectionId: string, elId: string, patch: Partial<StoryEl>) => void;
}

export const useStory = create<StoryStore>((set, get) => {
  const persist = () => save(get().projects);
  const mutate = (fn: (p: StoryProject) => StoryProject) => {
    set((s) => ({ projects: s.projects.map((p) => (p.id === s.currentId ? { ...fn(p), updatedAt: Date.now() } : p)) }));
    persist();
  };

  return {
    active: false,
    projects: load(),
    currentId: null,
    selectedObjectId: null,
    currentSection: 0,
    progress: 0,
    leftTab: "scenes",
    showExport: false,
    playing: false,
    showPath: false,
    assets: {},
    selectedLightId: null,
    confirm: null,

    current: () => get().projects.find((p) => p.id === get().currentId) ?? null,

    createAndOpen: (name) => {
      const p = newStoryProject(name || "Untitled Story");
      set((s) => ({ projects: [p, ...s.projects], currentId: p.id, active: true, currentSection: 0, progress: 0, selectedObjectId: null }));
      persist();
    },
    open: (id) => set({ currentId: id, active: true, currentSection: 0, progress: 0, selectedObjectId: null }),
    close: () => set({ active: false }),
    remove: (id) => {
      set((s) => ({ projects: s.projects.filter((p) => p.id !== id) }));
      persist();
    },

    setProgress: (t) => set({ progress: Math.max(0, Math.min(1, t)) }),
    setCurrentSection: (i) => {
      const p = get().current();
      const n = p ? p.sections.length : 1;
      const t = n > 1 ? i / (n - 1) : 0;
      set({ currentSection: i, progress: t });
    },
    selectObject: (id) => set({ selectedObjectId: id, selectedElId: null }),
    setLeftTab: (t) => set({ leftTab: t }),
    setShowExport: (b) => set({ showExport: b }),
    setPlaying: (b) => set({ playing: b }),

    patchProject: (patch) => mutate((p) => ({ ...p, ...patch })),
    patchBackground: (patch) => mutate((p) => ({ ...p, background: { ...p.background, ...patch } })),

    addObject: (shape) => {
      const obj: SceneObject = {
        id: nanoid(6),
        name: shape,
        shape,
        shading: "standard",
        color: "#8b8bf0",
        px: 0, py: 0, pz: 0, rx: 0, ry: 0, rz: 0,
        scale: 1, metalness: 0.6, roughness: 0.3, spin: 0.2, float: false,
      };
      mutate((p) => ({ ...p, objects: [...p.objects, obj] }));
      set({ selectedObjectId: obj.id });
    },
    addModel: (url, name, scale = 1.4) => {
      const obj: SceneObject = {
        id: nanoid(6), name, shape: "model", modelUrl: url, shading: "standard", color: "#ffffff",
        px: 0, py: 0, pz: 0, rx: 0, ry: 0, rz: 0, scale, metalness: 0.6, roughness: 0.4, spin: 0.2, float: false,
      };
      mutate((p) => ({ ...p, objects: [...p.objects, obj] }));
      set({ selectedObjectId: obj.id });
    },
    setShowPath: (b) => set({ showPath: b }),
    importModel: (file) => {
      const reader = new FileReader();
      reader.onload = () => {
        const id = nanoid(6);
        const url = String(reader.result || "");
        set((s) => ({ assets: { ...s.assets, [id]: { name: file.name, url } } }));
        const obj: SceneObject = {
          id: nanoid(6), name: file.name.replace(/\.[^.]+$/, ""), shape: "model", assetId: id, modelUrl: "", shading: "standard", color: "#ffffff",
          px: 0, py: 0, pz: 0, rx: 0, ry: 0, rz: 0, scale: 1.4, metalness: 0.6, roughness: 0.4, spin: 0.2, float: false,
        };
        mutate((p) => ({ ...p, objects: [...p.objects, obj] }));
        set({ selectedObjectId: obj.id });
      };
      reader.readAsDataURL(file);
    },
    loadSceneAsset: (asset, scale = 1.5) => {
      // Fetch the bundled GLB → dataURL → route through the local-asset pipeline so it
      // renders in the scene, bundles into the export, and is cleaned up on delete.
      fetch(asset.url)
        .then((r) => r.blob())
        .then((blob) => {
          const reader = new FileReader();
          reader.onload = () => {
            const id = nanoid(6);
            const url = String(reader.result || "");
            set((s) => ({ assets: { ...s.assets, [id]: { name: asset.name, url } } }));
            const obj: SceneObject = {
              id: nanoid(6), name: asset.name, shape: "model", assetId: id, modelUrl: "", shading: "standard", color: "#ffffff",
              px: 0, py: 0, pz: 0, rx: 0, ry: 0, rz: 0, scale, metalness: 0.6, roughness: 0.4, spin: 0, float: false,
            };
            mutate((p) => ({ ...p, objects: [...p.objects, obj] }));
            set({ selectedObjectId: obj.id });
          };
          reader.readAsDataURL(blob);
        })
        .catch(() => { /* asset unavailable — ignore */ });
    },

    /* lights */
    selectLight: (id) => set({ selectedLightId: id, selectedObjectId: null, selectedElId: null }),
    addLight: (type) => {
      const l = makeLight(type);
      mutate((p) => ({ ...p, lights: [...p.lights, l] }));
      set({ selectedLightId: l.id });
    },
    addLightPreset: (preset) => {
      const l = { ...makeLight("point"), ...LIGHT_PRESETS[preset], id: nanoid(6) } as SceneLight;
      mutate((p) => ({ ...p, lights: [...p.lights, l] }));
      set({ selectedLightId: l.id });
    },
    removeLight: (id) => {
      mutate((p) => ({ ...p, lights: p.lights.filter((l) => l.id !== id) }));
      if (get().selectedLightId === id) set({ selectedLightId: null });
    },
    patchLight: (id, patch) => mutate((p) => ({ ...p, lights: p.lights.map((l) => (l.id === id ? { ...l, ...patch } : l)) })),

    applyPreset: (id) => {
      const preset = SCENE_PRESETS.find((s) => s.id === id);
      if (!preset) return;
      const part = preset.build();
      mutate((p) => ({ ...p, ...part }));
      set({ selectedObjectId: null, selectedLightId: null, selectedElId: null, currentSection: 0, progress: 0 });
    },
    composeScenes: (ids) => {
      // Build ONE scrolling journey from several scenes. Each scene is placed in its
      // own region along -Z (GAP apart); the camera flies between them and a transition
      // veil covers each scene boundary. Fog hides far scenes so only the current shows.
      const parts = ids.map((id) => SCENE_PRESETS.find((s) => s.id === id)?.build()).filter(Boolean) as ReturnType<NonNullable<(typeof SCENE_PRESETS)[number]["build"]>>[];
      if (!parts.length) return;
      const GAP = 150;
      const TRANSITIONS = ["glass", "fade", "circle", "dark", "zoom"];
      const objects: SceneObject[] = [];
      const lights: SceneLight[] = [];
      const sections: StorySection[] = [];
      parts.forEach((part, i) => {
        const dz = -i * GAP;
        part.objects.forEach((o) => objects.push({ ...o, id: nanoid(6), pz: o.pz + dz }));
        part.lights.forEach((l) => {
          const global = l.type === "ambient" || l.type === "hemisphere" || l.type === "directional";
          if (global && i > 0) return; // keep global lights only from the first scene to avoid over-lighting
          lights.push({ ...l, id: nanoid(6), pz: global ? l.pz : l.pz + dz });
        });
        part.sections.forEach((s, j) => sections.push({
          ...s, id: nanoid(6),
          camera: { ...s.camera, pz: s.camera.pz + dz, tz: s.camera.tz + dz },
          transition: i > 0 && j === 0 ? TRANSITIONS[i % TRANSITIONS.length] : s.transition,
        }));
      });
      const background = { ...parts[0].background, fog: true };
      mutate((p) => ({ ...p, background, objects, lights, sections }));
      set({ selectedObjectId: null, selectedLightId: null, selectedElId: null, currentSection: 0, progress: 0 });
    },

    ask: (message, onYes) => set({ confirm: { message, onYes } }),
    closeConfirm: () => set({ confirm: null }),
    removeObject: (id) => {
      const obj = get().current()?.objects.find((o) => o.id === id);
      if (obj?.assetId) {
        // delete the imported model from the local asset store too
        set((s) => { const a = { ...s.assets }; delete a[obj.assetId!]; return { assets: a }; });
      }
      mutate((p) => ({ ...p, objects: p.objects.filter((o) => o.id !== id) }));
      if (get().selectedObjectId === id) set({ selectedObjectId: null });
    },
    duplicateObject: (id) => {
      const nid = nanoid(6);
      mutate((p) => {
        const o = p.objects.find((x) => x.id === id);
        if (!o) return p;
        return { ...p, objects: [...p.objects, { ...o, id: nid, name: o.name + " copy", px: o.px + 1 }] };
      });
      set({ selectedObjectId: nid });
    },
    patchObject: (id, patch) => mutate((p) => ({ ...p, objects: p.objects.map((o) => (o.id === id ? { ...o, ...patch } : o)) })),

    addSection: () => {
      const p = get().current();
      const last = p?.sections[p.sections.length - 1];
      const cam = last ? { ...last.camera, pz: last.camera.pz + 3 } : { px: 0, py: 0, pz: 8, tx: 0, ty: 0, tz: 0, fov: 50 };
      const sec: StorySection = { id: nanoid(6), name: "Section", camera: cam, overlay: { heading: "New section", text: "", cta: "", align: "left", glass: true }, ease: "easeInOut", elements: [], dur: 1, transition: "none" };
      mutate((p2) => ({ ...p2, sections: [...p2.sections, sec] }));
    },
    addTemplate: (templateId) => {
      const sec = buildTemplateSection(templateId);
      if (!sec) return;
      const last = get().current()?.sections.slice(-1)[0];
      if (last) sec.camera = { ...sec.camera, pz: last.camera.pz + 3 }; // step the camera back so the new section is distinct
      mutate((p) => ({ ...p, sections: [...p.sections, sec] }));
      set({ currentSection: (get().current()?.sections.length ?? 1) - 1 });
    },
    removeSection: (id) => mutate((p) => (p.sections.length <= 1 ? p : { ...p, sections: p.sections.filter((s) => s.id !== id) })),
    patchSection: (id, patch) => mutate((p) => ({ ...p, sections: p.sections.map((s) => (s.id === id ? { ...s, ...patch } : s)) })),
    patchCamera: (id, patch) => mutate((p) => ({ ...p, sections: p.sections.map((s) => (s.id === id ? { ...s, camera: { ...s.camera, ...patch } } : s)) })),
    snapCameraFromView: (id, cam) => mutate((p) => ({ ...p, sections: p.sections.map((s) => (s.id === id ? { ...s, camera: cam } : s)) })),

    selectedElId: null,
    selectEl: (id) => set({ selectedElId: id, selectedObjectId: null }),
    addElement: (sectionId, type) => {
      const id = nanoid(6);
      const defaults: Record<StoryElType, Partial<StoryEl>> = {
        heading: { text: "Headline", size: "4xl", color: "#ffffff", anim: "rise" },
        text: { text: "Supporting copy goes here.", size: "lg", color: "#ffffff", anim: "fade" },
        image: { src: "https://images.unsplash.com/photo-1781730655571-852c8f64f198?auto=format&fit=crop&q=80&w=600&h=400", size: "320", anim: "zoom" },
        button: { text: "Learn more", size: "md", color: "#6366f1", anim: "fade" },
        marquee: { items: "OpenAI, Google, Apple, Tesla, Microsoft, Nvidia, Adobe", boxW: 90, blurEdges: true, variant: "ltr", size: "xl", weight: "700", color: "#cbd5e1" },
        stat: { value: 100, suffix: "+", label: "Happy users", size: "5xl", color: "#7d5bff", anim: "zoom" },
        gallery: { items: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&q=80&w=600&h=600\nhttps://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&q=80&w=600&h=600\nhttps://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&q=80&w=600&h=600", variant: "grid", boxW: 70, anim: "fade" },
        divider: { variant: "gradient", boxW: 40, color: "#475569" },
      };
      const el: StoryEl = { id, type, x: 50, y: 50, text: "", src: "", size: "md", color: "#ffffff", ...defaults[type] } as StoryEl;
      mutate((p) => ({ ...p, sections: p.sections.map((s) => (s.id === sectionId ? { ...s, elements: [...s.elements, el] } : s)) }));
      set({ selectedElId: id });
    },
    removeElement: (sectionId, elId) => {
      mutate((p) => ({ ...p, sections: p.sections.map((s) => (s.id === sectionId ? { ...s, elements: s.elements.filter((e) => e.id !== elId) } : s)) }));
      if (get().selectedElId === elId) set({ selectedElId: null });
    },
    patchElement: (sectionId, elId, patch) =>
      mutate((p) => ({ ...p, sections: p.sections.map((s) => (s.id === sectionId ? { ...s, elements: s.elements.map((e) => (e.id === elId ? { ...e, ...patch } : e)) } : s)) })),
  };
});
