// Shared styling logic for overlay text/button elements.
// The resolver functions below are intentionally SELF-CONTAINED (no module-scope
// references) so the export generator can embed them verbatim via `.toString()`,
// guaranteeing the live editor and the exported app render identically.

/** Dropdown option lists for the editor UI. */
export const EL_FONTS = [
  { id: "sans", label: "Sans" },
  { id: "serif", label: "Serif" },
  { id: "mono", label: "Mono" },
  { id: "rounded", label: "Rounded" },
  { id: "display", label: "Display" },
];
export const EL_WEIGHTS = [
  { id: "300", label: "Light" },
  { id: "400", label: "Regular" },
  { id: "500", label: "Medium" },
  { id: "600", label: "Semibold" },
  { id: "700", label: "Bold" },
  { id: "800", label: "Heavy" },
];
export const EL_TRANSFORMS = [
  { id: "none", label: "Normal" },
  { id: "uppercase", label: "UPPERCASE" },
  { id: "capitalize", label: "Capitalize" },
  { id: "lowercase", label: "lowercase" },
];
export const EL_ALIGNS = [
  { id: "left", label: "Left" },
  { id: "center", label: "Center" },
  { id: "right", label: "Right" },
];
export const TEXT_DESIGNS = [
  { id: "plain", label: "Plain" },
  { id: "shadow", label: "Drop shadow" },
  { id: "gradient", label: "Gradient fill" },
  { id: "outline", label: "Outline" },
  { id: "glow", label: "Neon glow" },
  { id: "underline", label: "Underline" },
  { id: "badge", label: "Badge (pill bg)" },
];
export const BTN_DESIGNS = [
  { id: "solid", label: "Solid" },
  { id: "outline", label: "Outline" },
  { id: "ghost", label: "Ghost (glass)" },
  { id: "gradient", label: "Gradient" },
  { id: "glow", label: "Neon glow" },
  { id: "3d", label: "3D raised" },
  { id: "sharp", label: "Solid (sharp)" },
  { id: "minimal", label: "Minimal + arrow" },
];

// NOTE: the resolvers build a single object via spread (`return { ...base, ...extra }`)
// rather than incremental `s.prop = …` assignment. This keeps the emitted JS (after
// `.toString()`, which strips TS annotations) type-valid inside the exported strict .tsx.

/** Font-family stack for a font key. SELF-CONTAINED. */
export function fontStack(key: any): string {
  return key === "serif" ? "Georgia, 'Times New Roman', serif"
    : key === "mono" ? "ui-monospace, 'Courier New', monospace"
    : key === "rounded" ? "'Trebuchet MS', 'Segoe UI', system-ui, sans-serif"
    : key === "display" ? "'Impact', 'Haettenschweiler', system-ui, sans-serif"
    : "ui-sans-serif, system-ui, sans-serif";
}

/** Resolve CSS for a heading/text element. SELF-CONTAINED — see note above. */
export function textStyle(el: any): any {
  var isHeading = el.type === "heading";
  var color = el.color || "#ffffff";
  var d = el.design || (isHeading ? "shadow" : "plain");
  var size = el.size === "sm" ? "0.9rem"
    : el.size === "md" ? "1.1rem"
    : el.size === "lg" ? "1.4rem"
    : el.size === "xl" ? "2rem"
    : el.size === "2xl" ? "2.6rem"
    : el.size === "3xl" ? "3.2rem"
    : el.size === "4xl" ? "clamp(2.2rem,6vw,4rem)"
    : el.size === "5xl" ? "clamp(3rem,8vw,5rem)"
    : el.size === "6xl" ? "clamp(3.6rem,9vw,6rem)"
    : (isHeading ? "clamp(2.2rem,6vw,4rem)" : "1.4rem");
  var base: any = {
    margin: 0,
    color: color,
    fontFamily: fontStack(el.font),
    fontSize: size,
    fontWeight: el.weight ? Number(el.weight) : (isHeading ? 600 : 400),
    fontStyle: el.italic ? "italic" : "normal",
    textTransform: el.transform || "none",
    textAlign: el.align || "center",
    letterSpacing: isHeading ? "-0.02em" : "normal",
    lineHeight: 1.2,
    maxWidth: isHeading ? "70vw" : "60vw",
    opacity: isHeading ? 1 : 0.88,
  };
  var extra: any =
    d === "gradient" ? { background: "linear-gradient(90deg," + color + ",#ffffff)", WebkitBackgroundClip: "text", backgroundClip: "text", WebkitTextFillColor: "transparent", color: "transparent" } :
    d === "outline" ? { WebkitTextStroke: "1px " + color, WebkitTextFillColor: "transparent", color: "transparent" } :
    d === "glow" ? { textShadow: "0 0 12px " + color + ", 0 0 32px " + color } :
    d === "underline" ? { textDecoration: "underline", textUnderlineOffset: "0.2em" } :
    d === "badge" ? { background: "rgba(0,0,0,.45)", padding: "0.3em 0.7em", borderRadius: "0.4em", backdropFilter: "blur(6px)" } :
    d === "shadow" ? { textShadow: "0 2px 24px rgba(0,0,0,.5)" } :
    {};
  return { ...base, ...extra };
}

/** Resolve CSS for a button element. SELF-CONTAINED — see note above. */
export function buttonStyle(el: any): any {
  var color = el.color || "#6366f1";
  var d = el.design || "solid";
  var size = el.size === "sm" ? "0.85rem"
    : el.size === "lg" ? "1.15rem"
    : el.size === "xl" ? "1.35rem"
    : "1rem";
  var base: any = {
    display: "inline-flex",
    alignItems: "center",
    gap: "0.5em",
    fontFamily: fontStack(el.font),
    fontWeight: el.weight ? Number(el.weight) : 600,
    fontStyle: el.italic ? "italic" : "normal",
    fontSize: size,
    textTransform: el.transform || "none",
    padding: "12px 26px",
    borderRadius: d === "sharp" ? "8px" : "999px",
    border: "none",
    cursor: "pointer",
    textDecoration: "none",
    whiteSpace: "nowrap",
    lineHeight: 1,
  };
  var extra: any =
    d === "outline" ? { background: "transparent", color: color, border: "2px solid " + color } :
    d === "ghost" ? { background: "rgba(255,255,255,.08)", color: "#fff", border: "1px solid rgba(255,255,255,.25)", backdropFilter: "blur(6px)" } :
    d === "gradient" ? { background: "linear-gradient(90deg," + color + ",#a855f7)", color: "#fff" } :
    d === "glow" ? { background: color, color: "#fff", boxShadow: "0 0 18px " + color + ", 0 0 42px " + color } :
    d === "3d" ? { background: color, color: "#fff", boxShadow: "0 6px 0 rgba(0,0,0,.35)" } :
    d === "minimal" ? { background: "transparent", color: "#fff", padding: "8px 4px", borderRadius: "0" } :
    { background: color, color: "#fff" };
  return { ...base, ...extra };
}

/** Label shown inside a button (adds an arrow for the "minimal" design). */
export function buttonLabel(el: any): string {
  return (el.design === "minimal") ? (el.text + " →") : el.text;
}
