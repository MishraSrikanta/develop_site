import { ParticleFieldLive, GlobalObjectLive, ShaderBackgroundLive } from "@/components/three/ThreeLive";
import type { SceneConfig } from "@/types";

/** Page-wide 3D / shader backdrop, rendered behind every section. */
export default function PageScene({ scene, sticky }: { scene?: SceneConfig; sticky?: boolean }) {
  if (!scene || scene.type === "none") return null;
  return (
    <div
      className={`pointer-events-none ${sticky ? "sticky top-0 h-screen" : "absolute inset-0"} z-0`}
      style={{ opacity: scene.opacity ?? 0.9 }}
    >
      <div className="relative h-full w-full">
        {scene.type === "object" && <GlobalObjectLive shape={scene.shape} shading={scene.shading} color={scene.color} />}
        {scene.type === "particles" && <ParticleFieldLive count={scene.count} color={scene.color} spread={16} />}
        {scene.type === "shader" && <ShaderBackgroundLive preset={scene.preset} color={scene.color} />}
        {scene.type === "image" && scene.image && <div className="h-full w-full bg-cover bg-center" style={{ backgroundImage: `url(${scene.image})` }} />}
      </div>
    </div>
  );
}
