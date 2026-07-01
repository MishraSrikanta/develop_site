import type { StoryProject } from "../types";
import { fontStack, textStyle, buttonStyle, buttonLabel } from "../elStyle";
import { ANIM_CSS, isLoopAnim, isSplitAnim, splitTokens } from "../anim";

export type FileMap = Record<string, string>;
// Embed a self-contained resolver as source, annotating each param `: any` so the
// emitted code satisfies the exported project's strict `noImplicitAny`.
const emitFn = (fn: (...a: any[]) => any) =>
  fn.toString().replace(/^(\s*function\s+\w+\s*)\(([^)]*)\)/, (_m, head, params) =>
    head + "(" + String(params).split(",").map((p) => p.trim()).filter(Boolean).map((p) => p + ": any").join(", ") + ")");
export interface StoryAssets { [id: string]: { name: string; url: string } }
export interface StoryBundle { files: FileMap; models: { path: string; dataUrl: string }[] }
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "story";
const safeFile = (s: string) => s.replace(/[^a-z0-9._-]/gi, "_");

const DEPS = {
  next: "14.2.5",
  react: "18.3.1",
  "react-dom": "18.3.1",
  three: "0.166.1",
  "@react-three/fiber": "8.16.8",
  "@react-three/drei": "9.108.3",
};
const DEV = {
  typescript: "5.5.4",
  "@types/node": "20.14.12",
  "@types/react": "18.3.3",
  "@types/react-dom": "18.3.0",
  "@types/three": "0.166.0",
};

function packageJson(p: StoryProject) {
  return JSON.stringify(
    {
      name: slug(p.name),
      version: "0.1.0",
      private: true,
      scripts: { dev: "next dev", build: "next build", start: "next start" },
      dependencies: Object.fromEntries(Object.entries(DEPS).map(([k, v]) => [k, "^" + v])),
      devDependencies: Object.fromEntries(Object.entries(DEV).map(([k, v]) => [k, "^" + v])),
    },
    null,
    2
  );
}

const NEXT_CONFIG = `/** @type {import('next').NextConfig} */
const nextConfig = { reactStrictMode: true };
export default nextConfig;
`;
const TSCONFIG = `{
  "compilerOptions": {
    "target": "ES2017", "lib": ["dom","dom.iterable","esnext"], "allowJs": true,
    "skipLibCheck": true, "strict": true, "noEmit": true, "esModuleInterop": true,
    "module": "esnext", "moduleResolution": "bundler", "resolveJsonModule": true,
    "isolatedModules": true, "jsx": "preserve", "incremental": true,
    "plugins": [{ "name": "next" }], "paths": { "@/*": ["./*"] }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
`;
const NEXT_ENV = `/// <reference types="next" />\n/// <reference types="next/image-types/global" />\n`;
const GITIGNORE = `/node_modules\n/.next/\n/out/\n.DS_Store\n*.tsbuildinfo\nnext-env.d.ts\n.vercel\n`;

const GLOBALS = `:root { color-scheme: dark; }
* { box-sizing: border-box; }
html, body { margin: 0; padding: 0; background: #05050b; color: #fff; font-family: Inter, system-ui, sans-serif; -webkit-font-smoothing: antialiased; }
html { scroll-behavior: smooth; }
`;

function layout(p: StoryProject) {
  return `import "./globals.css";
export const metadata = { title: ${JSON.stringify(p.name)}, description: "An immersive 3D storytelling experience built with Create Site." };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="en"><body>{children}</body></html>);
}
`;
}

const PAGE = `import dynamic from "next/dynamic";
const StoryExperience = dynamic(() => import("@/components/StoryExperience"), { ssr: false });
export default function Page() { return <StoryExperience />; }
`;

function storyExperience(p: StoryProject, objectsOverride: StoryProject["objects"]) {
  const data = JSON.stringify({ background: p.background, objects: objectsOverride, lights: p.lights, sections: p.sections, ambient: p.ambient, keyLight: p.keyLight, orbit: p.orbit, scrollProgress: p.scrollProgress, cursor: p.cursor });
  return `"use client";
import { Component, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree, useLoader } from "@react-three/fiber";
import { Stars, Environment, useGLTF, MeshReflectorMaterial, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { RectAreaLightUniformsLib } from "three/examples/jsm/lights/RectAreaLightUniformsLib.js";

const STORY: any = ${data};
const ANIM_CSS = ${JSON.stringify(ANIM_CSS)};
const prog = { value: 0 };

const EASE: Record<string, (t: number) => number> = {
  linear: (t) => t, ease: (t) => t * t * (3 - 2 * t), easeIn: (t) => t * t,
  easeOut: (t) => 1 - (1 - t) * (1 - t), easeInOut: (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2),
};
function segWeights(sections: any[]) { const segs: number[] = []; let total = 0; for (let i = 0; i < sections.length - 1; i++){ const w = Math.max(0.1, sections[i].dur || 1); segs.push(w); total += w; } return { segs, total: total || 1 }; }
function interpCamera(sections: any[], t: number) {
  if (sections.length === 1) return sections[0].camera;
  const { segs, total } = segWeights(sections);
  const tt = Math.max(0, Math.min(1, t)) * total; let acc = 0, i = 0;
  for (; i < segs.length; i++){ if (tt <= acc + segs[i] || i === segs.length - 1) break; acc += segs[i]; }
  const local = segs[i] > 0 ? (tt - acc) / segs[i] : 0;
  const a = sections[i].camera, b = sections[i + 1].camera;
  const e = (EASE[sections[i].ease] ?? EASE.easeInOut)(Math.max(0, Math.min(1, local)));
  const m = (x: number, y: number) => x + (y - x) * e;
  return { px: m(a.px, b.px), py: m(a.py, b.py), pz: m(a.pz, b.pz), tx: m(a.tx, b.tx), ty: m(a.ty, b.ty), tz: m(a.tz, b.tz), fov: m(a.fov, b.fov) };
}
function veilAt(sections: any[], t: number) {
  const { segs, total } = segWeights(sections); let acc = 0; let best = { opacity: 0, color: "#000000", type: "none" };
  for (let i = 0; i < segs.length; i++){ acc += segs[i]; const boundary = acc/total; const sec = sections[i+1]; if(!sec||!sec.transition||sec.transition==="none") continue; const half = Math.min(0.14, segs[i]/total/2+0.05); const pulse = Math.max(0, 1-Math.abs(t-boundary)/half); if(pulse>best.opacity){ const type=sec.transition; const color = type==="light"||type==="flash"?"#ffffff":type==="dark"?"#000000":"#0a0a1a"; best={opacity:pulse, color, type}; } }
  return best;
}
function veilStyle(v: any): any {
  const o = v.opacity; const base: any = { position: "fixed", inset: 0, pointerEvents: "none", zIndex: 6 };
  if (!o || v.type === "none") return { ...base, opacity: 0 };
  if (v.type === "glass") return { ...base, opacity: 1, backdropFilter: "blur(" + (o*18).toFixed(1) + "px)", WebkitBackdropFilter: "blur(" + (o*18).toFixed(1) + "px)", background: "rgba(255,255,255," + (o*0.06).toFixed(3) + ")" };
  if (v.type === "zoom") return { ...base, opacity: 1, backdropFilter: "blur(" + (o*14).toFixed(1) + "px)", WebkitBackdropFilter: "blur(" + (o*14).toFixed(1) + "px)", background: "rgba(0,0,0," + (o*0.45).toFixed(3) + ")", transform: "scale(" + (1+o*0.06).toFixed(3) + ")" };
  if (v.type === "circle") return { ...base, opacity: 1, background: "radial-gradient(circle at 50% 50%, transparent " + ((1-o)*70).toFixed(1) + "%, " + v.color + " " + ((1-o)*70+30).toFixed(1) + "%)" };
  if (v.type === "flash") return { ...base, opacity: Math.min(1, o*1.1), background: v.color };
  return { ...base, opacity: o*0.92, background: v.color };
}
function Lights() {
  useEffect(() => { RectAreaLightUniformsLib.init(); }, []);
  return (<>{STORY.lights.map((l: any) => {
    switch (l.type) {
      case "ambient": return <ambientLight key={l.id} color={l.color} intensity={l.intensity} />;
      case "directional": return <directionalLight key={l.id} color={l.color} intensity={l.intensity} position={[l.px, l.py, l.pz]} />;
      case "point": return <pointLight key={l.id} color={l.color} intensity={l.intensity} position={[l.px, l.py, l.pz]} distance={l.distance} />;
      case "spot": return <spotLight key={l.id} color={l.color} intensity={l.intensity} position={[l.px, l.py, l.pz]} angle={l.angle} penumbra={l.penumbra} distance={l.distance} />;
      case "hemisphere": return <hemisphereLight key={l.id} color={l.color} groundColor={l.color2} intensity={l.intensity} />;
      case "rectarea": return <rectAreaLight key={l.id} color={l.color} intensity={l.intensity} width={l.width} height={l.height} position={[l.px, l.py, l.pz]} />;
      default: return null;
    }
  })}</>);
}
function Veil() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { let raf = 0; const loop = () => { const el = ref.current; if (el) { const s: any = veilStyle(veilAt(STORY.sections, prog.value)); for (const k in s) (el.style as any)[k] = s[k]; } raf = requestAnimationFrame(loop); }; raf = requestAnimationFrame(loop); return () => cancelAnimationFrame(raf); }, []);
  return <div ref={ref} style={{ position: "fixed", inset: 0, pointerEvents: "none", opacity: 0, zIndex: 6 }} />;
}
/* scroll-into-view reveal wrapper */
function Reveal({ el, children }: any) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => { const n = ref.current; if (!n) return; const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) setInView(true); }), { threshold: 0.12 }); io.observe(n); return () => io.disconnect(); }, []);
  const a = el.anim; let cls = ""; const style: any = {};
  if (a && a !== "none") {
    if (isLoopAnim(a)) cls = "sa-" + a;
    else { const dur = el.animSpeed && el.animSpeed > 0 ? 0.8 / el.animSpeed : 0.8; style["--sa-dur"] = dur + "s"; cls = isSplitAnim(a) ? "sa-anim sa-split sa-" + a : "sa-anim sa-" + a; }
  }
  return <div ref={ref} className={cls + (inView ? " sa-in" : "")} style={style}>{typeof children === "function" ? children(inView) : children}</div>;
}
function Counter({ el, run }: any) {
  const target = Number(el.value) || 0; const [n, setN] = useState(0);
  useEffect(() => { if (!run) return; let raf = 0; const t0 = performance.now(); const dur = 1500; const tick = (t: number) => { const k = Math.min(1, (t - t0) / dur); setN(Math.round(target * (1 - Math.pow(1 - k, 3)))); if (k < 1) raf = requestAnimationFrame(tick); }; raf = requestAnimationFrame(tick); return () => cancelAnimationFrame(raf); }, [run, target]);
  return (<div style={{ textAlign: "center" }}><div style={{ ...textStyle({ ...el, type: "heading" }), margin: 0 }}>{n}{el.suffix || ""}</div>{el.label && <div style={{ color: "#94a3b8", fontSize: "0.95rem", marginTop: 6 }}>{el.label}</div>}</div>);
}
function parseList(s: any): string[] { return String(s || "").split(/[\\n,]/).map((x: string) => x.trim()).filter(Boolean); }
function ProgressBar() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { let raf = 0; const loop = () => { if (ref.current) ref.current.style.width = (prog.value * 100).toFixed(2) + "%"; raf = requestAnimationFrame(loop); }; raf = requestAnimationFrame(loop); return () => cancelAnimationFrame(raf); }, []);
  return <div ref={ref} className="sa-progress" />;
}
function Cursor() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { const m = (e: MouseEvent) => { if (ref.current) { ref.current.style.left = e.clientX + "px"; ref.current.style.top = e.clientY + "px"; } }; window.addEventListener("mousemove", m); return () => window.removeEventListener("mousemove", m); }, []);
  return <div ref={ref} className="sa-cursor" />;
}

/* ---- shaders ---- */
const SVERT = "varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.0,1.0); }";
const MVERT = "varying vec2 vUv; void main(){ vUv=uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }";
const SFRAG: Record<string,string> = ${JSON.stringify({
  aurora: "precision highp float; varying vec2 vUv; uniform float uTime; uniform vec3 uColorA; uniform vec3 uColorB; void main(){ vec2 uv=vUv; float t=uTime*0.25; float w=sin(uv.x*6.0+t)*0.12+sin(uv.x*13.0-t*1.4)*0.06; float band=smoothstep(0.0,0.4,0.4-abs(uv.y-0.5-w)); vec3 col=mix(uColorA,uColorB,band)+uColorB*pow(band,3.0)*0.7; gl_FragColor=vec4(col,1.0);}",
  plasma: "precision highp float; varying vec2 vUv; uniform float uTime; uniform vec3 uColorA; uniform vec3 uColorB; void main(){ vec2 uv=vUv*3.0; float t=uTime*0.6; float v=sin(uv.x+t)+sin(uv.y+t*1.3)+sin((uv.x+uv.y)*0.7+t*0.7); v/=3.0; gl_FragColor=vec4(mix(uColorA,uColorB,0.5+0.5*v),1.0);}",
  waves: "precision highp float; varying vec2 vUv; uniform float uTime; uniform vec3 uColorA; uniform vec3 uColorB; void main(){ vec2 uv=vUv; float t=uTime*0.5; float acc=0.0; for(float i=1.0;i<5.0;i++){acc+=sin(uv.x*i*5.0+t*i*0.5)/i;} float band=smoothstep(0.02,0.0,abs(uv.y-0.5-acc*0.12)); gl_FragColor=vec4(mix(uColorA,uColorB,band*0.9),1.0);}",
  mesh: "precision highp float; varying vec2 vUv; uniform float uTime; uniform vec3 uColorA; uniform vec3 uColorB; void main(){ vec2 uv=vUv; float t=uTime*0.3; float a=0.5+0.5*sin(t),b=0.5+0.5*cos(t*1.2); float g1=smoothstep(0.6,0.0,distance(uv,vec2(a,0.2))); float g2=smoothstep(0.7,0.0,distance(uv,vec2(0.8,b))); gl_FragColor=vec4(uColorA*0.2+uColorB*g1+uColorB*0.6*g2,1.0);}",
})};
function parseFrag(code: string) { const f = code.match(/fragmentShader\\s*[=:]\\s*\`([\\s\\S]*?)\`/); return f ? f[1] : code.includes("gl_FragColor") ? code : ""; }
function parseVert(code: string) { const v = code.match(/vertexShader\\s*[=:]\\s*\`([\\s\\S]*?)\`/); return v ? v[1] : MVERT; }
function parseUniforms(code: string): Record<string, number|number[]> {
  const out: Record<string, number|number[]> = {}; if(!code) return out;
  const idx = code.indexOf("uniforms"); if (idx<0) return out;
  const bs = code.indexOf("{", idx); if (bs<0) return out;
  let depth=0,end=-1; for(let i=bs;i<code.length;i++){const ch=code[i]; if(ch==="{")depth++; else if(ch==="}"){depth--; if(depth===0){end=i;break;}}}
  const block = code.slice(bs+1, end<0?code.length:end);
  const re = /(\\w+)\\s*:\\s*\\{\\s*value\\s*:\\s*([^}]+?)\\}/g; let m: RegExpExecArray|null;
  while((m=re.exec(block))){ const raw=m[2].trim().replace(/,\\s*$/,""); const arr=raw.match(/^\\[([^\\]]*)\\]$/); if(arr){const nums=arr[1].split(",").map((s)=>parseFloat(s.trim())).filter((n)=>!Number.isNaN(n)); if(nums.length)out[m[1]]=nums;} else {const num=parseFloat(raw); if(!Number.isNaN(num))out[m[1]]=num;} }
  return out;
}
function toUV(v: number|number[]): any { if(Array.isArray(v)){ if(v.length===2)return new THREE.Vector2(v[0],v[1]); if(v.length>=3)return new THREE.Color(v[0],v[1],v[2]); return v[0]; } return v; }

class Boundary extends Component<{children: React.ReactNode},{failed:boolean}> { state={failed:false}; static getDerivedStateFromError(){return {failed:true};} render(){return this.state.failed?null:this.props.children;} }
function Gltf({ url }: { url: string }) { const { scene } = useGLTF(url); const c = useMemo(()=>scene.clone(),[scene]); return <primitive object={c} />; }

function CustomMat({ o }: any) {
  const ref = useRef<THREE.ShaderMaterial>(null);
  const fragment = parseFrag(o.shaderCode || "");
  const parsed = useMemo(()=>parseUniforms(o.shaderCode || ""),[o.shaderCode]);
  const uniforms = useMemo(()=>{ const u:any = { uTime:{value:0}, uResolution:{value:new THREE.Vector2(1,1)}, uMouse:{value:new THREE.Vector2(0.5,0.5)}, uColorA:{value:new THREE.Color(o.colorA||"#7d5bff")}, uColorB:{value:new THREE.Color(o.colorB||"#22d3ee")}, uAngle:{value:0.6}, uSpeed:{value:0.4} }; for(const [k,v] of Object.entries(parsed)) u[k]={value:toUV(v as any)}; return u; },[o.shaderCode]);
  useFrame((_,d)=>{ if(ref.current) (ref.current.uniforms as any).uTime.value += d; });
  if(!fragment) return <meshStandardMaterial color={o.colorA||"#7d5bff"} />;
  return <shaderMaterial key={o.shaderCode} ref={ref} vertexShader={parseVert(o.shaderCode || "")} fragmentShader={fragment} uniforms={uniforms} />;
}
function Mat({ o }: any) {
  switch (o.shading) {
    case "metal": return <meshStandardMaterial color={o.color} metalness={1} roughness={0.12} />;
    case "glass": return <meshPhysicalMaterial color={o.color} transmission={1} thickness={1.5} roughness={0.06} ior={1.5} transparent />;
    case "wireframe": return <meshStandardMaterial color={o.color} wireframe />;
    case "normal": return <meshNormalMaterial />;
    case "toon": return <meshToonMaterial color={o.color} />;
    case "emissive": return <meshStandardMaterial color={o.color} emissive={o.color} emissiveIntensity={1.4} />;
    case "custom": return <CustomMat o={o} />;
    case "mirror": return <MeshReflectorMaterial color={o.color} metalness={0.7} roughness={0.35} blur={[300,100]} mixBlur={1} mixStrength={3} resolution={512} mirror={0.65} />;
    default: return <meshStandardMaterial color={o.color} metalness={o.metalness} roughness={o.roughness} />;
  }
}
const GEOM: Record<string, JSX.Element> = {
  box: <boxGeometry args={[1.4,1.4,1.4]} />, sphere: <sphereGeometry args={[1,48,48]} />, torus: <torusGeometry args={[1,0.38,32,96]} />,
  torusKnot: <torusKnotGeometry args={[0.9,0.32,180,32]} />, cone: <coneGeometry args={[1,1.8,48]} />, cylinder: <cylinderGeometry args={[0.8,0.8,1.8,48]} />,
  plane: <planeGeometry args={[3,3]} />, icosahedron: <icosahedronGeometry args={[1.2,0]} />,
};
function Obj({ o }: any) {
  const ref = useRef<THREE.Group>(null);
  useFrame((state,d)=>{ const m=ref.current; if(!m) return; if(o.spin) m.rotation.y+=d*o.spin; m.position.y=o.py+(o.float?Math.sin(state.clock.elapsedTime+o.px)*0.25:0); });
  const isModel = o.shape === "model" && o.modelUrl;
  return <group ref={ref} position={[o.px,o.py,o.pz]} rotation={[o.rx,o.ry,o.rz]} scale={[o.scale*(o.scaleX??1), o.scale*(o.scaleY??1), o.scale*(o.scaleZ??1)]}>
    {isModel ? <Boundary><Suspense fallback={null}><Gltf url={o.modelUrl} /></Suspense></Boundary> : o.shape !== "model" ? <mesh>{GEOM[o.shape] ?? GEOM.box}<Mat o={o} /></mesh> : null}
  </group>;
}
function ShaderBG() {
  const bg = STORY.background; const ref = useRef<THREE.ShaderMaterial>(null);
  const custom = bg.useCustomShader && (bg.shaderCode||"").trim();
  const fragment = custom ? parseFrag(bg.shaderCode)||SFRAG.aurora : SFRAG[bg.shaderPreset] ?? SFRAG.aurora;
  const parsed = useMemo(()=>custom?parseUniforms(bg.shaderCode):{},[bg.shaderCode]);
  const uniforms = useMemo(()=>{ const u:any={ uTime:{value:0}, uColorA:{value:new THREE.Color(bg.colorA)}, uColorB:{value:new THREE.Color(bg.colorB)} }; for(const [k,v] of Object.entries(parsed)) u[k]={value:toUV(v as any)}; return u; },[bg.shaderCode,bg.shaderPreset]);
  useFrame((_,d)=>{ if(ref.current) (ref.current.uniforms as any).uTime.value += d; });
  return <mesh renderOrder={-1} frustumCulled={false}><planeGeometry args={[2,2]} /><shaderMaterial key={fragment} ref={ref} vertexShader={SVERT} fragmentShader={fragment} uniforms={uniforms} depthTest={false} depthWrite={false} /></mesh>;
}
function ImageBG() { const { scene } = useThree(); const tex = useLoader(THREE.TextureLoader, STORY.background.image as string); useMemo(()=>{ scene.background = tex as THREE.Texture; },[scene,tex]); return null; }
function Background() {
  const { scene } = useThree(); const bg = STORY.background;
  useMemo(()=>{ if(bg.type!=="image") scene.background = new THREE.Color(bg.type==="stars"||bg.type==="space"||bg.type==="fog"?bg.colorB:bg.colorA); scene.fog = bg.fog ? new THREE.FogExp2(new THREE.Color(bg.fogColor).getHex(),0.025) : null; },[scene]);
  return (<>
    {(bg.type==="stars"||bg.type==="space") && <Stars radius={120} depth={60} count={6000} factor={4} fade speed={1} />}
    {bg.type==="shader" && <ShaderBG />}
    {bg.type==="image" && bg.image && <Suspense fallback={null}><ImageBG /></Suspense>}
    {bg.type==="hdri" && <Environment preset={(bg.hdri||"night")} background />}
    {(bg.type==="space"||bg.type==="aurora") && bg.type!=="hdri" && <Environment preset="night" />}
  </>);
}
function CameraRig() {
  const { camera } = useThree(); const target = useRef(new THREE.Vector3());
  useFrame(()=>{ const c=interpCamera(STORY.sections,prog.value); camera.position.lerp(new THREE.Vector3(c.px,c.py,c.pz),0.12); target.current.lerp(new THREE.Vector3(c.tx,c.ty,c.tz),0.12); camera.lookAt(target.current); const cam=camera as THREE.PerspectiveCamera; cam.fov+=(c.fov-cam.fov)*0.12; cam.updateProjectionMatrix(); });
  return null;
}

/* ---- overlays ---- */
${emitFn(fontStack)}
${emitFn(textStyle)}
${emitFn(buttonStyle)}
${emitFn(buttonLabel)}
${emitFn(isLoopAnim)}
${emitFn(isSplitAnim)}
${emitFn(splitTokens)}
function ElInner({ el, inView }: any) {
  switch (el.type) {
    case "heading":
    case "text": {
      const Tag: any = el.type === "heading" ? "h2" : "p";
      if (isSplitAnim(el.anim)) return <Tag style={textStyle(el)}>{splitTokens(el.text, el.anim).map((t: string, i: number) => <span key={i} className="sa-tok" style={{ ["--i" as any]: i }}>{t}</span>)}</Tag>;
      return <Tag style={textStyle(el)}>{el.text}</Tag>;
    }
    case "image": return <img src={el.src} alt="" style={{ display:"block", width:Number(el.size)||320, maxWidth:"70vw", borderRadius:14, boxShadow:"0 20px 60px -20px rgba(0,0,0,.6)" }} />;
    case "button": return el.href ? <a href={el.href} target={el.newTab?"_blank":undefined} rel={el.newTab?"noreferrer":undefined} style={buttonStyle(el)}>{buttonLabel(el)}</a> : <button type="button" style={buttonStyle(el)}>{buttonLabel(el)}</button>;
    case "stat": return <Counter el={el} run={inView} />;
    case "divider": {
      if (el.variant==="dots") return <div style={{ width:"100%", textAlign:"center", color:el.color||"#475569", letterSpacing:"0.6em", fontSize:12 }}>● ● ●</div>;
      const bg = el.variant==="gradient" ? "linear-gradient(90deg,transparent,"+(el.color||"#475569")+",transparent)" : (el.color||"#475569");
      return <div style={{ width:"100%", height:2, background:bg, borderRadius:2 }} />;
    }
    case "marquee": {
      const items = parseList(el.items);
      const mask = el.blurEdges ? "linear-gradient(90deg,transparent,#000 8%,#000 92%,transparent)" : "none";
      const row = (key: string) => <div className="sa-marquee-track" key={key} aria-hidden={key==="b"}>{items.map((it: string, i: number) => <span key={i} style={{ ...textStyle({ ...el, type:"heading", design:"plain" }), fontSize:undefined, whiteSpace:"nowrap" }}>{it}</span>)}</div>;
      return <div className={"sa-marquee "+(el.variant==="rtl"?"sa-rev":"")} style={{ width:"100%", ["--sa-mask" as any]:mask, fontSize:textStyle(el).fontSize }}>{row("a")}{row("b")}</div>;
    }
    case "gallery": {
      const imgs = parseList(el.items); const v = el.variant||"grid";
      const cls = v==="masonry"?"sa-gal sa-gal-masonry sa-hoverzoom":v==="strip"?"sa-gal sa-gal-strip sa-hoverzoom":"sa-gal sa-gal-grid sa-hoverzoom";
      return <div className={cls} style={{ width:"100%", ["--sa-cols" as any]:3 }}>{imgs.map((src: string, i: number) => <img key={i} src={src} alt="" loading="lazy" />)}</div>;
    }
    default: return null;
  }
}
function El({ el }: any) {
  const pos: any = { position:"absolute", left: el.x+"%", top: el.y+"%", transform:"translate(-50%,-50%)", width: el.boxW?el.boxW+"%":undefined, display:"flex", justifyContent:"center" };
  return <div style={pos}><Reveal el={el}>{(inView: boolean) => <ElInner el={el} inView={inView} />}</Reveal></div>;
}
function Overlay({ s }: any) {
  const o = s.overlay;
  const justify = o.align==="center"?"center":o.align==="right"?"flex-end":"flex-start";
  const card = (
    <div style={{ display:"flex", flexDirection:"column", gap:16, maxWidth:640, textAlign:o.align, alignItems:o.align==="center"?"center":o.align==="right"?"flex-end":"flex-start" }}>
      {o.heading && <h1 style={{ fontSize:"clamp(2.2rem,6vw,4rem)", fontWeight:600, letterSpacing:"-0.02em", margin:0, textShadow:"0 4px 30px rgba(0,0,0,.5)" }}>{o.heading}</h1>}
      {o.text && <p style={{ fontSize:"clamp(1rem,2vw,1.2rem)", color:"rgba(255,255,255,.8)", margin:0 }}>{o.text}</p>}
      {o.cta && <span style={{ background:"rgba(255,255,255,.92)", color:"#000", padding:"12px 24px", borderRadius:999, fontWeight:600 }}>{o.cta}</span>}
    </div>
  );
  return (
    <section style={{ position:"relative", height:((s.dur||1)*100)+"vh", display:"flex", alignItems:"center", justifyContent:justify, padding:"0 clamp(24px,6vw,80px)" }}>
      {o.glass ? <div style={{ borderRadius:24, border:"1px solid rgba(255,255,255,.15)", background:"rgba(255,255,255,.05)", backdropFilter:"blur(12px)", padding:32 }}>{card}</div> : card}
      {(s.elements||[]).map((el: any) => <El key={el.id} el={el} />)}
    </section>
  );
}

export default function StoryExperience() {
  const scroller = useRef<HTMLDivElement>(null);
  const onScroll = () => { const el = scroller.current; if (!el) return; const max = el.scrollHeight - el.clientHeight; prog.value = max > 0 ? el.scrollTop / max : 0; };
  useEffect(() => { onScroll(); }, []);
  return (
    <div style={{ position: "fixed", inset: 0, background: STORY.background.colorA }}>
      <style dangerouslySetInnerHTML={{ __html: ANIM_CSS }} />
      {STORY.scrollProgress && <ProgressBar />}
      {STORY.cursor === "spotlight" && <Cursor />}
      <div style={{ position: "fixed", inset: 0, pointerEvents: STORY.orbit ? "auto" : "none" }}>
        <Canvas camera={{ position: [0, 0, 8], fov: 50 }} dpr={[1, 1.8]} gl={{ antialias: true }}>
          <ambientLight intensity={STORY.ambient} />
          <directionalLight position={[5, 8, 5]} intensity={STORY.keyLight} />
          <pointLight position={[-6, -2, 4]} intensity={0.8} color={STORY.background.colorA} />
          <Background />
          <Lights />
          {STORY.background.worldModel && <Boundary><Suspense fallback={null}><Gltf url={STORY.background.worldModel} /></Suspense></Boundary>}
          {STORY.objects.map((o: any) => <Obj key={o.id} o={o} />)}
          {STORY.orbit ? <OrbitControls makeDefault enablePan={false} enableDamping /> : <CameraRig />}
        </Canvas>
      </div>
      <Veil />
      <div ref={scroller} onScroll={onScroll} style={{ position: "absolute", inset: 0, overflowY: "auto", pointerEvents: STORY.orbit ? "none" : "auto" }}>
        {STORY.sections.map((s: any) => <Overlay key={s.id} s={s} />)}
      </div>
    </div>
  );
}
`;
}

function readme(p: StoryProject) {
  return `# ${p.name}

An immersive **3D scroll-driven storytelling** website — generated by Create Site.
Built with Next.js, React Three Fiber and Three.js.

## Run

\`\`\`bash
npm install
npm run dev      # http://localhost:3000
\`\`\`

## Build / deploy

\`\`\`bash
npm install
npm run build
\`\`\`

Deploy to Vercel: push to GitHub and import at https://vercel.com/new (Next.js auto-detected).

## How it works

- \`components/StoryExperience.tsx\` — a fixed full-screen WebGL \`<Canvas>\` behind a scrolling HTML overlay.
- The camera moves through **${p.sections.length} keyframed sections** as you scroll (smoothly interpolated).
- Edit the \`STORY\` constant (objects, sections, camera keyframes, background) to tweak the scene.

${p.sections.length} sections · ${p.objects.length} objects · background: ${p.background.type}
`;
}

export function generateStory(p: StoryProject, assets: StoryAssets = {}): StoryBundle {
  const models: { path: string; dataUrl: string }[] = [];
  const objects = p.objects.map((o) => {
    if (o.shape === "model" && o.assetId && assets[o.assetId]) {
      const fn = `${o.assetId}-${safeFile(assets[o.assetId].name)}`;
      models.push({ path: `public/models/${fn}`, dataUrl: assets[o.assetId].url });
      return { ...o, modelUrl: `/models/${fn}`, assetId: undefined };
    }
    return o;
  });
  const files: FileMap = {
    "package.json": packageJson(p),
    "package-lock.json": JSON.stringify({ name: slug(p.name), version: "0.1.0", lockfileVersion: 3, requires: true, packages: { "": { name: slug(p.name), version: "0.1.0", dependencies: Object.fromEntries(Object.entries(DEPS).map(([k, v]) => [k, "^" + v])), devDependencies: Object.fromEntries(Object.entries(DEV).map(([k, v]) => [k, "^" + v])) } } }, null, 2),
    "next.config.mjs": NEXT_CONFIG,
    "tsconfig.json": TSCONFIG,
    "next-env.d.ts": NEXT_ENV,
    ".gitignore": GITIGNORE,
    "README.md": readme(p),
    "app/layout.tsx": layout(p),
    "app/globals.css": GLOBALS,
    "app/page.tsx": PAGE,
    "components/StoryExperience.tsx": storyExperience(p, objects),
  };
  return { files, models };
}
