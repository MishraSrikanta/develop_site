import { useEffect, useRef } from "react";
import * as THREE from "three";

const FIRE_VERT = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const FIRE_FRAG = `
precision highp float;
uniform float uTime; uniform float uIntensity; uniform float uSeed; uniform vec3 uColor;
varying vec2 vUv;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
float noise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.0-2.0*f);
  float a=hash(i),b=hash(i+vec2(1.0,0.0)),c=hash(i+vec2(0.0,1.0)),d=hash(i+vec2(1.0,1.0));
  return mix(mix(a,b,f.x),mix(c,d,f.x),f.y); }
float fbm(vec2 p){ float v=0.0,a=0.5; for(int i=0;i<5;i++){ v+=a*noise(p); p*=2.03; a*=0.5; } return v; }
void main(){
  vec2 uv = vUv;
  float sway = (fbm(vec2(uv.y*2.0 - uTime*1.5 + uSeed*7.0, uSeed)) - 0.5) * 0.3 * uv.y;  // dancing licks
  uv.x += sway;
  float taper = 1.0 - uv.y*0.72;
  float dx = abs(uv.x-0.5)*2.0;
  float bodyMask = smoothstep(taper, taper-0.42, dx);
  float n1 = fbm(vec2(uv.x*3.0 + uSeed*13.0, uv.y*4.0 - uTime*(2.4+uIntensity)));
  float n2 = fbm(vec2(uv.x*7.0 - uSeed*9.0,  uv.y*9.0 - uTime*(4.2+uIntensity*1.4)));
  float turb = n1*0.72 + n2*0.34;
  float flame = bodyMask*(0.28+turb)*(0.6+uIntensity*0.5);
  flame *= smoothstep(0.0,0.09,uv.y);
  flame *= smoothstep(1.0,0.5,uv.y);
  float f = smoothstep(0.2,0.82,flame);
  vec3 c = mix(vec3(0.35,0.01,0.0), vec3(0.9,0.13,0.0), smoothstep(0.0,0.35,f));
  c = mix(c, uColor, smoothstep(0.25,0.62,f));
  c = mix(c, vec3(1.0,0.8,0.32), smoothstep(0.58,0.92,f));
  c = mix(c, vec3(1.0,0.97,0.86), smoothstep(0.85,1.0,f)*(1.0-uv.y*1.1));  // white-hot core
  gl_FragColor = vec4(c*(0.85+uIntensity*0.6), clamp(f*1.35,0.0,1.0));
}`;

// multiple flame tongues / branches at different heights
const FLAMES = [
  { w: 1.7, h: 1.05, x: 0, y: 0, z: 0, s: 0.1 },
  { w: 1.9, h: 0.5, x: 0, y: -0.02, z: 0, s: 0.55 },
  { w: 1.05, h: 0.85, x: -0.34, y: 0.05, z: 0.06, s: 0.4 },
  { w: 1.0, h: 0.9, x: 0.36, y: 0.05, z: -0.06, s: 0.72 },
  { w: 0.6, h: 0.7, x: -0.15, y: 0.42, z: 0.1, s: 0.25 },
  { w: 0.55, h: 0.75, x: 0.22, y: 0.48, z: -0.1, s: 0.9 },
];

interface CampfireSceneProps {
  eyebrow?: string; title?: string; subtitle?: string;
  fireIntensity?: number; flameHeight?: number; emberAmount?: number; scatter?: number;
  fireColor?: string; rockColor?: string; exposure?: number;
  accent?: string; bg?: string; fg?: string;
}
const col = (hex: string) => new THREE.Color(hex);

/** Night campfire ringed by rocks: cinematic multi-branch GLSL flames, a
 *  flickering fire light warming the stones, and rising ember particles. */
export default function CampfireScene({
  eyebrow = "After Dark",
  title = "Gather by the Fire",
  subtitle = "Embers spiral into the night while the flames throw warm light across the stones.",
  fireIntensity = 1.2, flameHeight = 1.6, emberAmount = 0.7, scatter = 0.3,
  fireColor = "#ff7a1a", rockColor = "#3a3634", exposure = 1.05,
  accent = "#ffb066", bg = "#080606", fg = "#ffffff",
}: CampfireSceneProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const params = useRef<any>({});
  params.current = { fireIntensity, flameHeight, emberAmount, scatter, fireColor, rockColor, exposure, bg };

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
    const camera = new THREE.PerspectiveCamera(52, 1, 0.1, 400);
    camera.position.set(0, 2.4, 8.5);

    scene.add(new THREE.AmbientLight(0x22304a, 0.4));
    const moon = new THREE.DirectionalLight(0x4a5b80, 0.35); moon.position.set(-6, 10, -4); scene.add(moon);
    const fireLight = new THREE.PointLight(col(fireColor), 6, 40, 2); fireLight.position.set(0, 1.1, 0); scene.add(fireLight);

    const ground = new THREE.Mesh(new THREE.CircleGeometry(60, 48), new THREE.MeshStandardMaterial({ color: col(rockColor).multiplyScalar(0.35), roughness: 1 }));
    ground.rotation.x = -Math.PI / 2; ground.position.y = -0.02; scene.add(ground);

    const rockMat = new THREE.MeshStandardMaterial({ color: col(rockColor), roughness: 0.9, flatShading: true });
    for (let i = 0; i < 11; i++) {
      const a = (i / 11) * Math.PI * 2 + Math.random() * 0.3; const r = 2.0 + Math.random() * 0.5;
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.35 + Math.random() * 0.5, 0), rockMat);
      rock.position.set(Math.cos(a) * r, 0.1 + Math.random() * 0.2, Math.sin(a) * r);
      rock.rotation.set(Math.random(), Math.random(), Math.random()); rock.scale.y = 0.7 + Math.random() * 0.5; scene.add(rock);
    }
    const logMat = new THREE.MeshStandardMaterial({ color: 0x2a1c12, roughness: 1 });
    for (let i = 0; i < 4; i++) { const log = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 1.8, 8), logMat); log.position.set(0, 0.12, 0); log.rotation.set(Math.PI / 2, 0, (i / 4) * Math.PI); scene.add(log); }

    // multi-branch flames — each its own material (independent flicker)
    const flames: { mesh: THREE.Mesh; mat: THREE.ShaderMaterial; cfg: (typeof FLAMES)[number] }[] = [];
    for (const cfg of FLAMES) {
      const geo = new THREE.PlaneGeometry(cfg.w, 1); geo.translate(0, 0.5, 0);
      const mat = new THREE.ShaderMaterial({ vertexShader: FIRE_VERT, fragmentShader: FIRE_FRAG, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uTime: { value: 0 }, uIntensity: { value: fireIntensity }, uSeed: { value: cfg.s }, uColor: { value: col(fireColor) } } });
      const m = new THREE.Mesh(geo, mat); scene.add(m); flames.push({ mesh: m, mat, cfg });
    }

    const emberMat = new THREE.PointsMaterial({ color: col(fireColor), size: 0.06, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false });
    const EMBERS = 220; const eg = new THREE.BufferGeometry(); const ep = new Float32Array(EMBERS * 3); const ev = new Float32Array(EMBERS); const evx = new Float32Array(EMBERS); const evz = new Float32Array(EMBERS);
    const seedEmber = (i: number) => { ep[i * 3] = (Math.random() - 0.5) * 0.6; ep[i * 3 + 1] = Math.random() * 0.4; ep[i * 3 + 2] = (Math.random() - 0.5) * 0.6; ev[i] = 0.6 + Math.random() * 1.4; const a = Math.random() * Math.PI * 2; const sp = 0.3 + Math.random() * 1.2; evx[i] = Math.cos(a) * sp; evz[i] = Math.sin(a) * sp; };
    for (let i = 0; i < EMBERS; i++) seedEmber(i);
    eg.setAttribute("position", new THREE.BufferAttribute(ep, 3));
    const embers = new THREE.Points(eg, emberMat); scene.add(embers);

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
      (scene.background as THREE.Color).set(P.bg); (scene.fog as THREE.FogExp2).color.set(P.bg);
      const flick = 0.75 + Math.sin(t * 18) * 0.08 + Math.sin(t * 7.3) * 0.1 + Math.random() * 0.06;
      const I = P.fireIntensity * flick;

      for (const fl of flames) {
        fl.mat.uniforms.uTime.value = t; fl.mat.uniforms.uColor.value.set(P.fireColor);
        fl.mat.uniforms.uIntensity.value = P.fireIntensity * (0.85 + Math.sin(t * (9 + fl.cfg.s * 6) + fl.cfg.s * 10) * 0.12);
        fl.mesh.scale.set(1, fl.cfg.h * P.flameHeight * 2.4, 1);
        fl.mesh.position.set(fl.cfg.x, fl.cfg.y + 0.1, fl.cfg.z);
        fl.mesh.rotation.y = Math.atan2(camera.position.x - fl.mesh.position.x, camera.position.z - fl.mesh.position.z);
      }
      fireLight.color.set(P.fireColor); fireLight.intensity = 5 * I + 1; fireLight.position.set(Math.sin(t * 9) * 0.1, 1.1 + Math.sin(t * 12) * 0.1, Math.cos(t * 8) * 0.1);

      const pa = embers.geometry.attributes.position.array as Float32Array;
      const nE = Math.round(EMBERS * P.emberAmount);
      for (let i = 0; i < EMBERS; i++) {
        if (i < nE) { const sc = P.scatter ?? 0; pa[i * 3 + 1] += ev[i] * dt * (0.8 + P.fireIntensity * 0.4); pa[i * 3] += (Math.sin(t * 3 + i) * 0.2 + evx[i] * sc * 2.2) * dt; pa[i * 3 + 2] += evz[i] * sc * 2.2 * dt; if (pa[i * 3 + 1] > 4.5 || Math.abs(pa[i * 3]) > 6 || Math.abs(pa[i * 3 + 2]) > 6) seedEmber(i); }
        else { pa[i * 3 + 1] = -10; }
      }
      embers.geometry.attributes.position.needsUpdate = true;
      (embers.material as THREE.PointsMaterial).color.set(P.fireColor); (embers.material as THREE.PointsMaterial).opacity = 0.5 + I * 0.3;

      camera.position.x = Math.sin(t * 0.15) * 0.6; camera.position.y = 2.4 + Math.sin(t * 0.3) * 0.15;
      camera.lookAt(0, 1.3, 0);
      renderer.render(scene, camera);
    };
    tick();

    return () => { cancelAnimationFrame(raf); ro.disconnect(); for (const fl of flames) fl.mat.dispose(); eg.dispose(); renderer.dispose(); };
  }, []);

  return (
    <section className="relative flex min-h-screen w-full items-center justify-center overflow-hidden" style={{ background: bg, color: fg }}>
      <canvas ref={ref} className="pointer-events-none absolute inset-0 z-0 h-full w-full" />
      <div className="relative z-10 mx-auto max-w-3xl px-6 text-center" style={{ marginBottom: "30vh" }}>
        <div className="mb-4 text-xs font-medium uppercase tracking-[0.3em]" style={{ color: accent }}>{eyebrow}</div>
        <h1 className="font-semibold leading-[1.05] tracking-tight" style={{ fontSize: "clamp(2.5rem, 7vw, 5rem)", textShadow: `0 0 40px ${accent}66` }}>{title}</h1>
        <p className="mx-auto mt-5 max-w-xl leading-relaxed" style={{ color: `${fg}cc` }}>{subtitle}</p>
      </div>
    </section>
  );
}
