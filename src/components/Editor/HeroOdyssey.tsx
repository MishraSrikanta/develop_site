import { useEffect, useRef, useState } from "react";

const VERT = "attribute vec2 aPosition; void main(){ gl_Position = vec4(aPosition, 0.0, 1.0); }";
const FRAG = `precision mediump float;
uniform vec2 iResolution; uniform float iTime; uniform float uHue; uniform float uXOffset; uniform float uSpeed; uniform float uIntensity; uniform float uSize;
#define OCTAVE_COUNT 10
vec3 hsv2rgb(vec3 c){ vec3 rgb = clamp(abs(mod(c.x*6.0+vec3(0.0,4.0,2.0),6.0)-3.0)-1.0,0.0,1.0); return c.z*mix(vec3(1.0),rgb,c.y); }
float hash11(float p){ p=fract(p*.1031); p*=p+33.33; p*=p+p; return fract(p); }
float hash12(vec2 p){ vec3 p3=fract(vec3(p.xyx)*.1031); p3+=dot(p3,p3.yzx+33.33); return fract((p3.x+p3.y)*p3.z); }
mat2 rotate2d(float t){ float c=cos(t),s=sin(t); return mat2(c,-s,s,c); }
float noise(vec2 p){ vec2 ip=floor(p),fp=fract(p); float a=hash12(ip),b=hash12(ip+vec2(1.0,0.0)),c=hash12(ip+vec2(0.0,1.0)),d=hash12(ip+vec2(1.0,1.0)); vec2 t=smoothstep(0.0,1.0,fp); return mix(mix(a,b,t.x),mix(c,d,t.x),t.y); }
float fbm(vec2 p){ float value=0.0,amplitude=0.5; for(int i=0;i<OCTAVE_COUNT;++i){ value+=amplitude*noise(p); p*=rotate2d(0.45); p*=2.0; amplitude*=0.5; } return value; }
void mainImage(out vec4 fragColor, in vec2 fragCoord){
  vec2 uv = fragCoord/iResolution.xy; uv = 2.0*uv-1.0; uv.x *= iResolution.x/iResolution.y; uv.x += uXOffset;
  uv += 2.0*fbm(uv*uSize+0.8*iTime*uSpeed)-1.0;
  float dist = abs(uv.x);
  vec3 baseColor = hsv2rgb(vec3(uHue/360.0,0.7,0.8));
  vec3 col = baseColor*pow(mix(0.0,0.07,hash11(iTime*uSpeed))/dist,1.0)*uIntensity;
  fragColor = vec4(col,1.0);
}
void main(){ mainImage(gl_FragColor, gl_FragCoord.xy); }`;

function Lightning({ hue }: { hue: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl");
    if (!gl) return;
    const resize = () => { canvas.width = canvas.clientWidth; canvas.height = canvas.clientHeight; };
    resize();
    window.addEventListener("resize", resize);
    const compile = (src: string, type: number) => { const sh = gl.createShader(type)!; gl.shaderSource(sh, src); gl.compileShader(sh); return sh; };
    const program = gl.createProgram()!;
    gl.attachShader(program, compile(VERT, gl.VERTEX_SHADER));
    gl.attachShader(program, compile(FRAG, gl.FRAGMENT_SHADER));
    gl.linkProgram(program);
    gl.useProgram(program);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(program, "aPosition");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
    const uRes = gl.getUniformLocation(program, "iResolution"), uTime = gl.getUniformLocation(program, "iTime"), uHue = gl.getUniformLocation(program, "uHue"), uX = gl.getUniformLocation(program, "uXOffset"), uSpeed = gl.getUniformLocation(program, "uSpeed"), uInt = gl.getUniformLocation(program, "uIntensity"), uSize = gl.getUniformLocation(program, "uSize");
    const t0 = performance.now();
    let raf = 0;
    const render = () => {
      resize();
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, (performance.now() - t0) / 1000);
      gl.uniform1f(uHue, hue); gl.uniform1f(uX, 0); gl.uniform1f(uSpeed, 1.6); gl.uniform1f(uInt, 0.6); gl.uniform1f(uSize, 2);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      raf = requestAnimationFrame(render);
    };
    raf = requestAnimationFrame(render);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); };
  }, [hue]);
  return <canvas ref={canvasRef} className="relative h-full w-full" />;
}

const POSITIONS = ["left-0 @[640px]:left-10 top-40", "left-1/4 top-24", "right-1/4 top-24", "right-0 @[640px]:right-10 top-40"];

/** Hero Odyssey: code-generated WebGL lightning + planet glow + hue slider. */
export default function HeroOdyssey({ eyebrow, title, subtitle, description, cta, hue: initialHue, features }: {
  eyebrow: string; title: string; subtitle: string; description: string; cta: string; hue: number; features: { name: string; value: string }[];
}) {
  const [hue, setHue] = useState(initialHue);
  return (
    <div className="relative w-full overflow-hidden bg-black text-white">
      <div className="relative z-20 mx-auto min-h-screen max-w-7xl px-4 py-6 @[640px]:px-8">
        <div className="relative top-[30%] w-full">
          {features.slice(0, 4).map((f, i) => (
            <div key={i} className={`absolute z-10 ${POSITIONS[i]} group transition-all duration-300 hover:scale-110`}>
              <div className="flex items-center gap-2">
                <div className="relative"><div className="h-2 w-2 rounded-full bg-white" /><div className="absolute -inset-1 rounded-full bg-white/20 opacity-70 blur-sm" /></div>
                <div className="relative text-white"><div className="font-medium">{f.name}</div><div className="text-sm text-white/70">{f.value}</div></div>
              </div>
            </div>
          ))}
        </div>
        <div className="relative z-30 mx-auto flex max-w-4xl flex-col items-center text-center">
          <div className="mb-4 flex flex-col items-center">
            <label className="mb-1 text-xs text-gray-400">Hue {hue}°</label>
            <input type="range" min={0} max={360} value={hue} onChange={(e) => setHue(Number(e.target.value))} className="h-1 w-40 cursor-pointer accent-blue-500" />
          </div>
          <button className="group mb-6 flex items-center gap-2 rounded-full bg-white/5 px-4 py-2 text-sm backdrop-blur-sm transition-all hover:bg-white/10">
            <span>{eyebrow}</span>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="transition-transform group-hover:translate-x-1"><path d="M8 3L13 8L8 13M13 8H3" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
          <h1 className="mb-2 text-5xl font-light @[768px]:text-7xl">{title}</h1>
          <h2 className="bg-gradient-to-r from-gray-100 via-gray-200 to-gray-300 bg-clip-text pb-3 text-3xl font-light text-transparent @[768px]:text-5xl">{subtitle}</h2>
          <p className="mb-9 max-w-2xl text-gray-400">{description}</p>
          <button className="mt-24 rounded-full bg-white/10 px-8 py-3 backdrop-blur-sm transition-colors hover:bg-white/20">{cta}</button>
        </div>
      </div>
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-black/80" />
        <div className="absolute left-1/2 top-[55%] h-[800px] w-[800px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-b from-blue-500/20 to-purple-600/10 blur-3xl" />
        <div className="absolute left-1/2 top-0 h-full w-full -translate-x-1/2"><Lightning hue={hue} /></div>
        <div className="absolute left-1/2 top-[55%] z-10 h-[600px] w-[600px] -translate-x-1/2 rounded-full backdrop-blur-3xl" style={{ background: "radial-gradient(circle at 25% 90%, #1e386b 15%, #000000de 70%, #000000ed 100%)" }} />
      </div>
    </div>
  );
}
