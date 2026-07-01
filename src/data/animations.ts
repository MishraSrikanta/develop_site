/**
 * Animation + interaction registry.
 * The same variant data drives the live editor (Framer Motion), the View-mode
 * playback, and the exported <Motion/> component (the object below is inlined
 * into the generated code), so what you preview is exactly what ships.
 */

export interface AnimVariant {
  label: string;
  initial: Record<string, any>;
  animate: Record<string, any>;
}

export const ANIM_VARIANTS: Record<string, AnimVariant> = {
  fade: { label: "Fade", initial: { opacity: 0 }, animate: { opacity: 1 } },
  "fade-up": { label: "Fade Up", initial: { opacity: 0, y: 48 }, animate: { opacity: 1, y: 0 } },
  "fade-down": { label: "Fade Down", initial: { opacity: 0, y: -48 }, animate: { opacity: 1, y: 0 } },
  "slide-left": { label: "Slide Left", initial: { opacity: 0, x: 64 }, animate: { opacity: 1, x: 0 } },
  "slide-right": { label: "Slide Right", initial: { opacity: 0, x: -64 }, animate: { opacity: 1, x: 0 } },
  "zoom-in": { label: "Zoom In", initial: { opacity: 0, scale: 0.85 }, animate: { opacity: 1, scale: 1 } },
  "zoom-out": { label: "Zoom Out", initial: { opacity: 0, scale: 1.15 }, animate: { opacity: 1, scale: 1 } },
  "blur-in": { label: "Blur Reveal", initial: { opacity: 0, filter: "blur(14px)" }, animate: { opacity: 1, filter: "blur(0px)" } },
  "rotate-in": { label: "Rotate In", initial: { opacity: 0, rotate: -8, scale: 0.95 }, animate: { opacity: 1, rotate: 0, scale: 1 } },
  "flip-up": { label: "Flip Up", initial: { opacity: 0, rotateX: 50 }, animate: { opacity: 1, rotateX: 0 } },
  "flip-down": { label: "Flip Down", initial: { opacity: 0, rotateX: -50 }, animate: { opacity: 1, rotateX: 0 } },
  "skew-in": { label: "Skew In", initial: { opacity: 0, skewX: 12, x: 40 }, animate: { opacity: 1, skewX: 0, x: 0 } },
  "roll-in": { label: "Roll In", initial: { opacity: 0, rotate: -90, x: -60 }, animate: { opacity: 1, rotate: 0, x: 0 } },
  "swing-in": { label: "Swing In", initial: { opacity: 0, rotate: 7, y: -34 }, animate: { opacity: 1, rotate: 0, y: 0 } },
  expand: { label: "Expand", initial: { opacity: 0, scaleX: 0.6 }, animate: { opacity: 1, scaleX: 1 } },
  "blur-up": { label: "Blur Up", initial: { opacity: 0, y: 40, filter: "blur(12px)" }, animate: { opacity: 1, y: 0, filter: "blur(0px)" } },
};

export const HOVER_VARIANTS: Record<string, { label: string; props: Record<string, any> }> = {
  lift: { label: "Lift", props: { y: -8 } },
  zoom: { label: "Zoom", props: { scale: 1.05 } },
  "zoom-sm": { label: "Zoom (subtle)", props: { scale: 1.02 } },
  glow: { label: "Glow", props: { boxShadow: "0 24px 70px -12px rgba(99,102,241,0.65)" } },
  tilt: { label: "Tilt", props: { rotate: 2, scale: 1.03 } },
  "tilt-3d": { label: "Tilt 3D", props: { rotateX: 8, rotateY: -8, scale: 1.03 } },
  rotate: { label: "Rotate", props: { rotate: 4 } },
  "push-down": { label: "Push", props: { y: 4, scale: 0.98 } },
  expand: { label: "Expand", props: { scale: 1.08 } },
  float: { label: "Float", props: { y: -12 } },
  shrink: { label: "Shrink", props: { scale: 0.96 } },
};

/** Scroll-driven behaviours. "scrub-*" are 2-way (animate down AND back up). */
export const SCROLL_LIST = [
  { id: "", label: "Reveal once (default)" },
  { id: "replay", label: "Replay every time" },
  { id: "parallax", label: "Parallax drift (2-way)" },
  { id: "scrub-fade", label: "Scrub fade (2-way)" },
  { id: "scrub-zoom", label: "Scrub zoom (2-way)" },
  { id: "scrub-rotate", label: "Scrub rotate (2-way)" },
  { id: "scrub-x", label: "Scrub slide-X (2-way)" },
];

export const ANIMATION_LIST = Object.entries(ANIM_VARIANTS).map(([id, v]) => ({ id, label: v.label }));
export const HOVER_LIST = Object.entries(HOVER_VARIANTS).map(([id, v]) => ({ id, label: v.label }));

/* reserved prop keys used to attach motion to any block */
export const ANIM_KEY = "_anim";
export const ANIM_DUR = "_animDur";
export const ANIM_DELAY = "_animDelay";
export const HOVER_KEY = "_hover";
export const HOVER_DUR = "_hoverDur";
export const SCROLL_KEY = "_scroll";

export function readMotion(props: Record<string, any>) {
  return {
    anim: (props[ANIM_KEY] as string) || "",
    dur: typeof props[ANIM_DUR] === "number" ? props[ANIM_DUR] : 0.6,
    delay: typeof props[ANIM_DELAY] === "number" ? props[ANIM_DELAY] : 0,
    hover: (props[HOVER_KEY] as string) || "",
    hoverDur: typeof props[HOVER_DUR] === "number" ? props[HOVER_DUR] : 0.25,
    scroll: (props[SCROLL_KEY] as string) || "",
  };
}
