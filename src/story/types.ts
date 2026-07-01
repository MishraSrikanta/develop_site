/**
 * Create 3D Storytelling — fully isolated module.
 * Nothing here imports from the 2D/3D builder (src/data, src/store, src/lib).
 */

export interface CameraKey {
  px: number; py: number; pz: number; // position
  tx: number; ty: number; tz: number; // lookAt target
  fov: number;
}

export type OverlayAlign = "left" | "center" | "right";

export interface StoryOverlay {
  heading: string;
  text: string;
  cta: string;
  align: OverlayAlign;
  glass: boolean; // glassmorphism card
}

export interface StorySection {
  id: string;
  name: string;
  camera: CameraKey;
  overlay: StoryOverlay;
  ease: string; // linear | ease | easeIn | easeOut | easeInOut
  elements: StoryEl[]; // extra positioned HTML overlay elements
  dur: number; // scroll weight (relative duration of this section's scroll)
  transition: string; // none | fade | dark | light — visual transition into this section
}

export type LightType = "ambient" | "directional" | "point" | "spot" | "hemisphere" | "rectarea";

export interface SceneLight {
  id: string;
  name: string;
  type: LightType;
  color: string;
  color2: string; // hemisphere ground color
  intensity: number;
  px: number; py: number; pz: number;
  tx: number; ty: number; tz: number; // target (directional/spot)
  distance: number;
  angle: number; // spot
  penumbra: number; // spot
  width: number; height: number; // rect area
}

export type ObjShape = "box" | "sphere" | "torus" | "torusKnot" | "cone" | "cylinder" | "plane" | "icosahedron" | "model";
export type ObjShading = "standard" | "metal" | "glass" | "wireframe" | "normal" | "toon" | "emissive" | "custom" | "mirror";

export interface SceneObject {
  id: string;
  name: string;
  shape: ObjShape;
  modelUrl?: string; // .glb/.gltf when shape = "model"
  assetId?: string; // local-imported model (resolved from the asset store)
  shading: ObjShading;
  color: string;
  /* custom shader (shading = "custom") — same format as the 2D builder */
  shaderCode?: string;
  colorA?: string;
  colorB?: string;
  px: number; py: number; pz: number;
  rx: number; ry: number; rz: number;
  scale: number;
  scaleX?: number; scaleY?: number; scaleZ?: number; // per-axis multipliers (default 1) — for walls, roads, buildings…
  metalness: number;
  roughness: number;
  spin: number; // auto-spin speed
  float: boolean;
}

export type BackgroundType = "gradient" | "stars" | "space" | "aurora" | "fog" | "solid" | "shader" | "image" | "hdri";

export interface StoryBackground {
  type: BackgroundType;
  colorA: string;
  colorB: string;
  fog: boolean;
  fogColor: string;
  /* shader background */
  shaderPreset: string; // aurora | plasma | waves | mesh
  useCustomShader: boolean;
  shaderCode: string;
  /* image / hdri */
  image: string; // url
  hdri: string; // drei preset name
  /* a global imported scene/model dropped into the world */
  worldModel: string; // .glb/.gltf url
}

export type StoryElType = "heading" | "text" | "image" | "button" | "marquee" | "stat" | "gallery" | "divider";

export interface StoryEl {
  id: string;
  type: StoryElType;
  x: number; // % across the section
  y: number; // % down the section
  text: string;
  src: string; // for image
  size: string; // text size token / image width px
  color: string;
  // optional styling (dropdown-driven) — all default sensibly when absent
  font?: string;       // font family key: sans|serif|mono|rounded|display
  weight?: string;     // "300".."800"
  italic?: boolean;
  transform?: string;  // none|uppercase|capitalize|lowercase
  align?: "left" | "center" | "right";
  design?: string;     // text: plain|shadow|gradient|outline|glow|underline|badge — button: solid|outline|ghost|gradient|glow|3d|sharp|minimal
  href?: string;       // button click reference (link)
  newTab?: boolean;    // open href in a new tab
  // animation
  anim?: string;       // see EL_ANIMS in anim.ts
  animSpeed?: number;  // duration multiplier (1 = default)
  // composite-element data (marquee / gallery / stat / divider)
  items?: string;      // newline- or comma-separated list (marquee labels, gallery image URLs)
  variant?: string;    // gallery: grid|masonry|strip — marquee: ltr|rtl — divider: line|dots|gradient
  blurEdges?: boolean; // marquee edge fade
  value?: number;      // stat target number
  suffix?: string;     // stat suffix (%, +, k …)
  label?: string;      // stat caption / generic sub-label
  boxW?: number;       // wrapper width as % of the section (marquee/gallery)
}

export interface StoryProject {
  id: string;
  name: string;
  background: StoryBackground;
  objects: SceneObject[];
  lights: SceneLight[];
  sections: StorySection[];
  ambient: number; // ambient light intensity
  keyLight: number; // directional light intensity
  orbit: boolean; // optional free-look OrbitControls (disables the scroll camera)
  scrollProgress?: boolean; // show a top scroll-progress bar
  cursor?: string; // "none" | "spotlight" — custom cursor effect
  createdAt: number;
  updatedAt: number;
}
