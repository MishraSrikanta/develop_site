# Inbuilt Scene Library (GLB)

Drop `.glb` or `.gltf` model files into **this folder** and they automatically
appear in the storytelling editor under **Scenes → Scene Library**.

- The file name becomes the scene's display name (e.g. `solar-system.glb` → "Solar System").
- Selecting a scene loads its model into the current story (centered at the origin),
  and it is bundled into the exported Next.js app's `/public/models` folder.
- No code changes needed — discovery is automatic via `import.meta.glob` in
  `src/story/sceneLibrary.ts`.

Tips:
- Keep models reasonably sized (a few MB) so the editor and export stay fast.
- Use lowercase, hyphenated names for clean labels.
