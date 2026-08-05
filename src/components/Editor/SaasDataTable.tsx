"use client";
import { useEffect, useMemo, useState } from "react";

interface SaasDataTableProps {
  title?: string;
  endpoint?: string;          // full REST URL (GET/POST here, PUT/DELETE endpoint/<id>)
  fields?: string[];          // "key::Label"
  accent?: string;
  bg?: string;
  fg?: string;
  panel?: string;
  panel2?: string;
  border?: string;
}
interface FieldDef { key: string; label: string; }

const rid = () => Math.random().toString(36).slice(2, 9);
const parse = (arr: string[]): FieldDef[] => arr.map((f) => { const [k, l] = f.split("::"); return { key: (k || "field").trim(), label: (l || k || "Field").trim() }; });

/** Standalone API-driven data viewer with create / edit / delete. Falls back to
 *  localStorage when no endpoint is set, so it works in preview & export. */
export default function SaasDataTable({
  title = "Records",
  endpoint = "",
  fields = ["name::Name", "email::Email", "status::Status"],
  accent = "#6366f1",
  bg = "#0b0d12",
  fg = "#e7eaf0",
  panel = "#12151c",
  panel2 = "#171b24",
  border = "#232833",
}: SaasDataTableProps) {
  const fieldDefs = useMemo(() => parse(fields), [fields]);
  const key = "saas:table:" + title.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const url = endpoint.trim().replace(/\/$/, "");
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<any | null>(null);
  const [form, setForm] = useState<Record<string, string>>({});
  const muted = fg + "99";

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

  const startAdd = () => { setEditing(null); setForm({}); setOpen(true); };
  const startEdit = (row: any) => { setEditing(row); setForm({ ...row }); setOpen(true); };
  const save = async () => { if (editing) await update(editing.id, form); else await create(form); setOpen(false); };
  const inp = "w-full rounded-lg px-3 py-2 text-sm outline-none";

  return (
    <section className="w-full p-6" style={{ background: bg, color: fg }}>
      <div className="mx-auto max-w-5xl">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold">{title}</h2>
            <p className="text-xs" style={{ color: muted }}>{rows.length} record{rows.length === 1 ? "" : "s"}{url ? " · live API" : " · local"}</p>
          </div>
          <button onClick={startAdd} className="rounded-lg px-4 py-2 text-sm font-medium text-white" style={{ background: accent }}>+ Add</button>
        </div>

        <div className="overflow-hidden rounded-xl border" style={{ borderColor: border, background: panel }}>
          <table className="w-full text-left text-sm">
            <thead>
              <tr style={{ background: panel2 }}>
                {fieldDefs.map((f) => <th key={f.key} className="px-4 py-3 font-medium" style={{ color: muted }}>{f.label}</th>)}
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={fieldDefs.length + 1} className="px-4 py-8 text-center" style={{ color: muted }}>Loading…</td></tr>
              ) : rows.length === 0 ? (
                <tr><td colSpan={fieldDefs.length + 1} className="px-4 py-10 text-center" style={{ color: muted }}>No records yet. Click “Add”.</td></tr>
              ) : rows.map((row) => (
                <tr key={row.id} className="border-t" style={{ borderColor: border }}>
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
            <div className="w-full max-w-md rounded-2xl border p-6" style={{ background: panel, borderColor: border, color: fg }} onClick={(e) => e.stopPropagation()}>
              <h3 className="mb-4 text-base font-semibold">{editing ? "Edit record" : "New record"}</h3>
              <div className="space-y-3">
                {fieldDefs.map((f) => (
                  <label key={f.key} className="block">
                    <span className="mb-1 block text-xs" style={{ color: muted }}>{f.label}</span>
                    <input value={form[f.key] ?? ""} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })} className={inp} style={{ background: bg, border: "1px solid " + border, color: fg }} />
                  </label>
                ))}
              </div>
              <div className="mt-5 flex justify-end gap-2">
                <button onClick={() => setOpen(false)} className="rounded-lg border px-4 py-2 text-sm" style={{ borderColor: border, color: fg }}>Cancel</button>
                <button onClick={save} className="rounded-lg px-4 py-2 text-sm font-medium text-white" style={{ background: accent }}>{editing ? "Save" : "Create"}</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
