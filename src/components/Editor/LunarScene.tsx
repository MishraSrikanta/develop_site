import React, { useRef, useMemo, useState, Suspense } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, useTexture, Environment } from "@react-three/drei";
import * as THREE from "three";

const RADIUS = 2.0;
const COUNT = 20000;

const [ringPositions, ringColors] = (() => {
  const pos = new Float32Array(COUNT * 3);
  const col = new Float32Array(COUNT * 3);
  for (let i = 0; i < COUNT; i++) {
    const angle = Math.random() * Math.PI * 2;
    const rDist = Math.pow(Math.random(), 1.5);
    const radius = 2.2 + rDist * 2.2;
    const thickness = 0.4 - rDist * 0.2;
    const y = (Math.random() + Math.random() + Math.random() - 1.5) * thickness;
    pos[i * 3] = Math.cos(angle) * radius;
    pos[i * 3 + 1] = y;
    pos[i * 3 + 2] = Math.sin(angle) * radius;
    const intensity = 1.0 - rDist;
    const t = Math.random();
    let r = 0.25, g = 0.3, b = 0.35;
    if (t >= 0.8 && t < 0.92) { r = 0.0; g = 0.6; b = 0.8; }
    else if (t >= 0.92) { r = 0.6; g = 0.2; b = 0.8; }
    const sparkle = Math.random() > 0.95 ? 2.5 : 1.0;
    col[i * 3] = r * intensity * sparkle;
    col[i * 3 + 1] = g * intensity * sparkle;
    col[i * 3 + 2] = b * intensity * sparkle;
  }
  return [pos, col];
})();

function Moon({ texture }: { texture: string }) {
  const ref = useRef<THREE.Mesh>(null);
  const map = useTexture(texture);
  useFrame((_, d) => { if (ref.current) ref.current.rotation.y += d * 0.05; });
  return (
    <mesh ref={ref} castShadow receiveShadow>
      <sphereGeometry args={[RADIUS, 64, 64]} />
      <meshStandardMaterial map={map} bumpMap={map} bumpScale={0.02} roughness={0.8} metalness={0.1} />
    </mesh>
  );
}

function Ring() {
  const ref = useRef<THREE.Points>(null);
  useFrame((_, d) => { if (ref.current) ref.current.rotation.y -= d * 0.02; });
  return (
    <points ref={ref} rotation={[-Math.PI / 2, 0, 0]}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[ringPositions, 3]} />
        <bufferAttribute attach="attributes-color" args={[ringColors, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.01} vertexColors transparent opacity={0.85} sizeAttenuation blending={THREE.AdditiveBlending} depthWrite={false} />
    </points>
  );
}

function Asteroids({ texture }: { texture: string }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const map = useTexture(texture);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const count = 60;
  const [asts] = useState(() => Array.from({ length: count }, () => ({
    angle: Math.random() * Math.PI * 2, baseRadius: 2.8 + Math.random() * 2, amp: 0.5 + Math.random() * 1.5,
    radSpeed: 0.15 + Math.random() * 0.25, phase: Math.random() * Math.PI * 2, z: (Math.random() - 0.5) * 0.8,
    speed: (0.04 + Math.random() * 0.08) * (Math.random() > 0.5 ? 1 : -1), rx: Math.random() * 3, ry: Math.random() * 3, rz: Math.random() * 3,
    rsx: (Math.random() - 0.5) * 0.05, rsy: (Math.random() - 0.5) * 0.05, rsz: (Math.random() - 0.5) * 0.05, scale: 0.02 + Math.pow(Math.random(), 4) * 0.18,
  })));
  useFrame((_, d) => {
    if (!ref.current) return;
    asts.forEach((a, i) => {
      a.angle += a.speed * d; a.phase += a.radSpeed * d;
      let radius = a.baseRadius + Math.sin(a.phase) * a.amp;
      if (radius < 2.15) radius = 2.15 + (2.15 - radius) * 0.85;
      a.rx += a.rsx; a.ry += a.rsy; a.rz += a.rsz;
      dummy.position.set(Math.cos(a.angle) * radius, Math.sin(a.angle) * radius, a.z);
      dummy.rotation.set(a.rx, a.ry, a.rz);
      dummy.scale.setScalar(a.scale);
      dummy.updateMatrix();
      ref.current!.setMatrixAt(i, dummy.matrix);
    });
    ref.current.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh ref={ref} args={[undefined as any, undefined as any, count]} castShadow receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
      <dodecahedronGeometry args={[1, 0]} />
      <meshStandardMaterial map={map} bumpMap={map} bumpScale={0.08} roughness={0.7} metalness={0.1} />
    </instancedMesh>
  );
}

export default function LunarScene({ texture }: { texture: string }) {
  return (
    <Canvas shadows camera={{ position: [0, 4, 10], fov: 45 }} dpr={[1, 2]}>
      <ambientLight intensity={0.05} />
      <directionalLight position={[8, 5, 5]} intensity={1.5} color="#ffffff" castShadow shadow-mapSize={[2048, 2048]} />
      <directionalLight position={[-5, -3, -5]} intensity={0.15} color="#4a90e2" />
      <OrbitControls enableZoom={false} enablePan={false} />
      <group rotation={[Math.PI / 8, 0, 0]}>
        <Suspense fallback={null}>
          <Moon texture={texture} />
          <Ring />
          <Asteroids texture={texture} />
          <Environment preset="city" />
        </Suspense>
      </group>
    </Canvas>
  );
}
