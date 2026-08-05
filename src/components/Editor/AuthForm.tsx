"use client";
import { useState } from "react";

interface AuthFormProps {
  mode?: "signin" | "signup";
  variant?: "card" | "split" | "cover";
  brand?: string;
  logo?: string;            // logo image URL (falls back to a brand-letter badge)
  image?: string;           // side (split) / background (cover) image URL
  heading?: string;
  subheading?: string;
  api?: string;             // POST endpoint
  allowGuest?: boolean;
  redirectUrl?: string;     // where to go after success
  sessionKey?: string;      // localStorage key the dashboard guard reads
  googleLabel?: string;
  submitLabel?: string;
  accent?: string;
  bg?: string;
  fg?: string;
  panel?: string;
  border?: string;
  /** builder-only: navigate within the app (Login → Dashboard) instead of a real redirect */
  onNavigate?: (target: string) => void;
}

/** Reusable auth screen (sign-in / sign-up) with three layouts (card / split /
 *  cover), optional logo + image, API posting, guest login and post-login
 *  redirect. Navigation is suppressed while editing in the builder. */
export default function AuthForm({
  mode = "signin",
  variant = "card",
  brand = "Acme",
  logo = "",
  image = "",
  heading,
  subheading,
  api = "",
  allowGuest = true,
  redirectUrl = "/dashboard",
  sessionKey = "saas:session",
  googleLabel = "Continue with Google",
  submitLabel,
  accent = "#6366f1",
  bg = "#0b0d12",
  fg = "#e7eaf0",
  panel = "#12151c",
  border = "#232833",
  onNavigate,
}: AuthFormProps) {
  const isSignup = mode === "signup";
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const muted = fg + "99";

  // In the builder, hop to the target page (Login → Dashboard); in the export, redirect.
  const go = () => {
    if (onNavigate) { onNavigate(redirectUrl); return; }
    try { localStorage.setItem(sessionKey, "1"); } catch { /* ignore */ }
    if (redirectUrl) window.location.href = redirectUrl;
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr("");
    if (!email || !pw || (isSignup && !name)) { setErr("Please fill in all fields."); return; }
    if (!api) { go(); return; }
    setBusy(true);
    try {
      const body = isSignup ? { action: "signup", name, email, password: pw } : { action: "signin", email, password: pw };
      const r = await fetch(api, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      if (!r.ok) throw new Error("bad");
      go();
    } catch { setErr((isSignup ? "Sign-up" : "Sign-in") + " failed. Check your details or the API URL."); } finally { setBusy(false); }
  };

  const field = "w-full rounded-lg px-3.5 py-2.5 text-sm outline-none";
  const fieldStyle = { background: bg, border: "1px solid " + border, color: fg } as const;
  const head = heading ?? (isSignup ? "Create your account" : "Welcome back");
  const sub = subheading ?? (isSignup ? "Start your free workspace in seconds." : "Sign in to continue to " + brand + ".");
  const onCover = variant === "cover";

  const Brand = () => (
    <div className="mb-6 flex items-center gap-2.5">
      {logo ? <img src={logo} alt={brand} className="h-9 w-auto max-w-[160px] object-contain" /> : <span className="grid h-9 w-9 place-items-center rounded-lg text-white" style={{ background: accent }}>{brand.slice(0, 1)}</span>}
      {!logo && <div className="text-lg font-semibold">{brand}</div>}
    </div>
  );

  const Form = (
    <div className={onCover ? "w-full max-w-sm rounded-2xl border p-8 shadow-2xl backdrop-blur-md" : "w-full max-w-sm"} style={onCover ? { background: "rgba(10,12,18,0.55)", borderColor: "rgba(255,255,255,0.12)", color: "#fff" } : { color: fg }}>
      <Brand />
      <h1 className="text-xl font-semibold">{head}</h1>
      <p className="mt-1 text-sm" style={{ color: onCover ? "rgba(255,255,255,0.7)" : muted }}>{sub}</p>

      <button onClick={() => go()} className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg border py-2.5 text-sm font-medium" style={{ borderColor: onCover ? "rgba(255,255,255,0.2)" : border, color: onCover ? "#fff" : fg }}>
        <span>G</span> {googleLabel}
      </button>
      <div className="my-4 flex items-center gap-3 text-xs" style={{ color: onCover ? "rgba(255,255,255,0.6)" : muted }}>
        <div className="h-px flex-1" style={{ background: onCover ? "rgba(255,255,255,0.2)" : border }} /> or <div className="h-px flex-1" style={{ background: onCover ? "rgba(255,255,255,0.2)" : border }} />
      </div>

      <form onSubmit={submit} className="space-y-3">
        {isSignup && <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Full name" className={field} style={onCover ? { background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.15)", color: "#fff" } : fieldStyle} />}
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@company.com" className={field} style={onCover ? { background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.15)", color: "#fff" } : fieldStyle} />
        <input type="password" value={pw} onChange={(e) => setPw(e.target.value)} placeholder="Password" className={field} style={onCover ? { background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.15)", color: "#fff" } : fieldStyle} />
        {err && <div className="text-xs" style={{ color: "#f87171" }}>{err}</div>}
        <button type="submit" disabled={busy} className="w-full rounded-lg py-2.5 text-sm font-medium text-white transition-opacity disabled:opacity-60" style={{ background: accent }}>
          {busy ? "Please wait…" : submitLabel ?? (isSignup ? "Create account" : "Sign in")}
        </button>
      </form>

      {allowGuest && !isSignup && (
        <button onClick={() => go()} className="mt-3 w-full rounded-lg border py-2.5 text-sm font-medium" style={{ borderColor: onCover ? "rgba(255,255,255,0.2)" : border, color: onCover ? "#fff" : fg }}>Continue as guest</button>
      )}
      <p className="mt-5 text-center text-xs" style={{ color: onCover ? "rgba(255,255,255,0.6)" : muted }}>
        {isSignup ? "Already have an account? " : "New here? "}
        <span style={{ color: accent }}>{isSignup ? "Sign in" : "Create an account"}</span>
      </p>
    </div>
  );

  if (variant === "split") {
    return (
      <div className="grid min-h-screen w-full md:grid-cols-2" style={{ background: bg, color: fg }}>
        <div className="relative hidden overflow-hidden md:block">
          {image ? <img src={image} alt="" className="absolute inset-0 h-full w-full object-cover" /> : <div className="absolute inset-0" style={{ background: "linear-gradient(135deg," + accent + ",#0b0d12)" }} />}
          <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.2), rgba(0,0,0,0.55))" }} />
          <div className="absolute bottom-10 left-10 right-10 text-white">
            <div className="text-2xl font-semibold leading-snug">{isSignup ? "Join thousands of teams." : "Welcome back to " + brand + "."}</div>
            <p className="mt-2 max-w-sm text-sm text-white/70">Secure access to your workspace, data and settings — all in one place.</p>
          </div>
        </div>
        <div className="flex items-center justify-center p-8">{Form}</div>
      </div>
    );
  }

  if (variant === "cover") {
    return (
      <div className="relative flex min-h-screen w-full items-center justify-center overflow-hidden p-6" style={{ background: bg }}>
        {image ? <img src={image} alt="" className="absolute inset-0 h-full w-full object-cover" /> : <div className="absolute inset-0" style={{ background: "linear-gradient(135deg," + accent + ",#0b0d12)" }} />}
        <div className="absolute inset-0" style={{ background: "rgba(0,0,0,0.5)" }} />
        <div className="relative">{Form}</div>
      </div>
    );
  }

  // card (default)
  return (
    <div className="flex min-h-screen w-full items-center justify-center p-6" style={{ background: bg, color: fg }}>
      <div className="rounded-2xl border p-8 shadow-xl" style={{ background: panel, borderColor: border }}>{Form}</div>
    </div>
  );
}
