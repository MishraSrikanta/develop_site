import { useEffect } from "react";
import { useStore } from "@/store/useStore";
import Dashboard from "@/components/Dashboard";
import Editor from "@/components/Editor/Editor";
import FontLoader from "@/components/FontLoader";
import SettingsModal from "@/components/SettingsModal";
import StoryRoot from "@/story/StoryRoot";

export default function App() {
  const view = useStore((s) => s.view);
  const appTheme = useStore((s) => s.appTheme);

  useEffect(() => {
    document.documentElement.classList.toggle("app-light", appTheme === "light");
  }, [appTheme]);

  return (
    <>
      <FontLoader />
      {view === "dashboard" ? <Dashboard /> : <Editor />}
      <SettingsModal />
      {/* isolated 3D Storytelling workspace (overlays everything when active) */}
      <StoryRoot />
    </>
  );
}
