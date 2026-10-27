"use client";

import { RoundedBox } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef, type ReactNode, type RefObject } from "react";
import * as THREE from "three";
import type { ColourwayId } from "@/lib/catalog/types";
import { anodised, beryllium, darkMetal, grille, leather, mesh, rubber, smoked, steel, velour } from "./materials";

export type ExplodeRef = RefObject<number>;

/** A part that slides from its assembled position by `offset` × explode (0..1). */
function Part({ explode, offset, children, position = [0, 0, 0] }: { explode?: ExplodeRef; offset: [number, number, number]; children: ReactNode; position?: [number, number, number] }) {
  const ref = useRef<THREE.Group>(null);
  const base = useMemo(() => new THREE.Vector3(...position), [position]);
  const off = useMemo(() => new THREE.Vector3(...offset), [offset]);
  useFrame(() => {
    if (!ref.current) return;
    const e = explode?.current ?? 0;
    ref.current.position.copy(base).addScaledVector(off, e);
  });
  return (
    <group ref={ref} position={position}>
      {children}
    </group>
  );
}

function roundedRect(w: number, h: number, r: number) {
  const s = new THREE.Shape();
  const x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

/** Arc in the XY plane, from `a0` to `a1` radians, centred at (0, cy). */
function arcPath(radius: number, cy: number, a0: number, a1: number) {
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= 64; i++) {
    const a = a0 + ((a1 - a0) * i) / 64;
    pts.push(new THREE.Vector3(Math.cos(a) * radius, cy + Math.sin(a) * radius, 0));
  }
  return new THREE.CatmullRomCurve3(pts);
}

export interface HeadphoneVariant {
  /** Overall size: 1 for H/40, smaller for H/28. */
  scale: number;
  open: boolean;
  /** Cup height ÷ width: oval for H/40, round for H/28. */
  oval: number;
  cupDepth: number;
  padTube: number;
  bandWidth: number;
}

export const H40: HeadphoneVariant = { scale: 1, open: false, oval: 1.18, cupDepth: 0.22, padTube: 0.085, bandWidth: 0.34 };
export const H40_OPEN: HeadphoneVariant = { ...H40, open: true, padTube: 0.095 };
export const H28: HeadphoneVariant = { scale: 0.86, open: false, oval: 1, cupDepth: 0.15, padTube: 0.07, bandWidth: 0.26 };

const BAND_R = 0.9;
const BAND_CY = 0.12;
const BAND_A0 = (10 * Math.PI) / 180;
const CUP_X = 0.74;
const CUP_Y = -0.46;
const CUP_R = 0.4;

/** Cup shell profile, revolved around Y then turned to face ±X. */
function cupProfile(depth: number, open: boolean) {
  const r = CUP_R;
  const pts = [
    new THREE.Vector2(r - 0.02, 0),
    new THREE.Vector2(r + 0.012, 0.012),
    new THREE.Vector2(r + 0.03, depth * 0.3),
    new THREE.Vector2(r + 0.025, depth * 0.62),
    new THREE.Vector2(r - 0.02, depth * 0.9),
    new THREE.Vector2(r - 0.08, depth),
  ];
  // Open-back cups end in a ring; the perforated grille fills the middle.
  pts.push(open ? new THREE.Vector2(r - 0.086, depth) : new THREE.Vector2(0, depth + 0.004));
  return pts;
}

function Cup({ side, cw, v, explode }: { side: 1 | -1; cw: ColourwayId; v: HeadphoneVariant; explode?: ExplodeRef }) {
  const shellGeo = useMemo(() => new THREE.LatheGeometry(cupProfile(v.cupDepth, v.open), 96), [v.cupDepth, v.open]);
  const padGeo = useMemo(() => new THREE.TorusGeometry(CUP_R - 0.075, v.padTube, 32, 96), [v.padTube]);
  const domeGeo = useMemo(() => new THREE.SphereGeometry(0.2, 48, 16, 0, Math.PI * 2, 0, 0.55), []);
  const surroundGeo = useMemo(() => new THREE.TorusGeometry(0.205, 0.018, 16, 64), []);
  const plateGeo = useMemo(() => new THREE.CylinderGeometry(CUP_R - 0.085, CUP_R - 0.085, 0.012, 96), []);
  const ringGeo = useMemo(() => new THREE.TorusGeometry(CUP_R - 0.086, 0.006, 8, 96), []);
  // Local frame: +Y points out of the head. Rotate so +Y maps to ±X.
  const rot: [number, number, number] = [0, 0, side === 1 ? -Math.PI / 2 : Math.PI / 2];
  const o = side;
  return (
    <group position={[side * CUP_X, CUP_Y, 0]} scale={[1, v.oval, 1]}>
      <group rotation={rot}>
        {/* Shell */}
        <Part explode={explode} offset={[0, 0.7, 0]}>
          <mesh geometry={shellGeo} material={anodised(cw)} castShadow />
          {/* Outer plate or open grille */}
          {v.open ? (
            <mesh position={[0, v.cupDepth + 0.006, 0]} rotation={[-Math.PI / 2, 0, 0]} material={grille(cw)} castShadow>
              <circleGeometry args={[CUP_R - 0.085, 96]} />
            </mesh>
          ) : (
            <mesh geometry={plateGeo} position={[0, v.cupDepth + 0.006, 0]} material={smoked()} />
          )}
          <mesh geometry={ringGeo} position={[0, v.cupDepth + 0.01, 0]} rotation={[Math.PI / 2, 0, 0]} material={steel()} />
          {/* Microphone ports on the shell rim */}
          {[0.6, 2.2, 4.1].map((a) => (
            <mesh key={a} position={[Math.cos(a) * (CUP_R + 0.03), v.cupDepth * 0.45, Math.sin(a) * (CUP_R + 0.03)]} material={rubber()}>
              <sphereGeometry args={[0.012, 12, 8]} />
            </mesh>
          ))}
        </Part>
        {/* Driver */}
        <Part explode={explode} offset={[0, 0.18, 0]} position={[0, 0.02, 0]}>
          <mesh material={darkMetal()} position={[0, 0.01, 0]}>
            <cylinderGeometry args={[CUP_R - 0.04, CUP_R - 0.04, 0.02, 96]} />
          </mesh>
          <mesh geometry={surroundGeo} rotation={[Math.PI / 2, 0, 0]} position={[0, 0.024, 0]} material={rubber()} />
          <mesh geometry={domeGeo} position={[0, -0.155, 0]} material={beryllium()} />
          {v.open && (
            <mesh material={mesh()} position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[0.23, CUP_R - 0.05, 64]} />
            </mesh>
          )}
        </Part>
        {/* Pad */}
        <Part explode={explode} offset={[0, -0.32, 0]} position={[0, -v.padTube * 0.55, 0]}>
          <mesh geometry={padGeo} rotation={[Math.PI / 2, 0, 0]} scale={[1, 1, 0.8]} material={v.open ? velour() : leather(cw)} castShadow />
          <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mesh()}>
            <circleGeometry args={[CUP_R - 0.12, 64]} />
          </mesh>
        </Part>
      </group>
      {/* Yoke: a steel fork over the top half of the cup, pivoting front and back */}
      <Part explode={explode} offset={[o * 0.12, 0.08, 0]} position={[o * 0.09, 0, 0]}>
        <mesh rotation={[0, Math.PI / 2, 0]} material={steel()} castShadow>
          <torusGeometry args={[CUP_R + 0.07, 0.018, 16, 96, Math.PI]} />
        </mesh>
        {[1, -1].map((z) => (
          <mesh key={z} position={[0, 0, z * (CUP_R + 0.07)]} rotation={[Math.PI / 2, 0, 0]} material={darkMetal()}>
            <cylinderGeometry args={[0.03, 0.03, 0.05, 24]} />
          </mesh>
        ))}
      </Part>
    </group>
  );
}

export function Headphone({ cw, variant = H40, explode }: { cw: ColourwayId; variant?: HeadphoneVariant; explode?: ExplodeRef }) {
  const v = variant;
  const band = useMemo(() => {
    const path = arcPath(BAND_R, BAND_CY, BAND_A0, Math.PI - BAND_A0);
    return new THREE.ExtrudeGeometry(roundedRect(v.bandWidth, 0.05, 0.024), { steps: 140, bevelEnabled: false, extrudePath: path });
  }, [v.bandWidth]);
  const cushion = useMemo(() => {
    const path = arcPath(BAND_R - 0.075, BAND_CY, BAND_A0 + 0.32, Math.PI - BAND_A0 - 0.32);
    return new THREE.ExtrudeGeometry(roundedRect(v.bandWidth * 0.8, 0.075, 0.035), { steps: 120, bevelEnabled: false, extrudePath: path });
  }, [v.bandWidth]);
  const endY = BAND_CY + Math.sin(BAND_A0) * BAND_R;
  const endX = Math.cos(BAND_A0) * BAND_R;
  const yokeTop = CUP_Y + (CUP_R + 0.07) * v.oval;

  return (
    <group scale={v.scale}>
      {/* Headband: aluminium outer, leather cushion, battery inside */}
      <Part explode={explode} offset={[0, 0.5, 0]}>
        <mesh geometry={band} material={anodised(cw)} castShadow />
        {[1, -1].map((s) => (
          <group key={s}>
            {/* Slider: steel rod from the band end down to the yoke */}
            <mesh position={[s * (CUP_X + 0.09), (endY + yokeTop) / 2 - 0.02, 0]} material={steel()} castShadow>
              <cylinderGeometry args={[0.02, 0.02, endY - yokeTop + 0.06, 20]} />
            </mesh>
            <RoundedBox args={[0.07, 0.11, v.bandWidth * 0.5]} radius={0.025} position={[s * (endX - 0.01), endY - 0.03, 0]} material={anodised(cw)} castShadow />
          </group>
        ))}
      </Part>
      <Part explode={explode} offset={[0, 0.22, 0]}>
        <mesh geometry={cushion} material={v.open ? velour() : leather(cw)} castShadow />
      </Part>
      {!v.open && (
        <Part explode={explode} offset={[0, 0.78, 0]} position={[0, BAND_CY + BAND_R - 0.075, 0]}>
          <RoundedBox args={[0.3, 0.03, v.bandWidth * 0.55]} radius={0.01} material={darkMetal()} castShadow />
        </Part>
      )}
      <Cup side={1} cw={cw} v={v} explode={explode} />
      <Cup side={-1} cw={cw} v={v} explode={explode} />
    </group>
  );
}

/** Callout anchor points (assembled pose, H/40 scale) for the exploded view labels. */
export const H40_PARTS = {
  band: new THREE.Vector3(0, BAND_CY + BAND_R, 0),
  battery: new THREE.Vector3(0, BAND_CY + BAND_R, 0),
  cushion: new THREE.Vector3(0, BAND_CY + BAND_R - 0.08, 0),
  yoke: new THREE.Vector3(CUP_X + 0.09, CUP_Y + CUP_R, 0),
  cup: new THREE.Vector3(CUP_X + 0.2, CUP_Y, 0),
  driver: new THREE.Vector3(CUP_X + 0.04, CUP_Y, 0),
  pad: new THREE.Vector3(-CUP_X, CUP_Y, 0),
};
