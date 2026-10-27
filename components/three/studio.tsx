"use client";

import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { Suspense, useRef } from "react";
import type { ColourwayId, ModelKind } from "@/lib/catalog/types";
import { ProductModel } from "./models";

export type Angle = "a" | "b";

/** Camera and model pose per product and angle: a = three-quarter hero, b = second view. */
const POSES: Record<Exclude<ModelKind, "gift">, Record<Angle, { cam: [number, number, number]; rot: [number, number, number]; y?: number; zoom?: number }>> = {
  h40: { a: { cam: [0, 0.25, 6.2], rot: [0.08, -0.62, 0] }, b: { cam: [0, 0.1, 6.2], rot: [0.02, -1.45, 0] } },
  "h40-open": { a: { cam: [0, 0.25, 6.2], rot: [0.08, -0.62, 0] }, b: { cam: [0, 0.1, 6.2], rot: [0.05, -1.5, 0] } },
  h28: { a: { cam: [0, 0.2, 5.6], rot: [0.08, -0.6, 0] }, b: { cam: [0, 0.1, 5.6], rot: [0.02, 0.9, 0] } },
  e12: { a: { cam: [0, 1.1, 4.4], rot: [0.05, -0.3, 0], y: -0.15 }, b: { cam: [0, 1.9, 4.5], rot: [0.05, 0.55, 0], y: -0.2 } },
  s80: { a: { cam: [0, 0.5, 5.6], rot: [0.0, -0.35, 0] }, b: { cam: [0, 1.4, 5.2], rot: [0.0, 1.9, 0] } },
  s120: { a: { cam: [0, 0.45, 5.8], rot: [0.0, -0.3, 0] }, b: { cam: [0, 0.3, 5.8], rot: [0.0, 0.55, 0] } },
  pads: { a: { cam: [0, 0.8, 4.4], rot: [0, -0.2, 0] }, b: { cam: [0, 1.6, 3.9], rot: [0, 0.8, 0] } },
  cable: { a: { cam: [0, 1.4, 4.4], rot: [0, 0.2, 0] }, b: { cam: [0, 2.6, 3.2], rot: [0, 1.2, 0] } },
  case: { a: { cam: [0, 1.0, 4.8], rot: [0, -0.5, 0] }, b: { cam: [0, 2.2, 3.8], rot: [0, 0.6, 0] } },
  stand: { a: { cam: [0, 0.6, 6.0], rot: [0, -0.4, 0] }, b: { cam: [0, 0.3, 6.0], rot: [0, 1.1, 0] } },
};

export function StudioLights({ intensity = 1 }: { intensity?: number }) {
  return (
    <>
      <ambientLight intensity={0.15 * intensity} />
      <directionalLight position={[3, 6, 4]} intensity={1.4 * intensity} castShadow shadow-mapSize={[1024, 1024]} />
      <Environment resolution={256} frames={1}>
        {/* Softbox overhead, a long strip on each side, a dim fill from the floor */}
        <Lightformer form="rect" intensity={2.4 * intensity} position={[0, 5, 2]} rotation-x={Math.PI / 2} scale={[8, 4, 1]} />
        <Lightformer form="rect" intensity={1.6 * intensity} position={[-5, 1.5, 1]} rotation-y={Math.PI / 2} scale={[2.5, 7, 1]} />
        <Lightformer form="rect" intensity={1.1 * intensity} position={[5, 1, -1]} rotation-y={-Math.PI / 2} scale={[2.5, 7, 1]} />
        <Lightformer form="ring" intensity={0.8 * intensity} position={[0, 1, -6]} scale={4} />
        {/* Soft key from the camera side so dark faces still show their shape */}
        <Lightformer form="rect" intensity={0.9 * intensity} position={[-3, 2.5, 6]} scale={[5, 3, 1]} />
        <Lightformer form="rect" intensity={0.35 * intensity} position={[0, -4, 0]} rotation-x={-Math.PI / 2} scale={[8, 8, 1]} />
      </Environment>
    </>
  );
}

/** Tells the render script the scene has settled (environment baked, shadows drawn). */
function ReadyFlag() {
  const frames = useRef(0);
  useFrame(() => {
    frames.current += 1;
    if (frames.current === 24) (window as unknown as { __studioReady?: boolean }).__studioReady = true;
  });
  return null;
}

/** Transparent-background product render, used for the catalogue stills. */
export function Studio({ kind, cw, angle }: { kind: Exclude<ModelKind, "gift">; cw: ColourwayId; angle: Angle }) {
  const pose = POSES[kind][angle];
  return (
    <Canvas
      shadows
      dpr={2}
      gl={{ alpha: true, antialias: true, preserveDrawingBuffer: true }}
      camera={{ position: pose.cam, fov: 28 }}
      onCreated={({ camera }) => camera.lookAt(0, pose.y ?? 0, 0)}
    >
      <Suspense fallback={null}>
        <StudioLights />
        <group rotation={pose.rot}>
          <ProductModel kind={kind} cw={cw} />
        </group>
        <ContactShadows position={[0, -1.15, 0]} opacity={0.45} blur={2.6} scale={7} far={2.5} resolution={1024} />
        <ReadyFlag />
      </Suspense>
    </Canvas>
  );
}
