"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, PerformanceMonitor, Sky } from "@react-three/drei";
import * as THREE from "three";
import { Coach } from "./Coach";
import { Highway } from "./Highway";
import { softShadowTexture } from "./textures";

export type JourneyInput = {
  /** 0..1 — sayfa kaydırma ilerlemesi */
  progress: number;
  /** -1..1 — sürükleyerek kamerayı otobüsün etrafında çevirme */
  drag: number;
};

// Gün batımı: güneş sağdan, alçaktan (uzun gölgeler, sıcak ışık)
const SUN = new THREE.Vector3(0.3, 0.125, 0.95).normalize();
const SKY = { turbidity: 4, rayleigh: 2.2, mieCoefficient: 0.005, mieDirectionalG: 0.86 };
const FOG = "#d3b19b";

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const ease = (x: number) => x * x * (3 - 2 * x);

// kamera durakları: [kaydırma, konum, bakış] — otobüs merkezde, önü +z
const KEYS: [number, [number, number, number], [number, number, number]][] = [
  [0, [8.6, 1.7, 13.5], [0.4, 1.9, 2.4]], // önden 3/4, alçak
  [0.3, [15.5, 3.2, -1.2], [0, 1.8, 0.2]], // yandan, güneşli taraf
  [0.56, [-2.6, 5.6, -19], [0, 2.0, 18]], // arkadan takip, yol ve Erciyes önde
  [0.8, [-13, 15, 13], [0, 1.0, 0.5]], // kuş bakışı
  [1, [4.4, 1.05, 15.5], [0, 2.1, 0]], // alçaktan kahraman açısı
];

const v = {
  pos: new THREE.Vector3(),
  look: new THREE.Vector3(),
  a: new THREE.Vector3(),
  b: new THREE.Vector3(),
  camPos: new THREE.Vector3(...KEYS[0][1]),
  camLook: new THREE.Vector3(...KEYS[0][2]),
};

function sampleKeys(p: number, mobile: boolean, aspect: number) {
  let i = 0;
  while (i < KEYS.length - 2 && p > KEYS[i + 1][0]) i++;
  const [p0, c0, l0] = KEYS[i];
  const [p1, c1, l1] = KEYS[i + 1];
  const t = ease(clamp01((p - p0) / (p1 - p0)));
  v.pos.fromArray(c0).lerp(v.a.fromArray(c1), t);
  v.look.fromArray(l0).lerp(v.b.fromArray(l1), t);
  // ekran daraldıkça (ve telefonda) otobüs sığsın: kamerayı bakış noktasından uzaklaştır
  const k = 1.5 * Math.max(1, Math.pow(1.7 / aspect, mobile ? 0.5 : 0.75));
  v.a.copy(v.pos).sub(v.look).multiplyScalar(k);
  v.pos.copy(v.look).add(v.a);
  v.pos.y = Math.max(0.9, v.pos.y);
}

const SIGNS = ["NİĞDE  TYANA", "KAPADOKYA", "ERCİYES", "KARADENİZ · EGE"];
const signFor = (p: number) => (p < 0.2 ? 0 : p < 0.5 ? 1 : p < 0.76 ? 2 : 3);

function Rig({ input, mobile, lite, shadows }: { input: React.RefObject<JourneyInput>; mobile: boolean; lite: boolean; shadows: boolean }) {
  const p = useRef(0);
  const speed = useRef(16);
  const yaw = useRef(0);
  const [sign, setSign] = useState(0);
  const { camera } = useThree();
  const offsetFor = useRef({ w: 0, h: 0 });
  const shadowTex = useMemo(() => softShadowTexture(), []);

  useEffect(() => {
    v.camPos.fromArray(KEYS[0][1]);
    v.camLook.fromArray(KEYS[0][2]);
  }, []);

  // geniş ekranda yazılar solda — otobüsü sağa; telefonda yazılar ortada — otobüsü aşağı al
  useFrame((state) => {
    const { width, height } = state.size;
    if (offsetFor.current.w !== width || offsetFor.current.h !== height) {
      offsetFor.current = { w: width, h: height };
      const cam = state.camera as THREE.PerspectiveCamera;
      if (mobile) cam.setViewOffset(width, height, 0, -height * 0.25, width, height);
      else cam.setViewOffset(width, height, -width * 0.15, 0, width, height);
    }
  });

  useFrame((state, dt) => {
    const d = Math.min(dt, 0.25);
    const target = input.current?.progress ?? 0;
    const prev = p.current;
    p.current = THREE.MathUtils.damp(p.current, target, 3, d);
    // kaydırdıkça otobüs hızlanır, bırakınca seyir hızına döner
    const vel = Math.abs(p.current - prev) / Math.max(d, 1e-4);
    speed.current = THREE.MathUtils.damp(speed.current, 16 + Math.min(30, vel * 140), 2.5, d);

    sampleKeys(p.current, mobile, state.size.width / Math.max(1, state.size.height));
    yaw.current = THREE.MathUtils.damp(yaw.current, (input.current?.drag ?? 0) * 1.4, 5, d);
    v.pos.applyAxisAngle(THREE.Object3D.DEFAULT_UP, yaw.current);
    // el kamerası gibi çok hafif nefes
    const t = state.clock.elapsedTime;
    v.pos.x += Math.sin(t * 0.5) * 0.08;
    v.pos.y += Math.sin(t * 0.37) * 0.05;
    v.camPos.lerp(v.pos, 1 - Math.exp(-4 * d));
    v.camLook.lerp(v.look, 1 - Math.exp(-5 * d));
    camera.position.copy(v.camPos);
    camera.lookAt(v.camLook);

    const s = signFor(p.current);
    if (s !== sign) setSign(s);
  });

  return (
    <>
      <directionalLight
        position={SUN.clone().multiplyScalar(60).toArray()}
        intensity={3.4}
        color="#ffc48a"
        castShadow={shadows}
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-34}
        shadow-camera-right={34}
        shadow-camera-top={34}
        shadow-camera-bottom={-34}
        shadow-camera-near={1}
        shadow-camera-far={160}
        shadow-bias={-0.0003}
        shadow-normalBias={0.03}
      />
      <Coach speedRef={speed} sign={SIGNS[sign]} />
      {/* farlar yola düşsün */}
      {[1, -1].map((s) => (
        <Headlight key={s} x={s * 0.86} />
      ))}
      {/* temas gölgesi — otobüs yere bassın */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0.2]} renderOrder={1}>
        <planeGeometry args={[3.6, 13.4]} />
        <meshBasicMaterial map={shadowTex} transparent depthWrite={false} opacity={0.85} />
      </mesh>
      <Highway lite={lite} speedRef={speed} />
    </>
  );
}

function Headlight({ x }: { x: number }) {
  const light = useRef<THREE.SpotLight>(null);
  useEffect(() => {
    const l = light.current;
    if (!l) return;
    l.target.position.set(x * 1.4, 0, 28);
    l.target.updateMatrixWorld();
  }, [x]);
  return <spotLight ref={light} position={[x, 0.9, 6.1]} intensity={60} distance={45} angle={0.42} penumbra={0.7} decay={1.6} color="#fff1d6" />;
}

/** İlk kareler çizildikten sonra "hazır" sinyali — yükleme ekranı bunu bekler. */
function ReadySignal() {
  const frames = useRef(0);
  useFrame(() => {
    frames.current++;
    if (frames.current === 3) {
      document.documentElement.dataset.sceneReady = "1";
      window.dispatchEvent(new Event("tyana:scene-ready"));
    }
  });
  return null;
}

function detectLite() {
  const mobile = window.matchMedia("(max-width: 767px)").matches;
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const cores = navigator.hardwareConcurrency ?? 4;
  return { mobile, lite: mobile || coarse || cores <= 4 };
}

export function JourneyScene({ input, active }: { input: React.RefObject<JourneyInput>; active: boolean }) {
  // bileşen yalnızca tarayıcıda yüklenir (ssr: false), window güvenle okunur
  const [{ mobile, lite }] = useState(detectLite);
  const [dpr, setDpr] = useState(lite ? 1.25 : 1.6);
  const [shadows, setShadows] = useState(!lite);
  const sunPos = SUN.clone().multiplyScalar(1000).toArray();

  return (
    <Canvas
      frameloop={active ? "always" : "never"}
      shadows={{ type: THREE.PCFSoftShadowMap, enabled: !lite }}
      dpr={dpr}
      camera={{ position: KEYS[0][1], fov: mobile ? 48 : 34, near: 0.1, far: 5000 }}
      gl={{ antialias: !lite, powerPreference: "high-performance", stencil: false }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.0;
      }}
    >
      <PerformanceMonitor
        onDecline={() => {
          // önce çözünürlük düşer; yetmezse gölgeler kapanır
          setDpr((x) => {
            if (x <= 1.05) setShadows(false);
            return Math.max(0.8, x - 0.3);
          });
        }}
        onIncline={() => setDpr((x) => Math.min(lite ? 1.5 : 1.75, x + 0.15))}
        flipflops={3}
        onFallback={() => setDpr(0.8)}
      />
      <fog attach="fog" args={[FOG, 150, 4400]} />
      <Sky distance={4500} sunPosition={sunPos} {...SKY} />
      <hemisphereLight args={["#a9bde0", "#6b5238", 0.45]} />
      {/* yansımalar: aynı gökyüzü + parlak şeritler (boya ve camda gerçekçi yansıma) */}
      <Environment resolution={256} frames={1}>
        <Sky distance={900} sunPosition={sunPos} {...SKY} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2, 0]}>
          <circleGeometry args={[400, 32]} />
          <meshBasicMaterial color="#5a4a3a" />
        </mesh>
        <Lightformer form="rect" intensity={1.2} color="#ffe2c4" position={[0, 12, 0]} rotation-x={Math.PI / 2} scale={[30, 6, 1]} />
      </Environment>
      <Suspense fallback={null}>
        <Rig input={input} mobile={mobile} lite={lite} shadows={shadows} />
        <ReadySignal />
      </Suspense>
    </Canvas>
  );
}
