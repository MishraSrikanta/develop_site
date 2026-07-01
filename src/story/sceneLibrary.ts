/**
 * Inbuilt scene library — auto-discovers GLB/GLTF models dropped into
 * `src/story/scenes/`. Add files there and they appear in the editor with
 * zero code changes (Vite resolves each to a bundled asset URL).
 */

export interface SceneAsset {
  id: string;   // file name (stable id)
  name: string; // human label derived from the file name
  url: string;  // bundled asset URL (served by Vite / copied into the build)
}

// eager + ?url → each match resolves to its served URL string at build time.
const modules = (import.meta as any).glob("./scenes/*.{glb,gltf,GLB,GLTF}", {
  eager: true,
  query: "?url",
  import: "default",
}) as Record<string, string>;

function labelFromPath(path: string): string {
  const file = path.split("/").pop() || path;
  const base = file.replace(/\.(glb|gltf)$/i, "").replace(/[-_]+/g, " ").trim();
  return base.replace(/\b\w/g, (c) => c.toUpperCase());
}

export const SCENE_LIBRARY: SceneAsset[] = Object.entries(modules)
  .map(([path, url]) => ({ id: path.split("/").pop() || path, name: labelFromPath(path), url }))
  .sort((a, b) => a.name.localeCompare(b.name));
