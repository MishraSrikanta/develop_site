import { useEffect, useRef } from "react";
import * as THREE from "three";

const GRASS_VERT = `
uniform float uTime; uniform float uFlow;
attribute float aPhase;
varying float vY;
void main(){
  vec3 p = position;
  float h = clamp(p.y / 8.0, 0.0, 1.0);
  p.x += sin(uTime * 1.2 + aPhase) * uFlow * h;
  p.z += cos(uTime * 0.9 + aPhase) * uFlow * 0.6 * h;
  vY = h;
  gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(p, 1.0);
}`;
const GRASS_FRAG = `precision highp float; uniform vec3 uTop; uniform vec3 uBottom; varying float vY;
void main(){ gl_FragColor = vec4(mix(uBottom, uTop, vY), 1.0); }`;

const SEABED_VERT = `
varying vec3 vW; varying float vH;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
float noise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.0-2.0*f);
  float a=hash(i),b=hash(i+vec2(1.0,0.0)),c=hash(i+vec2(0.0,1.0)),d=hash(i+vec2(1.0,1.0));
  return mix(mix(a,b,f.x),mix(c,d,f.x),f.y); }
float fbm(vec2 p){ float v=0.0,a=0.5; for(int i=0;i<4;i++){ v+=a*noise(p); p*=2.03; a*=0.5; } return v; }
void main(){ vec3 pos=position; pos.y = fbm(position.xz*0.02)*10.0; vH=pos.y; vec4 wp=modelMatrix*vec4(pos,1.0); vW=wp.xyz; gl_Position=projectionMatrix*viewMatrix*wp; }`;
const SEABED_FRAG = `precision highp float; uniform vec3 uSand; uniform vec3 uDeep; uniform float uFogDensity; uniform vec3 uFog;
varying vec3 vW; varying float vH;
void main(){ vec3 c = mix(uDeep, uSand, clamp(vH*0.1+0.4,0.0,1.0));
  float dist = length(cameraPosition - vW); float fog = 1.0 - exp(-dist*uFogDensity);
  c = mix(c, uFog, clamp(fog,0.0,1.0)); gl_FragColor = vec4(c,1.0); }`;

interface UnderOceanProps {
  eyebrow?: string; title?: string; subtitle?: string;
  fishCount?: number; grass?: number; beams?: number; particles?: number; flow?: number;
  waterTop?: string; waterDeep?: string; sandColor?: string; plantColor?: string; fishColor?: string; fogDensity?: number; exposure?: number;
  accent?: string; bg?: string; fg?: string;
}
const col = (hex: string) => new THREE.Color(hex);

/** Interactive underwater scene: wandering fish (scatter on click), swaying sea
 *  grass, rocks, god-ray light beams, marine snow & a displaced seabed. */
export default function UnderOcean({
  eyebrow = "Beneath the Surface",
  title = "The Quiet of the Deep",
  subtitle = "Sunlight filters down in slow columns while the reef drifts and turns. Click to scatter the shoal.",
  fishCount = 36, grass = 0.6, beams = 0.6, particles = 800, flow = 1.2,
  waterTop = "#2f7fa8", waterDeep = "#04141f", sandColor = "#12374a", plantColor = "#2f7d5b", fishColor = "#e9d18a", fogDensity = 0.006, exposure = 1,
  accent = "#7fd4ff", bg = "#04141f", fg = "#eaf6ff",
}: UnderOceanProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const params = useRef<any>({});
  params.current = { fishCount, grass, beams, particles, flow, waterTop, waterDeep, sandColor, plantColor, fishColor, fogDensity, exposure };

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = exposure;
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const scene = new THREE.Scene();
    scene.background = col(waterDeep);
    scene.fog = new THREE.FogExp2(col(waterDeep), fogDensity);
    const camera = new THREE.PerspectiveCamera(60, 1, 0.5, 4000);
    camera.position.set(0, -6, 46);

    // lights
    scene.add(new THREE.HemisphereLight(col(waterTop), col(waterDeep), 1.2));
    const top = new THREE.DirectionalLight(col(waterTop).lerp(new THREE.Color(0xffffff), 0.4), 1.1);
    top.position.set(20, 120, 30); scene.add(top);
    scene.add(new THREE.AmbientLight(col(waterTop), 0.25));

    // seabed
    const bedGeo = new THREE.PlaneGeometry(1200, 1200, 160, 160); bedGeo.rotateX(-Math.PI / 2);
    const bedMat = new THREE.ShaderMaterial({ vertexShader: SEABED_VERT, fragmentShader: SEABED_FRAG, uniforms: { uSand: { value: col(sandColor) }, uDeep: { value: col(waterDeep) }, uFog: { value: col(waterDeep) }, uFogDensity: { value: fogDensity } } });
    const bed = new THREE.Mesh(bedGeo, bedMat); bed.position.y = -30; scene.add(bed);

    // rocks
    const rockMat = new THREE.MeshStandardMaterial({ color: col(sandColor).multiplyScalar(0.7), roughness: 1, flatShading: true });
    for (let i = 0; i < 10; i++) {
      const r = new THREE.Mesh(new THREE.DodecahedronGeometry(2 + Math.random() * 5, 0), rockMat);
      r.position.set((Math.random() - 0.5) * 160, -28 + Math.random() * 3, -Math.random() * 160 + 10);
      r.rotation.set(Math.random(), Math.random(), Math.random()); r.scale.y = 0.7 + Math.random() * 0.6; scene.add(r);
    }

    // sea grass (instanced, swaying)
    const grassGeo = new THREE.PlaneGeometry(0.7, 8, 1, 6); grassGeo.translate(0, 4, 0);
    const gCount = Math.max(0, Math.round(params.current.grass * 700));
    const grassMat = new THREE.ShaderMaterial({ vertexShader: GRASS_VERT, fragmentShader: GRASS_FRAG, side: THREE.DoubleSide, uniforms: { uTime: { value: 0 }, uFlow: { value: flow }, uTop: { value: col(plantColor) }, uBottom: { value: col(plantColor).multiplyScalar(0.4) } } });
    const grassMesh = new THREE.InstancedMesh(grassGeo, grassMat, Math.max(1, gCount));
    const phase = new Float32Array(Math.max(1, gCount));
    const dummy = new THREE.Object3D();
    for (let i = 0; i < gCount; i++) {
      dummy.position.set((Math.random() - 0.5) * 200, -30, -Math.random() * 200 + 20);
      dummy.rotation.y = Math.random() * Math.PI; const s = 0.6 + Math.random() * 1.2; dummy.scale.set(s, s, s);
      dummy.updateMatrix(); grassMesh.setMatrixAt(i, dummy.matrix); phase[i] = Math.random() * 6.28;
    }
    grassGeo.setAttribute("aPhase", new THREE.InstancedBufferAttribute(phase, 1));
    grassMesh.count = gCount; scene.add(grassMesh);

    // god-ray beams
    const bc = document.createElement("canvas"); bc.width = 64; bc.height = 256;
    const bg2 = bc.getContext("2d")!; const bgr = bg2.createLinearGradient(0, 0, 0, 256);
    bgr.addColorStop(0, "rgba(255,255,255,0.5)"); bgr.addColorStop(1, "rgba(255,255,255,0)");
    bg2.fillStyle = bgr; bg2.fillRect(0, 0, 64, 256);
    const beamTex = new THREE.CanvasTexture(bc);
    const beamMeshes: THREE.Mesh[] = [];
    for (let i = 0; i < 6; i++) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(24, 180), new THREE.MeshBasicMaterial({ map: beamTex, color: col(waterTop), transparent: true, opacity: 0.12, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
      m.position.set((Math.random() - 0.5) * 200, 40, -40 - Math.random() * 160);
      m.rotation.z = (Math.random() - 0.5) * 0.5; m.rotation.y = (Math.random() - 0.5) * 0.6;
      (m as any).ph = Math.random() * 6.28; beamMeshes.push(m); scene.add(m);
    }

    // marine snow particles
    const pCount = Math.max(0, Math.round(params.current.particles));
    const pGeo = new THREE.BufferGeometry(); const pPos = new Float32Array(Math.max(1, pCount) * 3);
    for (let i = 0; i < pCount; i++) { pPos[i * 3] = (Math.random() - 0.5) * 260; pPos[i * 3 + 1] = -30 + Math.random() * 90; pPos[i * 3 + 2] = (Math.random() - 0.5) * 260; }
    pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
    const particlesObj = new THREE.Points(pGeo, new THREE.PointsMaterial({ color: 0xcfe8f5, size: 0.5, transparent: true, opacity: 0.5, depthWrite: false }));
    scene.add(particlesObj);

    // ---- fish ----
    type Fish = { mesh: THREE.Mesh; vel: THREE.Vector3; ph: number; scare: number };
    const fishFwd = new THREE.Vector3(0, 0, 1);
    const fish: Fish[] = [];
    const fishGeoBase = new THREE.ConeGeometry(1.1, 4, 10); fishGeoBase.rotateX(Math.PI / 2); fishGeoBase.scale(1, 0.5, 1);
    const buildFish = (n: number) => {
      while (fish.length > n) { const f = fish.pop()!; scene.remove(f.mesh); (f.mesh.geometry as THREE.BufferGeometry).dispose(); }
      while (fish.length < n) {
        const hue = 0.08 + Math.random() * 0.08;
        const m = new THREE.Mesh(fishGeoBase, new THREE.MeshStandardMaterial({ color: col(params.current.fishColor).offsetHSL(0, 0, (Math.random() - 0.5) * 0.2), roughness: 0.6, metalness: 0.1, emissive: col(params.current.fishColor).multiplyScalar(0.05) }));
        m.position.set((Math.random() - 0.5) * 90, -22 + Math.random() * 22, -Math.random() * 120 + 20);
        m.scale.setScalar(0.6 + Math.random() * 0.9);
        const v = new THREE.Vector3(Math.random() - 0.5, (Math.random() - 0.5) * 0.3, Math.random() - 0.5).normalize().multiplyScalar(8);
        fish.push({ mesh: m, vel: v, ph: Math.random() * 6.28, scare: 0 }); scene.add(m);
        void hue;
      }
    };
    buildFish(Math.max(0, Math.round(fishCount)));

    // interaction: click scatters the shoal
    const scarePoint = new THREE.Vector3();
    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    const onClick = (e: MouseEvent | Touch) => {
      const r = canvas.getBoundingClientRect();
      ndc.x = (((e as any).clientX - r.left) / r.width) * 2 - 1;
      ndc.y = -(((e as any).clientY - r.top) / r.height) * 2 + 1;
      raycaster.setFromCamera(ndc, camera);
      scarePoint.copy(raycaster.ray.origin).add(raycaster.ray.direction.clone().multiplyScalar(70));
      for (const f of fish) f.scare = 1.6;
    };
    const clickHandler = (e: MouseEvent) => onClick(e);
    const touchHandler = (e: TouchEvent) => { if (e.touches[0]) onClick(e.touches[0]); };
    window.addEventListener("click", clickHandler);
    window.addEventListener("touchstart", touchHandler, { passive: true });

    const resize = () => { const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const clock = new THREE.Clock();
    const tmp = new THREE.Vector3();
    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, clock.getDelta());
      const t = clock.elapsedTime;
      const P = params.current;
      renderer.toneMappingExposure = P.exposure;

      // live rebuilds
      const wantFish = Math.max(0, Math.round(P.fishCount));
      if (wantFish !== fish.length) buildFish(wantFish);

      // uniforms
      grassMat.uniforms.uTime.value = t; grassMat.uniforms.uFlow.value = P.flow;
      grassMat.uniforms.uTop.value.set(P.plantColor); grassMat.uniforms.uBottom.value.copy(col(P.plantColor).multiplyScalar(0.4));
      bedMat.uniforms.uSand.value.set(P.sandColor); bedMat.uniforms.uDeep.value.set(P.waterDeep); bedMat.uniforms.uFog.value.set(P.waterDeep); bedMat.uniforms.uFogDensity.value = P.fogDensity;
      (scene.fog as THREE.FogExp2).color.set(P.waterDeep); (scene.fog as THREE.FogExp2).density = P.fogDensity;
      (scene.background as THREE.Color).set(P.waterDeep);

      // beams flicker + drift
      for (const m of beamMeshes) { const bm = m.material as THREE.MeshBasicMaterial; bm.opacity = P.beams * (0.14 + Math.sin(t * 0.6 + (m as any).ph) * 0.06); bm.color.set(P.waterTop); m.position.x += Math.sin(t * 0.1 + (m as any).ph) * dt * 2; }

      // particles slow drift
      const pa = particlesObj.geometry.attributes.position.array as Float32Array;
      for (let i = 0; i < pa.length; i += 3) { pa[i + 1] -= dt * 1.5; pa[i] += Math.sin(t * 0.3 + i) * dt * 0.4; if (pa[i + 1] < -30) pa[i + 1] = 60; }
      particlesObj.geometry.attributes.position.needsUpdate = true;
      (particlesObj.material as THREE.PointsMaterial).opacity = Math.min(0.6, P.particles > 0 ? 0.5 : 0);

      // fish behaviour: wander + soft bounds + flee on click
      for (const f of fish) {
        const p = f.mesh.position;
        // gentle wander
        f.vel.x += Math.sin(t * 0.7 + f.ph) * dt * 3;
        f.vel.y += Math.sin(t * 0.5 + f.ph * 2.0) * dt * 1.2;
        f.vel.z += Math.cos(t * 0.6 + f.ph) * dt * 3;
        // soft steer back into the volume
        if (p.x > 80) f.vel.x -= dt * 20; else if (p.x < -80) f.vel.x += dt * 20;
        if (p.z > 80) f.vel.z -= dt * 20; else if (p.z < -160) f.vel.z += dt * 20;
        if (p.y > 0) f.vel.y -= dt * 14; else if (p.y < -26) f.vel.y += dt * 14;
        // flee
        if (f.scare > 0) {
          f.scare = Math.max(0, f.scare - dt);
          tmp.copy(p).sub(scarePoint); const d = tmp.length();
          if (d < 90) f.vel.add(tmp.normalize().multiplyScalar(dt * 260 * (1 - d / 90)));
        }
        const speed = f.scare > 0 ? 34 : 12;
        f.vel.clampLength(3, speed);
        p.addScaledVector(f.vel, dt);
        // orient along velocity + swim wiggle
        f.mesh.quaternion.setFromUnitVectors(fishFwd, tmp.copy(f.vel).normalize());
        f.mesh.rotateY(Math.sin(t * 9 + f.ph) * 0.22);
      }

      // gentle camera drift
      camera.position.y = -6 + Math.sin(t * 0.3) * 1.4;
      camera.position.x = Math.sin(t * 0.14) * 5;
      camera.lookAt(0, -12, -240);

      renderer.render(scene, camera);
    };
    tick();

    return () => {
      cancelAnimationFrame(raf); ro.disconnect();
      window.removeEventListener("click", clickHandler); window.removeEventListener("touchstart", touchHandler);
      bedGeo.dispose(); bedMat.dispose(); grassGeo.dispose(); grassMat.dispose(); fishGeoBase.dispose(); renderer.dispose();
    };
  }, []);

  return (
    <section className="relative flex min-h-screen w-full items-center justify-center overflow-hidden" style={{ background: bg, color: fg }}>
      <canvas ref={ref} className="pointer-events-none absolute inset-0 z-0 h-full w-full" />
      <div className="relative z-10 mx-auto max-w-3xl px-6 text-center" style={{ marginBottom: "26vh" }}>
        <div className="mb-4 text-xs font-medium uppercase tracking-[0.3em]" style={{ color: accent }}>{eyebrow}</div>
        <h1 className="font-semibold leading-[1.05] tracking-tight" style={{ fontSize: "clamp(2.5rem, 7vw, 5rem)", textShadow: `0 0 40px ${accent}55` }}>{title}</h1>
        <p className="mx-auto mt-5 max-w-xl leading-relaxed" style={{ color: `${fg}b3` }}>{subtitle}</p>
      </div>
    </section>
  );
}
