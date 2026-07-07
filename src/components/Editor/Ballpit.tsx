import { useEffect, useRef } from "react";
import {
  Clock, PerspectiveCamera, Scene, WebGLRenderer, SRGBColorSpace, MathUtils,
  Vector2, Vector3, MeshPhysicalMaterial, Color, Object3D, InstancedMesh,
  PMREMGenerator, SphereGeometry, AmbientLight, PointLight, ACESFilmicToneMapping,
  Raycaster, Plane,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

/** Minimal three.js renderer/loop harness sized to its parent element. */
class X {
  cfg: any; ro?: ResizeObserver; io?: IntersectionObserver; raf = 0; clock = new Clock();
  state = { elapsed: 0, delta: 0 }; running = false; visible = false;
  canvas: HTMLCanvasElement; camera: PerspectiveCamera; scene: Scene; renderer: WebGLRenderer;
  size: any = { width: 0, height: 0, wWidth: 0, wHeight: 0, ratio: 0 };
  onBeforeRender: (s: { elapsed: number; delta: number }) => void = () => {};
  onAfterResize: (s: any) => void = () => {};
  constructor(cfg: any) {
    this.cfg = cfg; this.canvas = cfg.canvas;
    this.camera = new PerspectiveCamera(50, 1, 0.1, 100);
    this.scene = new Scene();
    this.renderer = new WebGLRenderer({ canvas: this.canvas, powerPreference: "high-performance", alpha: true, antialias: true });
    this.renderer.outputColorSpace = SRGBColorSpace;
    this.canvas.style.display = "block";
    const parent = this.canvas.parentNode as Element | null;
    if (parent) { this.ro = new ResizeObserver(() => this.resize()); this.ro.observe(parent); }
    this.io = new IntersectionObserver((e) => { this.running = e[0].isIntersecting; this.running ? this.start() : this.stop(); }, { threshold: 0 });
    this.io.observe(this.canvas);
    this.resize();
  }
  resize() {
    const parent = this.canvas.parentNode as HTMLElement | null;
    const w = parent ? parent.offsetWidth : window.innerWidth;
    const h = parent ? parent.offsetHeight : window.innerHeight;
    this.size.width = w; this.size.height = h; this.size.ratio = w / h;
    this.camera.aspect = this.size.ratio; this.camera.updateProjectionMatrix();
    const fovRad = (this.camera.fov * Math.PI) / 180;
    this.size.wHeight = 2 * Math.tan(fovRad / 2) * this.camera.position.z; this.size.wWidth = this.size.wHeight * this.camera.aspect;
    this.renderer.setSize(w, h); this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.onAfterResize(this.size);
  }
  start() { if (this.visible) return; this.visible = true; this.clock.start(); const f = () => { this.raf = requestAnimationFrame(f); this.state.delta = this.clock.getDelta(); this.state.elapsed += this.state.delta; this.onBeforeRender(this.state); this.renderer.render(this.scene, this.camera); }; f(); }
  stop() { if (this.visible) { cancelAnimationFrame(this.raf); this.visible = false; this.clock.stop(); } }
  dispose() { this.stop(); this.ro?.disconnect(); this.io?.disconnect(); this.scene.clear(); this.renderer.dispose(); }
}

/** Sphere physics: gravity, pairwise collision, wall bounce, cursor-controlled sphere 0. */
class W {
  config: any; positionData: Float32Array; velocityData: Float32Array; sizeData: Float32Array; center = new Vector3();
  constructor(config: any) {
    this.config = config;
    this.positionData = new Float32Array(3 * config.count);
    this.velocityData = new Float32Array(3 * config.count);
    this.sizeData = new Float32Array(config.count);
    const { count, maxX, maxY, maxZ, size0, minSize, maxSize } = config;
    this.center.toArray(this.positionData, 0);
    for (let i = 1; i < count; i++) { const idx = 3 * i; this.positionData[idx] = MathUtils.randFloatSpread(2 * maxX); this.positionData[idx + 1] = MathUtils.randFloatSpread(2 * maxY); this.positionData[idx + 2] = MathUtils.randFloatSpread(2 * maxZ); }
    this.sizeData[0] = size0;
    for (let i = 1; i < count; i++) this.sizeData[i] = MathUtils.randFloat(minSize, maxSize);
  }
  update(d: { delta: number }) {
    const { config, center, positionData, sizeData, velocityData } = this;
    const start = config.controlSphere0 ? 1 : 0;
    if (config.controlSphere0) { new Vector3().fromArray(positionData, 0).lerp(center, 0.1).toArray(positionData, 0); new Vector3(0, 0, 0).toArray(velocityData, 0); }
    for (let i = start; i < config.count; i++) {
      const base = 3 * i;
      const pos = new Vector3().fromArray(positionData, base); const vel = new Vector3().fromArray(velocityData, base);
      vel.y -= d.delta * config.gravity * sizeData[i]; vel.multiplyScalar(config.friction); vel.clampLength(0, config.maxVelocity); pos.add(vel);
      for (let j = i + 1; j < config.count; j++) { const ob = 3 * j; const op = new Vector3().fromArray(positionData, ob); const diff = new Vector3().subVectors(op, pos); const dist = diff.length(); const sr = sizeData[i] + sizeData[j]; if (dist < sr) { const overlap = (sr - dist) * 0.5; diff.normalize(); pos.addScaledVector(diff, -overlap); op.addScaledVector(diff, overlap); pos.toArray(positionData, base); op.toArray(positionData, ob); } }
      if (Math.abs(pos.x) + sizeData[i] > config.maxX) { pos.x = Math.sign(pos.x) * (config.maxX - sizeData[i]); vel.x *= -config.wallBounce; }
      if (pos.y - sizeData[i] < -config.maxY) { pos.y = -config.maxY + sizeData[i]; vel.y *= -config.wallBounce; }
      if (Math.abs(pos.z) + sizeData[i] > config.maxZ) { pos.z = Math.sign(pos.z) * (config.maxZ - sizeData[i]); vel.z *= -config.wallBounce; }
      pos.toArray(positionData, base); vel.toArray(velocityData, base);
    }
  }
}

const U = new Object3D();
class Z extends InstancedMesh {
  config: any; physics: W; ambientLight: AmbientLight; light: PointLight;
  constructor(renderer: WebGLRenderer, params: any) {
    const pmrem = new PMREMGenerator(renderer); const env = pmrem.fromScene(new RoomEnvironment()).texture; pmrem.dispose();
    super(new SphereGeometry(1, 24, 24), new MeshPhysicalMaterial({ envMap: env, ...params.materialParams }), params.count);
    this.config = params; this.physics = new W(params);
    this.ambientLight = new AmbientLight(0xffffff, params.ambientIntensity); this.add(this.ambientLight);
    this.light = new PointLight(0xffffff, params.lightIntensity, 100, 1); this.add(this.light);
    const cols = (params.colors as string[]).map((c) => new Color(c));
    for (let i = 0; i < this.count; i++) this.setColorAt(i, cols[i % cols.length]);
    if (this.instanceColor) this.instanceColor.needsUpdate = true;
  }
  update(d: { delta: number }) {
    this.physics.update(d);
    for (let i = 0; i < this.count; i++) { U.position.fromArray(this.physics.positionData, 3 * i); U.scale.setScalar(this.physics.sizeData[i]); U.updateMatrix(); this.setMatrixAt(i, U.matrix); }
    this.instanceMatrix.needsUpdate = true;
    if (this.config.controlSphere0) this.light.position.fromArray(this.physics.positionData, 0);
  }
}

export default function Ballpit({ count = 120, colors = ["#E5E5E5", "#CCCCCC", "#B2B2B2"], gravity = 0.5, friction = 0.99, minSize = 0.4, maxSize = 0.9, lightIntensity = 4 }: {
  count?: number; colors?: string[]; gravity?: number; friction?: number; minSize?: number; maxSize?: number; lightIntensity?: number;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const config = { count, colors, gravity, friction, minSize, maxSize, size0: 1, wallBounce: 0.2, maxVelocity: 0.1, maxX: 10, maxY: 10, maxZ: 10, controlSphere0: true, followCursor: true, lightIntensity, ambientIntensity: 1.5, materialParams: { metalness: 0.7, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.2 } };
    const three = new X({ canvas });
    three.renderer.toneMapping = ACESFilmicToneMapping;
    three.camera.position.set(0, 0, 20);
    const spheres = new Z(three.renderer, config);
    three.scene.add(spheres);
    const raycaster = new Raycaster();
    const plane = new Plane(new Vector3(0, 0, 1), 0);
    const hit = new Vector3();
    const pointer = new Vector2();
    const onMove = (e: PointerEvent) => { const r = canvas.getBoundingClientRect(); pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, -(((e.clientY - r.top) / r.height) * 2 - 1)); };
    window.addEventListener("pointermove", onMove);
    three.onBeforeRender = (d) => { raycaster.setFromCamera(pointer, three.camera); if (raycaster.ray.intersectPlane(plane, hit)) spheres.physics.center.copy(hit); spheres.update(d); };
    three.onAfterResize = (s) => { spheres.physics.config.maxX = s.wWidth / 2; spheres.physics.config.maxY = s.wHeight / 2; spheres.physics.config.maxZ = s.wWidth / 4; };
    return () => { window.removeEventListener("pointermove", onMove); three.dispose(); };
  }, [count, gravity, friction, minSize, maxSize, lightIntensity, colors.join(",")]);
  return <canvas ref={ref} className="absolute inset-0 z-0 h-full w-full" />;
}
