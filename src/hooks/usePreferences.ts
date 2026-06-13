import { useEffect, useState } from "react";

const RM_KEY = "stockflow.reducedMotion";
const SOUND_KEY = "stockflow.sound";
const DENSITY_KEY = "stockflow.density";

export type Density = "compact" | "normal" | "cozy";

export function useReducedMotionPref() {
  const [pref, setPref] = useState<boolean>(() => {
    const stored = localStorage.getItem(RM_KEY);
    if (stored !== null) return stored === "1";
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  });
  useEffect(() => {
    localStorage.setItem(RM_KEY, pref ? "1" : "0");
    document.documentElement.dataset.reducedMotion = pref ? "1" : "0";
  }, [pref]);
  return [pref, setPref] as const;
}

export function useSoundPref() {
  const [pref, setPref] = useState<boolean>(() => {
    return localStorage.getItem(SOUND_KEY) === "1";
  });
  useEffect(() => {
    localStorage.setItem(SOUND_KEY, pref ? "1" : "0");
  }, [pref]);
  return [pref, setPref] as const;
}

export function useDensityPref() {
  const [pref, setPref] = useState<Density>(() => {
    return (localStorage.getItem(DENSITY_KEY) as Density) ?? "normal";
  });
  useEffect(() => {
    localStorage.setItem(DENSITY_KEY, pref);
    document.documentElement.dataset.density = pref;
  }, [pref]);
  return [pref, setPref] as const;
}
