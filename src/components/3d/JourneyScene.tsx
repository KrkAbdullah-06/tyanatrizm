"use client";

import { useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Sky } from "@react-three/drei";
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

function Rig({ input }: { input: React.RefObject<JourneyInput> }) {
  const bus = useRef<THREE.Group>(null);
  const light = useRef<THREE.DirectionalLight>(null);
  const speed = useRef(0);
  const p = useRef(0);
  const yaw = useRef(0);
  const camPos = useRef(new THREE.Vector3(18, 12, 40));
  const camLook = useRef(new THREE.Vector3(0, 1, 20));
  const { camera, size } = useThree();
  const mobile = size.width < 768;

  const tmp = new THREE.Vector3();
  const tan = new THREE.Vector3();
  const side = new THREE.Vector3();

  useFrame((state, dt) => {
    // yavaş cihazda/arka planda kare atlansa da otobüs yetişsin (damp üstel, büyük adımda kararlı)
    const d = Math.min(dt, 0.25);
    const target = input.current?.progress ?? 0;
    const prev = p.current;
    // yumuşak takip — kaydırma bırakılınca otobüs süzülerek durur
    p.current = THREE.MathUtils.damp(p.current, target, 2.2, d);
    speed.current = THREE.MathUtils.damp(speed.current, Math.abs(p.current - prev) / Math.max(d, 1e-4), 6, d);

    const t = T_START + (T_END - T_START) * p.current;
    ROAD.getPointAt(t, tmp);
    ROAD.getTangentAt(t, tan);
    if (bus.current) {
      bus.current.position.copy(tmp);
      bus.current.rotation.y = Math.atan2(tan.x, tan.z);
    }

    // kamera: başta geniş açı, yolculukta otobüsün arka-yan üstünden takip
    yaw.current = THREE.MathUtils.damp(yaw.current, (input.current?.drag ?? 0) * 1.6, 5, d);
    const intro = 1 - Math.min(1, p.current / 0.12);
    const back = (mobile ? 15 : 12) + intro * 8;
    const up = 3.6 + intro * 3;
    const sideAmt = 5 + intro * 9;
    side.set(tan.z, 0, -tan.x).normalize();
    const angle = yaw.current + Math.sin(state.clock.elapsedTime * 0.15) * 0.08;
    const offset = new THREE.Vector3()
      .addScaledVector(tan, -back)
      .addScaledVector(side, sideAmt)
      .applyAxisAngle(new THREE.Vector3(0, 1, 0), angle);
    offset.y = up;
    const desired = tmp.clone().add(offset);
    camPos.current.lerp(desired, 1 - Math.exp(-3 * d));
    // ileriye ve biraz yukarı bak — ufuk ve gökyüzü kadraja girsin
    const look = tmp.clone().addScaledVector(tan, 10 - intro * 6);
    look.y += 2.6 + intro * 2.4;
    camLook.current.lerp(look, 1 - Math.exp(-4 * d));
    camera.position.copy(camPos.current);
    camera.lookAt(camLook.current);

    // güneş ışığı (gölge kutusu) otobüsle birlikte ilerler
    const l = light.current;
    if (l) {
      l.position.set(tmp.x + 40, 60, tmp.z + 25);
      l.target.position.copy(tmp);
      l.target.updateMatrixWorld();
    }
  });

  return (
    <>
      <directionalLight
        ref={light}
        intensity={2.1}
        color="#fff1dc"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-45}
        shadow-camera-right={45}
        shadow-camera-top={45}
        shadow-camera-bottom={-45}
        shadow-camera-far={200}
        shadow-bias={-0.0005}
      />
      <Bus ref={bus} speedRef={speed} />
    </>
  );
}

export function JourneyScene({ input, active }: { input: React.RefObject<JourneyInput>; active: boolean }) {
  // bileşen yalnızca tarayıcıda yüklenir (ssr: false), window güvenle okunur
  const [mobile] = useState(() => window.matchMedia("(max-width: 767px)").matches);

  return (
    <Canvas
      // görünmezken çizimi durdur — pil ve işlemci için
      frameloop={active ? "always" : "never"}
      shadows={!mobile}
      dpr={mobile ? [1, 1.5] : [1, 1.75]}
      camera={{ position: [18, 12, 40], fov: mobile ? 55 : 42, near: 0.5, far: 400 }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
    >
      <color attach="background" args={["#f7d9b9"]} />
      <fog attach="fog" args={["#f3d6b8", 70, 230]} />
      <Sky sunPosition={[80, 18, -120]} turbidity={6} rayleigh={1.4} mieCoefficient={0.006} mieDirectionalG={0.85} />
      <hemisphereLight args={["#ffe9cf", "#6b8a4a", 0.9]} />
      <World />
      <Rig input={input} />
    </Canvas>
  );
}
