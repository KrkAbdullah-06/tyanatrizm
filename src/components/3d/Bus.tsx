"use client";

import { forwardRef, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";

// Yan yüzdeki "TYANA" yazısı — font indirmeden, canvas ile çizilir
function useSideTexture() {
  return useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 1024;
    c.height = 256;
    const g = c.getContext("2d")!;
    g.clearRect(0, 0, c.width, c.height);
    g.fillStyle = "#e10600";
    g.font = "900 150px Arial, sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText("TYANA", 512, 118);
    g.fillStyle = "#1a1715";
    g.font = "700 46px Arial, sans-serif";
    g.fillText("TURİZM · SEYAHAT", 512, 214);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  }, []);
}

type BusProps = {
  /** tekerleklerin ne kadar döneceği (her karede) — dışarıdan hızla beslenir */
  speedRef: React.RefObject<number>;
};

/** Düşük poligonlu tur otobüsü (beyaz gövde, kırmızı şerit, Tyana yazısı). Boyu ~4.6 birim. */
export const Bus = forwardRef<THREE.Group, BusProps>(function Bus({ speedRef }, ref) {
  const wheels = useRef<THREE.Group[]>([]);
  const body = useRef<THREE.Group>(null);
  const tex = useSideTexture();

  useFrame((state, dt) => {
    const speed = speedRef.current ?? 0;
    wheels.current.forEach((w) => w && (w.rotation.x -= speed * dt * 9 + dt * 0.4));
    // motor titreşimi + hızlanınca hafif yalpalama
    if (body.current) {
      const t = state.clock.elapsedTime;
      body.current.position.y = 0.62 + Math.sin(t * 22) * 0.006 + Math.sin(t * 3.1) * 0.012 * Math.min(1, speed * 3);
      body.current.rotation.z = Math.sin(t * 2.3) * 0.01 * Math.min(1, speed * 3);
    }
  });

  const wheelPositions: [number, number, number][] = [
    [0.66, 0.36, 1.45],
    [-0.66, 0.36, 1.45],
    [0.66, 0.36, -1.35],
    [-0.66, 0.36, -1.35],
  ];

  return (
    <group ref={ref}>
      {/* gövde (z ekseni = ön) */}
      <group ref={body} position={[0, 0.62, 0]}>
        <RoundedBox args={[1.32, 1.5, 4.6]} radius={0.16} smoothness={3} position={[0, 0.55, 0]} castShadow>
          <meshStandardMaterial color="#fbfbfa" roughness={0.35} metalness={0.1} />
        </RoundedBox>
        {/* kırmızı alt şerit */}
        <mesh position={[0, 0.02, 0]}>
          <boxGeometry args={[1.335, 0.26, 4.5]} />
          <meshStandardMaterial color="#e10600" roughness={0.4} />
        </mesh>
        {/* yan camlar */}
        <mesh position={[0, 0.88, -0.15]}>
          <boxGeometry args={[1.34, 0.52, 3.8]} />
          <meshStandardMaterial color="#1d2a36" roughness={0.1} metalness={0.6} />
        </mesh>
        {/* ön cam */}
        <mesh position={[0, 0.72, 2.27]} rotation={[-0.12, 0, 0]}>
          <boxGeometry args={[1.18, 0.95, 0.08]} />
          <meshStandardMaterial color="#20303d" roughness={0.05} metalness={0.7} />
        </mesh>
        {/* yan yazılar */}
        <mesh position={[0.672, 0.28, -0.1]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[2.6, 0.65]} />
          <meshStandardMaterial map={tex} transparent />
        </mesh>
        <mesh position={[-0.672, 0.28, -0.1]} rotation={[0, -Math.PI / 2, 0]}>
          <planeGeometry args={[2.6, 0.65]} />
          <meshStandardMaterial map={tex} transparent />
        </mesh>
        {/* farlar */}
        {[0.42, -0.42].map((x) => (
          <mesh key={x} position={[x, 0.02, 2.31]}>
            <boxGeometry args={[0.26, 0.12, 0.04]} />
            <meshStandardMaterial color="#fff6d8" emissive="#ffe9a8" emissiveIntensity={1.6} />
          </mesh>
        ))}
        {/* stop lambaları */}
        {[0.5, -0.5].map((x) => (
          <mesh key={x} position={[x, 0.1, -2.31]}>
            <boxGeometry args={[0.18, 0.3, 0.04]} />
            <meshStandardMaterial color="#ff2a1a" emissive="#ff2a1a" emissiveIntensity={0.9} />
          </mesh>
        ))}
        {/* dikiz aynaları */}
        {[0.78, -0.78].map((x) => (
          <mesh key={x} position={[x, 0.95, 2.15]}>
            <boxGeometry args={[0.08, 0.28, 0.1]} />
            <meshStandardMaterial color="#1a1715" />
          </mesh>
        ))}
        {/* çatıdaki klima kutusu */}
        <RoundedBox args={[0.9, 0.16, 1.4]} radius={0.06} position={[0, 1.36, -0.6]}>
          <meshStandardMaterial color="#e9e6e1" roughness={0.6} />
        </RoundedBox>
      </group>

      {wheelPositions.map((p, i) => (
        <group
          key={i}
          position={p}
          ref={(g) => {
            if (g) wheels.current[i] = g;
          }}
        >
          <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.36, 0.36, 0.26, 18]} />
            <meshStandardMaterial color="#141414" roughness={0.9} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.2, 0.2, 0.28, 10]} />
            <meshStandardMaterial color="#b9b9b9" metalness={0.8} roughness={0.3} />
          </mesh>
        </group>
      ))}
    </group>
  );
});
