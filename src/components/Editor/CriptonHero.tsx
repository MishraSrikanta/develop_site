import { useRef, useMemo, useState, useEffect } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

const BITCOIN_URL = "https://strvid.nyc3.cdn.digitaloceanspaces.com/motionsite/bitcoin.png";

// particle field data at module scope (stable across renders)
const PARTICLES = Array.from({ length: 200 }, () => ({
  x: (Math.random() - 0.5) * 35,
  y: (Math.random() - 0.5) * 35,
  z: (Math.random() - 0.5) * 30 - 5,
  s: 0.05 + Math.random() * 0.15,
  spd: 0.1 + Math.random() * 0.4,
  rot: 0.1 + Math.random() * 0.5,
}));

function Coin() {
  const g = useRef<THREE.Group>(null);
  const { viewport } = useThree();
  const mobile = viewport.width < 6;
  const [tex, setTex] = useState<THREE.Texture | null>(null);
  useEffect(() => {
    const loader = new THREE.TextureLoader();
    loader.setCrossOrigin("anonymous");
    loader.load(
      BITCOIN_URL,
      (t) => {
        t.colorSpace = THREE.SRGBColorSpace;
        setTex(t);
      },
      undefined,
      () => setTex(null),
    );
  }, []);
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const m = g.current;
    if (!m) return;
    const baseY = mobile ? -2.5 : 0;
    m.position.set(mobile ? 0 : 2.5, Math.sin(t * 0.5) * 0.2 + baseY, 0);
    m.rotation.y = t * 0.2;
    m.rotation.x = state.pointer.y * 0.2;
    m.rotation.z = state.pointer.x * 0.1;
    m.scale.setScalar(mobile ? 0.54 : 0.765);
  });
  return (
    <group ref={g}>
      {/* gold rim / body */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[2.8, 2.8, 0.4, 64]} />
        <meshStandardMaterial color="#b8860b" metalness={0.9} roughness={0.15} />
      </mesh>
      {/* circular faces (fall back to a solid gold disc if the texture can't load) */}
      <mesh position={[0, 0, 0.205]}>
        <circleGeometry args={[2.72, 64]} />
        <meshStandardMaterial color={tex ? "#ffffff" : "#f0c040"} map={tex ?? undefined} metalness={0.7} roughness={0.25} envMapIntensity={1.5} />
      </mesh>
      <mesh position={[0, 0, -0.205]} rotation={[0, Math.PI, 0]}>
        <circleGeometry args={[2.72, 64]} />
        <meshStandardMaterial color={tex ? "#ffffff" : "#f0c040"} map={tex ?? undefined} metalness={0.7} roughness={0.25} envMapIntensity={1.5} />
      </mesh>
    </group>
  );
}

function Particles() {
  const ref = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const mesh = ref.current;
    if (!mesh) return;
    for (let i = 0; i < PARTICLES.length; i++) {
      const p = PARTICLES[i];
      dummy.position.set(p.x + Math.sin(t * p.spd) * 2, p.y + Math.cos(t * p.spd) * 2, p.z);
      dummy.rotation.set(t * p.rot, t * p.rot, 0);
      dummy.scale.setScalar(p.s);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
    mesh.position.x = -state.pointer.x * 0.5;
    mesh.position.y = -state.pointer.y * 0.5;
  });
  return (
    <instancedMesh ref={ref} args={[undefined as unknown as THREE.BufferGeometry, undefined as unknown as THREE.Material, 200]}>
      <icosahedronGeometry args={[1, 0]} />
      <meshStandardMaterial color="#05051a" emissive="#5b21b6" emissiveIntensity={0.6} roughness={0.1} metalness={0.9} />
    </instancedMesh>
  );
}

function Terrain({ color }: { color: string }) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    if (ref.current) ref.current.position.z = (state.clock.elapsedTime * 2) % 2;
  });
  return (
    <mesh ref={ref} rotation={[-Math.PI / 2, 0, 0]} position={[0, -4, 0]}>
      <planeGeometry args={[100, 100, 50, 50]} />
      <meshBasicMaterial color={color} wireframe transparent opacity={0.1} />
    </mesh>
  );
}

interface CriptonHeroProps {
  logo?: string; links?: string; navCta?: string; label?: string;
  headPre?: string; gradientWord?: string; paragraph?: string; cta1?: string; cta2?: string;
  accent?: string; accent2?: string; bg?: string; fg?: string;
}

/** DeFi hero: R3F bitcoin coin, floating particles & wireframe terrain + glass nav. */
export default function CriptonHero({
  logo = "Cripton",
  links = "Home | Markets | Features | About | Docs",
  navCta = "Get Started",
  label = "Future of Finance",
  headPre = "The Next Generation of",
  gradientWord = "Crypto",
  paragraph = "Cripton is a decentralized finance ecosystem built for speed, security, and scalability — trade, stake, and grow across chains.",
  cta1 = "Start Trading",
  cta2 = "Explore Features",
  accent = "#7c3aed",
  accent2 = "#3b82f6",
  bg = "#030308",
  fg = "#ffffff",
}: CriptonHeroProps) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const linkArr = links.split("|").map((s) => s.trim()).filter(Boolean);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <section className="relative h-screen min-h-[800px] w-full overflow-hidden" style={{ background: bg, color: fg }}>
      <Canvas className="absolute inset-0 z-0" camera={{ position: [0, 0, 10], fov: 45 }} gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }} dpr={[1, 2]}>
        <color attach="background" args={[bg]} />
        <fog attach="fog" args={[bg, 8, 30]} />
        <ambientLight intensity={0.2} />
        <pointLight position={[10, 10, 10]} intensity={1.5} color={accent} />
        <pointLight position={[-10, -10, -10]} intensity={1} color={accent2} />
        <directionalLight position={[0, 5, 5]} intensity={1.5} color="#ffffff" />
        <Coin />
        <Particles />
        <Terrain color={accent2} />
      </Canvas>

      {/* vignette blend */}
      <div className="pointer-events-none absolute inset-0 z-[1]" style={{ background: `radial-gradient(circle at 65% 50%, ${accent}1a, transparent 60%)`, boxShadow: "inset 0 0 150px rgba(3,3,8,0.9)" }} />

      {/* navbar */}
      <div className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${scrolled ? "py-4" : "py-8"}`} style={scrolled ? { background: `${bg}99`, backdropFilter: "blur(20px)", borderBottom: "1px solid rgba(255,255,255,0.1)" } : {}}>
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6">
          <div className="flex items-center gap-2">
            <span className="relative grid h-8 w-8 place-items-center" style={{ color: accent }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" /></svg>
              <span className="absolute -right-1 -top-1 h-2 w-2 rounded-sm blur-[2px]" style={{ background: accent2 }} />
            </span>
            <span className="font-bold" style={{ letterSpacing: "0.2em" }}>{logo}</span>
          </div>
          <nav className="hidden items-center gap-12 @[900px]:flex">
            {linkArr.map((l, i) => <a key={i} href="#" className="text-sm text-gray-400 transition-colors hover:text-white">{l}</a>)}
          </nav>
          <button className="hidden items-center gap-2 rounded-full border border-white/10 px-5 py-2 text-sm text-gray-200 transition-colors hover:bg-white/5 hover:text-white @[900px]:flex">
            <span className="h-2 w-2 rounded-full" style={{ background: "#5b21b6", boxShadow: "0 0 8px rgba(91,33,182,0.8)" }} />{navCta}
          </button>
          <button onClick={() => setOpen((o) => !o)} className="text-white @[900px]:hidden" aria-label="Menu">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d={open ? "M18 6 6 18M6 6l12 12" : "M3 12h18M3 6h18M3 18h18"} /></svg>
          </button>
        </div>
        {open && (
          <div className="mx-4 mt-3 rounded-2xl p-6 @[900px]:hidden" style={{ background: `${bg}f2`, backdropFilter: "blur(12px)", border: "1px solid rgba(255,255,255,0.1)" }}>
            <div className="flex flex-col gap-3">{linkArr.map((l, i) => <a key={i} href="#" className="text-lg text-gray-300 hover:text-white">{l}</a>)}</div>
            <button className="mt-4 w-full rounded-full py-3 text-sm font-semibold text-white" style={{ background: `linear-gradient(to right, ${accent}, ${accent2})` }}>{navCta}</button>
          </div>
        )}
      </div>

      {/* hero content */}
      <div className="pointer-events-none absolute inset-0 z-10 flex justify-center">
        <div className="mx-auto flex w-full max-w-7xl items-center px-6">
          <div className="pointer-events-auto w-full pt-32 text-center @[900px]:w-[45%] @[900px]:pt-0 @[900px]:text-left">
            <div className="mb-6 flex items-center justify-center gap-2 text-xs font-semibold uppercase @[900px]:justify-start" style={{ letterSpacing: "0.2em", color: accent }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M13 2 3 14h7l-1 8 10-12h-7z" /></svg>{label}
            </div>
            <h1 className="font-bold leading-[1.1] tracking-tight" style={{ fontSize: "clamp(2.75rem, 7vw, 5rem)" }}>
              {headPre}{" "}
              <span className="relative inline-block" style={{ backgroundImage: `linear-gradient(to right, ${accent}, ${accent2})`, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>{gradientWord}</span>
            </h1>
            <p className="mx-auto mt-6 max-w-lg text-lg font-light leading-relaxed text-gray-400 @[900px]:mx-0 @[900px]:text-xl">{paragraph}</p>
            <div className="mt-10 flex flex-wrap justify-center gap-4 @[900px]:justify-start">
              <button className="group inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-semibold text-white transition-all hover:-translate-y-0.5" style={{ background: `linear-gradient(to right, ${accent}, ${accent2})`, boxShadow: "0 0 20px rgba(99,102,241,0.4)" }}>
                {cta1}<svg className="transition-transform group-hover:translate-x-1" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M12 5l7 7-7 7" /></svg>
              </button>
              <button className="group inline-flex items-center gap-2 rounded-full border border-white/10 bg-black/20 px-7 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-white/5">
                {cta2}<svg className="transition-transform group-hover:translate-x-1" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M12 5l7 7-7 7" /></svg>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* scroll indicator */}
      <div className="pointer-events-none absolute bottom-8 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-2">
        <div className="flex h-8 w-5 items-start justify-center rounded-full border border-white/20 pt-1.5">
          <span className="h-1.5 w-1.5 animate-bounce rounded-full" style={{ background: accent, boxShadow: `0 0 8px ${accent}` }} />
        </div>
        <span className="uppercase text-gray-500" style={{ fontSize: "0.65rem", letterSpacing: "0.2em" }}>Scroll to discover</span>
      </div>
    </section>
  );
}
