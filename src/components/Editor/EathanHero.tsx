import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import * as THREE from "three";

const SCRAMBLE = "ABCDEFGHIJKLMNOPQRSTUVWXYZ#%&";

/** Cycles random chars before settling on `text`; re-runs when `text` changes. */
function ScrambleText({ text, className, style }: { text: string; className?: string; style?: React.CSSProperties }) {
  const [display, setDisplay] = useState(text);
  useEffect(() => {
    let frame = 0;
    const id = setInterval(() => {
      frame++;
      const revealed = Math.floor(frame / 2);
      setDisplay(text.split("").map((c, i) => (c === " " ? " " : i < revealed ? c : SCRAMBLE[Math.floor(Math.random() * SCRAMBLE.length)])).join(""));
      if (revealed >= text.length) clearInterval(id);
    }, 45);
    return () => clearInterval(id);
  }, [text]);
  return <span className={className} style={style}>{display}</span>;
}

/** Three.js deep-space particle field: repulsed + tinted acid-lime near the cursor. */
function ParticleField({ accent, line }: { accent: string; line: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(70, 1, 0.1, 1000);
    camera.position.z = 60;

    const N = 4000;
    const base = new Float32Array(N * 3);
    const pos = new Float32Array(N * 3);
    const col = new Float32Array(N * 3);
    const baseCol = new THREE.Color(0x2255aa);
    const hot = new THREE.Color(accent);
    for (let i = 0; i < N; i++) {
      const x = (Math.random() - 0.5) * 140, y = (Math.random() - 0.5) * 90, z = (Math.random() - 0.5) * 40;
      base[i * 3] = pos[i * 3] = x; base[i * 3 + 1] = pos[i * 3 + 1] = y; base[i * 3 + 2] = pos[i * 3 + 2] = z;
      col[i * 3] = baseCol.r; col[i * 3 + 1] = baseCol.g; col[i * 3 + 2] = baseCol.b;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
    const mat = new THREE.PointsMaterial({ size: 0.9, vertexColors: true, transparent: true, opacity: 0.7, blending: THREE.AdditiveBlending, depthWrite: false });
    const points = new THREE.Points(geo, mat);
    scene.add(points);

    // faint forward-streaking energy lines
    const L = 120;
    const lpos = new Float32Array(L * 6);
    for (let i = 0; i < L; i++) {
      const x = (Math.random() - 0.5) * 140, y = (Math.random() - 0.5) * 90, z = (Math.random() - 0.5) * 60;
      lpos[i * 6] = x; lpos[i * 6 + 1] = y; lpos[i * 6 + 2] = z;
      lpos[i * 6 + 3] = x; lpos[i * 6 + 4] = y; lpos[i * 6 + 5] = z + 6;
    }
    const lgeo = new THREE.BufferGeometry();
    lgeo.setAttribute("position", new THREE.BufferAttribute(lpos, 3));
    const lines = new THREE.LineSegments(lgeo, new THREE.LineBasicMaterial({ color: new THREE.Color(line), transparent: true, opacity: 0.2, blending: THREE.AdditiveBlending }));
    scene.add(lines);

    const mouse = new THREE.Vector2(-100, -100);
    const raycaster = new THREE.Raycaster();
    const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    const hit = new THREE.Vector3(1e9, 1e9, 0);
    const onMove = (e: MouseEvent) => {
      const r = canvas.getBoundingClientRect();
      mouse.x = ((e.clientX - r.left) / r.width) * 2 - 1;
      mouse.y = -((e.clientY - r.top) / r.height) * 2 + 1;
      raycaster.setFromCamera(mouse, camera);
      raycaster.ray.intersectPlane(plane, hit);
    };
    window.addEventListener("mousemove", onMove);

    const resize = () => {
      const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1;
      renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
      renderer.setSize(w, h, false);
      camera.aspect = w / h; camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const R = 22;
    let raf = 0;
    const tick = () => {
      const p = geo.attributes.position.array as Float32Array;
      const c = geo.attributes.color.array as Float32Array;
      for (let i = 0; i < N; i++) {
        const ix = i * 3;
        let x = p[ix], y = p[ix + 1], z = p[ix + 2];
        const dx = x - hit.x, dy = y - hit.y, dz = z - hit.z;
        const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
        let heat = 0;
        if (dist < R) {
          const f = (1 - dist / R) * 0.9;
          x += dx * f * 0.05; y += dy * f * 0.05; z += dz * f * 0.05;
          heat = (1 - dist / R) * 0.6;
        }
        // spring back to base
        x += (base[ix] - x) * 0.04; y += (base[ix + 1] - y) * 0.04; z += (base[ix + 2] - z) * 0.04;
        p[ix] = x; p[ix + 1] = y; p[ix + 2] = z;
        c[ix] = baseCol.r + (hot.r - baseCol.r) * heat;
        c[ix + 1] = baseCol.g + (hot.g - baseCol.g) * heat;
        c[ix + 2] = baseCol.b + (hot.b - baseCol.b) * heat;
      }
      geo.attributes.position.needsUpdate = true;
      geo.attributes.color.needsUpdate = true;
      // drift lines toward camera, recycle
      const lp = lgeo.attributes.position.array as Float32Array;
      for (let i = 0; i < L * 6; i += 3) {
        lp[i + 2] += 0.4;
        if (lp[i + 2] > 40) lp[i + 2] -= 100;
      }
      lgeo.attributes.position.needsUpdate = true;
      points.rotation.y += 0.0004;
      lines.rotation.y = points.rotation.y;
      renderer.render(scene, camera);
      raf = requestAnimationFrame(tick);
    };
    tick();

    return () => {
      cancelAnimationFrame(raf); ro.disconnect(); window.removeEventListener("mousemove", onMove);
      geo.dispose(); mat.dispose(); lgeo.dispose(); (lines.material as THREE.Material).dispose(); renderer.dispose();
    };
  }, [accent, line]);
  return <canvas ref={ref} className="absolute inset-0 z-0 h-full w-full" />;
}

interface EathanHeroProps {
  logo?: string;
  links?: string;
  action?: string;
  headTop?: string;
  words?: string;
  bio?: string;
  heroImage?: string;
  marquee?: string;
  accent?: string;
  bg?: string;
  fg?: string;
  lineColor?: string;
}

/** High-contrast creative-director portfolio hero. */
export default function EathanHero({
  logo = "EATHAN",
  links = "ARCHIVE | PROCESS | LABS",
  action = "COMMISSION",
  headTop = "DESIGN WITH",
  words = "PURPOSE | IMPACT | INTENT",
  bio = "I'm Eathan — a freelance UI/UX designer crafting bold, high-contrast digital experiences that are intuitive, impactful, and built to stand out.",
  heroImage = "https://strvid.nyc3.cdn.digitaloceanspaces.com/motionsite/hero_main_1.png.png",
  marquee = "EATHAN ROY // CREATIVE DIRECTOR //",
  accent = "#CCFF00",
  bg = "#030014",
  fg = "#ffffff",
  lineColor = "#88aaff",
}: EathanHeroProps) {
  const linkArr = links.split("|").map((s) => s.trim()).filter(Boolean);
  const wordArr = words.split("|").map((s) => s.trim()).filter(Boolean);
  const [wi, setWi] = useState(0);
  const [bioKey, setBioKey] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setWi((x) => (x + 1) % Math.max(1, wordArr.length)), 4000);
    return () => clearInterval(id);
  }, [wordArr.length]);
  useEffect(() => {
    const id = setInterval(() => setBioKey((k) => k + 1), 7000);
    return () => clearInterval(id);
  }, []);
  const marqueeText = (marquee + " ").repeat(4);

  return (
    <section className="relative flex min-h-screen w-full flex-col overflow-hidden" style={{ background: bg, color: fg }}>
      <ParticleField accent={accent} line={lineColor} />

      {/* header */}
      <header className="relative z-30 flex items-center justify-between px-6 py-6 @[768px]:px-12">
        <div className="group flex items-center gap-3">
          <span className="text-xl font-black uppercase tracking-widest" style={{ fontFamily: "'Anton', Impact, sans-serif" }}>{logo}</span>
          <span className="grid h-10 w-10 place-items-center rounded-full text-black transition-transform duration-500 group-hover:rotate-180" style={{ background: accent }}>✦</span>
        </div>
        <nav className="hidden items-center gap-8 font-mono text-xs uppercase tracking-widest @[768px]:flex" style={{ color: `${fg}80` }}>
          {linkArr.map((l, i) => <a key={i} href="#" className="transition-colors hover:text-white">{l}</a>)}
        </nav>
        <button className="rounded-full border px-5 py-2 font-mono text-xs uppercase tracking-widest transition-colors" style={{ borderColor: accent, color: accent }} onMouseEnter={(e) => { e.currentTarget.style.background = accent; e.currentTarget.style.color = "#000"; }} onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = accent; }}>{action}</button>
      </header>

      {/* hero image cut-out */}
      <img src={heroImage} alt="Eathan" className="pointer-events-none absolute bottom-0 left-1/2 z-10 h-[85%] max-w-none -translate-x-1/2 object-contain grayscale @[768px]:h-[100%]" style={{ filter: "brightness(0.95) contrast(1.25) grayscale(1) drop-shadow(0 25px 50px rgba(0,0,0,0.5))" }} draggable={false} />

      {/* hero content */}
      <div className="relative z-20 flex flex-1 flex-col items-center justify-center px-6 text-center">
        <h1 className="font-black uppercase leading-[0.85]" style={{ fontFamily: "'Anton', Impact, sans-serif" }}>
          <span className="block" style={{ color: "transparent", WebkitTextStroke: `1px ${fg}`, fontSize: "clamp(1.75rem, 7vw, 4.5rem)" }}>{headTop}</span>
          <ScrambleText key={wordArr[wi]} text={wordArr[wi] || ""} className="block" style={{ color: accent, fontSize: "clamp(3rem, 16vw, 11rem)" }} />
        </h1>
        <motion.p key={bioKey} className="mt-8 max-w-xl font-mono text-sm leading-relaxed @[768px]:text-base" style={{ color: `${fg}b3` }}>
          {bio.split("").map((ch, i) => (
            <motion.span key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.02, duration: 0.05 }}>{ch}</motion.span>
          ))}
        </motion.p>
      </div>

      {/* footer marquee */}
      <div className="pointer-events-none absolute bottom-0 left-0 z-30 w-full overflow-hidden">
        <div className="animate-[eathan-marq_20s_linear_infinite] whitespace-nowrap font-black uppercase" style={{ fontFamily: "'Anton', Impact, sans-serif", fontSize: "clamp(3rem, 12vw, 9rem)", color: "transparent", WebkitTextStroke: `1px ${fg}26`, lineHeight: 1 }}>{marqueeText}</div>
      </div>
      <style>{"@keyframes eathan-marq{from{transform:translateX(0)}to{transform:translateX(-50%)}}"}</style>
    </section>
  );
}
