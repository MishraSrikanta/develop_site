import { Component, Suspense, useEffect, useMemo, useRef } from "react";
import { useFrame, useThree, useLoader } from "@react-three/fiber";
import { Stars, Environment, useGLTF, CatmullRomLine, MeshReflectorMaterial, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { RectAreaLightUniformsLib } from "three/examples/jsm/lights/RectAreaLightUniformsLib.js";
import { parseShader, parseUniforms } from "@/lib/shaderParse";
import { useStory } from "./store";
import type { StoryProject, SceneObject, CameraKey, StorySection, SceneLight } from "./types";

/* ---------- easing + camera interpolation (shared math) ---------- */
export const EASE: Record<string, (t: number) => number> = {
  linear: (t) => t,
  ease: (t) => t * t * (3 - 2 * t),
  easeIn: (t) => t * t,
  easeOut: (t) => 1 - (1 - t) * (1 - t),
  easeInOut: (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2),
};

/** Per-section scroll weights → cumulative segment boundaries (0..1). */
export function segWeights(sections: StorySection[]) {
  const segs: number[] = [];
  let total = 0;
  for (let i = 0; i < sections.length - 1; i++) {
    const w = Math.max(0.1, sections[i].dur || 1);
    segs.push(w);
    total += w;
  }
  return { segs, total: total || 1 };
}

export function interpCamera(sections: StorySection[], t: number): CameraKey {
  if (sections.length === 0) return { px: 0, py: 0, pz: 8, tx: 0, ty: 0, tz: 0, fov: 50 };
  if (sections.length === 1) return sections[0].camera;
  const { segs, total } = segWeights(sections);
  const tt = Math.max(0, Math.min(1, t)) * total;
  let acc = 0, i = 0;
  for (; i < segs.length; i++) {
    if (tt <= acc + segs[i] || i === segs.length - 1) break;
    acc += segs[i];
  }
  const local = segs[i] > 0 ? (tt - acc) / segs[i] : 0;
  const a = sections[i].camera;
  const b = sections[i + 1].camera;
  const e = (EASE[sections[i].ease] ?? EASE.easeInOut)(Math.max(0, Math.min(1, local)));
  const m = (x: number, y: number) => x + (y - x) * e;
  return { px: m(a.px, b.px), py: m(a.py, b.py), pz: m(a.pz, b.pz), tx: m(a.tx, b.tx), ty: m(a.ty, b.ty), tz: m(a.tz, b.tz), fov: m(a.fov, b.fov) };
}

/** Transition veil pulse at scroll position t: which transition is active and how strong. */
export function veilAt(sections: StorySection[], t: number): { opacity: number; color: string; type: string } {
  const { segs, total } = segWeights(sections);
  let acc = 0;
  let best = { opacity: 0, color: "#000000", type: "none" };
  for (let i = 0; i < segs.length; i++) {
    acc += segs[i];
    const boundary = acc / total;
    const sec = sections[i + 1];
    if (!sec || !sec.transition || sec.transition === "none") continue;
    const half = Math.min(0.14, segs[i] / total / 2 + 0.05);
    const pulse = Math.max(0, 1 - Math.abs(t - boundary) / half);
    if (pulse > best.opacity) {
      const type = sec.transition;
      const color = type === "light" || type === "flash" ? "#ffffff" : type === "dark" ? "#000000" : "#0a0a1a";
      best = { opacity: pulse, color, type };
    }
  }
  return best;
}

/** Resolve the veil overlay CSS for a given pulse. SELF-CONTAINED (embedded in export). */
export function veilStyle(v: { opacity: number; color: string; type: string }): any {
  var o = v.opacity;
  var base: any = { position: "fixed", inset: 0, pointerEvents: "none", zIndex: 85 };
  if (!o || v.type === "none") return { ...base, opacity: 0 };
  if (v.type === "glass") return { ...base, opacity: 1, backdropFilter: "blur(" + (o * 18).toFixed(1) + "px)", WebkitBackdropFilter: "blur(" + (o * 18).toFixed(1) + "px)", background: "rgba(255,255,255," + (o * 0.06).toFixed(3) + ")" };
  if (v.type === "zoom") return { ...base, opacity: 1, backdropFilter: "blur(" + (o * 14).toFixed(1) + "px)", WebkitBackdropFilter: "blur(" + (o * 14).toFixed(1) + "px)", background: "rgba(0,0,0," + (o * 0.45).toFixed(3) + ")", transform: "scale(" + (1 + o * 0.06).toFixed(3) + ")" };
  if (v.type === "circle") return { ...base, opacity: 1, background: "radial-gradient(circle at 50% 50%, transparent " + ((1 - o) * 70).toFixed(1) + "%, " + v.color + " " + ((1 - o) * 70 + 30).toFixed(1) + "%)" };
  if (v.type === "flash") return { ...base, opacity: Math.min(1, o * 1.1), background: v.color };
  return { ...base, opacity: o * 0.92, background: v.color };
}

/* ---------- shader background presets (shared with the 2D builder) ---------- */
const SVERT = "varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }";
const SFRAG: Record<string, string> = {
  aurora: "precision highp float; varying vec2 vUv; uniform float uTime; uniform vec3 uColorA; uniform vec3 uColorB; void main(){ vec2 uv=vUv; float t=uTime*0.25; float w=sin(uv.x*6.0+t)*0.12+sin(uv.x*13.0-t*1.4)*0.06; float band=smoothstep(0.0,0.4,0.4-abs(uv.y-0.5-w)); vec3 col=mix(uColorA,uColorB,band)+uColorB*pow(band,3.0)*0.7; gl_FragColor=vec4(col,1.0);}",
  plasma: "precision highp float; varying vec2 vUv; uniform float uTime; uniform vec3 uColorA; uniform vec3 uColorB; void main(){ vec2 uv=vUv*3.0; float t=uTime*0.6; float v=sin(uv.x+t)+sin(uv.y+t*1.3)+sin((uv.x+uv.y)*0.7+t*0.7); v/=3.0; gl_FragColor=vec4(mix(uColorA,uColorB,0.5+0.5*v),1.0);}",
  waves: "precision highp float; varying vec2 vUv; uniform float uTime; uniform vec3 uColorA; uniform vec3 uColorB; void main(){ vec2 uv=vUv; float t=uTime*0.5; float acc=0.0; for(float i=1.0;i<5.0;i++){acc+=sin(uv.x*i*5.0+t*i*0.5)/i;} float band=smoothstep(0.02,0.0,abs(uv.y-0.5-acc*0.12)); gl_FragColor=vec4(mix(uColorA,uColorB,band*0.9),1.0);}",
  mesh: "precision highp float; varying vec2 vUv; uniform float uTime; uniform vec3 uColorA; uniform vec3 uColorB; void main(){ vec2 uv=vUv; float t=uTime*0.3; float a=0.5+0.5*sin(t),b=0.5+0.5*cos(t*1.2); float g1=smoothstep(0.6,0.0,distance(uv,vec2(a,0.2))); float g2=smoothstep(0.7,0.0,distance(uv,vec2(0.8,b))); gl_FragColor=vec4(uColorA*0.2+uColorB*g1+uColorB*0.6*g2,1.0);}",
};

function toUniformValue(v: number | number[]): any {
  if (Array.isArray(v)) return v.length === 2 ? new THREE.Vector2(v[0], v[1]) : v.length >= 3 ? new THREE.Color(v[0], v[1], v[2]) : v[0];
  return v;
}

class Boundary extends Component<{ children: React.ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? null : this.props.children; }
}

function Gltf({ url }: { url: string }) {
  const { scene } = useGLTF(url);
  const cloned = useMemo(() => scene.clone(), [scene]);
  return <primitive object={cloned} />;
}

/* ---------- object materials ---------- */
function CustomMat({ o }: { o: SceneObject }) {
  const ref = useRef<THREE.ShaderMaterial>(null);
  const { vertex, fragment } = useMemo(() => parseShader(o.shaderCode), [o.shaderCode]);
  const parsed = useMemo(() => parseUniforms(o.shaderCode), [o.shaderCode]);
  const uniforms = useMemo(() => {
    const u: Record<string, { value: any }> = {
      uTime: { value: 0 }, uResolution: { value: new THREE.Vector2(1, 1) }, uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      uColorA: { value: new THREE.Color(o.colorA || "#7d5bff") }, uColorB: { value: new THREE.Color(o.colorB || "#22d3ee") },
      uAngle: { value: 0.6 }, uSpeed: { value: 0.4 },
    };
    for (const [k, v] of Object.entries(parsed)) u[k] = { value: toUniformValue(v) };
    return u;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [o.shaderCode]);
  useFrame((state, d) => {
    const m = ref.current; if (!m) return;
    const U = m.uniforms as Record<string, any>;
    if (U.uTime) U.uTime.value += d;
    if (U.uResolution?.value?.set) U.uResolution.value.set(state.size.width, state.size.height);
    if (!("uColorA" in parsed) && U.uColorA) U.uColorA.value.set(o.colorA || "#7d5bff");
    if (!("uColorB" in parsed) && U.uColorB) U.uColorB.value.set(o.colorB || "#22d3ee");
  });
  if (!fragment) return <meshStandardMaterial color={o.colorA || "#7d5bff"} />;
  return <shaderMaterial key={o.shaderCode} ref={ref} vertexShader={vertex} fragmentShader={fragment} uniforms={uniforms} />;
}

function Mat({ o }: { o: SceneObject }) {
  switch (o.shading) {
    case "metal": return <meshStandardMaterial color={o.color} metalness={1} roughness={0.12} />;
    case "glass": return <meshPhysicalMaterial color={o.color} transmission={1} thickness={1.5} roughness={0.06} ior={1.5} transparent />;
    case "wireframe": return <meshStandardMaterial color={o.color} wireframe />;
    case "normal": return <meshNormalMaterial />;
    case "toon": return <meshToonMaterial color={o.color} />;
    case "emissive": return <meshStandardMaterial color={o.color} emissive={o.color} emissiveIntensity={1.4} />;
    case "custom": return <CustomMat o={o} />;
    case "mirror": return <MeshReflectorMaterial color={o.color} metalness={0.7} roughness={0.35} blur={[300, 100]} mixBlur={1} mixStrength={3} resolution={512} mirror={0.65} />;
    default: return <meshStandardMaterial color={o.color} metalness={o.metalness} roughness={o.roughness} />;
  }
}

function Lights({ lights }: { lights: SceneLight[] }) {
  useEffect(() => { RectAreaLightUniformsLib.init(); }, []);
  return (
    <>
      {lights.map((l) => {
        switch (l.type) {
          case "ambient": return <ambientLight key={l.id} color={l.color} intensity={l.intensity} />;
          case "directional": return <directionalLight key={l.id} color={l.color} intensity={l.intensity} position={[l.px, l.py, l.pz]} />;
          case "point": return <pointLight key={l.id} color={l.color} intensity={l.intensity} position={[l.px, l.py, l.pz]} distance={l.distance} />;
          case "spot": return <spotLight key={l.id} color={l.color} intensity={l.intensity} position={[l.px, l.py, l.pz]} angle={l.angle} penumbra={l.penumbra} distance={l.distance} />;
          case "hemisphere": return <hemisphereLight key={l.id} color={l.color} groundColor={l.color2} intensity={l.intensity} />;
          case "rectarea": return <rectAreaLight key={l.id} color={l.color} intensity={l.intensity} width={l.width} height={l.height} position={[l.px, l.py, l.pz]} />;
          default: return null;
        }
      })}
    </>
  );
}

const GEOM: Record<string, JSX.Element> = {
  box: <boxGeometry args={[1.4, 1.4, 1.4]} />,
  sphere: <sphereGeometry args={[1, 48, 48]} />,
  torus: <torusGeometry args={[1, 0.38, 32, 96]} />,
  torusKnot: <torusKnotGeometry args={[0.9, 0.32, 180, 32]} />,
  cone: <coneGeometry args={[1, 1.8, 48]} />,
  cylinder: <cylinderGeometry args={[0.8, 0.8, 1.8, 48]} />,
  plane: <planeGeometry args={[3, 3]} />,
  icosahedron: <icosahedronGeometry args={[1.2, 0]} />,
};

function Obj({ o }: { o: SceneObject }) {
  const ref = useRef<THREE.Group>(null);
  const assets = useStory((s) => s.assets);
  useFrame((state, d) => {
    const m = ref.current;
    if (!m) return;
    if (o.spin) m.rotation.y += d * o.spin;
    m.position.y = o.py + (o.float ? Math.sin(state.clock.elapsedTime + o.px) * 0.25 : 0);
  });
  const url = o.shape === "model" ? (o.assetId ? assets[o.assetId]?.url : o.modelUrl) : "";
  return (
    <group ref={ref} position={[o.px, o.py, o.pz]} rotation={[o.rx, o.ry, o.rz]} scale={[o.scale * (o.scaleX ?? 1), o.scale * (o.scaleY ?? 1), o.scale * (o.scaleZ ?? 1)]}>
      {o.shape === "model" && url ? (
        <Boundary><Suspense fallback={null}><Gltf url={url} /></Suspense></Boundary>
      ) : o.shape !== "model" ? (
        <mesh>{GEOM[o.shape] ?? GEOM.box}<Mat o={o} /></mesh>
      ) : null}
    </group>
  );
}

/* ---------- backgrounds ---------- */
function ShaderBG({ bg }: { bg: StoryProject["background"] }) {
  const ref = useRef<THREE.ShaderMaterial>(null);
  const custom = bg.useCustomShader && bg.shaderCode.trim();
  const fragment = custom ? parseShader(bg.shaderCode).fragment || SFRAG.aurora : SFRAG[bg.shaderPreset] ?? SFRAG.aurora;
  const parsed = useMemo(() => (custom ? parseUniforms(bg.shaderCode) : {}), [bg.shaderCode, custom]);
  const uniforms = useMemo(() => {
    const u: Record<string, { value: any }> = {
      uTime: { value: 0 }, uResolution: { value: new THREE.Vector2(1, 1) }, uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      uColorA: { value: new THREE.Color(bg.colorA) }, uColorB: { value: new THREE.Color(bg.colorB) }, uAngle: { value: 0.6 }, uSpeed: { value: 0.4 },
    };
    for (const [k, v] of Object.entries(parsed)) u[k] = { value: toUniformValue(v) };
    return u;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bg.shaderPreset, bg.shaderCode]);
  useFrame((_, d) => { if (ref.current) ref.current.uniforms.uTime.value += d; });
  return (
    <mesh renderOrder={-1} frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial key={fragment} ref={ref} vertexShader={SVERT} fragmentShader={fragment} uniforms={uniforms} depthTest={false} depthWrite={false} />
    </mesh>
  );
}

function ImageBG({ url }: { url: string }) {
  const { scene } = useThree();
  const tex = useLoader(THREE.TextureLoader, url);
  useMemo(() => { scene.background = tex; }, [scene, tex]);
  return null;
}

function Background({ bg }: { bg: StoryProject["background"] }) {
  const { scene } = useThree();
  useMemo(() => {
    if (bg.type !== "image") scene.background = new THREE.Color(bg.type === "stars" || bg.type === "space" || bg.type === "fog" ? bg.colorB : bg.colorA);
    scene.fog = bg.fog ? new THREE.FogExp2(new THREE.Color(bg.fogColor).getHex(), 0.025) : null;
  }, [scene, bg.type, bg.colorA, bg.colorB, bg.fog, bg.fogColor]);
  return (
    <>
      {(bg.type === "stars" || bg.type === "space") && <Stars radius={120} depth={60} count={6000} factor={4} fade speed={1} />}
      {bg.type === "shader" && <ShaderBG bg={bg} />}
      {bg.type === "image" && bg.image && <Suspense fallback={null}><ImageBG url={bg.image} /></Suspense>}
      {bg.type === "hdri" && <Environment preset={(bg.hdri || "night") as any} background />}
      {(bg.type === "space" || bg.type === "aurora") && <Environment preset="night" />}
    </>
  );
}

function CameraRig({ sections, getProgress }: { sections: StorySection[]; getProgress: () => number }) {
  const { camera } = useThree();
  const target = useRef(new THREE.Vector3(0, 0, 0));
  useFrame(() => {
    const c = interpCamera(sections, getProgress());
    camera.position.lerp(new THREE.Vector3(c.px, c.py, c.pz), 0.12);
    target.current.lerp(new THREE.Vector3(c.tx, c.ty, c.tz), 0.12);
    camera.lookAt(target.current);
    const cam = camera as THREE.PerspectiveCamera;
    if (Math.abs(cam.fov - c.fov) > 0.01) { cam.fov += (c.fov - cam.fov) * 0.12; cam.updateProjectionMatrix(); }
  });
  return null;
}

/** Visualises the camera's keyframed path as a Three.js Catmull-Rom curve. */
function CameraPath({ sections }: { sections: StorySection[] }) {
  const pts = sections.map((s) => [s.camera.px, s.camera.py, s.camera.pz] as [number, number, number]);
  if (pts.length < 2) return null;
  return (
    <>
      <CatmullRomLine points={pts} curveType="catmullrom" color="#6366f1" lineWidth={2.5} />
      {sections.map((s, i) => (
        <group key={i}>
          <mesh position={[s.camera.px, s.camera.py, s.camera.pz]}>
            <sphereGeometry args={[0.18, 16, 16]} />
            <meshBasicMaterial color="#a78bfa" />
          </mesh>
          {/* line from camera position to its lookAt target */}
          <CatmullRomLine points={[[s.camera.px, s.camera.py, s.camera.pz], [s.camera.tx, s.camera.ty, s.camera.tz]]} color="#22d3ee" lineWidth={1} dashed />
          <mesh position={[s.camera.tx, s.camera.ty, s.camera.tz]}>
            <sphereGeometry args={[0.1, 12, 12]} />
            <meshBasicMaterial color="#22d3ee" />
          </mesh>
        </group>
      ))}
    </>
  );
}

/** The full storytelling scene. `getProgress` is read every frame (0..1). */
export default function StoryScene({ project, getProgress, showPath }: { project: StoryProject; getProgress: () => number; showPath?: boolean }) {
  const bg = project.background;
  return (
    <>
      <ambientLight intensity={project.ambient} />
      <directionalLight position={[5, 8, 5]} intensity={project.keyLight} castShadow />
      <pointLight position={[-6, -2, 4]} intensity={0.8} color={project.background.colorA} />
      <Background bg={bg} />
      <Lights lights={project.lights} />
      {bg.worldModel && <Boundary><Suspense fallback={null}><Gltf url={bg.worldModel} /></Suspense></Boundary>}
      {project.objects.map((o) => (
        <Obj key={o.id} o={o} />
      ))}
      {showPath && <CameraPath sections={project.sections} />}
      {project.orbit ? (
        <OrbitControls makeDefault enablePan={false} enableDamping />
      ) : (
        <CameraRig sections={project.sections} getProgress={getProgress} />
      )}
    </>
  );
}
