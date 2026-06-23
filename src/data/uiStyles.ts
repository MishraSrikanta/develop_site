/**
 * UI style "skins" applied to a section (whole site via theme.style, or per
 * component via the block's `_style` override). The same treatment powers the
 * live editor, View mode, and the exported <StyleWrap/> component.
 */
export const UI_STYLES = [
  "inherit",
  "minimal",
  "glassmorphism",
  "aurora",
  "cyberpunk",
  "neo-brutalism",
  "clay",
  "luxury",
  "glow",
];

export type OverlayKind = "none" | "aurora" | "scanline" | "glass";

export interface StyleTreatment {
  wrap: Record<string, string | number>;
  overlay: OverlayKind;
}

/** "passthrough" styles render the section unchanged. */
export function isPlainStyle(style: string): boolean {
  return !style || style === "inherit" || style === "minimal" || style === "dark" || style === "light";
}

export function styleTreatment(style: string, primary: string, foreground: string): StyleTreatment {
  switch (style) {
    case "glassmorphism":
      return { wrap: { borderRadius: 18, border: `1px solid ${foreground}1f`, background: `${foreground}0a`, backdropFilter: "blur(10px)", overflow: "hidden" }, overlay: "glass" };
    case "aurora":
      return { wrap: { borderRadius: 18, overflow: "hidden" }, overlay: "aurora" };
    case "cyberpunk":
      return { wrap: { border: `1px solid ${primary}`, boxShadow: `0 0 0 1px ${primary}55, 0 0 34px -6px ${primary}, inset 0 0 34px -20px ${primary}`, borderRadius: 6, overflow: "hidden" }, overlay: "scanline" };
    case "neo-brutalism":
      return { wrap: { border: `3px solid ${foreground}`, boxShadow: `10px 10px 0 0 ${foreground}`, borderRadius: 0, marginBottom: 14 }, overlay: "none" };
    case "clay":
      return { wrap: { borderRadius: 28, boxShadow: `inset 0 -10px 20px ${foreground}14, 0 22px 55px -18px ${foreground}66`, overflow: "hidden" }, overlay: "none" };
    case "luxury":
      return { wrap: { fontFamily: '"Playfair Display", Georgia, serif', borderTop: `1px solid #caa15a66`, borderBottom: `1px solid #caa15a66` }, overlay: "none" };
    case "glow":
      return { wrap: { borderRadius: 18, border: `1px solid ${primary}55`, boxShadow: `0 0 70px -14px ${primary}`, overflow: "hidden" }, overlay: "none" };
    default:
      return { wrap: {}, overlay: "none" };
  }
}
