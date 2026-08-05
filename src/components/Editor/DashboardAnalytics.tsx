"use client";
import { useState } from "react";
import { LayoutGrid, BarChart3, Users, CreditCard, Settings, Search, Moon, Sun, Bell, TrendingUp, TrendingDown } from "lucide-react";

interface DashboardAnalyticsProps {
  brand?: string;
  title?: string;
  kpis?: string[];        // "label::value::delta"
  series?: string[];      // area chart values "12,19,9,22,17,25,20,28"  (single string in list[0])
  bars?: string[];        // "label::value"
  defaultDark?: boolean;
}

const parseKpi = (a: string[]) => a.map((r) => { const [label, value, delta] = r.split("::"); return { label: (label || "").trim(), value: (value || "").trim(), delta: (delta || "").trim() }; });
const parseBar = (a: string[]) => a.map((r) => { const [label, value] = r.split("::"); return { label: (label || "").trim(), value: Number(value) || 0 }; });

function AreaChart({ pts, accent }: { pts: number[]; accent: string }) {
  const max = Math.max(1, ...pts);
  const n = pts.length;
  const coords = pts.map((v, i) => [n === 1 ? 0 : (i / (n - 1)) * 300, 120 - (v / max) * 100]);
  const line = coords.map((c, i) => (i === 0 ? "M" : "L") + c[0].toFixed(1) + " " + c[1].toFixed(1)).join(" ");
  return (
    <svg viewBox="0 0 300 130" preserveAspectRatio="none" className="h-40 w-full">
      <path d={line + " L300 130 L0 130 Z"} fill={accent} opacity={0.14} />
      <path d={line} fill="none" stroke={accent} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
      {coords.map((c, i) => <circle key={i} cx={c[0]} cy={c[1]} r={2.5} fill={accent} />)}
    </svg>
  );
}

/** Analytics dashboard model — icon sidebar, KPI row, area + bar charts, and a
 *  recent-orders table. Self-contained; dark mode scoped to its wrapper. */
export default function DashboardAnalytics({
  brand = "Efferd",
  title = "Analytics",
  kpis = ["Revenue::$84,254::+12.5%", "Orders::2,412::+3.2%", "Customers::1,210::+8.1%", "Refunds::$1,204::-2.4%"],
  series = ["18,24,20,31,27,38,33,44,40,52"],
  bars = ["Mon::40", "Tue::62", "Wed::48", "Thu::71", "Fri::58", "Sat::80", "Sun::66"],
  defaultDark = true,
}: DashboardAnalyticsProps) {
  const [dark, setDark] = useState(defaultDark);
  const accent = "#6366f1";
  const ks = parseKpi(kpis);
  const pts = (series[0] || "").split(",").map((x) => Number(x.trim()) || 0);
  const bs = parseBar(bars);
  const bmax = Math.max(1, ...bs.map((b) => b.value));
  const nav = [LayoutGrid, BarChart3, Users, CreditCard, Settings];

  return (
    <div className={dark ? "dark" : ""}>
      <div className="flex min-h-screen w-full bg-gray-50 text-gray-900 dark:bg-gray-950 dark:text-gray-100">
        {/* icon rail */}
        <aside className="sticky top-0 hidden h-screen w-16 shrink-0 flex-col items-center gap-2 border-r border-gray-200 bg-white py-4 dark:border-gray-800 dark:bg-gray-900 sm:flex">
          <div className="mb-4 grid h-9 w-9 place-content-center rounded-lg text-white" style={{ background: accent }}>{brand.slice(0, 1)}</div>
          {nav.map((Icon, i) => (
            <button key={i} className={"grid h-10 w-10 place-content-center rounded-lg " + (i === 0 ? "bg-indigo-50 text-indigo-600 dark:bg-indigo-900/40 dark:text-indigo-300" : "text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800")}>
              <Icon className="h-5 w-5" />
            </button>
          ))}
        </aside>

        <div className="flex-1 overflow-auto p-6">
          {/* topbar */}
          <div className="mb-6 flex items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold">{title}</h1>
              <p className="text-sm text-gray-500 dark:text-gray-400">Overview of your store performance</p>
            </div>
            <div className="flex items-center gap-2">
              <div className="hidden items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-500 dark:border-gray-800 dark:bg-gray-900 md:flex">
                <Search className="h-4 w-4" /> <span>Search…</span>
              </div>
              <button className="relative grid h-10 w-10 place-content-center rounded-lg border border-gray-200 bg-white text-gray-500 dark:border-gray-800 dark:bg-gray-900"><Bell className="h-4 w-4" /><span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500" /></button>
              <button onClick={() => setDark(!dark)} className="grid h-10 w-10 place-content-center rounded-lg border border-gray-200 bg-white text-gray-500 dark:border-gray-800 dark:bg-gray-900">{dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}</button>
            </div>
          </div>

          {/* KPIs */}
          <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {ks.map((k, i) => {
              const up = !k.delta.startsWith("-");
              return (
                <div key={i} className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900">
                  <div className="text-sm text-gray-500 dark:text-gray-400">{k.label}</div>
                  <div className="mt-1 text-2xl font-bold">{k.value}</div>
                  <div className={"mt-1 flex items-center gap-1 text-xs " + (up ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400")}>
                    {up ? <TrendingUp className="h-3.5 w-3.5" /> : <TrendingDown className="h-3.5 w-3.5" />}{k.delta}
                  </div>
                </div>
              );
            })}
          </div>

          {/* charts */}
          <div className="mb-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900 lg:col-span-2">
              <div className="mb-4 flex items-center justify-between"><h3 className="font-semibold">Revenue</h3><span className="text-xs text-gray-500 dark:text-gray-400">Last 10 periods</span></div>
              <AreaChart pts={pts} accent={accent} />
            </div>
            <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
              <h3 className="mb-4 font-semibold">Weekly orders</h3>
              <div className="flex h-40 items-end gap-2">
                {bs.map((b, i) => (
                  <div key={i} className="flex flex-1 flex-col items-center gap-2">
                    <div className="flex w-full flex-1 items-end"><div className="w-full rounded-t-md" style={{ height: (b.value / bmax) * 100 + "%", background: accent, minHeight: 2 }} /></div>
                    <div className="text-[10px] text-gray-500 dark:text-gray-400">{b.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* table */}
          <div className="rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900">
            <div className="flex items-center justify-between border-b border-gray-200 p-5 dark:border-gray-800"><h3 className="font-semibold">Recent orders</h3><button className="text-sm font-medium text-indigo-600 dark:text-indigo-400">View all</button></div>
            <table className="w-full text-left text-sm">
              <thead><tr className="text-gray-500 dark:text-gray-400"><th className="px-5 py-3 font-medium">Order</th><th className="px-5 py-3 font-medium">Customer</th><th className="px-5 py-3 font-medium">Status</th><th className="px-5 py-3 font-medium">Total</th></tr></thead>
              <tbody>
                {[["#1042", "Jane Cooper", "Paid", "$129"], ["#1041", "Cody Fisher", "Pending", "$89"], ["#1040", "Esther Howard", "Paid", "$240"], ["#1039", "Jenny Wilson", "Refunded", "$45"]].map((r, i) => (
                  <tr key={i} className="border-t border-gray-100 dark:border-gray-800">
                    <td className="px-5 py-3 font-medium">{r[0]}</td>
                    <td className="px-5 py-3 text-gray-600 dark:text-gray-300">{r[1]}</td>
                    <td className="px-5 py-3"><span className={"rounded-full px-2 py-0.5 text-xs " + (r[2] === "Paid" ? "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300" : r[2] === "Pending" ? "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300" : "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300")}>{r[2]}</span></td>
                    <td className="px-5 py-3 font-medium">{r[3]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
