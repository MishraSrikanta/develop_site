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
  float sway = (fbm(vec2(uv.y*2.0 - uTime*1.5 + uSeed*7.0, uSeed)) - 0.5) * 0.3 * uv.y;
  uv.x += sway;
  float taper = 1.0 - uv.y*0.72; float dx = abs(uv.x-0.5)*2.0;
  float bodyMask = smoothstep(taper, taper-0.42, dx);
  float n1 = fbm(vec2(uv.x*3.0 + uSeed*13.0, uv.y*4.0 - uTime*(2.4+uIntensity)));
  float n2 = fbm(vec2(uv.x*7.0 - uSeed*9.0,  uv.y*9.0 - uTime*(4.2+uIntensity*1.4)));
  float turb = n1*0.72 + n2*0.34;
  float flame = bodyMask*(0.28+turb)*(0.6+uIntensity*0.5);
  flame *= smoothstep(0.0,0.09,uv.y); flame *= smoothstep(1.0,0.5,uv.y);
  float f = smoothstep(0.2,0.82,flame);
  vec3 c = mix(vec3(0.35,0.01,0.0), vec3(0.9,0.13,0.0), smoothstep(0.0,0.35,f));
  c = mix(c, uColor, smoothstep(0.25,0.62,f));
  c = mix(c, vec3(1.0,0.8,0.32), smoothstep(0.58,0.92,f));
  c = mix(c, vec3(1.0,0.97,0.86), smoothstep(0.85,1.0,f)*(1.0-uv.y*1.1));
  gl_FragColor = vec4(c*(0.85+uIntensity*0.6), clamp(f*1.35,0.0,1.0));
}`;

const FLAMES = [
  { w: 1.9, h: 1.15, x: 0, y: 0, z: 0, s: 0.1 },
  { w: 2.1, h: 0.55, x: 0, y: -0.02, z: 0, s: 0.55 },
  { w: 1.15, h: 0.95, x: -0.42, y: 0.05, z: 0.06, s: 0.4 },
  { w: 1.1, h: 1.0, x: 0.44, y: 0.05, z: -0.06, s: 0.72 },
  { w: 0.7, h: 0.8, x: -0.2, y: 0.5, z: 0.1, s: 0.25 },
  { w: 0.65, h: 0.85, x: 0.26, y: 0.55, z: -0.1, s: 0.9 },
];

function rockNoise(g: CanvasRenderingContext2D, base: string, bump: boolean) {
  g.fillStyle = bump ? "#808080" : base; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 5000; i++) {
    const x = Math.random() * 1024, y = Math.random() * 1024, r = 1 + Math.random() * 6, v = Math.random();
    g.fillStyle = bump ? `rgba(${(v * 255) | 0},${(v * 255) | 0},${(v * 255) | 0},0.5)` : `rgba(0,0,0,${0.05 + v * 0.14})`;
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  }
  g.strokeStyle = bump ? "rgba(30,30,30,0.7)" : "rgba(0,0,0,0.4)"; g.lineWidth = bump ? 6 : 3;
  for (let i = 0; i < 30; i++) { g.beginPath(); const y = Math.random() * 1024; g.moveTo(0, y); for (let x = 0; x <= 1024; x += 64) g.lineTo(x, y + (Math.random() - 0.5) * 46); g.stroke(); }
}
function drawEngraved(g: CanvasRenderingContext2D, txt: string, bump: boolean, textColor: string) {
  const lines = txt.split("|").map((s) => s.trim()).filter(Boolean);
  if (!lines.length) return;
  g.textAlign = "center"; g.textBaseline = "middle";
  const lh = 1024 / (lines.length + 1);
  lines.forEach((l, i) => {
    const fs = Math.min(230, 1400 / Math.max(4, l.length)) + 40; g.font = `800 ${fs}px Georgia, serif`;
    const y = lh * (i + 1);
    if (bump) {
      g.fillStyle = "rgba(235,235,235,0.9)"; g.fillText(l, 514, y + 3);   // lit far wall of the groove (bevel)
      g.fillStyle = "rgba(20,20,20,1)"; g.fillText(l, 512, y);           // recessed groove (low)
    } else {
      const c = new THREE.Color(textColor).multiplyScalar(0.35);
      g.fillStyle = "rgba(255,255,255,0.10)"; g.fillText(l, 512, y - 2); // faint top highlight
      g.fillStyle = `rgb(${(c.r * 255) | 0},${(c.g * 255) | 0},${(c.b * 255) | 0})`; g.fillText(l, 512, y); // darkened engraved albedo
    }
  });
}

interface FireWallSceneProps {
  eyebrow?: string; title?: string; subtitle?: string;
  wallText?: string;
  fireIntensity?: number; flicker?: number; scatter?: number; fireColor?: string; wallColor?: string; textColor?: string; exposure?: number;
  accent?: string; bg?: string; fg?: string;
}
const col = (hex: string) => new THREE.Color(hex);

/** Visible uneven rock wall with text ENGRAVED into the stone (baked into the
 *  bump map). A ground campfire of multi-branch flames gusts randomly, its light,
 *  reflections and moving shadows revealing the carved letters as it flares. */
export default function FireWallScene({
  eyebrow = "Firelight",
  title = "Written in the Stone",
  subtitle = "Letters carved into the rock catch the firelight — deepening as the flames flare, softening as they settle.",
  wallText = "STAY WILD | KEEP THE FIRE",
  fireIntensity = 1.4, flicker = 1, scatter = 0.3, fireColor = "#ff7a1a", wallColor = "#6a5d4e", textColor = "#c9b48c", exposure = 1.05,
  accent = "#ffb066", bg = "#0b0806", fg = "#ffffff",
}: FireWallSceneProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const params = useRef<any>({});
  params.current = { wallText, fireIntensity, flicker, scatter, fireColor, wallColor, textColor, exposure, bg };

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const scene = new THREE.Scene();
    scene.background = col(bg);
    scene.fog = new THREE.FogExp2(col(bg), 0.028);
    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 400);
    camera.position.set(0, 2.4, 9.5);

    scene.add(new THREE.AmbientLight(0x2b2a30, 0.55));                 // keeps the wall visible
    const fill = new THREE.DirectionalLight(0x40506e, 0.35); fill.position.set(-4, 8, 6); scene.add(fill);
    const fireLight = new THREE.PointLight(col(fireColor), 8, 60, 2);
    fireLight.position.set(0, 1.4, 2.4); fireLight.castShadow = true;
    fireLight.shadow.mapSize.set(1024, 1024); fireLight.shadow.bias = -0.002; scene.add(fireLight);

    // uneven rock wall
    const wallGeo = new THREE.PlaneGeometry(30, 16, 200, 110);
    const wp = wallGeo.attributes.position as THREE.BufferAttribute;
    const rn = (x: number, y: number) => Math.sin(x * 0.6) * Math.cos(y * 0.7) + Math.sin(x * 1.7 + y) * 0.5 + Math.sin(y * 2.3) * 0.3;
    for (let i = 0; i < wp.count; i++) { const x = wp.getX(i), y = wp.getY(i); wp.setZ(i, rn(x, y) * 0.55 + (Math.random() - 0.5) * 0.14); }
    wallGeo.computeVertexNormals();

    let albedoTex: THREE.CanvasTexture, bumpTex: THREE.CanvasTexture;
    const buildWall = (txt: string, tcolor: string, base: string) => {
      const ac = document.createElement("canvas"); ac.width = ac.height = 1024; const ag = ac.getContext("2d")!;
      rockNoise(ag, base, false); drawEngraved(ag, txt, false, tcolor);
      const bcv = document.createElement("canvas"); bcv.width = bcv.height = 1024; const bgc = bcv.getContext("2d")!;
      rockNoise(bgc, base, true); drawEngraved(bgc, txt, true, tcolor);
      return { a: new THREE.CanvasTexture(ac), b: new THREE.CanvasTexture(bcv) };
    };
    const built = buildWall(wallText, textColor, wallColor);
    albedoTex = built.a; bumpTex = built.b;
    const wallMat = new THREE.MeshStandardMaterial({ color: 0xffffff, map: albedoTex, bumpMap: bumpTex, bumpScale: 1.0, roughness: 0.92, metalness: 0 });
    const wall = new THREE.Mesh(wallGeo, wallMat); wall.position.set(0, 5, -6); wall.receiveShadow = true; scene.add(wall);
    let lastKey = wallText + textColor + wallColor;

    const ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), new THREE.MeshStandardMaterial({ color: col(wallColor).multiplyScalar(0.45), roughness: 1 }));
    ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);

    // logs + stones cast moving shadows onto the wall
    const logs = new THREE.Group();
    const logMat = new THREE.MeshStandardMaterial({ color: 0x2a1c12, roughness: 1 });
    for (let i = 0; i < 5; i++) { const log = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 2.1, 8), logMat); log.position.set(0, 0.17, 2.4); log.rotation.set(Math.PI / 2, 0, (i / 5) * Math.PI); log.castShadow = true; logs.add(log); }
    const stoneMat = new THREE.MeshStandardMaterial({ color: col(wallColor), roughness: 0.9, flatShading: true });
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; const s = new THREE.Mesh(new THREE.DodecahedronGeometry(0.32 + Math.random() * 0.28, 0), stoneMat); s.position.set(Math.cos(a) * 1.5, 0.16, 2.4 + Math.sin(a) * 1.05); s.castShadow = true; logs.add(s); }
    scene.add(logs);

    // multi-branch flames
    const flames: { mesh: THREE.Mesh; mat: THREE.ShaderMaterial; cfg: (typeof FLAMES)[number] }[] = [];
    for (const cfg of FLAMES) {
      const geo = new THREE.PlaneGeometry(cfg.w, 1); geo.translate(0, 0.5, 0);
      const mat = new THREE.ShaderMaterial({ vertexShader: FIRE_VERT, fragmentShader: FIRE_FRAG, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uTime: { value: 0 }, uIntensity: { value: fireIntensity }, uSeed: { value: cfg.s }, uColor: { value: col(fireColor) } } });
      const m = new THREE.Mesh(geo, mat); scene.add(m); flames.push({ mesh: m, mat, cfg });
    }
    const emberMat = new THREE.PointsMaterial({ color: col(fireColor), size: 0.07, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false });
    const EMB = 200; const eGeo = new THREE.BufferGeometry(); const eP = new Float32Array(EMB * 3); const eV = new Float32Array(EMB);
    const eVx = new Float32Array(EMB); const eVz = new Float32Array(EMB);
    const seed = (i: number) => { eP[i * 3] = (Math.random() - 0.5) * 0.7; eP[i * 3 + 1] = 0.4 + Math.random() * 0.5; eP[i * 3 + 2] = 2.4 + (Math.random() - 0.5) * 0.7; eV[i] = 0.7 + Math.random() * 1.5; const a = Math.random() * Math.PI * 2; const sp = 0.3 + Math.random() * 1.2; eVx[i] = Math.cos(a) * sp; eVz[i] = Math.sin(a) * sp; };
    for (let i = 0; i < EMB; i++) seed(i);
    eGeo.setAttribute("position", new THREE.BufferAttribute(eP, 3));
    const embers = new THREE.Points(eGeo, emberMat); scene.add(embers);

    const resize = () => { const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const clock = new THREE.Clock();
    let cur = fireIntensity, target = fireIntensity, gust = 0;
    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, clock.getDelta());
      const t = clock.elapsedTime;
      const P = params.current;
      renderer.toneMappingExposure = P.exposure;
      (scene.background as THREE.Color).set(P.bg); (scene.fog as THREE.FogExp2).color.set(P.bg);

      const key = P.wallText + P.textColor + P.wallColor;
      if (key !== lastKey) { lastKey = key; albedoTex.dispose(); bumpTex.dispose(); const nb = buildWall(P.wallText, P.textColor, P.wallColor); albedoTex = nb.a; bumpTex = nb.b; wallMat.map = albedoTex; wallMat.bumpMap = bumpTex; wallMat.needsUpdate = true; }

      // fire intensity randomly gusts
      gust -= dt; if (gust <= 0) { target = P.fireIntensity * (0.55 + Math.random() * 1.05); gust = 0.6 + Math.random() * 2.2; }
      cur += (target - cur) * dt * 3;
      const fast = Math.sin(t * 20) * 0.06 + Math.sin(t * 9.1) * 0.08 + Math.random() * 0.05 * P.flicker;
      const I = Math.max(0.05, cur + fast * P.flicker);

      for (const fl of flames) {
        fl.mat.uniforms.uTime.value = t; fl.mat.uniforms.uColor.value.set(P.fireColor);
        fl.mat.uniforms.uIntensity.value = I * (0.85 + Math.sin(t * (9 + fl.cfg.s * 6) + fl.cfg.s * 10) * 0.14);
        fl.mesh.scale.set(1, fl.cfg.h * (2.0 + I * 0.7), 1);
        fl.mesh.position.set(fl.cfg.x, fl.cfg.y + 0.16, 2.4 + fl.cfg.z);
        fl.mesh.rotation.y = Math.atan2(camera.position.x - fl.mesh.position.x, camera.position.z - fl.mesh.position.z);
      }
      fireLight.color.set(P.fireColor); fireLight.intensity = 3 + I * 8; fireLight.position.set(Math.sin(t * 11) * 0.15, 1.4 + Math.sin(t * 13) * 0.12, 2.4 + Math.cos(t * 9) * 0.12);

      const pa = embers.geometry.attributes.position.array as Float32Array;
      const sc = P.scatter ?? 0;
      for (let i = 0; i < EMB; i++) { pa[i * 3 + 1] += eV[i] * dt * (0.8 + I * 0.4); pa[i * 3] += (Math.sin(t * 3 + i) * 0.2 + eVx[i] * sc * 2.2) * dt; pa[i * 3 + 2] += eVz[i] * sc * 2.2 * dt; if (pa[i * 3 + 1] > 5 || Math.abs(pa[i * 3]) > 6 || Math.abs(pa[i * 3 + 2] - 2.4) > 6) seed(i); }
      embers.geometry.attributes.position.needsUpdate = true;
      emberMat.color.set(P.fireColor); emberMat.opacity = 0.4 + Math.min(1, I) * 0.4;

      camera.position.x = Math.sin(t * 0.15) * 0.5; camera.position.y = 2.4 + Math.sin(t * 0.3) * 0.12;
      camera.lookAt(0, 3.6, -6);
      renderer.render(scene, camera);
    };
    tick();

    return () => { cancelAnimationFrame(raf); ro.disconnect(); wallGeo.dispose(); wallMat.dispose(); for (const fl of flames) fl.mat.dispose(); eGeo.dispose(); renderer.dispose(); };
  }, []);

  return (
    <section className="relative flex min-h-screen w-full items-end justify-center overflow-hidden" style={{ background: bg, color: fg }}>
      <canvas ref={ref} className="pointer-events-none absolute inset-0 z-0 h-full w-full" />
      <div className="relative z-10 mx-auto mb-[8vh] max-w-2xl px-6 text-center">
        <div className="mb-4 text-xs font-medium uppercase tracking-[0.3em]" style={{ color: accent }}>{eyebrow}</div>
        <h1 className="font-semibold leading-[1.05] tracking-tight" style={{ fontSize: "clamp(2rem, 5vw, 3.5rem)", textShadow: `0 0 40px ${accent}66` }}>{title}</h1>
        <p className="mx-auto mt-4 max-w-lg leading-relaxed" style={{ color: `${fg}cc` }}>{subtitle}</p>
      </div>
    </section>
  );
}
