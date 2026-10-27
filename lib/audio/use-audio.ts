"use client";

import { useSyncExternalStore } from "react";
import { getEngine, type EngineState } from "./engine";

const SERVER: EngineState = { playing: false, source: "music", slot: "A", volume: 0.6 };

export function useAudioState(): EngineState {
  return useSyncExternalStore(
    (l) => getEngine().subscribe(l),
    () => getEngine().getState(),
    () => SERVER,
  );
}
