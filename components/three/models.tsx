"use client";

import { RoundedBox } from "@react-three/drei";
import { useMemo } from "react";
import * as THREE from "three";
import type { ColourwayId, ModelKind } from "@/lib/catalog/types";
import { Headphone, H28, H40, H40_OPEN, type ExplodeRef } from "./headphone";
import { anodised, baffle, cork, darkMetal, gloss, gold, knit, leather, led, matte, mesh, rubber, silicone, silk, steel } from "./materials";

/* ------------------------------------------------------------- earbuds */

function Bud({ cw, side }: { cw: ColourwayId; side: 1 | -1 }) {
  return (
    <group position={[side * 0.44, -0.02, 0.6]} rotation={[0.1, side * -0.55, side * 0.08]} scale={0.8}>
      {/* Shell */}
      <mesh material={gloss(cw)} scale={[1, 0.92, 0.82]} castShadow>
        <sphereGeometry args={[0.2, 48, 32]} />
      </mesh>
      {/* Touch surface */}
      <mesh position={[0, 0, 0.158]} rotation={[Math.PI / 2, 0, 0]} material={anodised(cw)}>
        <cylinderGeometry args={[0.1, 0.1, 0.02, 48]} />
      </mesh>
      {/* Stem: battery lives here */}
      <mesh position={[0, -0.27, 0.03]} rotation={[0.1, 0, 0]} material={gloss(cw)} castShadow>
        <capsuleGeometry args={[0.058, 0.32, 8, 24]} />
      </mesh>
      <mesh position={[0, -0.47, 0.05]} material={steel()}>
        <cylinderGeometry args={[0.035, 0.035, 0.03, 24]} />
      </mesh>
      {/* Nozzle and silicone tip, angled into the ear */}
      <group position={[-side * 0.1, 0.02, -0.14]} rotation={[Math.PI / 2 + 0.3, 0, side * 0.5]}>
        <mesh material={darkMetal()}>
          <cylinderGeometry args={[0.055, 0.06, 0.12, 24]} />
        </mesh>
        <mesh position={[0, 0.09, 0]} scale={[1, 0.8, 1]} material={silicone(cw)} castShadow>
          <sphereGeometry args={[0.085, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.62]} />
        </mesh>
      </group>
    </group>
  );
}

function Earbuds({ cw }: { cw: ColourwayId }) {
  return (
    <group position={[0, -0.3, 0]}>
      {/* Case: a flattened pill with a seam and an LED */}
      <group position={[0, -0.05, -0.35]}>
        <mesh rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 0.62]} material={gloss(cw)} castShadow>
          <capsuleGeometry args={[0.38, 0.42, 16, 48]} />
        </mesh>
        <mesh position={[0, 0.06, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1.5, 0.6, 1]} material={darkMetal()}>
          <torusGeometry args={[0.382, 0.005, 8, 128]} />
        </mesh>
        <mesh position={[0, -0.09, 0.236]} material={led()}>
          <sphereGeometry args={[0.014, 16, 8]} />
        </mesh>
      </group>
      <Bud cw={cw} side={1} />
      <Bud cw={cw} side={-1} />
    </group>
  );
}

/* ---------------------------------------------------- S/80 Field speaker */

function FieldSpeaker({ cw }: { cw: ColourwayId }) {
  const R = 0.4;
  const cap = useMemo(() => {
    // Rounded end cap: a quarter-round fillet into a flat top.
    const pts = [new THREE.Vector2(R - 0.004, 0)];
    for (let i = 0; i <= 12; i++) {
      const a = (i / 12) * (Math.PI / 2);
      pts.push(new THREE.Vector2(R - 0.07 + Math.cos(a) * 0.075, 0.02 + Math.sin(a) * 0.075));
    }
    pts.push(new THREE.Vector2(0, 0.095));
    return new THREE.LatheGeometry(pts, 96);
  }, []);
  const H = 1.62;
  return (
    <group position={[0, -0.12, 0]}>
      {/* Knit body */}
      <mesh material={knit(cw, 3)} castShadow>
        <cylinderGeometry args={[R, R, H, 128, 1, true]} />
      </mesh>
      {/* Rubber tag with the volume buttons, running down the front */}
      <RoundedBox args={[0.11, 0.5, 0.04]} radius={0.02} position={[0, 0.25, R + 0.005]} material={anodised(cw)} castShadow />
      <mesh position={[0, 0.42, R + 0.035]} rotation={[Math.PI / 2, 0, 0]} material={darkMetal()}>
        <cylinderGeometry args={[0.035, 0.035, 0.015, 32]} />
      </mesh>
      <mesh position={[0, 0.08, R + 0.035]} rotation={[Math.PI / 2, 0, 0]} material={darkMetal()}>
        <cylinderGeometry args={[0.035, 0.035, 0.015, 32]} />
      </mesh>
      {/* Caps */}
      <mesh geometry={cap} position={[0, H / 2, 0]} material={anodised(cw)} castShadow />
      <mesh position={[0, H / 2 + 0.1, 0]} material={rubber()}>
        <cylinderGeometry args={[0.24, 0.24, 0.012, 96]} />
      </mesh>
      <mesh position={[0, H / 2 + 0.11, 0]} material={led()}>
        <torusGeometry args={[0.1, 0.006, 8, 64]} />
      </mesh>
      <mesh geometry={cap} position={[0, -H / 2, 0]} rotation={[Math.PI, 0, 0]} material={anodised(cw)} castShadow />
      {/* Flat strap loop off the top cap */}
      <mesh position={[-0.05, H / 2 + 0.06, -R + 0.02]} rotation={[0.2, Math.PI / 2, 0]} scale={[1, 1, 0.35]} material={leather(cw)} castShadow>
        <torusGeometry args={[0.15, 0.035, 16, 48, Math.PI * 1.1]} />
      </mesh>
    </group>
  );
}

/* --------------------------------------------------- S/120 Monitor pair */

function Woofer() {
  const cone = useMemo(
    () => new THREE.LatheGeometry([new THREE.Vector2(0.06, -0.06), new THREE.Vector2(0.2, -0.03), new THREE.Vector2(0.36, 0)], 64),
    [],
  );
  return (
    <group rotation={[Math.PI / 2, 0, 0]}>
      <mesh geometry={cone} material={anodised("ice")} />
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.005, 0]} material={rubber()}>
        <torusGeometry args={[0.38, 0.03, 16, 96]} />
      </mesh>
      <mesh position={[0, -0.03, 0]} material={darkMetal()}>
        <sphereGeometry args={[0.1, 32, 16, 0, Math.PI * 2, 0, 0.9]} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} material={darkMetal()}>
        <torusGeometry args={[0.43, 0.025, 12, 96]} />
      </mesh>
    </group>
  );
}

function Tweeter() {
  const guide = useMemo(
    () => new THREE.LatheGeometry([new THREE.Vector2(0.09, -0.04), new THREE.Vector2(0.18, -0.02), new THREE.Vector2(0.26, 0)], 64),
    [],
  );
  return (
    <group rotation={[Math.PI / 2, 0, 0]}>
      <mesh geometry={guide} material={darkMetal()} />
      <mesh position={[0, -0.08, 0]} material={silk()}>
        <sphereGeometry args={[0.1, 32, 16, 0, Math.PI * 2, 0, 0.85]} />
      </mesh>
    </group>
  );
}

function Monitor({ cw }: { cw: ColourwayId }) {
  return (
    <group>
      <RoundedBox args={[1.32, 2.08, 1.68]} radius={0.06} smoothness={6} material={anodised(cw)} castShadow />
      <RoundedBox args={[1.2, 1.96, 0.04]} radius={0.04} smoothness={4} position={[0, 0, 0.84]} material={baffle()} />
      <group position={[0, -0.3, 0.88]}>
        <Woofer />
      </group>
      <group position={[0, 0.56, 0.88]}>
        <Tweeter />
      </group>
      <RoundedBox args={[0.5, 0.06, 0.04]} radius={0.02} position={[0, -0.86, 0.87]} material={rubber()} />
    </group>
  );
}

function MonitorPair({ cw }: { cw: ColourwayId }) {
  return (
    <group scale={0.62} position={[0, -0.05, 0]}>
      <group position={[-0.82, 0, 0]} rotation={[0, 0.18, 0]}>
        <Monitor cw={cw} />
      </group>
      <group position={[0.82, 0, -0.1]} rotation={[0, -0.18, 0]}>
        <Monitor cw={cw} />
      </group>
    </group>
  );
}

/* --------------------------------------------------------- accessories */

function Pad({ cw }: { cw: ColourwayId }) {
  return (
    <group scale={[1, 1, 1.18]}>
      <mesh rotation={[Math.PI / 2, 0, 0]} scale={[1, 1, 0.8]} material={leather(cw)} castShadow>
        <torusGeometry args={[0.32, 0.09, 32, 96]} />
      </mesh>
      {/* Magnetic backing plate */}
      <mesh position={[0, -0.075, 0]} material={darkMetal()}>
        <cylinderGeometry args={[0.42, 0.42, 0.025, 96]} />
      </mesh>
      <mesh position={[0, -0.055, 0]} material={mesh()}>
        <cylinderGeometry args={[0.24, 0.24, 0.01, 64]} />
      </mesh>
    </group>
  );
}

function Pads({ cw }: { cw: ColourwayId }) {
  return (
    <group position={[0, -0.1, 0]}>
      <group position={[-0.3, 0.15, -0.1]} rotation={[1.2, 0.35, 0.2]}>
        <Pad cw={cw} />
      </group>
      <group position={[0.38, -0.32, 0.25]} rotation={[0.12, 0, 0.1]}>
        <Pad cw={cw} />
      </group>
    </group>
  );
}

function Cable({ cw }: { cw: ColourwayId }) {
  const geo = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    // A loose coil, like a cable thrown on a table.
    for (let i = 0; i <= 220; i++) {
      const t = i / 220;
      const a = t * Math.PI * 2 * 3.2;
      const r = 0.55 + Math.sin(t * 9) * 0.04;
      pts.push(new THREE.Vector3(Math.cos(a) * r, -0.45 + Math.sin(a * 0.5) * 0.04 + t * 0.12, Math.sin(a) * r * 0.75));
    }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 600, 0.028, 12, false);
  }, []);
  return (
    <group rotation={[0.35, 0, 0]}>
      <mesh geometry={geo} material={knit(cw, 40)} castShadow />
      {[
        { p: [0.62, -0.3, 0.2], r: [0, 0, -1.2] },
        { p: [-0.1, -0.32, 0.62], r: [1.2, 0.2, 0] },
      ].map((c, i) => (
        <group key={i} position={c.p as [number, number, number]} rotation={c.r as [number, number, number]}>
          <mesh material={darkMetal()} castShadow>
            <cylinderGeometry args={[0.05, 0.05, 0.22, 24]} />
          </mesh>
          <mesh position={[0, 0.17, 0]} material={gold()}>
            <cylinderGeometry args={[0.018, 0.018, 0.14, 16]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function HardCase({ cw }: { cw: ColourwayId }) {
  return (
    <group position={[0, -0.25, 0]} rotation={[0.1, 0, 0]}>
      <mesh scale={[1.1, 0.42, 0.95]} material={matte(cw)} castShadow>
        <sphereGeometry args={[0.8, 96, 48]} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} scale={[1.1, 0.95, 1]} material={darkMetal()}>
        <torusGeometry args={[0.8, 0.012, 8, 160]} />
      </mesh>
      <mesh position={[0.62, 0, 0.55]} rotation={[0, 0.8, 0]} material={leather(cw)} castShadow>
        <boxGeometry args={[0.16, 0.04, 0.02]} />
      </mesh>
    </group>
  );
}

function Stand({ cw }: { cw: ColourwayId }) {
  return (
    <group position={[0, -0.9, 0]} scale={0.95}>
      <mesh material={anodised(cw)} castShadow>
        <cylinderGeometry args={[0.55, 0.58, 0.07, 96]} />
      </mesh>
      <mesh position={[0, -0.04, 0]} material={cork()}>
        <cylinderGeometry args={[0.54, 0.54, 0.012, 96]} />
      </mesh>
      <mesh position={[0, 0.95, 0]} material={anodised(cw)} castShadow>
        <cylinderGeometry args={[0.04, 0.045, 1.9, 32]} />
      </mesh>
      {/* Curved saddle: wide enough not to dent the headband cushion */}
      <group position={[0, 1.9, 0]}>
        <mesh rotation={[0, 0, 0]} material={anodised(cw)} castShadow>
          <torusGeometry args={[0.3, 0.045, 24, 64, Math.PI]} />
        </mesh>
        <mesh position={[0, 0.3, 0]} rotation={[Math.PI / 2, 0, 0]} material={rubber()}>
          <cylinderGeometry args={[0.05, 0.05, 0.22, 24]} />
        </mesh>
      </group>
    </group>
  );
}

/* ------------------------------------------------------------ dispatch */

export function ProductModel({ kind, cw, explode }: { kind: ModelKind; cw: ColourwayId; explode?: ExplodeRef }) {
  switch (kind) {
    case "h40":
      return <Headphone cw={cw} variant={H40} explode={explode} />;
    case "h40-open":
      return <Headphone cw={cw} variant={H40_OPEN} explode={explode} />;
    case "h28":
      return <Headphone cw={cw} variant={H28} explode={explode} />;
    case "e12":
      return <Earbuds cw={cw} />;
    case "s80":
      return <FieldSpeaker cw={cw} />;
    case "s120":
      return <MonitorPair cw={cw} />;
    case "pads":
      return <Pads cw={cw} />;
    case "cable":
      return <Cable cw={cw} />;
    case "case":
      return <HardCase cw={cw} />;
    case "stand":
      return <Stand cw={cw} />;
    default:
      return null;
  }
}
