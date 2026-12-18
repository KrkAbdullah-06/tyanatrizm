"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox, useTexture } from "@react-three/drei";
import * as THREE from "three";
import { coachSideTexture, plateTexture, signTexture } from "./textures";

// Gerçek ölçülerde (metre) iki akslı turizm otobüsü — Tourismo/Travego çizgisinde.
// Ön +z yönünde, zemin y=0.
export const COACH = {
  length: 12,
  width: 2.55,
  height: 3.64,
  wheelR: 0.54,
  axles: [3.4, -2.7] as const,
};

const B = 0.14; // gövde kenar yuvarlaklığı
const HALF = COACH.width / 2;
const ZF = 5.86; // şekil önü (yuvarlatma öncesi)
const ZR = -5.86;
const YB = 0.5;
const YT = 3.5;
const ARCH_R = 0.78;
const ARCH_Y = 0.55;

// ön cam eğrisi (gövdeyle aynı)
const WS0 = new THREE.Vector2(ZF + 0.02, 1.05);
const WS1 = new THREE.Vector2(ZF + 0.05, 2.2);
const WS2 = new THREE.Vector2(ZF - 0.22, 3.2);
const ws = (t: number) => {
  const a = (1 - t) * (1 - t);
  const b = 2 * (1 - t) * t;
  const c = t * t;
  return new THREE.Vector2(a * WS0.x + b * WS1.x + c * WS2.x, a * WS0.y + b * WS1.y + c * WS2.y);
};
// ön profil: 0..1 ön cam, 1..2 çatıya dönüş eğrisi
const RC = new THREE.Vector2(ZF - 0.36, YT);
const RE = new THREE.Vector2(ZF - 0.95, YT);
const front = (t: number) => {
  if (t <= 1) return ws(t);
  const u = t - 1;
  const a = (1 - u) * (1 - u);
  const b = 2 * (1 - u) * u;
  const c = u * u;
  return new THREE.Vector2(a * WS2.x + b * RC.x + c * RE.x, a * WS2.y + b * RC.y + c * RE.y);
};

function bodyGeometry() {
  const s = new THREE.Shape();
  const a = Math.asin((YB - ARCH_Y) / ARCH_R);
  const half = ARCH_R * Math.cos(a);
  s.moveTo(ZR + 0.2, YB);
  for (const ax of [COACH.axles[1], COACH.axles[0]]) {
    s.lineTo(ax - half, YB);
    s.absarc(ax, ARCH_Y, ARCH_R, Math.PI - a, a, true);
  }
  s.lineTo(ZF - 0.25, YB);
  s.quadraticCurveTo(ZF, YB, ZF, YB + 0.3);
  s.lineTo(WS0.x, WS0.y);
  s.quadraticCurveTo(WS1.x, WS1.y, WS2.x, WS2.y);
  s.quadraticCurveTo(ZF - 0.36, YT, ZF - 0.95, YT);
  s.lineTo(ZR + 0.5, YT);
  s.quadraticCurveTo(ZR, YT, ZR, YT - 0.45);
  s.lineTo(ZR, YB + 0.3);
  s.quadraticCurveTo(ZR, YB, ZR + 0.2, YB);

  const depth = COACH.width - 2 * B;
  const g = new THREE.ExtrudeGeometry(s, {
    depth,
    bevelEnabled: true,
    bevelThickness: B,
    bevelSize: B,
    bevelSegments: 6,
    curveSegments: 28,
  });
  g.translate(0, 0, -depth / 2);
  g.rotateY(-Math.PI / 2);
  g.computeVertexNormals();
  return g;
}

/** Yan cam bandı: arkadan öne düz, ön kapıda aşağı doğru kıvrılan siyah cam (Tourismo imzası). */
function sideGlassGeometry() {
  const s = new THREE.Shape();
  s.moveTo(-5.5, 1.92);
  s.lineTo(2.9, 1.92);
  s.bezierCurveTo(4.1, 1.92, 4.6, 1.2, 5.25, 1.12);
  s.lineTo(ws(0.04).x - 0.08, 1.12);
  // ön kenar ön cam eğrisini izler
  for (let i = 1; i <= 10; i++) {
    const p = ws(0.04 + (i / 10) * 0.9);
    s.lineTo(p.x - 0.08, p.y);
  }
  s.quadraticCurveTo(ws(0.94).x - 0.2, 3.36, 5.2, 3.36);
  s.lineTo(-5.45, 3.36);
  s.quadraticCurveTo(-5.6, 3.36, -5.6, 3.2);
  s.lineTo(-5.6, 2.05);
  s.quadraticCurveTo(-5.6, 1.92, -5.5, 1.92);
  const g = new THREE.ShapeGeometry(s, 16);
  g.rotateY(-Math.PI / 2); // şekil x → otobüs z; yüz -x'e bakar
  return g;
}

/** Ön cam / tabela: gövdenin ön profilini (yuvarlatma payıyla) izleyen, köşelerde geriye kıvrılan yüzey. */
function frontSurface(t0: number, t1: number, halfW: number, lift: number, wrap: number) {
  const rows = 20;
  const cols = 24;
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  for (let i = 0; i <= rows; i++) {
    const t = t0 + ((t1 - t0) * i) / rows;
    const p = front(t);
    const q = front(Math.min(2, t + 0.01));
    const q0 = front(Math.max(0, t - 0.01));
    // dışa bakan normal (profil düzleminde)
    const tz = q.x - q0.x;
    const ty = q.y - q0.y;
    const len = Math.hypot(tz, ty) || 1;
    const nz = ty / len;
    const ny = -tz / len;
    for (let j = 0; j <= cols; j++) {
      const s = (j / cols) * 2 - 1;
      // gövde köşesindeki yuvarlatmayı izle (yarıçap B)
      const dx = Math.max(0, Math.abs(s * halfW) - (HALF - B));
      const back = B - Math.sqrt(Math.max(0, B * B - dx * dx)) + wrap * Math.pow(Math.abs(s), 6);
      const off = B + lift;
      pos.push(s * halfW, p.y + ny * off - ny * back, p.x + nz * off - nz * back);
      uv.push(j / cols, i / rows);
    }
  }
  for (let i = 0; i < rows; i++)
    for (let j = 0; j < cols; j++) {
      const a = i * (cols + 1) + j;
      idx.push(a, a + 1, a + cols + 1, a + 1, a + cols + 2, a + cols + 1);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
function tireGeometry() {
  const R = COACH.wheelR;
  const pts = [
    [0.36, -0.15],
    [R - 0.07, -0.17],
    [R - 0.02, -0.15],
    [R, -0.09],
    [R + 0.005, 0],
    [R, 0.09],
    [R - 0.02, 0.15],
    [R - 0.07, 0.17],
    [0.36, 0.15],
  ].map(([r, y]) => new THREE.Vector2(r, y));
  const g = new THREE.LatheGeometry(pts, 48);
  g.rotateZ(Math.PI / 2);
  return g;
}

function rimGeometry() {
  const pts = [
    [0.001, 0.165],
    [0.07, 0.165],
    [0.1, 0.15],
    [0.14, 0.12],
    [0.3, 0.095],
    [0.345, 0.125],
    [0.37, 0.145],
    [0.37, 0.06],
  ].map(([r, y]) => new THREE.Vector2(r, y));
  const g = new THREE.LatheGeometry(pts, 48);
  g.rotateZ(-Math.PI / 2);
  return g;
}

const tireGeo = tireGeometry();
const rimGeo = rimGeometry();
const nutGeo = new THREE.CylinderGeometry(0.018, 0.018, 0.03, 6).rotateZ(Math.PI / 2);
const linerGeo = new THREE.CylinderGeometry(0.64, 0.64, COACH.width - 0.12, 28, 1, true, 0, Math.PI).rotateZ(Math.PI / 2);

function Wheel({ x, z, spin }: { x: number; z: number; spin: (g: THREE.Group | null) => void }) {
  const left = x < 0;
  return (
    <group position={[x, COACH.wheelR, z]} rotation={[0, left ? Math.PI : 0, 0]}>
      <group ref={spin}>
        <mesh geometry={tireGeo} castShadow>
          <meshStandardMaterial color="#151515" roughness={0.92} />
        </mesh>
        <mesh geometry={rimGeo}>
          <meshStandardMaterial color="#d6d9dd" roughness={0.16} metalness={1} />
        </mesh>
        {Array.from({ length: 10 }).map((_, i) => {
          const a = (i / 10) * Math.PI * 2;
          return (
            <mesh key={i} geometry={nutGeo} position={[0.125, Math.cos(a) * 0.19, Math.sin(a) * 0.19]}>
              <meshStandardMaterial color="#9ea3a8" roughness={0.3} metalness={1} />
            </mesh>
          );
        })}
      </group>
    </group>
  );
}

type CoachProps = {
  /** m/s — tekerlek dönüşü için */
  speedRef: React.RefObject<number>;
  sign?: string;
};

export function Coach({ speedRef, sign = "NİĞDE  TYANA" }: CoachProps) {
  const logo = useTexture("/images/logo.webp");
  const body = useRef<THREE.Group>(null);
  const wheels = useRef<{ g: THREE.Group; dir: number }[]>([]);

  const geo = useMemo(
    () => ({
      body: bodyGeometry(),
      side: sideGlassGeometry(),
      windshield: frontSurface(0.03, 1.55, 1.265, 0.03, 0.0),
      sign: frontSurface(0.84, 1.08, 0.95, 0.04, 0.0),
    }),
    [],
  );

  const m = useMemo(() => {
    const img = logo.image as HTMLImageElement;
    return {
      paint: new THREE.MeshPhysicalMaterial({ color: "#f6f6f4", roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.05 }),
      glass: new THREE.MeshPhysicalMaterial({ color: "#11161b", roughness: 0.04, metalness: 0.55, clearcoat: 1, clearcoatRoughness: 0.02, side: THREE.DoubleSide }),
      black: new THREE.MeshStandardMaterial({ color: "#121314", roughness: 0.6 }),
      liner: new THREE.MeshStandardMaterial({ color: "#0b0b0b", roughness: 1, side: THREE.DoubleSide }),
      grey: new THREE.MeshStandardMaterial({ color: "#5d6166", roughness: 0.5, metalness: 0.4 }),
      chrome: new THREE.MeshStandardMaterial({ color: "#e4e7ea", roughness: 0.1, metalness: 1 }),
      head: new THREE.MeshStandardMaterial({ color: "#ffffff", emissive: "#fff6e0", emissiveIntensity: 3 }),
      lens: new THREE.MeshPhysicalMaterial({ color: "#9aa3ad", roughness: 0.05, metalness: 0.9, clearcoat: 1 }),
      tail: new THREE.MeshStandardMaterial({ color: "#b0100a", emissive: "#ff1a0a", emissiveIntensity: 1.6, roughness: 0.3 }),
      amber: new THREE.MeshStandardMaterial({ color: "#c46a00", emissive: "#ff8a00", emissiveIntensity: 0.4 }),
      plate: new THREE.MeshStandardMaterial({ map: plateTexture("51 KS 896"), roughness: 0.4 }),
      sideL: new THREE.MeshStandardMaterial({ map: coachSideTexture(img, false), transparent: true, depthWrite: false, roughness: 0.3, polygonOffset: true, polygonOffsetFactor: -2 }),
      sideR: new THREE.MeshStandardMaterial({ map: coachSideTexture(img, true), transparent: true, depthWrite: false, roughness: 0.3, polygonOffset: true, polygonOffsetFactor: -2 }),
    };
  }, [logo]);

  // LED tabela durağa göre değişir — eski dokuyu bırak
  const signMat = useMemo(() => new THREE.MeshBasicMaterial({ map: signTexture(sign), toneMapped: false }), [sign]);
  useEffect(
    () => () => {
      signMat.map?.dispose();
      signMat.dispose();
    },
    [signMat],
  );

  useFrame((state, dt) => {
    const v = speedRef.current ?? 0;
    const d = Math.min(dt, 0.1);
    for (const w of wheels.current) w.g.rotation.x += (w.dir * v * d) / COACH.wheelR;
    if (body.current) {
      // süspansiyon: yol pürüzü + hafif yalpalama
      const t = state.clock.elapsedTime;
      const k = Math.min(1, v / 20);
      body.current.position.y = (Math.sin(t * 13) * 0.004 + Math.sin(t * 2.1) * 0.012) * k;
      body.current.rotation.z = Math.sin(t * 0.9) * 0.004 * k;
      body.current.rotation.x = Math.sin(t * 1.7) * 0.0025 * k;
    }
  });

  const xSide = HALF + 0.004;
  const wheelX = HALF - 0.29;

  return (
    <group>
      <group ref={body}>
        {/* gövde */}
        <mesh geometry={geo.body} material={m.paint} castShadow receiveShadow />

        {/* çamurluk içleri */}
        {COACH.axles.map((z) => (
          <mesh key={z} geometry={linerGeo} position={[0, ARCH_Y, z]} material={m.liner} />
        ))}
        {/* şasi altı */}
        <mesh position={[0, 0.42, 0.3]} material={m.black}>
          <boxGeometry args={[COACH.width - 0.3, 0.16, 11]} />
        </mesh>

        {/* yan camlar */}
        <mesh geometry={geo.side} position={[-xSide, 0, 0]} material={m.glass} />
        <mesh geometry={geo.side} position={[xSide, 0, 0]} scale={[-1, 1, 1]} material={m.glass} />

        {/* yan paneller: bagaj kapakları + logo */}
        <mesh position={[-xSide - 0.002, 1.1, 0]} rotation={[0, -Math.PI / 2, 0]} material={m.sideL}>
          <planeGeometry args={[12, 1.5]} />
        </mesh>
        <mesh position={[xSide + 0.002, 1.1, 0]} rotation={[0, Math.PI / 2, 0]} material={m.sideR}>
          <planeGeometry args={[12, 1.5]} />
        </mesh>

        {/* ön kapı fitilleri (sağ taraf) */}
        {[4.25, 5.35].map((z) => (
          <mesh key={z} position={[xSide + 0.003, 1.3, z]} material={m.black}>
            <boxGeometry args={[0.01, 1.0, 0.025]} />
          </mesh>
        ))}

        {/* ön cam + LED tabela */}
        <mesh geometry={geo.windshield} material={m.glass} />
        <mesh geometry={geo.sign} material={signMat} />
        {/* silecekler */}
        {[-0.45, 0.55].map((x) => (
          <mesh key={x} position={[x, 1.28, ws(0.2).x + B + 0.04]} rotation={[0, 0, 0.12]} material={m.black}>
            <boxGeometry args={[0.95, 0.025, 0.025]} />
          </mesh>
        ))}

        {/* ön yüz: ızgara, amblem, farlar, sis farları, tampon, plaka */}
        <group position={[0, 0, ZF + B]}>
          <RoundedBox args={[0.98, 0.26, 0.05]} radius={0.02} position={[0, 0.9, 0.01]} material={m.black} />
          {[0.82, 0.9, 0.98].map((y) => (
            <mesh key={y} position={[0, y, 0.04]} material={m.chrome}>
              <boxGeometry args={[0.9, 0.018, 0.012]} />
            </mesh>
          ))}
          <mesh position={[0, 1.1, 0.03]} material={m.chrome}>
            <torusGeometry args={[0.085, 0.012, 8, 32]} />
          </mesh>
          {[1, -1].map((s) => (
            <group key={s} position={[s * 0.86, 0.9, 0.0]} rotation={[0, 0, s * 0.1]}>
              <RoundedBox args={[0.62, 0.2, 0.08]} radius={0.04} material={m.lens} />
              <mesh position={[s * -0.12, 0, 0.042]} material={m.head}>
                <circleGeometry args={[0.055, 20]} />
              </mesh>
              <mesh position={[s * 0.08, 0, 0.042]} material={m.head}>
                <circleGeometry args={[0.05, 20]} />
              </mesh>
              <mesh position={[0, -0.075, 0.042]} material={m.head}>
                <planeGeometry args={[0.5, 0.015]} />
              </mesh>
              <mesh position={[s * 0.24, 0.02, 0.042]} material={m.amber}>
                <planeGeometry args={[0.08, 0.1]} />
              </mesh>
            </group>
          ))}
          {[1, -1].map((s) => (
            <mesh key={s} position={[s * 0.95, 0.56, -0.01]} rotation={[Math.PI / 2, 0, 0]} material={m.lens}>
              <cylinderGeometry args={[0.055, 0.055, 0.04, 20]} />
            </mesh>
          ))}
          <mesh position={[0, 0.6, -0.005]} material={m.plate}>
            <planeGeometry args={[0.52, 0.114]} />
          </mesh>
          <mesh position={[0, 0.4, -0.06]} material={m.black}>
            <boxGeometry args={[2.3, 0.07, 0.1]} />
          </mesh>
        </group>

        {/* arka: stop lambaları, arka cam, motor ızgarası, plaka */}
        <group position={[0, 0, ZR - B]}>
          {[1, -1].map((s) => (
            <group key={s}>
              <RoundedBox args={[0.14, 1.05, 0.05]} radius={0.02} position={[s * 1.08, 1.4, -0.005]} material={m.tail} />
              <mesh position={[s * 1.08, 0.78, -0.03]} material={m.amber}>
                <boxGeometry args={[0.12, 0.14, 0.02]} />
              </mesh>
            </group>
          ))}
          <mesh position={[0, 2.95, -0.004]} rotation={[0, Math.PI, 0]} material={m.glass}>
            <planeGeometry args={[1.9, 0.62]} />
          </mesh>
          {[0, 1, 2, 3, 4].map((i) => (
            <mesh key={i} position={[0, 0.72 + i * 0.07, -0.01]} material={m.black}>
              <boxGeometry args={[1.5, 0.025, 0.02]} />
            </mesh>
          ))}
          <mesh position={[0, 1.95, -0.004]} rotation={[0, Math.PI, 0]} material={m.plate}>
            <planeGeometry args={[0.52, 0.114]} />
          </mesh>
        </group>

        {/* "koç boynuzu" aynalar */}
        {[1, -1].map((s) => (
          <Mirror key={s} s={s} paint={m.paint} glass={m.glass} />
        ))}

        {/* çatı: klima ve kapaklar */}
        <RoundedBox args={[1.7, 0.2, 3.2]} radius={0.08} smoothness={4} position={[0, YT + B + 0.06, -0.6]} material={m.paint} castShadow />
        {[3.4, -3.6].map((z) => (
          <RoundedBox key={z} args={[0.7, 0.05, 0.7]} radius={0.02} position={[0, YT + B + 0.02, z]} material={m.grey} />
        ))}
      </group>

      {/* tekerlekler */}
      {COACH.axles.flatMap((z) =>
        [1, -1].map((s) => (
          <Wheel
            key={`${z}${s}`}
            x={s * wheelX}
            z={z}
            spin={(g) => {
              if (!g) return;
              const dir = s > 0 ? 1 : -1;
              if (!wheels.current.some((w) => w.g === g)) wheels.current.push({ g, dir });
            }}
          />
        )),
      )}
    </group>
  );
}

function Mirror({ s, paint, glass }: { s: number; paint: THREE.Material; glass: THREE.Material }) {
  const arm = useMemo(() => {
    const c = new THREE.CatmullRomCurve3([
      new THREE.Vector3(s * 1.12, 3.5, 5.35),
      new THREE.Vector3(s * 1.38, 3.56, 5.8),
      new THREE.Vector3(s * 1.55, 3.36, 6.22),
      new THREE.Vector3(s * 1.58, 3.05, 6.32),
    ]);
    return new THREE.TubeGeometry(c, 24, 0.04, 10, false);
  }, [s]);
  return (
    <group>
      <mesh geometry={arm} material={paint} castShadow />
      <group position={[s * 1.58, 2.78, 6.32]}>
        <RoundedBox args={[0.16, 0.56, 0.24]} radius={0.06} material={paint} castShadow />
        <mesh position={[0, 0, -0.121]} rotation={[0, Math.PI, 0]} material={glass}>
          <planeGeometry args={[0.12, 0.48]} />
        </mesh>
      </group>
    </group>
  );
}
