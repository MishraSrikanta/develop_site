import { useEffect, useRef } from "react";
import * as THREE from "three";

interface LeafDropsSideProps {
  eyebrow?: string; title?: string; subtitle?: string;
  interval?: number; dropSize?: number;
  lightIntensity?: number; lightColor?: string; reflectivity?: number;
  leafColor?: string; bgTop?: string; bgBottom?: string; exposure?: number;
  accent?: string; bg?: string; fg?: string;
}
const col = (hex: string) => new THREE.Color(hex);

/** Macro scene: a cordate leaf angled sideways and tilted, big glass-refractive
 *  droplets forming at the side tip and falling straight down, sun-glinting, over
 *  a blurred bokeh background. Framed to the left of the frame. */
export default function LeafDropsSide({
  eyebrow = "Still Life",
  title = "The Weight of a Drop",
  subtitle = "Held at the leaf's edge until gravity wins — big enough to hold the whole sky.",
  interval = 1.8, dropSize = 0.32,
  lightIntensity = 3.2, lightColor = "#fff4e0", reflectivity = 0.9,
  leafColor = "#3f8a3a", bgTop = "#d4ead2", bgBottom = "#1c3a26", exposure = 1.05,
  accent = "#bfe6b0", bg = "#0a140d", fg = "#ffffff",
}: LeafDropsSideProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const params = useRef<any>({});
  params.current = { interval, dropSize, lightIntensity, lightColor, reflectivity, leafColor, bgTop, bgBottom, exposure };

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = exposure;
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
    camera.position.set(0.4, 0.3, 8.2);

    // environment for droplet reflections/refraction
    const ec = document.createElement("canvas"); ec.width = 512; ec.height = 256;
    const eg = ec.getContext("2d")!; const egrad = eg.createLinearGradient(0, 0, 0, 256);
    egrad.addColorStop(0, "#eaf5e7"); egrad.addColorStop(0.5, "#94c489"); egrad.addColorStop(1, "#1c3a22");
    eg.fillStyle = egrad; eg.fillRect(0, 0, 512, 256);
    eg.fillStyle = "rgba(255,250,220,0.95)"; eg.beginPath(); eg.arc(150, 64, 30, 0, Math.PI * 2); eg.fill();
    const envTex = new THREE.CanvasTexture(ec); envTex.mapping = THREE.EquirectangularReflectionMapping;
    scene.environment = envTex;

    // blurred bokeh backdrop
    const bc = document.createElement("canvas"); bc.width = bc.height = 512; const bx = bc.getContext("2d")!;
    const bgGrad = bx.createLinearGradient(0, 0, 0, 512); bgGrad.addColorStop(0, bgTop); bgGrad.addColorStop(1, bgBottom);
    bx.fillStyle = bgGrad; bx.fillRect(0, 0, 512, 512);
    bx.filter = "blur(15px)";
    for (let i = 0; i < 26; i++) { const r = 24 + Math.random() * 72; bx.fillStyle = `rgba(${200 + Math.random() * 55|0},${230 + Math.random() * 25|0},${170 + Math.random() * 60|0},${0.10 + Math.random() * 0.18})`; bx.beginPath(); bx.arc(Math.random() * 512, Math.random() * 512, r, 0, Math.PI * 2); bx.fill(); }
    const backdrop = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(bc) }));
    backdrop.position.set(0, 0, -14); scene.add(backdrop);

    // lights
    scene.add(new THREE.AmbientLight(0xffffff, 0.5));
    scene.add(new THREE.HemisphereLight(col(bgTop), col(bgBottom), 0.7));
    const sun = new THREE.DirectionalLight(col(lightColor), lightIntensity);
    sun.position.set(-6, 5, 6); scene.add(sun);

    // cordate leaf, angled sideways + tilted
    const leaf = new THREE.Group();
    const shape = new THREE.Shape();
    shape.moveTo(0, -3.0);
    shape.bezierCurveTo(1.7, -1.9, 2.1, 0.6, 1.05, 1.85);
    shape.bezierCurveTo(0.62, 2.45, 0.22, 2.05, 0, 1.4);
    shape.bezierCurveTo(-0.22, 2.05, -0.62, 2.45, -1.05, 1.85);
    shape.bezierCurveTo(-2.1, 0.6, -1.7, -1.9, 0, -3.0);
    const leafGeo = new THREE.ShapeGeometry(shape, 48);
    const pos = leafGeo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), y = pos.getY(i); pos.setZ(i, -0.18 * x * x - Math.abs(x) * 0.05 + (y > 0 ? -0.1 * y : 0.04 * y)); }
    leafGeo.computeVertexNormals();
    const lc = document.createElement("canvas"); lc.width = lc.height = 512; const lg = lc.getContext("2d")!;
    lg.fillStyle = "#ffffff"; lg.fillRect(0, 0, 512, 512);
    lg.strokeStyle = "rgba(255,255,255,0.85)"; lg.lineWidth = 6; lg.beginPath(); lg.moveTo(256, 40); lg.lineTo(256, 480); lg.stroke();
    lg.lineWidth = 2.5; lg.strokeStyle = "rgba(255,255,255,0.5)";
    for (let i = 0; i < 9; i++) { const y = 90 + i * 42; lg.beginPath(); lg.moveTo(256, y); lg.lineTo(256 + (140 - i * 8), y - 44); lg.stroke(); lg.beginPath(); lg.moveTo(256, y); lg.lineTo(256 - (140 - i * 8), y - 44); lg.stroke(); }
    const veinTex = new THREE.CanvasTexture(lc);
    const leafMat = new THREE.MeshPhysicalMaterial({ color: col(leafColor), roughness: 0.5, metalness: 0, clearcoat: 0.5, clearcoatRoughness: 0.4, sheen: 0.4, sheenColor: col("#bfe6a0"), side: THREE.DoubleSide, map: veinTex });
    leaf.add(new THREE.Mesh(leafGeo, leafMat));
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 1.6, 8), new THREE.MeshStandardMaterial({ color: col(leafColor).multiplyScalar(0.7), roughness: 0.7 }));
    stem.position.set(0, 2.6, 0); leaf.add(stem);
    // sideways + tilt so the tip points down to the right → drop hangs off the edge
    leaf.position.set(-1.7, 1.5, 0);
    leaf.rotation.set(0.22, -0.5, -1.18);
    scene.add(leaf);

    // droplet material (glass, refractive)
    const dropMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, transmission: 1, thickness: 0.7, roughness: 0.02, metalness: 0, ior: 1.333, clearcoat: 1, clearcoatRoughness: 0.02, transparent: true, envMapIntensity: 1.5 });
    const sphere = new THREE.SphereGeometry(1, 28, 28);

    // a couple of clinging beads on the blade
    for (let i = 0; i < 5; i++) { const b = new THREE.Mesh(sphere, dropMat); const bx2 = (Math.random() - 0.5) * 1.6, by2 = -2.0 + Math.random() * 3.0; b.position.set(bx2, by2, -0.18 * bx2 * bx2 + 0.16); const s = dropSize * (0.4 + Math.random() * 0.4); b.scale.set(s, s * 0.7, s); leaf.add(b); }

    // pendant at the (side) tip → detaches → falls straight down
    const tip = new THREE.Vector3(0, -3.0, 0.06); leaf.localToWorld(tip);
    const pendant = new THREE.Mesh(sphere, dropMat); pendant.scale.setScalar(0.001); scene.add(pendant);
    type Fall = { m: THREE.Mesh; vy: number; wob: number };
    const falling: Fall[] = [];
    let sinceDrop = 0;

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
      const ds = P.dropSize;
      renderer.toneMappingExposure = P.exposure;
      sun.intensity = P.lightIntensity; sun.color.set(P.lightColor);
      leafMat.color.set(P.leafColor);
      dropMat.roughness = (1 - P.reflectivity) * 0.15; dropMat.clearcoatRoughness = (1 - P.reflectivity) * 0.1; dropMat.envMapIntensity = 0.6 + P.reflectivity * 1.7; dropMat.thickness = 0.4 + P.reflectivity * 0.8;

      // pendant swells at the side tip then detaches
      sinceDrop += dt;
      const prog = Math.min(1, sinceDrop / Math.max(0.2, P.interval));
      const grow = prog * prog;
      pendant.position.copy(tip); pendant.position.y -= grow * ds * 1.6;   // sags as it grows
      pendant.scale.set(ds * grow + 0.01, (ds + ds * 0.8 * prog) * grow + 0.01, ds * grow + 0.01);  // swells + teardrop
      if (sinceDrop >= P.interval) {
        sinceDrop = 0;
        if (falling.length < 24) { const m = new THREE.Mesh(sphere, dropMat); m.position.copy(pendant.position); m.scale.setScalar(ds); falling.push({ m, vy: -0.4, wob: Math.random() * 6.28 }); scene.add(m); }
      }

      // falling drops: gravity straight down + surface-tension elongation + wobble
      for (let i = falling.length - 1; i >= 0; i--) {
        const f = falling[i];
        f.vy -= 9.8 * dt * 0.6; f.m.position.y += f.vy * dt;
        f.m.position.x += Math.sin(t * 6 + f.wob) * dt * 0.04;
        const el = Math.min(0.5, Math.abs(f.vy) * 0.06);
        f.m.scale.set(ds * (1 - el * 0.6), ds * (1 + el), ds * (1 - el * 0.6));
        if (f.m.position.y < -6) { scene.remove(f.m); falling.splice(i, 1); }
      }

      leaf.rotation.z = -1.18 + Math.sin(t * 0.6) * 0.02;   // faint breeze
      camera.position.x = 0.4 + Math.sin(t * 0.2) * 0.1;
      camera.lookAt(-0.3, 0.2, 0);
      renderer.render(scene, camera);
    };
    tick();

    return () => { cancelAnimationFrame(raf); ro.disconnect(); leafGeo.dispose(); leafMat.dispose(); dropMat.dispose(); sphere.dispose(); envTex.dispose(); renderer.dispose(); };
  }, []);

  return (
    <section className="relative flex min-h-screen w-full items-center overflow-hidden" style={{ background: bg, color: fg }}>
      <canvas ref={ref} className="pointer-events-none absolute inset-0 z-0 h-full w-full" />
      <div className="relative z-10 ml-auto mr-[6%] max-w-md px-6 text-right @[900px]:mr-[10%]">
        <div className="mb-4 text-xs font-medium uppercase tracking-[0.3em]" style={{ color: accent }}>{eyebrow}</div>
        <h1 className="font-semibold leading-[1.05] tracking-tight" style={{ fontSize: "clamp(2.25rem, 6vw, 4.5rem)", textShadow: `0 2px 30px rgba(0,0,0,0.4)` }}>{title}</h1>
        <p className="mt-5 leading-relaxed" style={{ color: `${fg}cc` }}>{subtitle}</p>
      </div>
    </section>
  );
}
