import { nanoid } from "nanoid";
import type { StoryProject, SceneObject, SceneLight, StorySection, CameraKey } from "./types";

type ScenePart = Pick<StoryProject, "background" | "objects" | "lights" | "sections">;

const O = (o: Partial<SceneObject>): SceneObject => ({
  id: nanoid(6), name: o.shape || "obj", shape: "box", shading: "standard", color: "#8b8bf0",
  px: 0, py: 0, pz: 0, rx: 0, ry: 0, rz: 0, scale: 1, metalness: 0.5, roughness: 0.4, spin: 0, float: false, ...o,
});
const L = (l: Partial<SceneLight>): SceneLight => ({
  id: nanoid(6), name: l.type || "light", type: "point", color: "#ffffff", color2: "#404040", intensity: 1,
  px: 0, py: 5, pz: 0, tx: 0, ty: 0, tz: 0, distance: 0, angle: 0.5, penumbra: 0.3, width: 4, height: 4, ...l,
});
const cam = (px: number, py: number, pz: number, tx = 0, ty = 0, tz = 0, fov = 50): CameraKey => ({ px, py, pz, tx, ty, tz, fov });
const S = (name: string, c: CameraKey, heading: string, text: string): StorySection => ({
  id: nanoid(6), name, camera: c, overlay: { heading, text, cta: "", align: "left", glass: true }, ease: "easeInOut", elements: [], dur: 1, transition: "none",
});

function rnd(seed: number) { const x = Math.sin(seed) * 43758.5453; return x - Math.floor(x); }

const seaMoon = (): ScenePart => ({
  background: { type: "stars", colorA: "#05060f", colorB: "#070a18", fog: true, fogColor: "#070a18", shaderPreset: "aurora", useCustomShader: false, shaderCode: "", image: "", hdri: "night", worldModel: "" },
  objects: [
    O({ name: "Sea", shape: "plane", shading: "mirror", color: "#0a1428", px: 0, py: -1.5, pz: 0, rx: -Math.PI / 2, scale: 40 }),
    O({ name: "Moon", shape: "sphere", shading: "emissive", color: "#eef3ff", px: 0, py: 7, pz: -22, scale: 2.2 }),
    O({ name: "Moon Glow", shape: "sphere", shading: "emissive", color: "#9fb4ff", px: 0, py: 7, pz: -22.5, scale: 3.4 }),
  ],
  lights: [L({ name: "Moonlight", type: "directional", color: "#9fb4ff", intensity: 1.4, px: 0, py: 12, pz: -10 }), L({ name: "Ambient", type: "ambient", color: "#101830", intensity: 0.7 })],
  sections: [
    S("Calm", cam(0, 1.5, 10, 0, 4, -22), "The still sea", "A moon over quiet water."),
    S("Approach", cam(3, 2.5, 2, 0, 6, -22), "Toward the light", "Its reflection trembles on the surface."),
    S("Rise", cam(0, 6, -4, 0, 8, -22), "Moonrise", "Scroll into the night."),
  ],
});

const jungle = (): ScenePart => ({
  background: { type: "fog", colorA: "#0d1c0d", colorB: "#0d1c0d", fog: true, fogColor: "#13301a", shaderPreset: "aurora", useCustomShader: false, shaderCode: "", image: "", hdri: "forest", worldModel: "" },
  objects: [
    O({ name: "Ground", shape: "plane", shading: "standard", color: "#16361f", px: 0, py: -1, pz: 0, rx: -Math.PI / 2, scale: 60, roughness: 1, metalness: 0 }),
    ...Array.from({ length: 14 }).map((_, i) => O({ name: "Tree", shape: "cone", shading: "standard", color: i % 2 ? "#1f5a2e" : "#2a7a3e", px: (rnd(i) - 0.5) * 28, py: 1.2, pz: (rnd(i + 99) - 0.5) * 28 - 6, scale: 1.5 + rnd(i + 5) * 2, roughness: 1, metalness: 0 })),
  ],
  lights: [L({ name: "Sun", type: "directional", color: "#fff2cc", intensity: 2, px: 8, py: 14, pz: 6 }), L({ name: "Ambient", type: "hemisphere", color: "#bfe6c0", color2: "#16361f", intensity: 0.8 })],
  sections: [
    S("Canopy", cam(0, 2, 12, 0, 1, -6), "Into the wild", "A living, breathing forest."),
    S("Deeper", cam(-6, 1.5, 2, 0, 1.5, -8), "Deeper in", "Light filters through the leaves."),
  ],
});

const city = (): ScenePart => ({
  background: { type: "solid", colorA: "#070710", colorB: "#0b0b18", fog: true, fogColor: "#0b0b1a", shaderPreset: "aurora", useCustomShader: false, shaderCode: "", image: "", hdri: "city", worldModel: "" },
  objects: [
    O({ name: "Street", shape: "plane", shading: "metal", color: "#0a0a14", px: 0, py: -0.5, pz: 0, rx: -Math.PI / 2, scale: 60, roughness: 0.4 }),
    ...Array.from({ length: 22 }).map((_, i) => {
      const h = 2 + rnd(i + 3) * 8;
      return O({ name: "Building", shape: "box", shading: i % 4 === 0 ? "emissive" : "standard", color: i % 4 === 0 ? (i % 8 === 0 ? "#22d3ee" : "#f0518b") : "#15151f", px: (rnd(i) - 0.5) * 34, py: h / 2 - 0.5, pz: (rnd(i + 50) - 0.5) * 34 - 4, scale: 1, metalness: 0.6, roughness: 0.3, rx: 0, ry: 0, rz: 0 });
    }).map((o, i) => ({ ...o, py: 1 + rnd(i + 3) * 4 })),
  ],
  lights: [L({ name: "Neon", type: "point", color: "#22d3ee", intensity: 2.5, px: 0, py: 6, pz: 4, distance: 40 }), L({ name: "Neon 2", type: "point", color: "#f0518b", intensity: 2, px: -8, py: 4, pz: -6, distance: 40 }), L({ name: "Ambient", type: "ambient", color: "#0a0a18", intensity: 0.5 })],
  sections: [
    S("Skyline", cam(0, 4, 16, 0, 3, 0), "Neon nights", "A city that never sleeps."),
    S("Streets", cam(-4, 1.5, 4, 0, 2, -6), "Down below", "Through the glow."),
  ],
});

const solar = (): ScenePart => ({
  background: { type: "space", colorA: "#02030a", colorB: "#04040f", fog: false, fogColor: "#04040f", shaderPreset: "aurora", useCustomShader: false, shaderCode: "", image: "", hdri: "night", worldModel: "" },
  objects: [
    O({ name: "Sun", shape: "sphere", shading: "emissive", color: "#ffcc55", px: 0, py: 0, pz: -6, scale: 3, spin: 0.1 }),
    O({ name: "Planet 1", shape: "sphere", shading: "standard", color: "#c98a5b", px: 6, py: 0.5, pz: -6, scale: 0.7, spin: 0.4, metalness: 0.2, roughness: 0.8 }),
    O({ name: "Planet 2", shape: "sphere", shading: "standard", color: "#5b8ac9", px: -8, py: -1, pz: -10, scale: 1.1, spin: 0.3, metalness: 0.2, roughness: 0.7 }),
    O({ name: "Ringed", shape: "torus", shading: "standard", color: "#d0c0a0", px: 9, py: 2, pz: -14, scale: 1.2, spin: 0.5, rx: 1, metalness: 0.3, roughness: 0.6 }),
  ],
  lights: [L({ name: "Sun Light", type: "point", color: "#ffe0a0", intensity: 3, px: 0, py: 0, pz: -6, distance: 60 }), L({ name: "Ambient", type: "ambient", color: "#0a0a1a", intensity: 0.3 })],
  sections: [
    S("The Sun", cam(0, 1, 6, 0, 0, -6), "A solar system", "Orbits in motion."),
    S("Outer", cam(-10, 3, 2, -8, -1, -10), "Worlds apart", "Drift between planets."),
    S("Deep space", cam(0, 8, 14, 0, 0, -8), "Into the dark", "Scroll to explore."),
  ],
});

export const SCENE_PRESETS: { id: string; name: string; emoji: string; build: () => ScenePart }[] = [
  { id: "sea", name: "Sea & Moon", emoji: "🌙", build: seaMoon },
  { id: "jungle", name: "Jungle", emoji: "🌲", build: jungle },
  { id: "city", name: "Cyber City", emoji: "🏙", build: city },
  { id: "solar", name: "Solar System", emoji: "🪐", build: solar },
];
