import { nanoid } from "nanoid";
import type { StorySection, StoryEl, CameraKey } from "./types";

const cam = (px: number, py: number, pz: number, fov = 50): CameraKey => ({ px, py, pz, tx: 0, ty: 0, tz: 0, fov });

/** Build one overlay element with sensible defaults. */
function el(e: Partial<StoryEl>): StoryEl {
  return { id: nanoid(6), type: "text", x: 50, y: 50, text: "", src: "", size: "md", color: "#ffffff", align: "center", ...e } as StoryEl;
}

const PHOTO = (s: string) => `https://images.unsplash.com/${s}?auto=format&fit=crop&q=80&w=600&h=600`;
const SAMPLE_PICS = [
  PHOTO("photo-1506744038136-46273834b3fb"), PHOTO("photo-1519681393784-d120267933ba"),
  PHOTO("photo-1469474968028-56623f02e42e"), PHOTO("photo-1470071459604-3b5ec3a7fe05"),
  PHOTO("photo-1500534314209-a25ddb2bd429"), PHOTO("photo-1441974231531-c6227db76b6e"),
].join("\n");

interface Template {
  id: string;
  label: string;
  group: string;
  build: () => Pick<StorySection, "name" | "overlay" | "elements" | "camera">;
}

const overlayOff = { heading: "", text: "", cta: "", align: "center" as const, glass: false };

export const SECTION_TEMPLATES: Template[] = [
  {
    id: "hero", label: "Hero", group: "Hero",
    build: () => ({
      name: "Hero", camera: cam(0, 0, 8, 50), overlay: overlayOff,
      elements: [
        el({ type: "heading", text: "Build the impossible", x: 50, y: 38, size: "6xl", weight: "800", design: "gradient", color: "#7d5bff", anim: "letters" }),
        el({ type: "text", text: "A cinematic, scroll-driven experience — designed in the browser, exported to Next.js.", x: 50, y: 54, size: "xl", anim: "rise" }),
        el({ type: "button", text: "Get started", x: 50, y: 66, color: "#6366f1", design: "glow", anim: "zoom", href: "#" }),
      ],
    }),
  },
  {
    id: "hero-float", label: "Hero — Floating", group: "Hero",
    build: () => ({
      name: "Hero", camera: cam(0, 0, 8, 50), overlay: overlayOff,
      elements: [
        el({ type: "heading", text: "Float into focus", x: 50, y: 44, size: "5xl", weight: "700", design: "glow", color: "#22d3ee", anim: "float" }),
        el({ type: "text", text: "Objects drift, the camera breathes, the story unfolds.", x: 50, y: 58, size: "lg", anim: "blur" }),
      ],
    }),
  },
  {
    id: "clients", label: "Clients / Logos Marquee", group: "Social proof",
    build: () => ({
      name: "Clients", camera: cam(2, 0, 7, 50), overlay: overlayOff,
      elements: [
        el({ type: "heading", text: "Trusted by teams everywhere", x: 50, y: 30, size: "2xl", weight: "600", anim: "rise" }),
        el({ type: "marquee", text: "", items: "OpenAI, Google, Apple, Tesla, Microsoft, Nvidia, Adobe, Stripe, Figma, Vercel", x: 50, y: 52, boxW: 92, blurEdges: true, variant: "ltr", size: "xl", weight: "700", color: "#cbd5e1" }),
      ],
    }),
  },
  {
    id: "features", label: "Features (3-up)", group: "Content",
    build: () => ({
      name: "Features", camera: cam(-3, 1, 6, 52), overlay: overlayOff,
      elements: [
        el({ type: "heading", text: "Everything you need", x: 50, y: 20, size: "3xl", weight: "700", anim: "rise" }),
        el({ type: "heading", text: "⚡ Fast", x: 22, y: 50, size: "xl", design: "badge", anim: "rise" }),
        el({ type: "text", text: "GPU-accelerated WebGL that stays smooth at 60fps.", x: 22, y: 62, size: "md", boxW: 26, anim: "fade" }),
        el({ type: "heading", text: "🎬 Cinematic", x: 50, y: 50, size: "xl", design: "badge", anim: "rise" }),
        el({ type: "text", text: "Keyframe the camera through your world.", x: 50, y: 62, size: "md", boxW: 26, anim: "fade" }),
        el({ type: "heading", text: "🚀 Deployable", x: 78, y: 50, size: "xl", design: "badge", anim: "rise" }),
        el({ type: "text", text: "Export a production-ready Next.js app.", x: 78, y: 62, size: "md", boxW: 26, anim: "fade" }),
      ],
    }),
  },
  {
    id: "stats", label: "Statistics", group: "Content",
    build: () => ({
      name: "Stats", camera: cam(0, 2, 7, 55), overlay: overlayOff,
      elements: [
        el({ type: "heading", text: "By the numbers", x: 50, y: 22, size: "3xl", weight: "700", anim: "rise" }),
        el({ type: "stat", text: "", value: 120, suffix: "k+", label: "Active users", x: 25, y: 55, color: "#7d5bff", anim: "zoom" }),
        el({ type: "stat", text: "", value: 99, suffix: "%", label: "Uptime", x: 50, y: 55, color: "#22d3ee", anim: "zoom" }),
        el({ type: "stat", text: "", value: 40, suffix: "ms", label: "Avg latency", x: 75, y: 55, color: "#34d399", anim: "zoom" }),
      ],
    }),
  },
  {
    id: "timeline", label: "Timeline", group: "Content",
    build: () => ({
      name: "Timeline", camera: cam(3, 1, 6, 50), overlay: overlayOff,
      elements: [
        el({ type: "heading", text: "Our journey", x: 50, y: 16, size: "3xl", weight: "700", anim: "rise" }),
        el({ type: "heading", text: "2021 — Founded", x: 50, y: 38, size: "lg", design: "badge", align: "left", anim: "left" }),
        el({ type: "heading", text: "2023 — 1M users", x: 50, y: 54, size: "lg", design: "badge", align: "left", anim: "left" }),
        el({ type: "heading", text: "2025 — Going 3D", x: 50, y: 70, size: "lg", design: "badge", align: "left", anim: "left" }),
      ],
    }),
  },
  {
    id: "testimonial", label: "Testimonial", group: "Social proof",
    build: () => ({
      name: "Testimonial", camera: cam(-2, 0, 6, 48), overlay: overlayOff,
      elements: [
        el({ type: "text", text: "“This is the most beautiful builder I have ever shipped with.”", x: 50, y: 44, size: "3xl", weight: "500", font: "serif", italic: true, boxW: 70, anim: "blur" }),
        el({ type: "text", text: "— Alex Rivera, CTO at Vertex", x: 50, y: 64, size: "md", color: "#94a3b8", anim: "fade" }),
      ],
    }),
  },
  {
    id: "pricing", label: "Pricing", group: "Content",
    build: () => ({
      name: "Pricing", camera: cam(0, 1, 7, 52), overlay: overlayOff,
      elements: [
        el({ type: "heading", text: "Simple pricing", x: 50, y: 18, size: "3xl", weight: "700", anim: "rise" }),
        el({ type: "heading", text: "Starter — $0", x: 25, y: 48, size: "xl", design: "badge", anim: "rise" }),
        el({ type: "button", text: "Choose", x: 25, y: 62, size: "sm", design: "outline", anim: "fade" }),
        el({ type: "heading", text: "Pro — $29", x: 50, y: 46, size: "2xl", design: "glow", color: "#7d5bff", anim: "rise" }),
        el({ type: "button", text: "Choose", x: 50, y: 62, size: "sm", design: "glow", color: "#7d5bff", anim: "fade" }),
        el({ type: "heading", text: "Team — $99", x: 75, y: 48, size: "xl", design: "badge", anim: "rise" }),
        el({ type: "button", text: "Choose", x: 75, y: 62, size: "sm", design: "outline", anim: "fade" }),
      ],
    }),
  },
  {
    id: "faq", label: "FAQ", group: "Content",
    build: () => ({
      name: "FAQ", camera: cam(2, 0, 6, 50), overlay: overlayOff,
      elements: [
        el({ type: "heading", text: "Questions", x: 50, y: 18, size: "3xl", weight: "700", anim: "rise" }),
        el({ type: "heading", text: "Is it really export-ready?", x: 50, y: 42, size: "lg", align: "left", boxW: 60, anim: "left" }),
        el({ type: "text", text: "Yes — you download a complete Next.js project that runs anywhere.", x: 50, y: 50, size: "md", align: "left", color: "#94a3b8", boxW: 60, anim: "fade" }),
        el({ type: "heading", text: "Do I need to code?", x: 50, y: 64, size: "lg", align: "left", boxW: 60, anim: "left" }),
        el({ type: "text", text: "No — design visually, then export clean code.", x: 50, y: 72, size: "md", align: "left", color: "#94a3b8", boxW: 60, anim: "fade" }),
      ],
    }),
  },
  {
    id: "team", label: "Team", group: "Content",
    build: () => ({
      name: "Team", camera: cam(0, 1, 7, 52), overlay: overlayOff,
      elements: [
        el({ type: "heading", text: "Meet the team", x: 50, y: 18, size: "3xl", weight: "700", anim: "rise" }),
        el({ type: "gallery", text: "", items: SAMPLE_PICS, variant: "grid", boxW: 70, x: 50, y: 58, anim: "fade" }),
      ],
    }),
  },
  {
    id: "gallery", label: "Gallery", group: "Gallery",
    build: () => ({
      name: "Gallery", camera: cam(-3, 0, 6, 50), overlay: overlayOff,
      elements: [
        el({ type: "heading", text: "Selected work", x: 50, y: 14, size: "3xl", weight: "700", anim: "rise" }),
        el({ type: "gallery", text: "", items: SAMPLE_PICS, variant: "masonry", boxW: 78, x: 50, y: 58, anim: "fade" }),
      ],
    }),
  },
  {
    id: "cta", label: "Call to action", group: "Hero",
    build: () => ({
      name: "CTA", camera: cam(0, 3, 10, 58), overlay: overlayOff,
      elements: [
        el({ type: "heading", text: "Ready to ship?", x: 50, y: 42, size: "5xl", weight: "800", design: "gradient", color: "#22d3ee", anim: "rise" }),
        el({ type: "button", text: "Start building", x: 50, y: 58, color: "#6366f1", design: "glow", anim: "pulse", href: "#" }),
      ],
    }),
  },
  {
    id: "footer", label: "Footer", group: "Content",
    build: () => ({
      name: "Footer", camera: cam(0, 5, 13, 60), overlay: overlayOff,
      elements: [
        el({ type: "heading", text: "Create Site", x: 50, y: 40, size: "xl", weight: "700", anim: "fade" }),
        el({ type: "text", text: "© 2026 — Built with WebGL. All rights reserved.", x: 50, y: 52, size: "sm", color: "#64748b", anim: "fade" }),
        el({ type: "divider", text: "", variant: "gradient", boxW: 40, x: 50, y: 46 }),
      ],
    }),
  },
];

export function buildTemplateSection(id: string): StorySection | null {
  const t = SECTION_TEMPLATES.find((x) => x.id === id);
  if (!t) return null;
  const part = t.build();
  return { id: nanoid(6), ease: "easeInOut", dur: 1, transition: "fade", ...part };
}
