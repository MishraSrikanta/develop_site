"use client";
import { useEffect, useState } from "react";

interface SaasDashboardProps {
  brand?: string;
  nav?: string[];          // "Label::/route"
  user?: string;           // display name shown in the top bar
  loginUrl?: string;       // where to send unauthenticated / logged-out visitors
  sessionKey?: string;     // localStorage key shared with the auth form
  showThemeToggle?: boolean;
  accent?: string;
  /** builder-only: navigate within the app instead of a real redirect */
  onNavigate?: (target: string) => void;
}

const parseNav = (arr: string[]) => arr.map((r) => { const [label, href] = r.split("::"); return { label: (label || "").trim(), href: (href || "#").trim() }; });

/** Dashboard shell + AUTH GUARD for the after-login page. Configurable nav
 *  (Team / API / …), theme toggle, user + logout. Its content — and the sections
 *  below it on this page — stays hidden unless a session exists; on logout it
 *  clears the session and returns to the login page. */
export default function SaasDashboard({
  brand = "Acme Console",
  nav = ["Overview::/dashboard", "Team::/team", "API::/api", "Settings::/settings"],
  user = "Alex Doe",
  loginUrl = "/login",
  sessionKey = "saas:session",
  showThemeToggle = true,
  accent = "#6366f1",
  onNavigate,
}: SaasDashboardProps) {
  // In the builder (onNavigate present) start "authed" so the guard overlay never
  // covers the canvas while editing; in the export it starts unknown and gates.
  const [authed, setAuthed] = useState<boolean | null>(onNavigate ? true : null);
  const [menu, setMenu] = useState(false);
  const items = parseNav(nav);

  useEffect(() => {
    if (onNavigate) { setAuthed(true); return; } // always show the shell while editing
    let ok = false;
    try { ok = !!localStorage.getItem(sessionKey); } catch { /* ignore */ }
    if (ok) setAuthed(true);
    else { setAuthed(false); nn(loginUrl); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // stable ref for the guard redirect (avoids re-running the effect)
  function nn(target: string) { if (onNavigate) onNavigate(target); else if (target) window.location.href = target; }

  const logout = () => { try { localStorage.removeItem(sessionKey); } catch { /* ignore */ } nn(loginUrl); };
  const toggleTheme = () => {
    const el = document.documentElement;
    const light = el.classList.toggle("light");
    el.classList.toggle("dark", !light);
    try { localStorage.setItem("theme", light ? "light" : "dark"); } catch { /* ignore */ }
  };

  // Until we've confirmed a session, cover the whole page so dashboard content is hidden.
  if (authed !== true) return <div className="fixed inset-0 z-[999]" style={{ background: "var(--bg)" }} />;

  return (
    <header className="sticky top-0 z-40 border-b backdrop-blur" style={{ background: "var(--bg)", borderColor: "var(--border)", color: "var(--fg)" }}>
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2.5">
            <span className="grid h-8 w-8 place-items-center rounded-lg text-white" style={{ background: accent }}>{brand.slice(0, 1)}</span>
            <div className="text-sm font-semibold">{brand}</div>
          </div>
          <nav className="hidden items-center gap-1 md:flex">
            {items.map((it, i) => (
              <button key={i} onClick={() => nn(it.href)} className="rounded-lg px-3 py-1.5 text-sm transition-colors hover:bg-[color:var(--card)]" style={{ color: "var(--muted)" }}>{it.label}</button>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          {showThemeToggle && (
            <button onClick={toggleTheme} title="Toggle theme" className="grid h-9 w-9 place-items-center rounded-lg border" style={{ borderColor: "var(--border)", color: "var(--fg)" }}>☾</button>
          )}
          <div className="relative">
            <button onClick={() => setMenu(!menu)} className="flex items-center gap-2 rounded-lg border px-2 py-1.5 text-sm" style={{ borderColor: "var(--border)", color: "var(--fg)" }}>
              <span className="grid h-6 w-6 place-items-center rounded-full text-[11px] text-white" style={{ background: accent }}>{user.slice(0, 1)}</span>
              <span className="hidden sm:inline">{user}</span>
            </button>
            {menu && (
              <div className="absolute right-0 mt-2 w-44 overflow-hidden rounded-lg border shadow-xl" style={{ background: "var(--bg)", borderColor: "var(--border)" }}>
                <button onClick={() => { setMenu(false); nn("/settings"); }} className="block w-full px-4 py-2.5 text-left text-sm hover:bg-[color:var(--card)]" style={{ color: "var(--fg)" }}>Settings</button>
                <button onClick={logout} className="block w-full px-4 py-2.5 text-left text-sm hover:bg-[color:var(--card)]" style={{ color: "#f87171" }}>Log out</button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
