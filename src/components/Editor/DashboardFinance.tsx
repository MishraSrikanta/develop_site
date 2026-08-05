"use client";
import { useState } from "react";
import { ArrowUpRight, ArrowDownRight, Moon, Sun, Wallet, CreditCard, Plus } from "lucide-react";

interface DashboardFinanceProps {
  brand?: string;
  balance?: string;
  categories?: string[];   // "label::value"
  transactions?: string[]; // "name::amount::date"
  defaultDark?: boolean;
}

const SEG = ["#6366f1", "#22d3ee", "#f59e0b", "#10b981", "#f472b6"];
const parseCat = (a: string[]) => a.map((r) => { const [label, value] = r.split("::"); return { label: (label || "").trim(), value: Number(value) || 0 }; });
const parseTx = (a: string[]) => a.map((r) => { const [name, amount, date] = r.split("::"); return { name: (name || "").trim(), amount: (amount || "").trim(), date: (date || "").trim() }; });

/** Finance / wallet dashboard model — balance card, spend donut and a
 *  transactions list. Self-contained; dark scoped to wrapper. */
export default function DashboardFinance({
  brand = "Vaultly",
  balance = "$48,920.50",
  categories = ["Housing::1200", "Food::640", "Transport::320", "Fun::280", "Other::180"],
  transactions = ["Apple Store::-$1,299::Today", "Salary::+$6,400::Yesterday", "Whole Foods::-$86::Mon", "Netflix::-$15::Sun", "Client payment::+$2,100::Sat"],
  defaultDark = true,
}: DashboardFinanceProps) {
  const [dark, setDark] = useState(defaultDark);
  const accent = "#6366f1";
  const cats = parseCat(categories);
  const total = Math.max(1, cats.reduce((s, c) => s + c.value, 0));
  const txs = parseTx(transactions);

  let off = 0;
  return (
    <div className={dark ? "dark" : ""}>
      <div className="min-h-screen w-full bg-gray-50 p-6 text-gray-900 dark:bg-gray-950 dark:text-gray-100">
        <div className="mx-auto max-w-5xl">
          {/* topbar */}
          <div className="mb-6 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="grid h-9 w-9 place-content-center rounded-lg text-white" style={{ background: accent }}><Wallet className="h-4 w-4" /></span>
              <div className="text-lg font-semibold">{brand}</div>
            </div>
            <button onClick={() => setDark(!dark)} className="grid h-10 w-10 place-content-center rounded-lg border border-gray-200 bg-white text-gray-500 dark:border-gray-800 dark:bg-gray-900">{dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}</button>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {/* balance card */}
            <div className="rounded-2xl p-6 text-white shadow-lg lg:col-span-2" style={{ background: "linear-gradient(135deg," + accent + ",#0b1020)" }}>
              <div className="flex items-center justify-between">
                <span className="text-sm text-white/70">Total balance</span>
                <CreditCard className="h-5 w-5 text-white/70" />
              </div>
              <div className="mt-2 text-4xl font-bold tracking-tight">{balance}</div>
              <div className="mt-6 flex gap-3">
                <button className="flex items-center gap-1.5 rounded-lg bg-white/15 px-4 py-2 text-sm font-medium backdrop-blur"><Plus className="h-4 w-4" /> Add funds</button>
                <button className="flex items-center gap-1.5 rounded-lg bg-white/15 px-4 py-2 text-sm font-medium backdrop-blur"><ArrowUpRight className="h-4 w-4" /> Send</button>
              </div>
            </div>

            {/* spend donut */}
            <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
              <h3 className="mb-4 font-semibold">Spending</h3>
              <div className="flex items-center gap-4">
                <svg viewBox="0 0 42 42" className="h-28 w-28 -rotate-90">
                  {cats.map((c, i) => {
                    const dash = (c.value / total) * 100;
                    const seg = <circle key={i} cx="21" cy="21" r="15.9155" fill="transparent" stroke={SEG[i % SEG.length]} strokeWidth="5" strokeDasharray={dash + " " + (100 - dash)} strokeDashoffset={-off} />;
                    off += dash;
                    return seg;
                  })}
                </svg>
                <div className="space-y-1.5">
                  {cats.map((c, i) => (
                    <div key={i} className="flex items-center gap-2 text-xs">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ background: SEG[i % SEG.length] }} />
                      <span className="text-gray-600 dark:text-gray-300">{c.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* transactions */}
          <div className="mt-6 rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900">
            <div className="border-b border-gray-200 p-5 dark:border-gray-800"><h3 className="font-semibold">Recent transactions</h3></div>
            <div className="divide-y divide-gray-100 dark:divide-gray-800">
              {txs.map((t, i) => {
                const inc = t.amount.startsWith("+");
                return (
                  <div key={i} className="flex items-center justify-between px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <span className={"grid h-9 w-9 place-content-center rounded-full " + (inc ? "bg-green-100 text-green-600 dark:bg-green-900/40 dark:text-green-400" : "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300")}>{inc ? <ArrowDownRight className="h-4 w-4" /> : <ArrowUpRight className="h-4 w-4" />}</span>
                      <div>
                        <div className="text-sm font-medium">{t.name}</div>
                        <div className="text-xs text-gray-500 dark:text-gray-400">{t.date}</div>
                      </div>
                    </div>
                    <div className={"text-sm font-semibold " + (inc ? "text-green-600 dark:text-green-400" : "")}>{t.amount}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
