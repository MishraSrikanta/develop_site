import type { ThemeTokens } from "@/types";

export interface SiteTheme {
  id: string;
  name: string;
  group: "Modern" | "Creative" | "Realistic";
  tokens: ThemeTokens;
}

/** Curated, hand-tuned theme presets applied to the *created site* (not the app). */
export const SITE_THEMES: SiteTheme[] = [
  /* ---- Modern ---- */
  { id: "midnight", name: "Midnight Indigo", group: "Modern", tokens: { background: "#0a0a0c", foreground: "#f4f4f5", muted: "#8b8b94", primary: "#6366f1", radius: 14, font: "Inter", style: "minimal" } },
  { id: "snow", name: "Snow", group: "Modern", tokens: { background: "#ffffff", foreground: "#0e0e11", muted: "#5b5b66", primary: "#4f46e5", radius: 12, font: "Inter", style: "minimal" } },
  { id: "graphite", name: "Graphite", group: "Modern", tokens: { background: "#101317", foreground: "#eef1f5", muted: "#8a91a0", primary: "#22d3ee", radius: 10, font: "Space Grotesk", style: "minimal" } },
  { id: "porcelain", name: "Porcelain", group: "Modern", tokens: { background: "#f7f7f5", foreground: "#16160f", muted: "#6b6b63", primary: "#111111", radius: 8, font: "Outfit", style: "minimal" } },

  /* ---- Creative ---- */
  { id: "sunset", name: "Sunset Glow", group: "Creative", tokens: { background: "#120a14", foreground: "#fdeef2", muted: "#c39bb0", primary: "#fb7185", radius: 22, font: "Poppins", style: "aurora" } },
  { id: "citrus", name: "Citrus Pop", group: "Creative", tokens: { background: "#fffdf5", foreground: "#1b1a14", muted: "#6b6750", primary: "#f59e0b", radius: 18, font: "Outfit", style: "clay" } },
  { id: "cyber", name: "Neon Cyber", group: "Creative", tokens: { background: "#06070f", foreground: "#e7faff", muted: "#6fa8b5", primary: "#22d3ee", radius: 6, font: "Space Grotesk", style: "cyberpunk" } },
  { id: "grape", name: "Grape Soda", group: "Creative", tokens: { background: "#160d1f", foreground: "#f3e9ff", muted: "#a98fc0", primary: "#a855f7", radius: 24, font: "Sora", style: "aurora" } },

  /* ---- Realistic ---- */
  { id: "editorial", name: "Editorial", group: "Realistic", tokens: { background: "#faf9f7", foreground: "#1c1b19", muted: "#6e6a63", primary: "#b45309", radius: 4, font: "Playfair Display", style: "luxury" } },
  { id: "slate-pro", name: "Slate Pro", group: "Realistic", tokens: { background: "#f4f5f7", foreground: "#0f172a", muted: "#64748b", primary: "#2563eb", radius: 10, font: "Inter", style: "minimal" } },
  { id: "forest", name: "Forest", group: "Realistic", tokens: { background: "#0b1210", foreground: "#eafff4", muted: "#84a594", primary: "#10b981", radius: 14, font: "Manrope", style: "minimal" } },
  { id: "sand", name: "Sand", group: "Realistic", tokens: { background: "#f5f1ea", foreground: "#2a241c", muted: "#7a7264", primary: "#9a6b3f", radius: 12, font: "DM Sans", style: "luxury" } },
];

export const SITE_THEME_GROUPS = ["Modern", "Creative", "Realistic"] as const;
