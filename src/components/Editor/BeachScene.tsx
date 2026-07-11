import { useEffect, useRef } from "react";
import * as THREE from "three";

const NOISE = `
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
float noise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.0-2.0*f);
  float a=hash(i),b=hash(i+vec2(1.0,0.0)),c=hash(i+vec2(0.0,1.0)),d=hash(i+vec2(1.0,1.0));
  return mix(mix(a,b,f.x),mix(c,d,f.x),f.y); }
float fbm(vec2 p){ float v=0.0,a=0.5; for(int i=0;i<4;i++){ v+=a*noise(p); p*=2.03; a*=0.5; } return v; }`;

const OCEAN_VERT = `
uniform float uTime; uniform float uWaveHeight; uniform vec2 uWind;
varying vec3 vWorldPos; varying vec3 vNormal; varying float vCrest;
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
  disp += gerstner(vec4(w,               0.28*uWaveHeight, 130.0), p, tang, binorm);
  disp += gerstner(vec4(w.yx*vec2(1,-1), 0.22*uWaveHeight, 64.0),  p, tang, binorm);
  disp += gerstner(vec4(w*1.3+0.2,       0.16*uWaveHeight, 30.0),  p, tang, binorm);
  disp += gerstner(vec4(vec2(0.8,0.3),   0.10*uWaveHeight, 14.0),  p, tang, binorm);
  disp += gerstner(vec4(vec2(-0.4,0.9),  0.07*uWaveHeight, 6.0),   p, tang, binorm);
  vec3 np = p + disp;
  vNormal = normalize(cross(binorm, tang));
  vCrest = clamp(disp.y / max(uWaveHeight,0.001) * 0.5 + 0.5, 0.0, 1.0);
  vec4 wp = modelMatrix * vec4(np, 1.0); vWorldPos = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}`;

const OCEAN_FRAG = `
precision highp float;
${NOISE}
uniform vec3 uSunDir; uniform vec3 uSunColor; uniform vec3 uDeep; uniform vec3 uShallow;
uniform float uFoam; uniform vec3 uFoamColor; uniform vec3 uFogColor; uniform float uFogDensity;
uniform float uTime; uniform float uSunI; uniform float uEnv;
varying vec3 vWorldPos; varying vec3 vNormal; varying float vCrest;
void main(){
  vec3 N = normalize(vNormal);
  N.xz += (vec2(noise(vWorldPos.xz*0.5 + uTime), noise(vWorldPos.zx*0.5 - uTime)) - 0.5) * 0.16; // micro shimmer
  N = normalize(N);
  vec3 V = normalize(cameraPosition - vWorldPos);
  vec3 L = normalize(uSunDir);
  float fres = pow(1.0 - max(dot(N,V),0.0), 5.0);
  vec3 R = reflect(-V, N);
  float sd = max(dot(R, L), 0.0);
  float glitter = (pow(sd, 900.0) * 9.0 + pow(sd, 70.0) * 1.2) * uSunI;   // shimmering sun path
  vec3 water = mix(uDeep, uShallow, fres * 0.6) * (0.5 + uEnv * 0.6);
  water += uSunColor * glitter * (0.35 + fres * 0.8);
  water += uSunColor * fres * 0.25 * uSunI;
  float foam = smoothstep(0.82, 1.0, vCrest) * smoothstep(0.4, 0.85, fbm(vWorldPos.xz * 0.1 + uTime * 0.3)); // whitecaps
  water = mix(water, uFoamColor, clamp(foam * uFoam, 0.0, 1.0));
  float dist = length(cameraPosition - vWorldPos);
  float fog = 1.0 - exp(-dist * uFogDensity);
  water = mix(water, uFogColor, clamp(fog, 0.0, 1.0));
  gl_FragColor = vec4(water, 1.0);
}`;

const SKY_VERT = `varying vec3 vDir; void main(){ vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const SKY_FRAG = `precision highp float;
uniform vec3 uTop; uniform vec3 uHor; uniform vec3 uSunColor; uniform vec3 uSunDir; uniform float uSunI;
varying vec3 vDir;
void main(){ vec3 d = normalize(vDir); float h = clamp(d.y * 0.5 + 0.5, 0.0, 1.0);
  vec3 c = mix(uHor, uTop, pow(h, 0.7));
  float sd = max(dot(d, normalize(uSunDir)), 0.0);
  c += uSunColor * pow(sd, 350.0) * 2.0 * uSunI;   // sun disc
  c += uSunColor * pow(sd, 6.0) * 0.18 * uSunI;    // scattering glow
  gl_FragColor = vec4(c, 1.0); }`;

const TIMES: Record<string, { el: number; az: number; sun: string; top: string; hor: string; exp: number; fog: number }> = {
  morning: { el: 16, az: 80, sun: "#ffe0b0", top: "#7fb0e0", hor: "#e6eef4", exp: 1.0, fog: 0.0011 },
  noon: { el: 66, az: 12, sun: "#fff6e0", top: "#4a86c8", hor: "#cfe0ef", exp: 0.95, fog: 0.0008 },
  golden: { el: 8, az: 100, sun: "#ff9e57", top: "#3f6ea8", hor: "#ffd9a8", exp: 1.05, fog: 0.0014 },
  sunset: { el: 3, az: 110, sun: "#ff6a3d", top: "#2b3f74", hor: "#ff8b5e", exp: 1.1, fog: 0.0018 },
  bluehour: { el: 1, az: 120, sun: "#9fb6e0", top: "#1b2a52", hor: "#6a7ea8", exp: 1.05, fog: 0.002 },
  night: { el: 24, az: 130, sun: "#bcccec", top: "#0a1330", hor: "#22304f", exp: 1.1, fog: 0.0023 },
};

interface BeachSceneProps {
  eyebrow?: string; title?: string; subtitle?: string;
  time?: string; waveHeight?: number; windSpeed?: number; windDir?: number;
  oceanDeep?: string; oceanShallow?: string; foamAmount?: number;
  sunIntensity?: number; envLight?: number; fog?: number; exposure?: number;
  accent?: string; bg?: string; fg?: string;
}
const col = (hex: string) => new THREE.Color(hex);

/** Cinematic open ocean: Gerstner swells with a shimmering sun-reflection path,
 *  whitecap foam, procedural sky + sun and switchable time-of-day. */
export default function BeachScene({
  eyebrow = "Open Water",
  title = "Where the Ocean Meets the Light",
  subtitle = "Endless swells roll beneath a warm sky, the sun scattering in a long shimmer across the water.",
  time = "golden", waveHeight = 3.4, windSpeed = 1, windDir = 20,
  oceanDeep = "#08283a", oceanShallow = "#2f7fa0", foamAmount = 0.7,
  sunIntensity = 1, envLight = 1, fog = 1, exposure = 1,
  accent = "#ffd9a8", bg = "#1b2a52", fg = "#ffffff",
}: BeachSceneProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const params = useRef<any>({});
  params.current = { time, waveHeight, windSpeed, windDir, oceanDeep, oceanShallow, foamAmount, sunIntensity, envLight, fog, exposure };

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(col(bg), 0.0015);
    const camera = new THREE.PerspectiveCamera(58, 1, 0.5, 12000);
    camera.position.set(0, 22, 150);

    const sunDir = new THREE.Vector3();
    const applyTime = (key: string) => {
      const T = TIMES[key] || TIMES.golden;
      const el = THREE.MathUtils.degToRad(T.el), az = THREE.MathUtils.degToRad(T.az);
      sunDir.set(Math.cos(el) * Math.sin(az), Math.sin(el), -Math.cos(el) * Math.cos(az)).normalize();
      return T;
    };
    applyTime(time);

    const skyMat = new THREE.ShaderMaterial({ vertexShader: SKY_VERT, fragmentShader: SKY_FRAG, side: THREE.BackSide, depthWrite: false, uniforms: { uTop: { value: col(TIMES[time].top) }, uHor: { value: col(TIMES[time].hor) }, uSunColor: { value: col(TIMES[time].sun) }, uSunDir: { value: sunDir }, uSunI: { value: sunIntensity } } });
    scene.add(new THREE.Mesh(new THREE.SphereGeometry(6000, 32, 16), skyMat));

    const hc = document.createElement("canvas"); hc.width = hc.height = 128;
    const hg = hc.getContext("2d")!; const grd = hg.createRadialGradient(64, 64, 0, 64, 64, 64);
    grd.addColorStop(0, "rgba(255,255,255,0.9)"); grd.addColorStop(0.3, "rgba(255,220,170,0.5)"); grd.addColorStop(1, "rgba(255,220,170,0)");
    hg.fillStyle = grd; hg.fillRect(0, 0, 128, 128);
    const sunHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(hc), color: col(TIMES[time].sun), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    sunHalo.scale.setScalar(900); scene.add(sunHalo);

    const hemi = new THREE.HemisphereLight(col(TIMES[time].top), col(oceanDeep), 1.0); scene.add(hemi);
    const sun = new THREE.DirectionalLight(col(TIMES[time].sun), 1.2); scene.add(sun);

    const oceanGeo = new THREE.PlaneGeometry(12000, 12000, 240, 240); oceanGeo.rotateX(-Math.PI / 2);
    const oceanMat = new THREE.ShaderMaterial({
      vertexShader: OCEAN_VERT, fragmentShader: OCEAN_FRAG,
      uniforms: {
        uTime: { value: 0 }, uWaveHeight: { value: waveHeight }, uWind: { value: new THREE.Vector2() },
        uSunDir: { value: sunDir }, uSunColor: { value: col(TIMES[time].sun) },
        uDeep: { value: col(oceanDeep) }, uShallow: { value: col(oceanShallow) },
        uFoam: { value: foamAmount }, uFoamColor: { value: col("#eef6f8") },
        uFogColor: { value: col(TIMES[time].hor) }, uFogDensity: { value: 0.0015 }, uSunI: { value: sunIntensity }, uEnv: { value: envLight },
      },
    });
    scene.add(new THREE.Mesh(oceanGeo, oceanMat));

    // clouds
    const cc = document.createElement("canvas"); cc.width = cc.height = 256; const cg = cc.getContext("2d")!;
    for (let i = 0; i < 7; i++) { const x = 60 + Math.random() * 136, y = 90 + Math.random() * 76, r = 40 + Math.random() * 60; const gr = cg.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, "rgba(255,255,255,0.6)"); gr.addColorStop(1, "rgba(255,255,255,0)"); cg.fillStyle = gr; cg.beginPath(); cg.arc(x, y, r, 0, Math.PI * 2); cg.fill(); }
    const cloudTex = new THREE.CanvasTexture(cc); const cloudSprites: THREE.Sprite[] = [];
    for (let i = 0; i < 12; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: cloudTex, color: col(TIMES[time].hor), transparent: true, depthWrite: false, opacity: 0.3 + Math.random() * 0.3 })); sp.position.set((Math.random() - 0.5) * 8000, 700 + Math.random() * 700, -2000 - Math.random() * 4000); const s = 1400 + Math.random() * 1600; sp.scale.set(s * 1.8, s, 1); (sp as any).drift = (Math.random() - 0.5) * 16; cloudSprites.push(sp); scene.add(sp); }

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
      const T = applyTime(P.time);
      renderer.toneMappingExposure = T.exp * P.exposure;
      const fogD = T.fog * P.fog;

      const wr = THREE.MathUtils.degToRad(P.windDir);
      const wind = new THREE.Vector2(Math.cos(wr), Math.sin(wr)).multiplyScalar(P.windSpeed);
      const sunPos = sunDir.clone().multiplyScalar(5000);
      sunHalo.position.copy(sunPos); (sunHalo.material as THREE.SpriteMaterial).color.set(T.sun); (sunHalo.material as THREE.SpriteMaterial).opacity = Math.min(1, 0.6 * P.sunIntensity);
      sun.position.copy(sunPos); sun.color.set(T.sun); sun.intensity = 1.2 * P.sunIntensity;
      hemi.color.set(T.top); hemi.groundColor.set(P.oceanDeep); hemi.intensity = P.envLight;
      (scene.fog as THREE.FogExp2).color.set(T.hor); (scene.fog as THREE.FogExp2).density = fogD;

      skyMat.uniforms.uTop.value.set(T.top); skyMat.uniforms.uHor.value.set(T.hor); skyMat.uniforms.uSunColor.value.set(T.sun); skyMat.uniforms.uSunI.value = P.sunIntensity;
      oceanMat.uniforms.uTime.value = t; oceanMat.uniforms.uWaveHeight.value = P.waveHeight; oceanMat.uniforms.uWind.value.copy(wind);
      oceanMat.uniforms.uSunColor.value.set(T.sun); oceanMat.uniforms.uDeep.value.set(P.oceanDeep); oceanMat.uniforms.uShallow.value.set(P.oceanShallow);
      oceanMat.uniforms.uFoam.value = P.foamAmount; oceanMat.uniforms.uFogColor.value.set(T.hor); oceanMat.uniforms.uFogDensity.value = fogD; oceanMat.uniforms.uSunI.value = P.sunIntensity; oceanMat.uniforms.uEnv.value = P.envLight;

      for (const sp of cloudSprites) { sp.position.x += (sp as any).drift * dt; if (sp.position.x > 4200) sp.position.x = -4200; else if (sp.position.x < -4200) sp.position.x = 4200; (sp.material as THREE.SpriteMaterial).color.set(T.hor); }

      camera.position.y = 22 + Math.sin(t * 0.35) * 1.4;
      camera.position.x = Math.sin(t * 0.15) * 5;
      camera.rotation.z = Math.sin(t * 0.2) * 0.005;
      camera.lookAt(0, 8, -1000);

      renderer.render(scene, camera);
    };
    tick();

    return () => { cancelAnimationFrame(raf); ro.disconnect(); oceanGeo.dispose(); oceanMat.dispose(); renderer.dispose(); };
  }, []);

  return (
    <section className="relative flex min-h-screen w-full items-center justify-center overflow-hidden" style={{ background: bg, color: fg }}>
      <canvas ref={ref} className="pointer-events-none absolute inset-0 z-0 h-full w-full" />
      <div className="relative z-10 mx-auto max-w-3xl px-6 text-center" style={{ marginBottom: "26vh" }}>
        <div className="mb-4 text-xs font-medium uppercase tracking-[0.3em]" style={{ color: accent }}>{eyebrow}</div>
        <h1 className="font-semibold leading-[1.05] tracking-tight" style={{ fontSize: "clamp(2.5rem, 7vw, 5rem)", textShadow: `0 2px 40px rgba(0,0,0,0.3)` }}>{title}</h1>
        <p className="mx-auto mt-5 max-w-xl leading-relaxed" style={{ color: `${fg}cc` }}>{subtitle}</p>
      </div>
    </section>
  );
}
