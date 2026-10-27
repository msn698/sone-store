"use client";

import dynamic from "next/dynamic";
import { useSearchParams } from "next/navigation";
import type { ColourwayId, ModelKind } from "@/lib/catalog/types";

const Studio = dynamic(() => import("@/components/three/studio").then((m) => m.Studio), { ssr: false });

export function StudioClient() {
  const q = useSearchParams();
  const kind = (q.get("kind") ?? "h40") as Exclude<ModelKind, "gift">;
  const cw = (q.get("cw") ?? "sage") as ColourwayId;
  const angle = (q.get("angle") ?? "a") as "a" | "b";
  const bg = q.get("bg");
  return (
    <>
    {bg === "none" && (
      <style>{`html,body{background:transparent!important}body *{visibility:hidden}#studio,#studio *{visibility:visible}`}</style>
    )}
    <div
      id="studio"
      className="fixed inset-0 z-[200] grid place-items-center"
      style={{ background: bg === "none" ? "transparent" : "var(--bg)" }}
    >
      <div id="studio-frame" style={{ width: 960, height: 1200, maxWidth: "100vw", maxHeight: "100vh", aspectRatio: "4 / 5" }}>
        <Studio kind={kind} cw={cw} angle={angle} />
      </div>
    </div>
    </>
  );
}
