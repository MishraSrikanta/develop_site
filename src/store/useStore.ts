import { create } from "zustand";
import { nanoid } from "nanoid";
import type {
  Block,
  DeviceId,
  Orientation,
  Page,
  Project,
  ProjectAsset,
  PropValue,
  SceneConfig,
  SiteMode,
  ThemeTokens,
} from "@/types";
import { getSection } from "@/data/sections";
import { buildDemoProject } from "@/data/demo";
import { IMAGE_PROP_BY_TYPE, randomAsset } from "@/data/assets";
import type { TemplateMeta } from "@/data/templates";

/** Give freshly-inserted image/gallery blocks a random library image. */
function randomizeImages(type: string, props: Record<string, PropValue>): Record<string, PropValue> {
  const key = IMAGE_PROP_BY_TYPE[type];
  if (key) return { ...props, [key]: randomAsset() };
  if (type === "gallery") return { ...props, _imgSeed: Math.floor(Math.random() * 8) };
  return props;
}

const STORAGE_KEY = "create-site:v1";

interface PersistShape {
  projects: Project[];
}

function load(): Project[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const data = JSON.parse(raw) as PersistShape;
    return data.projects ?? [];
  } catch {
    return [];
  }
}

function save(projects: Project[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ projects }));
  } catch {
    /* quota / private mode — ignore */
  }
}

/**
 * Two hand-tuned, professional palettes. Dark is the default.
 * Restrained neutrals + a single refined indigo accent — designed to read as
 * crafted rather than auto-generated.
 */
export const THEME_PRESETS: Record<"dark" | "light", Pick<ThemeTokens, "background" | "foreground" | "muted" | "primary">> = {
  dark: { background: "#0a0a0c", foreground: "#f4f4f5", muted: "#8b8b94", primary: "#6366f1" },
  light: { background: "#fbfbfc", foreground: "#0e0e11", muted: "#5b5b66", primary: "#4f46e5" },
};

export const defaultTheme = (style = "minimal"): ThemeTokens => ({
  ...THEME_PRESETS.dark,
  radius: 14,
  font: "Inter",
  style,
});

export const defaultScrollStory = () => ({
  enabled: false,
  mode: "vertical" as const,
  progress: true,
});

export const defaultThemeToggle = () => ({
  enabled: true,
  position: "tr" as const,
  defaultMode: "dark" as const,
});

export const defaultScene = () => ({
  type: "none" as const,
  shape: "torusKnot",
  shading: "metal",
  color: "#6366f1",
  interaction: "pointer",
  preset: "aurora",
  count: 4000,
  opacity: 0.9,
});

export function newProject(name: string, mode: SiteMode): Project {
  const now = Date.now();
  return {
    id: nanoid(8),
    name,
    heading: "",
    image: "",
    mode,
    theme: defaultTheme(),
    effects: { cursor: "glow", background: "aurora", scroll: "smooth-lenis" },
    scene: defaultScene(),
    themeToggle: defaultThemeToggle(),
    pages: [{ id: nanoid(6), name: "Home", slug: "", blocks: [] }],
    createdAt: now,
    updatedAt: now,
  };
}

type View = "dashboard" | "editor";

interface Store {
  /* data */
  projects: Project[];
  currentProjectId: string | null;
  /** Ids of projects that live only in memory — NOT written to localStorage until saved. */
  unsavedIds: string[];

  /* editor UI */
  view: View;
  currentPageId: string | null;
  selectedBlockId: string | null;
  selectedChildId: string | null;
  device: DeviceId;
  orientation: Orientation;
  zoom: number;
  leftTab: string;
  showExport: boolean;
  showAssistant: boolean;
  showView: boolean;
  showSettings: boolean;
  appTheme: "dark" | "light";

  /* derived getters */
  current: () => Project | null;
  currentPage: () => Page | null;
  selectedBlock: () => Block | null;
  selectedChild: () => Block | null;

  /* project lifecycle */
  createProject: (name: string, mode: SiteMode, withDemo?: boolean, meta?: { heading?: string; image?: string }) => void;
  createFromTemplate: (tpl: TemplateMeta) => void;
  /** Create a management/SaaS app project: Login page + after-login Dashboard page. */
  createSaasProject: (name?: string) => void;
  /** Persist an in-memory (unsaved) project to localStorage. */
  saveProject: (id?: string) => void;
  isUnsaved: (id: string) => boolean;
  openProject: (id: string) => void;
  deleteProject: (id: string) => void;
  deleteProjects: (ids: string[]) => void;
  deleteAllProjects: () => void;
  renameProject: (id: string, name: string) => void;
  /* project-wide asset library */
  addAsset: (asset: { name?: string; url: string; kind?: ProjectAsset["kind"] }) => void;
  uploadAsset: (file: File) => void;
  removeAsset: (id: string) => void;
  renameAsset: (id: string, name: string) => void;
  goDashboard: () => void;
  importProject: (p: Project) => void;

  /* editing */
  setView: (v: View) => void;
  setDevice: (d: DeviceId) => void;
  setOrientation: (o: Orientation) => void;
  setZoom: (z: number) => void;
  setLeftTab: (t: string) => void;
  setShowExport: (b: boolean) => void;
  setShowAssistant: (b: boolean) => void;
  setShowView: (b: boolean) => void;
  setShowSettings: (b: boolean) => void;
  setAppTheme: (t: "dark" | "light") => void;
  selectBlock: (id: string | null) => void;
  selectChild: (id: string | null) => void;
  setCurrentPage: (id: string) => void;

  addBlock: (type: string, atIndex?: number) => void;
  removeBlock: (id: string) => void;
  duplicateBlock: (id: string) => void;
  moveBlock: (from: number, to: number) => void;
  updateBlockProp: (id: string, key: string, value: PropValue) => void;
  clearBlockProps: (id: string, keys: string[]) => void;

  /* history */
  past: Project[];
  future: Project[];
  undo: () => void;
  redo: () => void;

  /* children (one level: elements inside slot/container blocks) */
  addChild: (parentId: string, type: string) => void;
  removeChild: (parentId: string, childId: string) => void;
  moveChild: (parentId: string, from: number, to: number) => void;
  updateChildProp: (parentId: string, childId: string, key: string, value: PropValue) => void;

  updateScene: (patch: Partial<SceneConfig>) => void;

  addPage: (name: string) => void;
  removePage: (id: string) => void;

  updateTheme: (patch: Partial<ThemeTokens>) => void;
  setThemeMode: (mode: "dark" | "light") => void;
  updateEffects: (patch: Partial<Project["effects"]>) => void;
  updateThemeToggle: (patch: Partial<NonNullable<Project["themeToggle"]>>) => void;
  resetThemeToggle: () => void;
  setSeamless: (on: boolean) => void;
  updateScrollStory: (patch: Partial<NonNullable<Project["scrollStory"]>>) => void;
}

function touch(p: Project): Project {
  return { ...p, updatedAt: Date.now() };
}

export const useStore = create<Store>((set, get) => {
  // Only saved projects reach localStorage; unsaved (draft) projects stay in memory.
  const persist = () => save(get().projects.filter((p) => !get().unsavedIds.includes(p.id)));
  const clone = (p: Project): Project => JSON.parse(JSON.stringify(p));

  // mutate the current project immutably + persist + record undo history
  const mutate = (fn: (p: Project) => Project) => {
    set((s) => {
      const cur = s.projects.find((p) => p.id === s.currentProjectId);
      const past = cur ? [...s.past, clone(cur)].slice(-60) : s.past;
      const projects = s.projects.map((p) => (p.id === s.currentProjectId ? touch(fn(p)) : p));
      return { projects, past, future: [] };
    });
    persist();
  };

  return {
    projects: load(),
    currentProjectId: null,
    unsavedIds: [],
    past: [],
    future: [],

    view: "dashboard",
    currentPageId: null,
    selectedBlockId: null,
    selectedChildId: null,
    device: "desktop",
    orientation: "landscape",
    zoom: 1,
    leftTab: "sections",
    showExport: false,
    showAssistant: false,
    showView: false,
    showSettings: false,
    appTheme: (() => {
      try {
        return (localStorage.getItem("create-site:app-theme") as "dark" | "light") || "light";
      } catch {
        return "light";
      }
    })(),

    current: () => get().projects.find((p) => p.id === get().currentProjectId) ?? null,
    currentPage: () => {
      const p = get().current();
      if (!p) return null;
      return p.pages.find((pg) => pg.id === get().currentPageId) ?? p.pages[0] ?? null;
    },
    selectedBlock: () => {
      const pg = get().currentPage();
      if (!pg) return null;
      return pg.blocks.find((b) => b.id === get().selectedBlockId) ?? null;
    },
    selectedChild: () => {
      const parent = get().selectedBlock();
      if (!parent || !get().selectedChildId) return null;
      return parent.children?.find((c) => c.id === get().selectedChildId) ?? null;
    },

    createProject: (name, mode, withDemo = true, meta) => {
      const project = withDemo ? buildDemoProject(name, mode) : newProject(name, mode);
      if (meta) {
        if (meta.heading != null) project.heading = meta.heading;
        if (meta.image != null) project.image = meta.image;
      }
      set((s) => ({
        projects: [project, ...s.projects],
        currentProjectId: project.id,
        currentPageId: project.pages[0].id,
        view: "editor",
        selectedBlockId: null,
        past: [],
        future: [],
        unsavedIds: [...s.unsavedIds, project.id],
      }));
      persist();
    },

    createFromTemplate: (tpl) => {
      const project = newProject(tpl.name, tpl.mode);
      if (tpl.theme) project.theme = { ...project.theme, ...tpl.theme };
      project.pages[0].blocks = tpl.blocks.map((type) => {
        const def = getSection(type);
        return { id: nanoid(8), type, props: { ...(def?.defaults ?? {}) } };
      });
      set((s) => ({
        projects: [project, ...s.projects],
        currentProjectId: project.id,
        currentPageId: project.pages[0].id,
        view: "editor",
        selectedBlockId: null,
        unsavedIds: [...s.unsavedIds, project.id],
      }));
      persist();
    },

    createSaasProject: (name = "Management App") => {
      const project = newProject(name, "2d");
      project.kind = "saas";
      const mkBlock = (type: string) => ({ id: nanoid(8), type, props: { ...(getSection(type)?.defaults ?? {}) } });
      const loginId = nanoid(6), dashId = nanoid(6);
      project.pages = [
        { id: loginId, name: "Login", slug: "login", blocks: [mkBlock("auth-signin")] },
        { id: dashId, name: "Dashboard", slug: "dashboard", blocks: [mkBlock("saas-dashboard"), mkBlock("saas-stat-cards"), mkBlock("saas-data-table")] },
      ];
      // enable the site-wide dark/light palettes so the dashboard theme toggle works
      project.themeToggle = { enabled: true, position: "tr", defaultMode: "dark" };
      set((s) => ({
        projects: [project, ...s.projects],
        currentProjectId: project.id,
        currentPageId: loginId,
        view: "editor",
        selectedBlockId: null,
        past: [],
        future: [],
        unsavedIds: [...s.unsavedIds, project.id],
      }));
      persist();
    },

    saveProject: (id) => {
      const pid = id ?? get().currentProjectId;
      if (!pid) return;
      set((s) => ({
        unsavedIds: s.unsavedIds.filter((x) => x !== pid),
        projects: s.projects.map((p) => (p.id === pid ? touch(p) : p)),
      }));
      persist();
    },
    isUnsaved: (id) => get().unsavedIds.includes(id),

    openProject: (id) => {
      const p = get().projects.find((x) => x.id === id);
      if (!p) return;
      set({
        currentProjectId: id,
        currentPageId: p.pages[0]?.id ?? null,
        view: "editor",
        selectedBlockId: null,
        past: [],
        future: [],
      });
    },

    importProject: (p) => {
      set((s) => ({ projects: [p, ...s.projects.filter((x) => x.id !== p.id)] }));
      persist();
    },

    deleteProject: (id) => {
      set((s) => ({ projects: s.projects.filter((p) => p.id !== id), unsavedIds: s.unsavedIds.filter((x) => x !== id) }));
      persist();
    },
    deleteProjects: (ids) => {
      const set2 = new Set(ids);
      set((s) => ({ projects: s.projects.filter((p) => !set2.has(p.id)), unsavedIds: s.unsavedIds.filter((x) => !set2.has(x)) }));
      persist();
    },
    deleteAllProjects: () => {
      set({ projects: [], unsavedIds: [] });
      persist();
    },

    addAsset: ({ name, url, kind }) => {
      if (!url.trim()) return;
      const guessKind = (u: string): ProjectAsset["kind"] => (/\.(mp4|webm|mov|m4v)(\?|$)/i.test(u) ? "video" : /\.(png|jpe?g|gif|webp|svg|avif)(\?|$)/i.test(u) ? "image" : "image");
      mutate((p) => ({ ...p, assets: [{ id: nanoid(6), name: name || url.split("/").pop()?.split("?")[0]?.slice(0, 28) || "asset", kind: kind || guessKind(url), url: url.trim() }, ...(p.assets ?? [])] }));
    },
    uploadAsset: (file) => {
      const reader = new FileReader();
      reader.onload = () => {
        const url = String(reader.result || "");
        const kind: ProjectAsset["kind"] = file.type.startsWith("video") ? "video" : file.type.startsWith("image") ? "image" : "other";
        mutate((p) => ({ ...p, assets: [{ id: nanoid(6), name: file.name, kind, url }, ...(p.assets ?? [])] }));
      };
      reader.readAsDataURL(file);
    },
    removeAsset: (id) => mutate((p) => ({ ...p, assets: (p.assets ?? []).filter((a) => a.id !== id) })),
    renameAsset: (id, name) => mutate((p) => ({ ...p, assets: (p.assets ?? []).map((a) => (a.id === id ? { ...a, name } : a)) })),

    renameProject: (id, name) => {
      set((s) => ({
        projects: s.projects.map((p) => (p.id === id ? touch({ ...p, name }) : p)),
      }));
      persist();
    },

    goDashboard: () => set({ view: "dashboard", currentProjectId: null }),

    setView: (v) => set({ view: v }),
    setDevice: (d) => set({ device: d }),
    setOrientation: (o) => set({ orientation: o }),
    setZoom: (z) => set({ zoom: Math.min(2, Math.max(0.25, z)) }),
    setLeftTab: (t) => set({ leftTab: t }),
    setShowExport: (b) => set({ showExport: b }),
    setShowAssistant: (b) => set({ showAssistant: b }),
    setShowView: (b) => set({ showView: b }),
    setShowSettings: (b) => set({ showSettings: b }),
    setAppTheme: (tpe) => {
      try {
        localStorage.setItem("create-site:app-theme", tpe);
      } catch {
        /* ignore */
      }
      set({ appTheme: tpe });
    },
    selectBlock: (id) => set({ selectedBlockId: id, selectedChildId: null }),
    selectChild: (id) => set({ selectedChildId: id }),
    setCurrentPage: (id) => set({ currentPageId: id, selectedBlockId: null, selectedChildId: null }),

    addBlock: (type, atIndex) => {
      const def = getSection(type);
      if (!def) return;
      const block: Block = { id: nanoid(8), type, props: randomizeImages(type, { ...def.defaults }) };
      const pageId = get().currentPageId;
      mutate((p) => ({
        ...p,
        pages: p.pages.map((pg) => {
          if (pg.id !== pageId) return pg;
          const blocks = [...pg.blocks];
          const i = atIndex ?? blocks.length;
          blocks.splice(i, 0, block);
          return { ...pg, blocks };
        }),
      }));
      set({ selectedBlockId: block.id });
    },

    removeBlock: (id) => {
      const pageId = get().currentPageId;
      mutate((p) => ({
        ...p,
        pages: p.pages.map((pg) =>
          pg.id === pageId ? { ...pg, blocks: pg.blocks.filter((b) => b.id !== id) } : pg
        ),
      }));
      if (get().selectedBlockId === id) set({ selectedBlockId: null });
    },

    duplicateBlock: (id) => {
      const pageId = get().currentPageId;
      const newId = nanoid(8);
      mutate((p) => ({
        ...p,
        pages: p.pages.map((pg) => {
          if (pg.id !== pageId) return pg;
          const i = pg.blocks.findIndex((b) => b.id === id);
          if (i < 0) return pg;
          const clone: Block = { ...pg.blocks[i], id: newId, props: { ...pg.blocks[i].props } };
          const blocks = [...pg.blocks];
          blocks.splice(i + 1, 0, clone);
          return { ...pg, blocks };
        }),
      }));
      set({ selectedBlockId: newId });
    },

    moveBlock: (from, to) => {
      const pageId = get().currentPageId;
      mutate((p) => ({
        ...p,
        pages: p.pages.map((pg) => {
          if (pg.id !== pageId) return pg;
          const blocks = [...pg.blocks];
          if (from < 0 || from >= blocks.length || to < 0 || to >= blocks.length) return pg;
          const [m] = blocks.splice(from, 1);
          blocks.splice(to, 0, m);
          return { ...pg, blocks };
        }),
      }));
    },

    updateBlockProp: (id, key, value) => {
      const pageId = get().currentPageId;
      mutate((p) => ({
        ...p,
        pages: p.pages.map((pg) =>
          pg.id === pageId
            ? {
                ...pg,
                blocks: pg.blocks.map((b) =>
                  b.id === id ? { ...b, props: { ...b.props, [key]: value } } : b
                ),
              }
            : pg
        ),
      }));
    },

    clearBlockProps: (id, keys) => {
      const pageId = get().currentPageId;
      mutate((p) => ({
        ...p,
        pages: p.pages.map((pg) =>
          pg.id === pageId
            ? {
                ...pg,
                blocks: pg.blocks.map((b) => {
                  if (b.id !== id) return b;
                  const props = { ...b.props };
                  keys.forEach((k) => delete props[k]);
                  return { ...b, props };
                }),
              }
            : pg
        ),
      }));
    },

    undo: () => {
      set((s) => {
        if (!s.past.length) return {} as any;
        const prev = s.past[s.past.length - 1];
        const cur = s.projects.find((p) => p.id === prev.id);
        return {
          projects: s.projects.map((p) => (p.id === prev.id ? prev : p)),
          past: s.past.slice(0, -1),
          future: cur ? [...s.future, clone(cur)] : s.future,
          selectedBlockId: null,
          selectedChildId: null,
        };
      });
      persist();
    },

    redo: () => {
      set((s) => {
        if (!s.future.length) return {} as any;
        const next = s.future[s.future.length - 1];
        const cur = s.projects.find((p) => p.id === next.id);
        return {
          projects: s.projects.map((p) => (p.id === next.id ? next : p)),
          future: s.future.slice(0, -1),
          past: cur ? [...s.past, clone(cur)] : s.past,
          selectedBlockId: null,
          selectedChildId: null,
        };
      });
      persist();
    },

    addChild: (parentId, type) => {
      const def = getSection(type);
      if (!def) return;
      const pageId = get().currentPageId;
      // overlay children (on non-container sections) get a free x/y position (%)
      const parent = get().currentPage()?.blocks.find((b) => b.id === parentId);
      const parentDef = parent ? getSection(parent.type) : undefined;
      const overlayPos: Record<string, PropValue> = parentDef && !parentDef.slot ? { _x: 50, _y: 50 } : {};
      const child: Block = { id: nanoid(8), type, props: randomizeImages(type, { ...def.defaults, ...overlayPos }) };
      mutate((p) => ({
        ...p,
        pages: p.pages.map((pg) =>
          pg.id === pageId
            ? {
                ...pg,
                blocks: pg.blocks.map((b) =>
                  b.id === parentId ? { ...b, children: [...(b.children ?? []), child] } : b
                ),
              }
            : pg
        ),
      }));
      set({ selectedBlockId: parentId, selectedChildId: child.id });
    },

    removeChild: (parentId, childId) => {
      const pageId = get().currentPageId;
      mutate((p) => ({
        ...p,
        pages: p.pages.map((pg) =>
          pg.id === pageId
            ? {
                ...pg,
                blocks: pg.blocks.map((b) =>
                  b.id === parentId ? { ...b, children: (b.children ?? []).filter((c) => c.id !== childId) } : b
                ),
              }
            : pg
        ),
      }));
      if (get().selectedChildId === childId) set({ selectedChildId: null });
    },

    moveChild: (parentId, from, to) => {
      const pageId = get().currentPageId;
      mutate((p) => ({
        ...p,
        pages: p.pages.map((pg) =>
          pg.id === pageId
            ? {
                ...pg,
                blocks: pg.blocks.map((b) => {
                  if (b.id !== parentId) return b;
                  const kids = [...(b.children ?? [])];
                  if (from < 0 || to < 0 || from >= kids.length || to >= kids.length) return b;
                  const [m] = kids.splice(from, 1);
                  kids.splice(to, 0, m);
                  return { ...b, children: kids };
                }),
              }
            : pg
        ),
      }));
    },

    updateChildProp: (parentId, childId, key, value) => {
      const pageId = get().currentPageId;
      mutate((p) => ({
        ...p,
        pages: p.pages.map((pg) =>
          pg.id === pageId
            ? {
                ...pg,
                blocks: pg.blocks.map((b) =>
                  b.id === parentId
                    ? {
                        ...b,
                        children: (b.children ?? []).map((c) =>
                          c.id === childId ? { ...c, props: { ...c.props, [key]: value } } : c
                        ),
                      }
                    : b
                ),
              }
            : pg
        ),
      }));
    },

    updateScene: (patch) =>
      mutate((p) => ({ ...p, scene: { ...(p.scene ?? defaultScene()), ...patch } })),

    addPage: (name) => {
      const id = nanoid(6);
      const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      mutate((p) => ({
        ...p,
        pages: [...p.pages, { id, name, slug, blocks: [] }],
      }));
      set({ currentPageId: id, selectedBlockId: null });
    },

    removePage: (id) => {
      mutate((p) => {
        if (p.pages.length <= 1) return p;
        return { ...p, pages: p.pages.filter((pg) => pg.id !== id) };
      });
      const p = get().current();
      if (p && get().currentPageId === id) set({ currentPageId: p.pages[0].id });
    },

    updateTheme: (patch) => mutate((p) => ({ ...p, theme: { ...p.theme, ...patch } })),
    setThemeMode: (mode) => {
      const preset = THEME_PRESETS[mode];
      // swap background/foreground/muted; keep the user's chosen primary
      mutate((p) => ({
        ...p,
        theme: { ...p.theme, background: preset.background, foreground: preset.foreground, muted: preset.muted },
      }));
    },
    updateEffects: (patch) => mutate((p) => ({ ...p, effects: { ...p.effects, ...patch } })),
    updateThemeToggle: (patch) => mutate((p) => ({ ...p, themeToggle: { ...defaultThemeToggle(), ...p.themeToggle, ...patch } })),
    resetThemeToggle: () => mutate((p) => ({ ...p, themeToggle: defaultThemeToggle() })),
    setSeamless: (on) => mutate((p) => ({ ...p, seamless: on })),
    updateScrollStory: (patch) => mutate((p) => ({ ...p, scrollStory: { ...defaultScrollStory(), ...p.scrollStory, ...patch } })),
  };
});
