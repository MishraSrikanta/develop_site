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
  { id: "e1", type: "heading", x: 30, y: 40, text: "Overlay heading", src: "", size: "4xl", color: "#22d3ee", design: "gradient", font: "display", weight: "800", transform: "uppercase", align: "left", italic: false },
  { id: "e2", type: "button", x: 30, y: 60, text: "Start", src: "", size: "md", color: "#6366f1", design: "glow", href: "https://example.com", newTab: true, font: "rounded", weight: "700" },
];
// exercise orbit controls export path
p.orbit = true;
// exercise lights, mirror, scroll timing + transition
p.lights = [
  { id: "l1", name: "Sun", type: "directional", color: "#fff2cc", color2: "#404040", intensity: 2, px: 8, py: 14, pz: 6, tx: 0, ty: 0, tz: 0, distance: 0, angle: 0.6, penumbra: 0.4, width: 4, height: 4 },
  { id: "l2", name: "Rect", type: "rectarea", color: "#22d3ee", color2: "#000", intensity: 3, px: 0, py: 5, pz: 5, tx: 0, ty: 0, tz: 0, distance: 0, angle: 0.6, penumbra: 0.4, width: 6, height: 3 },
];
p.objects.push({ id: "mir", name: "Water", shape: "plane", shading: "mirror", color: "#0a1428", px: 0, py: -2, pz: 0, rx: -1.5708, ry: 0, rz: 0, scale: 30, metalness: 0.7, roughness: 0.3, spin: 0, float: false });
p.sections[1].dur = 2.5;
p.sections[1].transition = "dark";
const { files } = generateStory(p);
for (const [path, content] of Object.entries(files)) {
  const full = join(out, path);
  mkdirSync(dirname(full), { recursive: true });
  writeFileSync(full, content);
}
console.log(`Wrote ${Object.keys(files).length} files to ${out}`);
