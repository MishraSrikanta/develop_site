import { useEffect, useRef } from "react";
import * as THREE from "three";

const SNOW_VERT = `
uniform float uTime; uniform float uFall; uniform float uTop; uniform float uSize; uniform float uTurb;
uniform vec2 uWind;
attribute float aSeed; attribute float aSize; attribute float aSpeed;
varying float vA;
void main(){
  vec3 p = position;
  float span = uTop * 2.0;
  float fall = mod(uTime * uFall * aSpeed + aSeed * span, span);
  p.y = uTop - fall;
  float t = uTop - p.y;
  p.x += uWind.x * t * 0.01 + sin(uTime * 0.6 + aSeed * 30.0) * uTurb * (0.5 + aSize);
  p.z += uWind.y * t * 0.01 + cos(uTime * 0.5 + aSeed * 20.0) * uTurb * (0.5 + aSize);
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = uSize * aSize * (320.0 / max(-mv.z, 1.0));
  vA = clamp(1.0 - (-mv.z) / 1000.0, 0.12, 1.0);
}`;

const SNOW_FRAG = `
precision highp float;
uniform vec3 uSnowColor; varying float vA;
void main(){
  vec2 c = gl_PointCoord - 0.5;
  float d = length(c);
  if (d > 0.5) discard;
  float a = smoothstep(0.5, 0.12, d) * vA;
  gl_FragColor = vec4(uSnowColor, a);
}`;

const SKY_VERT = `varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const SKY_FRAG = `precision highp float; uniform vec3 uTop; uniform vec3 uBottom; varying vec3 vP;
void main(){ float h = clamp(vP.y / 2000.0 * 0.5 + 0.5, 0.0, 1.0); gl_FragColor = vec4(mix(uBottom, uTop, pow(h, 0.8)), 1.0); }`;

// ---- uneven snow terrain (FBM dunes) ----
const TERRAIN_VERT = `
uniform float uRelief;
varying vec3 vN; varying vec3 vW; varying float vH;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  float a = hash(i), b = hash(i + vec2(1.0, 0.0)), c = hash(i + vec2(0.0, 1.0)), d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y); }
float fbm(vec2 p){ float v = 0.0, a = 0.5; for (int i = 0; i < 5; i++){ v += a * noise(p); p *= 2.02; a *= 0.5; } return v; }
float terrainH(vec2 xz){ return fbm(xz * 0.004) * uRelief + fbm(xz * 0.02) * uRelief * 0.18; }
void main(){
  vec3 pos = position;
  pos.y = terrainH(position.xz);
  float d = 3.0;
  float hL = terrainH(position.xz + vec2(-d, 0.0)), hR = terrainH(position.xz + vec2(d, 0.0));
  float hD = terrainH(position.xz + vec2(0.0, -d)), hU = terrainH(position.xz + vec2(0.0, d));
  vN = normalize(vec3(hL - hR, 2.0 * d, hD - hU));
  vH = pos.y;
  vec4 wp = modelMatrix * vec4(pos, 1.0);
  vW = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}`;

const TERRAIN_FRAG = `
precision highp float;
uniform vec3 uSnow; uniform vec3 uShadow; uniform vec3 uSky; uniform vec3 uFogColor; uniform float uFogDensity;
varying vec3 vN; varying vec3 vW; varying float vH;
float h2(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main(){
  vec3 N = normalize(vN);
  vec3 L = normalize(vec3(-0.35, 0.85, 0.3));
  float ndl = clamp(dot(N, L), 0.0, 1.0);
  float slope = 1.0 - clamp(N.y, 0.0, 1.0);
  vec3 base = mix(uSnow, uShadow, slope * 0.6 + (1.0 - ndl) * 0.3);   // blue crease/shadow tint
  base += uSky * clamp(N.y, 0.0, 1.0) * 0.12;                          // soft skylight
  base += step(0.9992, h2(floor(vW.xz * 2.0))) * 0.7;                  // micro sparkle
  float dist = length(cameraPosition - vW);
  float fog = 1.0 - exp(-dist * uFogDensity);
  base = mix(base, uFogColor, clamp(fog, 0.0, 1.0));
  gl_FragColor = vec4(base, 1.0);
}`;

interface SnowSceneProps {
  eyebrow?: string; title?: string; subtitle?: string;
  snowCount?: number; snowSize?: number; snowSpeed?: number;
  wind?: number; windDir?: number; turbulence?: number;
  fogDensity?: number; skyTop?: string; skyBottom?: string; groundColor?: string; shadowColor?: string; relief?: number; snowColor?: string; exposure?: number;
  accent?: string; bg?: string; fg?: string;
}

const col = (hex: string) => new THREE.Color(hex);

/** Cinematic winter scene: GPU GLSL snowfall + a procedurally displaced,
 *  uneven snow terrain (FBM dunes, blue crease shadows, sparkle), cold sky,
 *  drifting clouds and atmospheric fog. */
export default function SnowScene({
  eyebrow = "Deep Winter",
  title = "Where the Snow Never Sleeps",
  subtitle = "A hush of falling white drifts over frozen dunes, carried sideways on a cold and patient wind.",
  snowCount = 12000, snowSize = 2.2, snowSpeed = 60,
  wind = 6, windDir = 30, turbulence = 3,
  fogDensity = 0.0022, skyTop = "#5b7aa8", skyBottom = "#c9d8ea", groundColor = "#eef4fb", shadowColor = "#8fa9c9", relief = 26, snowColor = "#ffffff", exposure = 0.98,
  accent = "#cfe0ff", bg = "#9fb4cf", fg = "#0b1420",
}: SnowSceneProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const params = useRef<any>({});
  params.current = { snowCount, snowSize, snowSpeed, wind, windDir, turbulence, fogDensity, skyTop, skyBottom, groundColor, shadowColor, relief, snowColor, exposure };

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = exposure;
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(col(skyBottom), fogDensity);
    const camera = new THREE.PerspectiveCamera(58, 1, 0.5, 6000);
    camera.position.set(0, 14, 60);

    // sky dome
    const sky = new THREE.Mesh(
      new THREE.SphereGeometry(3000, 32, 16),
      new THREE.ShaderMaterial({ vertexShader: SKY_VERT, fragmentShader: SKY_FRAG, side: THREE.BackSide, uniforms: { uTop: { value: col(skyTop) }, uBottom: { value: col(skyBottom) } }, depthWrite: false })
    );
    scene.add(sky);

    // lights
    scene.add(new THREE.HemisphereLight(col(skyTop), col(groundColor), 1.1));
    const sun = new THREE.DirectionalLight(0xf2f6ff, 1.0);
    sun.position.set(-200, 300, 120);
    scene.add(sun);

    // uneven snow terrain
    const terrainGeo = new THREE.PlaneGeometry(6000, 6000, 256, 256);
    terrainGeo.rotateX(-Math.PI / 2);
    const terrainMat = new THREE.ShaderMaterial({
      vertexShader: TERRAIN_VERT, fragmentShader: TERRAIN_FRAG,
      uniforms: {
        uRelief: { value: relief },
        uSnow: { value: col(groundColor) }, uShadow: { value: col(shadowColor) }, uSky: { value: col(skyTop) },
        uFogColor: { value: col(skyBottom) }, uFogDensity: { value: fogDensity },
      },
    });
    const terrain = new THREE.Mesh(terrainGeo, terrainMat);
    terrain.position.y = -18;
    scene.add(terrain);

    // cloud band
    const cc = document.createElement("canvas"); cc.width = cc.height = 256;
    const cg = cc.getContext("2d")!;
    for (let i = 0; i < 7; i++) { const x = 60 + Math.random() * 136, y = 90 + Math.random() * 76, r = 40 + Math.random() * 60; const gr = cg.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, "rgba(255,255,255,0.55)"); gr.addColorStop(1, "rgba(255,255,255,0)"); cg.fillStyle = gr; cg.beginPath(); cg.arc(x, y, r, 0, Math.PI * 2); cg.fill(); }
    const cloudTex = new THREE.CanvasTexture(cc);
    const cloudSprites: THREE.Sprite[] = [];
    for (let i = 0; i < 12; i++) {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: cloudTex, color: col(skyBottom), transparent: true, depthWrite: false, opacity: 0.3 + Math.random() * 0.3 }));
      sp.position.set((Math.random() - 0.5) * 3400, 320 + Math.random() * 320, -600 - Math.random() * 1800);
      const s = 500 + Math.random() * 700; sp.scale.set(s * 1.7, s, 1);
      (sp as any).drift = (Math.random() - 0.5) * 8;
      cloudSprites.push(sp); scene.add(sp);
    }

    // ---- GPU snow ----
    let snow: THREE.Points | undefined;
    const snowMat = new THREE.ShaderMaterial({
      vertexShader: SNOW_VERT, fragmentShader: SNOW_FRAG, transparent: true, depthWrite: false,
      uniforms: { uTime: { value: 0 }, uFall: { value: snowSpeed }, uTop: { value: 320 }, uSize: { value: snowSize }, uTurb: { value: turbulence }, uWind: { value: new THREE.Vector2() }, uSnowColor: { value: col(snowColor) } },
    });
    const buildSnow = (count: number) => {
      if (snow) { scene.remove(snow); (snow.geometry as THREE.BufferGeometry).dispose(); }
      const g = new THREE.BufferGeometry();
      const pos = new Float32Array(count * 3), seed = new Float32Array(count), size = new Float32Array(count), speed = new Float32Array(count);
      for (let i = 0; i < count; i++) {
        pos[i * 3] = (Math.random() - 0.5) * 900; pos[i * 3 + 1] = Math.random() * 320; pos[i * 3 + 2] = (Math.random() - 0.5) * 900 + 40;
        seed[i] = Math.random();
        const big = Math.random() < 0.12;
        size[i] = big ? 1.4 + Math.random() * 1.6 : 0.4 + Math.random() * 0.7;
        speed[i] = big ? 0.5 + Math.random() * 0.4 : 0.9 + Math.random() * 0.7;
      }
      g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      g.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
      g.setAttribute("aSize", new THREE.BufferAttribute(size, 1));
      g.setAttribute("aSpeed", new THREE.BufferAttribute(speed, 1));
      snow = new THREE.Points(g, snowMat); snow.frustumCulled = false; scene.add(snow);
    };
    let curCount = Math.min(40000, Math.max(0, Math.round(snowCount)));
    buildSnow(curCount);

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

      const want = Math.min(40000, Math.max(0, Math.round(P.snowCount)));
      if (want !== curCount) { curCount = want; buildSnow(curCount); }

      const wr = THREE.MathUtils.degToRad(P.windDir);
      const wind2 = new THREE.Vector2(Math.cos(wr), Math.sin(wr)).multiplyScalar(P.wind + Math.sin(t * 0.3) * P.wind * 0.4);

      const sm = sky.material as THREE.ShaderMaterial;
      sm.uniforms.uTop.value.set(P.skyTop); sm.uniforms.uBottom.value.set(P.skyBottom);
      (scene.fog as THREE.FogExp2).color.set(P.skyBottom); (scene.fog as THREE.FogExp2).density = P.fogDensity;
      terrainMat.uniforms.uRelief.value = P.relief;
      terrainMat.uniforms.uSnow.value.set(P.groundColor);
      terrainMat.uniforms.uShadow.value.set(P.shadowColor);
      terrainMat.uniforms.uSky.value.set(P.skyTop);
      terrainMat.uniforms.uFogColor.value.set(P.skyBottom);
      terrainMat.uniforms.uFogDensity.value = P.fogDensity;

      snowMat.uniforms.uTime.value = t;
      snowMat.uniforms.uFall.value = P.snowSpeed;
      snowMat.uniforms.uSize.value = P.snowSize;
      snowMat.uniforms.uTurb.value = P.turbulence;
      snowMat.uniforms.uWind.value.copy(wind2);
      snowMat.uniforms.uSnowColor.value.set(P.snowColor);

      for (const sp of cloudSprites) { sp.position.x += (sp as any).drift * dt * (0.3 + P.wind * 0.1); if (sp.position.x > 1800) sp.position.x = -1800; else if (sp.position.x < -1800) sp.position.x = 1800; (sp.material as THREE.SpriteMaterial).color.set(P.skyBottom); }

      // gentle handheld camera drift
      camera.position.y = 14 + Math.sin(t * 0.4) * 1.6;
      camera.position.x = Math.sin(t * 0.16) * 4;
      camera.rotation.z = Math.sin(t * 0.23) * 0.008;
      camera.lookAt(0, 8, -520);

      renderer.render(scene, camera);
    };
    tick();

    return () => { cancelAnimationFrame(raf); ro.disconnect(); snowMat.dispose(); terrainMat.dispose(); terrainGeo.dispose(); renderer.dispose(); };
  }, []);

  return (
    <section className="relative flex min-h-screen w-full items-center justify-center overflow-hidden" style={{ background: bg, color: fg }}>
      <canvas ref={ref} className="pointer-events-none absolute inset-0 z-0 h-full w-full" />
      <div className="relative z-10 mx-auto max-w-3xl px-6 text-center" style={{ marginBottom: "24vh" }}>
        <div className="mb-4 text-xs font-medium uppercase tracking-[0.3em]" style={{ color: accent }}>{eyebrow}</div>
        <h1 className="font-semibold leading-[1.05] tracking-tight" style={{ fontSize: "clamp(2.5rem, 7vw, 5rem)", textShadow: "0 2px 30px rgba(0,0,0,0.25)" }}>{title}</h1>
        <p className="mx-auto mt-5 max-w-xl leading-relaxed" style={{ color: `${fg}cc` }}>{subtitle}</p>
      </div>
    </section>
  );
}
