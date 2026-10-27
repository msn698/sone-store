"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Suspense, useLayoutEffect, useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import type { ColourwayId } from "@/lib/catalog/types";
import { Headphone, H40, H40_PARTS } from "./headphone";
import { StudioLights } from "./studio";

/*
  The chamber: H/40 floating in an anechoic room built from instanced foam
  wedges, over the wire-mesh floor you walk on in a real one. Scroll drives
  `progress` (turn, explode, reassemble); the audio level drives a light that
  makes the wedges breathe with the bass.
*/

export interface ChamberSignals {
  /** 0..1 through the pinned scroll section. */
  progress: RefObject<number>;
  /** 0..1 smoothed loudness from the audio engine. */
  level: RefObject<number>;
  /** 0..1 manual explode (the "Show the parts" button), added to scroll. */
  manual: RefObject<number>;
  /** DOM labels (one per CALLOUT) that the scene positions over the parts. */
  labels?: RefObject<(HTMLElement | null)[]>;
}

const WEDGE = { size: 0.34, depth: 0.62 };

function WedgeWall({ cols, rows, position, rotation }: { cols: number; rows: number; position: [number, number, number]; rotation: [number, number, number] }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const geo = useMemo(() => {
    // A four-sided pyramid pointing along +Z.
    const g = new THREE.ConeGeometry(WEDGE.size * 0.7071, WEDGE.depth, 4, 1);
    g.rotateY(Math.PI / 4);
    g.rotateX(Math.PI / 2);
    g.translate(0, 0, WEDGE.depth / 2);
    return g;
  }, []);
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: new THREE.Color("#4a525d"), roughness: 1, metalness: 0 }), []);

  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    const d = new THREE.Object3D();
    let i = 0;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        d.position.set((c - (cols - 1) / 2) * WEDGE.size, (r - (rows - 1) / 2) * WEDGE.size, 0);
        // Real wedge walls alternate direction block by block.
        d.rotation.set(0, 0, ((r >> 1) + (c >> 1)) % 2 ? Math.PI / 2 : 0);
        d.scale.set(1, 1, 0.85 + Math.sin(c * 12.9898 + r * 78.233) * 0.08 + 0.08);
        d.updateMatrix();
        m.setMatrixAt(i++, d.matrix);
      }
    }
    m.instanceMatrix.needsUpdate = true;
  }, [cols, rows]);

  return (
    <group position={position} rotation={rotation}>
      <instancedMesh ref={ref} args={[geo, mat, cols * rows]} receiveShadow />
    </group>
  );
}

function WireFloor() {
  const geo = useMemo(() => {
    const pts: number[] = [];
    const half = 6, step = 0.18;
    for (let x = -half; x <= half; x += step) pts.push(x, 0, -half, x, 0, half);
    for (let z = -half; z <= half; z += step) pts.push(-half, 0, z, half, 0, z);
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
    return g;
  }, []);
  return (
    <lineSegments geometry={geo} position={[0, -1.55, 0]}>
      <lineBasicMaterial color="#6b7480" transparent opacity={0.35} />
    </lineSegments>
  );
}

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const band = (p: number, a: number, b: number) => Math.min(1, Math.max(0, (p - a) / (b - a)));

export const CALLOUTS: { key: keyof typeof H40_PARTS; label: string; value: string; dir: [number, number, number] }[] = [
  { key: "battery", label: "Battery in the band", value: "60 h", dir: [0, 0.78, 0] },
  { key: "cushion", label: "Lambskin cushion", value: "22 mm foam", dir: [0, 0.22, 0] },
  { key: "yoke", label: "Stainless yoke", value: "Pivots 18°", dir: [0.12, 0.08, 0] },
  { key: "cup", label: "Machined 6063 cup", value: "Anodised", dir: [0.62, -0.42, 0] },
  { key: "driver", label: "Beryllium-coated dome", value: "40 mm", dir: [0.18, 0.36, 0] },
  { key: "pad", label: "Magnetic pad", value: "Swaps in 5 s", dir: [0.32, -0.42, 0] },
];

function Rig({ cw, signals }: { cw: ColourwayId; signals: ChamberSignals }) {
  const group = useRef<THREE.Group>(null);
  const pulse = useRef<THREE.PointLight>(null);
  const explode = useRef(0);
  const pointer = useRef({ x: 0, y: 0 });
  const tmp = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, dt) => {
    const { camera, size } = state;
    const p = signals.progress.current ?? 0;
    const t = state.clock.elapsedTime;
    const wide = size.width / size.height > 1.15;
    // Phases: 0–.2 hero idle · .2–.45 turn to face · .45–.7 explode · .78–.95 reassemble
    const turn = ease(band(p, 0.15, 0.42));
    const out = ease(band(p, 0.42, 0.66)) * (1 - ease(band(p, 0.78, 0.95)));
    const target = Math.max(out, signals.manual.current ?? 0);
    explode.current += (target - explode.current) * Math.min(1, dt * 6);

    pointer.current.x += (state.pointer.x - pointer.current.x) * Math.min(1, dt * 3);
    pointer.current.y += (state.pointer.y - pointer.current.y) * Math.min(1, dt * 3);

    const g = group.current;
    if (g) {
      const idle = (1 - turn) * Math.sin(t * 0.35) * 0.25;
      g.rotation.y = -0.65 + turn * 0.65 + idle + pointer.current.x * 0.18;
      g.rotation.x = 0.08 - turn * 0.06 + pointer.current.y * -0.08;
      // In the opening frame the product sits up and to the right of the wordmark; it centres as it turns.
      const restX = wide ? 1.1 : 0;
      const restY = wide ? 0.5 : 1.05;
      g.position.x = restX * (1 - turn);
      g.position.y = restY * (1 - turn) + 0.12 * turn + Math.sin(t * 0.8) * 0.04;
    }
    camera.position.z = (wide ? 7.8 : 11) - turn * 0.9 + explode.current * (wide ? 2.2 : 3);
    camera.lookAt(0, 0.05, 0);

    const level = signals.level.current ?? 0;
    if (pulse.current) pulse.current.intensity = 4 + level * 60;

    // Position the DOM labels over their parts; they fade in once the parts separate.
    const els = signals.labels?.current;
    if (g && els) {
      g.updateMatrixWorld();
      const vis = Math.max(0, (explode.current - 0.55) / 0.45);
      CALLOUTS.forEach((c, i) => {
        const el = els[i];
        if (!el) return;
        tmp.copy(H40_PARTS[c.key]).addScaledVector(new THREE.Vector3(...c.dir), explode.current).applyMatrix4(g.matrixWorld).project(camera);
        const x = ((tmp.x + 1) / 2) * size.width;
        const y = ((1 - tmp.y) / 2) * size.height;
        el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%)`;
        el.style.opacity = vis.toFixed(3);
      });
    }
  });

  return (
    <>
      <pointLight ref={pulse} position={[0, 0.4, -2.2]} color="#ffb23e" distance={7} decay={1.6} intensity={4} />
      <group ref={group}>
        <Headphone cw={cw} variant={H40} explode={explode} />
      </group>
    </>
  );
}

export function ChamberScene({ cw, signals, active }: { cw: ColourwayId; signals: ChamberSignals; active: boolean }) {
  return (
    <Canvas
      frameloop={active ? "always" : "never"}
      dpr={[1, 1.75]}
      shadows
      camera={{ position: [0, 0.2, 7.2], fov: 30 }}
      // Transparent until the wedge walls draw, so the poster image underneath shows while loading.
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
    >
      <fog attach="fog" args={["#16191d", 6, 13]} />
      <Suspense fallback={null}>
        <StudioLights intensity={0.8} />
        <spotLight position={[0, 4, 3]} angle={0.5} penumbra={0.9} intensity={18} castShadow />
        <WedgeWall cols={40} rows={18} position={[0, 0.3, -3.4]} rotation={[0, 0, 0]} />
        <WedgeWall cols={22} rows={18} position={[-4.2, 0.3, 0.2]} rotation={[0, Math.PI / 2, 0]} />
        <WedgeWall cols={22} rows={18} position={[4.2, 0.3, 0.2]} rotation={[0, -Math.PI / 2, 0]} />
        <WedgeWall cols={40} rows={22} position={[0, -2.5, 0]} rotation={[-Math.PI / 2, 0, 0]} />
        <WireFloor />
        <Rig cw={cw} signals={signals} />
      </Suspense>
    </Canvas>
  );
}
