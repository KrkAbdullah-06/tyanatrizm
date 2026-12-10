"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

// ---------------------------------------------------------------------------
// Yol: Niğde (su kemerleri) → Kapadokya (balonlar) → Erciyes (karlı dağ) → deniz
// ---------------------------------------------------------------------------
export const ROAD = new THREE.CatmullRomCurve3(
  [
    new THREE.Vector3(0, 0, 24),
    new THREE.Vector3(5, 0, 6),
    new THREE.Vector3(-4, 0, -18),
    new THREE.Vector3(7, 0, -46),
    new THREE.Vector3(-5, 0, -76),
    new THREE.Vector3(4, 0, -104),
    new THREE.Vector3(-3, 0, -132),
    new THREE.Vector3(3, 0, -160),
    new THREE.Vector3(0, 0, -182),
  ],
  false,
  "catmullrom",
  0.4,
);

const ROAD_SAMPLES = ROAD.getSpacedPoints(260);
const SEA_X = 14; // x bu değerden büyük ve z < SEA_Z ise deniz
const SEA_Z = -138;

function distToRoad(x: number, z: number) {
  let best = Infinity;
  for (const p of ROAD_SAMPLES) {
    const d = (p.x - x) ** 2 + (p.z - z) ** 2;
    if (d < best) best = d;
  }
  return Math.sqrt(best);
}

// deterministik rastgele — her yüklemede aynı sahne
function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function smooth(e0: number, e1: number, x: number) {
  const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
}

function hillHeight(x: number, z: number) {
  return (
    Math.sin(x * 0.07) * Math.cos(z * 0.05) * 2.6 +
    Math.sin(x * 0.17 + z * 0.11) * 1.1 +
    Math.cos(z * 0.21 - x * 0.05) * 0.6
  );
}

export function groundHeight(x: number, z: number) {
  const d = distToRoad(x, z);
  const flat = smooth(5, 20, d);
  const seaFade = x > SEA_X && z < SEA_Z ? 0 : 1;
  return hillHeight(x, z) * flat * seaFade + flat * 0.6 * seaFade - (seaFade ? 0 : 0.8);
}

// ---------------------------------------------------------------------------
function Ground() {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(240, 280, 120, 140);
    g.rotateX(-Math.PI / 2);
    g.translate(0, 0, -80);
    const pos = g.attributes.position as THREE.BufferAttribute;
    const colors = new Float32Array(pos.count * 3);
    const c = new THREE.Color();
    const green = new THREE.Color("#7fa65a");
    const dark = new THREE.Color("#5b8543");
    const tuff = new THREE.Color("#d9b48a"); // Kapadokya tüf rengi
    const sand = new THREE.Color("#e8d3a8");
    const snow = new THREE.Color("#f4f6f8");
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const h = groundHeight(x, z);
      pos.setY(i, h);
      const kapadokya = smooth(-28, -40, z) * (1 - smooth(-78, -92, z));
      const erciyes = smooth(-96, -110, z) * (1 - smooth(-170, -180, z)) * (x < 0 ? 1 : 0.3);
      c.copy(green).lerp(dark, Math.max(0, Math.min(1, (h + 1) / 4)));
      c.lerp(tuff, kapadokya * 0.85);
      if (x > SEA_X - 4 && z < SEA_Z + 6) c.lerp(sand, 0.8);
      c.lerp(snow, erciyes * smooth(1.2, 3, h) * 0.7);
      colors.set([c.r, c.g, c.b], i * 3);
    }
    g.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    g.computeVertexNormals();
    return g;
  }, []);

  return (
    <mesh geometry={geo} receiveShadow>
      <meshStandardMaterial vertexColors roughness={0.95} flatShading />
    </mesh>
  );
}

function Road() {
  const { road, dashes } = useMemo(() => {
    const N = 400;
    const pts = ROAD.getSpacedPoints(N);
    const w = 2.1;
    const verts: number[] = [];
    const idx: number[] = [];
    const dashes: { p: THREE.Vector3; a: number }[] = [];
    for (let i = 0; i <= N; i++) {
      const p = pts[i];
      const t = ROAD.getTangentAt(i / N);
      const n = new THREE.Vector3(t.z, 0, -t.x).normalize();
      verts.push(p.x + n.x * w, 0.05, p.z + n.z * w, p.x - n.x * w, 0.05, p.z - n.z * w);
      if (i < N) {
        const a = i * 2;
        idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
      }
      if (i % 4 === 0) dashes.push({ p, a: Math.atan2(t.x, t.z) });
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(verts, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return { road: g, dashes };
  }, []);

  const dashRef = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = new THREE.Object3D();
    dashes.forEach((d, i) => {
      m.position.set(d.p.x, 0.07, d.p.z);
      m.rotation.set(0, d.a, 0);
      m.updateMatrix();
      dashRef.current!.setMatrixAt(i, m.matrix);
    });
    dashRef.current!.instanceMatrix.needsUpdate = true;
  }, [dashes]);

  return (
    <group>
      <mesh geometry={road} receiveShadow>
        <meshStandardMaterial color="#3a3a3f" roughness={0.85} side={THREE.DoubleSide} />
      </mesh>
      <instancedMesh ref={dashRef} args={[undefined, undefined, dashes.length]}>
        <boxGeometry args={[0.14, 0.02, 0.9]} />
        <meshStandardMaterial color="#fff4d0" />
      </instancedMesh>
    </group>
  );
}

// Tyana (Kemerhisar) Roma su kemerleri — logodaki kemerler
function Aqueduct() {
  const spans = 9;
  const gap = 3.1;
  const stone = "#c9a27a";
  return (
    <group position={[-14, 0, 18]} rotation={[0, 0.25, 0]}>
      {Array.from({ length: spans + 1 }).map((_, i) => (
        // ayaklar zeminin altına uzatıldı: tepeli arazide havada kalmasın
        <mesh key={`p${i}`} position={[0, 1.3, -i * gap]} castShadow receiveShadow>
          <boxGeometry args={[1.3, 7, 0.9]} />
          <meshStandardMaterial color={stone} roughness={0.9} flatShading />
        </mesh>
      ))}
      {Array.from({ length: spans }).map((_, i) => (
        <mesh key={`a${i}`} position={[0, 4.6, -i * gap - gap / 2]} rotation={[0, Math.PI / 2, 0]} castShadow>
          <torusGeometry args={[1.12, 0.42, 6, 14, Math.PI]} />
          <meshStandardMaterial color={stone} roughness={0.9} flatShading />
        </mesh>
      ))}
      <mesh position={[0, 6.15, -(spans * gap) / 2]} castShadow>
        <boxGeometry args={[1.5, 0.9, spans * gap + 1]} />
        <meshStandardMaterial color="#b98f66" roughness={0.9} flatShading />
      </mesh>
    </group>
  );
}

function FairyChimneys() {
  const items = useMemo(() => {
    const r = rng(7);
    const out: { x: number; z: number; h: number; s: number }[] = [];
    while (out.length < 26) {
      const z = -34 - r() * 52;
      const x = (r() - 0.5) * 70;
      if (distToRoad(x, z) < 7) continue;
      out.push({ x, z, h: 3 + r() * 5, s: 0.8 + r() * 0.9 });
    }
    return out;
  }, []);
  return (
    <group>
      {items.map((c, i) => {
        const y = groundHeight(c.x, c.z);
        return (
          <group key={i} position={[c.x, y, c.z]} scale={c.s}>
            <mesh position={[0, c.h / 2, 0]} castShadow receiveShadow>
              <coneGeometry args={[1.25, c.h, 7]} />
              <meshStandardMaterial color="#e2bf94" roughness={1} flatShading />
            </mesh>
            <mesh position={[0, c.h - 0.1, 0]} castShadow>
              <coneGeometry args={[0.75, 0.9, 7]} />
              <meshStandardMaterial color="#8a6a52" roughness={1} flatShading />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

const BALLOON_COLORS = ["#e10600", "#ff8a3d", "#ffc94a", "#2f80ed", "#27ae60", "#9b51e0", "#f2994a", "#eb5757"];

function Balloons() {
  const group = useRef<THREE.Group>(null);
  const items = useMemo(() => {
    const r = rng(42);
    return Array.from({ length: 16 }).map((_, i) => ({
      x: (r() - 0.5) * 60,
      z: -30 - r() * 60,
      y: 9 + r() * 16,
      s: 0.8 + r() * 0.8,
      phase: r() * Math.PI * 2,
      color: BALLOON_COLORS[i % BALLOON_COLORS.length],
      stripe: BALLOON_COLORS[(i + 3) % BALLOON_COLORS.length],
    }));
  }, []);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    group.current?.children.forEach((b, i) => {
      const it = items[i];
      b.position.y = it.y + Math.sin(t * 0.5 + it.phase) * 1.2;
      b.position.x = it.x + Math.sin(t * 0.12 + it.phase) * 1.5;
      b.rotation.y = t * 0.15 + it.phase;
    });
  });

  return (
    <group ref={group}>
      {items.map((b, i) => (
        <group key={i} position={[b.x, b.y, b.z]} scale={b.s}>
          <mesh scale={[1, 1.18, 1]} castShadow>
            <sphereGeometry args={[1.6, 16, 14]} />
            <meshStandardMaterial color={b.color} roughness={0.55} flatShading />
          </mesh>
          <mesh position={[0, 0.2, 0]} scale={[1.01, 0.35, 1.01]}>
            <sphereGeometry args={[1.6, 16, 6]} />
            <meshStandardMaterial color={b.stripe} roughness={0.55} flatShading />
          </mesh>
          <mesh position={[0, -1.95, 0]}>
            <coneGeometry args={[0.75, 0.9, 10, 1, true]} />
            <meshStandardMaterial color={b.color} roughness={0.6} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0, -2.75, 0]} castShadow>
            <boxGeometry args={[0.55, 0.4, 0.55]} />
            <meshStandardMaterial color="#7a5232" roughness={1} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function Erciyes() {
  return (
    // yolun ilerisinde, solda — otobüs yaklaşırken kadrajın içinde büyür
    <group position={[-58, -1, -158]}>
      <mesh position={[0, 16, 0]} castShadow receiveShadow>
        <coneGeometry args={[34, 34, 9]} />
        <meshStandardMaterial color="#8d8278" roughness={1} flatShading />
      </mesh>
      <mesh position={[0, 26.5, 0]}>
        <coneGeometry args={[13.5, 13.2, 9]} />
        <meshStandardMaterial color="#f7f9fb" roughness={0.7} flatShading />
      </mesh>
      <mesh position={[22, 7, 16]} castShadow>
        <coneGeometry args={[16, 16, 8]} />
        <meshStandardMaterial color="#978b80" roughness={1} flatShading />
      </mesh>
      <mesh position={[22, 12, 16]}>
        <coneGeometry args={[6.2, 6.2, 8]} />
        <meshStandardMaterial color="#f7f9fb" roughness={0.7} flatShading />
      </mesh>
    </group>
  );
}

function Trees() {
  const trunks = useRef<THREE.InstancedMesh>(null);
  const crowns = useRef<THREE.InstancedMesh>(null);
  const items = useMemo(() => {
    const r = rng(99);
    const out: { x: number; y: number; z: number; s: number }[] = [];
    let guard = 0;
    while (out.length < 230 && guard++ < 4000) {
      const x = (r() - 0.5) * 200;
      const z = 30 - r() * 240;
      if (distToRoad(x, z) < 5) continue;
      if (x > SEA_X - 3 && z < SEA_Z + 8) continue;
      if (z < -34 && z > -88 && r() < 0.75) continue; // Kapadokya'da seyrek
      if (x < -22 && x > -95 && z < -120 && z > -195) continue; // dağın içi
      out.push({ x, y: groundHeight(x, z), z, s: 0.7 + r() * 0.9 });
    }
    return out;
  }, []);

  useLayoutEffect(() => {
    const m = new THREE.Object3D();
    items.forEach((t, i) => {
      m.position.set(t.x, t.y + 0.5 * t.s, t.z);
      m.scale.setScalar(t.s);
      m.updateMatrix();
      trunks.current!.setMatrixAt(i, m.matrix);
      m.position.set(t.x, t.y + 2 * t.s, t.z);
      m.updateMatrix();
      crowns.current!.setMatrixAt(i, m.matrix);
    });
    trunks.current!.instanceMatrix.needsUpdate = true;
    crowns.current!.instanceMatrix.needsUpdate = true;
  }, [items]);

  return (
    <group>
      <instancedMesh ref={trunks} args={[undefined, undefined, items.length]} castShadow>
        <cylinderGeometry args={[0.15, 0.2, 1, 5]} />
        <meshStandardMaterial color="#6b4a2f" />
      </instancedMesh>
      <instancedMesh ref={crowns} args={[undefined, undefined, items.length]} castShadow>
        <coneGeometry args={[1.1, 2.8, 6]} />
        <meshStandardMaterial color="#3f7a3a" roughness={0.9} flatShading />
      </instancedMesh>
    </group>
  );
}

function Sea() {
  const mat = useRef<THREE.MeshStandardMaterial>(null);
  const boat = useRef<THREE.Group>(null);
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (boat.current) {
      boat.current.position.y = -0.35 + Math.sin(t * 1.4) * 0.12;
      boat.current.rotation.z = Math.sin(t * 1.1) * 0.06;
      boat.current.position.x = 40 + Math.sin(t * 0.08) * 6;
    }
  });
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[SEA_X + 60, -0.45, SEA_Z - 60]}>
        <planeGeometry args={[120, 120]} />
        <meshStandardMaterial ref={mat} color="#2b8fc4" roughness={0.25} metalness={0.2} />
      </mesh>
      {/* deniz feneri */}
      <group position={[SEA_X + 3, 0, SEA_Z - 30]}>
        <mesh position={[0, 3, 0]} castShadow>
          <cylinderGeometry args={[0.6, 0.9, 6, 12]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>
        <mesh position={[0, 2.2, 0]}>
          <cylinderGeometry args={[0.72, 0.78, 0.8, 12]} />
          <meshStandardMaterial color="#e10600" />
        </mesh>
        <mesh position={[0, 4.4, 0]}>
          <cylinderGeometry args={[0.66, 0.66, 0.8, 12]} />
          <meshStandardMaterial color="#e10600" />
        </mesh>
        <mesh position={[0, 6.4, 0]}>
          <sphereGeometry args={[0.5, 12, 8]} />
          <meshStandardMaterial color="#fff3b0" emissive="#ffd860" emissiveIntensity={1.5} />
        </mesh>
      </group>
      {/* yelkenli */}
      <group ref={boat} position={[40, -0.35, SEA_Z - 36]} rotation={[0, 0.6, 0]}>
        <mesh castShadow>
          <boxGeometry args={[1.4, 0.6, 4]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>
        <mesh position={[0, 2.4, 0.2]} castShadow>
          <coneGeometry args={[1.4, 4, 3]} />
          <meshStandardMaterial color="#fff6e8" flatShading />
        </mesh>
      </group>
    </group>
  );
}

function Clouds() {
  const g = useRef<THREE.Group>(null);
  const items = useMemo(() => {
    const r = rng(5);
    return Array.from({ length: 12 }).map(() => ({
      x: (r() - 0.5) * 160,
      y: 26 + r() * 14,
      z: 10 - r() * 220,
      s: 1.5 + r() * 2,
    }));
  }, []);
  useFrame((_, dt) => {
    g.current?.children.forEach((c) => {
      c.position.x += dt * 0.8;
      if (c.position.x > 90) c.position.x = -90;
    });
  });
  return (
    <group ref={g}>
      {items.map((c, i) => (
        <group key={i} position={[c.x, c.y, c.z]} scale={c.s}>
          {[[0, 0, 0, 2], [1.8, -0.3, 0.4, 1.5], [-1.7, -0.4, -0.2, 1.4], [0.6, 0.7, -0.5, 1.3]].map(([x, y, z, r], j) => (
            <mesh key={j} position={[x, y, z]}>
              <icosahedronGeometry args={[r, 1]} />
              <meshStandardMaterial color="#ffffff" roughness={1} flatShading transparent opacity={0.95} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

export function World() {
  return (
    <group>
      <Ground />
      <Road />
      <Aqueduct />
      <FairyChimneys />
      <Balloons />
      <Erciyes />
      <Trees />
      <Sea />
      <Clouds />
    </group>
  );
}
