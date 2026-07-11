import { useEffect, useRef } from "react";
import * as THREE from "three";

const NOISE = `
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
float noise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.0-2.0*f);
  float a=hash(i),b=hash(i+vec2(1.0,0.0)),c=hash(i+vec2(0.0,1.0)),d=hash(i+vec2(1.0,1.0));
  return mix(mix(a,b,f.x),mix(c,d,f.x),f.y); }
float fbm(vec2 p){ float v=0.0,a=0.5; for(int i=0;i<5;i++){ v+=a*noise(p); p*=2.03; a*=0.5; } return v; }`;

const LAVA_VERT = `
${NOISE}
uniform float uTime; varying vec3 vW; varying vec2 vUv;
void main(){ vUv = uv; vec3 pos = position;
  pos.y += (fbm(position.xz * 0.05 + uTime * 0.03) - 0.5) * 1.2;   // molten heave
  vec4 wp = modelMatrix * vec4(pos, 1.0); vW = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp; }`;
const LAVA_FRAG = `
precision highp float;
${NOISE}
uniform float uTime; uniform float uIntensity; uniform float uFlow;
uniform vec3 uLava; uniform vec3 uCrust; uniform vec3 uFog; uniform float uFogDensity;
varying vec3 vW; varying vec2 vUv;
void main(){
  vec2 p = vW.xz * 0.06;
  vec2 warp = vec2(fbm(p + uTime * 0.05 * uFlow), fbm(p + vec2(5.2, 1.3) - uTime * 0.04 * uFlow));
  float crack = fbm(p + warp * 1.6 + uTime * 0.02 * uFlow);
  float molten = smoothstep(0.42, 0.6, crack);
  vec3 lava = mix(uLava, vec3(1.0, 0.85, 0.4), smoothstep(0.6, 0.85, crack));
  lava = mix(lava, vec3(1.0, 1.0, 0.9), smoothstep(0.82, 1.0, crack));
  vec3 c = mix(uCrust, lava, molten);
  c += lava * molten * uIntensity * 0.9;                     // emissive glow
  float dist = length(cameraPosition - vW);
  float fog = 1.0 - exp(-dist * uFogDensity);
  c = mix(c, uFog, clamp(fog, 0.0, 1.0));
  gl_FragColor = vec4(c, 1.0);
}`;

const PART_VERT = `uniform float uSize; attribute float aLife; varying float vLife;
void main(){ vLife = aLife; vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv; gl_PointSize = uSize * aLife * (260.0 / max(-mv.z, 1.0)); }`;
const PART_FRAG = `precision highp float; uniform vec3 uColor; varying float vLife;
void main(){ vec2 c = gl_PointCoord - 0.5; float d = length(c); if(d>0.5) discard;
  float a = smoothstep(0.5, 0.0, d) * vLife;
  vec3 col = mix(uColor, vec3(1.0,0.95,0.7), vLife*0.5);
  gl_FragColor = vec4(col, a); }`;

interface LavaSceneProps {
  eyebrow?: string; title?: string; subtitle?: string;
  lavaIntensity?: number; flow?: number; bubbleRate?: number; particles?: number; scatter?: number;
  lavaColor?: string; crustColor?: string; exposure?: number;
  accent?: string; bg?: string; fg?: string;
}
const col = (hex: string) => new THREE.Color(hex);

/** Realistic lava floor (flowing emissive shader) with popping fire bubbles and
 *  round fire particles that erupt from the lava and scatter through the scene. */
export default function LavaScene({
  eyebrow = "The Deep Below",
  title = "Rivers of Molten Rock",
  subtitle = "The crust splits and glows as bubbles burst and sparks spiral up into the dark.",
  lavaIntensity = 1.2, flow = 1, bubbleRate = 1, particles = 500, scatter = 0.6,
  lavaColor = "#ff5510", crustColor = "#180b08", exposure = 1.05,
  accent = "#ff9e57", bg = "#0a0503", fg = "#ffffff",
}: LavaSceneProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const params = useRef<any>({});
  params.current = { lavaIntensity, flow, bubbleRate, particles, scatter, lavaColor, crustColor, exposure, bg };

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const scene = new THREE.Scene();
    scene.background = col(bg);
    scene.fog = new THREE.FogExp2(col(bg), 0.02);
    const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 400);
    camera.position.set(0, 5, 13);

    scene.add(new THREE.AmbientLight(0x3a1508, 0.5));
    const lavaLight = new THREE.PointLight(col(lavaColor), 8, 80, 2); lavaLight.position.set(0, 2, 0); scene.add(lavaLight);

    // lava floor
    const floorGeo = new THREE.PlaneGeometry(400, 400, 260, 260); floorGeo.rotateX(-Math.PI / 2);
    const floorMat = new THREE.ShaderMaterial({ vertexShader: LAVA_VERT, fragmentShader: LAVA_FRAG, uniforms: {
      uTime: { value: 0 }, uIntensity: { value: lavaIntensity }, uFlow: { value: flow },
      uLava: { value: col(lavaColor) }, uCrust: { value: col(crustColor) }, uFog: { value: col(bg) }, uFogDensity: { value: 0.02 },
    } });
    scene.add(new THREE.Mesh(floorGeo, floorMat));

    // fire bubbles that swell and pop on the surface
    const bubbleMat = new THREE.MeshBasicMaterial({ color: col(lavaColor), transparent: true });
    type Bub = { m: THREE.Mesh; x: number; z: number; ph: number; wait: number };
    const bubbles: Bub[] = [];
    for (let i = 0; i < 12; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), bubbleMat.clone()); m.scale.setScalar(0.001); scene.add(m); bubbles.push({ m, x: (Math.random() - 0.5) * 40, z: -Math.random() * 40, ph: Math.random(), wait: Math.random() * 2 }); }

    // round fire particles (erupt from lava, scatter through the scene)
    const N = 900;
    const pGeo = new THREE.BufferGeometry();
    const pPos = new Float32Array(N * 3), pLife = new Float32Array(N);
    const pv = new Float32Array(N * 3);
    const spawn = (i: number) => {
      const P = params.current;
      pPos[i * 3] = (Math.random() - 0.5) * 60; pPos[i * 3 + 1] = 0.2; pPos[i * 3 + 2] = -Math.random() * 60 + 6;
      const sc = P.scatter;
      pv[i * 3] = (Math.random() - 0.5) * (2 + sc * 14);
      pv[i * 3 + 1] = 4 + Math.random() * (6 + sc * 6);
      pv[i * 3 + 2] = (Math.random() - 0.5) * (2 + sc * 14);
      pLife[i] = 0.6 + Math.random() * 0.9;
    };
    for (let i = 0; i < N; i++) { spawn(i); pPos[i * 3 + 1] = Math.random() * 20; }
    pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
    pGeo.setAttribute("aLife", new THREE.BufferAttribute(pLife, 1));
    const pMat = new THREE.ShaderMaterial({ vertexShader: PART_VERT, fragmentShader: PART_FRAG, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uSize: { value: 5 }, uColor: { value: col(lavaColor) } } });
    const pts = new THREE.Points(pGeo, pMat); pts.frustumCulled = false; scene.add(pts);

    const resize = () => { const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const clock = new THREE.Clock();
    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, clock.getDelta());
      const t = clock.elapsedTime;
      const P = params.current;
      renderer.toneMappingExposure = P.exposure;
      (scene.background as THREE.Color).set(P.bg || bg); (scene.fog as THREE.FogExp2).color.set(P.bg || bg);

      floorMat.uniforms.uTime.value = t; floorMat.uniforms.uIntensity.value = P.lavaIntensity; floorMat.uniforms.uFlow.value = P.flow;
      floorMat.uniforms.uLava.value.set(P.lavaColor); floorMat.uniforms.uCrust.value.set(P.crustColor); floorMat.uniforms.uFog.value.set(P.bg || bg);
      lavaLight.color.set(P.lavaColor); lavaLight.intensity = 6 + P.lavaIntensity * 4 + Math.sin(t * 8) * 1.5;
      pMat.uniforms.uColor.value.set(P.lavaColor);

      // bubbles
      for (const b of bubbles) {
        b.ph += dt * (0.7 + P.bubbleRate * 0.8);
        if (b.wait > 0) { b.wait -= dt; b.m.scale.setScalar(0.001); continue; }
        if (b.ph < 1) { const s = Math.sin(b.ph * Math.PI) * (0.5 + Math.random() * 0.2); b.m.position.set(b.x, s * 0.6, b.z); b.m.scale.setScalar(Math.max(0.001, s)); (b.m.material as THREE.MeshBasicMaterial).color.set(P.lavaColor); (b.m.material as THREE.MeshBasicMaterial).opacity = 0.9; }
        else { b.ph = 0; b.wait = (0.4 + Math.random() * 1.6) / Math.max(0.2, P.bubbleRate); b.x = (Math.random() - 0.5) * 40; b.z = -Math.random() * 40; }
      }

      // round fire particles — gravity arcs + scatter, fill the volume
      const nP = Math.round(Math.min(N, P.particles));
      for (let i = 0; i < N; i++) {
        if (i >= nP) { pLife[i] = 0; continue; }
        pv[i * 3 + 1] -= 6 * dt;                              // gravity
        pPos[i * 3] += pv[i * 3] * dt; pPos[i * 3 + 1] += pv[i * 3 + 1] * dt; pPos[i * 3 + 2] += pv[i * 3 + 2] * dt;
        pLife[i] -= dt * 0.35;
        if (pLife[i] <= 0 || pPos[i * 3 + 1] < 0) spawn(i);
      }
      pGeo.attributes.position.needsUpdate = true; pGeo.attributes.aLife.needsUpdate = true;

      camera.position.x = Math.sin(t * 0.12) * 1.2; camera.position.y = 5 + Math.sin(t * 0.25) * 0.4;
      camera.lookAt(0, 1.2, -8);
      renderer.render(scene, camera);
    };
    tick();

    return () => { cancelAnimationFrame(raf); ro.disconnect(); floorGeo.dispose(); floorMat.dispose(); pGeo.dispose(); pMat.dispose(); renderer.dispose(); };
  }, []);

  return (
    <section className="relative flex min-h-screen w-full items-center justify-center overflow-hidden" style={{ background: bg, color: fg }}>
      <canvas ref={ref} className="pointer-events-none absolute inset-0 z-0 h-full w-full" />
      <div className="relative z-10 mx-auto max-w-3xl px-6 text-center" style={{ marginBottom: "28vh" }}>
        <div className="mb-4 text-xs font-medium uppercase tracking-[0.3em]" style={{ color: accent }}>{eyebrow}</div>
        <h1 className="font-semibold leading-[1.05] tracking-tight" style={{ fontSize: "clamp(2.5rem, 7vw, 5rem)", textShadow: `0 0 50px ${accent}66` }}>{title}</h1>
        <p className="mx-auto mt-5 max-w-xl leading-relaxed" style={{ color: `${fg}cc` }}>{subtitle}</p>
      </div>
    </section>
  );
}
