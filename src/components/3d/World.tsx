"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { asphaltTexture, balloonTexture, groundDetailTexture, waterNormalTexture } from "./textures";

// ---------------------------------------------------------------------------
// Yol: Niğde (Tyana su kemerleri) → Kapadokya (balonlar) → Erciyes (karlı dağ) → deniz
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

const SEA_X = 14; // x bu değerden büyük ve z < SEA_Z ise deniz
const SEA_Z = -138;

// Yola uzaklık sorgusu çok kez yapılır: yol noktalarını z'ye göre kovalara ayırıp sadece yakındakilere bakıyoruz
const ROAD_PTS = ROAD.getSpacedPoints(220);
const BUCKET = 8;
const buckets = new Map<number, THREE.Vector3[]>();
for (const p of ROAD_PTS) {
  const k = Math.floor(p.z / BUCKET);
  if (!buckets.has(k)) buckets.set(k, []);
  buckets.get(k)!.push(p);
}
const zKeys = [...buckets.keys()];
const zMin = Math.min(...zKeys);
const zMax = Math.max(...zKeys);

export function distToRoad(x: number, z: number) {
  let k = Math.floor(z / BUCKET);
  // yolun bittiği yerlerin ötesinde en yakın kovaya kıstır
  k = Math.max(zMin, Math.min(zMax, k));
  let best = Infinity;
  for (let dk = -3; dk <= 3; dk++) {
    const arr = buckets.get(k + dk);
    if (!arr) continue;
    for (const p of arr) {
      const d = (p.x - x) ** 2 + (p.z - z) ** 2;
      if (d < best) best = d;
    }
  }
  return Math.sqrt(best);
}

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

function hills(x: number, z: number) {
  return (
    Math.sin(x * 0.06) * Math.cos(z * 0.045) * 3 +
    Math.sin(x * 0.15 + z * 0.1) * 1.2 +
    Math.cos(z * 0.2 - x * 0.05) * 0.6 +
    Math.sin(x * 0.4 + z * 0.37) * 0.18
  );
}

const isSea = (x: number, z: number) => x > SEA_X && z < SEA_Z;

export function groundHeight(x: number, z: number) {
  if (isSea(x, z)) return -1.2;
  const d = distToRoad(x, z);
  const flat = smooth(4.5, 22, d);
  // kıyıya yaklaşınca alçal
  const coast = x > SEA_X - 10 && z < SEA_Z + 10 ? smooth(SEA_X, SEA_X - 10, x) * smooth(SEA_Z, SEA_Z + 10, z) : 1;
  return (hills(x, z) * flat + flat * 0.8) * Math.max(coast, 0.15) - 0.02;
}

// ---------------------------------------------------------------------------
function Ground({ lite }: { lite: boolean }) {
  const detail = useMemo(() => groundDetailTexture(), []);
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(260, 300, lite ? 90 : 150, lite ? 104 : 172);
    g.rotateX(-Math.PI / 2);
    g.translate(0, 0, -85);
    const pos = g.attributes.position as THREE.BufferAttribute;
    const colors = new Float32Array(pos.count * 3);
    const c = new THREE.Color();
    const grassA = new THREE.Color("#7da653");
    const grassB = new THREE.Color("#4f7a37");
    const dry = new THREE.Color("#b5a46a");
    const tuff = new THREE.Color("#dcbb93");
    const sand = new THREE.Color("#e6d3a6");
    const snow = new THREE.Color("#f3f5f7");
    const shoulder = new THREE.Color("#a39478");
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const h = groundHeight(x, z);
      pos.setY(i, h);
      const patch = 0.5 + 0.5 * Math.sin(x * 0.11 + Math.cos(z * 0.09) * 2) * Math.cos(z * 0.07 - x * 0.03);
      c.copy(grassA).lerp(grassB, patch * 0.7).lerp(dry, smooth(1.5, 4, h) * 0.45);
      const kapadokya = smooth(-26, -40, z) * (1 - smooth(-80, -94, z));
      c.lerp(tuff, kapadokya * 0.85);
      const erciyes = smooth(-100, -116, z) * (1 - smooth(-172, -182, z)) * smooth(0, -20, x);
      c.lerp(snow, erciyes * smooth(1.8, 3.6, h) * 0.8);
      if (x > SEA_X - 8 && z < SEA_Z + 8) c.lerp(sand, 0.85);
      const d = distToRoad(x, z);
      c.lerp(shoulder, (1 - smooth(2.6, 4.2, d)) * 0.8);
      colors.set([c.r, c.g, c.b], i * 3);
    }
    g.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    g.computeVertexNormals();
    return g;
  }, [lite]);

  return (
    <mesh geometry={geo} receiveShadow>
      <meshStandardMaterial vertexColors map={detail} roughness={1} />
    </mesh>
  );
}

function Road() {
  const tex = useMemo(() => asphaltTexture(), []);
  const geo = useMemo(() => {
    const N = 500;
    const pts = ROAD.getSpacedPoints(N);
    const len = ROAD.getLength();
    const w = 2.3;
    const verts: number[] = [];
    const uvs: number[] = [];
    const idx: number[] = [];
    for (let i = 0; i <= N; i++) {
      const p = pts[i];
      const t = ROAD.getTangentAt(i / N);
      const n = new THREE.Vector3(t.z, 0, -t.x).normalize();
      verts.push(p.x + n.x * w, 0.04, p.z + n.z * w, p.x - n.x * w, 0.04, p.z - n.z * w);
      const v = ((i / N) * len) / 9; // doku her 9 birimde bir tekrar
      uvs.push(0, v, 1, v);
      if (i < N) {
        const a = i * 2;
        idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(verts, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }, []);

  return (
    <mesh geometry={geo} receiveShadow>
      <meshStandardMaterial map={tex} roughness={0.9} side={THREE.DoubleSide} />
    </mesh>
  );
}

// Tyana (Kemerhisar) Roma su kemerleri — logodaki kemerler. Taş görünümü için hafif renk farklı bloklar.
function Aqueduct() {
  const spans = 10;
  const gap = 3.2;
  const stone = useMemo(() => new THREE.MeshStandardMaterial({ color: "#c7a27c", roughness: 0.95 }), []);
  const stoneDark = useMemo(() => new THREE.MeshStandardMaterial({ color: "#b08b67", roughness: 0.95 }), []);
  return (
    <group position={[-15, 0, 20]} rotation={[0, 0.22, 0]}>
      {Array.from({ length: spans + 1 }).map((_, i) => {
        const ruined = i === 7 || i === 8; // bir kısmı yıkık — gerçek kemerler gibi
        return (
          <group key={`p${i}`} position={[0, 0, -i * gap]}>
            <mesh position={[0, ruined ? 0.4 : 1.2, 0]} castShadow receiveShadow material={i % 2 ? stone : stoneDark}>
              <boxGeometry args={[1.35, ruined ? 5.2 : 6.8, 1]} />
            </mesh>
            <mesh position={[0, -1.6, 0]} material={stoneDark}>
              <boxGeometry args={[1.7, 1.2, 1.4]} />
            </mesh>
          </group>
        );
      })}
      {Array.from({ length: spans }).map((_, i) =>
        i === 7 ? null : (
          <mesh key={`a${i}`} position={[0, 4.55, -i * gap - gap / 2]} rotation={[0, Math.PI / 2, 0]} castShadow material={stone}>
            <torusGeometry args={[1.12, 0.48, 8, 18, Math.PI]} />
          </mesh>
        ),
      )}
      <mesh position={[0, 6.05, -(6 * gap) / 2 + 0.4]} castShadow material={stoneDark}>
        <boxGeometry args={[1.55, 0.95, 6 * gap + 1.2]} />
      </mesh>
      <mesh position={[0, 6.05, -(8.5 * gap) - 0.2]} castShadow material={stoneDark}>
        <boxGeometry args={[1.55, 0.95, gap * 3 - 0.4]} />
      </mesh>
    </group>
  );
}

// Peri bacası: tabanı geniş, yukarı incelen yumuşak profil + koyu bazalt şapka
const chimneyGeo = (() => {
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i <= 14; i++) {
    const t = i / 14;
    const r = 1.35 * Math.pow(1 - t, 0.75) + 0.28 + Math.sin(t * 9) * 0.04;
    pts.push(new THREE.Vector2(r, t * 1));
  }
  const g = new THREE.LatheGeometry(pts, 18);
  return g;
})();
const capGeo = new THREE.SphereGeometry(0.62, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2);

function FairyChimneys({ lite }: { lite: boolean }) {
  const body = useRef<THREE.InstancedMesh>(null);
  const caps = useRef<THREE.InstancedMesh>(null);
  const items = useMemo(() => {
    const r = rng(7);
    const out: { x: number; z: number; h: number; s: number; y: number }[] = [];
    const n = lite ? 26 : 44;
    let guard = 0;
    while (out.length < n && guard++ < 3000) {
      const z = -32 - r() * 58;
      const x = (r() - 0.5) * 80;
      if (distToRoad(x, z) < 7) continue;
      // bazıları kümeler halinde
      const k = 1 + Math.floor(r() * 3);
      for (let j = 0; j < k && out.length < n; j++) {
        const xx = x + (r() - 0.5) * 4;
        const zz = z + (r() - 0.5) * 4;
        if (distToRoad(xx, zz) < 6.5) continue;
        out.push({ x: xx, z: zz, h: 3.5 + r() * 6, s: 0.7 + r() * 0.7, y: groundHeight(xx, zz) });
      }
    }
    return out;
  }, [lite]);

  useLayoutEffect(() => {
    const o = new THREE.Object3D();
    const col = new THREE.Color();
    items.forEach((c, i) => {
      o.position.set(c.x, c.y - 0.3, c.z);
      o.scale.set(c.s, c.h, c.s);
      o.rotation.set(0, i, 0);
      o.updateMatrix();
      body.current!.setMatrixAt(i, o.matrix);
      body.current!.setColorAt(i, col.setHSL(0.08 + (i % 5) * 0.006, 0.42, 0.66 + (i % 3) * 0.04));
      o.position.set(c.x, c.y - 0.3 + c.h - 0.05, c.z);
      o.scale.set(c.s * 0.95, c.s * 0.9, c.s * 0.95);
      o.updateMatrix();
      caps.current!.setMatrixAt(i, o.matrix);
    });
    body.current!.instanceMatrix.needsUpdate = true;
    caps.current!.instanceMatrix.needsUpdate = true;
    if (body.current!.instanceColor) body.current!.instanceColor.needsUpdate = true;
  }, [items]);

  return (
    <group>
      <instancedMesh ref={body} args={[chimneyGeo, undefined, items.length]} castShadow receiveShadow>
        <meshStandardMaterial roughness={1} />
      </instancedMesh>
      <instancedMesh ref={caps} args={[capGeo, undefined, items.length]} castShadow>
        <meshStandardMaterial color="#6e5644" roughness={1} />
      </instancedMesh>
    </group>
  );
}

// Balon gövdesi: armut profili
const balloonGeo = (() => {
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i <= 24; i++) {
    const t = i / 24; // 0 alt, 1 tepe
    const a = t * Math.PI;
    const r = Math.sin(a) * (0.75 + 0.55 * t) * 1.55 + (1 - t) * 0.32;
    pts.push(new THREE.Vector2(Math.max(r, 0.001), -1.6 + t * 3.8));
  }
  return new THREE.LatheGeometry(pts, 28);
})();

const BALLOON_COLORS: [string, string][] = [
  ["#e10600", "#ffd24a"],
  ["#2f80ed", "#ffffff"],
  ["#ff8a3d", "#7b2ff7"],
  ["#27ae60", "#ffe08a"],
  ["#eb5757", "#2d9cdb"],
  ["#f2c94c", "#e10600"],
  ["#9b51e0", "#f2f2f2"],
  ["#00a6a6", "#ff8a3d"],
];

function Balloons({ lite }: { lite: boolean }) {
  const group = useRef<THREE.Group>(null);
  const mats = useMemo(
    () => BALLOON_COLORS.map(([a, b]) => new THREE.MeshStandardMaterial({ map: balloonTexture(a, b), roughness: 0.6 })),
    [],
  );
  const basket = useMemo(() => new THREE.MeshStandardMaterial({ color: "#7a5232", roughness: 1 }), []);
  const rope = useMemo(() => new THREE.MeshBasicMaterial({ color: "#3a2a1c" }), []);
  const items = useMemo(() => {
    const r = rng(42);
    return Array.from({ length: lite ? 11 : 18 }).map((_, i) => ({
      x: (r() - 0.5) * 70,
      z: -26 - r() * 70,
      y: 9 + r() * 20,
      s: 0.75 + r() * 0.75,
      phase: r() * Math.PI * 2,
      mat: i % BALLOON_COLORS.length,
    }));
  }, [lite]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const kids = group.current?.children;
    if (!kids) return;
    for (let i = 0; i < kids.length; i++) {
      const it = items[i];
      const b = kids[i];
      b.position.y = it.y + Math.sin(t * 0.45 + it.phase) * 1.3;
      b.position.x = it.x + Math.sin(t * 0.1 + it.phase) * 2;
      b.rotation.y = t * 0.08 + it.phase;
    }
  });

  return (
    <group ref={group}>
      {items.map((b, i) => (
        <group key={i} position={[b.x, b.y, b.z]} scale={b.s}>
          <mesh geometry={balloonGeo} material={mats[b.mat]} castShadow />
          {[0, 1, 2, 3].map((k) => {
            const a = (k / 4) * Math.PI * 2 + Math.PI / 4;
            return (
              <mesh key={k} position={[Math.cos(a) * 0.3, -2.05, Math.sin(a) * 0.3]} material={rope}>
                <cylinderGeometry args={[0.012, 0.012, 0.9, 3]} />
              </mesh>
            );
          })}
          <mesh position={[0, -2.65, 0]} material={basket} castShadow>
            <boxGeometry args={[0.6, 0.42, 0.6]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

// Erciyes: gürültüyle bozulmuş koni, yükseklikle karlanan köşe renkleri
function Erciyes({ lite }: { lite: boolean }) {
  const geo = useMemo(() => {
    const g = new THREE.ConeGeometry(40, 40, lite ? 48 : 80, lite ? 18 : 30, true);
    const pos = g.attributes.position as THREE.BufferAttribute;
    const colors = new Float32Array(pos.count * 3);
    const rock = new THREE.Color("#7d7168");
    const rock2 = new THREE.Color("#5f574f");
    const snow = new THREE.Color("#f6f8fa");
    const c = new THREE.Color();
    const v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      const h = (v.y + 20) / 40; // 0 taban, 1 tepe
      const ang = Math.atan2(v.z, v.x);
      // sırtlar ve vadiler
      const ridge = Math.sin(ang * 7 + h * 3) * 0.5 + Math.sin(ang * 13 - h * 5) * 0.25;
      const push = 1 + ridge * 0.09 * (1 - h) + Math.sin(ang * 3) * 0.05;
      v.x *= push;
      v.z *= push;
      v.y += Math.sin(ang * 5) * 1.2 * (1 - h);
      if (h > 0.97) v.y -= 1.5; // tepe hafif kesik (krater)
      pos.setXYZ(i, v.x, v.y, v.z);
      const snowLine = 0.55 + ridge * 0.12;
      c.copy(rock).lerp(rock2, Math.max(0, ridge));
      c.lerp(snow, smooth(snowLine, snowLine + 0.08, h));
      colors.set([c.r, c.g, c.b], i * 3);
    }
    g.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    g.computeVertexNormals();
    return g;
  }, [lite]);

  return (
    <group>
      <mesh geometry={geo} position={[-62, 17, -162]} castShadow receiveShadow>
        <meshStandardMaterial vertexColors roughness={0.95} />
      </mesh>
      <mesh geometry={geo} position={[-34, 6, -136]} scale={[0.45, 0.42, 0.45]} rotation={[0, 1.3, 0]} castShadow receiveShadow>
        <meshStandardMaterial vertexColors roughness={0.95} />
      </mesh>
    </group>
  );
}

const pineGeo = new THREE.ConeGeometry(1, 1, 8);
const trunkGeo = new THREE.CylinderGeometry(0.12, 0.18, 1, 6);
const leafyGeo = new THREE.IcosahedronGeometry(1, 2);

function Trees({ lite }: { lite: boolean }) {
  const trunks = useRef<THREE.InstancedMesh>(null);
  const tiers = useRef<THREE.InstancedMesh[]>([]);
  const leafy = useRef<THREE.InstancedMesh>(null);

  const { pines, rounds } = useMemo(() => {
    const r = rng(99);
    const pines: { x: number; y: number; z: number; s: number }[] = [];
    const rounds: { x: number; y: number; z: number; s: number }[] = [];
    const target = lite ? 170 : 340;
    let guard = 0;
    while (pines.length + rounds.length < target && guard++ < 8000) {
      const x = (r() - 0.5) * 220;
      const z = 34 - r() * 250;
      const d = distToRoad(x, z);
      // kamera otobüsün ~13 birim arka-yanında: yol kenarını açık tut ki ağaç kadrajı kapatmasın
      if (d < 10) continue;
      // açılıştaki geniş kamera açısının önü (otobüsün sol-arkası) boş kalsın
      if (z > 0 && x < 6 && d < 32) continue;
      if (x > SEA_X - 6 && z < SEA_Z + 10) continue;
      if (z < -30 && z > -92 && r() < 0.8) continue; // Kapadokya: seyrek
      if (x < -18 && x > -110 && z < -116 && z > -210) continue; // dağ
      if (x < -11 && x > -19 && z < 24 && z > -16) continue; // su kemerleri
      // yol kenarında sıra ağaçlar daha sık
      const near = d < 22 ? 0.9 : 0.6;
      if (r() > near) continue;
      const y = groundHeight(x, z);
      const s = 0.7 + r() * 0.9;
      if (z > -28 || r() < 0.35) rounds.push({ x, y, z, s });
      else pines.push({ x, y, z, s });
    }
    return { pines, rounds };
  }, [lite]);

  useLayoutEffect(() => {
    const o = new THREE.Object3D();
    const col = new THREE.Color();
    const all = [...pines, ...rounds];
    all.forEach((t, i) => {
      o.rotation.set(0, i * 1.7, 0);
      o.position.set(t.x, t.y + 0.55 * t.s, t.z);
      o.scale.set(t.s, 1.1 * t.s, t.s);
      o.updateMatrix();
      trunks.current!.setMatrixAt(i, o.matrix);
    });
    pines.forEach((t, i) => {
      [0, 1, 2].forEach((k) => {
        const w = (1.25 - k * 0.3) * t.s;
        o.position.set(t.x, t.y + (1.4 + k * 0.95) * t.s, t.z);
        o.scale.set(w, 1.7 * t.s, w);
        o.rotation.set(0, i + k, 0);
        o.updateMatrix();
        tiers.current[k].setMatrixAt(i, o.matrix);
        tiers.current[k].setColorAt(i, col.setHSL(0.31 + (i % 7) * 0.006, 0.45, 0.22 + k * 0.03 + (i % 4) * 0.012));
      });
    });
    rounds.forEach((t, i) => {
      o.position.set(t.x, t.y + 1.75 * t.s, t.z);
      o.scale.set(1.05 * t.s, 1.0 * t.s, 1.05 * t.s);
      o.rotation.set(0, i, 0);
      o.updateMatrix();
      leafy.current!.setMatrixAt(i, o.matrix);
      leafy.current!.setColorAt(i, col.setHSL(0.22 + (i % 9) * 0.01, 0.42, 0.3 + (i % 5) * 0.025));
    });
    for (const m of [trunks.current!, leafy.current!, ...tiers.current]) {
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }
  }, [pines, rounds]);

  return (
    <group>
      <instancedMesh ref={trunks} args={[trunkGeo, undefined, pines.length + rounds.length]} castShadow>
        <meshStandardMaterial color="#5e4130" roughness={1} />
      </instancedMesh>
      {[0, 1, 2].map((k) => (
        <instancedMesh
          key={k}
          ref={(m) => {
            if (m) tiers.current[k] = m;
          }}
          args={[pineGeo, undefined, pines.length]} castShadow receiveShadow>
          <meshStandardMaterial roughness={0.9} />
        </instancedMesh>
      ))}
      <instancedMesh ref={leafy} args={[leafyGeo, undefined, rounds.length]} castShadow receiveShadow>
        <meshStandardMaterial roughness={0.9} />
      </instancedMesh>
    </group>
  );
}

function Sea() {
  const normal = useMemo(() => waterNormalTexture(), []);
  const water = useRef<THREE.MeshPhysicalMaterial>(null);
  const boat = useRef<THREE.Group>(null);
  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    const nm = water.current?.normalMap;
    if (nm) {
      nm.offset.x += dt * 0.012;
      nm.offset.y += dt * 0.008;
    }
    if (boat.current) {
      boat.current.position.y = -0.95 + Math.sin(t * 1.4) * 0.1;
      boat.current.rotation.z = Math.sin(t * 1.1) * 0.05;
      boat.current.position.x = 44 + Math.sin(t * 0.07) * 8;
    }
  });
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[SEA_X + 80, -0.9, SEA_Z - 80]}>
        <planeGeometry args={[180, 180]} />
        <meshPhysicalMaterial ref={water} color="#1f7fb0" roughness={0.12} metalness={0.15} normalMap={normal} normalScale={new THREE.Vector2(0.35, 0.35)} clearcoat={1} clearcoatRoughness={0.2} />
      </mesh>
      {/* deniz feneri */}
      <group position={[SEA_X + 2, groundHeight(SEA_X - 1, SEA_Z - 30), SEA_Z - 30]}>
        <mesh position={[0, 3.2, 0]} castShadow>
          <cylinderGeometry args={[0.55, 0.85, 6.4, 20]} />
          <meshStandardMaterial color="#ffffff" roughness={0.5} />
        </mesh>
        {[1.6, 4.2].map((y) => (
          <mesh key={y} position={[0, y, 0]}>
            <cylinderGeometry args={[0.7, 0.76, 0.9, 20]} />
            <meshStandardMaterial color="#d40500" roughness={0.5} />
          </mesh>
        ))}
        <mesh position={[0, 6.8, 0]}>
          <cylinderGeometry args={[0.5, 0.5, 0.7, 12]} />
          <meshStandardMaterial color="#fff3b0" emissive="#ffd860" emissiveIntensity={2} />
        </mesh>
        <mesh position={[0, 7.4, 0]}>
          <coneGeometry args={[0.7, 0.6, 12]} />
          <meshStandardMaterial color="#2a2a2a" />
        </mesh>
      </group>
      {/* yelkenli */}
      <group ref={boat} position={[44, -0.95, SEA_Z - 40]} rotation={[0, 0.6, 0]}>
        <mesh castShadow>
          <boxGeometry args={[1.4, 0.55, 4.2]} />
          <meshStandardMaterial color="#ffffff" roughness={0.4} />
        </mesh>
        <mesh position={[0, 2.6, 0.1]}>
          <cylinderGeometry args={[0.04, 0.04, 4.6, 6]} />
          <meshStandardMaterial color="#888" />
        </mesh>
        <mesh position={[0, 2.5, 0.75]} rotation={[0, Math.PI / 2, 0]} castShadow>
          <coneGeometry args={[1.3, 4, 3, 1, false]} />
          <meshStandardMaterial color="#fffaf0" roughness={0.7} side={THREE.DoubleSide} />
        </mesh>
      </group>
    </group>
  );
}

const puffGeo = new THREE.IcosahedronGeometry(1, 2);

function Clouds({ lite }: { lite: boolean }) {
  const g = useRef<THREE.Group>(null);
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 1, transparent: true, opacity: 0.92, emissive: "#fff4ea", emissiveIntensity: 0.25 }), []);
  const items = useMemo(() => {
    const r = rng(5);
    return Array.from({ length: lite ? 8 : 14 }).map(() => ({
      x: (r() - 0.5) * 180,
      y: 30 + r() * 16,
      z: 10 - r() * 230,
      s: 1.6 + r() * 2.2,
      puffs: Array.from({ length: 5 }).map(() => [(r() - 0.5) * 4.5, (r() - 0.5) * 1.2, (r() - 0.5) * 2, 1 + r() * 1.2] as const),
    }));
  }, [lite]);
  useFrame((_, dt) => {
    const kids = g.current?.children;
    if (!kids) return;
    for (const c of kids) {
      c.position.x += dt * 0.7;
      if (c.position.x > 100) c.position.x = -100;
    }
  });
  return (
    <group ref={g}>
      {items.map((c, i) => (
        <group key={i} position={[c.x, c.y, c.z]} scale={[c.s * 1.4, c.s * 0.7, c.s]}>
          {c.puffs.map(([x, y, z, r], j) => (
            <mesh key={j} geometry={puffGeo} material={mat} position={[x, y, z]} scale={r} />
          ))}
        </group>
      ))}
    </group>
  );
}

export function World({ lite }: { lite: boolean }) {
  return (
    <group>
      <Ground lite={lite} />
      <Road />
      <Aqueduct />
      <FairyChimneys lite={lite} />
      <Balloons lite={lite} />
      <Erciyes lite={lite} />
      <Trees lite={lite} />
      <Sea />
      <Clouds lite={lite} />
    </group>
  );
}
