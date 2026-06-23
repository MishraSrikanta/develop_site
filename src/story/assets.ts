/**
 * Built-in 3D model asset library for the storytelling module.
 * CORS-enabled CDN URLs (jsDelivr / modelviewer.dev) so useGLTF can load them.
 */
export interface AssetModel {
  name: string;
  url: string;
  scale: number; // sensible default scale (models vary wildly in real size)
}

const KH = "https://cdn.jsdelivr.net/gh/KhronosGroup/glTF-Sample-Models@master/2.0";

export const ASSET_MODELS: AssetModel[] = [
  { name: "Astronaut", url: "https://modelviewer.dev/shared-assets/models/Astronaut.glb", scale: 1.4 },
  { name: "Damaged Helmet", url: `${KH}/DamagedHelmet/glTF-Binary/DamagedHelmet.glb`, scale: 1.4 },
  { name: "Duck", url: `${KH}/Duck/glTF-Binary/Duck.glb`, scale: 1.4 },
  { name: "Avocado", url: `${KH}/Avocado/glTF-Binary/Avocado.glb`, scale: 28 },
  { name: "Boom Box", url: `${KH}/BoomBox/glTF-Binary/BoomBox.glb`, scale: 80 },
  { name: "Lantern", url: `${KH}/Lantern/glTF-Binary/Lantern.glb`, scale: 0.18 },
  { name: "Helmet (PBR)", url: `${KH}/SciFiHelmet/glTF-Binary/SciFiHelmet.glb`, scale: 1.2 },
  { name: "Water Bottle", url: `${KH}/WaterBottle/glTF-Binary/WaterBottle.glb`, scale: 14 },
];
