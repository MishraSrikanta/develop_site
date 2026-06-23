import { useState } from "react";
import { Wand2, X, Sparkles, CornerDownLeft } from "lucide-react";
import { useStore } from "@/store/useStore";
import { SECTIONS } from "@/data/sections";

const SUGGESTIONS = [
  "Generate a SaaS landing page",
  "Add a pricing section",
  "Build a portfolio",
  "Suggest a color palette",
  "Add testimonials and FAQ",
];

/** Lightweight, offline AI assistant: maps intent → registry sections + theme tweaks. */
function plan(prompt: string): { blocks: string[]; primary?: string; reply: string } {
  const t = prompt.toLowerCase();
  const has = (...k: string[]) => k.some((x) => t.includes(x));
  const blocks: string[] = [];

  if (has("saas", "landing", "marketing", "startup")) {
    blocks.push("navbar", "hero-center", "logos", "features-grid", "stats", "pricing", "testimonials", "faq", "cta", "footer");
  } else if (has("portfolio")) {
    blocks.push("navbar", "hero-split", "gallery", "team", "contact", "footer");
  } else if (has("blog")) {
    blocks.push("navbar", "hero-center", "features-grid", "cta", "footer");
  } else if (has("dashboard")) {
    blocks.push("navbar", "stats", "features-grid", "footer");
  } else {
    // additive intents
    if (has("hero")) blocks.push(t.includes("3d") ? "hero-3d" : "hero-center");
    if (has("pricing")) blocks.push("pricing");
    if (has("testimonial", "review")) blocks.push("testimonials");
    if (has("faq", "question")) blocks.push("faq");
    if (has("feature")) blocks.push("features-grid");
    if (has("contact", "form")) blocks.push("contact");
    if (has("gallery", "image", "photo")) blocks.push("gallery");
    if (has("team", "about")) blocks.push("team");
    if (has("cta", "call to action")) blocks.push("cta");
    if (has("stat", "metric", "number")) blocks.push("stats");
    if (has("footer")) blocks.push("footer");
    if (has("nav", "header", "menu")) blocks.unshift("navbar");
  }

  const valid = blocks.filter((b) => SECTIONS.some((s) => s.type === b));

  // palette suggestions
  let primary: string | undefined;
  if (has("palette", "color", "colour")) {
    primary = has("warm", "luxury", "gold") ? "#f59e0b" : has("green", "nature") ? "#22c55e" : has("pink", "playful") ? "#ec4899" : "#6d5efc";
  }

  const reply = valid.length
    ? `Added ${valid.length} section${valid.length > 1 ? "s" : ""}: ${valid.join(", ")}.`
    : primary
    ? `Applied a new palette. Try "add a pricing section" next.`
    : `I can generate pages and sections. Try: "${SUGGESTIONS[0]}".`;

  return { blocks: valid, primary, reply };
}

export default function AssistantPanel() {
  const show = useStore((s) => s.showAssistant);
  const setShow = useStore((s) => s.setShowAssistant);
  const addBlock = useStore((s) => s.addBlock);
  const updateTheme = useStore((s) => s.updateTheme);
  const [input, setInput] = useState("");
  const [log, setLog] = useState<{ role: "you" | "ai"; text: string }[]>([
    { role: "ai", text: "Hi! Describe what you want to build and I'll compose it from the section library." },
  ]);

  if (!show) return null;

  const run = (prompt: string) => {
    if (!prompt.trim()) return;
    const { blocks, primary, reply } = plan(prompt);
    blocks.forEach((b) => addBlock(b));
    if (primary) updateTheme({ primary });
    setLog((l) => [...l, { role: "you", text: prompt }, { role: "ai", text: reply }]);
    setInput("");
  };

  return (
    <div className="fixed bottom-0 right-0 z-40 m-3 flex h-[min(560px,80vh)] w-[min(380px,92vw)] flex-col rounded-2xl border border-ink-600 bg-ink-900 shadow-2xl">
      <div className="flex items-center justify-between border-b border-ink-700 px-4 py-3">
        <div className="flex items-center gap-2 font-semibold">
          <span className="grid h-7 w-7 place-items-center rounded-lg bg-brand text-slate-100">
            <Wand2 size={15} />
          </span>
          AI Assistant
        </div>
        <button onClick={() => setShow(false)} className="text-slate-400 hover:text-slate-100">
          <X size={18} />
        </button>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto scroll-thin p-4">
        {log.map((m, i) => (
          <div key={i} className={m.role === "you" ? "text-right" : ""}>
            <span
              className={`inline-block max-w-[85%] rounded-2xl px-3 py-2 text-sm ${
                m.role === "you" ? "bg-brand text-slate-100" : "bg-ink-800 text-slate-200"
              }`}
            >
              {m.text}
            </span>
          </div>
        ))}
      </div>

      <div className="border-t border-ink-700 p-3">
        <div className="mb-2 flex flex-wrap gap-1">
          {SUGGESTIONS.slice(0, 3).map((s) => (
            <button
              key={s}
              onClick={() => run(s)}
              className="flex items-center gap-1 rounded-full bg-ink-800 px-2.5 py-1 text-[11px] text-slate-300 hover:text-slate-100"
            >
              <Sparkles size={11} className="text-brand-400" />
              {s}
            </button>
          ))}
        </div>
        <div className="relative">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && run(input)}
            placeholder="Describe a section or page…"
            className="input !pr-9"
          />
          <button onClick={() => run(input)} className="absolute right-2 top-2 text-brand-400 hover:text-brand">
            <CornerDownLeft size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
