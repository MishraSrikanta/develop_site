"use client";
import { useState } from "react";
import { Plus, MoreHorizontal, Moon, Sun, Search } from "lucide-react";

interface DashboardKanbanProps {
  brand?: string;
  title?: string;
  columns?: string[];     // "Column::Card A;Card B;Card C"
  defaultDark?: boolean;
}

const DOT = ["#6366f1", "#f59e0b", "#10b981", "#ef4444", "#06b6d4"];
const parseCols = (a: string[]) => a.map((r) => { const [name, cards] = r.split("::"); return { name: (name || "").trim(), cards: (cards || "").split(";").map((c) => c.trim()).filter(Boolean) }; });

/** Kanban / project-board dashboard model — columns of draggable-looking cards
 *  with per-column add. Self-contained; dark scoped to wrapper. */
export default function DashboardKanban({
  brand = "Boardly",
  title = "Sprint board",
  columns = ["Backlog::Research competitors;Draft spec;Collect feedback", "In progress::Design system;Auth flow", "Review::Landing page", "Done::Project setup;CI pipeline"],
  defaultDark = true,
}: DashboardKanbanProps) {
  const [dark, setDark] = useState(defaultDark);
  const [cols, setCols] = useState(() => parseCols(columns));
  const accent = "#6366f1";

  const addCard = (ci: number) => {
    setCols((prev) => prev.map((c, i) => (i === ci ? { ...c, cards: [...c.cards, "New task"] } : c)));
  };

  return (
    <div className={dark ? "dark" : ""}>
      <div className="flex min-h-screen w-full flex-col bg-gray-50 text-gray-900 dark:bg-gray-950 dark:text-gray-100">
        {/* topbar */}
        <header className="flex items-center justify-between border-b border-gray-200 bg-white px-6 py-4 dark:border-gray-800 dark:bg-gray-900">
          <div className="flex items-center gap-3">
            <span className="grid h-9 w-9 place-content-center rounded-lg text-white" style={{ background: accent }}>{brand.slice(0, 1)}</span>
            <div>
              <div className="text-sm font-semibold">{brand}</div>
              <div className="text-xs text-gray-500 dark:text-gray-400">{title}</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="hidden items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-500 dark:border-gray-800 dark:bg-gray-950 md:flex"><Search className="h-4 w-4" />Search</div>
            <button onClick={() => setDark(!dark)} className="grid h-10 w-10 place-content-center rounded-lg border border-gray-200 bg-white text-gray-500 dark:border-gray-800 dark:bg-gray-900">{dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}</button>
            <button className="rounded-lg px-4 py-2 text-sm font-medium text-white" style={{ background: accent }}>+ New</button>
          </div>
        </header>

        {/* board */}
        <div className="flex flex-1 gap-4 overflow-x-auto p-6">
          {cols.map((col, ci) => (
            <div key={ci} className="flex w-72 shrink-0 flex-col rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
              <div className="flex items-center justify-between px-4 py-3">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: DOT[ci % DOT.length] }} />
                  <span className="text-sm font-semibold">{col.name}</span>
                  <span className="rounded-full bg-gray-100 px-1.5 text-xs text-gray-500 dark:bg-gray-800 dark:text-gray-400">{col.cards.length}</span>
                </div>
                <button className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"><MoreHorizontal className="h-4 w-4" /></button>
              </div>
              <div className="flex-1 space-y-2 px-3 pb-3">
                {col.cards.map((card, i) => (
                  <div key={i} className="cursor-grab rounded-lg border border-gray-200 bg-gray-50 p-3 shadow-sm transition-shadow hover:shadow-md dark:border-gray-800 dark:bg-gray-950">
                    <div className="text-sm font-medium">{card}</div>
                    <div className="mt-2 flex items-center justify-between">
                      <span className="rounded-full px-2 py-0.5 text-[10px]" style={{ background: DOT[ci % DOT.length] + "22", color: DOT[ci % DOT.length] }}>{col.name}</span>
                      <div className="flex -space-x-1.5">
                        {[0, 1].map((a) => <span key={a} className="grid h-5 w-5 place-content-center rounded-full border border-white text-[9px] text-white dark:border-gray-900" style={{ background: DOT[(ci + a) % DOT.length] }}>{String.fromCharCode(65 + ((ci + a + i) % 26))}</span>)}
                      </div>
                    </div>
                  </div>
                ))}
                <button onClick={() => addCard(ci)} className="flex w-full items-center gap-1.5 rounded-lg px-2 py-2 text-sm text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800"><Plus className="h-4 w-4" /> Add card</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
