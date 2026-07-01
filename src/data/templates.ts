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
    id: "archive",
    name: "Fashion Archive",
    mode: "2d",
    tag: "Editorial",
    gradient: "linear-gradient(135deg,#0a0a0a,#3a3a3a)",
    blocks: ["video-hero", "scatter-gallery", "logos-marquee", "footer"],
    theme: { primary: "#ffffff", style: "minimal" },
  },
  {
    id: "studio",
    name: "Creative Studio",
    mode: "2d",
    tag: "Portfolio",
    gradient: "linear-gradient(135deg,#E4E4E4,#75C5DE)",
    blocks: ["spotlight-hero", "scatter-gallery", "features-grid", "cta", "footer"],
    theme: { primary: "#75C5DE", style: "minimal" },
  },
  {
    id: "clinic",
    name: "Dental Clinic",
    mode: "2d",
    tag: "Local Business",
    gradient: "linear-gradient(135deg,#f5f5f4,#111111)",
    blocks: ["navbar", "bento-mosaic", "features-grid", "stats", "cta", "footer"],
    theme: { primary: "#111111", style: "minimal" },
  },
  {
    id: "toonstore",
    name: "Toon Store",
    mode: "2d",
    tag: "Product",
    gradient: "linear-gradient(135deg,#F4845F,#6EB5FF)",
    blocks: ["toonhub-hero", "testimonial-spotlight", "contact-band", "footer-mega"],
    theme: { primary: "#111111", style: "clay" },
  },
  {
    id: "talent",
    name: "Talent Platform",
    mode: "2d",
    tag: "Marketing",
    gradient: "linear-gradient(135deg,#A068FF,#060218)",
    blocks: ["orbit-hero", "logos-marquee", "features-grid", "testimonial-spotlight", "contact-band", "footer-mega"],
    theme: { primary: "#A068FF", style: "cyberpunk" },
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
