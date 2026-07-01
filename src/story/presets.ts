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

/* ----------------------------------------------------------------------------
 * Composite mesh helpers — build richer objects from primitives + per-axis scale.
 * The box base mesh is 1.4³, so a box helper divides target dimensions by 1.4.
 * -------------------------------------------------------------------------- */
const BX = 1.4;
/** A box sized in world units (w,h,d) centred at (x,y,z). */
const boxOf = (o: Partial<SceneObject>, w: number, h: number, d: number): SceneObject =>
  O({ shape: "box", scale: 1, scaleX: w / BX, scaleY: h / BX, scaleZ: d / BX, ...o });

const tree = (x: number, z: number, s = 1, leaf = "#2f7d3e"): SceneObject[] => [
  O({ name: "Trunk", shape: "cylinder", color: "#5a3a22", px: x, py: 0.7 * s, pz: z, scale: s, scaleX: 0.28, scaleZ: 0.28, scaleY: 0.85, roughness: 1, metalness: 0 }),
  O({ name: "Leaves", shape: "icosahedron", color: leaf, px: x, py: 1.95 * s, pz: z, scale: 1.05 * s, roughness: 1, metalness: 0 }),
  O({ name: "Leaves", shape: "icosahedron", color: leaf, px: x + 0.45 * s, py: 2.4 * s, pz: z - 0.3 * s, scale: 0.7 * s, roughness: 1, metalness: 0 }),
];
const pine = (x: number, z: number, s = 1, leaf = "#1f5a2e"): SceneObject[] => [
  O({ name: "Trunk", shape: "cylinder", color: "#4a2f1a", px: x, py: 0.5 * s, pz: z, scale: s, scaleX: 0.18, scaleZ: 0.18, scaleY: 0.6, roughness: 1, metalness: 0 }),
  O({ name: "Pine", shape: "cone", color: leaf, px: x, py: 1.5 * s, pz: z, scale: 1.25 * s, roughness: 1, metalness: 0 }),
  O({ name: "Pine", shape: "cone", color: leaf, px: x, py: 2.4 * s, pz: z, scale: 0.9 * s, roughness: 1, metalness: 0 }),
  O({ name: "Pine", shape: "cone", color: leaf, px: x, py: 3.15 * s, pz: z, scale: 0.55 * s, roughness: 1, metalness: 0 }),
];
const palm = (x: number, z: number, s = 1): SceneObject[] => {
  const fronds = Array.from({ length: 6 }).map((_, k) => {
    const a = (k / 6) * Math.PI * 2;
    return O({ name: "Frond", shape: "cone", color: "#2f8f4a", px: x + Math.cos(a) * 0.7 * s, py: 3.0 * s, pz: z + Math.sin(a) * 0.7 * s, scale: s, scaleX: 0.22, scaleY: 1.5, scaleZ: 0.22, rx: Math.sin(a) * 1.0, rz: Math.cos(a) * 1.0, roughness: 1, metalness: 0 });
  });
  return [
    O({ name: "Palm trunk", shape: "cylinder", color: "#9a7440", px: x, py: 1.5 * s, pz: z, scale: s, scaleX: 0.16, scaleZ: 0.16, scaleY: 1.7, roughness: 1, metalness: 0, rz: 0.12 }),
    ...fronds,
    O({ name: "Coconuts", shape: "icosahedron", color: "#3a2a14", px: x, py: 2.75 * s, pz: z, scale: 0.2 * s }),
  ];
};
const building = (x: number, z: number, w: number, h: number, d: number, style: "dark" | "glass" | "neon" = "dark", seed = 0): SceneObject[] => {
  const color = style === "neon" ? "#0e0e1a" : style === "glass" ? "#16263a" : "#1b1b26";
  const out: SceneObject[] = [boxOf({ name: "Building", color, shading: style === "glass" ? "glass" : "standard", px: x, py: h / 2, pz: z, metalness: style === "glass" ? 0.2 : 0.55, roughness: style === "glass" ? 0.08 : 0.45 }, w, h, d)];
  const rows = Math.max(1, Math.min(6, Math.floor(h / 3)));
  for (let r = 0; r < rows; r++) {
    const lit = style === "neon" ? (r % 2 ? "#22d3ee" : "#f0518b") : rnd(seed + r) > 0.4 ? "#fce9a8" : "#3a4a66";
    out.push(boxOf({ name: "Windows", shading: lit.startsWith("#3") ? "standard" : "emissive", color: lit, px: x, py: 1.4 + r * (h / (rows + 0.5)), pz: z + d / 2 + 0.04 }, w * 0.78, 0.28, 0.06));
  }
  return out;
};
const lamp = (x: number, z: number): SceneObject[] => [
  O({ name: "Pole", shape: "cylinder", color: "#202028", px: x, py: 1.6, pz: z, scale: 1, scaleX: 0.07, scaleZ: 0.07, scaleY: 1.8, metalness: 0.7, roughness: 0.4 }),
  O({ name: "Bulb", shape: "sphere", shading: "emissive", color: "#ffdf9e", px: x, py: 3.1, pz: z, scale: 0.22 }),
];
const rock = (x: number, z: number, s = 1): SceneObject[] => [
  O({ name: "Rock", shape: "icosahedron", color: "#6b6b73", px: x, py: 0.3 * s, pz: z, scale: 0.6 * s, scaleY: 0.6, rx: rnd(x) * 3, ry: rnd(z) * 3, roughness: 1, metalness: 0.05 }),
];
const bush = (x: number, z: number, s = 1, c = "#2c6e3a"): SceneObject[] => [
  O({ name: "Bush", shape: "icosahedron", color: c, px: x, py: 0.4 * s, pz: z, scale: 0.6 * s, roughness: 1, metalness: 0 }),
];
const flower = (x: number, z: number, c: string): SceneObject[] => [
  O({ name: "Stem", shape: "cylinder", color: "#2c6e3a", px: x, py: 0.3, pz: z, scale: 1, scaleX: 0.04, scaleZ: 0.04, scaleY: 0.35 }),
  O({ name: "Bloom", shape: "icosahedron", shading: "emissive", color: c, px: x, py: 0.65, pz: z, scale: 0.18 }),
];
const column = (x: number, z: number, h = 6): SceneObject[] => [
  boxOf({ name: "Base", color: "#cfc7b3", px: x, py: 0.25, pz: z, roughness: 0.8 }, 1.4, 0.5, 1.4),
  O({ name: "Column", shape: "cylinder", color: "#e6dfca", px: x, py: h / 2 + 0.4, pz: z, scale: 1, scaleX: 0.45, scaleZ: 0.45, scaleY: h / 1.8, roughness: 0.7, metalness: 0.05 }),
  boxOf({ name: "Cap", color: "#cfc7b3", px: x, py: h + 0.5, pz: z, roughness: 0.8 }, 1.6, 0.5, 1.6),
];
const cloud = (x: number, y: number, z: number, s = 1, c = "#ffffff"): SceneObject[] => [
  O({ name: "Cloud", shape: "icosahedron", shading: "standard", color: c, px: x, py: y, pz: z, scale: 1.2 * s, scaleY: 0.55, roughness: 1, metalness: 0, float: true }),
  O({ name: "Cloud", shape: "icosahedron", shading: "standard", color: c, px: x + 1.1 * s, py: y - 0.1, pz: z, scale: 0.9 * s, scaleY: 0.5, roughness: 1, metalness: 0, float: true }),
  O({ name: "Cloud", shape: "icosahedron", shading: "standard", color: c, px: x - 1.1 * s, py: y - 0.1, pz: z + 0.3, scale: 0.85 * s, scaleY: 0.5, roughness: 1, metalness: 0, float: true }),
];
const crystal = (x: number, z: number, s = 1, c = "#9b6bff", y = 0): SceneObject[] => [
  O({ name: "Crystal", shape: "icosahedron", shading: "glass", color: c, px: x, py: y + 1.1 * s, pz: z, scale: 0.6 * s, scaleY: 2.4, rz: (rnd(x) - 0.5) * 0.4, roughness: 0.05, metalness: 0.1 }),
  O({ name: "Crystal glow", shape: "icosahedron", shading: "emissive", color: c, px: x, py: y + 0.9 * s, pz: z, scale: 0.28 * s, scaleY: 1.8 }),
];
const mushroom = (x: number, z: number, s = 1, cap = "#ff5d8f"): SceneObject[] => [
  O({ name: "Stem", shape: "cylinder", color: "#e8e0d0", px: x, py: 0.7 * s, pz: z, scale: s, scaleX: 0.3, scaleZ: 0.3, scaleY: 0.9, roughness: 0.9 }),
  O({ name: "Cap", shape: "sphere", shading: "emissive", color: cap, px: x, py: 1.5 * s, pz: z, scale: 0.85 * s, scaleY: 0.6 }),
];
const fish = (x: number, y: number, z: number, c = "#ffae42"): SceneObject[] => [
  O({ name: "Fish", shape: "icosahedron", shading: "emissive", color: c, px: x, py: y, pz: z, scale: 0.18, scaleX: 2, float: true }),
];
const cactus = (x: number, z: number, s = 1): SceneObject[] => [
  O({ name: "Cactus", shape: "cylinder", color: "#3a7d44", px: x, py: 1 * s, pz: z, scale: s, scaleX: 0.35, scaleZ: 0.35, scaleY: 1.2, roughness: 0.9 }),
  O({ name: "Arm", shape: "cylinder", color: "#3a7d44", px: x + 0.5 * s, py: 1.3 * s, pz: z, scale: s, scaleX: 0.18, scaleZ: 0.18, scaleY: 0.5, roughness: 0.9 }),
  O({ name: "Arm", shape: "cylinder", color: "#3a7d44", px: x - 0.5 * s, py: 1.1 * s, pz: z, scale: s, scaleX: 0.18, scaleZ: 0.18, scaleY: 0.4, roughness: 0.9 }),
];
const peak = (x: number, z: number, s = 1, snow = true): SceneObject[] => [
  O({ name: "Mountain", shape: "cone", color: "#5a5f6b", px: x, py: 3 * s, pz: z, scale: 3 * s, scaleX: 1.4, scaleZ: 1.4, roughness: 1, metalness: 0.05 }),
  ...(snow ? [O({ name: "Snow cap", shape: "cone", color: "#eef4ff", px: x, py: 5.4 * s, pz: z, scale: 1.4 * s, roughness: 1, metalness: 0 })] : []),
];
const SKY = { useCustomShader: false, shaderCode: "", shaderPreset: "aurora" } as const;
const noWorld = { image: "", worldModel: "" } as const;

/* ============================ SCENES ============================ */

const seaMoon = (): ScenePart => ({
  background: { type: "stars", colorA: "#05060f", colorB: "#070a18", fog: true, fogColor: "#070a18", hdri: "night", ...SKY, ...noWorld },
  objects: [
    O({ name: "Sea", shape: "plane", shading: "mirror", color: "#0a1428", px: 0, py: -1.5, pz: 0, rx: -Math.PI / 2, scale: 50 }),
    O({ name: "Moon", shape: "sphere", shading: "emissive", color: "#eef3ff", px: 0, py: 8, pz: -24, scale: 2.4 }),
    O({ name: "Moon glow", shape: "sphere", shading: "emissive", color: "#9fb4ff", px: 0, py: 8, pz: -24.6, scale: 3.8 }),
    ...rock(-7, -8, 1.6), ...rock(8, -12, 2.2), ...rock(4, -4, 1),
  ],
  lights: [L({ name: "Moonlight", type: "directional", color: "#9fb4ff", intensity: 1.5, px: 0, py: 12, pz: -10 }), L({ name: "Ambient", type: "ambient", color: "#101830", intensity: 0.65 })],
  sections: [
    S("Calm", cam(0, 1.5, 10, 0, 5, -24), "The still sea", "A moon over quiet water."),
    S("Approach", cam(3, 2.5, 2, 0, 7, -24), "Toward the light", "Its reflection trembles on the surface."),
    S("Rise", cam(0, 6, -4, 0, 8, -24), "Moonrise", "Scroll into the night."),
  ],
});

const seaShore = (): ScenePart => ({
  background: { type: "gradient", colorA: "#fde9c8", colorB: "#7fc7e8", fog: true, fogColor: "#cfe8f2", hdri: "sunset", ...SKY, ...noWorld },
  objects: [
    O({ name: "Ocean", shape: "plane", shading: "mirror", color: "#1e6f8f", px: 0, py: -1.2, pz: -14, rx: -Math.PI / 2, scale: 60 }),
    O({ name: "Beach", shape: "plane", shading: "standard", color: "#e6cf9a", px: 0, py: -1.1, pz: 10, rx: -Math.PI / 2, scale: 1, scaleX: 24, scaleZ: 9, roughness: 1, metalness: 0 }),
    O({ name: "Sun", shape: "sphere", shading: "emissive", color: "#ffd27a", px: -6, py: 6, pz: -34, scale: 2.6 }),
    ...palm(-6, 6, 1.3), ...palm(6, 4, 1.1), ...palm(2, 9, 0.9),
    ...rock(-9, 2, 1.4), ...rock(9, -1, 1.8),
  ],
  lights: [L({ name: "Sun", type: "directional", color: "#ffe6b0", intensity: 2.2, px: -6, py: 10, pz: -10 }), L({ name: "Sky", type: "hemisphere", color: "#bfe2ff", color2: "#e6cf9a", intensity: 0.9 })],
  sections: [
    S("Shore", cam(0, 2, 12, 0, 1, -10), "Golden shore", "Where the sea meets the sand."),
    S("Palms", cam(-6, 2.5, 6, -6, 2, 0), "Under the palms", "Salt air and slow waves."),
    S("Sunset", cam(0, 3, 0, -6, 5, -34), "Toward the sun", "Scroll into the horizon."),
  ],
});

const island = (): ScenePart => ({
  background: { type: "gradient", colorA: "#bfe6ff", colorB: "#3a9bd1", fog: true, fogColor: "#bfe6ff", hdri: "sunset", ...SKY, ...noWorld },
  objects: [
    O({ name: "Ocean", shape: "plane", shading: "mirror", color: "#1b7fa8", px: 0, py: -1.6, pz: 0, rx: -Math.PI / 2, scale: 80 }),
    O({ name: "Island", shape: "sphere", shading: "standard", color: "#d9c089", px: 0, py: -1.8, pz: -6, scale: 6, scaleY: 0.5, roughness: 1, metalness: 0 }),
    O({ name: "Hill", shape: "icosahedron", shading: "standard", color: "#cdae72", px: 1, py: 0.2, pz: -7, scale: 2.4, scaleY: 0.9, roughness: 1, metalness: 0 }),
    ...palm(-2, -4, 1.2), ...palm(2.5, -7, 1.4), ...palm(0, -9, 1),
    ...bush(-3, -3, 1.2, "#2f8f4a"), ...bush(3, -5, 1, "#2f8f4a"),
    ...rock(-4, -2, 1), ...rock(4, -3, 1.2),
  ],
  lights: [L({ name: "Sun", type: "directional", color: "#fff0cc", intensity: 2.3, px: 8, py: 14, pz: 6 }), L({ name: "Sky", type: "hemisphere", color: "#cfeaff", color2: "#1b7fa8", intensity: 1 })],
  sections: [
    S("Open water", cam(0, 3, 16, 0, 0, -6), "A lone island", "Surrounded by endless blue."),
    S("Ashore", cam(-5, 2, 4, 0, 1, -6), "Make landfall", "Palms sway in the trade winds."),
    S("Above", cam(0, 10, 8, 0, 0, -6), "From above", "Scroll to drift away."),
  ],
});

const garden = (): ScenePart => ({
  background: { type: "gradient", colorA: "#dff3d6", colorB: "#88c0e8", fog: true, fogColor: "#dff3d6", hdri: "park", ...SKY, ...noWorld },
  objects: [
    O({ name: "Lawn", shape: "plane", shading: "standard", color: "#3c8a3f", px: 0, py: -0.5, pz: 0, rx: -Math.PI / 2, scale: 50, roughness: 1, metalness: 0 }),
    O({ name: "Path", shape: "plane", shading: "standard", color: "#cbb483", px: 0, py: -0.48, pz: 0, rx: -Math.PI / 2, scale: 1, scaleX: 2.5, scaleZ: 30, roughness: 1, metalness: 0 }),
    // fountain
    O({ name: "Fountain basin", shape: "cylinder", color: "#b9c2cc", px: 0, py: 0, pz: -10, scale: 1, scaleX: 2.2, scaleZ: 2.2, scaleY: 0.4, roughness: 0.8 }),
    O({ name: "Water", shape: "cylinder", shading: "glass", color: "#7fd3ff", px: 0, py: 0.25, pz: -10, scale: 1, scaleX: 1.9, scaleZ: 1.9, scaleY: 0.1 }),
    O({ name: "Jet", shape: "cylinder", shading: "emissive", color: "#bfe9ff", px: 0, py: 1, pz: -10, scale: 1, scaleX: 0.15, scaleZ: 0.15, scaleY: 1, float: true }),
    ...tree(-7, -4, 1.4), ...tree(7, -6, 1.6), ...tree(-6, -12, 1.2), ...tree(8, -14, 1.3),
    ...bush(-3, -2), ...bush(3, -2), ...bush(-3, -16), ...bush(3, -16),
    ...flower(-2.5, -5, "#ff5d8f"), ...flower(2.5, -5, "#ffd23f"), ...flower(-2.5, -8, "#ff9f43"), ...flower(2.5, -8, "#a55eea"), ...flower(-2.5, -12, "#ff5d8f"), ...flower(2.5, -12, "#54d6ff"),
  ],
  lights: [L({ name: "Sun", type: "directional", color: "#fff4d6", intensity: 2, px: 6, py: 14, pz: 8 }), L({ name: "Sky", type: "hemisphere", color: "#d6f0ff", color2: "#3c8a3f", intensity: 1 })],
  sections: [
    S("Garden gate", cam(0, 2.5, 14, 0, 1, -4), "The garden", "A path winds through the green."),
    S("Fountain", cam(0, 2, 0, 0, 1, -10), "By the fountain", "Water catches the afternoon light."),
    S("Wander", cam(-6, 2, -6, 0, 1, -12), "Wander deeper", "Scroll along the path."),
  ],
});

const forest = (): ScenePart => ({
  background: { type: "fog", colorA: "#0d1c0d", colorB: "#13301a", fog: true, fogColor: "#16331c", hdri: "forest", ...SKY, ...noWorld },
  objects: [
    O({ name: "Ground", shape: "plane", shading: "standard", color: "#16361f", px: 0, py: -1, pz: 0, rx: -Math.PI / 2, scale: 70, roughness: 1, metalness: 0 }),
    ...Array.from({ length: 16 }).flatMap((_, i) => pine((rnd(i) - 0.5) * 34, (rnd(i + 99) - 0.5) * 34 - 6, 1.2 + rnd(i + 5) * 1.4, i % 2 ? "#1f5a2e" : "#27713a")),
    ...Array.from({ length: 8 }).flatMap((_, i) => bush((rnd(i + 3) - 0.5) * 26, (rnd(i + 40) - 0.5) * 26 - 4, 1 + rnd(i) * 0.6)),
    ...rock(-5, -3, 1.4), ...rock(6, -9, 1.8),
  ],
  lights: [L({ name: "Sun shafts", type: "directional", color: "#fff2cc", intensity: 2.1, px: 8, py: 16, pz: 6 }), L({ name: "Ambient", type: "hemisphere", color: "#bfe6c0", color2: "#16361f", intensity: 0.85 })],
  sections: [
    S("Treeline", cam(0, 2, 14, 0, 2, -6), "Into the woods", "A quiet pine forest."),
    S("Deeper", cam(-6, 1.8, 2, 0, 2, -8), "Deeper in", "Light filters through the canopy."),
    S("Clearing", cam(4, 2.4, -8, 0, 2, -12), "A clearing", "Scroll to keep walking."),
  ],
});

const city = (): ScenePart => ({
  background: { type: "solid", colorA: "#070710", colorB: "#0b0b18", fog: true, fogColor: "#0b0b1a", hdri: "city", ...SKY, ...noWorld },
  objects: [
    O({ name: "Ground", shape: "plane", shading: "metal", color: "#0a0a12", px: 0, py: -0.5, pz: 0, rx: -Math.PI / 2, scale: 80, roughness: 0.5, metalness: 0.4 }),
    // road down the middle + lane markings
    O({ name: "Road", shape: "plane", shading: "standard", color: "#15151c", px: 0, py: -0.48, pz: 0, rx: -Math.PI / 2, scale: 1, scaleX: 5, scaleZ: 60, roughness: 0.7 }),
    ...Array.from({ length: 10 }).map((_, i) => O({ name: "Lane", shape: "box", shading: "emissive", color: "#e8e8b0", px: 0, py: -0.42, pz: -22 + i * 5, scale: 1, scaleX: 0.12, scaleY: 0.02, scaleZ: 1.3 })),
    // buildings flanking the road
    ...Array.from({ length: 12 }).flatMap((_, i) => {
      const side = i % 2 ? 1 : -1;
      const x = side * (5 + rnd(i) * 9);
      const z = -26 + (i >> 1) * 9 + rnd(i + 9) * 2;
      const h = 6 + rnd(i + 3) * 12;
      const style = rnd(i + 7) > 0.6 ? "neon" : rnd(i + 2) > 0.5 ? "glass" : "dark";
      return building(x, z, 3 + rnd(i) * 2, h, 3 + rnd(i + 1) * 2, style as any, i);
    }),
    ...lamp(-3, 6), ...lamp(3, 2), ...lamp(-3, -6), ...lamp(3, -14),
  ],
  lights: [L({ name: "Neon", type: "point", color: "#22d3ee", intensity: 2.6, px: 0, py: 6, pz: 4, distance: 45 }), L({ name: "Neon 2", type: "point", color: "#f0518b", intensity: 2.2, px: -8, py: 4, pz: -8, distance: 45 }), L({ name: "Ambient", type: "ambient", color: "#0a0a18", intensity: 0.5 })],
  sections: [
    S("Skyline", cam(0, 5, 18, 0, 4, -6), "Neon nights", "A city that never sleeps."),
    S("Down the road", cam(0, 1.6, 8, 0, 2, -20), "On the street", "Driving through the glow."),
    S("Crossing", cam(-5, 2, -6, 0, 2, -16), "City lights", "Scroll down the avenue."),
  ],
});

const room = (): ScenePart => ({
  background: { type: "solid", colorA: "#1a1622", colorB: "#1a1622", fog: false, fogColor: "#1a1622", hdri: "apartment", ...SKY, ...noWorld },
  objects: [
    O({ name: "Floor", shape: "plane", shading: "standard", color: "#6b4a32", px: 0, py: -1, pz: 0, rx: -Math.PI / 2, scale: 1, scaleX: 7, scaleZ: 7, roughness: 0.8, metalness: 0.05 }),
    boxOf({ name: "Back wall", color: "#cdbfb0", px: 0, py: 2, pz: -7, roughness: 0.9 }, 14, 6, 0.3),
    boxOf({ name: "Left wall", color: "#bfb0a2", px: -7, py: 2, pz: 0, roughness: 0.9 }, 0.3, 6, 14),
    // window with glow
    boxOf({ name: "Window", shading: "emissive", color: "#bfe0ff", px: 0, py: 2.4, pz: -6.8 }, 4, 2.6, 0.1),
    // furniture: sofa, table, lamp, rug
    boxOf({ name: "Sofa", color: "#7a5bd6", px: -3, py: -0.2, pz: -4, roughness: 0.9 }, 4, 1.4, 1.6),
    boxOf({ name: "Sofa back", color: "#6b4fc0", px: -3, py: 0.6, pz: -4.7, roughness: 0.9 }, 4, 1, 0.4),
    boxOf({ name: "Table", color: "#3a2a1c", px: 1, py: -0.4, pz: -2, roughness: 0.6 }, 2, 0.5, 1.2),
    O({ name: "Rug", shape: "plane", shading: "standard", color: "#c0436b", px: -1, py: -0.97, pz: -3, rx: -Math.PI / 2, scale: 1, scaleX: 3, scaleZ: 2.4, roughness: 1 }),
    O({ name: "Lamp", shape: "cone", shading: "emissive", color: "#ffdf9e", px: 4, py: 1.6, pz: -5, scale: 0.7 }),
    O({ name: "Plant pot", shape: "cylinder", color: "#9a5a3a", px: 5, py: -0.4, pz: -2, scale: 1, scaleX: 0.4, scaleZ: 0.4, scaleY: 0.4 }),
    ...bush(5, -2, 1.4, "#2c6e3a"),
  ],
  lights: [L({ name: "Window light", type: "directional", color: "#cfe6ff", intensity: 1.6, px: 0, py: 6, pz: -6 }), L({ name: "Lamp glow", type: "point", color: "#ffd9a0", intensity: 1.8, px: 4, py: 2, pz: -5, distance: 12 }), L({ name: "Ambient", type: "ambient", color: "#2a2436", intensity: 0.6 })],
  sections: [
    S("The room", cam(0, 1.5, 7, 0, 1, -4), "A quiet room", "Warm light through the window."),
    S("By the sofa", cam(-3, 1, 1, -3, 0.5, -4), "Settle in", "Every corner tells a story."),
    S("The window", cam(0, 1.6, 0, 0, 2, -7), "Outside in", "Scroll toward the light."),
  ],
});

const hall = (): ScenePart => ({
  background: { type: "solid", colorA: "#0e0c1a", colorB: "#0e0c1a", fog: true, fogColor: "#0e0c1a", hdri: "lobby", ...SKY, ...noWorld },
  objects: [
    O({ name: "Floor", shape: "plane", shading: "mirror", color: "#15131f", px: 0, py: -1, pz: -10, rx: -Math.PI / 2, scale: 1, scaleX: 8, scaleZ: 30, roughness: 0.4 }),
    boxOf({ name: "Ceiling", color: "#1a1730", px: 0, py: 7, pz: -10, roughness: 0.9 }, 12, 0.4, 40),
    boxOf({ name: "Left wall", color: "#1c1932", px: -6, py: 3, pz: -10, roughness: 0.9 }, 0.4, 8, 40),
    boxOf({ name: "Right wall", color: "#1c1932", px: 6, py: 3, pz: -10, roughness: 0.9 }, 0.4, 8, 40),
    ...Array.from({ length: 6 }).flatMap((_, i) => [...column(-4, -2 - i * 5, 6), ...column(4, -2 - i * 5, 6)]),
    ...Array.from({ length: 6 }).map((_, i) => O({ name: "Chandelier", shape: "sphere", shading: "emissive", color: "#ffe6b0", px: 0, py: 5.6, pz: -2 - i * 5, scale: 0.4, float: true })),
    O({ name: "End light", shape: "plane", shading: "emissive", color: "#ffe6b0", px: 0, py: 3, pz: -29, scale: 1, scaleX: 3, scaleZ: 4 }),
  ],
  lights: [L({ name: "Chandeliers", type: "point", color: "#ffe6b0", intensity: 2.4, px: 0, py: 5, pz: -8, distance: 40 }), L({ name: "Fill", type: "point", color: "#9fb4ff", intensity: 1.2, px: 0, py: 3, pz: -20, distance: 40 }), L({ name: "Ambient", type: "ambient", color: "#15132a", intensity: 0.5 })],
  sections: [
    S("Grand hall", cam(0, 2, 8, 0, 2, -10), "The grand hall", "Columns recede into the dark."),
    S("The aisle", cam(0, 1.6, -2, 0, 2, -20), "Down the aisle", "Footsteps echo on marble."),
    S("The end", cam(0, 2.4, -16, 0, 2, -29), "Toward the light", "Scroll to the far end."),
  ],
});

const solar = (): ScenePart => ({
  background: { type: "space", colorA: "#02030a", colorB: "#04040f", fog: false, fogColor: "#04040f", hdri: "night", ...SKY, ...noWorld },
  objects: [
    O({ name: "Sun", shape: "sphere", shading: "emissive", color: "#ffcc55", px: 0, py: 0, pz: -6, scale: 3.2, spin: 0.1 }),
    O({ name: "Sun corona", shape: "sphere", shading: "emissive", color: "#ff9a3c", px: 0, py: 0, pz: -6.4, scale: 4, float: true }),
    O({ name: "Mercury", shape: "sphere", shading: "standard", color: "#9a8a7a", px: 6, py: 0.3, pz: -6, scale: 0.45, spin: 0.5, roughness: 0.9, metalness: 0.1 }),
    O({ name: "Earth", shape: "sphere", shading: "standard", color: "#3a7bd5", px: -8, py: -0.5, pz: -10, scale: 1, spin: 0.4, roughness: 0.7, metalness: 0.1 }),
    O({ name: "Moon", shape: "sphere", shading: "standard", color: "#cccccc", px: -10, py: 0.4, pz: -10, scale: 0.3, spin: 0.6, roughness: 1 }),
    O({ name: "Mars", shape: "sphere", shading: "standard", color: "#c1502e", px: 10, py: 1, pz: -13, scale: 0.6, spin: 0.4, roughness: 0.9 }),
    O({ name: "Saturn", shape: "sphere", shading: "standard", color: "#d8c08a", px: -13, py: 2.5, pz: -18, scale: 1.4, spin: 0.3, roughness: 0.7 }),
    O({ name: "Rings", shape: "torus", shading: "standard", color: "#cbb888", px: -13, py: 2.5, pz: -18, scale: 2.4, scaleY: 0.06, rx: 1.2, spin: 0.2, roughness: 0.6 }),
    ...Array.from({ length: 24 }).map((_, i) => { const a = (i / 24) * Math.PI * 2; return O({ name: "Asteroid", shape: "icosahedron", color: "#7a6a5a", px: Math.cos(a) * 16, py: Math.sin(a * 2) * 1.5, pz: -10 + Math.sin(a) * 16, scale: 0.12 + rnd(i) * 0.12, spin: 0.4, roughness: 1 }); }),
  ],
  lights: [L({ name: "Sun light", type: "point", color: "#ffe0a0", intensity: 3.2, px: 0, py: 0, pz: -6, distance: 80 }), L({ name: "Ambient", type: "ambient", color: "#0a0a1a", intensity: 0.28 })],
  sections: [
    S("The Sun", cam(0, 1, 6, 0, 0, -6), "A solar system", "Worlds turning in the dark."),
    S("Inner worlds", cam(-9, 2, 1, -8, 0, -10), "Inner worlds", "Drift past the planets."),
    S("Saturn", cam(-13, 4, -10, -13, 2, -18), "The ringed giant", "Scroll into deep space."),
  ],
});

/* ===== NATURE ===== */
const mountain = (): ScenePart => ({
  background: { type: "gradient", colorA: "#cfe8ff", colorB: "#7fb0e0", fog: true, fogColor: "#dbeefb", hdri: "dawn", ...SKY, ...noWorld },
  objects: [
    O({ name: "Valley", shape: "plane", shading: "standard", color: "#3f7a4a", px: 0, py: -1, pz: 0, rx: -Math.PI / 2, scale: 90, roughness: 1, metalness: 0 }),
    O({ name: "River", shape: "plane", shading: "mirror", color: "#2a6f9f", px: 0, py: -0.9, pz: -6, rx: -Math.PI / 2, scale: 1, scaleX: 2.2, scaleZ: 44, roughness: 0.25 }),
    ...peak(-13, -24, 2.2), ...peak(11, -28, 2.6), ...peak(-1, -36, 3.1),
    ...pine(-6, -8, 1.3), ...pine(6, -10, 1.4), ...pine(-9, -15, 1.2), ...pine(8, -17, 1.3),
    ...cloud(-8, 9, -18, 1.6), ...cloud(7, 11, -25, 1.8), ...cloud(0, 13, -32, 2.2),
    ...Array.from({ length: 6 }).map((_, i) => O({ name: "Bird", shape: "cone", color: "#22222a", px: -6 + i * 2.2, py: 7 + rnd(i), pz: -12 - i, scale: 0.18, scaleX: 2, rz: Math.PI / 2, float: true })),
  ],
  lights: [L({ name: "Sun", type: "directional", color: "#fff0d0", intensity: 2.1, px: 8, py: 16, pz: 6 }), L({ name: "Sky", type: "hemisphere", color: "#cfe8ff", color2: "#3f7a4a", intensity: 1 })],
  sections: [S("Valley", cam(0, 3, 16, 0, 2, -10), "Mountain valley", "A river winds beneath snow peaks."), S("Upstream", cam(-5, 2, 4, 0, 2, -18), "Follow the river", "Birds drift over the pines."), S("Peaks", cam(0, 8, -2, 0, 5, -32), "To the summits", "Scroll toward the clouds.")],
});

const snowForest = (): ScenePart => ({
  background: { type: "fog", colorA: "#0a1020", colorB: "#16243f", fog: true, fogColor: "#1a2a44", hdri: "night", ...SKY, ...noWorld },
  objects: [
    O({ name: "Snow", shape: "plane", shading: "standard", color: "#dce8f5", px: 0, py: -1, pz: 0, rx: -Math.PI / 2, scale: 70, roughness: 1, metalness: 0 }),
    O({ name: "Frozen lake", shape: "plane", shading: "mirror", color: "#9fc7e8", px: 0, py: -0.95, pz: -8, rx: -Math.PI / 2, scale: 1, scaleX: 8, scaleZ: 8, roughness: 0.12 }),
    ...Array.from({ length: 13 }).flatMap((_, i) => pine((rnd(i) - 0.5) * 36, (rnd(i + 9) - 0.5) * 30 - 6, 1.3 + rnd(i) * 1.1, "#234a3a")),
    boxOf({ name: "Cabin", color: "#5a3a22", px: 7, py: 0.4, pz: 3, roughness: 0.9 }, 3, 2.2, 2.6),
    O({ name: "Roof", shape: "cone", color: "#7a4a2a", px: 7, py: 2.3, pz: 3, scale: 1.7, scaleY: 0.6, roughness: 0.9 }),
    boxOf({ name: "Cabin light", shading: "emissive", color: "#ffd49a", px: 8.55, py: 0.5, pz: 3 }, 0.05, 0.7, 0.7),
    ...Array.from({ length: 3 }).map((_, i) => O({ name: "Aurora", shape: "plane", shading: "emissive", color: i === 1 ? "#6cf0a8" : "#5ad6ff", px: -6 + i * 6, py: 11, pz: -22, rx: 0.2, scale: 1, scaleX: 5, scaleZ: 6, float: true })),
    ...Array.from({ length: 40 }).map((_, i) => O({ name: "Snowfall", shape: "sphere", color: "#ffffff", shading: "emissive", px: (rnd(i) - 0.5) * 34, py: 1 + rnd(i + 5) * 9, pz: (rnd(i + 20) - 0.5) * 28 - 4, scale: 0.05 + rnd(i) * 0.04, float: true })),
  ],
  lights: [L({ name: "Moon", type: "directional", color: "#aebfff", intensity: 1.2, px: -4, py: 12, pz: -8 }), L({ name: "Aurora glow", type: "point", color: "#6cf0a8", intensity: 1.4, px: 0, py: 8, pz: -16, distance: 50 }), L({ name: "Ambient", type: "ambient", color: "#12203a", intensity: 0.5 })],
  sections: [S("Snow forest", cam(0, 2.5, 14, 0, 2, -6), "Silent snow", "Pines under a frozen sky."), S("The lake", cam(-4, 1.6, 2, 0, 1, -8), "Frozen lake", "Northern lights ripple above."), S("The cabin", cam(6, 1.6, 8, 7, 1, 3), "A warm window", "Scroll into the cold.")],
});

const volcano = (): ScenePart => ({
  background: { type: "solid", colorA: "#1a0a08", colorB: "#2a0e08", fog: true, fogColor: "#3a140c", hdri: "night", ...SKY, ...noWorld },
  objects: [
    O({ name: "Ground", shape: "plane", shading: "standard", color: "#1c1410", px: 0, py: -1, pz: 0, rx: -Math.PI / 2, scale: 80, roughness: 1, metalness: 0.1 }),
    O({ name: "Volcano", shape: "cone", color: "#2a1c16", px: 0, py: 4, pz: -22, scale: 6, scaleX: 1.6, scaleZ: 1.6, roughness: 1 }),
    O({ name: "Crater glow", shape: "sphere", shading: "emissive", color: "#ff6a2c", px: 0, py: 9.5, pz: -22, scale: 1.6, float: true }),
    O({ name: "Lava river", shape: "plane", shading: "emissive", color: "#ff5326", px: 0, py: -0.9, pz: -8, rx: -Math.PI / 2, scale: 1, scaleX: 2.4, scaleZ: 34 }),
    O({ name: "Lava pool", shape: "plane", shading: "emissive", color: "#ff7a3c", px: 5, py: -0.92, pz: 2, rx: -Math.PI / 2, scale: 1, scaleX: 5, scaleZ: 5 }),
    ...Array.from({ length: 8 }).flatMap((_, i) => rock((rnd(i) - 0.5) * 24, (rnd(i + 7) - 0.5) * 20 - 4, 1.2 + rnd(i) * 1.4)),
    ...Array.from({ length: 6 }).map((_, i) => O({ name: "Floating rock", shape: "icosahedron", color: "#3a2a22", px: (rnd(i) - 0.5) * 14, py: 3 + rnd(i) * 4, pz: -16 + rnd(i + 3) * 8, scale: 0.5 + rnd(i) * 0.5, spin: 0.2, float: true })),
    ...Array.from({ length: 30 }).map((_, i) => O({ name: "Ash", shape: "sphere", shading: "emissive", color: i % 3 ? "#5a4a44" : "#ff8a4c", px: (rnd(i) - 0.5) * 20, py: 2 + rnd(i + 9) * 12, pz: -22 + (rnd(i) - 0.5) * 12, scale: 0.06 + rnd(i) * 0.06, float: true })),
  ],
  lights: [L({ name: "Lava", type: "point", color: "#ff5326", intensity: 3, px: 0, py: 2, pz: -8, distance: 50 }), L({ name: "Crater", type: "point", color: "#ff8a3c", intensity: 2.4, px: 0, py: 9, pz: -22, distance: 60 }), L({ name: "Ambient", type: "ambient", color: "#2a0e08", intensity: 0.4 })],
  sections: [S("The caldera", cam(0, 3, 16, 0, 4, -22), "The volcano", "Lava glows beneath the ash."), S("Lava river", cam(-4, 1.4, 4, 0, 1, -8), "Rivers of fire", "Heat shimmers over the rock."), S("The rim", cam(0, 8, -6, 0, 8, -22), "To the crater", "Scroll into the smoke.")],
});

const cherry = (): ScenePart => ({
  background: { type: "gradient", colorA: "#ffe3ef", colorB: "#bfe0ff", fog: true, fogColor: "#ffe9f2", hdri: "park", ...SKY, ...noWorld },
  objects: [
    O({ name: "Grass", shape: "plane", shading: "standard", color: "#6fae5a", px: 0, py: -1, pz: 0, rx: -Math.PI / 2, scale: 60, roughness: 1, metalness: 0 }),
    O({ name: "Pond", shape: "plane", shading: "mirror", color: "#3a8fb8", px: 5, py: -0.95, pz: -6, rx: -Math.PI / 2, scale: 1, scaleX: 5, scaleZ: 6, roughness: 0.2 }),
    ...tree(-6, -5, 1.6, "#ffb7d5"), ...tree(6, -10, 1.8, "#ff9ec7"), ...tree(-7, -13, 1.4, "#ffc2dd"), ...tree(0, -16, 1.7, "#ffb0d2"),
    boxOf({ name: "Bridge", color: "#b03a3a", px: 5, py: 0.1, pz: -6, roughness: 0.8 }, 1.6, 0.3, 7), boxOf({ name: "Bridge rail", color: "#9a2f2f", px: 5.8, py: 0.6, pz: -6 }, 0.15, 0.7, 7), boxOf({ name: "Bridge rail", color: "#9a2f2f", px: 4.2, py: 0.6, pz: -6 }, 0.15, 0.7, 7),
    ...lamp(-3, -2), ...lamp(-3, -10),
    ...fish(5, -0.6, -6, "#ff7a3c"), ...fish(5.6, -0.6, -7, "#ffd23f"),
    ...Array.from({ length: 40 }).map((_, i) => O({ name: "Petal", shape: "icosahedron", shading: "emissive", color: "#ffc2dd", px: (rnd(i) - 0.5) * 26, py: 0.5 + rnd(i + 4) * 7, pz: (rnd(i + 11) - 0.5) * 24 - 4, scale: 0.06 + rnd(i) * 0.04, scaleY: 0.4, float: true })),
  ],
  lights: [L({ name: "Sun", type: "directional", color: "#fff0e6", intensity: 2, px: 6, py: 14, pz: 8 }), L({ name: "Sky", type: "hemisphere", color: "#ffe3ef", color2: "#6fae5a", intensity: 1 })],
  sections: [S("Blossoms", cam(0, 2.5, 14, 0, 2, -6), "Cherry blossoms", "Petals fall over the park."), S("The bridge", cam(3, 1.6, 2, 5, 1, -6), "Red bridge", "Koi drift in the pond below."), S("Drift", cam(-5, 2, -8, 0, 2, -14), "Petal rain", "Scroll through the pink.")],
});

const desert = (): ScenePart => ({
  background: { type: "gradient", colorA: "#ffd9a0", colorB: "#e88f5a", fog: true, fogColor: "#f0c79a", hdri: "sunset", ...SKY, ...noWorld },
  objects: [
    O({ name: "Sand", shape: "plane", shading: "standard", color: "#e3b074", px: 0, py: -1, pz: 0, rx: -Math.PI / 2, scale: 100, roughness: 1, metalness: 0 }),
    ...Array.from({ length: 5 }).map((_, i) => O({ name: "Dune", shape: "sphere", shading: "standard", color: "#dca767", px: (rnd(i) - 0.5) * 40, py: -2.4, pz: -12 - i * 5, scale: 6 + rnd(i) * 4, scaleY: 0.4, roughness: 1 })),
    O({ name: "Sun", shape: "sphere", shading: "emissive", color: "#ffb15a", px: 0, py: 5, pz: -40, scale: 3 }),
    ...cactus(-5, -4, 1.4), ...cactus(6, -8, 1.2), ...cactus(-7, -12, 1),
    boxOf({ name: "Ruin", color: "#c8a06a", px: 7, py: 1, pz: -6, roughness: 1 }, 1, 3, 1), boxOf({ name: "Ruin", color: "#c8a06a", px: 9, py: 1.6, pz: -8, roughness: 1 }, 1, 4, 1), boxOf({ name: "Ruin lintel", color: "#bb945e", px: 8, py: 2.8, pz: -7, roughness: 1 }, 3.2, 0.5, 1),
    ...Array.from({ length: 24 }).map((_, i) => O({ name: "Dust", shape: "sphere", color: "#e8c79a", px: (rnd(i) - 0.5) * 30, py: 0.5 + rnd(i + 3) * 5, pz: (rnd(i + 9) - 0.5) * 20 - 6, scale: 0.08 + rnd(i) * 0.06, float: true })),
  ],
  lights: [L({ name: "Sun", type: "directional", color: "#ffd9a0", intensity: 2.4, px: 0, py: 8, pz: -20 }), L({ name: "Sky", type: "hemisphere", color: "#ffe6c0", color2: "#e3b074", intensity: 0.9 })],
  sections: [S("Dunes", cam(0, 3, 16, 0, 1, -12), "Endless dunes", "Heat shimmers over the sand."), S("Ruins", cam(4, 1.6, 2, 8, 1, -7), "Ancient ruins", "Forgotten stone in the haze."), S("Mirage", cam(0, 2.5, -6, 0, 4, -40), "Toward the sun", "Scroll into the mirage.")],
});

const canyon = (): ScenePart => ({
  background: { type: "gradient", colorA: "#ffcaa0", colorB: "#8a4a3a", fog: true, fogColor: "#caa088", hdri: "sunset", ...SKY, ...noWorld },
  objects: [
    O({ name: "Floor", shape: "plane", shading: "standard", color: "#7a3f2c", px: 0, py: -1, pz: 0, rx: -Math.PI / 2, scale: 90, roughness: 1 }),
    O({ name: "River", shape: "plane", shading: "mirror", color: "#3a7f9f", px: 0, py: -0.9, pz: -6, rx: -Math.PI / 2, scale: 1, scaleX: 2.4, scaleZ: 46, roughness: 0.25 }),
    boxOf({ name: "Cliff L", color: "#9a4f38", px: -9, py: 5, pz: -10, roughness: 1 }, 8, 14, 30), boxOf({ name: "Cliff R", color: "#8a4632", px: 9, py: 5, pz: -10, roughness: 1 }, 8, 14, 30),
    boxOf({ name: "Cliff L2", color: "#a35a40", px: -7, py: 3, pz: 6, roughness: 1 }, 6, 10, 12), boxOf({ name: "Cliff R2", color: "#94503a", px: 7, py: 3, pz: 6, roughness: 1 }, 6, 10, 12),
    boxOf({ name: "Bridge", color: "#5a3a22", px: 0, py: 3, pz: -4, roughness: 0.9 }, 5, 0.3, 1.4),
    ...Array.from({ length: 4 }).map((_, i) => O({ name: "Eagle", shape: "cone", color: "#2a2018", px: -4 + i * 2.6, py: 6 + rnd(i) * 2, pz: -10 - i * 2, scale: 0.22, scaleX: 2.4, rz: Math.PI / 2, float: true })),
  ],
  lights: [L({ name: "Sun", type: "directional", color: "#ffcaa0", intensity: 2.2, px: 0, py: 12, pz: -16 }), L({ name: "Ambient", type: "ambient", color: "#3a201a", intensity: 0.5 })],
  sections: [S("Canyon", cam(0, 3, 16, 0, 2, -8), "The canyon", "A river carves the red rock."), S("Bridge", cam(-3, 3.4, 2, 0, 3, -4), "Wooden bridge", "Eagles circle the cliffs."), S("Downstream", cam(2, 2, -10, 0, 2, -16), "Into the gorge", "Scroll between the walls.")],
});

const underwater = (): ScenePart => ({
  background: { type: "gradient", colorA: "#0a3a5a", colorB: "#03263f", fog: true, fogColor: "#063a5a", hdri: "night", ...SKY, ...noWorld },
  objects: [
    O({ name: "Seabed", shape: "plane", shading: "standard", color: "#1c4a5a", px: 0, py: -3, pz: 0, rx: -Math.PI / 2, scale: 80, roughness: 1 }),
    ...Array.from({ length: 10 }).flatMap((_, i) => crystal((rnd(i) - 0.5) * 30, (rnd(i + 5) - 0.5) * 24 - 6, 0.8 + rnd(i) * 0.8, i % 2 ? "#ff7a9c" : "#ffb15a", -3)),
    ...Array.from({ length: 6 }).map((_, i) => O({ name: "Coral fan", shape: "torus", shading: "emissive", color: i % 2 ? "#ff5d8f" : "#ffae42", px: (rnd(i) - 0.5) * 22, py: -2, pz: (rnd(i + 3) - 0.5) * 18 - 6, scale: 0.9 + rnd(i) * 0.6, rx: 1.4 })),
    ...Array.from({ length: 5 }).map((_, i) => O({ name: "Jellyfish", shape: "sphere", shading: "glass", color: "#a9d6ff", px: (rnd(i) - 0.5) * 18, py: 1 + rnd(i + 2) * 4, pz: (rnd(i + 7) - 0.5) * 16 - 6, scale: 0.7 + rnd(i) * 0.4, scaleY: 1.2, float: true })),
    ...Array.from({ length: 18 }).flatMap((_, i) => fish((rnd(i) - 0.5) * 22, rnd(i + 4) * 5 - 1, (rnd(i + 9) - 0.5) * 18 - 6, i % 2 ? "#ffd23f" : "#5ad6ff")),
    ...Array.from({ length: 36 }).map((_, i) => O({ name: "Bubble", shape: "sphere", shading: "glass", color: "#cfeaff", px: (rnd(i) - 0.5) * 26, py: -2 + rnd(i + 6) * 10, pz: (rnd(i + 14) - 0.5) * 22 - 4, scale: 0.07 + rnd(i) * 0.07, float: true })),
  ],
  lights: [L({ name: "Sun rays", type: "directional", color: "#bfe6ff", intensity: 1.8, px: 2, py: 16, pz: 4 }), L({ name: "Glow", type: "point", color: "#3a8fd0", intensity: 1.6, px: 0, py: 2, pz: -6, distance: 50 }), L({ name: "Ambient", type: "ambient", color: "#06263f", intensity: 0.6 })],
  sections: [S("The reef", cam(0, 1, 14, 0, 0, -6), "Coral reef", "Sunlight filters through the blue."), S("Among fish", cam(-4, 0, 2, 0, 0, -6), "Schools of fish", "Jellyfish drift past."), S("The deep", cam(0, -2, -8, 0, -1, -6), "Into the deep", "Scroll down into the dark.")],
});

/* ===== ARCHITECTURE ===== */
const temple = (): ScenePart => ({
  background: { type: "gradient", colorA: "#ffe0ec", colorB: "#a9d0ff", fog: true, fogColor: "#ffe9f2", hdri: "park", ...SKY, ...noWorld },
  objects: [
    O({ name: "Ground", shape: "plane", shading: "standard", color: "#7a8a6a", px: 0, py: -1, pz: 0, rx: -Math.PI / 2, scale: 60, roughness: 1 }),
    O({ name: "Path", shape: "plane", shading: "standard", color: "#b9a98a", px: 0, py: -0.97, pz: 0, rx: -Math.PI / 2, scale: 1, scaleX: 2.4, scaleZ: 30, roughness: 1 }),
    O({ name: "Pond", shape: "plane", shading: "mirror", color: "#3a8fb8", px: -6, py: -0.95, pz: -6, rx: -Math.PI / 2, scale: 1, scaleX: 5, scaleZ: 5, roughness: 0.2 }),
    // torii gate
    boxOf({ name: "Torii post", color: "#c83a2a", px: -2, py: 2, pz: -3, roughness: 0.8 }, 0.4, 6, 0.4), boxOf({ name: "Torii post", color: "#c83a2a", px: 2, py: 2, pz: -3, roughness: 0.8 }, 0.4, 6, 0.4),
    boxOf({ name: "Torii top", color: "#b83020", px: 0, py: 5, pz: -3, roughness: 0.8 }, 6, 0.5, 0.6), boxOf({ name: "Torii beam", color: "#b83020", px: 0, py: 4.2, pz: -3, roughness: 0.8 }, 4.6, 0.4, 0.5),
    // temple at end
    boxOf({ name: "Temple", color: "#8a3a2a", px: 0, py: 1.5, pz: -16, roughness: 0.9 }, 6, 4, 5), O({ name: "Temple roof", shape: "cone", color: "#3a2a22", px: 0, py: 4.5, pz: -16, scale: 4, scaleY: 0.6 }),
    ...tree(-7, -10, 1.4, "#ffb7d5"), ...tree(7, -12, 1.5, "#ff9ec7"),
    ...lamp(-2, 4), ...lamp(2, 4), ...lamp(-2, -8), ...lamp(2, -8),
  ],
  lights: [L({ name: "Sun", type: "directional", color: "#fff0e6", intensity: 2, px: 5, py: 14, pz: 8 }), L({ name: "Sky", type: "hemisphere", color: "#ffe0ec", color2: "#7a8a6a", intensity: 0.9 })],
  sections: [S("Torii", cam(0, 2, 14, 0, 2, -3), "Japanese temple", "A red gate marks the path."), S("Stone path", cam(0, 1.6, 4, 0, 2, -12), "The stone path", "Lanterns light the way."), S("The shrine", cam(0, 2.4, -8, 0, 2, -16), "The shrine", "Scroll to the temple.")],
});

const cathedral = (): ScenePart => ({
  background: { type: "solid", colorA: "#0c0a14", colorB: "#0c0a14", fog: true, fogColor: "#0c0a14", hdri: "lobby", ...SKY, ...noWorld },
  objects: [
    O({ name: "Floor", shape: "plane", shading: "mirror", color: "#1a1626", px: 0, py: -1, pz: -10, rx: -Math.PI / 2, scale: 1, scaleX: 7, scaleZ: 32, roughness: 0.4 }),
    boxOf({ name: "Left wall", color: "#22203a", px: -6, py: 5, pz: -10, roughness: 0.9 }, 0.5, 12, 44), boxOf({ name: "Right wall", color: "#22203a", px: 6, py: 5, pz: -10, roughness: 0.9 }, 0.5, 12, 44),
    ...Array.from({ length: 7 }).flatMap((_, i) => column(-4.5, -2 - i * 4.5, 9).concat(column(4.5, -2 - i * 4.5, 9))),
    ...Array.from({ length: 6 }).flatMap((_, i) => [
      O({ name: "Stained glass", shape: "plane", shading: "emissive", color: i % 3 === 0 ? "#ff5d8f" : i % 3 === 1 ? "#54d6ff" : "#ffd23f", px: -5.7, py: 5, pz: -3 - i * 4.5, ry: Math.PI / 2, scale: 1, scaleX: 3, scaleZ: 4 }),
      O({ name: "Stained glass", shape: "plane", shading: "emissive", color: i % 3 === 0 ? "#54d6ff" : i % 3 === 1 ? "#ffd23f" : "#ff5d8f", px: 5.7, py: 5, pz: -3 - i * 4.5, ry: -Math.PI / 2, scale: 1, scaleX: 3, scaleZ: 4 }),
    ]),
    O({ name: "Altar glow", shape: "plane", shading: "emissive", color: "#ffe6b0", px: 0, py: 5, pz: -33, scale: 1, scaleX: 4, scaleZ: 6 }),
    ...Array.from({ length: 8 }).map((_, i) => O({ name: "Candle", shape: "sphere", shading: "emissive", color: "#ffce7a", px: (i % 2 ? 1 : -1) * 2, py: 0, pz: -4 - (i >> 1) * 6, scale: 0.12, float: true })),
  ],
  lights: [L({ name: "Window light", type: "point", color: "#cfd6ff", intensity: 2.2, px: 0, py: 7, pz: -10, distance: 50 }), L({ name: "Altar", type: "point", color: "#ffe6b0", intensity: 2, px: 0, py: 4, pz: -30, distance: 40 }), L({ name: "Ambient", type: "ambient", color: "#12102a", intensity: 0.45 })],
  sections: [S("The nave", cam(0, 2.5, 10, 0, 3, -10), "The cathedral", "Light pours through stained glass."), S("The aisle", cam(0, 1.8, -2, 0, 3, -20), "Down the aisle", "Candles flicker between the columns."), S("The altar", cam(0, 3, -18, 0, 3, -33), "Toward the altar", "Scroll into the light.")],
});

const library = (): ScenePart => ({
  background: { type: "solid", colorA: "#1a140e", colorB: "#1a140e", fog: true, fogColor: "#1a140e", hdri: "apartment", ...SKY, ...noWorld },
  objects: [
    O({ name: "Floor", shape: "plane", shading: "standard", color: "#3a2818", px: 0, py: -1, pz: -8, rx: -Math.PI / 2, scale: 1, scaleX: 8, scaleZ: 30, roughness: 0.7, metalness: 0.05 }),
    ...Array.from({ length: 6 }).flatMap((_, i) => {
      const z = -2 - i * 4;
      return [
        boxOf({ name: "Shelf", color: "#4a3422", px: -5, py: 2.5, pz: z, roughness: 0.9 }, 1, 7, 3),
        boxOf({ name: "Shelf", color: "#4a3422", px: 5, py: 2.5, pz: z, roughness: 0.9 }, 1, 7, 3),
        boxOf({ name: "Books", shading: "emissive", color: i % 2 ? "#c0512f" : "#2f6cc0", px: -4.5, py: 2.5, pz: z, roughness: 0.9 }, 0.2, 6, 2.6),
        boxOf({ name: "Books", shading: "emissive", color: i % 2 ? "#2f9c6c" : "#c0a02f", px: 4.5, py: 2.5, pz: z, roughness: 0.9 }, 0.2, 6, 2.6),
      ];
    }),
    O({ name: "Lamp", shape: "sphere", shading: "emissive", color: "#ffd9a0", px: 0, py: 1, pz: -6, scale: 0.3 }),
    boxOf({ name: "Table", color: "#5a3a22", px: 0, py: -0.4, pz: -6, roughness: 0.6 }, 2.4, 0.4, 1.4),
  ],
  lights: [L({ name: "Lamps", type: "point", color: "#ffd9a0", intensity: 2, px: 0, py: 2, pz: -8, distance: 40 }), L({ name: "Ambient", type: "ambient", color: "#221810", intensity: 0.6 })],
  sections: [S("The library", cam(0, 2, 10, 0, 2, -8), "Infinite shelves", "Rows of books recede into the dark."), S("The aisle", cam(0, 1.6, 0, 0, 1.5, -12), "Between the stacks", "A reading lamp glows warmly."), S("Deeper", cam(0, 2.4, -10, 0, 2, -22), "Lost in books", "Scroll down the aisle.")],
});

/* ===== FANTASY ===== */
const wizardTower = (): ScenePart => ({
  background: { type: "space", colorA: "#0a0820", colorB: "#140c2e", fog: true, fogColor: "#140c2e", hdri: "night", ...SKY, ...noWorld },
  objects: [
    O({ name: "Floor", shape: "plane", shading: "standard", color: "#241a3a", px: 0, py: -1, pz: 0, rx: -Math.PI / 2, scale: 40, roughness: 0.8 }),
    O({ name: "Magic circle", shape: "torus", shading: "emissive", color: "#9b6bff", px: 0, py: -0.95, pz: -4, rx: Math.PI / 2, scale: 3, spin: 0.2 }),
    O({ name: "Crystal ball", shape: "sphere", shading: "glass", color: "#a9d6ff", px: 0, py: 1.2, pz: -4, scale: 0.8, float: true }),
    O({ name: "Orb glow", shape: "sphere", shading: "emissive", color: "#6cc7ff", px: 0, py: 1.2, pz: -4, scale: 0.4, float: true }),
    ...Array.from({ length: 14 }).map((_, i) => O({ name: "Floating book", shape: "box", shading: "emissive", color: i % 3 ? "#c0512f" : "#9b6bff", px: (rnd(i) - 0.5) * 12, py: 1 + rnd(i + 3) * 6, pz: -2 + (rnd(i + 7) - 0.5) * 10, scale: 0.4, scaleX: 0.8, scaleY: 0.12, spin: 0.3, float: true })),
    ...Array.from({ length: 10 }).flatMap((_, i) => column((i % 2 ? 1 : -1) * 6, -2 - (i >> 1) * 4, 10)),
    ...Array.from({ length: 24 }).map((_, i) => O({ name: "Spark", shape: "sphere", shading: "emissive", color: "#b79bff", px: (rnd(i) - 0.5) * 16, py: 1 + rnd(i + 2) * 9, pz: (rnd(i + 8) - 0.5) * 14 - 2, scale: 0.05 + rnd(i) * 0.05, float: true })),
  ],
  lights: [L({ name: "Orb", type: "point", color: "#6cc7ff", intensity: 2.4, px: 0, py: 1.5, pz: -4, distance: 30 }), L({ name: "Magic", type: "point", color: "#9b6bff", intensity: 2, px: 0, py: 0, pz: -4, distance: 30 }), L({ name: "Ambient", type: "ambient", color: "#140c2e", intensity: 0.4 })],
  sections: [S("The tower", cam(0, 2, 10, 0, 1, -4), "Wizard's tower", "Books drift through the air."), S("The circle", cam(-3, 1, 2, 0, 0, -4), "The magic circle", "A crystal ball hums with light."), S("Ascend", cam(0, 6, -2, 0, 3, -4), "Rise higher", "Scroll up the tower.")],
});

const crystalCave = (): ScenePart => ({
  background: { type: "solid", colorA: "#040a14", colorB: "#06121f", fog: true, fogColor: "#06121f", hdri: "night", ...SKY, ...noWorld },
  objects: [
    O({ name: "Floor", shape: "plane", shading: "mirror", color: "#0a1a2a", px: 0, py: -1, pz: 0, rx: -Math.PI / 2, scale: 50, roughness: 0.3 }),
    ...Array.from({ length: 16 }).flatMap((_, i) => crystal((rnd(i) - 0.5) * 32, (rnd(i + 9) - 0.5) * 26 - 6, 1 + rnd(i) * 1.6, ["#6cc7ff", "#9b6bff", "#5ad6c0", "#ff7a9c"][i % 4], -1)),
    ...Array.from({ length: 8 }).map((_, i) => O({ name: "Ceiling crystal", shape: "icosahedron", shading: "emissive", color: i % 2 ? "#6cc7ff" : "#9b6bff", px: (rnd(i) - 0.5) * 24, py: 8 - rnd(i) * 2, pz: (rnd(i + 4) - 0.5) * 20 - 4, scale: 0.5 + rnd(i) * 0.5, scaleY: 2, rz: Math.PI })),
    ...Array.from({ length: 24 }).map((_, i) => O({ name: "Mote", shape: "sphere", shading: "emissive", color: "#a9d6ff", px: (rnd(i) - 0.5) * 22, py: 1 + rnd(i + 3) * 7, pz: (rnd(i + 9) - 0.5) * 18 - 4, scale: 0.04 + rnd(i) * 0.05, float: true })),
  ],
  lights: [L({ name: "Crystal glow", type: "point", color: "#6cc7ff", intensity: 2.4, px: 0, py: 3, pz: -4, distance: 50 }), L({ name: "Fill", type: "point", color: "#9b6bff", intensity: 1.8, px: -6, py: 2, pz: -8, distance: 40 }), L({ name: "Ambient", type: "ambient", color: "#06121f", intensity: 0.4 })],
  sections: [S("The cave", cam(0, 2, 12, 0, 1, -4), "Crystal cave", "Glowing crystals light the dark."), S("Among crystals", cam(-4, 1, 2, 0, 1, -6), "A magical glow", "Reflections shimmer on the floor."), S("Deeper", cam(3, 2, -8, 0, 1, -12), "Into the glow", "Scroll deeper underground.")],
});

const fairyForest = (): ScenePart => ({
  background: { type: "fog", colorA: "#0a1a14", colorB: "#0e2a1e", fog: true, fogColor: "#103024", hdri: "forest", ...SKY, ...noWorld },
  objects: [
    O({ name: "Ground", shape: "plane", shading: "standard", color: "#163a26", px: 0, py: -1, pz: 0, rx: -Math.PI / 2, scale: 60, roughness: 1 }),
    ...Array.from({ length: 8 }).flatMap((_, i) => mushroom((rnd(i) - 0.5) * 26, (rnd(i + 5) - 0.5) * 22 - 6, 1.2 + rnd(i) * 1.4, ["#ff5d8f", "#9b6bff", "#54d6ff", "#ffd23f"][i % 4])),
    ...Array.from({ length: 8 }).flatMap((_, i) => tree((rnd(i) - 0.5) * 30, (rnd(i + 11) - 0.5) * 26 - 6, 1.3 + rnd(i) * 1, "#2f8f6a")),
    ...Array.from({ length: 40 }).map((_, i) => O({ name: "Firefly", shape: "sphere", shading: "emissive", color: i % 2 ? "#bfffa0" : "#a9d6ff", px: (rnd(i) - 0.5) * 26, py: 0.5 + rnd(i + 4) * 6, pz: (rnd(i + 13) - 0.5) * 22 - 4, scale: 0.05 + rnd(i) * 0.04, float: true })),
  ],
  lights: [L({ name: "Glow", type: "point", color: "#9bffcf", intensity: 2, px: 0, py: 3, pz: -4, distance: 40 }), L({ name: "Moon", type: "directional", color: "#aebfff", intensity: 0.9, px: -4, py: 12, pz: -8 }), L({ name: "Ambient", type: "ambient", color: "#0e2a1e", intensity: 0.5 })],
  sections: [S("Fairy forest", cam(0, 2, 12, 0, 1, -4), "Fairy forest", "Giant mushrooms glow in the dark."), S("Fireflies", cam(-4, 1, 2, 0, 1, -6), "Floating lights", "Fireflies drift between the trees."), S("Deeper", cam(3, 2, -8, 0, 1, -12), "Into the magic", "Scroll deeper in.")],
});

/* ===== SCI-FI ===== */
const spaceStation = (): ScenePart => ({
  background: { type: "space", colorA: "#02030a", colorB: "#04040f", fog: false, fogColor: "#04040f", hdri: "night", ...SKY, ...noWorld },
  objects: [
    O({ name: "Floor", shape: "plane", shading: "metal", color: "#1a1f2a", px: 0, py: -1, pz: -6, rx: -Math.PI / 2, scale: 1, scaleX: 8, scaleZ: 24, roughness: 0.3, metalness: 0.8 }),
    boxOf({ name: "Ceiling", color: "#22293a", px: 0, py: 5, pz: -6 }, 12, 0.4, 30, ), boxOf({ name: "Left wall", color: "#1f2636", px: -6, py: 2, pz: -6 }, 0.4, 6, 30), boxOf({ name: "Right wall", color: "#1f2636", px: 6, py: 2, pz: -6 }, 0.4, 6, 30),
    O({ name: "Earth", shape: "sphere", shading: "standard", color: "#3a7bd5", px: 0, py: 2, pz: -30, scale: 5, spin: 0.05, roughness: 0.7 }),
    O({ name: "Window glow", shape: "plane", shading: "emissive", color: "#0a1830", px: 0, py: 2, pz: -18, scale: 1, scaleX: 5, scaleZ: 3.5 }),
    ...Array.from({ length: 6 }).map((_, i) => boxOf({ name: "Panel", shading: "emissive", color: i % 2 ? "#22d3ee" : "#6cf0a8", px: (i % 2 ? 1 : -1) * 5.7, py: 2, pz: -3 - (i >> 1) * 5, ry: (i % 2 ? -1 : 1) * Math.PI / 2 }, 0.05, 1.4, 2)),
    ...Array.from({ length: 16 }).flatMap((_, i) => i % 3 === 0 ? [O({ name: "Star", shape: "sphere", shading: "emissive", color: "#ffffff", px: (rnd(i) - 0.5) * 30, py: rnd(i + 3) * 8, pz: -34, scale: 0.05 })] : []),
  ],
  lights: [L({ name: "Earth glow", type: "point", color: "#5a8fd0", intensity: 2, px: 0, py: 2, pz: -22, distance: 60 }), L({ name: "Panels", type: "point", color: "#22d3ee", intensity: 1.4, px: 0, py: 2, pz: -6, distance: 30 }), L({ name: "Ambient", type: "ambient", color: "#0a0f1a", intensity: 0.5 })],
  sections: [S("The station", cam(0, 2, 10, 0, 2, -6), "Space station", "Earth turns beyond the glass."), S("The window", cam(0, 2, -2, 0, 2, -30), "Earthrise", "Control panels hum softly."), S("Drift", cam(-3, 3, -10, 0, 2, -30), "Into orbit", "Scroll toward the planet.")],
});

const wormhole = (): ScenePart => ({
  background: { type: "space", colorA: "#04020f", colorB: "#0a0420", fog: true, fogColor: "#0a0420", hdri: "night", ...SKY, ...noWorld },
  objects: [
    ...Array.from({ length: 16 }).map((_, i) => O({ name: "Ring", shape: "torus", shading: "emissive", color: ["#9b6bff", "#22d3ee", "#ff5d8f", "#6cf0a8"][i % 4], px: 0, py: 0, pz: -i * 4, scale: 3 + Math.sin(i) * 0.4, scaleY: 3 + Math.cos(i) * 0.4, rx: 1.5708, spin: 0.3 + i * 0.02, float: false })),
    ...Array.from({ length: 50 }).map((_, i) => O({ name: "Dust", shape: "sphere", shading: "emissive", color: "#b79bff", px: (rnd(i) - 0.5) * 8, py: (rnd(i + 5) - 0.5) * 8, pz: -rnd(i + 9) * 60, scale: 0.05 + rnd(i) * 0.06, float: true })),
  ],
  lights: [L({ name: "Core", type: "point", color: "#9b6bff", intensity: 3, px: 0, py: 0, pz: -10, distance: 80 }), L({ name: "Ambient", type: "ambient", color: "#0a0420", intensity: 0.4 })],
  sections: [S("Approach", cam(0, 0, 8, 0, 0, -20), "The wormhole", "Rings of light spiral into the dark."), S("Enter", cam(0, 0, -6, 0, 0, -40), "Through the portal", "Space bends around you."), S("Beyond", cam(0, 0, -28, 0, 0, -60), "To the other side", "Scroll through the vortex.")],
});

const neonAlley = (): ScenePart => ({
  background: { type: "solid", colorA: "#08060f", colorB: "#0c0818", fog: true, fogColor: "#0c0818", hdri: "city", ...SKY, ...noWorld },
  objects: [
    O({ name: "Wet street", shape: "plane", shading: "mirror", color: "#0a0a14", px: 0, py: -0.5, pz: -6, rx: -Math.PI / 2, scale: 1, scaleX: 5, scaleZ: 40, roughness: 0.18 }),
    ...Array.from({ length: 10 }).flatMap((_, i) => building((i % 2 ? 1 : -1) * (3.5 + rnd(i) * 1), -22 + (i >> 1) * 9, 3 + rnd(i), 7 + rnd(i + 2) * 8, 3, "neon", i)),
    ...Array.from({ length: 8 }).map((_, i) => O({ name: "Holo sign", shape: "plane", shading: "emissive", color: i % 2 ? "#22d3ee" : "#f0518b", px: (i % 2 ? 1 : -1) * 2.6, py: 2 + rnd(i) * 2, pz: -4 - i * 4, ry: (i % 2 ? -1 : 1) * 0.5, scale: 1, scaleX: 1.4, scaleZ: 2, float: true })),
    ...Array.from({ length: 30 }).map((_, i) => O({ name: "Rain", shape: "box", shading: "emissive", color: "#9fb4ff", px: (rnd(i) - 0.5) * 12, py: 1 + rnd(i + 3) * 8, pz: (rnd(i + 9) - 0.5) * 20 - 6, scale: 1, scaleX: 0.01, scaleY: 0.5, scaleZ: 0.01, float: true })),
  ],
  lights: [L({ name: "Cyan", type: "point", color: "#22d3ee", intensity: 2.4, px: -4, py: 4, pz: -8, distance: 40 }), L({ name: "Pink", type: "point", color: "#f0518b", intensity: 2.4, px: 4, py: 4, pz: -14, distance: 40 }), L({ name: "Ambient", type: "ambient", color: "#0c0818", intensity: 0.45 })],
  sections: [S("Neon alley", cam(0, 2, 12, 0, 2, -6), "Neon alley", "Rain falls through holographic light."), S("Down the street", cam(0, 1.4, 2, 0, 1.5, -16), "Reflections", "The wet street glows."), S("Deeper", cam(-3, 2, -8, 0, 2, -18), "Into the city", "Scroll through the rain.")],
});

/* ===== SKY / ABSTRACT / CINEMATIC ===== */
const skyCity = (): ScenePart => ({
  background: { type: "gradient", colorA: "#bfe0ff", colorB: "#ffe0c0", fog: true, fogColor: "#dff0ff", hdri: "dawn", ...SKY, ...noWorld },
  objects: [
    ...Array.from({ length: 7 }).flatMap((_, i) => {
      const x = (rnd(i) - 0.5) * 24, y = (rnd(i + 3) - 0.5) * 8, z = -6 - i * 4;
      return [
        O({ name: "Island", shape: "icosahedron", color: "#7a9a5a", px: x, py: y, pz: z, scale: 2 + rnd(i) * 1.5, scaleY: 0.7, roughness: 1, float: true }),
        O({ name: "Spire", shape: "cone", shading: "standard", color: "#e8e0d0", px: x, py: y + 1.5, pz: z, scale: 0.8 + rnd(i) * 0.6, scaleY: 2, roughness: 0.7, float: true }),
      ];
    }),
    ...cloud(-8, 4, -10, 2), ...cloud(8, -2, -16, 2.4), ...cloud(0, 6, -24, 3),
  ],
  lights: [L({ name: "Sun", type: "directional", color: "#fff0d6", intensity: 2.2, px: 6, py: 14, pz: 8 }), L({ name: "Sky", type: "hemisphere", color: "#dff0ff", color2: "#7a9a5a", intensity: 1 })],
  sections: [S("Sky kingdom", cam(0, 2, 16, 0, 0, -8), "Sky kingdom", "Floating islands above the clouds."), S("Between islands", cam(-6, 1, 4, 0, 0, -12), "Among the isles", "Ancient spires pierce the sky."), S("Rise", cam(0, 8, -4, 0, 2, -20), "Higher still", "Scroll above the clouds.")],
});

const glassWorld = (): ScenePart => ({
  background: { type: "gradient", colorA: "#f0f4ff", colorB: "#cfe0ff", fog: true, fogColor: "#e6efff", hdri: "studio", ...SKY, ...noWorld },
  objects: [
    O({ name: "Floor", shape: "plane", shading: "mirror", color: "#dfe8f5", px: 0, py: -1, pz: 0, rx: -Math.PI / 2, scale: 60, roughness: 0.1 }),
    ...Array.from({ length: 18 }).map((_, i) => O({ name: "Glass form", shape: (["icosahedron", "torusKnot", "box", "cone", "sphere"] as const)[i % 5], shading: "glass", color: ["#9bd6ff", "#ffd6e8", "#d6ffe8", "#e8d6ff"][i % 4], px: (rnd(i) - 0.5) * 28, py: 0.5 + rnd(i + 3) * 5, pz: (rnd(i + 9) - 0.5) * 24 - 6, scale: 0.8 + rnd(i) * 1.4, spin: 0.2 + rnd(i) * 0.3, float: true, rx: rnd(i) * 3, ry: rnd(i + 1) * 3 })),
  ],
  lights: [L({ name: "Key", type: "directional", color: "#ffffff", intensity: 2.4, px: 6, py: 12, pz: 6 }), L({ name: "Rim", type: "point", color: "#9bd6ff", intensity: 1.6, px: -8, py: 4, pz: -6, distance: 50 }), L({ name: "Ambient", type: "ambient", color: "#e6efff", intensity: 0.7 })],
  sections: [S("Glass world", cam(0, 2, 14, 0, 1, -6), "Glass world", "Refraction everywhere you look."), S("Among forms", cam(-5, 1, 2, 0, 1, -6), "Transparent geometry", "Light bends through crystal."), S("Drift", cam(4, 3, -8, 0, 1, -12), "Into the prism", "Scroll through the glass.")],
});

const meteorShower = (): ScenePart => ({
  background: { type: "space", colorA: "#03030c", colorB: "#080614", fog: false, fogColor: "#080614", hdri: "night", ...SKY, ...noWorld },
  objects: [
    O({ name: "Cliff", shape: "plane", shading: "standard", color: "#14141f", px: 0, py: -1, pz: 6, rx: -Math.PI / 2, scale: 1, scaleX: 16, scaleZ: 10, roughness: 1 }),
    O({ name: "Galaxy core", shape: "sphere", shading: "emissive", color: "#b79bff", px: 0, py: 8, pz: -40, scale: 3, float: true }),
    O({ name: "Galaxy disk", shape: "torus", shading: "emissive", color: "#6cc7ff", px: 0, py: 8, pz: -40, scale: 6, scaleY: 0.1, rx: 1.2, spin: 0.05 }),
    ...Array.from({ length: 18 }).map((_, i) => O({ name: "Meteor", shape: "box", shading: "emissive", color: i % 3 ? "#ffd6a0" : "#a9d6ff", px: -14 + i * 1.8, py: 6 + rnd(i) * 8, pz: -20 - rnd(i + 3) * 10, scale: 1, scaleX: 0.05, scaleY: 0.05, scaleZ: 1.6, rx: 0.6, ry: 0.6, float: true })),
    ...Array.from({ length: 40 }).map((_, i) => O({ name: "Star", shape: "sphere", shading: "emissive", color: "#ffffff", px: (rnd(i) - 0.5) * 40, py: 2 + rnd(i + 4) * 14, pz: -30 - rnd(i) * 10, scale: 0.04 + rnd(i) * 0.04 })),
  ],
  lights: [L({ name: "Galaxy", type: "point", color: "#9b8bff", intensity: 2.2, px: 0, py: 8, pz: -34, distance: 80 }), L({ name: "Ambient", type: "ambient", color: "#080614", intensity: 0.35 })],
  sections: [S("The cliff", cam(0, 2, 12, 0, 4, -20), "Meteor shower", "Stars streak across the sky."), S("Look up", cam(0, 3, 4, 0, 8, -30), "Falling stars", "The galaxy turns overhead."), S("Into space", cam(0, 6, -6, 0, 8, -40), "Beyond", "Scroll into the stars.")],
});

const lighthouse = (): ScenePart => ({
  background: { type: "gradient", colorA: "#3a4a6a", colorB: "#101828", fog: true, fogColor: "#1a2438", hdri: "night", ...SKY, ...noWorld },
  objects: [
    O({ name: "Sea", shape: "plane", shading: "mirror", color: "#0a1c2e", px: 0, py: -1.5, pz: -10, rx: -Math.PI / 2, scale: 80, roughness: 0.3 }),
    O({ name: "Cliff", shape: "icosahedron", color: "#3a3a44", px: 0, py: -0.5, pz: 4, scale: 5, scaleY: 1.2, roughness: 1 }),
    O({ name: "Lighthouse", shape: "cylinder", color: "#e8e8ee", px: 0, py: 4, pz: 4, scale: 1, scaleX: 0.8, scaleZ: 0.8, scaleY: 4.5, roughness: 0.7 }),
    O({ name: "Lamp room", shape: "cylinder", shading: "emissive", color: "#ffe6a0", px: 0, py: 8.6, pz: 4, scale: 1, scaleX: 0.6, scaleZ: 0.6, scaleY: 0.7 }),
    O({ name: "Beam", shape: "cone", shading: "emissive", color: "#fff0c0", px: -6, py: 8.6, pz: -2, scale: 2, scaleX: 4, rz: Math.PI / 2, spin: 0.3 }),
    ...rock(-7, -2, 1.6), ...rock(7, -4, 2), ...rock(5, 2, 1.2),
    ...Array.from({ length: 30 }).map((_, i) => O({ name: "Star", shape: "sphere", shading: "emissive", color: "#ffffff", px: (rnd(i) - 0.5) * 36, py: 6 + rnd(i + 3) * 12, pz: -28, scale: 0.04 + rnd(i) * 0.03 })),
  ],
  lights: [L({ name: "Beacon", type: "point", color: "#ffe6a0", intensity: 2.6, px: 0, py: 8.6, pz: 4, distance: 60 }), L({ name: "Moon", type: "directional", color: "#9fb4ff", intensity: 1, px: -6, py: 14, pz: -10 }), L({ name: "Ambient", type: "ambient", color: "#101828", intensity: 0.5 })],
  sections: [S("The coast", cam(0, 3, 16, 0, 4, 4), "The lighthouse", "A beacon over a dark sea."), S("The cliffs", cam(-6, 2, 6, 0, 4, 4), "Rocky cliffs", "Waves break against the rocks."), S("Out to sea", cam(0, 5, -6, 0, 3, -20), "Into the night", "Scroll toward the horizon.")],
});

export interface ScenePreset { id: string; name: string; emoji: string; group: string; build: () => ScenePart }
export const SCENE_PRESETS: ScenePreset[] = [
  { id: "sea", name: "Sea & Moon", emoji: "🌙", group: "Coastal", build: seaMoon },
  { id: "seashore", name: "Sea Shore", emoji: "🏖", group: "Coastal", build: seaShore },
  { id: "island", name: "Island", emoji: "🏝", group: "Coastal", build: island },
  { id: "lighthouse", name: "Lighthouse", emoji: "⚓", group: "Coastal", build: lighthouse },
  { id: "mountain", name: "Mountain Valley", emoji: "🌄", group: "Nature", build: mountain },
  { id: "snowForest", name: "Snow Forest", emoji: "❄️", group: "Nature", build: snowForest },
  { id: "forest", name: "Forest", emoji: "🌲", group: "Nature", build: forest },
  { id: "garden", name: "Garden", emoji: "🌷", group: "Nature", build: garden },
  { id: "cherry", name: "Cherry Blossom", emoji: "🌸", group: "Nature", build: cherry },
  { id: "desert", name: "Desert", emoji: "🌵", group: "Nature", build: desert },
  { id: "canyon", name: "Canyon", emoji: "🏜️", group: "Nature", build: canyon },
  { id: "volcano", name: "Volcano", emoji: "🌋", group: "Nature", build: volcano },
  { id: "underwater", name: "Underwater Reef", emoji: "🐠", group: "Nature", build: underwater },
  { id: "city", name: "Cyber City", emoji: "🏙", group: "City", build: city },
  { id: "neonAlley", name: "Neon Alley", emoji: "🌃", group: "City", build: neonAlley },
  { id: "room", name: "Room", emoji: "🛋", group: "Interior", build: room },
  { id: "hall", name: "Grand Hall", emoji: "🏛", group: "Interior", build: hall },
  { id: "library", name: "Library", emoji: "📚", group: "Interior", build: library },
  { id: "temple", name: "Japanese Temple", emoji: "⛩️", group: "Architecture", build: temple },
  { id: "cathedral", name: "Cathedral", emoji: "⛪", group: "Architecture", build: cathedral },
  { id: "wizardTower", name: "Wizard Tower", emoji: "🧙", group: "Fantasy", build: wizardTower },
  { id: "crystalCave", name: "Crystal Cave", emoji: "🔮", group: "Fantasy", build: crystalCave },
  { id: "fairyForest", name: "Fairy Forest", emoji: "🧚", group: "Fantasy", build: fairyForest },
  { id: "skyCity", name: "Sky Kingdom", emoji: "☁️", group: "Fantasy", build: skyCity },
  { id: "spaceStation", name: "Space Station", emoji: "🚀", group: "Sci-Fi", build: spaceStation },
  { id: "wormhole", name: "Wormhole", emoji: "🌀", group: "Sci-Fi", build: wormhole },
  { id: "solar", name: "Solar System", emoji: "🪐", group: "Space", build: solar },
  { id: "meteorShower", name: "Meteor Shower", emoji: "🌠", group: "Space", build: meteorShower },
  { id: "glassWorld", name: "Glass World", emoji: "💎", group: "Abstract", build: glassWorld },
];

/** One-click cinematic journeys — ordered scene sequences chained with transitions. */
export const SCENE_JOURNEYS: { id: string; name: string; emoji: string; scenes: string[] }[] = [
  { id: "ocean-dive", name: "Ocean Dive", emoji: "🌊", scenes: ["seashore", "underwater"] },
  { id: "window-galaxy", name: "Window to the Galaxy", emoji: "🌌", scenes: ["room", "solar", "meteorShower"] },
  { id: "forest-cyber", name: "Forest → Cyberpunk", emoji: "🌳", scenes: ["forest", "neonAlley"] },
  { id: "island-city", name: "Island Liftoff", emoji: "🚁", scenes: ["island", "city"] },
  { id: "hall-palace", name: "Hall to Cathedral", emoji: "🏰", scenes: ["hall", "cathedral"] },
  { id: "portal-world", name: "Portal World", emoji: "🚪", scenes: ["wizardTower", "fairyForest", "crystalCave"] },
  { id: "vortex", name: "Vortex Jump", emoji: "🌀", scenes: ["wormhole", "skyCity"] },
  { id: "rise-sky", name: "Rise Above Clouds", emoji: "☁️", scenes: ["mountain", "skyCity"] },
  { id: "mirror-break", name: "Mirror Break", emoji: "🪞", scenes: ["hall", "glassWorld"] },
  { id: "shooting-star", name: "Shooting Star", emoji: "🌠", scenes: ["meteorShower", "spaceStation", "solar"] },
];
