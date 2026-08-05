/**
 * Core domain model for Create Site.
 * A Project contains Pages; a Page contains an ordered list of Blocks.
 * A Block is an instance of a registered section/component "type" plus its props.
 */

export type SiteMode = "2d" | "3d";

export type DeviceId =
  | "desktop"
  | "laptop"
  | "tablet"
  | "mobile";

export type Orientation = "portrait" | "landscape";

export type PropValue = string | number | boolean;

export interface Block {
  /** unique instance id */
  id: string;
  /** key into the section registry */
  type: string;
  /** editable property values, validated against the type's schema */
  props: Record<string, PropValue>;
  /** nested blocks — used by container/slot sections (Div builder, overlays) */
  children?: Block[];
}

export interface Page {
  id: string;
  name: string;
  /** url slug, "" = home ("/") */
  slug: string;
  blocks: Block[];
}

export interface ThemeTokens {
  primary: string;
  background: string;
  foreground: string;
  muted: string;
  radius: number;
  font: string;
  style: string; // glassmorphism | minimal | cyberpunk | ...
}

/** Page-wide 3D / shader backdrop rendered behind every section. */
export interface SceneConfig {
  type: "none" | "object" | "particles" | "shader" | "image";
  shape: string; // box | sphere | torus | torusKnot | cone | icosahedron
  shading: string; // standard | metal | glass | wireframe | normal | toon
  color: string;
  interaction: string; // none | orbit | pointer | scroll
  preset: string; // shader preset id
  count: number; // particle count
  opacity: number;
  image?: string; // url when type = "image"
}

/** Scroll-storytelling engine applied to the whole page. */
export interface ScrollStoryConfig {
  enabled: boolean;
  mode: "vertical" | "horizontal" | "snap"; // how the story unfolds
  progress: boolean; // show a scroll progress bar
}

/** Site-wide dark/light toggle button rendered over the hero. */
export interface ThemeToggleConfig {
  enabled: boolean;
  position: "tl" | "tr" | "bl" | "br"; // corner
  defaultMode: "light" | "dark"; // initial site mode
}

export interface Project {
  id: string;
  name: string;
  /** short tagline shown on the dashboard card */
  heading?: string;
  /** cover/thumbnail image url shown on the dashboard card */
  image?: string;
  mode: SiteMode;
  /** marks a management/SaaS app project (login + after-login pages, curated library) */
  kind?: "saas";
  pages: Page[];
  theme: ThemeTokens;
  /** site-wide effects toggled in the builder */
  effects: {
    cursor: string; // none | dot | glow | ring | trail | spotlight | magnetic
    background: string; // none | aurora | particles | mesh | noise | shader | image | grid
    scroll: string; // native | smooth-lenis
    bgImage?: string; // url when background = "image"
  };
  /** page-level 3D/shader background (behind all sections) */
  scene?: SceneConfig;
  /** site-wide dark/light toggle button (over the hero) */
  themeToggle?: ThemeToggleConfig;
  /** merge sections into one seamless page — hides per-section hover boundaries */
  seamless?: boolean;
  /** scroll-storytelling engine (mode + progress bar) */
  scrollStory?: ScrollStoryConfig;
  /** project-wide asset library (images/videos) usable in any image field */
  assets?: ProjectAsset[];
  createdAt: number;
  updatedAt: number;
}

export interface ProjectAsset {
  id: string;
  name: string;
  kind: "image" | "video" | "other";
  /** external URL, local/public path, or a data: URL (uploaded file) */
  url: string;
}

/* ---------- Section registry types ---------- */

export type FieldType =
  | "text"
  | "textarea"
  | "color"
  | "number"
  | "range"
  | "select"
  | "boolean"
  | "image"
  | "url"
  | "list";

export interface FieldDef {
  key: string;
  label: string;
  type: FieldType;
  options?: { label: string; value: string }[];
  min?: number;
  max?: number;
  step?: number;
  group?: string; // group fields in the properties panel
  placeholder?: string;
  /* for type "list": repeatable items, each split into named parts */
  itemSep?: string; // separator between items (default "|")
  partSep?: string; // separator between parts of an item (default "::")
  parts?: { key: string; label: string; multiline?: boolean }[];
}

export interface NavItem {
  id: string; // anchor id (e.g. "sec-ab12cd")
  label: string;
}

export interface SectionDef {
  type: string;
  name: string;
  category: string;
  /** optional second-level grouping within a category (e.g. Hero → "3D", "Rain") */
  subcategory?: string;
  /** show in the curated library for SaaS/management-app projects */
  saas?: boolean;
  /** short tag shown in the library card */
  blurb: string;
  mode?: SiteMode | "any";
  /** can host nested children (renders the `slot` node/string) */
  slot?: boolean;
  /** appears in the child-element palette rather than the section library */
  childOnly?: boolean;
  defaults: Record<string, PropValue>;
  fields: FieldDef[];
  /** live preview component used inside the builder canvas */
  Preview: React.FC<{ props: Record<string, PropValue>; theme: ThemeTokens; slot?: React.ReactNode; nav?: NavItem[]; play?: boolean }>;
  /**
   * Emits the exported React/TSX source for this block instance.
   * `slot` is the already-rendered children JSX string for slot sections.
   * `nav` is the computed list of section anchors (for navbars).
   */
  emit: (props: Record<string, PropValue>, theme: ThemeTokens, slot?: string, nav?: NavItem[]) => string;
}
