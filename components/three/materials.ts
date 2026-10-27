"use client";

import * as THREE from "three";
import { COLOURWAYS } from "@/lib/catalog/products";
import type { ColourwayId } from "@/lib/catalog/types";

/*
  Materials are cached per colourway so every model and every frame shares
  them. Textures are drawn on canvases at runtime: nothing to download.
*/

const cache = new Map<string, THREE.Material | THREE.Texture>();
function memo<T extends THREE.Material | THREE.Texture>(key: string, make: () => T): T {
  if (!cache.has(key)) cache.set(key, make());
  return cache.get(key) as T;
}

const FINISH: Record<ColourwayId, { metalness: number; roughness: number; clearcoat: number }> = {
  sage: { metalness: 0.55, roughness: 0.42, clearcoat: 0.25 },
  clay: { metalness: 0.5, roughness: 0.42, clearcoat: 0.25 },
  ink: { metalness: 0.6, roughness: 0.34, clearcoat: 0.35 },
  ice: { metalness: 0.85, roughness: 0.48, clearcoat: 0.1 },
};

/** Anodised aluminium: the colour is in the metal. */
export const anodised = (cw: ColourwayId) =>
  memo(`alu-${cw}`, () => {
    const f = FINISH[cw];
    return new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(COLOURWAYS[cw].hex).multiplyScalar(cw === "ice" ? 1 : 1.05),
      metalness: f.metalness,
      roughness: f.roughness,
      clearcoat: f.clearcoat,
      clearcoatRoughness: 0.4,
      bumpMap: brushedTexture(),
      bumpScale: 0.6,
    });
  });

/** Leather tinted towards the colourway, much less saturated than the metal. */
export const leather = (cw: ColourwayId) =>
  memo(`leather-${cw}`, () => {
    const base = new THREE.Color(COLOURWAYS[cw].hex);
    const tone = cw === "ink" ? new THREE.Color("#1d1f23") : cw === "ice" ? new THREE.Color("#b9c0c5") : base.clone().lerp(new THREE.Color("#3a3833"), 0.35);
    return new THREE.MeshPhysicalMaterial({
      color: tone,
      roughness: 0.62,
      metalness: 0,
      sheen: 0.7,
      sheenRoughness: 0.5,
      sheenColor: new THREE.Color("#ffffff"),
      bumpMap: grainTexture(),
      bumpScale: 0.35,
    });
  });

export const velour = () => memo("velour", () =>
  new THREE.MeshPhysicalMaterial({
    color: new THREE.Color("#2a2c30"),
    roughness: 1,
    sheen: 1,
    sheenRoughness: 0.35,
    sheenColor: new THREE.Color("#8d939a"),
  }),
);

/** Knit fabric for the S/80 grille and the cable braid. */
export const knit = (cw: ColourwayId, repeat = 6) =>
  memo(`knit-${cw}-${repeat}`, () => {
    const tex = knitTexture().clone();
    tex.repeat.set(repeat, repeat * 1.6);
    tex.needsUpdate = true;
    const colorTex = knitColorTexture().clone();
    colorTex.repeat.copy(tex.repeat);
    colorTex.needsUpdate = true;
    const base = new THREE.Color(COLOURWAYS[cw].hex).lerp(new THREE.Color(cw === "ink" ? "#000000" : "#2b2a27"), cw === "ink" ? 0.1 : 0.08);
    return new THREE.MeshPhysicalMaterial({
      color: base,
      map: colorTex,
      roughness: 0.95,
      sheen: 0.8,
      sheenRoughness: 0.6,
      sheenColor: new THREE.Color("#ffffff"),
      bumpMap: tex,
      bumpScale: 4,
    });
  });

export const darkMetal = () => memo("dark-metal", () =>
  new THREE.MeshPhysicalMaterial({ color: new THREE.Color("#16181b"), metalness: 0.7, roughness: 0.35, clearcoat: 0.3 }),
);
/** Satin front baffle for the S/120. */
export const baffle = () =>
  memo("baffle", () => new THREE.MeshPhysicalMaterial({ color: new THREE.Color("#2a2d32"), metalness: 0.15, roughness: 0.62 }));

/** Smoked glass-like outer plate: dark, glossy, catches the softbox. */
export const smoked = () =>
  memo("smoked", () =>
    new THREE.MeshPhysicalMaterial({ color: new THREE.Color("#33373d"), metalness: 0.5, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.15 }),
  );
export const steel = () => memo("steel", () =>
  new THREE.MeshPhysicalMaterial({ color: new THREE.Color("#b8bec4"), metalness: 1, roughness: 0.22 }),
);
export const beryllium = () => memo("beryllium", () =>
  new THREE.MeshPhysicalMaterial({
    color: new THREE.Color("#c9b98f"),
    metalness: 1,
    roughness: 0.18,
    iridescence: 0.35,
    iridescenceIOR: 1.6,
  }),
);
export const gold = () => memo("gold", () =>
  new THREE.MeshPhysicalMaterial({ color: new THREE.Color("#d9b46a"), metalness: 1, roughness: 0.25 }),
);
export const rubber = () => memo("rubber", () =>
  new THREE.MeshPhysicalMaterial({ color: new THREE.Color("#1a1b1e"), roughness: 0.85, metalness: 0 }),
);
export const mesh = () => memo("mesh", () =>
  new THREE.MeshPhysicalMaterial({ color: new THREE.Color("#101114"), roughness: 0.9, bumpMap: knitTexture(), bumpScale: 1.5 }),
);
export const silk = () => memo("silk", () =>
  new THREE.MeshPhysicalMaterial({ color: new THREE.Color("#25272b"), roughness: 0.55, sheen: 1, sheenColor: new THREE.Color("#9aa0a6") }),
);
export const silicone = (cw: ColourwayId) =>
  memo(`silicone-${cw}`, () =>
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(cw === "ice" ? "#c6cdd2" : "#2a2c31"),
      roughness: 0.6,
      transmission: 0.15,
      thickness: 0.2,
    }),
  );
/** Gloss plastic for earbud shells and the case. */
export const gloss = (cw: ColourwayId) =>
  memo(`gloss-${cw}`, () =>
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(COLOURWAYS[cw].hex),
      roughness: 0.28,
      metalness: 0.05,
      clearcoat: 1,
      clearcoatRoughness: 0.12,
    }),
  );
export const matte = (cw: ColourwayId) =>
  memo(`matte-${cw}`, () =>
    new THREE.MeshPhysicalMaterial({ color: new THREE.Color(COLOURWAYS[cw].hex), roughness: 0.7, metalness: 0.05, sheen: 0.4 }),
  );
export const cork = () => memo("cork", () =>
  new THREE.MeshPhysicalMaterial({ color: new THREE.Color("#8a6a4a"), roughness: 1, bumpMap: grainTexture(), bumpScale: 2 }),
);
export const led = () => memo("led", () => new THREE.MeshBasicMaterial({ color: new THREE.Color("#f6f7f8") }));

/** Perforated grille: alpha map of round holes for the open-back cups. */
export const grille = (cw: ColourwayId) =>
  memo(`grille-${cw}`, () => {
    const m = (anodised(cw) as THREE.MeshPhysicalMaterial).clone();
    m.alphaMap = holesTexture();
    m.transparent = false;
    m.alphaTest = 0.5;
    m.side = THREE.DoubleSide;
    return m;
  });

/* ----------------------------------------------------------- textures */

function canvasTexture(size: number, draw: (ctx: CanvasRenderingContext2D, s: number) => void, repeat = 1) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const ctx = c.getContext("2d")!;
  draw(ctx, size);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat, repeat);
  t.anisotropy = 8;
  return t;
}

function brushedTexture() {
  return memo("tex-brushed", () =>
    canvasTexture(256, (ctx, s) => {
      ctx.fillStyle = "#808080";
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 2200; i++) {
        const y = Math.random() * s;
        const v = 110 + Math.random() * 40;
        ctx.strokeStyle = `rgba(${v},${v},${v},0.35)`;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(s, y + (Math.random() - 0.5) * 2);
        ctx.stroke();
      }
    }),
  );
}

function grainTexture() {
  return memo("tex-grain", () =>
    canvasTexture(
      256,
      (ctx, s) => {
        const img = ctx.createImageData(s, s);
        for (let i = 0; i < img.data.length; i += 4) {
          const v = 118 + Math.random() * 30;
          img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
          img.data[i + 3] = 255;
        }
        ctx.putImageData(img, 0, 0);
        ctx.filter = "blur(1px)";
        ctx.drawImage(ctx.canvas, 0, 0);
      },
      4,
    ),
  );
}

function knitTexture() {
  return memo("tex-knit", () =>
    canvasTexture(128, (ctx, s) => {
      ctx.fillStyle = "#5a5a5a";
      ctx.fillRect(0, 0, s, s);
      const cell = 8;
      for (let y = 0; y < s; y += cell) {
        for (let x = 0; x < s; x += cell) {
          const g = ctx.createRadialGradient(x + cell / 2, y + cell / 2, 0, x + cell / 2, y + cell / 2, cell * 0.7);
          g.addColorStop(0, "#c8c8c8");
          g.addColorStop(1, "#404040");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.ellipse(x + cell / 2, y + cell / 2, cell * 0.32, cell * 0.48, (y / cell) % 2 ? 0.5 : -0.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }),
  );
}

/** The knit as a light/dark colour map, so the weave reads even at small sizes. */
function knitColorTexture() {
  return memo("tex-knit-color", () => {
    const t = canvasTexture(128, (ctx, s) => {
      ctx.fillStyle = "#9a9a9a";
      ctx.fillRect(0, 0, s, s);
      const cell = 8;
      for (let y = 0; y < s; y += cell) {
        for (let x = 0; x < s; x += cell) {
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.ellipse(x + cell / 2, y + cell / 2, cell * 0.3, cell * 0.46, (y / cell) % 2 ? 0.5 : -0.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    });
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  });
}

function holesTexture() {
  return memo("tex-holes", () => {
    const t = canvasTexture(1024, (ctx, s) => {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, s, s);
      ctx.fillStyle = "#000000";
      const step = 22;
      for (let row = 0, y = step / 2; y < s; y += step * 0.866, row++) {
        for (let x = (row % 2 ? step / 2 : 0) + step / 2; x < s; x += step) {
          const dx = x - s / 2, dy = y - s / 2;
          if (dx * dx + dy * dy > (s * 0.46) ** 2) continue;
          ctx.beginPath();
          ctx.arc(x, y, step * 0.32, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    });
    t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
    return t;
  });
}
