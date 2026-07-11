import { useEffect, useRef } from "react";
import * as THREE from "three";

const WATER_VERT = `
uniform float uTime; uniform float uWaves; uniform vec2 uWind;
varying vec3 vW; varying vec3 vN;
vec3 gerstner(vec4 w, vec3 p, inout vec3 tang, inout vec3 binorm){
  float k = 6.28318530718 / w.w; float c = sqrt(9.8 / k); vec2 d = normalize(w.xy);
  float f = k * (dot(d, p.xz) - c * uTime); float a = w.z / k; float s = sin(f), co = cos(f);
  tang += vec3(-d.x*d.x*(w.z*s), d.x*(w.z*co), -d.x*d.y*(w.z*s));
  binorm += vec3(-d.x*d.y*(w.z*s), d.y*(w.z*co), -d.y*d.y*(w.z*s));
  return vec3(d.x*(a*co), a*s, d.y*(a*co));
}
void main(){
  vec3 p = position; vec3 tang = vec3(1.0,0.0,0.0), binorm = vec3(0.0,0.0,1.0); vec3 disp = vec3(0.0);
  vec2 w = normalize(uWind + vec2(0.001));
  float amp = uWaves;
  disp += gerstner(vec4(w,               0.10*amp, 44.0), p, tang, binorm);
  disp += gerstner(vec4(w.yx*vec2(1,-1), 0.08*amp, 22.0), p, tang, binorm);
  disp += gerstner(vec4(vec2(0.7,0.4),   0.05*amp, 10.0), p, tang, binorm);
  vec3 np = p + disp;
  vN = normalize(cross(binorm, tang));
  vec4 wp = modelMatrix * vec4(np, 1.0); vW = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}`;

const WATER_FRAG = `
precision highp float;
uniform vec3 uMoonPos; uniform vec3 uMoonColor; uniform vec3 uDeep;
uniform float uFlash; uniform vec3 uFlashColor; uniform float uMoonLight;
uniform vec3 uRip[40]; uniform int uRipCount;
varying vec3 vW; varying vec3 vN;
void main(){
  vec3 N = normalize(vN);
  // rain-droplet ripple rings perturb the surface normal
  for(int i=0;i<40;i++){
    if(i>=uRipCount) break;
    vec3 r = uRip[i];
    float d = distance(vW.xz, r.xy);
    float rad = r.z * 34.0;
    float ring = exp(-abs(d-rad)*0.45) * (1.0 - r.z);
    N.xz += normalize(vW.xz - r.xy + 0.0001) * ring * 0.55;
  }
  N = normalize(N);
  vec3 V = normalize(cameraPosition - vW);
  vec3 L = normalize(uMoonPos - vW);
  float fres = pow(1.0 - max(dot(N,V),0.0), 5.0);
  vec3 R = reflect(-V, N);
  float sd = max(dot(R, L), 0.0);
  float glint = pow(sd, 600.0) * 8.0 + pow(sd, 46.0) * 1.1;   // moon reflection streak, breaks on ripples
  vec3 c = uDeep;
  c += uMoonColor * glint * (0.35 + fres) * (0.4 + uMoonLight);
  c += uMoonColor * fres * 0.16 * (0.4 + uMoonLight);
  c += uFlashColor * uFlash * (0.3 + fres * 0.8);              // lightning reflection
  gl_FragColor = vec4(c, 1.0);
}`;

const SKY_VERT = `varying vec3 vDir; void main(){ vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const SKY_FRAG = `precision highp float; uniform vec3 uTop; uniform vec3 uHor; uniform vec3 uMoonColor; uniform vec3 uMoonDir; uniform float uFlash; uniform vec3 uFlashColor;
varying vec3 vDir;
void main(){ vec3 d = normalize(vDir); float h = clamp(d.y*0.5+0.5, 0.0, 1.0);
  vec3 c = mix(uHor, uTop, pow(h, 0.8));
  float sd = max(dot(d, normalize(uMoonDir)), 0.0);
  c += uMoonColor * pow(sd, 60.0) * 0.25;
  c += uFlashColor * uFlash * 0.35;
  gl_FragColor = vec4(c, 1.0); }`;

const RAIN_VERT = `
uniform float uTime; uniform float uFall; uniform float uTop; uniform vec2 uWind;
attribute float aSeed;
void main(){
  vec3 p = position; float span = uTop * 2.0;
  float fall = mod(uTime * uFall + aSeed * span, span);
  p.y = uTop - fall;
  p.x += uWind.x * (uTop - p.y) * 0.02; p.z += uWind.y * (uTop - p.y) * 0.02;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = 2.2 * (300.0 / max(-mv.z, 1.0));
}`;
const RAIN_FRAG = `precision highp float; uniform float uFlash; uniform vec3 uColor;
void main(){ vec2 c = gl_PointCoord - 0.5; float d = length(vec2(c.x*3.0, c.y*0.5)); if(d>0.5) discard;
  gl_FragColor = vec4(uColor + uFlash*0.6, (0.05 + uFlash*0.7) * smoothstep(0.5,0.0,d)); }`;

interface PondReflectProps {
  eyebrow?: string; title?: string; subtitle?: string;
  interval?: number; waterColor?: string; flashColor?: string; drizzle?: number;
  rain?: number; waves?: number; clouds?: number;
  moon?: boolean; moonSize?: number; moonX?: number; moonY?: number; moonColor?: string;
  accent?: string; bg?: string; fg?: string;
}
const col = (hex: string) => new THREE.Color(hex);

/** Moonlit pond (WebGL): shader water with a rippling moon-reflection glint and
 *  GPU rain-droplet ripple rings, under a lightning-lit night sky. */
export default function PondReflect({
  eyebrow = "Stillness",
  title = "And the water rests.",
  subtitle = "A mirror of black glass lit by the moon, dimpled by rain, woken by the storm.",
  interval = 2, waterColor = "#050c14", flashColor = "#cfe0ff", drizzle = 40, rain = 160, waves = 0.6, clouds = 0.6,
  moon = true, moonSize = 90, moonX = 72, moonY = 30, moonColor = "#eef2ff",
  accent = "#8fb3ff", bg = "#04070c", fg = "#ffffff",
}: PondReflectProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const params = useRef<any>({});
  params.current = { interval, waterColor, flashColor, drizzle, rain, waves, clouds, moon, moonSize, moonX, moonY, moonColor, bg };

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const scene = new THREE.Scene();
    const skyBase = col(bg);
    scene.background = skyBase.clone();
    scene.fog = new THREE.FogExp2(skyBase.clone(), 0.0016);
    const camera = new THREE.PerspectiveCamera(58, 1, 0.5, 6000);
    camera.position.set(0, 9, 66);

    const moonDir = new THREE.Vector3(), moonPos = new THREE.Vector3();
    const setMoon = () => {
      const P = params.current;
      const az = THREE.MathUtils.degToRad((P.moonX / 100 - 0.5) * 150);
      const el = THREE.MathUtils.degToRad(THREE.MathUtils.lerp(58, 6, P.moonY / 100));
      moonDir.set(Math.cos(el) * Math.sin(az), Math.sin(el), -Math.cos(el) * Math.cos(az)).normalize();
      moonPos.copy(moonDir).multiplyScalar(1600);
    };
    setMoon();

    // sky dome
    const skyMat = new THREE.ShaderMaterial({ vertexShader: SKY_VERT, fragmentShader: SKY_FRAG, side: THREE.BackSide, depthWrite: false, uniforms: { uTop: { value: skyBase.clone() }, uHor: { value: col("#0b1626") }, uMoonColor: { value: col(moonColor) }, uMoonDir: { value: moonDir }, uFlash: { value: 0 }, uFlashColor: { value: col(flashColor) } } });
    scene.add(new THREE.Mesh(new THREE.SphereGeometry(3000, 32, 16), skyMat));

    // moon disc + halo
    const moonMesh = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 48), new THREE.MeshBasicMaterial({ color: col(moonColor) }));
    scene.add(moonMesh);
    const hc = document.createElement("canvas"); hc.width = hc.height = 128; const hg = hc.getContext("2d")!;
    const grd = hg.createRadialGradient(64, 64, 0, 64, 64, 64); grd.addColorStop(0, "rgba(255,255,255,0.9)"); grd.addColorStop(0.3, "rgba(210,225,255,0.4)"); grd.addColorStop(1, "rgba(210,225,255,0)");
    hg.fillStyle = grd; hg.fillRect(0, 0, 128, 128);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(hc), color: col(moonColor), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    scene.add(halo);

    // water
    const ripArr = Array.from({ length: 40 }, () => new THREE.Vector3());
    const waterGeo = new THREE.PlaneGeometry(1600, 1600, 200, 200); waterGeo.rotateX(-Math.PI / 2);
    const waterMat = new THREE.ShaderMaterial({
      vertexShader: WATER_VERT, fragmentShader: WATER_FRAG,
      uniforms: { uTime: { value: 0 }, uWaves: { value: waves }, uWind: { value: new THREE.Vector2(0.6, 0.2) }, uMoonPos: { value: moonPos }, uMoonColor: { value: col(moonColor) }, uDeep: { value: col(waterColor) }, uFlash: { value: 0 }, uFlashColor: { value: col(flashColor) }, uMoonLight: { value: moon ? 1 : 0 }, uRip: { value: ripArr }, uRipCount: { value: 0 } },
    });
    scene.add(new THREE.Mesh(waterGeo, waterMat));

    // rain
    let rainPts: THREE.Points | undefined;
    const rainMat = new THREE.ShaderMaterial({ vertexShader: RAIN_VERT, fragmentShader: RAIN_FRAG, transparent: true, depthWrite: false, uniforms: { uTime: { value: 0 }, uFall: { value: 120 }, uTop: { value: 260 }, uWind: { value: new THREE.Vector2(0.6, 0.2) }, uFlash: { value: 0 }, uColor: { value: new THREE.Color(0.55, 0.62, 0.72) } } });
    const buildRain = (n: number) => {
      if (rainPts) { scene.remove(rainPts); (rainPts.geometry as THREE.BufferGeometry).dispose(); }
      const g = new THREE.BufferGeometry(); const pos = new Float32Array(Math.max(1, n) * 3), seed = new Float32Array(Math.max(1, n));
      for (let i = 0; i < n; i++) { pos[i * 3] = (Math.random() - 0.5) * 400; pos[i * 3 + 1] = Math.random() * 260; pos[i * 3 + 2] = (Math.random() - 0.5) * 400 + 20; seed[i] = Math.random(); }
      g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
      rainPts = new THREE.Points(g, rainMat); rainPts.frustumCulled = false; scene.add(rainPts);
    };
    let curRain = Math.max(0, Math.round(rain * 12)); buildRain(curRain);

    // clouds
    const cc = document.createElement("canvas"); cc.width = cc.height = 256; const cg = cc.getContext("2d")!;
    for (let i = 0; i < 7; i++) { const x = 60 + Math.random() * 136, y = 90 + Math.random() * 76, r = 40 + Math.random() * 60; const gr = cg.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, "rgba(255,255,255,0.5)"); gr.addColorStop(1, "rgba(255,255,255,0)"); cg.fillStyle = gr; cg.beginPath(); cg.arc(x, y, r, 0, Math.PI * 2); cg.fill(); }
    const cloudTex = new THREE.CanvasTexture(cc); const cloudDark = new THREE.Color("#0a1220"); const cloudSprites: THREE.Sprite[] = [];
    for (let i = 0; i < 12; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: cloudTex, transparent: true, depthWrite: false, opacity: 0 })); sp.position.set((Math.random() - 0.5) * 2600, 260 + Math.random() * 220, -300 - Math.random() * 1500); const s = 340 + Math.random() * 520; sp.scale.set(s * 1.7, s, 1); (sp as any).o = 0.5 + Math.random() * 0.5; (sp as any).drift = (Math.random() - 0.5) * 5; cloudSprites.push(sp); scene.add(sp); }

    // lightning + ripples
    let flash = 0, sinceStrike = 0, nextStrike = interval;
    const ripples: { x: number; z: number; age: number }[] = [];
    let ripAccum = 0;

    const resize = () => { const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const clock = new THREE.Clock();
    const flashCol = new THREE.Color(flashColor);
    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, clock.getDelta());
      const t = clock.elapsedTime;
      const P = params.current;
      setMoon();

      const wantRain = Math.max(0, Math.round(P.rain * 12));
      if (wantRain !== curRain) { curRain = wantRain; buildRain(curRain); }

      // moon transform
      const mScale = Math.max(3, P.moonSize * 0.28);
      moonMesh.visible = P.moon; halo.visible = P.moon;
      moonMesh.position.copy(moonPos); moonMesh.scale.setScalar(mScale); (moonMesh.material as THREE.MeshBasicMaterial).color.set(P.moonColor);
      halo.position.copy(moonPos); halo.scale.setScalar(mScale * 7); (halo.material as THREE.SpriteMaterial).color.set(P.moonColor);

      // lightning
      sinceStrike += dt;
      if (sinceStrike >= nextStrike) { flash = 0.6 + Math.random() * 0.4; sinceStrike = 0; nextStrike = P.interval * (0.7 + Math.random() * 0.6); }
      flash = Math.max(0, flash - dt * 2.6);
      scene.background = skyBase.clone().lerp(flashCol.set(P.flashColor), flash * 0.4);
      (scene.fog as THREE.FogExp2).color.copy(scene.background as THREE.Color);

      // rain ripples on the water (spawn rate from rain + drizzle)
      ripAccum += dt * (P.drizzle * 0.5 + P.rain * 0.4 + 4);
      while (ripAccum >= 1) { ripAccum -= 1; if (ripples.length < 40) ripples.push({ x: (Math.random() - 0.5) * 500, z: (Math.random() - 0.5) * 400 + 20, age: 0 }); }
      for (let i = ripples.length - 1; i >= 0; i--) { ripples[i].age += dt * 0.7; if (ripples[i].age >= 1) ripples.splice(i, 1); }
      for (let i = 0; i < 40; i++) { const r = ripples[i]; ripArr[i].set(r ? r.x : 0, r ? r.z : 0, r ? r.age : 1); }

      const moonLight = P.moon ? 1 : 0.25;
      skyMat.uniforms.uMoonColor.value.set(P.moonColor); skyMat.uniforms.uFlash.value = flash; skyMat.uniforms.uFlashColor.value.set(P.flashColor); skyMat.uniforms.uTop.value.set(P.bg);
      waterMat.uniforms.uTime.value = t; waterMat.uniforms.uWaves.value = P.waves; waterMat.uniforms.uMoonColor.value.set(P.moonColor); waterMat.uniforms.uDeep.value.set(P.waterColor);
      waterMat.uniforms.uFlash.value = flash; waterMat.uniforms.uFlashColor.value.set(P.flashColor); waterMat.uniforms.uMoonLight.value = moonLight; waterMat.uniforms.uRipCount.value = Math.min(40, ripples.length);
      rainMat.uniforms.uTime.value = t; rainMat.uniforms.uFlash.value = flash;

      for (const sp of cloudSprites) { const m = sp.material as THREE.SpriteMaterial; m.color.copy(cloudDark).lerp(flashCol, flash * 0.85); m.opacity = (P.clouds || 0) * (0.2 + flash * 0.6) * (sp as any).o; sp.position.x += (sp as any).drift * dt; if (sp.position.x > 1300) sp.position.x = -1300; else if (sp.position.x < -1300) sp.position.x = 1300; }

      camera.position.y = 9 + Math.sin(t * 0.35) * 1.2;
      camera.position.x = Math.sin(t * 0.16) * 3;
      camera.lookAt(moonPos.x * 0.05, 3, -400);

      renderer.render(scene, camera);
    };
    tick();

    return () => { cancelAnimationFrame(raf); ro.disconnect(); waterGeo.dispose(); waterMat.dispose(); rainMat.dispose(); renderer.dispose(); };
  }, []);

  return (
    <section className="relative flex min-h-screen w-full items-center justify-center overflow-hidden" style={{ background: bg, color: fg }}>
      <canvas ref={ref} className="pointer-events-none absolute inset-0 z-0 h-full w-full" />
      <div className="relative z-10 mx-auto max-w-2xl px-6 text-center" style={{ marginBottom: "24vh" }}>
        <div className="mb-4 text-xs font-medium uppercase tracking-[0.3em]" style={{ color: accent }}>{eyebrow}</div>
        <h2 className="font-semibold leading-[1.06] tracking-tight" style={{ fontSize: "clamp(2.25rem, 6vw, 4.5rem)", textShadow: `0 0 40px ${accent}55` }}>{title}</h2>
        <p className="mx-auto mt-5 max-w-lg leading-relaxed" style={{ color: `${fg}b3` }}>{subtitle}</p>
      </div>
    </section>
  );
}
