"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, PerformanceMonitor, Sky } from "@react-three/drei";
import * as THREE from "three";
import { Bus } from "./Bus";
import { ROAD, World } from "./World";

export type JourneyInput = {
  /** 0..1 — sayfa kaydırma ilerlemesi */
  progress: number;
  /** -1..1 — fareyle/parmakla sürükleyerek kamerayı otobüsün etrafında çevirme */
  drag: number;
};

// otobüs yolun %2'sinden %96'sına kadar gider
const T_START = 0.02;
const T_END = 0.96;
const UP = new THREE.Vector3(0, 1, 0);
// her karede yeni nesne üretmemek için (çöp toplayıcı takılmasını önler) — sahnede tek otobüs var
const v = {
  pos: new THREE.Vector3(),
  tan: new THREE.Vector3(),
  side: new THREE.Vector3(),
  off: new THREE.Vector3(),
  desired: new THREE.Vector3(),
  look: new THREE.Vector3(),
  camPos: new THREE.Vector3(22, 13, 46),
  camLook: new THREE.Vector3(0, 2, 18),
};

/** Otobüsün altında her cihazda görünen yumuşak gölge lekesi (gerçek gölge kapalıyken de "yere bassın"). */
function BlobShadow({ target }: { target: React.RefObject<THREE.Group | null> }) {
  const mesh = useRef<THREE.Mesh>(null);
  const tex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const g = c.getContext("2d")!;
    const grd = g.createRadialGradient(64, 64, 4, 64, 64, 64);
    grd.addColorStop(0, "rgba(0,0,0,0.55)");
    grd.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = grd;
    g.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  }, []);
  useFrame(() => {
    const t = target.current;
    if (t && mesh.current) {
      mesh.current.position.set(t.position.x, 0.06, t.position.z);
      mesh.current.rotation.z = -t.rotation.y;
    }
  });
  return (
    <mesh ref={mesh} rotation={[-Math.PI / 2, 0, 0]} renderOrder={1}>
      <planeGeometry args={[2.6, 6.4]} />
      <meshBasicMaterial map={tex} transparent depthWrite={false} />
    </mesh>
  );
}

function Rig({ input, mobile, shadows }: { input: React.RefObject<JourneyInput>; mobile: boolean; shadows: boolean }) {
  const bus = useRef<THREE.Group>(null);
  const light = useRef<THREE.DirectionalLight>(null);
  const speed = useRef(0);
  const p = useRef(0);
  const yaw = useRef(0);
  const { camera } = useThree();

  useEffect(() => {
    v.camPos.set(22, 13, 46);
    v.camLook.set(0, 2, 18);
  }, []);

  useFrame((state, dt) => {
    // yavaş cihazda kare atlansa da otobüs geride kalmasın (damp üstel → büyük adımda da kararlı)
    const d = Math.min(dt, 0.25);
    const target = input.current?.progress ?? 0;
    const prev = p.current;
    // yumuşak takip — kaydırma bırakılınca otobüs süzülerek durur
    p.current = THREE.MathUtils.damp(p.current, target, 2.8, d);
    speed.current = THREE.MathUtils.damp(speed.current, Math.abs(p.current - prev) / Math.max(d, 1e-4), 6, d);

    const t = T_START + (T_END - T_START) * p.current;
    ROAD.getPointAt(t, v.pos);
    ROAD.getTangentAt(t, v.tan);
    if (bus.current) {
      bus.current.position.copy(v.pos);
      // virajda yumuşak dönüş
      const want = Math.atan2(v.tan.x, v.tan.z);
      let diff = want - bus.current.rotation.y;
      diff = Math.atan2(Math.sin(diff), Math.cos(diff));
      bus.current.rotation.y += diff * (1 - Math.exp(-8 * d));
    }

    // kamera: başta geniş açı, yolculukta otobüsün arka-yan üstünden sinematik takip
    yaw.current = THREE.MathUtils.damp(yaw.current, (input.current?.drag ?? 0) * 1.6, 5, d);
    const intro = 1 - Math.min(1, p.current / 0.12);
    const back = (mobile ? 15 : 12) + intro * 9;
    const up = 3.4 + intro * 3.4;
    const sideAmt = 5 + intro * 10;
    v.side.set(v.tan.z, 0, -v.tan.x).normalize();
    const angle = yaw.current + Math.sin(state.clock.elapsedTime * 0.15) * 0.07;
    v.off.set(0, 0, 0).addScaledVector(v.tan, -back).addScaledVector(v.side, sideAmt).applyAxisAngle(UP, angle);
    v.off.y = up;
    v.desired.copy(v.pos).add(v.off);
    v.camPos.lerp(v.desired, 1 - Math.exp(-3 * d));
    v.look.copy(v.pos).addScaledVector(v.tan, 10 - intro * 6);
    v.look.y += 2.6 + intro * 2.4;
    v.camLook.lerp(v.look, 1 - Math.exp(-4 * d));
    camera.position.copy(v.camPos);
    camera.lookAt(v.camLook);

    // güneş ışığı (gölge kutusu) otobüsle birlikte ilerler
    const l = light.current;
    if (l) {
      l.position.set(v.pos.x + 45, 55, v.pos.z + 30);
      l.target.position.copy(v.pos);
      l.target.updateMatrixWorld();
    }
  });

  return (
    <>
      <directionalLight
        ref={light}
        intensity={2.6}
        color="#ffe7c7"
        castShadow={shadows}
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-40}
        shadow-camera-right={40}
        shadow-camera-top={40}
        shadow-camera-bottom={-40}
        shadow-camera-far={180}
        shadow-bias={-0.0004}
        shadow-normalBias={0.04}
      />
      <Bus ref={bus} speedRef={speed} />
      <BlobShadow target={bus} />
    </>
  );
}

/** İlk birkaç kare çizildikten sonra "hazır" sinyali — yükleme ekranı bunu bekler. */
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
  // FPS düşerse çözünürlüğü ve gölgeyi otomatik azalt
  const [dpr, setDpr] = useState(lite ? 1.25 : 1.6);
  const [shadows, setShadows] = useState(!lite);

  return (
    <Canvas
      frameloop={active ? "always" : "never"}
      shadows={{ type: THREE.PCFSoftShadowMap, enabled: !lite }}
      dpr={dpr}
      camera={{ position: [22, 13, 46], fov: mobile ? 56 : 42, near: 0.5, far: 420 }}
      gl={{ antialias: !lite, powerPreference: "high-performance", stencil: false }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.05;
      }}
    >
      <PerformanceMonitor
        onDecline={() => {
          setDpr((x) => Math.max(0.8, x - 0.3));
          setShadows(false);
        }}
        onIncline={() => setDpr((x) => Math.min(lite ? 1.5 : 1.75, x + 0.15))}
        flipflops={3}
        onFallback={() => setDpr(0.8)}
      />
      <color attach="background" args={["#f4d7b6"]} />
      <fog attach="fog" args={["#f1d9be", 80, 260]} />
      <Sky sunPosition={[90, 22, -100]} turbidity={5} rayleigh={1.2} mieCoefficient={0.005} mieDirectionalG={0.86} />
      <hemisphereLight args={["#ffe6c8", "#5d7a40", 0.75]} />
      {/* yansımalar için ışık ortamı — dosya indirmeden, bir kez üretilir */}
      <Environment resolution={64} frames={1}>
        <Lightformer form="rect" intensity={2.2} color="#fff3e0" position={[0, 6, -8]} scale={[20, 5, 1]} />
        <Lightformer form="rect" intensity={1.2} color="#9cc4ff" position={[-8, 4, 6]} rotation-y={Math.PI / 2} scale={[14, 4, 1]} />
        <Lightformer form="rect" intensity={1.6} color="#ffd29a" position={[8, 3, 4]} rotation-y={-Math.PI / 2} scale={[14, 4, 1]} />
        <Lightformer form="circle" intensity={4} color="#fff8ea" position={[0, 10, 0]} rotation-x={Math.PI / 2} scale={6} />
      </Environment>
      <World lite={lite} />
      <Rig input={input} mobile={mobile} shadows={shadows} />
      <ReadySignal />
    </Canvas>
  );
}
