import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

const VERT = "attribute vec3 position; void main(){ gl_Position = vec4(position, 1.0); }";
const FRAG = `precision highp float;
uniform sampler2D uMap; uniform sampler2D uDepth;
uniform vec2 uResolution; uniform float uTime; uniform vec2 uPointer; uniform float uImageAspect;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
float noise(vec2 p){ vec2 i=floor(p), f=fract(p); float a=hash(i), b=hash(i+vec2(1.0,0.0)), c=hash(i+vec2(0.0,1.0)), d=hash(i+vec2(1.0,1.0)); vec2 u=f*f*(3.0-2.0*f); return mix(mix(a,b,u.x),mix(c,d,u.x),u.y); }
void main(){
  vec2 res = uResolution; vec2 uv = gl_FragCoord.xy / res;
  float ca = res.x / res.y; float ia = uImageAspect;
  vec2 c = uv - 0.5;
  if (ca > ia) c.x *= ca / ia; else c.y *= ia / ca;
  vec2 iuv = c + 0.5;
  if (iuv.x < 0.0 || iuv.x > 1.0 || iuv.y < 0.0 || iuv.y > 1.0) { gl_FragColor = vec4(0.0,0.0,0.0,1.0); return; }
  float depth = texture2D(uDepth, iuv).r;
  vec3 col = texture2D(uMap, iuv + depth * uPointer * 0.01).rgb;
  float progress = sin(uTime * 0.5) * 0.5 + 0.5;
  vec2 tUv = vec2(iuv.x * ia, iuv.y);
  float tiling = 120.0;
  vec2 tiledUv = mod(tUv * tiling, 2.0) - 1.0;
  float brightness = noise(tUv * tiling * 0.5);
  float dt = smoothstep(0.5, 0.49, length(tiledUv)) * brightness;
  float flow = 1.0 - smoothstep(0.0, 0.02, abs(depth - progress));
  vec3 mask = clamp(dt * flow * vec3(10.0, 0.0, 0.0), 0.0, 1.0);
  col = 1.0 - (1.0 - col) * (1.0 - mask);
  gl_FragColor = vec4(col, 1.0);
}`;

export const FH_CSS = "@keyframes fh-fadein{from{opacity:0;filter:blur(8px);transform:translateY(10px)}to{opacity:1;filter:blur(0);transform:none}}@keyframes fh-bounce{0%,100%{transform:translateY(0)}50%{transform:translateY(6px)}}.fh-word.fh-in,.fh-sub.fh-in{animation:fh-fadein .5s ease forwards}.fh-arrow{animation:fh-bounce 1.6s ease-in-out infinite}@media(prefers-reduced-motion:reduce){.fh-word,.fh-sub{opacity:1!important}.fh-arrow{animation:none}}";

function DepthCanvas({ colorImg, depthImg }: { colorImg: string; depthImg: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, -1);
    const blank = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1);
    blank.needsUpdate = true;
    const uniforms: any = { uMap: { value: blank }, uDepth: { value: blank }, uResolution: { value: new THREE.Vector2(1, 1) }, uTime: { value: 0 }, uPointer: { value: new THREE.Vector2(0, 0) }, uImageAspect: { value: 1 } };
    const pos = new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0]), 3);
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", pos);
    const material = new THREE.RawShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms, side: THREE.DoubleSide });
    scene.add(new THREE.Mesh(geometry, material));
    const loader = new THREE.TextureLoader();
    loader.setCrossOrigin("anonymous");
    loader.load(colorImg, (t) => { uniforms.uMap.value = t; if (t.image && t.image.width) uniforms.uImageAspect.value = t.image.width / t.image.height; });
    loader.load(depthImg, (t) => { uniforms.uDepth.value = t; });
    const onMove = (e: MouseEvent) => { const r = canvas.getBoundingClientRect(); uniforms.uPointer.value.set(((e.clientX - r.left) / r.width) * 2 - 1, -(((e.clientY - r.top) / r.height) * 2 - 1)); };
    window.addEventListener("mousemove", onMove);
    const resize = () => { const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1; renderer.setSize(w, h, false); uniforms.uResolution.value.set(renderer.domElement.width, renderer.domElement.height); };
    resize();
    let raf = 0;
    const animate = () => { uniforms.uTime.value += 0.03; renderer.render(scene, camera); raf = requestAnimationFrame(animate); };
    animate();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); window.removeEventListener("mousemove", onMove); geometry.dispose(); material.dispose(); renderer.dispose(); };
  }, [colorImg, depthImg]);
  return <canvas ref={canvasRef} className="absolute inset-0 block h-full w-full" />;
}

/** Futuristic hero: depth-parallax image + red scan-flow shader, glitchy word reveal. */
export default function FuturisticHero({ colorImg, depthImg, title, subtitle, cta }: { colorImg: string; depthImg: string; title: string; subtitle: string; cta: string }) {
  const words = title.split(" ");
  const [shown, setShown] = useState(0);
  const [subOn, setSubOn] = useState(false);
  useEffect(() => {
    if (shown < words.length) { const t = setTimeout(() => setShown((n) => n + 1), 500); return () => clearTimeout(t); }
    const t = setTimeout(() => setSubOn(true), 500); return () => clearTimeout(t);
  }, [shown, words.length]);
  return (
    <section className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-black">
      <style>{FH_CSS}</style>
      <DepthCanvas colorImg={colorImg} depthImg={depthImg} />
      <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center px-10 text-center uppercase">
        <div className="flex gap-2 overflow-hidden text-3xl font-extrabold text-white @[768px]:gap-6 @[768px]:text-6xl">
          {words.map((w, i) => <div key={i} className={i < shown ? "fh-word fh-in" : "fh-word"} style={{ opacity: i < shown ? undefined : 0, animationDelay: `${i * 0.13}s` }}>{w}</div>)}
        </div>
        <div className={`mt-3 text-xs font-bold text-white @[768px]:text-2xl ${subOn ? "fh-sub fh-in" : "fh-sub"}`} style={{ opacity: subOn ? undefined : 0 }}>{subtitle}</div>
      </div>
      <button className="absolute bottom-8 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-1 text-xs font-semibold uppercase tracking-wide text-white/80 hover:text-white">
        {cta}
        <span className="fh-arrow"><svg width="22" height="22" viewBox="0 0 22 22" fill="none"><path d="M11 5V17" stroke="white" strokeWidth="2" strokeLinecap="round" /><path d="M6 12L11 17L16 12" stroke="white" strokeWidth="2" strokeLinecap="round" /></svg></span>
      </button>
    </section>
  );
}
