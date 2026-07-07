import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";

const SCOPED = ".tvh{--tvh-bg:#fafafa;--tvh-fg:#171717;--tvh-muted:#737373;--tvh-card:rgba(255,255,255,.75);--tvh-border:rgba(229,229,229,.8);--tvh-btnbg:#171717;--tvh-btnfg:#fff}.tvh.dark{--tvh-bg:#0a0a0a;--tvh-fg:#ffffff;--tvh-muted:#a3a3a3;--tvh-card:rgba(23,23,23,.75);--tvh-border:rgba(38,38,38,.8);--tvh-btnbg:#ffffff;--tvh-btnfg:#0a0a0a}";
const vtStyle = (gif: string, dur: string) =>
  `:root{--tvh-expo:linear(0 0%,0.0085 31.26%,0.0167 40.94%,0.0289 48.86%,0.0471 55.92%,0.0717 61.99%,0.1038 67.32%,0.1443 72.07%,0.1989 76.7%,0.2659 80.89%,0.3465 84.71%,0.4419 88.22%,0.554 91.48%,0.6835 94.51%,0.8316 97.34%,1 100%)}::view-transition-group(root){animation-timing-function:var(--tvh-expo)}::view-transition-new(root){-webkit-mask:url('${gif}') center / 0 no-repeat;mask:url('${gif}') center / 0 no-repeat;animation:tvh-scale ${dur};animation-fill-mode:both}::view-transition-old(root){animation:tvh-scale ${dur};animation-fill-mode:both}@keyframes tvh-scale{0%{-webkit-mask-size:0;mask-size:0}10%{-webkit-mask-size:50vmax;mask-size:50vmax}90%{-webkit-mask-size:50vmax;mask-size:50vmax}100%{-webkit-mask-size:2000vmax;mask-size:2000vmax}}` + SCOPED;

const SunIcon = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" /></svg>;
const MoonIcon = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" /></svg>;

/** Navbar + centered hero with a View-Transitions GIF-mask theme toggle. */
export default function ThemeToggleHero({ brand, links, cta, headline, subtitle, footer, maskGif, duration, accent }: {
  brand: string; links: string[]; cta: string; headline: string; subtitle: string; footer: string; maskGif: string; duration: string; accent: string;
}) {
  const [dark, setDark] = useState(false);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const onDoc = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);
  const apply = (toDark: boolean) => {
    setOpen(false);
    if (toDark === dark) return;
    const run = () => flushSync(() => setDark(toDark));
    if (typeof document !== "undefined" && (document as any).startViewTransition) (document as any).startViewTransition(run);
    else setDark(toDark);
  };
  return (
    <section className={`tvh${dark ? " dark" : ""} flex min-h-screen w-full flex-col justify-between p-6 transition-colors`} style={{ background: "var(--tvh-bg)", color: "var(--tvh-fg)" }}>
      <style>{vtStyle(maskGif, duration)}</style>
      <header className="mx-auto flex w-full max-w-7xl items-center justify-between rounded-full border px-8 py-3.5 shadow-sm backdrop-blur-md" style={{ borderColor: "var(--tvh-border)", background: "var(--tvh-card)" }}>
        <div className="flex cursor-pointer items-center gap-2">
          <div className="flex h-6 w-6 items-center justify-center rounded-lg text-sm font-bold text-white shadow-md" style={{ background: accent }}>{brand.charAt(0) || "U"}</div>
          <span className="font-semibold tracking-tight">{brand}<span style={{ color: accent }}>.</span></span>
        </div>
        <nav className="hidden items-center gap-8 @[768px]:flex">
          {links.map((l, i) => <a key={i} href="#" className="text-sm font-medium transition-colors hover:opacity-100" style={{ color: "var(--tvh-muted)" }}>{l}</a>)}
        </nav>
        <div className="flex items-center gap-4">
          <div className="relative inline-block text-left" ref={ref}>
            <button onClick={() => setOpen(!open)} aria-label="Toggle theme" className="flex h-9 w-9 items-center justify-center rounded-full border shadow-sm transition-all" style={{ borderColor: "var(--tvh-border)", background: "var(--tvh-bg)", color: "var(--tvh-fg)" }}>
              {dark ? <MoonIcon /> : <SunIcon />}
            </button>
            {open && (
              <div className="absolute right-0 z-[100] mt-2 w-32 origin-top-right rounded-lg border p-1 shadow-lg" style={{ borderColor: "var(--tvh-border)", background: "var(--tvh-bg)" }}>
                <button onClick={() => apply(false)} className="flex w-full items-center rounded-md px-3 py-2 text-sm" style={{ background: !dark ? "var(--tvh-card)" : "transparent", color: "var(--tvh-fg)" }}>Light</button>
                <button onClick={() => apply(true)} className="flex w-full items-center rounded-md px-3 py-2 text-sm" style={{ background: dark ? "var(--tvh-card)" : "transparent", color: "var(--tvh-fg)" }}>Dark</button>
              </div>
            )}
          </div>
          <button className="hidden items-center justify-center rounded-full px-5 py-2 text-xs font-semibold shadow-sm transition-all @[640px]:inline-flex" style={{ background: "var(--tvh-btnbg)", color: "var(--tvh-btnfg)" }}>{cta}</button>
        </div>
      </header>
      <div className="mx-auto flex max-w-4xl flex-1 flex-col items-center justify-center px-4 py-12 text-center">
        <h1 className="text-4xl font-extrabold leading-tight tracking-tight @[640px]:text-5xl @[768px]:text-6xl">{headline}</h1>
        <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed @[640px]:text-lg" style={{ color: "var(--tvh-muted)" }}>{subtitle}</p>
      </div>
      <div className="w-full py-4 text-center text-xs" style={{ color: "var(--tvh-muted)" }}>{footer}</div>
    </section>
  );
}
