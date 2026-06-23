import { Component, Suspense, useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, Environment, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { parseShader, parseUniforms } from "@/lib/shaderParse";

/** Convert a parsed uniform default (number | number[]) into a THREE value. */
function toUniformValue(v: number | number[]): any {
  if (Array.isArray(v)) {
    if (v.length === 2) return new THREE.Vector2(v[0], v[1]);
    if (v.length >= 3) return new THREE.Color(v[0], v[1], v[2]);
    return v[0];
  }
  return v;
}

/** Material per shading mode — shared by editor + matches the exported version. */
export function ShadeMaterial({ shading, color, metalness, roughness, emissive, opacity, wireframe, flatShading }: any) {
  const common = {
    color,
    emissive: emissive && emissive !== "#000000" ? emissive : undefined,
    emissiveIntensity: emissive && emissive !== "#000000" ? 0.6 : 0,
    transparent: opacity != null && opacity < 1,
    opacity: opacity ?? 1,
    wireframe: !!wireframe,
    flatShading: !!flatShading,
  };
  switch (shading) {
    case "metal":
      return <meshStandardMaterial {...common} metalness={1} roughness={0.12} />;
    case "glass":
      return <meshPhysicalMaterial color={color} transmission={1} thickness={1.5} roughness={0.08} ior={1.5} transparent />;
    case "wireframe":
      return <meshStandardMaterial {...common} wireframe />;
    case "normal":
      return <meshNormalMaterial wireframe={!!wireframe} flatShading={!!flatShading} />;
    case "toon":
      return <meshToonMaterial color={color} />;
    default:
      return <meshStandardMaterial {...common} metalness={metalness} roughness={roughness} />;
  }
}

/** Custom Three.ShaderMaterial — paste GLSL; standard uniforms are wired up. */
function CustomShaderMaterial({ code, colorA, colorB, angle, speed }: any) {
  const ref = useRef<THREE.ShaderMaterial>(null);
  const { vertex, fragment } = useMemo(() => parseShader(code), [code]);
  const parsed = useMemo(() => parseUniforms(code), [code]);
  const uniforms = useMemo(() => {
    // standard fallbacks first, then the shader's own declared uniforms win
    const u: Record<string, { value: any }> = {
      uTime: { value: 0 },
      uResolution: { value: new THREE.Vector2(1, 1) },
      uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      uColorA: { value: new THREE.Color(colorA || "#7d5bff") },
      uColorB: { value: new THREE.Color(colorB || "#22d3ee") },
      uAngle: { value: angle ?? 0.6 },
      uSpeed: { value: speed ?? 0.3 },
    };
    for (const [k, v] of Object.entries(parsed)) u[k] = { value: toUniformValue(v) };
    return u;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code]);

  useFrame((state, d) => {
    const m = ref.current;
    if (!m) return;
    const U = m.uniforms as Record<string, any>;
    if (U.uTime) U.uTime.value += d; // <-- drives time-based shaders every frame
    if (U.uResolution?.value?.set) U.uResolution.value.set(state.size.width, state.size.height);
    if (U.uMouse?.value?.set) U.uMouse.value.set((state.pointer.x + 1) / 2, (state.pointer.y + 1) / 2);
    // editable controls only apply when the shader didn't declare its own value
    if (!("uColorA" in parsed) && U.uColorA) U.uColorA.value.set(colorA || "#7d5bff");
    if (!("uColorB" in parsed) && U.uColorB) U.uColorB.value.set(colorB || "#22d3ee");
    if (!("uAngle" in parsed) && U.uAngle) U.uAngle.value = angle ?? 0.6;
    if (!("uSpeed" in parsed) && U.uSpeed) U.uSpeed.value = speed ?? 0.3;
  });

  if (!fragment) return <meshStandardMaterial color={colorA || "#7d5bff"} />;
  return <shaderMaterial key={code} ref={ref} vertexShader={vertex} fragmentShader={fragment} uniforms={uniforms} />;
}

/** Swallows GLTF load errors so a bad model URL never crashes the canvas. */
class SceneBoundary extends Component<{ children: React.ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function GltfModel({ url }: { url: string }) {
  const { scene } = useGLTF(url);
  const cloned = useMemo(() => scene.clone(), [scene]);
  return <primitive object={cloned} />;
}

/* ============================================================================
 * Live 3D components used inside the builder canvas + View mode.
 * The exported project ships equivalent components (see export generator).
 * ========================================================================== */

function Points({
  count,
  color,
  size,
  spread,
  speed,
}: {
  count: number;
  color: string;
  size: number;
  spread: number;
  speed: number;
}) {
  const ref = useRef<THREE.Points>(null);
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * spread;
      arr[i * 3 + 1] = (Math.random() - 0.5) * spread;
      arr[i * 3 + 2] = (Math.random() - 0.5) * spread;
    }
    return arr;
  }, [count, spread]);

  useFrame((_, delta) => {
    if (ref.current) {
      ref.current.rotation.y += delta * 0.1 * speed;
      ref.current.rotation.x += delta * 0.04 * speed;
    }
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} count={count} />
      </bufferGeometry>
      <pointsMaterial color={color} size={size} sizeAttenuation transparent opacity={0.9} depthWrite={false} />
    </points>
  );
}

export function ParticleFieldLive({
  count = 2500,
  color = "#a78bfa",
  size = 0.05,
  spread = 12,
  speed = 1,
}: {
  count?: number;
  color?: string;
  size?: number;
  spread?: number;
  speed?: number;
}) {
  return (
    <Canvas camera={{ position: [0, 0, 9], fov: 60 }} dpr={[1, 1.6]} className="!absolute inset-0">
      <Points count={count} color={color} size={size} spread={spread} speed={speed} />
    </Canvas>
  );
}

const GEOMETRY: Record<string, JSX.Element> = {
  box: <boxGeometry args={[1.4, 1.4, 1.4]} />,
  sphere: <sphereGeometry args={[1, 48, 48]} />,
  torus: <torusGeometry args={[1, 0.38, 32, 96]} />,
  torusKnot: <torusKnotGeometry args={[0.9, 0.32, 180, 32]} />,
  cone: <coneGeometry args={[1, 1.8, 48]} />,
  icosahedron: <icosahedronGeometry args={[1.2, 0]} />,
};

function Mesh(props: any) {
  const { shape, scale, posX, posY, posZ = 0, rotX = 0, rotY = 0, rotZ = 0, rotateSpeed, autoRotate, interaction, float: doFloat, modelUrl } = props;
  const ref = useRef<THREE.Group>(null);
  const { pointer } = useThree();
  useFrame((state, delta) => {
    const g = ref.current;
    if (!g) return;
    if (interaction === "pointer") {
      g.rotation.y += (pointer.x * 0.8 + rotY - g.rotation.y) * 0.06;
      g.rotation.x += (-pointer.y * 0.8 + rotX - g.rotation.x) * 0.06;
    } else if (autoRotate) {
      g.rotation.y += delta * rotateSpeed;
      g.rotation.x += delta * rotateSpeed * 0.4;
    }
    g.position.y = posY + (doFloat ? Math.sin(state.clock.elapsedTime * 1.4) * 0.25 : 0);
  });
  const isModel = shape === "model" && modelUrl;
  return (
    <group ref={ref} position={[posX, posY, posZ]} rotation={[rotX, rotY, rotZ]} scale={scale}>
      {isModel ? (
        <SceneBoundary>
          <Suspense fallback={null}>
            <GltfModel url={modelUrl} />
          </Suspense>
        </SceneBoundary>
      ) : (
        <mesh>
          {GEOMETRY[shape] ?? GEOMETRY.torusKnot}
          {props.shading === "custom" ? (
            <CustomShaderMaterial code={props.shaderCode} colorA={props.colorA} colorB={props.colorB} angle={props.angle} speed={props.speed} />
          ) : (
            <ShadeMaterial shading={props.shading} color={props.color} metalness={props.metalness} roughness={props.roughness} emissive={props.emissive} opacity={props.opacity} wireframe={props.wireframe} flatShading={props.flatShading} />
          )}
        </mesh>
      )}
    </group>
  );
}

/* ----- Particle morph (shape <-> text), scroll-driven in export ----- */
export function sampleShape(shape: string, count: number): Float32Array {
  const a = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    let x = 0, y = 0, z = 0;
    if (shape === "sphere") {
      const u = Math.random(), v = Math.random();
      const th = 2 * Math.PI * u, ph = Math.acos(2 * v - 1), r = 2.2;
      x = r * Math.sin(ph) * Math.cos(th); y = r * Math.sin(ph) * Math.sin(th); z = r * Math.cos(ph);
    } else if (shape === "cube") {
      x = (Math.random() - 0.5) * 4; y = (Math.random() - 0.5) * 4; z = (Math.random() - 0.5) * 4;
    } else if (shape === "torus") {
      const u = Math.random() * 2 * Math.PI, v = Math.random() * 2 * Math.PI, R = 2.2, r = 0.8;
      x = (R + r * Math.cos(v)) * Math.cos(u); y = (R + r * Math.cos(v)) * Math.sin(u); z = r * Math.sin(v);
    } else if (shape === "ring") {
      const u = Math.random() * 2 * Math.PI, R = 2.4 + (Math.random() - 0.5) * 0.3;
      x = R * Math.cos(u); y = R * Math.sin(u); z = (Math.random() - 0.5) * 0.3;
    } else {
      const tt = Math.random() * Math.PI * 6, R = tt * 0.12;
      x = R * Math.cos(tt); y = (tt - 9) * 0.25; z = R * Math.sin(tt);
    }
    a[i * 3] = x; a[i * 3 + 1] = y; a[i * 3 + 2] = z;
  }
  return a;
}

export function sampleText(text: string, count: number): Float32Array {
  const a = new Float32Array(count * 3);
  const cw = 440, ch = 160;
  const c = document.createElement("canvas");
  c.width = cw; c.height = ch;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#fff";
  ctx.font = "bold 130px Inter, Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text || "CREATE", cw / 2, ch / 2);
  const data = ctx.getImageData(0, 0, cw, ch).data;
  const pts: [number, number][] = [];
  for (let y = 0; y < ch; y += 2) for (let x = 0; x < cw; x += 2) if (data[(y * cw + x) * 4 + 3] > 128) pts.push([x, y]);
  for (let i = 0; i < count; i++) {
    const pt = pts.length ? pts[(Math.random() * pts.length) | 0] : [cw / 2, ch / 2];
    a[i * 3] = (pt[0] / cw - 0.5) * 7.5;
    a[i * 3 + 1] = -(pt[1] / ch - 0.5) * 2.7;
    a[i * 3 + 2] = (Math.random() - 0.5) * 0.4;
  }
  return a;
}

function MorphPoints({ shapeA, text, color, count, getProgress }: any) {
  const ref = useRef<THREE.Points>(null);
  const posA = useMemo(() => sampleShape(shapeA, count), [shapeA, count]);
  const posB = useMemo(() => sampleText(text, count), [text, count]);
  const cur = useMemo(() => posA.slice(), [posA]);
  useFrame((state) => {
    const m = ref.current;
    if (!m) return;
    const pr = Math.min(1, Math.max(0, getProgress(state)));
    const e = pr * pr * (3 - 2 * pr);
    const arr = (m.geometry.attributes.position as THREE.BufferAttribute).array as Float32Array;
    for (let i = 0; i < arr.length; i++) arr[i] = posA[i] + (posB[i] - posA[i]) * e;
    (m.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;
    m.rotation.y = Math.sin(state.clock.elapsedTime * 0.12) * 0.25 * (1 - e);
  });
  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[cur, 3]} count={count} />
      </bufferGeometry>
      <pointsMaterial color={color} size={0.035} sizeAttenuation transparent opacity={0.95} depthWrite={false} />
    </points>
  );
}

export function ParticleMorphLive({ shapeA = "sphere", text = "CREATE", color = "#a78bfa", count = 6000 }: any) {
  const getProgress = (s: any) => 0.5 + 0.5 * Math.sin(s.clock.elapsedTime * 0.5);
  return (
    <Canvas camera={{ position: [0, 0, 7], fov: 50 }} dpr={[1, 1.5]} className="!absolute inset-0">
      <MorphPoints shapeA={shapeA} text={text} color={color} count={count} getProgress={getProgress} />
    </Canvas>
  );
}

/* ----- Global object: position driven by the in-view section (scroll) ----- */
function GlobalObjMesh({ shape, shading, color }: any) {
  const ref = useRef<THREE.Mesh>(null);
  const target = useRef({ x: 0, y: 0, s: 1 });
  const ratios = useRef<Map<Element, number>>(new Map());
  useEffect(() => {
    const pick = () => {
      let best: Element | null = null;
      let br = -1;
      ratios.current.forEach((r, el) => {
        if (r > br) {
          br = r;
          best = el;
        }
      });
      if (best) {
        const d = (best as HTMLElement).dataset;
        target.current = { x: parseFloat(d.gx || "0"), y: parseFloat(d.gy || "0"), s: parseFloat(d.gs || "1") };
      }
    };
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => ratios.current.set(e.target, e.intersectionRatio));
        pick();
      },
      { threshold: [0, 0.1, 0.25, 0.5, 0.75, 1] }
    );
    const observe = () => document.querySelectorAll("[data-gobj]").forEach((el) => io.observe(el));
    observe();
    const id = window.setInterval(observe, 1500); // pick up sections added later (editor)
    return () => {
      window.clearInterval(id);
      io.disconnect();
    };
  }, []);
  useFrame((_, d) => {
    const m = ref.current;
    if (!m) return;
    const t = target.current;
    m.position.x += (t.x - m.position.x) * 0.06;
    m.position.y += (t.y - m.position.y) * 0.06;
    const s = t.s;
    m.scale.x += (s - m.scale.x) * 0.06;
    m.scale.y += (s - m.scale.y) * 0.06;
    m.scale.z += (s - m.scale.z) * 0.06;
    m.rotation.y += d * 0.25;
  });
  return (
    <mesh ref={ref}>
      {GEOMETRY[shape] ?? GEOMETRY.torusKnot}
      <ShadeMaterial shading={shading} color={color} metalness={0.85} roughness={0.2} />
    </mesh>
  );
}

export function GlobalObjectLive({ shape = "torusKnot", shading = "metal", color = "#6366f1" }: any) {
  return (
    <Canvas camera={{ position: [0, 0, 6], fov: 45 }} dpr={[1, 1.6]} className="!absolute inset-0">
      <ambientLight intensity={0.5} />
      <directionalLight position={[5, 5, 5]} intensity={2.2} />
      <pointLight position={[-5, -3, 2]} intensity={1} color={color} />
      <GlobalObjMesh shape={shape} shading={shading} color={color} />
      {(shading === "glass" || shading === "metal") && <Environment preset="city" />}
    </Canvas>
  );
}

/* ----- Background shaders ----- */
export const SHADER_VERT = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
export const SHADER_FRAG: Record<string, string> = {
  aurora: `precision highp float; varying vec2 vUv; uniform float uTime; uniform vec3 uColor;
  void main(){ vec2 uv=vUv; float t=uTime*0.25;
    float w = sin(uv.x*6.0+t)*0.12 + sin(uv.x*13.0-t*1.4)*0.06 + sin(uv.x*3.0+t*0.6)*0.08;
    float band = smoothstep(0.0,0.38,0.38-abs(uv.y-0.5-w));
    vec3 col = mix(vec3(0.02,0.02,0.06), uColor, band) + uColor*pow(band,3.0)*0.7;
    gl_FragColor = vec4(col,1.0); }`,
  plasma: `precision highp float; varying vec2 vUv; uniform float uTime; uniform vec3 uColor;
  void main(){ vec2 uv=vUv*3.0; float t=uTime*0.6;
    float v = sin(uv.x+t)+sin(uv.y+t*1.3)+sin((uv.x+uv.y)*0.7+t*0.7)+sin(length(uv-1.5)*2.0-t);
    v/=4.0; vec3 col = mix(vec3(0.03,0.02,0.08), uColor, 0.5+0.5*v);
    gl_FragColor = vec4(col,1.0); }`,
  waves: `precision highp float; varying vec2 vUv; uniform float uTime; uniform vec3 uColor;
  void main(){ vec2 uv=vUv; float t=uTime*0.5; float acc=0.0;
    for(float i=1.0;i<5.0;i++){ acc += sin(uv.x*i*5.0 + t*i*0.5)/i; }
    float band = smoothstep(0.02,0.0,abs(uv.y-0.5-acc*0.12));
    vec3 col = mix(vec3(0.02,0.03,0.07), uColor, band*0.9);
    gl_FragColor = vec4(col,1.0); }`,
  mesh: `precision highp float; varying vec2 vUv; uniform float uTime; uniform vec3 uColor;
  void main(){ vec2 uv=vUv; float t=uTime*0.3;
    float a=0.5+0.5*sin(t), b=0.5+0.5*cos(t*1.2);
    float g1=smoothstep(0.6,0.0,distance(uv,vec2(a,0.2)));
    float g2=smoothstep(0.7,0.0,distance(uv,vec2(0.8,b)));
    float g3=smoothstep(0.6,0.0,distance(uv,vec2(0.2,0.8-a*0.3)));
    vec3 col = vec3(0.02,0.02,0.05) + uColor*g1 + uColor*0.6*g2 + uColor*0.4*g3;
    gl_FragColor = vec4(col,1.0); }`,
};

function ShaderPlane({ preset, color, code }: { preset: string; color: string; code?: string }) {
  const mat = useRef<THREE.ShaderMaterial>(null);
  const custom = !!(code && code.trim());
  const fragment = custom ? parseShader(code!).fragment : SHADER_FRAG[preset] ?? SHADER_FRAG.aurora;
  const parsed = useMemo(() => (custom ? parseUniforms(code!) : {}), [code, custom]);
  const uniforms = useMemo(() => {
    const u: Record<string, { value: any }> = {
      uTime: { value: 0 },
      uResolution: { value: new THREE.Vector2(1, 1) },
      uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      uColor: { value: new THREE.Color(color) },
      uColorA: { value: new THREE.Color(color) },
      uColorB: { value: new THREE.Color("#22d3ee") },
      uAngle: { value: 0.6 },
      uSpeed: { value: 0.4 },
    };
    for (const [k, v] of Object.entries(parsed)) u[k] = { value: toUniformValue(v) };
    return u;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preset, code]);
  useFrame((state, d) => {
    const m = mat.current;
    if (!m) return;
    const U = m.uniforms as Record<string, any>;
    if (U.uTime) U.uTime.value += d;
    if (U.uResolution?.value?.set) U.uResolution.value.set(state.size.width, state.size.height);
    if (U.uMouse?.value?.set) U.uMouse.value.set((state.pointer.x + 1) / 2, (state.pointer.y + 1) / 2);
    if (!custom) (U.uColor.value as THREE.Color).set(color);
  });
  return (
    <mesh>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial key={fragment} ref={mat} vertexShader={SHADER_VERT} fragmentShader={fragment} uniforms={uniforms} />
    </mesh>
  );
}

export function ShaderBackgroundLive({ preset = "aurora", color = "#6366f1", code = "" }: { preset?: string; color?: string; code?: string }) {
  return (
    <Canvas className="!absolute inset-0" dpr={[1, 1.5]}>
      <ShaderPlane preset={preset} color={color} code={code} />
    </Canvas>
  );
}

export function MeshObjectLive(props: any) {
  const shading = props.shading ?? "metal";
  const interaction = props.interaction ?? "pointer";
  const env = props.env ?? "city";
  return (
    <Canvas shadows camera={{ position: [0, 0, 6], fov: 45 }} dpr={[1, 1.6]} className="!absolute inset-0">
      <ambientLight intensity={0.5} />
      <directionalLight position={[5, 5, 5]} intensity={2.2} />
      <pointLight position={[-5, -3, 2]} intensity={1} color={props.color ?? "#6366f1"} />
      <Mesh
        shape={props.shape ?? "torusKnot"}
        modelUrl={props.modelUrl}
        color={props.color ?? "#6366f1"}
        scale={props.scale ?? 1}
        posX={props.posX ?? 0}
        posY={props.posY ?? 0}
        posZ={props.posZ ?? 0}
        rotX={props.rotX ?? 0}
        rotY={props.rotY ?? 0}
        rotZ={props.rotZ ?? 0}
        rotateSpeed={props.rotateSpeed ?? 0.6}
        metalness={props.metalness ?? 0.85}
        roughness={props.roughness ?? 0.2}
        emissive={props.emissive}
        opacity={props.opacity}
        wireframe={props.wireframe}
        flatShading={props.flatShading}
        float={props.float}
        autoRotate={props.autoRotate !== false}
        shading={shading}
        interaction={interaction}
        shaderCode={props.shaderCode}
        colorA={props.colorA}
        colorB={props.colorB}
        angle={props.angle}
        speed={props.speed}
      />
      {(shading === "glass" || shading === "metal") && <Environment preset={env as any} />}
      {interaction === "orbit" && <OrbitControls enablePan={false} enableZoom={false} />}
    </Canvas>
  );
}
