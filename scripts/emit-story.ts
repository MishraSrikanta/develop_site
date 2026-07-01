/** Emit a storytelling project (exercising new features) for a real next build. */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { newStoryProject } from "@/story/store";
import { generateStory } from "@/story/export/generateStory";

const out = process.argv[2] || "./__story";
const p = newStoryProject("Demo Story");
// exercise: custom object shader, shader background, section elements
p.objects[0].shading = "custom";
p.objects[0].shaderCode = [
  "const vertexShader = `varying vec3 vNormal; uniform float uTime; uniform float uAmp; void main(){ vNormal = normalMatrix*normal; vec3 pp = position + normal*sin(position.x*3.0+uTime)*uAmp; gl_Position = projectionMatrix*modelViewMatrix*vec4(pp,1.0); }`",
  "const fragmentShader = `varying vec3 vNormal; uniform vec3 uColorA; uniform vec3 uColorB; void main(){ float d=max(dot(normalize(vNormal),vec3(0.4,0.7,0.6)),0.0); gl_FragColor=vec4(mix(uColorA,uColorB,d),1.0); }`",
  "export function createMat(){ return new THREE.ShaderMaterial({ uniforms:{ uTime:{value:0}, uAmp:{value:0.3}, uColorA:{value:[0.49,0.36,1]}, uColorB:{value:[0.13,0.83,0.93]} }, vertexShader, fragmentShader }); }",
].join("\n");
p.background.type = "shader";
p.background.useCustomShader = false;
p.sections[0].elements = [
  { id: "e1", type: "heading", x: 30, y: 40, text: "Overlay heading", src: "", size: "4xl", color: "#22d3ee", design: "gradient", font: "display", weight: "800", transform: "uppercase", align: "left", italic: false, anim: "letters" },
  { id: "e2", type: "button", x: 30, y: 60, text: "Start", src: "", size: "md", color: "#6366f1", design: "glow", href: "https://example.com", newTab: true, font: "rounded", weight: "700", anim: "zoom" },
];
// exercise new element types + animations
p.sections[2].elements = [
  { id: "m1", type: "marquee", x: 50, y: 30, text: "", src: "", size: "xl", color: "#cbd5e1", items: "OpenAI, Google, Apple, Tesla, Nvidia", variant: "rtl", blurEdges: true, boxW: 90, weight: "700" },
  { id: "s1", type: "stat", x: 30, y: 60, text: "", src: "", size: "5xl", color: "#7d5bff", value: 120, suffix: "k+", label: "Users", anim: "zoom" },
  { id: "g1", type: "gallery", x: 50, y: 80, text: "", src: "", size: "md", color: "#fff", items: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=400\nhttps://images.unsplash.com/photo-1519681393784-d120267933ba?w=400", variant: "masonry", boxW: 70, anim: "fade" },
  { id: "d1", type: "divider", x: 50, y: 92, text: "", src: "", size: "md", color: "#475569", variant: "gradient", boxW: 40 },
];
p.sections[2].transition = "circle";
p.sections[3].transition = "glass";
// exercise orbit controls + micro-interactions export path
p.orbit = true;
p.scrollProgress = true;
p.cursor = "spotlight";
// exercise lights, mirror, scroll timing + transition
p.lights = [
  { id: "l1", name: "Sun", type: "directional", color: "#fff2cc", color2: "#404040", intensity: 2, px: 8, py: 14, pz: 6, tx: 0, ty: 0, tz: 0, distance: 0, angle: 0.6, penumbra: 0.4, width: 4, height: 4 },
  { id: "l2", name: "Rect", type: "rectarea", color: "#22d3ee", color2: "#000", intensity: 3, px: 0, py: 5, pz: 5, tx: 0, ty: 0, tz: 0, distance: 0, angle: 0.6, penumbra: 0.4, width: 6, height: 3 },
];
p.objects.push({ id: "mir", name: "Water", shape: "plane", shading: "mirror", color: "#0a1428", px: 0, py: -2, pz: 0, rx: -1.5708, ry: 0, rz: 0, scale: 30, metalness: 0.7, roughness: 0.3, spin: 0, float: false });
p.objects.push({ id: "wall", name: "Wall", shape: "box", shading: "standard", color: "#888", px: 0, py: 2, pz: -8, rx: 0, ry: 0, rz: 0, scale: 1, scaleX: 8, scaleY: 4, scaleZ: 0.3, metalness: 0.3, roughness: 0.7, spin: 0, float: false });
p.sections[1].dur = 2.5;
p.sections[1].transition = "dark";
const { files } = generateStory(p);
for (const [path, content] of Object.entries(files)) {
  const full = join(out, path);
  mkdirSync(dirname(full), { recursive: true });
  writeFileSync(full, content);
}
console.log(`Wrote ${Object.keys(files).length} files to ${out}`);
