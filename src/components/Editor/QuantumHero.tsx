import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

interface QuantumHeroProps {
  logo?: string; links?: string; navCta?: string; pill?: string;
  headline?: string; subheadline?: string; cta1?: string; cta2?: string;
  accent1?: string; accent2?: string; bg?: string; fg?: string;
}

/** AI/tech hero: interactive 3D neural-network background + glass nav. */
export default function QuantumHero({
  logo = "Quantum",
  links = "Platform | Solutions | Resources | Pricing",
  navCta = "Sign In",
  pill = "Version 3.0",
  headline = "Worldwide Experts",
  subheadline = "Simplify and automate your IT environment by working with Quantum's worldwide experts and service offerings.",
  cta1 = "Get Started",
  cta2 = "Our Products",
  accent1 = "#667eea",
  accent2 = "#764ba2",
  bg = "#050508",
  fg = "#ffffff",
}: QuantumHeroProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const linkArr = links.split("|").map((s) => s.trim()).filter(Boolean);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x000000, 0.002);
    const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 1000);
    camera.position.set(0, 2.66, 22);

    // soft round sprite for glowing nodes
    const c = document.createElement("canvas");
    c.width = c.height = 64;
    const g = c.getContext("2d")!;
    const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grd.addColorStop(0, "rgba(255,255,255,1)"); grd.addColorStop(0.3, "rgba(255,255,255,0.6)"); grd.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = grd; g.fillRect(0, 0, 64, 64);
    const sprite = new THREE.CanvasTexture(c);

    const N = 260, RAD = 7;
    const base = new Float32Array(N * 3);
    const pos = new Float32Array(N * 3);
    const col = new Float32Array(N * 3);
    const baseCol = new Float32Array(N * 3);
    const cA = new THREE.Color(accent1), cB = new THREE.Color(accent2);
    const nodes: THREE.Vector3[] = [];
    for (let i = 0; i < N; i++) {
      const y = 1 - (i / (N - 1)) * 2;
      const r = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = i * 2.399963;
      const rad = RAD * (0.55 + 0.45 * Math.random());
      const x = Math.cos(theta) * r * rad, z = Math.sin(theta) * r * rad, yy = y * rad;
      base[i * 3] = pos[i * 3] = x; base[i * 3 + 1] = pos[i * 3 + 1] = yy; base[i * 3 + 2] = pos[i * 3 + 2] = z;
      const mix = (y + 1) / 2;
      const cc = cA.clone().lerp(cB, mix);
      col[i * 3] = baseCol[i * 3] = cc.r; col[i * 3 + 1] = baseCol[i * 3 + 1] = cc.g; col[i * 3 + 2] = baseCol[i * 3 + 2] = cc.b;
      nodes.push(new THREE.Vector3(x, yy, z));
    }
    // connect each node to a few nearest neighbours
    const pairs: number[] = [];
    for (let i = 0; i < N; i++) {
      const dists: { j: number; d: number }[] = [];
      for (let j = 0; j < N; j++) if (j !== i) dists.push({ j, d: nodes[i].distanceTo(nodes[j]) });
      dists.sort((a, b) => a.d - b.d);
      for (let k = 0; k < 3; k++) if (dists[k] && dists[k].j > i) pairs.push(i, dists[k].j);
    }
    const P = pairs.length / 2;

    const nodeGeo = new THREE.BufferGeometry();
    nodeGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    nodeGeo.setAttribute("color", new THREE.BufferAttribute(col, 3));
    const nodeMat = new THREE.PointsMaterial({ size: 0.7, map: sprite, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true });
    const points = new THREE.Points(nodeGeo, nodeMat);

    const linePos = new Float32Array(P * 2 * 3);
    const lineCol = new Float32Array(P * 2 * 3);
    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute("position", new THREE.BufferAttribute(linePos, 3));
    lineGeo.setAttribute("color", new THREE.BufferAttribute(lineCol, 3));
    const lineMat = new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.28, blending: THREE.AdditiveBlending, depthWrite: false });
    const lines = new THREE.LineSegments(lineGeo, lineMat);

    const group = new THREE.Group();
    group.add(points, lines);
    scene.add(group);

    // click ripple
    let pulseAt = -100;
    const pulse = new THREE.Vector3();
    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    const onClick = (e: MouseEvent) => {
      const r = canvas.getBoundingClientRect();
      ndc.x = ((e.clientX - r.left) / r.width) * 2 - 1;
      ndc.y = -((e.clientY - r.top) / r.height) * 2 + 1;
      raycaster.setFromCamera(ndc, camera);
      const hit = new THREE.Vector3();
      if (raycaster.ray.intersectPlane(plane, hit)) { pulse.copy(hit).applyMatrix4(new THREE.Matrix4().copy(group.matrixWorld).invert()); pulseAt = clock.getElapsedTime(); }
    };
    canvas.addEventListener("click", onClick);

    const resize = () => {
      const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1;
      renderer.setSize(w, h, false);
      camera.aspect = w / h; camera.updateProjectionMatrix();
      if (w > 768) camera.setViewOffset(w, h, w * -0.5, 0, w, h); else camera.clearViewOffset();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const clock = new THREE.Clock();
    const white = new THREE.Color(0xffffff);
    let raf = 0;
    const tick = () => {
      const t = clock.getElapsedTime();
      group.rotation.y = t * 0.06;
      const p = nodeGeo.attributes.position.array as Float32Array;
      const cc = nodeGeo.attributes.color.array as Float32Array;
      const wave = (t - pulseAt) * 9;
      const active = t - pulseAt < 3;
      for (let i = 0; i < N; i++) {
        const ix = i * 3;
        const n = Math.sin(t * 0.8 + i) * 0.15;
        p[ix] = base[ix] + n; p[ix + 1] = base[ix + 1] + Math.cos(t * 0.7 + i) * 0.15; p[ix + 2] = base[ix + 2] + n;
        let heat = 0;
        if (active) {
          const dx = p[ix] - pulse.x, dy = p[ix + 1] - pulse.y, dz = p[ix + 2] - pulse.z;
          const d = Math.sqrt(dx * dx + dy * dy + dz * dz);
          heat = Math.exp(-((d - wave) * (d - wave)) / 8) * Math.max(0, 1 - (t - pulseAt) / 3);
        }
        cc[ix] = baseCol[ix] + (white.r - baseCol[ix]) * heat;
        cc[ix + 1] = baseCol[ix + 1] + (white.g - baseCol[ix + 1]) * heat;
        cc[ix + 2] = baseCol[ix + 2] + (white.b - baseCol[ix + 2]) * heat;
      }
      nodeGeo.attributes.position.needsUpdate = true;
      nodeGeo.attributes.color.needsUpdate = true;
      const lp = lineGeo.attributes.position.array as Float32Array;
      const lc = lineGeo.attributes.color.array as Float32Array;
      for (let k = 0; k < P; k++) {
        const a = pairs[k * 2] * 3, b = pairs[k * 2 + 1] * 3, o = k * 6;
        lp[o] = p[a]; lp[o + 1] = p[a + 1]; lp[o + 2] = p[a + 2];
        lp[o + 3] = p[b]; lp[o + 4] = p[b + 1]; lp[o + 5] = p[b + 2];
        lc[o] = cc[a]; lc[o + 1] = cc[a + 1]; lc[o + 2] = cc[a + 2];
        lc[o + 3] = cc[b]; lc[o + 4] = cc[b + 1]; lc[o + 5] = cc[b + 2];
      }
      lineGeo.attributes.position.needsUpdate = true;
      lineGeo.attributes.color.needsUpdate = true;
      group.updateMatrixWorld();
      renderer.render(scene, camera);
      raf = requestAnimationFrame(tick);
    };
    tick();

    return () => {
      cancelAnimationFrame(raf); ro.disconnect(); canvas.removeEventListener("click", onClick);
      nodeGeo.dispose(); nodeMat.dispose(); lineGeo.dispose(); lineMat.dispose(); sprite.dispose(); renderer.dispose();
    };
  }, [accent1, accent2]);

  const glass: React.CSSProperties = { background: "rgba(255,255,255,0.05)", backdropFilter: "blur(12px)", WebkitBackdropFilter: "blur(12px)", border: "1px solid rgba(255,255,255,0.1)" };

  return (
    <section className="relative flex h-screen min-h-[600px] w-full items-center overflow-hidden" style={{ background: bg, color: fg }}>
      <canvas ref={canvasRef} className="absolute inset-0 z-0 h-full w-full opacity-85" />
      {/* readability overlay */}
      <div className="pointer-events-none absolute inset-0 z-0" style={{ background: `linear-gradient(to right, ${bg}, ${bg}99 40%, transparent)` }} />

      {/* glass nav */}
      <div className="absolute inset-x-0 top-0 z-50 px-6">
        <div className={`mx-auto flex max-w-7xl items-center justify-between rounded-2xl px-6 transition-all ${scrolled ? "py-3" : "py-4"}`} style={{ ...glass, boxShadow: "0 8px 32px rgba(0,0,0,0.3)", marginTop: 16 }}>
          <div className="flex items-center gap-2">
            <span className="relative grid h-8 w-8 place-items-center rounded-full" style={{ background: `linear-gradient(135deg, ${accent1}, ${accent2})` }}>
              <span className="h-3 w-3 animate-pulse rounded-full bg-white" />
            </span>
            <span className="text-lg font-semibold tracking-wide">{logo}</span>
          </div>
          <nav className="hidden items-center gap-7 @[768px]:flex">
            {linkArr.map((l, i) => <a key={i} href="#" className="text-sm font-medium text-white/70 transition-colors hover:text-white">{l}</a>)}
          </nav>
          <button className="rounded-xl border border-white/20 bg-white/10 px-5 py-2 text-sm font-medium backdrop-blur-sm transition-all hover:bg-white/20">{navCta}</button>
        </div>
      </div>

      {/* hero content */}
      <div className="relative z-10 mx-auto flex w-full max-w-3xl flex-col items-center px-6 text-center @[900px]:mx-0 @[900px]:ml-[8%] @[900px]:items-start @[900px]:text-left">
        <span className="mb-6 inline-block rounded-full px-4 py-1.5 text-xs font-semibold uppercase tracking-wider" style={{ background: `${accent1}1a`, border: `1px solid ${accent1}4d`, color: "#a5b4fc" }}>{pill}</span>
        <h1 className="mb-6 font-bold leading-tight tracking-tight drop-shadow-lg" style={{ fontSize: "clamp(2.75rem, 7vw, 4.5rem)", background: "linear-gradient(to bottom right, #ffffff, #ffffff, #a5b4fc)", WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>{headline}</h1>
        <p className="mb-10 max-w-2xl font-light leading-relaxed text-white/60 @[900px]:text-xl">{subheadline}</p>
        <div className="flex w-full flex-col justify-center gap-4 @[640px]:w-auto @[640px]:flex-row @[900px]:justify-start">
          <button className="rounded-full px-8 py-4 font-medium transition-all hover:-translate-y-0.5" style={{ background: `linear-gradient(to right, ${accent1}, ${accent2})`, boxShadow: `0 10px 20px ${accent1}4d` }}>{cta1}</button>
          <button className="rounded-full border border-white/10 bg-white/5 px-8 py-4 font-medium backdrop-blur-md transition-all hover:border-white/30 hover:bg-white/10">{cta2}</button>
        </div>
      </div>
    </section>
  );
}
