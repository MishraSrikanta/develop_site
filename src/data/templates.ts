import type { SiteMode } from "@/types";

export interface TemplateMeta {
  id: string;
  name: string;
  mode: SiteMode;
  tag: string;
  gradient: string;
  blocks: string[]; // section types composed when chosen
  theme?: { primary?: string; style?: string };
}

/** Starter templates shown on the dashboard. Each composes registry sections. */
export const TEMPLATES: TemplateMeta[] = [
  {
    id: "saas",
    name: "SaaS Launch",
    mode: "2d",
    tag: "Marketing",
    gradient: "linear-gradient(135deg,#6d5efc,#a855f7)",
    blocks: ["navbar", "hero-center", "logos", "features-grid", "stats", "pricing", "testimonials", "faq", "cta", "footer"],
    theme: { primary: "#6d5efc", style: "glassmorphism" },
  },
  {
    id: "portfolio",
    name: "Portfolio",
    mode: "2d",
    tag: "Personal",
    gradient: "linear-gradient(135deg,#27e8c8,#3b82f6)",
    blocks: ["navbar", "hero-split", "gallery", "team", "contact", "footer"],
    theme: { primary: "#27e8c8", style: "minimal" },
  },
  {
    id: "agency",
    name: "Studio / Agency",
    mode: "2d",
    tag: "Business",
    gradient: "linear-gradient(135deg,#f59e0b,#ef4444)",
    blocks: ["navbar", "hero-center", "features-grid", "stats", "gallery", "testimonials", "cta", "footer"],
    theme: { primary: "#f59e0b", style: "luxury" },
  },
  {
    id: "immersive",
    name: "Immersive 3D",
    mode: "3d",
    tag: "WebGL",
    gradient: "linear-gradient(135deg,#06b6d4,#6d5efc)",
    blocks: ["navbar", "hero-3d", "stats", "features-grid", "gallery", "cta", "footer"],
    theme: { primary: "#06b6d4", style: "cyberpunk" },
  },
  {
    id: "startup",
    name: "Startup Pitch",
    mode: "2d",
    tag: "Marketing",
    gradient: "linear-gradient(135deg,#ec4899,#8b5cf6)",
    blocks: ["navbar", "hero-split", "logos", "features-grid", "pricing", "cta", "footer"],
    theme: { primary: "#ec4899", style: "aurora" },
  },
  {
    id: "blank",
    name: "Blank Canvas",
    mode: "2d",
    tag: "Scratch",
    gradient: "linear-gradient(135deg,#334155,#0f172a)",
    blocks: ["navbar", "footer"],
  },
];
