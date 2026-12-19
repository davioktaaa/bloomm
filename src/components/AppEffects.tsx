"use client";

import { useEffect } from "react";
import { useBloom } from "@/lib/store";
import { SyncProvider } from "./SyncProvider";

/** Efek global: pengaturan animasi dan sinkron cloud opsional. */
export function AppEffects() {
  const { state, ready } = useBloom();
  const animations = state.settings.animations;

  useEffect(() => {
    if (ready) document.documentElement.classList.toggle("no-motion", !animations);
  }, [ready, animations]);

  return <SyncProvider />;
}
