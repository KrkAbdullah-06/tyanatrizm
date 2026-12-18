"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { balloonTexture, grassTuftTexture, rng, ROAD_LEFT, ROAD_RIGHT, ROAD_TILE, roadTexture, steppeTexture, treeTexture } from "./textures";

// Otobüs sabit durur, dünya ona doğru akar (sonsuz yol). Her katman kendi tekrar periyoduyla kaydırılır:
// periyot kadar ilerleyince katman geri sarılır — desen aynı olduğu için atlama görünmez.

const TERRAIN_PERIOD = 480;
const TAU = Math.PI * 2;
const ROAD_CX = (ROAD_LEFT + ROAD_RIGHT) / 2;
const Z_FROM = -700; // görünür bölge (otobüse göre)
const Z_TO = 1400;

const smooth = (e0: number, e1: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
};

/** Arazi yüksekliği — z'de TERRAIN_PERIOD ile periyodik. */
export function terrainHeight(x: number, z: number) {
  const d = Math.abs(x - ROAD_CX);
  const k = TAU / TERRAIN_PERIOD;
  const near = smooth(12, 80, d);
  const grow = 0.25 + 0.75 * smooth(60, 480, d);
  const h =
    Math.sin(z * k * 2 + x * 0.013) * 9 +
    Math.sin(z * k * 5 + x * 0.031 + 1.3) * 3.6 +
    Math.cos(x * 0.006 + z * k * 1) * 16 +
    Math.sin(x * 0.052 + z * k * 9) * 1.3 +
    Math.sin(x * 0.11 - z * k * 17) * 0.45;
  // yol kenarında hafif hendek
  const ditch = -0.35 * smooth(5, 7.5, d) * (1 - smooth(8, 12, d));
  return (h + 12) * near * grow + ditch - 0.05;
}

function Terrain({ lite }: { lite: boolean }) {
  const tex = useMemo(() => {
    const t = steppeTexture();
    t.repeat.set(2000 / 6, (Z_TO - Z_FROM + TERRAIN_PERIOD) / 6);
    return t;
  }, []);
  const geo = useMemo(() => {
    const len = Z_TO - Z_FROM + TERRAIN_PERIOD;
    const g = new THREE.PlaneGeometry(2000, len, lite ? 150 : 260, lite ? 170 : 300);
    g.rotateX(-Math.PI / 2);
    g.translate(0, 0, (Z_FROM + Z_TO + TERRAIN_PERIOD) / 2);
    const pos = g.attributes.position as THREE.BufferAttribute;
    const col = new Float32Array(pos.count * 3);
    const c = new THREE.Color();
    const low = new THREE.Color("#8f8a55"); // hafif yeşilimsi çayır
    const dry = new THREE.Color("#c9a873"); // kuru ot
    const rock = new THREE.Color("#8c7563"); // tüf/kaya
    const k = TAU / TERRAIN_PERIOD;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const h = terrainHeight(x, z);
      pos.setY(i, h);
      const patch = 0.5 + 0.5 * Math.sin(x * 0.021 + Math.cos(z * k * 3) * 2.2) * Math.cos(z * k * 4 - x * 0.017);
      c.copy(dry).lerp(low, patch * 0.65 * (1 - smooth(4, 20, h)));
      c.lerp(rock, smooth(12, 40, h) * 0.6);
      col.set([c.r * 1.05, c.g * 1.05, c.b * 1.05], i * 3);
    }
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    g.computeVertexNormals();
    return g;
  }, [lite]);
  return (
    <mesh geometry={geo} receiveShadow>
      <meshStandardMaterial vertexColors map={tex} roughness={1} />
    </mesh>
  );
}

function Road() {
  const tex = useMemo(() => {
    const t = roadTexture();
    t.repeat.set(1, (Z_TO - Z_FROM + ROAD_TILE) / ROAD_TILE);
    return t;
  }, []);
  const len = Z_TO - Z_FROM + ROAD_TILE;
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[ROAD_CX, 0.01, (Z_FROM + Z_TO + ROAD_TILE) / 2]} receiveShadow>
      <planeGeometry args={[ROAD_RIGHT - ROAD_LEFT, len]} />
      <meshStandardMaterial map={tex} roughness={0.92} />
    </mesh>
  );
}

/** Sağda W-profil bariyer (sürekli, kaymaz) — dikmeler ayrı katmanda akar. */
function GuardrailBeam() {
  const geo = useMemo(() => {
    const s = new THREE.Shape();
    // W profili (enine kesit): x dışa, y yukarı
    s.moveTo(0, 0);
    s.lineTo(0.06, 0.04);
    s.lineTo(0.02, 0.1);
    s.lineTo(0.06, 0.16);
    s.lineTo(0.0, 0.2);
    s.lineTo(0.01, 0.2);
    s.lineTo(0.07, 0.16);
    s.lineTo(0.03, 0.1);
    s.lineTo(0.07, 0.04);
    s.lineTo(0.01, 0);
    const g = new THREE.ExtrudeGeometry(s, { depth: Z_TO - Z_FROM, bevelEnabled: false, curveSegments: 1 });
    g.translate(0, 0, Z_FROM);
    g.computeVertexNormals();
    return g;
  }, []);
  return (
    <mesh geometry={geo} position={[ROAD_LEFT + 0.35, 0.55, 0]} rotation={[0, 0, 0]} scale={[-1, 1, 1]} castShadow receiveShadow>
      <meshStandardMaterial color="#b4b8bc" roughness={0.32} metalness={0.85} side={THREE.DoubleSide} />
    </mesh>
  );
}

/** Tekrarlayan nesneler: verilen aralıkta (period) z boyunca dizilir. */
function useRepeated(period: number, step: number) {
  return useMemo(() => {
    const out: number[] = [];
    for (let z = Z_FROM; z < Z_TO + period; z += step) out.push(z);
    return out;
  }, [period, step]);
}

function Instanced({
  zs,
  place,
  geometry,
  material,
  shadow = true,
}: {
  zs: number[];
  place: (o: THREE.Object3D, z: number, i: number) => void;
  geometry: THREE.BufferGeometry;
  material: THREE.Material;
  shadow?: boolean;
}) {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const o = new THREE.Object3D();
    zs.forEach((z, i) => {
      o.position.set(0, 0, z);
      o.rotation.set(0, 0, 0);
      o.scale.set(1, 1, 1);
      place(o, z, i);
      o.updateMatrix();
      ref.current!.setMatrixAt(i, o.matrix);
    });
    ref.current!.instanceMatrix.needsUpdate = true;
    ref.current!.computeBoundingSphere();
  }, [zs, place]);
  return <instancedMesh ref={ref} args={[geometry, material, zs.length]} castShadow={shadow} receiveShadow frustumCulled={false} />;
}

// paylaşılan geometri/malzemeler
const postGeo = new THREE.BoxGeometry(0.1, 0.8, 0.12).translate(0, 0.4, 0);
const metal = new THREE.MeshStandardMaterial({ color: "#9a9ea2", roughness: 0.4, metalness: 0.8 });
const delinGeo = new THREE.BoxGeometry(0.12, 1.0, 0.12).translate(0, 0.5, 0);
const delinMat = new THREE.MeshStandardMaterial({ color: "#f1f1ee", roughness: 0.5 });
const delinBandGeo = new THREE.BoxGeometry(0.125, 0.22, 0.125).translate(0, 0.78, 0);
const delinBandMat = new THREE.MeshStandardMaterial({ color: "#141414", roughness: 0.6 });
const poleGeo = new THREE.CylinderGeometry(0.11, 0.16, 9, 10).translate(0, 4.5, 0);
const woodMat = new THREE.MeshStandardMaterial({ color: "#6a5a4a", roughness: 0.95 });
const armGeo = new THREE.BoxGeometry(1.8, 0.1, 0.1).translate(0, 8.4, 0);

const POLE_X = ROAD_LEFT - 4.5;
const POLE_Y = -0.25; // yol kenarı düz — direkler arazi katmanından bağımsız akar

function useRoadFurniture() {
  const posts = useRepeated(4, 4);
  const delin = useRepeated(50, 25);
  const poles = useRepeated(45, 45);
  const placePost = useMemo(() => (o: THREE.Object3D) => o.position.setX(ROAD_LEFT + 0.2), []);
  const placeDelin = useMemo(() => (o: THREE.Object3D) => o.position.setX(ROAD_RIGHT - 0.3), []);
  const placePole = useMemo(
    () => (o: THREE.Object3D, z: number) => {
      o.position.set(POLE_X, POLE_Y, z);
    },
    [],
  );
  return {
    posts: <Instanced zs={posts} place={placePost} geometry={postGeo} material={metal} />,
    delin: (
      <>
        <Instanced zs={delin} place={placeDelin} geometry={delinGeo} material={delinMat} />
        <Instanced zs={delin} place={placeDelin} geometry={delinBandGeo} material={delinBandMat} shadow={false} />
      </>
    ),
    poles: (
      <>
        <Instanced zs={poles} place={placePole} geometry={poleGeo} material={woodMat} />
        <Instanced zs={poles} place={placePole} geometry={armGeo} material={woodMat} />
      </>
    ),
  };
}

/** Elektrik telleri: direkler arasında sarkan eğriler, periyot = direk aralığı. */
function Wires() {
  const geo = useMemo(() => {
    const pts: number[] = [];
    const span = 45;
    for (let z = Z_FROM; z < Z_TO + span; z += span) {
      for (const dx of [-0.8, 0, 0.8]) {
        const y0 = POLE_Y + 8.45;
        const y1 = y0;
        const steps = 10;
        for (let i = 0; i < steps; i++) {
          const a = i / steps;
          const b = (i + 1) / steps;
          const ya = y0 + (y1 - y0) * a - Math.sin(a * Math.PI) * 0.9;
          const yb = y0 + (y1 - y0) * b - Math.sin(b * Math.PI) * 0.9;
          pts.push(POLE_X + dx, ya, z + a * span, POLE_X + dx, yb, z + b * span);
        }
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
    return g;
  }, []);
  return (
    <lineSegments geometry={geo} frustumCulled={false}>
      <lineBasicMaterial color="#2a2522" transparent opacity={0.7} />
    </lineSegments>
  );
}

// --- Ağaçlar: çapraz düzlemlere çizilmiş ağaç silüetleri (kavak + yuvarlak tepeli) ---
function crossGeometry(w: number, h: number) {
  const a = new THREE.PlaneGeometry(w, h).translate(0, h / 2, 0);
  const b = a.clone().rotateY(Math.PI / 2);
  const g = new THREE.BufferGeometry();
  const pos = [...(a.attributes.position.array as Float32Array), ...(b.attributes.position.array as Float32Array)];
  const uv = [...(a.attributes.uv.array as Float32Array), ...(b.attributes.uv.array as Float32Array)];
  const ia = Array.from(a.index!.array);
  const idx = [...ia, ...ia.map((i) => i + 4)];
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  return g;
}

type TreeItem = { x: number; z: number; s: number; kind: number; hue: number };
const TREE_KINDS = [
  { tex: () => treeTexture("poplar", 3), w: 3.2, h: 13 },
  { tex: () => treeTexture("poplar", 9), w: 3.0, h: 11 },
  { tex: () => treeTexture("round", 17), w: 7.5, h: 7.5 },
];

function Trees({ lite }: { lite: boolean }) {
  const kinds = useMemo(
    () =>
      TREE_KINDS.map((k) => ({
        geo: crossGeometry(k.w, k.h),
        mat: new THREE.MeshBasicMaterial({ map: k.tex(), alphaTest: 0.45, side: THREE.DoubleSide }),
      })),
    [],
  );

  const items = useMemo(() => {
    const r = rng(77);
    const out: TreeItem[] = [];
    const per = lite ? 70 : 130;
    // bir periyot üret, sonra çoğalt: yola paralel kavak sıraları + dağınık ağaçlar
    let guard = 0;
    while (out.length < per && guard++ < 5000) {
      const z = r() * TERRAIN_PERIOD;
      const left = r() < 0.55;
      if (r() < 0.65) {
        // kameranın dolaştığı ~30 m çevre boş kalır (ağacın içinden geçmesin)
        const x = left ? ROAD_LEFT - 30 - r() * 30 : ROAD_RIGHT + 44 + r() * 45;
        const n = 6 + Math.floor(r() * 8);
        const kind = r() < 0.5 ? 0 : 1;
        for (let i = 0; i < n && out.length < per; i++)
          out.push({ x: x + (r() - 0.5) * 1.4, z: z + i * (3.4 + r() * 1.4), s: 0.8 + r() * 0.45, kind, hue: r() });
      } else {
        const x = left ? ROAD_LEFT - 34 - r() * 150 : ROAD_RIGHT + 48 + r() * 170;
        out.push({ x, z, s: 0.7 + r() * 0.6, kind: 2, hue: r() });
      }
    }
    return out;
  }, [lite]);

  const refs = useRef<(THREE.InstancedMesh | null)[]>([]);
  const reps = Math.ceil((Z_TO - Z_FROM) / TERRAIN_PERIOD) + 2;
  const counts = [0, 1, 2].map((k) => items.filter((t) => t.kind === k).length * reps);

  useLayoutEffect(() => {
    const o = new THREE.Object3D();
    const c = new THREE.Color();
    const idx = [0, 0, 0];
    for (let rep = 0; rep < reps; rep++) {
      const z0 = Z_FROM + rep * TERRAIN_PERIOD;
      for (const t of items) {
        const z = z0 + t.z;
        o.position.set(t.x, terrainHeight(t.x, z) - 0.3, z);
        o.rotation.set(0, t.hue * 3, 0);
        o.scale.set(t.s, t.s * (0.9 + t.hue * 0.25), t.s);
        o.updateMatrix();
        const m = refs.current[t.kind]!;
        m.setMatrixAt(idx[t.kind], o.matrix);
        // gün batımı tonu: bazı kavaklar sararmış
        c.setRGB(1.05 + t.hue * 0.25, 0.95 + t.hue * 0.05, 0.8 - t.hue * 0.15);
        m.setColorAt(idx[t.kind], c);
        idx[t.kind]++;
      }
    }
    for (const m of refs.current) {
      if (!m) continue;
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }
  }, [items, reps]);

  return (
    <group>
      {kinds.map((k, i) => (
        <instancedMesh
          key={i}
          ref={(m) => {
            refs.current[i] = m;
          }}
          args={[k.geo, k.mat, counts[i]]}
          castShadow
          frustumCulled={false}
        />
      ))}
    </group>
  );
}

/** Yol kenarında kuru ot öbekleri (yakın plan gerçekçilik). */
function GrassTufts({ lite }: { lite: boolean }) {
  const geo = useMemo(() => crossGeometry(0.8, 0.4), []);
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ map: grassTuftTexture(), alphaTest: 0.4, side: THREE.DoubleSide }), []);
  const items = useMemo(() => {
    const r = rng(31);
    const out: { x: number; z: number; s: number; a: number }[] = [];
    const n = lite ? 1000 : 2200;
    for (let i = 0; i < n; i++) {
      const left = r() < 0.5;
      const off = Math.pow(r(), 1.8) * 28;
      const x = left ? ROAD_LEFT - 0.6 - off : ROAD_RIGHT + 0.2 + off;
      out.push({ x, z: -80 + r() * (TERRAIN_PERIOD + 260), s: 0.45 + r() * 0.8, a: r() * Math.PI });
    }
    return out;
  }, [lite]);
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const o = new THREE.Object3D();
    const c = new THREE.Color();
    items.forEach((t, i) => {
      o.position.set(t.x, terrainHeight(t.x, t.z) - 0.04, t.z);
      o.rotation.set(0, t.a, 0);
      o.scale.set(t.s, t.s * (0.7 + (i % 5) * 0.12), t.s);
      o.updateMatrix();
      ref.current!.setMatrixAt(i, o.matrix);
      c.setScalar(0.75 + (i % 7) * 0.05);
      ref.current!.setColorAt(i, c);
    });
    ref.current!.instanceMatrix.needsUpdate = true;
    if (ref.current!.instanceColor) ref.current!.instanceColor.needsUpdate = true;
  }, [items]);
  return <instancedMesh ref={ref} args={[geo, mat, items.length]} frustumCulled={false} />;
}
/** Ufuktaki dağ kuşağı (sabit — çok uzakta, kaymaz) ve karlı Erciyes. */
function Mountains({ lite }: { lite: boolean }) {
  const ring = useMemo(() => {
    const seg = lite ? 160 : 280;
    const rows = 6;
    const pos: number[] = [];
    const col: number[] = [];
    const idx: number[] = [];
    const base = new THREE.Color("#5f6475");
    const top = new THREE.Color("#7d7a8a");
    const c = new THREE.Color();
    for (let i = 0; i <= seg; i++) {
      const a = (i / seg) * TAU;
      const h =
        110 +
        Math.sin(a * 3 + 1) * 55 +
        Math.sin(a * 7 + 2) * 30 +
        Math.sin(a * 17) * 14 +
        Math.sin(a * 41 + 0.5) * 6;
      for (let j = 0; j <= rows; j++) {
        const t = j / rows;
        const rad = 2300 - t * 260;
        const y = -20 + Math.pow(Math.sin((t * Math.PI) / 2), 0.8) * h;
        pos.push(Math.cos(a) * rad, y, Math.sin(a) * rad);
        c.copy(base).lerp(top, t);
        col.push(c.r, c.g, c.b);
      }
    }
    for (let i = 0; i < seg; i++)
      for (let j = 0; j < rows; j++) {
        const a = i * (rows + 1) + j;
        idx.push(a, a + rows + 1, a + 1, a + 1, a + rows + 1, a + rows + 2);
      }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }, [lite]);

  const erciyes = useMemo(() => {
    const g = new THREE.ConeGeometry(520, 360, lite ? 72 : 128, lite ? 24 : 40, true);
    const pos = g.attributes.position as THREE.BufferAttribute;
    const col = new Float32Array(pos.count * 3);
    const v = new THREE.Vector3();
    const rock = new THREE.Color("#6d6567");
    const rock2 = new THREE.Color("#544d50");
    const snow = new THREE.Color("#f4ece8");
    const c = new THREE.Color();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      const h = (v.y + 180) / 360;
      const a = Math.atan2(v.z, v.x);
      const ridge = Math.sin(a * 9 + h * 4) * 0.5 + Math.sin(a * 23 - h * 7) * 0.3 + Math.sin(a * 51) * 0.12;
      const push = 1 + ridge * 0.07 * (1 - h) + Math.sin(a * 2 + 1) * 0.12 * (1 - h);
      v.x *= push;
      v.z *= push;
      // iki tepeli zirve (Erciyes'in kuzey/güney tepeleri)
      if (h > 0.9) v.y -= (h - 0.9) * 120 * (0.6 + 0.4 * Math.sin(a * 2));
      pos.setXYZ(i, v.x, v.y, v.z);
      const line = 0.52 + ridge * 0.1;
      c.copy(rock).lerp(rock2, Math.max(0, ridge));
      c.lerp(snow, smooth(line, line + 0.06, h));
      col.set([c.r, c.g, c.b], i * 3);
    }
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    g.computeVertexNormals();
    return g;
  }, [lite]);

  return (
    <group>
      <mesh geometry={ring}>
        <meshStandardMaterial vertexColors roughness={1} side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={erciyes} position={[-300, 190, 2500]} scale={[1.15, 1.3, 1.15]}>
        <meshStandardMaterial vertexColors roughness={0.95} />
      </mesh>
    </group>
  );
}

// Kapadokya balonları — uzakta, gün batımında süzülür
const balloonGeo = (() => {
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i <= 28; i++) {
    const t = i / 28;
    const a = t * Math.PI;
    const r = Math.sin(a) * (0.72 + 0.58 * t) * 1.5 + (1 - t) * 0.28;
    pts.push(new THREE.Vector2(Math.max(r, 0.001), -1.6 + t * 3.9));
  }
  return new THREE.LatheGeometry(pts, 32);
})();
const BALLOONS: [string, string][] = [
  ["#c8251e", "#e9b23a"],
  ["#2d5ea8", "#e8e4dc"],
  ["#d96b2b", "#5b3a8c"],
  ["#2f7d4f", "#e2cf7a"],
  ["#b8322e", "#2e7fb4"],
  ["#e0b23c", "#b02a20"],
];

function Balloons({ lite }: { lite: boolean }) {
  const g = useRef<THREE.Group>(null);
  const mats = useMemo(() => BALLOONS.map(([a, b]) => new THREE.MeshStandardMaterial({ map: balloonTexture(a, b), roughness: 0.75 })), []);
  const basket = useMemo(() => new THREE.MeshStandardMaterial({ color: "#5a3e26", roughness: 1 }), []);
  const items = useMemo(() => {
    const r = rng(42);
    return Array.from({ length: lite ? 7 : 12 }).map((_, i) => ({
      x: -140 - r() * 380,
      z: -100 + r() * 900,
      y: 45 + r() * 110,
      s: 8 + r() * 4,
      ph: r() * TAU,
      mat: i % BALLOONS.length,
    }));
  }, [lite]);
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const kids = g.current?.children;
    if (!kids) return;
    kids.forEach((k, i) => {
      const it = items[i];
      k.position.y = it.y + Math.sin(t * 0.25 + it.ph) * 3;
      k.rotation.y = t * 0.04 + it.ph;
    });
  });
  return (
    <group ref={g}>
      {items.map((b, i) => (
        <group key={i} position={[b.x, b.y, b.z]} scale={b.s}>
          <mesh geometry={balloonGeo} material={mats[b.mat]} />
          <mesh position={[0, -2.15, 0]} material={basket}>
            <boxGeometry args={[0.55, 0.4, 0.55]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/** İçindekileri otobüsün hızıyla geriye kaydırır; periyot dolunca başa sarar. */
function Scroller({ period, speedRef, children }: { period: number; speedRef: React.RefObject<number>; children: React.ReactNode }) {
  const g = useRef<THREE.Group>(null);
  const dist = useRef(0);
  useFrame((_, dt) => {
    dist.current = (dist.current + (speedRef.current ?? 0) * Math.min(dt, 0.1)) % (period * 1000);
    if (g.current) g.current.position.z = -(dist.current % period);
  });
  return <group ref={g}>{children}</group>;
}

/** Akan dünya. speedRef: m/s. */
export function Highway({ lite, speedRef }: { lite: boolean; speedRef: React.RefObject<number> }) {
  const furniture = useRoadFurniture();
  return (
    <group>
      <Scroller period={TERRAIN_PERIOD} speedRef={speedRef}>
        <Terrain lite={lite} />
        <Trees lite={lite} />
        <GrassTufts lite={lite} />
      </Scroller>
      <Scroller period={ROAD_TILE} speedRef={speedRef}>
        <Road />
      </Scroller>
      <GuardrailBeam />
      <Scroller period={4} speedRef={speedRef}>
        {furniture.posts}
      </Scroller>
      <Scroller period={50} speedRef={speedRef}>
        {furniture.delin}
      </Scroller>
      <Scroller period={45} speedRef={speedRef}>
        {furniture.poles}
        <Wires />
      </Scroller>
      <Mountains lite={lite} />
      <Balloons lite={lite} />
    </group>
  );
}