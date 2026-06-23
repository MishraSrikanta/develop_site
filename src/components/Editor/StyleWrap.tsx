import { styleTreatment, isPlainStyle, type OverlayKind } from "@/data/uiStyles";

/** Applies a UI-style skin (aurora, glass, cyberpunk, …) around a section. */
export default function StyleWrap({
  styleId,
  primary,
  foreground,
  children,
}: {
  styleId: string;
  primary: string;
  foreground: string;
  children: React.ReactNode;
}) {
  if (isPlainStyle(styleId)) return <>{children}</>;
  const t = styleTreatment(styleId, primary, foreground);
  return (
    <div className="relative" style={t.wrap as React.CSSProperties}>
      <StyleOverlay kind={t.overlay} primary={primary} />
      <div className="relative">{children}</div>
    </div>
  );
}

export function StyleOverlay({ kind, primary }: { kind: OverlayKind; primary: string }) {
  if (kind === "aurora")
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-16 -left-10 h-72 w-72 rounded-full blur-3xl opacity-30 animate-aurora" style={{ background: primary }} />
        <div className="absolute -bottom-16 right-0 h-72 w-72 rounded-full blur-3xl opacity-25 animate-aurora" style={{ background: "#a78bfa", animationDelay: "-5s" }} />
      </div>
    );
  if (kind === "scanline")
    return (
      <div
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{ backgroundImage: `repeating-linear-gradient(0deg, ${primary}22 0px, ${primary}22 1px, transparent 2px, transparent 4px)` }}
      />
    );
  if (kind === "glass")
    return <div className="pointer-events-none absolute inset-0" style={{ background: "linear-gradient(135deg, rgba(255,255,255,0.10), rgba(255,255,255,0) 45%)" }} />;
  return null;
}
