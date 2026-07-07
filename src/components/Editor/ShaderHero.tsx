import { useEffect, useRef } from "react";
import * as THREE from "three";

const VERT = "attribute vec3 position; void main(){ gl_Position = vec4(position, 1.0); }";
const FRAG = `precision highp float;
uniform vec2 resolution; uniform float time; uniform float xScale; uniform float yScale; uniform float distortion;
void main(){
  vec2 p = (gl_FragCoord.xy * 2.0 - resolution) / min(resolution.x, resolution.y);
  float d = length(p) * distortion;
  float rx = p.x * (1.0 + d); float gx = p.x; float bx = p.x * (1.0 - d);
  float r = 0.05 / abs(p.y + sin((rx + time) * xScale) * yScale);
  float g = 0.05 / abs(p.y + sin((gx + time) * xScale) * yScale);
  float b = 0.05 / abs(p.y + sin((bx + time) * xScale) * yScale);
  gl_FragColor = vec4(r, g, b, 1.0);
}`;

/** Animated RGB sine-wave raw-shader canvas, sized to its parent section. */
export function ShaderCanvas({ xScale = 1, yScale = 0.5, distortion = 0.05 }: { xScale?: number; yScale?: number; distortion?: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const renderer = new THREE.WebGLRenderer({ canvas });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(new THREE.Color(0x000000));
    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, -1);
    const uniforms: any = { resolution: { value: [1, 1] }, time: { value: 0 }, xScale: { value: xScale }, yScale: { value: yScale }, distortion: { value: distortion } };
    const pos = new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0]), 3);
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", pos);
    const material = new THREE.RawShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);
    const resize = () => { const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1; renderer.setSize(w, h, false); uniforms.resolution.value = [w, h]; };
    resize();
    let raf = 0;
    const animate = () => { uniforms.time.value += 0.01; renderer.render(scene, camera); raf = requestAnimationFrame(animate); };
    animate();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); geometry.dispose(); material.dispose(); renderer.dispose(); };
  }, [xScale, yScale, distortion]);
  return <canvas ref={canvasRef} className="absolute inset-0 block h-full w-full" />;
}

function GlassCTA({ children }: { children: React.ReactNode }) {
  return (
    <button className="relative inline-flex h-14 items-center justify-center rounded-full px-10 text-base font-semibold text-white transition-transform duration-300 hover:scale-105">
      <span className="pointer-events-none absolute inset-0 rounded-full" style={{ boxShadow: "inset 0 0 6px 6px rgba(255,255,255,0.12), inset 0 0 2px 2px rgba(255,255,255,0.06), 0 0 12px rgba(0,0,0,0.15)" }} />
      <span className="absolute inset-0 -z-10 overflow-hidden rounded-full" style={{ backdropFilter: 'url("#shader-glass")' }} />
      <span className="relative z-10">{children}</span>
      <svg className="hidden"><defs><filter id="shader-glass" x="0%" y="0%" width="100%" height="100%" colorInterpolationFilters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="0.05 0.05" numOctaves="1" seed="1" result="t" /><feGaussianBlur in="t" stdDeviation="2" result="b" /><feDisplacementMap in="SourceGraphic" in2="b" scale="70" xChannelSelector="R" yChannelSelector="B" result="d" /><feGaussianBlur in="d" stdDeviation="4" /></filter></defs></svg>
    </button>
  );
}

/** Full shader hero: animated shader background + bordered overlay content. */
export default function ShaderHero({ heading, subtitle, badge, cta, xScale, yScale, distortion, children }: {
  heading: string; subtitle: string; badge: string; cta: string; xScale?: number; yScale?: number; distortion?: number; children?: React.ReactNode;
}) {
  return (
    <section className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden bg-black px-4">
      <ShaderCanvas xScale={xScale} yScale={yScale} distortion={distortion} />
      <div className="relative mx-auto w-full max-w-3xl border border-[#27272a]/70 p-2">
        <main className="relative overflow-hidden border border-[#27272a]/70 py-10">
          <h1 className="mb-3 text-center text-5xl font-extrabold tracking-tighter text-white @[768px]:text-7xl" style={{ whiteSpace: "pre-line" }}>{heading}</h1>
          <p className="px-6 text-center text-xs text-white/60 @[768px]:text-lg">{subtitle}</p>
          <div className="my-8 flex items-center justify-center gap-1.5">
            <span className="relative flex h-3 w-3 items-center justify-center">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-500 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-green-500" />
            </span>
            <p className="text-xs text-green-500">{badge}</p>
          </div>
          <div className="flex justify-center"><GlassCTA>{cta}</GlassCTA></div>
          {children}
        </main>
      </div>
    </section>
  );
}
