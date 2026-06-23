import { useStory } from "./store";
import StoryEditor from "./StoryEditor";

/** Mounts the isolated Storytelling workspace on top of everything when active. */
export default function StoryRoot() {
  const active = useStory((s) => s.active);
  if (!active) return null;
  return <StoryEditor />;
}
