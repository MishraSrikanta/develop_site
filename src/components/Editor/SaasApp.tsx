"use client";
import { useEffect, useMemo, useState } from "react";

/* ────────────────────────────────────────────────────────────────────────────
 * SaaS App — a complete, API-driven management site in one section:
 *   login / logout (+ guest)  →  themed dashboard (sidebar, topbar, theme
 *   toggle, settings)  →  data viewer with create / edit / delete CRUD.
 * Every network action is configurable via an API base URL; with no API it
 * falls back to localStorage so the app is fully functional in preview/export.
 * ──────────────────────────────────────────────────────────────────────────── */

interface SaasAppProps {
  brand?: string;
  loginApi?: string;        // POST {email,password} → { token }
  dataApi?: string;         // REST base: GET base/<collection>, POST, PUT base/<collection>/<id>, DELETE
  allowGuest?: boolean;
  collections?: string[];   // sidebar data sections
  fields?: string[];        // record fields as "key::Label"
  settings?: string[];      // extra settings toggles
  accent?: string;
  defaultTheme?: "dark" | "light";
}

type ThemeName = "dark" | "light";
const THEMES: Record<ThemeName, Record<string, string>> = {
  dark: { bg: "#0b0d12", panel: "#12151c", panel2: "#171b24", border: "#232833", text: "#e7eaf0", muted: "#8b93a3", input: "#0e1117" },
  light: { bg: "#f5f6f8", panel: "#ffffff", panel2: "#eef0f3", border: "#e2e5ea", text: "#151a22", muted: "#5b6472", input: "#ffffff" },
};

const rid = () => Math.random().toString(36).slice(2, 9);
const parseFields = (arr: string[]) => arr.map((f) => { const [key, label] = f.split("::"); return { key: (key || "field").trim(), label: (label || key || "Field").trim() }; });

export default function SaasApp({
  brand = "Acme Console",
  loginApi = "",
  dataApi = "",
  allowGuest = true,
  collections = ["Customers", "Invoices"],
  fields = ["name::Name", "email::Email", "status::Status"],
  settings = ["Email notifications", "Two-factor auth", "Compact tables"],
  accent = "#6366f1",
  defaultTheme = "dark",
}: SaasAppProps) {
  const ns = "saas:" + brand.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const fieldDefs = useMemo(() => parseFields(fields), [fields]);

  // ── auth ──
  const [auth, setAuth] = useState<{ guest: boolean } | null>(null);
  const [theme, setTheme] = useState<ThemeName>(defaultTheme);
  useEffect(() => {
    try { const a = localStorage.getItem(ns + ":auth"); if (a) setAuth(JSON.parse(a)); const th = localStorage.getItem(ns + ":theme") as ThemeName; if (th) setTheme(th); } catch { /* ignore */ }
  }, [ns]);
  const persistAuth = (a: { guest: boolean } | null) => { setAuth(a); try { a ? localStorage.setItem(ns + ":auth", JSON.stringify(a)) : localStorage.removeItem(ns + ":auth"); } catch { /* ignore */ } };
  const setThemeP = (t: ThemeName) => { setTheme(t); try { localStorage.setItem(ns + ":theme", t); } catch { /* ignore */ } };

  const T = THEMES[theme];

  if (!auth) return <LoginView brand={brand} loginApi={loginApi} allowGuest={allowGuest} accent={accent} T={T} onAuthed={persistAuth} />;
  return <Dashboard brand={brand} ns={ns} dataApi={dataApi} collections={collections} fieldDefs={fieldDefs} settings={settings} accent={accent} theme={theme} setTheme={setThemeP} T={T} onLogout={() => persistAuth(null)} guest={auth.guest} />;
}

/* ── Login ─────────────────────────────────────────────────────────────────── */
function LoginView({ brand, loginApi, allowGuest, accent, T, onAuthed }: { brand: string; loginApi: string; allowGuest: boolean; accent: string; T: Record<string, string>; onAuthed: (a: { guest: boolean }) => void }) {
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr("");
    if (!email || !pw) { setErr("Enter your email and password."); return; }
    if (!loginApi) { onAuthed({ guest: false }); return; } // demo mode
    setBusy(true);
    try {
      const r = await fetch(loginApi, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password: pw }) });
      if (!r.ok) throw new Error("bad");
      onAuthed({ guest: false });
    } catch { setErr("Sign-in failed. Check your credentials or the API URL."); } finally { setBusy(false); }
  };

  const field = "w-full rounded-lg px-3.5 py-2.5 text-sm outline-none";
  return (
    <div className="flex min-h-screen w-full items-center justify-center p-6" style={{ background: T.bg, color: T.text }}>
      <div className="w-full max-w-sm rounded-2xl border p-8 shadow-xl" style={{ background: T.panel, borderColor: T.border }}>
        <div className="mb-6 flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-lg text-white" style={{ background: accent }}>{brand.slice(0, 1)}</span>
          <div className="text-lg font-semibold">{brand}</div>
        </div>
        <h1 className="text-xl font-semibold">Sign in</h1>
        <p className="mt-1 text-sm" style={{ color: T.muted }}>Welcome back. Please enter your details.</p>
        <form onSubmit={submit} className="mt-6 space-y-3">
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@company.com" className={field} style={{ background: T.input, border: "1px solid " + T.border, color: T.text }} />
          <input type="password" value={pw} onChange={(e) => setPw(e.target.value)} placeholder="Password" className={field} style={{ background: T.input, border: "1px solid " + T.border, color: T.text }} />
          {err && <div className="text-xs" style={{ color: "#f87171" }}>{err}</div>}
          <button type="submit" disabled={busy} className="w-full rounded-lg py-2.5 text-sm font-medium text-white transition-opacity disabled:opacity-60" style={{ background: accent }}>{busy ? "Signing in…" : "Sign in"}</button>
        </form>
        {allowGuest && (
          <>
            <div className="my-4 flex items-center gap-3 text-xs" style={{ color: T.muted }}><div className="h-px flex-1" style={{ background: T.border }} /> or <div className="h-px flex-1" style={{ background: T.border }} /></div>
            <button onClick={() => onAuthed({ guest: true })} className="w-full rounded-lg border py-2.5 text-sm font-medium" style={{ borderColor: T.border, color: T.text }}>Continue as guest</button>
          </>
        )}
      </div>
    </div>
  );
}

/* ── Dashboard ─────────────────────────────────────────────────────────────── */
interface FieldDef { key: string; label: string; }
function Dashboard({ brand, ns, dataApi, collections, fieldDefs, settings, accent, theme, setTheme, T, onLogout, guest }: {
  brand: string; ns: string; dataApi: string; collections: string[]; fieldDefs: FieldDef[]; settings: string[]; accent: string; theme: ThemeName; setTheme: (t: ThemeName) => void; T: Record<string, string>; onLogout: () => void; guest: boolean;
}) {
  const pages = ["Overview", ...collections, "Settings"];
  const [page, setPage] = useState<string>("Overview");

  return (
    <div className="flex min-h-screen w-full" style={{ background: T.bg, color: T.text }}>
      {/* sidebar */}
      <aside className="hidden w-60 shrink-0 flex-col border-r p-4 md:flex" style={{ background: T.panel, borderColor: T.border }}>
        <div className="mb-6 flex items-center gap-2.5 px-1">
          <span className="grid h-8 w-8 place-items-center rounded-lg text-white" style={{ background: accent }}>{brand.slice(0, 1)}</span>
          <div className="truncate text-sm font-semibold">{brand}</div>
        </div>
        <nav className="flex-1 space-y-1">
          {pages.map((pg) => (
            <button key={pg} onClick={() => setPage(pg)} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors"
              style={page === pg ? { background: accent, color: "#fff" } : { color: T.muted }}>
              <span className="h-1.5 w-1.5 rounded-full" style={{ background: page === pg ? "#fff" : T.muted }} />
              {pg}
            </button>
          ))}
        </nav>
        <button onClick={onLogout} className="mt-2 rounded-lg border px-3 py-2 text-sm" style={{ borderColor: T.border, color: T.text }}>Log out</button>
      </aside>

      {/* main */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b px-6 py-4" style={{ borderColor: T.border, background: T.panel }}>
          <div>
            <div className="text-base font-semibold">{page}</div>
            <div className="text-xs" style={{ color: T.muted }}>{guest ? "Guest session" : "Signed in"}</div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => setTheme(theme === "dark" ? "light" : "dark")} title="Toggle theme" className="grid h-9 w-9 place-items-center rounded-lg border" style={{ borderColor: T.border, color: T.text }}>{theme === "dark" ? "☀" : "☾"}</button>
            <button onClick={() => setPage("Settings")} title="Settings" className="grid h-9 w-9 place-items-center rounded-lg border" style={{ borderColor: T.border, color: T.text }}>⚙</button>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-6">
          {page === "Overview" ? (
            <Overview collections={collections} ns={ns} dataApi={dataApi} accent={accent} T={T} />
          ) : page === "Settings" ? (
            <SettingsView settings={settings} theme={theme} setTheme={setTheme} accent={accent} dataApi={dataApi} T={T} ns={ns} />
          ) : (
            <Collection key={page} name={page} ns={ns} dataApi={dataApi} fieldDefs={fieldDefs} accent={accent} T={T} />
          )}
        </main>
      </div>
    </div>
  );
}

/* ── data store (API with localStorage fallback) ───────────────────────────── */
function useRecords(ns: string, dataApi: string, name: string) {
  const key = ns + ":data:" + name;
  const url = dataApi ? dataApi.replace(/\/$/, "") + "/" + encodeURIComponent(name.toLowerCase()) : "";
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const readLocal = () => { try { return JSON.parse(localStorage.getItem(key) || "[]"); } catch { return []; } };
  const writeLocal = (r: any[]) => { try { localStorage.setItem(key, JSON.stringify(r)); } catch { /* ignore */ } };

  const load = async () => {
    setLoading(true);
    if (url) { try { const r = await fetch(url); const d = await r.json(); setRows(Array.isArray(d) ? d : d.data || []); setLoading(false); return; } catch { /* fall through */ } }
    setRows(readLocal()); setLoading(false);
  };
  useEffect(() => { load(); /* eslint-disable-next-line */ }, [key, url]);

  const create = async (obj: any) => {
    if (url) { try { await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(obj) }); await load(); return; } catch { /* fall through */ } }
    const next = [{ id: rid(), ...obj }, ...readLocal()]; writeLocal(next); setRows(next);
  };
  const update = async (id: string, obj: any) => {
    if (url) { try { await fetch(url + "/" + id, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(obj) }); await load(); return; } catch { /* fall through */ } }
    const next = readLocal().map((r: any) => (r.id === id ? { ...r, ...obj } : r)); writeLocal(next); setRows(next);
  };
  const remove = async (id: string) => {
    if (url) { try { await fetch(url + "/" + id, { method: "DELETE" }); await load(); return; } catch { /* fall through */ } }
    const next = readLocal().filter((r: any) => r.id !== id); writeLocal(next); setRows(next);
  };
  return { rows, loading, create, update, remove, reload: load };
}

/* ── Collection (data viewer + CRUD form) ──────────────────────────────────── */
function Collection({ name, ns, dataApi, fieldDefs, accent, T }: { name: string; ns: string; dataApi: string; fieldDefs: FieldDef[]; accent: string; T: Record<string, string> }) {
  const { rows, loading, create, update, remove } = useRecords(ns, dataApi, name);
  const [editing, setEditing] = useState<any | null>(null);
  const [form, setForm] = useState<Record<string, string>>({});
  const [open, setOpen] = useState(false);

  const startAdd = () => { setEditing(null); setForm({}); setOpen(true); };
  const startEdit = (row: any) => { setEditing(row); setForm({ ...row }); setOpen(true); };
  const save = async () => { if (editing) await update(editing.id, form); else await create(form); setOpen(false); };

  const inp = "w-full rounded-lg px-3 py-2 text-sm outline-none";
  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">{name}</h2>
          <p className="text-xs" style={{ color: T.muted }}>{rows.length} record{rows.length === 1 ? "" : "s"}{dataApi ? " · live API" : " · local"}</p>
        </div>
        <button onClick={startAdd} className="rounded-lg px-4 py-2 text-sm font-medium text-white" style={{ background: accent }}>+ Add</button>
      </div>

      <div className="overflow-hidden rounded-xl border" style={{ borderColor: T.border, background: T.panel }}>
        <table className="w-full text-left text-sm">
          <thead>
            <tr style={{ background: T.panel2 }}>
              {fieldDefs.map((f) => <th key={f.key} className="px-4 py-3 font-medium" style={{ color: T.muted }}>{f.label}</th>)}
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={fieldDefs.length + 1} className="px-4 py-8 text-center text-sm" style={{ color: T.muted }}>Loading…</td></tr>
            ) : rows.length === 0 ? (
              <tr><td colSpan={fieldDefs.length + 1} className="px-4 py-10 text-center text-sm" style={{ color: T.muted }}>No records yet. Click “Add” to create one.</td></tr>
            ) : rows.map((row) => (
              <tr key={row.id} className="border-t" style={{ borderColor: T.border }}>
                {fieldDefs.map((f) => <td key={f.key} className="px-4 py-3">{String(row[f.key] ?? "")}</td>)}
                <td className="px-4 py-3 text-right">
                  <button onClick={() => startEdit(row)} className="mr-2 text-xs" style={{ color: accent }}>Edit</button>
                  <button onClick={() => remove(row.id)} className="text-xs" style={{ color: "#f87171" }}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(0,0,0,0.5)" }} onClick={() => setOpen(false)}>
          <div className="w-full max-w-md rounded-2xl border p-6" style={{ background: T.panel, borderColor: T.border, color: T.text }} onClick={(e) => e.stopPropagation()}>
            <h3 className="mb-4 text-base font-semibold">{editing ? "Edit record" : "New record"}</h3>
            <div className="space-y-3">
              {fieldDefs.map((f) => (
                <label key={f.key} className="block">
                  <span className="mb-1 block text-xs" style={{ color: T.muted }}>{f.label}</span>
                  <input value={form[f.key] ?? ""} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })} className={inp} style={{ background: T.input, border: "1px solid " + T.border, color: T.text }} />
                </label>
              ))}
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button onClick={() => setOpen(false)} className="rounded-lg border px-4 py-2 text-sm" style={{ borderColor: T.border, color: T.text }}>Cancel</button>
              <button onClick={save} className="rounded-lg px-4 py-2 text-sm font-medium text-white" style={{ background: accent }}>{editing ? "Save changes" : "Create"}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ── Overview (stat cards from each collection) ────────────────────────────── */
function Overview({ collections, ns, dataApi, accent, T }: { collections: string[]; ns: string; dataApi: string; accent: string; T: Record<string, string> }) {
  return (
    <div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {collections.map((c) => <StatCard key={c} name={c} ns={ns} dataApi={dataApi} accent={accent} T={T} />)}
      </div>
      <div className="mt-6 rounded-xl border p-6" style={{ borderColor: T.border, background: T.panel }}>
        <div className="text-sm font-semibold">Welcome back 👋</div>
        <p className="mt-1 text-sm" style={{ color: T.muted }}>Pick a section on the left to view and manage your data. Everything here reads and writes through your configured API{dataApi ? "" : " (running on local storage until you set one)"}.</p>
      </div>
    </div>
  );
}
function StatCard({ name, ns, dataApi, accent, T }: { name: string; ns: string; dataApi: string; accent: string; T: Record<string, string> }) {
  const { rows } = useRecords(ns, dataApi, name);
  return (
    <div className="rounded-xl border p-5" style={{ borderColor: T.border, background: T.panel }}>
      <div className="text-xs uppercase tracking-wide" style={{ color: T.muted }}>{name}</div>
      <div className="mt-2 text-3xl font-semibold">{rows.length}</div>
      <div className="mt-3 h-1 w-full rounded-full" style={{ background: T.panel2 }}>
        <div className="h-full rounded-full" style={{ width: Math.min(100, rows.length * 8) + "%", background: accent }} />
      </div>
    </div>
  );
}

/* ── Settings (theme + multiple option toggles + API config) ───────────────── */
function SettingsView({ settings, theme, setTheme, accent, dataApi, T, ns }: { settings: string[]; theme: ThemeName; setTheme: (t: ThemeName) => void; accent: string; dataApi: string; T: Record<string, string>; ns: string }) {
  const [opts, setOpts] = useState<Record<string, boolean>>({});
  useEffect(() => { try { setOpts(JSON.parse(localStorage.getItem(ns + ":settings") || "{}")); } catch { /* ignore */ } }, [ns]);
  const toggle = (k: string) => { const next = { ...opts, [k]: !opts[k] }; setOpts(next); try { localStorage.setItem(ns + ":settings", JSON.stringify(next)); } catch { /* ignore */ } };
  const Switch = ({ on }: { on: boolean }) => (
    <span className="relative inline-block h-5 w-9 rounded-full transition-colors" style={{ background: on ? accent : T.border }}>
      <span className="absolute top-0.5 h-4 w-4 rounded-full bg-white transition-all" style={{ left: on ? "1.125rem" : "0.125rem" }} />
    </span>
  );
  return (
    <div className="max-w-2xl space-y-6">
      <div className="rounded-xl border p-6" style={{ borderColor: T.border, background: T.panel }}>
        <div className="text-sm font-semibold">Appearance</div>
        <div className="mt-4 flex items-center justify-between">
          <span className="text-sm" style={{ color: T.muted }}>Theme</span>
          <div className="flex rounded-lg border p-1" style={{ borderColor: T.border }}>
            {(["light", "dark"] as ThemeName[]).map((t) => (
              <button key={t} onClick={() => setTheme(t)} className="rounded-md px-3 py-1 text-xs capitalize" style={theme === t ? { background: accent, color: "#fff" } : { color: T.muted }}>{t}</button>
            ))}
          </div>
        </div>
      </div>
      <div className="rounded-xl border p-6" style={{ borderColor: T.border, background: T.panel }}>
        <div className="text-sm font-semibold">Preferences</div>
        <div className="mt-3 divide-y" style={{ borderColor: T.border }}>
          {settings.map((s) => (
            <button key={s} onClick={() => toggle(s)} className="flex w-full items-center justify-between py-3 text-left" style={{ borderColor: T.border }}>
              <span className="text-sm">{s}</span>
              <Switch on={!!opts[s]} />
            </button>
          ))}
        </div>
      </div>
      <div className="rounded-xl border p-6" style={{ borderColor: T.border, background: T.panel }}>
        <div className="text-sm font-semibold">Data source</div>
        <p className="mt-2 break-all text-sm" style={{ color: T.muted }}>{dataApi ? "Connected to " + dataApi : "No API configured — data is stored locally in this browser."}</p>
      </div>
    </div>
  );
}
