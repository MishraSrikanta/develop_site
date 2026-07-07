import { useEffect, useRef } from "react";
import * as THREE from "three";

const VERT = "attribute vec3 position; void main(){ gl_Position = vec4(position, 1.0); }";
const FRAG = `precision highp float;
uniform vec2 resolution; uniform float time;
float random(in float x){ return fract(sin(x)*1e4); }
void main(void){
  vec2 uv = (gl_FragCoord.xy * 2.0 - resolution.xy) / min(resolution.x, resolution.y);
  vec2 fMosaicScal = vec2(4.0, 2.0);
  vec2 vScreenSize = vec2(256.0, 256.0);
  uv.x = floor(uv.x * vScreenSize.x / fMosaicScal.x) / (vScreenSize.x / fMosaicScal.x);
  uv.y = floor(uv.y * vScreenSize.y / fMosaicScal.y) / (vScreenSize.y / fMosaicScal.y);
  float t = time * 0.06 + random(uv.x) * 0.4;
  float lineWidth = 0.0008;
  vec3 color = vec3(0.0);
  for(int j = 0; j < 3; j++){
    for(int i = 0; i < 5; i++){
      color[j] += lineWidth * float(i*i) / abs(fract(t - 0.01*float(j) + float(i)*0.01) * 1.0 - length(uv));
    }
  }
  gl_FragColor = vec4(color[2], color[1], color[0], 1.0);
}`;

/** Radial mosaic "shader lines" animated background, sized to its parent section. */
export function ShaderLinesCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const renderer = new THREE.WebGLRenderer({ canvas });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, -1);
    const uniforms: any = { time: { value: 1.0 }, resolution: { value: new THREE.Vector2(1, 1) } };
    const pos = new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0]), 3);
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", pos);
    const material = new THREE.RawShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);
    const resize = () => { const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1; renderer.setSize(w, h, false); uniforms.resolution.value.set(renderer.domElement.width, renderer.domElement.height); };
    resize();
    let raf = 0;
    const animate = () => { uniforms.time.value += 0.05; renderer.render(scene, camera); raf = requestAnimationFrame(animate); };
    animate();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); geometry.dispose(); material.dispose(); renderer.dispose(); };
  }, []);
  return <canvas ref={canvasRef} className="absolute inset-0 block h-full w-full" />;
}

/** Hero: shader-lines background + centered title / subtitle / CTA. */
export default function ShaderLinesHero({ heading, subtitle, cta }: { heading: string; subtitle: string; cta: string }) {
  return (
    <section className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden bg-black px-4">
      <ShaderLinesCanvas />
      <div className="pointer-events-none relative z-10 flex flex-col items-center text-center">
        <span className="whitespace-pre-wrap text-5xl font-semibold leading-none tracking-tighter text-white @[768px]:text-7xl">{heading}</span>
        {subtitle && <p className="mt-6 max-w-xl text-sm text-white/70 @[768px]:text-base">{subtitle}</p>}
        {cta && <button className="pointer-events-auto mt-8 rounded-full bg-white px-8 py-3 text-sm font-semibold text-black transition-transform hover:scale-105">{cta}</button>}
      </div>
    </section>
  );
}
