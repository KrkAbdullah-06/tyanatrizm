"use client";

import { forwardRef, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { busSideTexture, busSignTexture } from "./textures";

type BusProps = {
  /** her karede tekerleğin dönüş hızı — dışarıdan (kaydırma hızı) beslenir */
  speedRef: React.RefObject<number>;
};

const L = 5; // boy (z ekseni = ön)
const W = 1.4;
const WHEEL_R = 0.4;
const AXLES = [1.55, -1.25, -1.95];

/** Turizm otobüsü: parlak beyaz boya (clearcoat), yansıyan camlar, kırmızı Tyana grafiği. */
export const Bus = forwardRef<THREE.Group, BusProps>(function Bus({ speedRef }, ref) {
  const wheels = useRef<THREE.Group[]>([]);
  const body = useRef<THREE.Group>(null);

  const m = useMemo(() => {
    const side = busSideTexture();
    const sign = busSignTexture();
    return {
      paint: new THREE.MeshPhysicalMaterial({ color: "#f7f7f5", roughness: 0.28, metalness: 0.05, clearcoat: 1, clearcoatRoughness: 0.12 }),
      red: new THREE.MeshPhysicalMaterial({ color: "#d40500", roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.1 }),
      glass: new THREE.MeshPhysicalMaterial({ color: "#0f1820", roughness: 0.04, metalness: 0.9, clearcoat: 1 }),
      dark: new THREE.MeshStandardMaterial({ color: "#16181b", roughness: 0.7 }),
      trim: new THREE.MeshStandardMaterial({ color: "#2c2f33", roughness: 0.5, metalness: 0.3 }),
      chrome: new THREE.MeshStandardMaterial({ color: "#d9dde2", roughness: 0.18, metalness: 1 }),
      tire: new THREE.MeshStandardMaterial({ color: "#121212", roughness: 0.95 }),
      head: new THREE.MeshStandardMaterial({ color: "#fffbe8", emissive: "#fff2c0", emissiveIntensity: 2.2 }),
      tail: new THREE.MeshStandardMaterial({ color: "#ff2010", emissive: "#ff1a0a", emissiveIntensity: 1.4 }),
      side: new THREE.MeshStandardMaterial({ map: side, transparent: true, roughness: 0.3 }),
      sign: new THREE.MeshStandardMaterial({ map: sign, emissive: "#ffffff", emissiveMap: sign, emissiveIntensity: 1.1 }),
    };
  }, []);

  useFrame((state, dt) => {
    const speed = speedRef.current ?? 0;
    const spin = speed * dt * 10 + dt * 0.35;
    for (const w of wheels.current) if (w) w.rotation.x -= spin;
    if (body.current) {
      // süspansiyon: rölanti titreşimi + hızda hafif yalpalama
      const t = state.clock.elapsedTime;
      const s = Math.min(1, speed * 3);
      body.current.position.y = Math.sin(t * 24) * 0.004 + Math.sin(t * 2.7) * 0.02 * s;
      body.current.rotation.z = Math.sin(t * 1.9) * 0.012 * s;
      body.current.rotation.x = -Math.min(0.02, speed * 0.02);
    }
  });

  const pillars = useMemo(() => {
    const out: number[] = [];
    for (let z = -L / 2 + 0.55; z < L / 2 - 0.9; z += 0.62) out.push(z);
    return out;
  }, []);

  return (
    <group ref={ref}>
      <group ref={body}>
        {/* ana gövde */}
        <RoundedBox args={[W, 1.55, L]} radius={0.18} smoothness={4} position={[0, 1.33, 0]} castShadow receiveShadow material={m.paint} />
        {/* alt etek */}
        <mesh position={[0, 0.6, 0]} material={m.dark}>
          <boxGeometry args={[W - 0.02, 0.18, L - 0.2]} />
        </mesh>
        {/* kırmızı alt şerit + arkada çapraz vurgu */}
        <mesh position={[0, 0.82, 0]} material={m.red}>
          <boxGeometry args={[W + 0.012, 0.22, L - 0.16]} />
        </mesh>
        {[1, -1].map((s) => (
          <mesh key={s} position={[s * (W / 2 + 0.004), 1.15, -1.55]} rotation={[0.9, 0, 0]} material={m.red}>
            <boxGeometry args={[0.01, 0.16, 1.1]} />
          </mesh>
        ))}

        {/* yan cam bandı + dikmeler */}
        <mesh position={[0, 1.62, -0.25]} material={m.glass}>
          <boxGeometry args={[W + 0.01, 0.62, L - 1.1]} />
        </mesh>
        {pillars.map((z) =>
          [1, -1].map((s) => (
            <mesh key={`${z}${s}`} position={[s * (W / 2 + 0.008), 1.62, z]} material={m.paint}>
              <boxGeometry args={[0.012, 0.64, 0.07]} />
            </mesh>
          )),
        )}

        {/* ön cam (hafif eğimli) ve arka cam */}
        <mesh position={[0, 1.45, L / 2 + 0.005]} rotation={[-0.08, 0, 0]} material={m.glass}>
          <boxGeometry args={[W - 0.12, 1.05, 0.03]} />
        </mesh>
        <mesh position={[0, 1.7, -L / 2 - 0.005]} material={m.glass}>
          <boxGeometry args={[W - 0.3, 0.45, 0.03]} />
        </mesh>
        {/* ön tabela */}
        <mesh position={[0, 2.02, L / 2 + 0.012]} material={m.sign}>
          <planeGeometry args={[W - 0.3, 0.16]} />
        </mesh>

        {/* yan yazılar */}
        <mesh position={[W / 2 + 0.012, 1.1, -0.2]} rotation={[0, Math.PI / 2, 0]} material={m.side}>
          <planeGeometry args={[2.8, 0.7]} />
        </mesh>
        <mesh position={[-W / 2 - 0.012, 1.1, -0.2]} rotation={[0, -Math.PI / 2, 0]} material={m.side}>
          <planeGeometry args={[2.8, 0.7]} />
        </mesh>

        {/* ön: ızgara, farlar, tampon */}
        <mesh position={[0, 0.86, L / 2 + 0.01]} material={m.trim}>
          <boxGeometry args={[W - 0.5, 0.18, 0.03]} />
        </mesh>
        {[0.5, -0.5].map((x) => (
          <mesh key={x} position={[x, 0.86, L / 2 + 0.02]} material={m.head}>
            <boxGeometry args={[0.28, 0.1, 0.03]} />
          </mesh>
        ))}
        <mesh position={[0, 0.62, L / 2 + 0.02]} material={m.trim}>
          <boxGeometry args={[W + 0.02, 0.16, 0.08]} />
        </mesh>
        {/* arka: stop lambaları, tampon */}
        {[0.55, -0.55].map((x) => (
          <mesh key={x} position={[x, 1.0, -L / 2 - 0.01]} material={m.tail}>
            <boxGeometry args={[0.14, 0.4, 0.03]} />
          </mesh>
        ))}
        <mesh position={[0, 0.62, -L / 2 - 0.02]} material={m.trim}>
          <boxGeometry args={[W + 0.02, 0.16, 0.08]} />
        </mesh>

        {/* otobüs tipi "kulak" aynalar */}
        {[1, -1].map((s) => (
          <group key={s} position={[s * (W / 2 + 0.05), 1.9, L / 2 - 0.1]}>
            <mesh position={[s * 0.12, 0, 0.12]} rotation={[0, 0, s * 0.5]} material={m.dark}>
              <boxGeometry args={[0.3, 0.04, 0.04]} />
            </mesh>
            <mesh position={[s * 0.24, -0.25, 0.2]} material={m.dark}>
              <boxGeometry args={[0.06, 0.34, 0.14]} />
            </mesh>
          </group>
        ))}

        {/* çatı klima ünitesi */}
        <RoundedBox args={[0.95, 0.16, 1.6]} radius={0.06} position={[0, 2.18, -0.4]} material={m.paint} castShadow />

        {/* çamurluk kemerleri */}
        {AXLES.map((z) =>
          [1, -1].map((s) => (
            <mesh key={`${z}${s}`} position={[s * (W / 2 - 0.02), WHEEL_R + 0.06, z]} rotation={[0, 0, Math.PI / 2]} material={m.dark}>
              <cylinderGeometry args={[WHEEL_R + 0.07, WHEEL_R + 0.07, 0.08, 20, 1, false, 0, Math.PI]} />
            </mesh>
          )),
        )}
      </group>

      {/* tekerlekler (gövdeden bağımsız, yalpalamaz) */}
      {AXLES.flatMap((z) => [1, -1].map((s) => [s * (W / 2 - 0.12), z] as const)).map(([x, z], i) => (
        <group
          key={i}
          position={[x, WHEEL_R, z]}
          ref={(g) => {
            if (g) wheels.current[i] = g;
          }}
        >
          <mesh rotation={[0, 0, Math.PI / 2]} castShadow material={m.tire}>
            <cylinderGeometry args={[WHEEL_R, WHEEL_R, 0.3, 24]} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]} position={[x > 0 ? 0.04 : -0.04, 0, 0]} material={m.chrome}>
            <cylinderGeometry args={[WHEEL_R * 0.6, WHEEL_R * 0.6, 0.26, 16]} />
          </mesh>
          {/* jant kolları — dönüş görünsün */}
          {[0, 1, 2].map((k) => (
            <mesh key={k} position={[x > 0 ? 0.17 : -0.17, 0, 0]} rotation={[(k * Math.PI) / 3, 0, 0]} material={m.trim}>
              <boxGeometry args={[0.02, WHEEL_R * 1.1, 0.06]} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
});
