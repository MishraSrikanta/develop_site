import { useEffect, useRef } from "react";
import * as THREE from "three";

/* ---- Gerstner-wave ocean ---- */
const OCEAN_VERT = `
uniform float uTime; uniform float uWaveHeight; uniform vec2 uWind;
varying vec3 vWorldPos; varying vec3 vNormal; varying float vCrest;
vec3 gerstner(vec4 w, vec3 p, inout vec3 tang, inout vec3 binorm){
  float k = 6.28318530718 / w.w;
  float c = sqrt(9.8 / k);
  vec2 d = normalize(w.xy);
  float f = k * (dot(d, p.xz) - c * uTime);
  float a = w.z / k;
  float s = sin(f), co = cos(f);
  tang   += vec3(-d.x*d.x*(w.z*s), d.x*(w.z*co), -d.x*d.y*(w.z*s));
  binorm += vec3(-d.x*d.y*(w.z*s), d.y*(w.z*co), -d.y*d.y*(w.z*s));
  return vec3(d.x*(a*co), a*s, d.y*(a*co));
}
void main(){
  vec3 p = position;
  vec3 tang = vec3(1.0,0.0,0.0), binorm = vec3(0.0,0.0,1.0);
  vec3 disp = vec3(0.0);
  vec2 w = normalize(uWind + vec2(0.001));
  disp += gerstner(vec4(w,               0.26*uWaveHeight, 90.0), p, tang, binorm);
  disp += gerstner(vec4(w.yx*vec2(1,-1), 0.20*uWaveHeight, 48.0), p, tang, binorm);
  disp += gerstner(vec4(w*1.3+0.2,       0.16*uWaveHeight, 24.0), p, tang, binorm);
  disp += gerstner(vec4(vec2(0.8,0.3),   0.12*uWaveHeight, 12.0), p, tang, binorm);
  disp += gerstner(vec4(vec2(-0.4,0.9),  0.08*uWaveHeight,  6.0), p, tang, binorm);
  vec3 np = p + disp;
  vNormal = normalize(cross(binorm, tang));
  vCrest = clamp(disp.y / max(uWaveHeight, 0.001) * 0.5 + 0.5, 0.0, 1.0);
  vec4 wp = modelMatrix * vec4(np, 1.0);
  vWorldPos = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}`;

const OCEAN_FRAG = `
precision highp float;
uniform vec3 uMoonPos; uniform vec3 uMoonColor; uniform vec3 uDeep; uniform vec3 uShallow;
uniform float uFlash; uniform vec3 uFlashColor; uniform vec3 uFogColor; uniform float uFogDensity;
uniform vec3 uRip[24]; uniform int uRipCount;
varying vec3 vWorldPos; varying vec3 vNormal; varying float vCrest;
void main(){
  vec3 N = normalize(vNormal);
  for(int i=0;i<24;i++){
    if(i>=uRipCount) break;
    vec3 r = uRip[i];
    float d = distance(vWorldPos.xz, r.xy);
    float radius = r.z * 26.0;
    float ring = exp(-abs(d-radius)*0.5) * (1.0 - r.z);
    N.xz += normalize(vWorldPos.xz - r.xy + 0.0001) * ring * 0.6;
  }
  N = normalize(N);
  vec3 V = normalize(cameraPosition - vWorldPos);
  vec3 L = normalize(uMoonPos - vWorldPos);
  float fres = pow(1.0 - max(dot(N,V),0.0), 5.0);
  vec3 H = normalize(L+V);
  float spec = pow(max(dot(N,H),0.0), 220.0);
  vec3 Rd = reflect(-V,N);
  float moonRef = pow(max(dot(Rd,L),0.0), 36.0);
  vec3 water = mix(uDeep, uShallow, fres*0.65);
  water += uMoonColor * (spec*4.0 + moonRef*1.6);
  water += vec3(1.0) * smoothstep(0.72,1.0,vCrest) * 0.5;      // foam on crests
  water += uFlashColor * uFlash * (0.35 + fres*0.8);           // lightning wash
  float dist = length(cameraPosition - vWorldPos);
  float fog = 1.0 - exp(-dist * uFogDensity);
  water = mix(water, uFogColor + uFlashColor*uFlash*0.4, clamp(fog,0.0,1.0));
  gl_FragColor = vec4(water, 1.0);
}`;

/* ---- GPU rain (points) ---- */
const RAIN_VERT = `
uniform float uTime; uniform float uFall; uniform vec2 uWind; uniform float uTop; uniform float uSize;
attribute float aSeed;
void main(){
  vec3 p = position;
  float span = uTop * 2.0;
  float fall = mod(uTime*uFall + aSeed*span, span);
  p.y = uTop - fall;
  float t = (uTop - p.y);
  p.x += uWind.x * t * 0.004;
  p.z += uWind.y * t * 0.004;
  vec4 mv = modelViewMatrix * vec4(p,1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = uSize * (260.0 / max(-mv.z, 1.0));
}`;

const RAIN_FRAG = `
precision highp float;
uniform float uFlash; uniform vec3 uRainColor;
void main(){
  vec2 c = gl_PointCoord - 0.5;
  // elongate into a thin streak
  float d = length(vec2(c.x*3.0, c.y*0.5));
  if(d>0.5) discard;
  float a = (0.03 + uFlash*0.7) * smoothstep(0.5,0.0,d);
  gl_FragColor = vec4(uRainColor + uFlash*0.6, a);
}`;

interface OceanNightHeroProps {
  eyebrow?: string; title?: string; subtitle?: string;
  waveHeight?: number; windSpeed?: number; windDir?: number;
  rainCount?: number; rainFall?: number;
  moonAzimuth?: number; moonElevation?: number; moonSize?: number; moonColor?: string;
  lightMin?: number; lightMax?: number; flashColor?: string; clouds?: number;
  deepColor?: string; shallowColor?: string; fogColor?: string; fogDensity?: number; exposure?: number;
  accent?: string; bg?: string; fg?: string;
}

const col = (hex: string) => new THREE.Color(hex);

/** AAA-inspired ocean night scene: Gerstner ocean, PBR-ish moon + halo, GPU
 *  rain that lights up on lightning, moving moon reflection & rain ripples. */
export default function OceanNightHero({
  eyebrow = "Nightfall at sea",
  title = "The Ocean Remembers the Light",
  subtitle = "A calm, endless sea beneath a cold moon — until lightning wakes every falling drop.",
  waveHeight = 2.2, windSpeed = 1, windDir = 35,
  rainCount = 6000, rainFall = 120,
  moonAzimuth = 20, moonElevation = 24, moonSize = 26, moonColor = "#bfd8ff",
  lightMin = 8, lightMax = 20, flashColor = "#e8f0ff", clouds = 0.5,
  deepColor = "#04121f", shallowColor = "#0d3550", fogColor = "#0a1622", fogDensity = 0.0016, exposure = 0.95,
  accent = "#bfd8ff", bg = "#03070d", fg = "#ffffff",
}: OceanNightHeroProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const params = useRef<any>({});
  params.current = { waveHeight, windSpeed, windDir, rainCount, rainFall, moonAzimuth, moonElevation, moonSize, moonColor, lightMin, lightMax, flashColor, clouds, deepColor, shallowColor, fogColor, fogDensity, exposure };

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = params.current.exposure;
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const scene = new THREE.Scene();
    const skyBase = col(bg);
    scene.background = skyBase.clone();
    const camera = new THREE.PerspectiveCamera(55, 1, 0.5, 6000);
    camera.position.set(0, 8, 40);

    const moonDir = new THREE.Vector3();
    const moonPos = new THREE.Vector3();
    const setMoon = () => {
      const az = THREE.MathUtils.degToRad(params.current.moonAzimuth);
      const el = THREE.MathUtils.degToRad(params.current.moonElevation);
      moonDir.set(Math.cos(el) * Math.sin(az), Math.sin(el), -Math.cos(el) * Math.cos(az)).normalize();
      moonPos.copy(moonDir).multiplyScalar(1400);
    };
    setMoon();

    // ---- ocean ----
    const oceanGeo = new THREE.PlaneGeometry(6000, 6000, 220, 220);
    oceanGeo.rotateX(-Math.PI / 2);
    const ripArr = Array.from({ length: 24 }, () => new THREE.Vector3());
    const oceanMat = new THREE.ShaderMaterial({
      vertexShader: OCEAN_VERT, fragmentShader: OCEAN_FRAG,
      uniforms: {
        uTime: { value: 0 }, uWaveHeight: { value: waveHeight }, uWind: { value: new THREE.Vector2() },
        uMoonPos: { value: moonPos }, uMoonColor: { value: col(moonColor) },
        uDeep: { value: col(deepColor) }, uShallow: { value: col(shallowColor) },
        uFlash: { value: 0 }, uFlashColor: { value: col(flashColor) },
        uFogColor: { value: col(fogColor) }, uFogDensity: { value: fogDensity },
        uRip: { value: ripArr }, uRipCount: { value: 0 },
      },
    });
    scene.add(new THREE.Mesh(oceanGeo, oceanMat));

    // ---- moon (glowing sphere + halo sprite) ----
    const moonMesh = new THREE.Mesh(
      new THREE.SphereGeometry(1, 64, 64),
      new THREE.MeshStandardMaterial({ color: col(moonColor), emissive: col(moonColor), emissiveIntensity: 0.9, roughness: 1 })
    );
    scene.add(moonMesh);
    const dir = new THREE.DirectionalLight(col(moonColor), 1.2);
    scene.add(dir);
    scene.add(new THREE.AmbientLight(col(moonColor), 0.15));
    // halo sprite
    const hc = document.createElement("canvas"); hc.width = hc.height = 256;
    const hg = hc.getContext("2d")!;
    const grd = hg.createRadialGradient(128, 128, 0, 128, 128, 128);
    grd.addColorStop(0, "rgba(255,255,255,0.9)"); grd.addColorStop(0.25, "rgba(200,220,255,0.5)"); grd.addColorStop(1, "rgba(200,220,255,0)");
    hg.fillStyle = grd; hg.fillRect(0, 0, 256, 256);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(hc), color: col(moonColor), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    scene.add(halo);

    // ---- low cloud band (dark; glows on lightning) ----
    const cc = document.createElement("canvas"); cc.width = cc.height = 256;
    const cg = cc.getContext("2d")!;
    for (let i = 0; i < 7; i++) {
      const x = 60 + Math.random() * 136, y = 90 + Math.random() * 76, r = 40 + Math.random() * 60;
      const gr = cg.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, "rgba(255,255,255,0.5)"); gr.addColorStop(1, "rgba(255,255,255,0)");
      cg.fillStyle = gr; cg.beginPath(); cg.arc(x, y, r, 0, Math.PI * 2); cg.fill();
    }
    const cloudTex = new THREE.CanvasTexture(cc);
    const cloudDark = new THREE.Color("#0b1220");
    const cloudSprites: THREE.Sprite[] = [];
    for (let i = 0; i < 14; i++) {
      const m = new THREE.SpriteMaterial({ map: cloudTex, transparent: true, depthWrite: false, opacity: 0 });
      const sp = new THREE.Sprite(m);
      sp.position.set((Math.random() - 0.5) * 2400, 90 + Math.random() * 150, -400 - Math.random() * 1400);
      const s = 300 + Math.random() * 500; sp.scale.set(s * 1.8, s, 1);
      (sp as any).ud = { o: 0.5 + Math.random() * 0.5, drift: (Math.random() - 0.5) * 6 };
      cloudSprites.push(sp); scene.add(sp);
    }

    // ---- rain ----
    let rainPoints: THREE.Points | undefined;
    const buildRain = (count: number) => {
      if (rainPoints) { scene.remove(rainPoints); (rainPoints.geometry as THREE.BufferGeometry).dispose(); }
      const g = new THREE.BufferGeometry();
      const pos = new Float32Array(count * 3);
      const seed = new Float32Array(count);
      for (let i = 0; i < count; i++) {
        pos[i * 3] = (Math.random() - 0.5) * 700;
        pos[i * 3 + 1] = Math.random() * 300;
        pos[i * 3 + 2] = (Math.random() - 0.5) * 700 + 40;
        seed[i] = Math.random();
      }
      g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      g.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
      rainPoints = new THREE.Points(g, rainMat);
      rainPoints.frustumCulled = false;
      scene.add(rainPoints);
    };
    const rainMat = new THREE.ShaderMaterial({
      vertexShader: RAIN_VERT, fragmentShader: RAIN_FRAG, transparent: true, depthWrite: false,
      uniforms: { uTime: { value: 0 }, uFall: { value: rainFall }, uWind: { value: new THREE.Vector2() }, uTop: { value: 300 }, uSize: { value: 2.2 }, uFlash: { value: 0 }, uRainColor: { value: new THREE.Color(0.55, 0.62, 0.72) } },
    });
    let curCount = Math.min(20000, Math.max(0, Math.round(rainCount)));
    buildRain(curCount);

    // ---- lightning + ripples ----
    let flash = 0, nextStrike = params.current.lightMin, sinceStrike = 0;
    const ripples: { x: number; z: number; age: number }[] = [];
    let ripAccum = 0;

    const resize = () => {
      const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1;
      renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    };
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
      renderer.toneMappingExposure = P.exposure;

      // wind vector
      const wr = THREE.MathUtils.degToRad(P.windDir);
      const wind = new THREE.Vector2(Math.cos(wr), Math.sin(wr)).multiplyScalar(P.windSpeed);

      // rain count change
      const want = Math.min(20000, Math.max(0, Math.round(P.rainCount)));
      if (want !== curCount) { curCount = want; buildRain(curCount); }

      // moon transform
      setMoon();
      const R = Math.max(4, P.moonSize);
      moonMesh.position.copy(moonPos); moonMesh.scale.setScalar(R);
      halo.position.copy(moonPos); halo.scale.setScalar(R * 6);
      dir.position.copy(moonPos); dir.color.set(P.moonColor);
      const mm = moonMesh.material as THREE.MeshStandardMaterial; mm.color.set(P.moonColor); mm.emissive.set(P.moonColor);

      // lightning timing
      sinceStrike += dt;
      if (sinceStrike >= nextStrike) { flash = 0.6 + Math.random() * 0.4; sinceStrike = 0; nextStrike = P.lightMin + Math.random() * Math.max(0.1, P.lightMax - P.lightMin); }
      flash = Math.max(0, flash - dt * 3.0);
      scene.background = skyBase.clone().lerp(flashCol.set(P.flashColor), flash * 0.5);

      // clouds: dark by default, lit by lightning
      const cloudAmt = P.clouds ?? 0;
      for (const sp of cloudSprites) {
        const ud = (sp as any).ud;
        const m = sp.material as THREE.SpriteMaterial;
        m.color.copy(cloudDark).lerp(flashCol, flash * 0.85);
        m.opacity = cloudAmt * (0.22 + flash * 0.6) * ud.o;
        sp.position.x += ud.drift * dt * (0.4 + P.windSpeed);
        if (sp.position.x > 1300) sp.position.x = -1300; else if (sp.position.x < -1300) sp.position.x = 1300;
      }

      // rain ripples on the sea (decoupled spawns)
      ripAccum += dt * (10 + curCount * 0.002);
      while (ripAccum >= 1) { ripAccum -= 1; if (ripples.length < 24) ripples.push({ x: (Math.random() - 0.5) * 400, z: (Math.random() - 0.5) * 300 + 30, age: 0 }); }
      for (let i = ripples.length - 1; i >= 0; i--) { ripples[i].age += dt * 0.6; if (ripples[i].age >= 1) ripples.splice(i, 1); }
      for (let i = 0; i < 24; i++) { const r = ripples[i]; ripArr[i].set(r ? r.x : 0, r ? r.z : 0, r ? r.age : 1); }

      // uniforms
      oceanMat.uniforms.uTime.value = t;
      oceanMat.uniforms.uWaveHeight.value = P.waveHeight;
      oceanMat.uniforms.uWind.value.copy(wind);
      oceanMat.uniforms.uMoonColor.value.set(P.moonColor);
      oceanMat.uniforms.uDeep.value.set(P.deepColor);
      oceanMat.uniforms.uShallow.value.set(P.shallowColor);
      oceanMat.uniforms.uFogColor.value.set(P.fogColor);
      oceanMat.uniforms.uFogDensity.value = P.fogDensity;
      oceanMat.uniforms.uFlash.value = flash;
      oceanMat.uniforms.uFlashColor.value.set(P.flashColor);
      oceanMat.uniforms.uRipCount.value = Math.min(24, ripples.length);
      rainMat.uniforms.uTime.value = t;
      rainMat.uniforms.uFall.value = P.rainFall;
      rainMat.uniforms.uWind.value.copy(wind);
      rainMat.uniforms.uFlash.value = flash;

      // slow boat float
      camera.position.y = 8 + Math.sin(t * 0.35) * 1.4;
      camera.position.x = Math.sin(t * 0.18) * 3;
      camera.rotation.z = Math.sin(t * 0.22) * 0.012;
      camera.lookAt(moonPos.x * 0.15, 6, -400);

      renderer.render(scene, camera);
    };
    tick();

    return () => {
      cancelAnimationFrame(raf); ro.disconnect();
      oceanGeo.dispose(); oceanMat.dispose(); rainMat.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <section className="relative flex min-h-screen w-full items-center justify-center overflow-hidden" style={{ background: bg, color: fg }}>
      <canvas ref={ref} className="pointer-events-none absolute inset-0 z-0 h-full w-full" />
      <div className="relative z-10 mx-auto max-w-3xl px-6 text-center" style={{ marginBottom: "26vh" }}>
        <div className="mb-4 text-xs font-medium uppercase tracking-[0.3em]" style={{ color: accent }}>{eyebrow}</div>
        <h1 className="font-semibold leading-[1.05] tracking-tight" style={{ fontSize: "clamp(2.5rem, 7vw, 5rem)", textShadow: `0 0 50px ${accent}66` }}>{title}</h1>
        <p className="mx-auto mt-5 max-w-xl leading-relaxed" style={{ color: `${fg}b3` }}>{subtitle}</p>
      </div>
    </section>
  );
}
