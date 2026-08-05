import { useEffect, useRef } from "react";
import * as THREE from "three";

// ── shared FBM noise (falling-water curtain foam) ──────────────────────────────
const NOISE = `
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
float noise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.0-2.0*f);
  float a=hash(i),b=hash(i+vec2(1.0,0.0)),c=hash(i+vec2(0.0,1.0)),d=hash(i+vec2(1.0,1.0));
  return mix(mix(a,b,f.x),mix(c,d,f.x),f.y); }
float fbm(vec2 p){ float v=0.0,a=0.5; for(int i=0;i<5;i++){ v+=a*noise(p); p*=2.02; a*=0.5; } return v; }`;

// ── pool water — Gerstner (reused from the project's water lib) ─────────────────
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
  vec2 w = normalize(uWind + vec2(0.001)); float amp = uWaves;
  disp += gerstner(vec4(w,               0.10*amp, 22.0), p, tang, binorm);
  disp += gerstner(vec4(w.yx*vec2(1,-1), 0.08*amp, 12.0), p, tang, binorm);
  disp += gerstner(vec4(vec2(0.7,0.4),   0.05*amp,  6.0), p, tang, binorm);
  vec3 np = p + disp;
  vN = normalize(cross(binorm, tang));
  vec4 wp = modelMatrix * vec4(np, 1.0); vW = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}`;

const WATER_FRAG = `
precision highp float;
${NOISE}
uniform float uTime; uniform vec3 uSunPos; uniform vec3 uSunColor; uniform vec3 uDeep; uniform vec3 uShallow; uniform vec3 uSky; uniform vec3 uImpact;
uniform float uFlash; uniform vec3 uFlashColor;
varying vec3 vW; varying vec3 vN;
void main(){
  vec3 N = normalize(vN);
  vec3 V = normalize(cameraPosition - vW);
  vec3 L = normalize(uSunPos - vW);
  float fres = pow(1.0 - max(dot(N,V),0.0), 5.0);
  vec3 R = reflect(-V, N);
  float sd = max(dot(R, L), 0.0);
  float glint = pow(sd, 800.0) * 10.0 + pow(sd, 60.0) * 1.4;
  float caust = fbm(vW.xz * 0.5 + uTime * 0.4);
  caust = pow(caust, 3.0) * 0.5;
  vec3 c = mix(uDeep, uShallow, clamp(fres*1.4 + caust, 0.0, 1.0));
  c += uSky * fres * 0.5;
  c += uSunColor * glint;
  c += uSunColor * caust * 0.4;
  float dImp = distance(vW.xz, uImpact.xz);
  float foam = smoothstep(9.0, 2.0, dImp) * (0.5 + 0.5*fbm(vW.xz*1.2 + uTime*1.5));
  c = mix(c, vec3(0.95,0.98,1.0), clamp(foam,0.0,0.8));
  c += uFlashColor * uFlash * (0.3 + fres*0.8);
  gl_FragColor = vec4(c, 1.0);
}`;

// ── falling water curtain (flows top → bottom) ─────────────────────────────────
const FALL_VERT = `
uniform float uTime; varying vec2 vUv; varying vec3 vW;
void main(){ vUv = uv; vec3 p = position;
  p.x += sin(p.y*0.5 + uTime*2.0)*0.10*(1.0-uv.y);
  vec4 wp = modelMatrix * vec4(p,1.0); vW = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp; }`;
const FALL_FRAG = `
precision highp float;
${NOISE}
uniform float uTime; uniform vec3 uWater; uniform float uFlow;
varying vec2 vUv; varying vec3 vW;
void main(){
  float y = vUv.y;                                   // 0 = bottom (impact), 1 = top (lip)
  // streaks scroll DOWN the sheet
  float streak  = fbm(vec2(vUv.x*14.0, vUv.y*7.0 + uTime*uFlow));
  float streak2 = fbm(vec2(vUv.x*30.0, vUv.y*12.0 + uTime*uFlow*1.7));
  float foam = smoothstep(0.35,0.9, streak*0.6+streak2*0.4);
  vec3 col = mix(uWater, vec3(1.0), foam*0.9);
  col = mix(col, vec3(1.0), smoothstep(0.14,0.0,y)*0.95);   // heavy foam at the base impact
  col += vec3(1.0)*smoothstep(0.97,1.0,y)*0.4;              // bright lip at the top
  float edge = smoothstep(0.0,0.10,vUv.x)*smoothstep(1.0,0.90,vUv.x);
  float alpha = (0.6 + foam*0.4) * edge;
  gl_FragColor = vec4(col, alpha);
}`;

const SKY_VERT = `varying vec3 vDir; void main(){ vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`;
const SKY_FRAG = `precision highp float; uniform vec3 uTop; uniform vec3 uHor; uniform vec3 uSunColor; uniform vec3 uSunDir; uniform float uSunVis; uniform float uFlash; uniform vec3 uFlashColor;
varying vec3 vDir;
void main(){ vec3 d = normalize(vDir); float h = clamp(d.y*0.5+0.5,0.0,1.0);
  vec3 c = mix(uHor, uTop, pow(h,0.75));
  float sd = max(dot(d, normalize(uSunDir)),0.0);
  c += uSunColor * pow(sd, 220.0) * 3.0 * uSunVis;
  c += uSunColor * pow(sd, 8.0) * 0.35 * uSunVis;
  c += uFlashColor * uFlash * 0.5;
  gl_FragColor = vec4(c,1.0); }`;

const SPRAY_VERT = `uniform float uSize; attribute float aLife; varying float vLife;
void main(){ vLife = aLife; vec4 mv = modelViewMatrix * vec4(position,1.0); gl_Position = projectionMatrix * mv; gl_PointSize = uSize * (0.4+aLife) * (300.0/max(-mv.z,1.0)); }`;
const SPRAY_FRAG = `precision highp float; uniform vec3 uColor; varying float vLife;
void main(){ vec2 c = gl_PointCoord-0.5; float d=length(c); if(d>0.5) discard;
  gl_FragColor = vec4(uColor, smoothstep(0.5,0.0,d)*vLife); }`;

// ── rain (reused technique from PondReflect) ──────────────────────────────────
const RAIN_VERT = `
uniform float uTime; uniform float uFall; uniform float uTop; uniform vec2 uWind;
attribute float aSeed;
void main(){ vec3 p = position; float span = uTop * 2.0;
  float fall = mod(uTime * uFall + aSeed * span, span);
  p.y = uTop - fall;
  p.x += uWind.x * (uTop - p.y) * 0.02; p.z += uWind.y * (uTop - p.y) * 0.02;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = 2.4 * (300.0 / max(-mv.z, 1.0)); }`;
const RAIN_FRAG = `precision highp float; uniform float uFlash; uniform vec3 uColor; uniform float uOpacity;
void main(){ vec2 c = gl_PointCoord - 0.5; float d = length(vec2(c.x*3.0, c.y*0.5)); if(d>0.5) discard;
  gl_FragColor = vec4(uColor + uFlash*0.6, (uOpacity + uFlash*0.5) * smoothstep(0.5,0.0,d)); }`;

type Weather = "sunny" | "cloudy" | "rain" | "storm";
const WCFG: Record<Weather, { top: string; hor: string; sun: number; sunVis: number; rain: number; fog: number; hemi: number; thunder: boolean; exposure: number }> = {
  sunny: { top: "#8fb8d6", hor: "#dfeaf2", sun: 2.6, sunVis: 1, rain: 0, fog: 0.010, hemi: 0.95, thunder: false, exposure: 1.05 },
  cloudy: { top: "#9aa9b6", hor: "#c6d0d8", sun: 1.0, sunVis: 0.25, rain: 0, fog: 0.016, hemi: 0.75, thunder: false, exposure: 0.98 },
  rain: { top: "#6b7883", hor: "#8b96a0", sun: 0.6, sunVis: 0.1, rain: 1, fog: 0.022, hemi: 0.6, thunder: false, exposure: 0.92 },
  storm: { top: "#262b33", hor: "#363c44", sun: 0.35, sunVis: 0, rain: 1.7, fog: 0.03, hemi: 0.42, thunder: true, exposure: 0.9 },
};

interface WaterfallSceneProps {
  eyebrow?: string; title?: string; subtitle?: string;
  weather?: Weather;
  flow?: number; spray?: number; mist?: number; fireflies?: number; waves?: number;
  sunX?: number; sunY?: number; sunColor?: string; waterColor?: string; exposure?: number;
  accent?: string; bg?: string; fg?: string;
}
const col = (hex: string) => new THREE.Color(hex);

/** Cinematic waterfall (WebGL): a top→bottom foam curtain crashing on scattered
 *  wet rocks below a craggy rock mountain, a Gerstner-wave pool (reused water lib)
 *  glinting the sun, spray/mist, optional fireflies, and switchable weather
 *  (sunny / cloudy / rain / thunderstorm with lightning). */
export default function WaterfallScene({
  eyebrow = "Wild Places",
  title = "Where the river falls.",
  subtitle = "Water tips over the cliff, shatters white on the rocks, and settles into a pool that catches the light.",
  weather = "sunny",
  flow = 1, spray = 1, mist = 1, fireflies = 0, waves = 1,
  sunX = 78, sunY = 30, sunColor = "#fff4d6", waterColor = "#22506b", exposure = 1.05,
  accent = "#bfe6ff", bg = "#8fb8d6", fg = "#ffffff",
}: WaterfallSceneProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const params = useRef<any>({});
  params.current = { weather, flow, spray, mist, fireflies, waves, sunX, sunY, sunColor, waterColor, exposure, bg };

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const scene = new THREE.Scene();
    scene.background = col(bg);
    scene.fog = new THREE.FogExp2(col(bg), 0.012);
    const camera = new THREE.PerspectiveCamera(52, 1, 0.1, 2000);
    camera.position.set(0, 10, 26);

    const IMPACT = new THREE.Vector3(0, 0.6, -9);
    const flashCol = col("#e8f0ff");

    const sunDir = new THREE.Vector3(), sunPos = new THREE.Vector3();
    const setSun = () => {
      const P = params.current;
      const az = THREE.MathUtils.degToRad((P.sunX / 100 - 0.5) * 150);
      const el = THREE.MathUtils.degToRad(THREE.MathUtils.lerp(60, 8, P.sunY / 100));
      sunDir.set(Math.cos(el) * Math.sin(az), Math.sin(el), -Math.cos(el) * Math.cos(az)).normalize();
      sunPos.copy(sunDir).multiplyScalar(400);
    };
    setSun();

    // sky dome
    const skyMat = new THREE.ShaderMaterial({ vertexShader: SKY_VERT, fragmentShader: SKY_FRAG, side: THREE.BackSide, depthWrite: false, uniforms: { uTop: { value: col(bg) }, uHor: { value: col("#dfeaf2") }, uSunColor: { value: col(sunColor) }, uSunDir: { value: sunDir }, uSunVis: { value: 1 }, uFlash: { value: 0 }, uFlashColor: { value: flashCol } } });
    scene.add(new THREE.Mesh(new THREE.SphereGeometry(900, 32, 16), skyMat));

    // lights
    const hemi = new THREE.HemisphereLight(0xdfeefc, 0x2a3a30, 0.95);
    scene.add(hemi);
    const sun = new THREE.DirectionalLight(col(sunColor), 2.6);
    sun.position.copy(sunPos); sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024); sun.shadow.camera.near = 1; sun.shadow.camera.far = 240;
    const sc = sun.shadow.camera as THREE.OrthographicCamera; sc.left = -50; sc.right = 50; sc.top = 50; sc.bottom = -50;
    scene.add(sun);
    const flashLight = new THREE.PointLight(flashCol, 0, 400); flashLight.position.set(0, 60, 20); scene.add(flashLight);

    // sun disc + halo
    const sunMesh = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 24), new THREE.MeshBasicMaterial({ color: col(sunColor) }));
    scene.add(sunMesh);
    const hc = document.createElement("canvas"); hc.width = hc.height = 128; const hg = hc.getContext("2d")!;
    const grd = hg.createRadialGradient(64, 64, 0, 64, 64, 64); grd.addColorStop(0, "rgba(255,255,255,0.95)"); grd.addColorStop(0.3, "rgba(255,244,214,0.5)"); grd.addColorStop(1, "rgba(255,244,214,0)");
    hg.fillStyle = grd; hg.fillRect(0, 0, 128, 128);
    const haloTex = new THREE.CanvasTexture(hc);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex, color: col(sunColor), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    scene.add(halo);
    const rays: THREE.Sprite[] = [];
    for (let i = 0; i < 3; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex, color: col(sunColor), transparent: true, opacity: 0.12, blending: THREE.AdditiveBlending, depthWrite: false })); rays.push(s); scene.add(s); }

    // ── procedural rock roughness bump texture (referenced from FireWallScene) ──
    const bc = document.createElement("canvas"); bc.width = bc.height = 256; const bx = bc.getContext("2d")!;
    const img = bx.createImageData(256, 256);
    for (let i = 0; i < img.data.length; i += 4) { const v = 90 + Math.floor(Math.random() * 130); img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255; }
    bx.putImageData(img, 0, 0);
    // a few darker crevice streaks
    bx.strokeStyle = "rgba(30,30,30,0.6)"; bx.lineWidth = 2;
    for (let i = 0; i < 40; i++) { bx.beginPath(); bx.moveTo(Math.random() * 256, Math.random() * 256); bx.lineTo(Math.random() * 256, Math.random() * 256); bx.stroke(); }
    const rockBump = new THREE.CanvasTexture(bc); rockBump.wrapS = rockBump.wrapT = THREE.RepeatWrapping; rockBump.repeat.set(3, 3);

    // displaced-icosahedron rock with rough bump-mapped wet material
    const mkRock = (r: number, detail: number, wet: number, moss: number, craggy: number, bumpScale = 0.5) => {
      const g = new THREE.IcosahedronGeometry(r, detail);
      const pos = g.attributes.position as THREE.BufferAttribute; const v = new THREE.Vector3();
      for (let i = 0; i < pos.count; i++) {
        v.fromBufferAttribute(pos, i);
        const n = Math.sin(v.x * 2.1) * Math.cos(v.y * 1.7) * Math.sin(v.z * 1.9);
        const bump = (0.18 * n + 0.12 * Math.sin(v.x * 5.0 + v.z * 4.0) + 0.08 * Math.sin(v.y * 9.0)) * craggy;
        v.multiplyScalar(1 + bump); pos.setXYZ(i, v.x, v.y, v.z);
      }
      g.computeVertexNormals();
      const m = new THREE.MeshStandardMaterial({ color: col("#4b4742").lerp(col("#3a5236"), moss), roughness: 0.98 - wet * 0.45, metalness: 0.0, bumpMap: rockBump, bumpScale, envMapIntensity: 0.5 });
      const mesh = new THREE.Mesh(g, m); mesh.castShadow = true; mesh.receiveShadow = true; return mesh;
    };

    // ── tall rock walls flanking the waterfall left & right (same height as the falls) ──
    // the falls span y≈0→26 at z=-10; these columns rise the full height on each side.
    const sideRocks = new THREE.Group();
    const buildColumn = (side: number) => {
      const baseX = side * 9;
      [3, 8, 13, 18, 23].forEach((y) => {
        const r = 3.4 + Math.random() * 1.3;
        const rk = mkRock(r, 3, 0.5, 0.25, 0.95, 0.5);
        // set BEHIND the water sheet (z=-10) so the falls stay unobstructed in front
        rk.position.set(baseX + (Math.random() - 0.5) * 1.4, y, -13 - Math.random() * 1.8);
        rk.scale.set(1.1, 1.35, 1.0);
        rk.rotation.set(Math.random(), Math.random(), Math.random());
        sideRocks.add(rk);
      });
    };
    buildColumn(-1); buildColumn(1);
    scene.add(sideRocks);

    // ── rocks: a splash cluster at the base + a few lining the little stream ──
    const rockGroup = new THREE.Group();
    for (let i = 0; i < 5; i++) { const rk = mkRock(1.1 + Math.random() * 1.4, 3, 0.9, 0.35, 1); rk.position.set(IMPACT.x + (Math.random() - 0.5) * 5, -0.2 + Math.random() * 0.7, IMPACT.z + (Math.random() - 0.5) * 2.5); rk.rotation.set(Math.random(), Math.random(), Math.random()); rockGroup.add(rk); }
    // banks of the stream path (random positions ALONG the path only)
    for (let i = 0; i < 10; i++) {
      const rk = mkRock(0.8 + Math.random() * 1.6, 3, 0.55, 0.3, 1);
      const z = -7 + Math.random() * 30, side = i % 2 ? 1 : -1;
      rk.position.set(side * (7.5 + Math.random() * 2), -0.3 + Math.random() * 0.6, z);
      rk.rotation.set(Math.random(), Math.random(), Math.random()); rockGroup.add(rk);
    }
    scene.add(rockGroup);

    // ── falling water curtain: top of the mountain ledge → the stream ──
    const fallMat = new THREE.ShaderMaterial({ vertexShader: FALL_VERT, fragmentShader: FALL_FRAG, transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uTime: { value: 0 }, uWater: { value: col(waterColor) }, uFlow: { value: flow } } });
    const fallGeo = new THREE.PlaneGeometry(13, 26, 16, 44);
    const fall = new THREE.Mesh(fallGeo, fallMat); fall.position.set(0, 13, -10); scene.add(fall);
    const fall2 = new THREE.Mesh(new THREE.PlaneGeometry(9, 26, 12, 44), fallMat); fall2.position.set(0, 13, -9.6); fall2.scale.x = 0.7; scene.add(fall2);

    // ── small stream flowing from the fall base toward the viewer (reused water lib) ──
    const poolGeo = new THREE.PlaneGeometry(14, 46, 40, 150); poolGeo.rotateX(-Math.PI / 2);
    const poolMat = new THREE.ShaderMaterial({ vertexShader: WATER_VERT, fragmentShader: WATER_FRAG, uniforms: {
      uTime: { value: 0 }, uWaves: { value: waves }, uWind: { value: new THREE.Vector2(0.1, 1.0) },
      uSunPos: { value: sunPos }, uSunColor: { value: col(sunColor) }, uDeep: { value: col(waterColor) }, uShallow: { value: col(waterColor).lerp(col("#bfe6ff"), 0.5) }, uSky: { value: col(bg) }, uImpact: { value: IMPACT }, uFlash: { value: 0 }, uFlashColor: { value: flashCol },
    } });
    const pool = new THREE.Mesh(poolGeo, poolMat); pool.position.set(0, -0.3, 6); scene.add(pool);

    // ── spray / splash ──
    const SPRAY = 1200;
    const sg = new THREE.BufferGeometry();
    const sp = new Float32Array(SPRAY * 3), sl = new Float32Array(SPRAY), sv = new Float32Array(SPRAY * 3);
    const spawnSpray = (i: number) => {
      sp[i * 3] = IMPACT.x + (Math.random() - 0.5) * 11; sp[i * 3 + 1] = IMPACT.y + Math.random() * 0.5; sp[i * 3 + 2] = IMPACT.z + (Math.random() - 0.5) * 3;
      sv[i * 3] = (Math.random() - 0.5) * 9; sv[i * 3 + 1] = 4 + Math.random() * 9; sv[i * 3 + 2] = (Math.random() - 0.5) * 6 + 2;
      sl[i] = 0.5 + Math.random() * 0.8;
    };
    for (let i = 0; i < SPRAY; i++) { spawnSpray(i); sp[i * 3 + 1] = Math.random() * 8; }
    sg.setAttribute("position", new THREE.BufferAttribute(sp, 3)); sg.setAttribute("aLife", new THREE.BufferAttribute(sl, 1));
    const sprayMat = new THREE.ShaderMaterial({ vertexShader: SPRAY_VERT, fragmentShader: SPRAY_FRAG, transparent: true, depthWrite: false, uniforms: { uSize: { value: 7 }, uColor: { value: col("#eaf6ff") } } });
    const sprayPts = new THREE.Points(sg, sprayMat); sprayPts.frustumCulled = false; scene.add(sprayPts);

    // ── mist ──
    const MIST = 260;
    const mg = new THREE.BufferGeometry();
    const mp = new Float32Array(MIST * 3), mlife = new Float32Array(MIST);
    const spawnMist = (i: number) => { mp[i * 3] = IMPACT.x + (Math.random() - 0.5) * 12; mp[i * 3 + 1] = IMPACT.y + Math.random() * 3; mp[i * 3 + 2] = IMPACT.z + (Math.random() - 0.5) * 6; mlife[i] = Math.random(); };
    for (let i = 0; i < MIST; i++) spawnMist(i);
    mg.setAttribute("position", new THREE.BufferAttribute(mp, 3)); mg.setAttribute("aLife", new THREE.BufferAttribute(mlife, 1));
    const mistMat = new THREE.PointsMaterial({ map: haloTex, color: col("#eef6ff"), size: 9, transparent: true, opacity: 0.1, depthWrite: false, blending: THREE.AdditiveBlending });
    const mistPts = new THREE.Points(mg, mistMat); mistPts.frustumCulled = false; scene.add(mistPts);

    // ── rain (built once, driven by weather) ──
    const RAIN = 2600;
    const rg = new THREE.BufferGeometry();
    const rpos = new Float32Array(RAIN * 3), rseed = new Float32Array(RAIN);
    for (let i = 0; i < RAIN; i++) { rpos[i * 3] = (Math.random() - 0.5) * 120; rpos[i * 3 + 1] = Math.random() * 80; rpos[i * 3 + 2] = (Math.random() - 0.5) * 120 + 10; rseed[i] = Math.random(); }
    rg.setAttribute("position", new THREE.BufferAttribute(rpos, 3)); rg.setAttribute("aSeed", new THREE.BufferAttribute(rseed, 1));
    const rainMat = new THREE.ShaderMaterial({ vertexShader: RAIN_VERT, fragmentShader: RAIN_FRAG, transparent: true, depthWrite: false, uniforms: { uTime: { value: 0 }, uFall: { value: 90 }, uTop: { value: 80 }, uWind: { value: new THREE.Vector2(0.5, 0.3) }, uFlash: { value: 0 }, uColor: { value: new THREE.Color(0.7, 0.76, 0.85) }, uOpacity: { value: 0.28 } } });
    const rainPts = new THREE.Points(rg, rainMat); rainPts.frustumCulled = false; scene.add(rainPts);

    // ── fireflies (jugnu) — small, off by default ──
    const FF = 160;
    const fg = new THREE.BufferGeometry();
    const fp = new Float32Array(FF * 3), fseed = new Float32Array(FF), ffl = new Float32Array(FF);
    for (let i = 0; i < FF; i++) { fp[i * 3] = (Math.random() - 0.5) * 40; fp[i * 3 + 1] = 0.5 + Math.random() * 10; fp[i * 3 + 2] = (Math.random() - 0.5) * 24 + 2; fseed[i] = Math.random() * 6.28; }
    fg.setAttribute("position", new THREE.BufferAttribute(fp, 3)); fg.setAttribute("aLife", new THREE.BufferAttribute(ffl, 1));
    const ffMat = new THREE.ShaderMaterial({ vertexShader: SPRAY_VERT, fragmentShader: SPRAY_FRAG, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uSize: { value: 2.4 }, uColor: { value: col("#eaff9a") } } });
    const ffPts = new THREE.Points(fg, ffMat); ffPts.frustumCulled = false; scene.add(ffPts);
    const ffLife = fg.attributes.aLife as THREE.BufferAttribute;

    // ── grass billboards ──
    const gc = document.createElement("canvas"); gc.width = 64; gc.height = 64; const gx2 = gc.getContext("2d")!;
    for (let i = 0; i < 18; i++) { gx2.strokeStyle = "rgba(" + (60 + Math.random() * 40) + "," + (120 + Math.random() * 90) + ",60,0.9)"; gx2.lineWidth = 1.5; gx2.beginPath(); const bx2 = 8 + Math.random() * 48; gx2.moveTo(bx2, 64); gx2.quadraticCurveTo(bx2 + (Math.random() - 0.5) * 20, 30, bx2 + (Math.random() - 0.5) * 30, 4); gx2.stroke(); }
    const grassTex = new THREE.CanvasTexture(gc);
    const grass = new THREE.InstancedMesh(new THREE.PlaneGeometry(2.4, 2.4), new THREE.MeshBasicMaterial({ map: grassTex, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide, depthWrite: false }), 120);
    const dm = new THREE.Object3D();
    for (let i = 0; i < 120; i++) { const side = i % 2 ? 1 : -1; const z = -8 + Math.random() * 34; dm.position.set(side * (7.5 + Math.random() * 6), 0.4, z); dm.rotation.y = Math.random() * Math.PI; dm.scale.setScalar(0.6 + Math.random() * 0.9); dm.updateMatrix(); grass.setMatrixAt(i, dm.matrix); }
    scene.add(grass);

    const resize = () => { const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const clock = new THREE.Clock();
    let raf = 0;
    let flash = 0, sinceStrike = 0, nextStrike = 3;
    const sky = new THREE.Color();
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, clock.getDelta());
      const t = clock.elapsedTime;
      const P = params.current;
      const wc = WCFG[(P.weather as Weather)] || WCFG.sunny;
      renderer.toneMappingExposure = P.exposure * wc.exposure;
      setSun();

      // lightning (storm only)
      if (wc.thunder) {
        sinceStrike += dt;
        if (sinceStrike >= nextStrike) { flash = 0.7 + Math.random() * 0.3; sinceStrike = 0; nextStrike = 1.6 + Math.random() * 3.5; }
      }
      flash = Math.max(0, flash - dt * 2.6);
      flashLight.intensity = flash * 6;

      // sky / weather blend
      sky.copy(col(P.weather === "sunny" ? P.bg : wc.top)).lerp(flashCol, flash * 0.5);
      (scene.background as THREE.Color).copy(sky); (scene.fog as THREE.FogExp2).color.copy(sky); (scene.fog as THREE.FogExp2).density = wc.fog;
      skyMat.uniforms.uTop.value.copy(sky); skyMat.uniforms.uHor.value.set(wc.hor); skyMat.uniforms.uSunColor.value.set(P.sunColor); skyMat.uniforms.uSunVis.value = wc.sunVis; skyMat.uniforms.uFlash.value = flash;
      hemi.intensity = wc.hemi + flash * 0.8;
      sun.intensity = wc.sun; sun.position.copy(sunPos); sun.color.set(P.sunColor);

      const sv2 = wc.sunVis;
      sunMesh.visible = halo.visible = sv2 > 0.05;
      rays.forEach((s) => (s.visible = sv2 > 0.05));
      sunMesh.position.copy(sunPos); sunMesh.scale.setScalar(14); (sunMesh.material as THREE.MeshBasicMaterial).color.set(P.sunColor);
      halo.position.copy(sunPos); halo.scale.setScalar(120); (halo.material as THREE.SpriteMaterial).color.set(P.sunColor); (halo.material as THREE.SpriteMaterial).opacity = sv2;
      rays.forEach((s, i) => { s.position.copy(sunPos).multiplyScalar(0.5 + i * 0.12); s.scale.setScalar(200 + i * 90); (s.material as THREE.SpriteMaterial).opacity = (0.05 + 0.05 * P.mist) * sv2; });

      fallMat.uniforms.uTime.value = t; fallMat.uniforms.uFlow.value = P.flow; fallMat.uniforms.uWater.value.set(P.waterColor);
      poolMat.uniforms.uTime.value = t; poolMat.uniforms.uWaves.value = P.waves; poolMat.uniforms.uSunColor.value.set(P.sunColor); poolMat.uniforms.uDeep.value.set(P.waterColor); poolMat.uniforms.uSky.value.copy(sky); poolMat.uniforms.uFlash.value = flash;

      // rain
      const rainOn = wc.rain > 0;
      rainPts.visible = rainOn;
      if (rainOn) { rainMat.uniforms.uTime.value = t; rainMat.uniforms.uFlash.value = flash; rainMat.uniforms.uOpacity.value = 0.18 * wc.rain; rainMat.uniforms.uFall.value = 90 * wc.rain; }

      // spray
      const nSpray = Math.round(SPRAY * Math.min(1, P.spray));
      for (let i = 0; i < SPRAY; i++) {
        if (i >= nSpray) { sl[i] = 0; continue; }
        sv[i * 3 + 1] -= 15 * dt;
        sp[i * 3] += sv[i * 3] * dt; sp[i * 3 + 1] += sv[i * 3 + 1] * dt; sp[i * 3 + 2] += sv[i * 3 + 2] * dt;
        sl[i] -= dt * 0.5;
        if (sl[i] <= 0 || sp[i * 3 + 1] < -0.6) spawnSpray(i);
      }
      sg.attributes.position.needsUpdate = true; sg.attributes.aLife.needsUpdate = true;

      // mist
      for (let i = 0; i < MIST; i++) { mp[i * 3 + 1] += (0.4 + mlife[i] * 0.6) * dt; mp[i * 3] += Math.sin(t * 0.5 + i) * dt * 0.2; mlife[i] += dt * 0.15; if (mp[i * 3 + 1] > IMPACT.y + 10) spawnMist(i); }
      mg.attributes.position.needsUpdate = true; (mistPts.material as THREE.PointsMaterial).opacity = (0.06 + 0.14 * P.mist);

      // fireflies
      const nFF = Math.round(Math.min(FF, P.fireflies));
      ffPts.visible = nFF > 0;
      for (let i = 0; i < FF; i++) {
        if (i >= nFF) { (ffLife.array as Float32Array)[i] = 0; continue; }
        fp[i * 3] += Math.sin(t * 0.6 + fseed[i]) * dt * 0.6;
        fp[i * 3 + 1] += Math.cos(t * 0.5 + fseed[i] * 1.7) * dt * 0.5;
        fp[i * 3 + 2] += Math.sin(t * 0.4 + fseed[i] * 2.3) * dt * 0.5;
        (ffLife.array as Float32Array)[i] = 0.3 + 0.7 * Math.abs(Math.sin(t * 1.6 + fseed[i] * 3.0));
      }
      fg.attributes.position.needsUpdate = true; ffLife.needsUpdate = true;

      // gentle front-on view of the falls
      camera.position.x = Math.sin(t * 0.08) * 1.6;
      camera.position.y = 10 + Math.sin(t * 0.22) * 0.5;
      camera.lookAt(0, 11, -10);
      renderer.render(scene, camera);
    };
    tick();

    return () => { cancelAnimationFrame(raf); ro.disconnect(); poolGeo.dispose(); poolMat.dispose(); fallGeo.dispose(); fallMat.dispose(); sg.dispose(); sprayMat.dispose(); mg.dispose(); rg.dispose(); rainMat.dispose(); fg.dispose(); ffMat.dispose(); rockBump.dispose(); renderer.dispose(); };
  }, []);

  return (
    <section className="relative flex min-h-screen w-full items-center justify-center overflow-hidden" style={{ background: bg, color: fg }}>
      <canvas ref={ref} className="pointer-events-none absolute inset-0 z-0 h-full w-full" />
      <div className="relative z-10 mx-auto max-w-2xl px-6 text-center" style={{ marginBottom: "26vh" }}>
        <div className="mb-4 text-xs font-medium uppercase tracking-[0.3em]" style={{ color: accent }}>{eyebrow}</div>
        <h2 className="font-semibold leading-[1.06] tracking-tight" style={{ fontSize: "clamp(2.25rem, 6vw, 4.5rem)", textShadow: `0 0 40px ${accent}66` }}>{title}</h2>
        <p className="mx-auto mt-5 max-w-lg leading-relaxed" style={{ color: `${fg}cc` }}>{subtitle}</p>
      </div>
    </section>
  );
}
