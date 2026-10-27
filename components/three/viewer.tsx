"use client";

import { ContactShadows, OrbitControls } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { Suspense } from "react";
import type { ColourwayId, ModelKind } from "@/lib/catalog/types";
import { ProductModel } from "./models";
import { StudioLights } from "./studio";

/** Drag-to-turn 3D viewer on the product page. */
export default function ProductViewer({ kind, cw, autoRotate }: { kind: ModelKind; cw: ColourwayId; autoRotate: boolean }) {
  const far = kind === "s120" ? 7 : kind === "s80" ? 6.4 : 6.2;
  return (
    <Canvas dpr={[1, 2]} shadows camera={{ position: [far * -0.55, 0.6, far * 0.85], fov: 28 }} gl={{ antialias: true, alpha: true }}>
      <Suspense fallback={null}>
        <StudioLights />
        <ProductModel kind={kind} cw={cw} />
        <ContactShadows position={[0, -1.15, 0]} opacity={0.4} blur={2.6} scale={7} far={2.5} />
        <OrbitControls
          enablePan={false}
          minDistance={far * 0.6}
          maxDistance={far * 1.4}
          minPolarAngle={Math.PI * 0.18}
          maxPolarAngle={Math.PI * 0.58}
          autoRotate={autoRotate}
          autoRotateSpeed={0.8}
          enableDamping
        />
      </Suspense>
    </Canvas>
  );
}
