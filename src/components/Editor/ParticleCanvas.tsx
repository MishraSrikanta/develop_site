import { useEffect, useRef } from "react";

const VERT = `attribute vec2 a_position; uniform vec2 u_resolution; attribute vec2 a_color; varying vec2 v_color;
void main(){ gl_Position = vec4( vec2(1,-1) * ((a_position / u_resolution) * 2.0 - 1.0), 0, 1 ); v_color = a_color; }`;
const FRAG = `precision mediump float; varying vec2 v_color; uniform float u_tick; float frac = 1.0/6.0;
void main(){
  float hue = v_color.x + u_tick; hue = abs(hue - floor(hue));
  vec4 color = vec4(0,0,0,1);
  if(hue < frac){ color.r=1.0; color.g=hue/frac; color.b=0.0; }
  else if(hue < frac*2.0){ color.r=1.0-(hue-frac)/frac; color.g=1.0; color.b=0.0; }
  else if(hue < frac*3.0){ color.r=0.0; color.g=1.0; color.b=(hue-frac*2.0)/frac; }
  else if(hue < frac*4.0){ color.r=0.0; color.g=1.0-(hue-frac*3.0)/frac; color.b=1.0; }
  else if(hue < frac*5.0){ color.r=(hue-frac*4.0)/frac; color.g=0.0; color.b=1.0; }
  else { color.r=1.0; color.g=0.0; color.b=1.0-(hue-frac*5.0)/frac; }
  color = vec4(color.rgb * v_color.y, 1.0);
  gl_FragColor = color;
}`;

/** WebGL rainbow-particle fountain that follows the cursor. Section-contained. */
export default function ParticleCanvas({ maxParticles = 1000, sizeMin = 2, sizeMax = 5, speed = 2 }: {
  maxParticles?: number; sizeMin?: number; sizeMax?: number; speed?: number;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", { alpha: true });
    if (!gl) return;
    const dim = { w: 1, h: 1, cx: 0, cy: 0 };
    const compile = (t: number, s: string) => { const sh = gl.createShader(t)!; gl.shaderSource(sh, s); gl.compileShader(sh); return sh; };
    const program = gl.createProgram()!;
    gl.attachShader(program, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(program);
    gl.useProgram(program);
    const aPos = gl.getAttribLocation(program, "a_position"), aCol = gl.getAttribLocation(program, "a_color");
    const posBuf = gl.createBuffer(), colBuf = gl.createBuffer();
    const uRes = gl.getUniformLocation(program, "u_resolution"), uTick = gl.getUniformLocation(program, "u_tick");
    gl.enableVertexAttribArray(aPos); gl.bindBuffer(gl.ARRAY_BUFFER, posBuf); gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
    gl.enableVertexAttribArray(aCol); gl.bindBuffer(gl.ARRAY_BUFFER, colBuf); gl.vertexAttribPointer(aCol, 2, gl.FLOAT, false, 0, 0);
    gl.clearColor(0, 0, 0, 0);
    let tris: number[] = [], cols: number[] = [], tick = 0, raf = 0;
    const resize = () => { const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1; canvas.width = w; canvas.height = h; dim.w = w; dim.h = h; if (!dim.cx) { dim.cx = w / 2; dim.cy = h / 2; } gl.viewport(0, 0, w, h); gl.uniform2f(uRes, w, h); };
    resize();
    const circle = (x: number, y: number, r: number) => { const out: number[] = []; const inc = (Math.PI * 2) / 6; let px = x + r, py = y; for (let i = 0; i <= Math.PI * 2 + inc; i += inc) { const nx = x + r * Math.cos(i), ny = y + r * Math.sin(i); out.push(x, y, px, py, nx, ny); px = nx; py = ny; } return out; };
    class Particle {
      size = 0; x = 0; y = 0; vx = 0; vy = 0; time = 1;
      constructor() { this.reset(); }
      reset() { this.size = sizeMin + (sizeMax - sizeMin) * Math.random(); this.x = dim.cx; this.y = dim.cy; this.vx = (Math.random() - 0.5) * 2 * speed; this.vy = -2 - speed * Math.random(); this.time = 1; }
      step() {
        this.x += (this.vx *= 0.995); this.y += (this.vy += 0.05); this.time *= 0.99;
        const t = circle(this.x, this.y, this.size * this.time); const hue = this.vy / 10;
        for (let i = 0; i < t.length; i += 2) { tris.push(t[i], t[i + 1]); cols.push(hue, this.time); }
        if (this.y - this.size > dim.h) this.reset();
      }
    }
    let particles: Particle[] = [];
    const onMove = (e: MouseEvent) => { const r = canvas.getBoundingClientRect(); dim.cx = e.clientX - r.left; dim.cy = e.clientY - r.top; };
    const animate = () => {
      gl.clear(gl.COLOR_BUFFER_BIT); tris = []; cols = []; tick++;
      if (particles.length < maxParticles) particles.push(new Particle(), new Particle());
      particles.sort((a, b) => a.time - b.time);
      for (const p of particles) p.step();
      gl.uniform1f(uTick, tick / 100);
      gl.bindBuffer(gl.ARRAY_BUFFER, posBuf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(tris), gl.STATIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, colBuf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(cols), gl.STATIC_DRAW);
      gl.drawArrays(gl.TRIANGLES, 0, tris.length / 2);
      raf = requestAnimationFrame(animate);
    };
    raf = requestAnimationFrame(animate);
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    window.addEventListener("mousemove", onMove);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); window.removeEventListener("mousemove", onMove); };
  }, [maxParticles, sizeMin, sizeMax, speed]);
  return <canvas ref={ref} className="pointer-events-none absolute inset-0 z-0 h-full w-full" />;
}
