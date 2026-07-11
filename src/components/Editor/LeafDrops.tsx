import { useEffect, useRef } from "react";
import * as THREE from "three";

interface LeafDropsProps {
  eyebrow?: string; title?: string; subtitle?: string;
  interval?: number;          // seconds between drops
  lightIntensity?: number; lightColor?: string; reflectivity?: number;
  leafColor?: string; bgTop?: string; bgBottom?: string; exposure?: number;
  accent?: string; bg?: string; fg?: string;
}
const col = (hex: string) => new THREE.Color(hex);

/** Macro scene: a cordate (heart-shaped) leaf with realistic, glass-refractive
 *  pendant droplets that grow at the tip, detach and fall, sun-glinting, over a
 *  blurred bokeh background. Framed to the left–mid of the frame. */
export default function LeafDrops({
  eyebrow = "Morning Dew",
  title = "A Single Drop",
  subtitle = "Caught at the tip of a leaf — swelling, glinting, letting go.",
  interval = 1.6,
  lightIntensity = 3, lightColor = "#fff4e0", reflectivity = 0.85,
  leafColor = "#3c7d34", bgTop = "#cfe8d0", bgBottom = "#20402a", exposure = 1.05,
  accent = "#bfe6b0", bg = "#0a140d", fg = "#ffffff",
}: LeafDropsProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const params = useRef<any>({});
  params.current = { interval, lightIntensity, lightColor, reflectivity, leafColor, bgTop, bgBottom, exposure };

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = exposure;
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
    camera.position.set(0, -0.4, 8.4);

    // environment (equirect gradient) so droplets get colored reflections/refraction
    const ec = document.createElement("canvas"); ec.width = 512; ec.height = 256;
    const eg = ec.getContext("2d")!; const egrad = eg.createLinearGradient(0, 0, 0, 256);
    egrad.addColorStop(0, "#e8f4e6"); egrad.addColorStop(0.5, "#8fbf86"); egrad.addColorStop(1, "#1c3a22");
    eg.fillStyle = egrad; eg.fillRect(0, 0, 512, 256);
    eg.fillStyle = "rgba(255,250,220,0.9)"; eg.beginPath(); eg.arc(380, 70, 26, 0, Math.PI * 2); eg.fill(); // sun in env
    const envTex = new THREE.CanvasTexture(ec); envTex.mapping = THREE.EquirectangularReflectionMapping;
    scene.environment = envTex;

    // blurred bokeh backdrop (fake macro depth-of-field)
    const bc = document.createElement("canvas"); bc.width = bc.height = 512; const bx = bc.getContext("2d")!;
    const bgGrad = bx.createLinearGradient(0, 0, 0, 512); bgGrad.addColorStop(0, bgTop); bgGrad.addColorStop(1, bgBottom);
    bx.fillStyle = bgGrad; bx.fillRect(0, 0, 512, 512);
    bx.filter = "blur(14px)";
    for (let i = 0; i < 26; i++) { const r = 20 + Math.random() * 70; bx.fillStyle = `rgba(${200 + Math.random() * 55|0},${230 + Math.random() * 25|0},${170 + Math.random() * 60|0},${0.10 + Math.random() * 0.18})`; bx.beginPath(); bx.arc(Math.random() * 512, Math.random() * 512, r, 0, Math.PI * 2); bx.fill(); }
    const backdrop = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(bc) }));
    backdrop.position.set(0, 0, -14); scene.add(backdrop);

    // lights
    scene.add(new THREE.AmbientLight(0xffffff, 0.5));
    scene.add(new THREE.HemisphereLight(col(bgTop), col(bgBottom), 0.7));
    const sun = new THREE.DirectionalLight(col(lightColor), lightIntensity);
    sun.position.set(-6, 6, 6); scene.add(sun);

    // ---- cordate (heart-shaped) leaf ----
    const leaf = new THREE.Group();
    const shape = new THREE.Shape();
    shape.moveTo(0, -3.0);                                   // tip (bottom — where drops form)
    shape.bezierCurveTo(1.7, -1.9, 2.1, 0.6, 1.05, 1.85);    // right edge up to right lobe
    shape.bezierCurveTo(0.62, 2.45, 0.22, 2.05, 0, 1.4);     // right lobe → notch (base near stem)
    shape.bezierCurveTo(-0.22, 2.05, -0.62, 2.45, -1.05, 1.85);
    shape.bezierCurveTo(-2.1, 0.6, -1.7, -1.9, 0, -3.0);
    const leafGeo = new THREE.ShapeGeometry(shape, 48);
    // cup + midrib crease so it reads 3D and channels the drop to the tip
    const pos = leafGeo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), y = pos.getY(i); pos.setZ(i, -0.18 * x * x - Math.abs(x) * 0.05 + (y > 0 ? -0.1 * y : 0.04 * y)); }
    leafGeo.computeVertexNormals();
    // vein texture
    const lc = document.createElement("canvas"); lc.width = lc.height = 512; const lg = lc.getContext("2d")!;
    lg.fillStyle = "#ffffff"; lg.fillRect(0, 0, 512, 512);
    lg.strokeStyle = "rgba(255,255,255,0.85)"; lg.lineWidth = 6; lg.beginPath(); lg.moveTo(256, 40); lg.lineTo(256, 480); lg.stroke(); // midrib
    lg.lineWidth = 2.5; lg.strokeStyle = "rgba(255,255,255,0.5)";
    for (let i = 0; i < 9; i++) { const y = 90 + i * 42; lg.beginPath(); lg.moveTo(256, y); lg.lineTo(256 + (140 - i * 8), y - 44); lg.stroke(); lg.beginPath(); lg.moveTo(256, y); lg.lineTo(256 - (140 - i * 8), y - 44); lg.stroke(); }
    const veinTex = new THREE.CanvasTexture(lc);
    const leafMat = new THREE.MeshPhysicalMaterial({ color: col(leafColor), roughness: 0.5, metalness: 0, clearcoat: 0.5, clearcoatRoughness: 0.4, sheen: 0.4, sheenColor: col("#bfe6a0"), side: THREE.DoubleSide, map: veinTex });
    leafMat.map!.needsUpdate = true;
    const leafMesh = new THREE.Mesh(leafGeo, leafMat);
    leaf.add(leafMesh);
    // stem
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 1.6, 8), new THREE.MeshStandardMaterial({ color: col(leafColor).multiplyScalar(0.7), roughness: 0.7 }));
    stem.position.set(0, 2.6, 0); leaf.add(stem);
    leaf.rotation.set(0.25, -0.35, 0.06);
    scene.add(leaf);

    // droplet material (glass, refractive)
    const dropMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, transmission: 1, thickness: 0.6, roughness: 0.02, metalness: 0, ior: 1.333, clearcoat: 1, clearcoatRoughness: 0.02, transparent: true, envMapIntensity: 1.4 });
    const sphere = new THREE.SphereGeometry(1, 24, 24);

    // clinging beads scattered on the leaf
    for (let i = 0; i < 7; i++) {
      const b = new THREE.Mesh(sphere, dropMat);
      const bx2 = (Math.random() - 0.5) * 2.0, by2 = -2.2 + Math.random() * 3.4;
      b.position.set(bx2, by2, -0.18 * bx2 * bx2 + 0.14);
      const s = 0.06 + Math.random() * 0.1; b.scale.set(s, s * 0.7, s); leaf.add(b);
    }

    // pendant drop at the tip (grows → detaches) + falling drops
    const tip = new THREE.Vector3(0, -3.0, 0.05); leaf.localToWorld(tip);
    const pendant = new THREE.Mesh(sphere, dropMat); pendant.scale.setScalar(0.001); scene.add(pendant);
    type Fall = { m: THREE.Mesh; vy: number; wob: number };
    const falling: Fall[] = [];
    let sinceDrop = 0;

    const resize = () => {
      const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1;
      renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
      // frame the subject on the left–mid of the div
      camera.setViewOffset(w * 1.42, h, w * 0.42, 0, w, h);
    };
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
      renderer.toneMappingExposure = P.exposure;
      sun.intensity = P.lightIntensity; sun.color.set(P.lightColor);
      leafMat.color.set(P.leafColor);
      dropMat.roughness = (1 - P.reflectivity) * 0.15; dropMat.clearcoatRoughness = (1 - P.reflectivity) * 0.1; dropMat.envMapIntensity = 0.6 + P.reflectivity * 1.6; dropMat.thickness = 0.4 + P.reflectivity * 0.6;

      // pendant grows then detaches
      sinceDrop += dt;
      const prog = Math.min(1, sinceDrop / Math.max(0.2, P.interval));
      const grow = prog * prog;
      pendant.position.copy(tip); pendant.position.y -= grow * 0.28;
      pendant.scale.set(0.14 * grow + 0.02, (0.14 + 0.12 * prog) * grow + 0.02, 0.14 * grow + 0.02); // swells + elongates (teardrop)
      if (sinceDrop >= P.interval) {
        sinceDrop = 0;
        if (falling.length < 26) {
          const m = new THREE.Mesh(sphere, dropMat);
          m.position.copy(pendant.position); m.scale.setScalar(0.16);
          falling.push({ m, vy: -0.4, wob: Math.random() * 6.28 }); scene.add(m);
        }
      }

      // falling drops: gravity + surface-tension elongation + wobble
      for (let i = falling.length - 1; i >= 0; i--) {
        const f = falling[i];
        f.vy -= 9.8 * dt * 0.6; f.m.position.y += f.vy * dt;
        f.m.position.x += Math.sin(t * 6 + f.wob) * dt * 0.05;
        const el = Math.min(0.4, Math.abs(f.vy) * 0.06);
        f.m.scale.set(0.16 - el * 0.12, 0.16 + el, 0.16 - el * 0.12);
        if (f.m.position.y < -6) { scene.remove(f.m); falling.splice(i, 1); }
      }

      leaf.rotation.z = 0.06 + Math.sin(t * 0.6) * 0.02;   // faint breeze
      camera.position.x = Math.sin(t * 0.2) * 0.12;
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
