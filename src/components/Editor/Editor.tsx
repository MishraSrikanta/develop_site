import { useEffect } from "react";
import { useStore } from "@/store/useStore";
import TopBar from "./TopBar";
import LeftSidebar from "./LeftSidebar";
import Canvas from "./Canvas";
import RightPanel from "./RightPanel";
import ExportModal from "./ExportModal";
import AssistantPanel from "./AssistantPanel";
import ViewMode from "./ViewMode";

export default function Editor() {
  const showExport = useStore((s) => s.showExport);
  const showView = useStore((s) => s.showView);
  const selectBlock = useStore((s) => s.selectBlock);

  // keyboard: Esc clears selection / closes overlays
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        useStore.getState().setShowExport(false);
        useStore.getState().setShowView(false);
        selectBlock(null);
      }
      // undo / redo (ignore while typing in inputs)
      const tag = (e.target as HTMLElement)?.tagName;
      const typing = tag === "INPUT" || tag === "TEXTAREA" || (e.target as HTMLElement)?.isContentEditable;
      if (!typing && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) useStore.getState().redo();
        else useStore.getState().undo();
      }
      if (!typing && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "y") {
        e.preventDefault();
        useStore.getState().redo();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectBlock]);

  return (
    <div className="flex h-full flex-col bg-ink-950">
      <TopBar />
      <div className="flex min-h-0 flex-1">
        <LeftSidebar />
        <Canvas />
        <RightPanel />
      </div>
      <AssistantPanel />
      {showExport && <ExportModal />}
      {showView && <ViewMode />}
    </div>
  );
}
