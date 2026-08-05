import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

const NOISE = `
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
float noise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.0-2.0*f);
  float a=hash(i),b=hash(i+vec2(1.0,0.0)),c=hash(i+vec2(0.0,1.0)),d=hash(i+vec2(1.0,1.0));
  return mix(mix(a,b,f.x),mix(c,d,f.x),f.y); }
float fbm(vec2 p){ float v=0.0,a=0.5; for(int i=0;i<5;i++){ v+=a*noise(p); p*=2.03; a*=0.5; } return v; }`;

const VERT = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

const SCENE_FRAG = `
precision highp float;
${NOISE}
uniform vec2 uRes; uniform float uTime; uniform vec2 uMouse;
uniform float uBlink; uniform float uRot; uniform float uGlow; uniform int uVariant; uniform int uTheme; uniform float uFlash;
uniform vec3 uIris; uniform vec3 uGlowColor; uniform vec3 uBg; uniform float uGap;
varying vec2 vUv;

mat2 rot(float a){ float s=sin(a),c=cos(a); return mat2(c,-s,s,c); }

float pattern(vec2 rp, float r, int v){
  float ink = smoothstep(0.014,0.0, abs(r-0.20));           // central ring
  if(v==0){
    for(int i=0;i<3;i++){
      float a = radians(float(i)*120.0);
      vec2 dir = vec2(cos(a),sin(a));
      float head = smoothstep(0.066,0.052, length(rp - dir*0.30));
      vec2 q = rp - dir*0.205; q = rot(-a - 1.9)*q; q.x *= 2.7;
      float tail = smoothstep(0.052,0.04, length(q));
      ink = max(ink, max(head, tail));
    }
    ink = max(ink, smoothstep(0.10,0.088, r));
  } else if(v==1){
    float blade = sin(3.0*atan(rp.y,rp.x) + r*7.0);
    ink = max(ink, smoothstep(0.55,0.82, blade)*smoothstep(0.32,0.30,r)*smoothstep(0.085,0.095,r));
    ink = max(ink, smoothstep(0.09,0.076, r));
  } else if(v==2){
    ink = max(ink, smoothstep(0.18,0.155, r));
    float flame = fbm(rp*6.0 + uTime*0.8);
    ink = max(ink, smoothstep(0.32,0.28,r)*smoothstep(0.22,0.25,r)*step(0.5,flame));
  } else {
    ink = max(ink, smoothstep(0.02,0.0, abs(sin(r*44.0)))*smoothstep(0.40,0.38,r));
    for(int i=0;i<6;i++){ float a=radians(float(i)*60.0); ink = max(ink, smoothstep(0.04,0.026, length(rp-vec2(cos(a),sin(a))*0.25))); }
    ink = max(ink, smoothstep(0.07,0.056, r));
  }
  return clamp(ink,0.0,1.0);
}

// realistic-ish eye. returns rgb + eyelid mask; frame = soft socket shadow band
vec4 eyeAt(vec2 q, float inner, out float frame){
  float W=1.05, H=0.58;
  float xn = clamp(q.x/W,-1.0,1.0);
  float arch = 1.0 - xn*xn;
  float yUp = H*arch, yLo = -H*0.70*arch;
  yUp = mix(yUp, yLo+0.004, clamp(uBlink,0.0,1.0));
  float inUp = smoothstep(0.012,0.0, q.y - yUp);
  float inLo = smoothstep(0.012,0.0, yLo - q.y);
  float mask = inUp*inLo*step(abs(q.x),W);
  float sd = max(q.y-yUp, max(yLo-q.y, abs(q.x)-W));       // signed dist outside
  frame = smoothstep(0.34,0.0, sd) * (1.0-mask);

  vec2 iCtr = uMouse*0.22;
  vec2 ip = q - iCtr; float r0=length(ip); ip *= 1.0 + r0*r0*0.15;
  float r = length(ip); float R=0.5;

  // eyeball sphere shading + off-white sclera
  vec3 sclera = vec3(0.86,0.85,0.82);
  sclera *= 0.82 + 0.18*smoothstep(1.0,0.0,length(q));
  sclera += vec3(0.34,0.05,0.05)*pow(smoothstep(0.42,0.95,length(q)),1.5)*(0.35+fbm(q*20.0)*0.9); // fine veins
  float lidShadow = 1.0 - smoothstep(yUp-0.42, yUp-0.05, q.y);   // dark under upper lid
  sclera *= mix(1.0, 0.5, lidShadow);
  sclera *= mix(0.85,1.0, smoothstep(yLo, yLo+0.28, q.y));
  vec3 eye = sclera;

  if(r < R+0.03){
    vec2 rp = rot(uRot)*ip;
    float radial = pow(clamp(1.0-r/R,0.0,1.0),1.6);
    float fibers = 0.5+0.5*sin(atan(rp.y,rp.x)*120.0 + r*36.0);
    float fibers2 = fbm(vec2(atan(rp.y,rp.x)*6.0, r*10.0));
    vec3 base = uVariant==2 ? uIris*0.22 : uIris;
    vec3 irisCol = base * (0.22 + 0.78*radial);
    irisCol *= 0.80 + 0.32*fibers*radial + 0.12*fibers2;
    irisCol *= mix(1.0,0.10, smoothstep(R-0.09,R,r));       // soft dark limbal ring
    irisCol += base*0.10*smoothstep(0.16,0.0,abs(r-0.30));  // inner brightening
    if(uVariant==2){ irisCol += uGlowColor*smoothstep(0.02,0.0,abs(sin(r*46.0)))*0.7; }
    float ink = pattern(rp, r, uVariant);
    irisCol = mix(irisCol, vec3(0.008), ink);
    // ambient occlusion where iris meets sclera
    irisCol *= mix(0.6,1.0, smoothstep(R,R-0.05,r));
    float irisMask = smoothstep(R+0.012, R-0.012, r);
    eye = mix(eye, irisCol, irisMask);
  }

  // caruncle (tear duct) at inner corner
  float car = smoothstep(0.13,0.0, length(q - vec2(inner*(W-0.14), -0.03)));
  eye = mix(eye, vec3(0.5,0.28,0.30), car*0.6);

  // glossy corneal reflections
  vec2 light = vec2(-0.16,0.22) + iCtr*0.4;
  eye += vec3(1.0)*smoothstep(0.045,0.0, length(q-light))*1.0;                 // sharp catchlight
  eye += vec3(0.9,0.95,1.0)*smoothstep(0.18,0.0, length(q-light))*0.18;        // broad soft gloss
  eye += vec3(0.8,0.86,1.0)*smoothstep(0.028,0.0, abs(q.y-(yLo+0.035)))*0.16;  // wet lower rim

  // eyeliner rim + lash hint along the lids (inside mask)
  float rimU = smoothstep(0.022,0.0, abs(q.y-yUp))*step(abs(q.x),W*0.97);
  float rimL = smoothstep(0.016,0.0, abs(q.y-yLo))*step(abs(q.x),W*0.9);
  eye = mix(eye, vec3(0.02), max(rimU*0.9, rimL*0.5));

  return vec4(eye, mask);
}

void main(){
  vec2 p = (vUv*2.0-1.0);
  p.x *= uRes.x/uRes.y;

  vec3 col;
  if(uTheme==1){
    // ── thunder / storm ──
    float clouds = fbm(p*1.4 + vec2(uTime*0.05, -uTime*0.03));
    col = mix(vec3(0.006,0.007,0.012), vec3(0.05,0.06,0.09), clouds);
    col += vec3(0.55,0.68,1.0) * uFlash * (0.25 + clouds*0.9);   // lightning lights the clouds
    col += vec3(0.7,0.8,1.0) * uFlash * pow(max(0.0, 0.6-abs(p.x)),2.0) * 0.4;
  } else {
    // ── red chakra wind ──
    vec2 w = p*1.4;
    float warp = fbm(w*1.3 + vec2(uTime*0.25,-uTime*0.5));
    float f = fbm(w*1.6 + warp*1.6 + vec2(-uTime*0.6,uTime*0.2));
    float streak = 0.5+0.5*sin(p.y*22.0 + f*10.0 - uTime*3.0);
    col = uBg;
    col += vec3(0.55,0.05,0.03)*pow(smoothstep(0.35,0.95,f),1.6);
    col += vec3(0.9,0.15,0.05)*pow(streak,4.0)*smoothstep(0.4,0.9,f)*0.6;
    col += vec3(1.0,0.3,0.1)*pow(max(0.0,f-0.75),2.0)*3.0;
  }

  vec2 cL = vec2(-uGap, 0.02), cR = vec2(uGap, 0.02);
  float frL, frR;
  vec4 L = eyeAt((p - cL)*1.9, 1.0, frL);
  vec4 R = eyeAt((p - cR)*1.9, -1.0, frR);
  col *= mix(1.0, 0.32, clamp(frL+frR,0.0,1.0));      // socket shadow
  col = mix(col, L.rgb, L.a);
  col = mix(col, R.rgb, R.a);

  float aura = smoothstep(0.7,0.12, length(p-cL)) + smoothstep(0.7,0.12, length(p-cR));
  float auraMul = uTheme==1 ? 0.10 : 0.26;
  col += uGlowColor * aura * uGlow * auraMul;
  col += vec3(0.55,0.65,0.95) * uFlash * (L.a+R.a) * 0.6;   // eyes lit by lightning

  gl_FragColor = vec4(col, 1.0);
}`;

const POST_FRAG = `
precision highp float;
${NOISE}
uniform sampler2D uScene; uniform vec2 uRes; uniform float uTime;
varying vec2 vUv;
void main(){
  vec2 uv = vUv; vec2 dir = uv-0.5;
  float ca = 0.003 + dot(dir,dir)*0.012;
  vec3 col = vec3(texture2D(uScene, uv+dir*ca).r, texture2D(uScene, uv).g, texture2D(uScene, uv-dir*ca).b);
  vec3 bloom = vec3(0.0); float tot=0.0;
  for(int i=-2;i<=2;i++){ for(int j=-2;j<=2;j++){
    vec2 o = vec2(float(i),float(j))*(2.6/uRes);
    vec3 s = texture2D(uScene, uv+o).rgb;
    float br = max(0.0, max(s.r,max(s.g,s.b))-0.62);
    float wt = 1.0/(1.0+float(i*i+j*j));
    bloom += s*br*wt; tot+=wt;
  }}
  col += (bloom/tot)*1.6;
  col += (noise(uv*uRes*0.6 + uTime*40.0)-0.5)*0.05;
  col *= 1.0 - dot(dir,dir)*0.95;
  col.r *= 1.04; col.b *= 0.98;
  gl_FragColor = vec4(col,1.0);
}`;

const FX_CSS =
  "@keyframes shg-feather{0%{transform:translateY(-14vh) rotate(0deg);opacity:0}12%{opacity:.85}100%{transform:translateY(116vh) rotate(300deg);opacity:.1}}" +
  "@keyframes shg-crow{0%{transform:translateX(-14vw) translateY(0)}50%{transform:translateX(50vw) translateY(-5vh)}100%{transform:translateX(116vw) translateY(3vh)}}" +
  "@keyframes shg-flap{0%,100%{transform:scaleY(1)}50%{transform:scaleY(.5)}}" +
  "@keyframes shg-bolt{0%{opacity:0}5%{opacity:1}12%{opacity:.15}20%{opacity:.9}34%{opacity:0}100%{opacity:0}}" +
  "@keyframes shg-flash{0%{opacity:0}4%{opacity:.55}18%{opacity:.05}28%{opacity:.4}44%{opacity:0}100%{opacity:0}}";

interface SharinganHeroProps {
  eyebrow?: string; title?: string; subtitle?: string; japanese?: string;
  theme?: "chakra" | "thunder";
  spinSpeed?: number; glowStrength?: number;
  irisColor?: string; glowColor?: string;
  accent?: string; bg?: string; fg?: string;
}
const col = (hex: string) => new THREE.Color(hex);
const NAMES_JP = ["写輪眼", "万華鏡写輪眼", "天照", "輪廻眼"];
const NAMES_EN = ["Sharingan", "Mangekyō", "Amaterasu", "Rinnegan"];
const boltPath = () => { let x = 50, y = 0; const pts = [[50, 0]]; while (y < 62) { y += 5 + Math.random() * 8; x += (Math.random() - 0.5) * 16; pts.push([x, y]); } return pts.map((p) => p.join(",")).join(" "); };

/** Sharingan (cinematic, themed) — two realistic eyes that morph through variants
 *  on each blink, with post FX (bloom/CA/grain/vignette), smooth mouse tracking,
 *  Japanese overlay, and switchable theme: red-chakra "wind" or "thunder" storm
 *  with lightning, crows and falling feathers. */
export default function SharinganHero({
  eyebrow = "写輪眼 — SHARINGAN",
  title = "It sees everything.",
  subtitle = "Two eyes watch from a storm of red chakra — shifting through Sharingan, Mangekyō, Amaterasu and Rinnegan with every blink.",
  japanese = "全てを見通す目",
  theme = "chakra",
  spinSpeed = 0.8, glowStrength = 1.0,
  irisColor = "#c1121f", glowColor = "#ff2a2a",
  accent = "#ff5a5a", bg = "#050307", fg = "#ffffff",
}: SharinganHeroProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const params = useRef<any>({});
  params.current = { spinSpeed, glowStrength, irisColor, glowColor, bg, theme };
  const [variant, setVariant] = useState(0);
  const [strike, setStrike] = useState<{ id: number; x: number; d: string } | null>(null);
  const [feathers, setFeathers] = useState<{ left: number; delay: number; dur: number; size: number }[]>([]);
  const isThunder = theme === "thunder";

  useEffect(() => {
    if (!document.getElementById("sharingan-jp")) {
      const l = document.createElement("link");
      l.id = "sharingan-jp"; l.rel = "stylesheet";
      l.href = "https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@400;700&family=Shippori+Mincho:wght@600&display=swap";
      document.head.appendChild(l);
    }
    if (!document.getElementById("sharingan-fx")) {
      const s = document.createElement("style");
      s.id = "sharingan-fx"; s.textContent = FX_CSS; document.head.appendChild(s);
    }
    // feathers generated client-side (avoids SSR hydration mismatch)
    setFeathers(Array.from({ length: 16 }, () => ({ left: Math.random() * 100, delay: Math.random() * 8, dur: 7 + Math.random() * 7, size: 12 + Math.random() * 20 })));
  }, []);

  useEffect(() => {
    const canvas = ref.current;
    const section = sectionRef.current;
    if (!canvas || !section) return;
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));

    const rt = new THREE.WebGLRenderTarget(1, 1);
    const su = {
      uRes: { value: new THREE.Vector2(1, 1) }, uTime: { value: 0 }, uMouse: { value: new THREE.Vector2(0, 0) },
      uBlink: { value: 0 }, uRot: { value: 0 }, uGlow: { value: 1 }, uVariant: { value: 0 }, uTheme: { value: theme === "thunder" ? 1 : 0 }, uFlash: { value: 0 }, uGap: { value: 0.82 },
      uIris: { value: col(irisColor) }, uGlowColor: { value: col(glowColor) }, uBg: { value: col(bg) },
    };
    const pu = { uScene: { value: rt.texture }, uRes: { value: new THREE.Vector2(1, 1) }, uTime: { value: 0 } };
    const sceneScene = new THREE.Scene();
    sceneScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: SCENE_FRAG, uniforms: su })));
    const postScene = new THREE.Scene();
    postScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: POST_FRAG, uniforms: pu })));
    const cam = new THREE.Camera();

    let mx = 0, my = 0, tmx = 0, tmy = 0;
    const onMove = (e: MouseEvent) => { const r = section.getBoundingClientRect(); tmx = ((e.clientX - r.left) / r.width - 0.5) * 2; tmy = -((e.clientY - r.top) / r.height - 0.5) * 2; };
    const onLeave = () => { tmx = 0; tmy = 0; };
    section.addEventListener("mousemove", onMove);
    section.addEventListener("mouseleave", onLeave);

    const resize = () => {
      const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1, dpr = Math.min(devicePixelRatio, 2);
      renderer.setSize(w, h, false); rt.setSize(Math.round(w * dpr), Math.round(h * dpr));
      su.uRes.value.set(w * dpr, h * dpr); pu.uRes.value.set(w * dpr, h * dpr);
    };
    resize();
    const ro = new ResizeObserver(resize); ro.observe(canvas);

    let nextBlink = 3, blinkT = -1, sinceBlink = 0, swapped = false, curVariant = 0;
    let flash = 0, sinceStrike = 0, nextStrike = 1.2, strikeId = 0;
    const clock = new THREE.Clock();
    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, clock.getDelta());
      const t = clock.elapsedTime;
      const P = params.current;
      su.uTheme.value = P.theme === "thunder" ? 1 : 0;

      // smooth, accurate mouse tracking
      const k = 1 - Math.pow(0.0016, dt); // frame-rate independent smoothing
      mx += (tmx - mx) * k; my += (tmy - my) * k;
      su.uMouse.value.set(mx, my);
      su.uTime.value = t; pu.uTime.value = t;
      su.uRot.value += dt * P.spinSpeed;
      su.uGlow.value = P.glowStrength * (0.8 + 0.2 * Math.sin(t * 1.3));
      su.uIris.value.set(P.irisColor); su.uGlowColor.value.set(P.glowColor); su.uBg.value.set(P.bg);

      // blink + variant morph
      sinceBlink += dt;
      if (blinkT < 0 && sinceBlink >= nextBlink) { blinkT = 0; sinceBlink = 0; swapped = false; nextBlink = 2.6 + Math.random() * 3.4; }
      if (blinkT >= 0) {
        blinkT += dt / 0.36;
        const prog = Math.min(1, blinkT);
        su.uBlink.value = Math.pow(Math.sin(prog * Math.PI), 0.35);
        if (!swapped && prog >= 0.5) { swapped = true; curVariant = (curVariant + 1) % NAMES_JP.length; su.uVariant.value = curVariant; setVariant(curVariant); }
        if (blinkT >= 1) { blinkT = -1; su.uBlink.value = 0; }
      }

      // lightning (thunder theme)
      if (P.theme === "thunder") {
        sinceStrike += dt;
        if (sinceStrike >= nextStrike) { flash = 1; sinceStrike = 0; nextStrike = 1.4 + Math.random() * 3.6; strikeId++; setStrike({ id: strikeId, x: 8 + Math.random() * 84, d: boltPath() }); }
      }
      flash = Math.max(0, flash - dt * 3.2);
      su.uFlash.value = flash;

      renderer.setRenderTarget(rt); renderer.render(sceneScene, cam);
      renderer.setRenderTarget(null); renderer.render(postScene, cam);
    };
    tick();

    return () => { cancelAnimationFrame(raf); ro.disconnect(); section.removeEventListener("mousemove", onMove); section.removeEventListener("mouseleave", onLeave); rt.dispose(); renderer.dispose(); };
  }, []);

  const jp = { fontFamily: "'Shippori Mincho','Noto Sans JP',serif" } as const;
  const crows = useMemo(() => [{ top: "14%", delay: 0, dur: 16, s: 34 }, { top: "22%", delay: 5, dur: 21, s: 24 }, { top: "9%", delay: 10, dur: 18, s: 28 }], []);

  return (
    <section ref={sectionRef} className="relative flex min-h-screen w-full items-center justify-center overflow-hidden" style={{ background: bg, color: fg }}>
      <canvas ref={ref} className="pointer-events-none absolute inset-0 z-0 h-full w-full" />

      {/* thunder theme overlay: crows, feathers, lightning */}
      {isThunder && (
        <div className="pointer-events-none absolute inset-0 z-[5] overflow-hidden">
          {crows.map((c, i) => (
            <div key={i} className="absolute" style={{ top: c.top, left: 0, animation: "shg-crow " + c.dur + "s linear " + c.delay + "s infinite" }}>
              <svg width={c.s} height={c.s * 0.5} viewBox="0 0 40 20" style={{ animation: "shg-flap .35s ease-in-out infinite", transformOrigin: "center" }}>
                <path d="M2 12 Q10 2 20 11 Q30 2 38 12" fill="none" stroke="#0a0a0a" strokeWidth="2.5" strokeLinecap="round" />
              </svg>
            </div>
          ))}
          {feathers.map((f, i) => (
            <svg key={i} width={f.size} height={f.size * 2.2} viewBox="0 0 24 52" className="absolute top-0" style={{ left: f.left + "%", animation: "shg-feather " + f.dur + "s linear " + f.delay + "s infinite" }}>
              <path d="M12 1 C17 12 17 34 12 51 C7 34 7 12 12 1 Z" fill="#0b0b0d" />
              <path d="M12 4 L12 48" stroke="#1c1c22" strokeWidth="1" />
            </svg>
          ))}
          {strike && (
            <svg key={strike.id} viewBox="0 0 100 70" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" style={{ animation: "shg-bolt 0.6s ease-out" }}>
              <polyline points={strike.d} fill="none" stroke="#dfeaff" strokeWidth="0.5" style={{ filter: "drop-shadow(0 0 6px #9fc0ff)", transform: "translateX(" + (strike.x - 50) + "%)" }} />
            </svg>
          )}
          {strike && <div key={"f" + strike.id} className="absolute inset-0" style={{ background: "radial-gradient(circle at 50% 30%, rgba(180,210,255,0.7), transparent 60%)", animation: "shg-flash 0.6s ease-out" }} />}
        </div>
      )}

      {/* Japanese side text */}
      <div className="pointer-events-none absolute right-6 top-1/2 z-10 -translate-y-1/2 text-lg tracking-[0.4em] sm:right-10 sm:text-2xl" style={{ ...jp, color: accent, writingMode: "vertical-rl", opacity: 0.85, textShadow: `0 0 24px ${accent}88` }}>{japanese}</div>
      <div className="pointer-events-none absolute left-6 top-1/2 z-10 -translate-y-1/2 sm:left-10" style={jp}>
        <div className="text-3xl font-semibold sm:text-5xl" style={{ color: accent, textShadow: `0 0 30px ${accent}99` }}>{NAMES_JP[variant]}</div>
        <div className="mt-1 text-[10px] uppercase tracking-[0.4em]" style={{ color: `${fg}88` }}>{NAMES_EN[variant]}</div>
      </div>

      <div className="relative z-10 mx-auto max-w-2xl px-6 text-center" style={{ marginTop: "48vh" }}>
        <div className="mb-4 text-xs font-medium uppercase tracking-[0.35em]" style={{ color: accent }}>{eyebrow}</div>
        <h1 className="font-semibold leading-[1.05] tracking-tight" style={{ fontSize: "clamp(2.25rem, 6vw, 4.5rem)", textShadow: `0 0 45px ${accent}88` }}>{title}</h1>
        <p className="mx-auto mt-5 max-w-lg leading-relaxed" style={{ color: `${fg}bb` }}>{subtitle}</p>
      </div>
    </section>
  );
}
