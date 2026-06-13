import { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";

export type Accent =
  | "emerald"
  | "lavender"
  | "ocean"
  | "magenta"
  | "solar"
  | "coral"
  | "forest"
  | "cyber"
  | "crimson"
  | "slate";

interface Palette {
  label: string;
  swatch: string;
  light: Record<string, string>;
  dark: Record<string, string>;
}

const PALETTES: Record<Accent, Palette> = {
  emerald: {
    label: "Esmeralda",
    swatch:
      "linear-gradient(135deg, hsl(160 84% 39%) 0%, hsl(180 75% 45%) 50%, hsl(262 83% 58%) 100%)",
    light: {
      "--color-brand": "hsl(160 84% 39%)",
      "--color-brand-50": "hsl(151 81% 96%)",
      "--color-brand-100": "hsl(149 80% 90%)",
      "--color-brand-500": "hsl(160 84% 39%)",
      "--color-brand-600": "hsl(161 94% 30%)",
      "--color-brand-700": "hsl(163 94% 24%)",
      "--color-accent-brand": "hsl(262 83% 58%)",
      "--color-primary": "hsl(160 84% 39%)",
      "--color-ring": "hsl(160 84% 39%)",
      "--color-success": "hsl(160 84% 39%)",
    },
    dark: {
      "--color-brand": "hsl(160 84% 50%)",
      "--color-brand-50": "hsl(160 35% 18%)",
      "--color-brand-100": "hsl(160 45% 25%)",
      "--color-brand-500": "hsl(160 84% 50%)",
      "--color-brand-600": "hsl(160 84% 55%)",
      "--color-brand-700": "hsl(160 75% 62%)",
      "--color-accent-brand": "hsl(262 90% 70%)",
      "--color-primary": "hsl(160 84% 50%)",
      "--color-ring": "hsl(160 84% 50%)",
    },
  },

  lavender: {
    label: "Lavanda",
    swatch:
      "linear-gradient(135deg, hsl(270 85% 60%) 0%, hsl(300 80% 65%) 50%, hsl(330 85% 65%) 100%)",
    light: {
      "--color-brand": "hsl(270 85% 60%)",
      "--color-brand-50": "hsl(270 100% 97%)",
      "--color-brand-100": "hsl(270 95% 92%)",
      "--color-brand-500": "hsl(270 85% 60%)",
      "--color-brand-600": "hsl(272 80% 52%)",
      "--color-brand-700": "hsl(274 75% 44%)",
      "--color-accent-brand": "hsl(330 85% 60%)",
      "--color-primary": "hsl(270 85% 60%)",
      "--color-ring": "hsl(270 85% 60%)",
    },
    dark: {
      "--color-brand": "hsl(270 90% 75%)",
      "--color-brand-50": "hsl(270 30% 20%)",
      "--color-brand-100": "hsl(270 40% 28%)",
      "--color-brand-500": "hsl(270 90% 75%)",
      "--color-brand-600": "hsl(270 90% 80%)",
      "--color-brand-700": "hsl(270 85% 85%)",
      "--color-accent-brand": "hsl(330 90% 75%)",
      "--color-primary": "hsl(270 90% 75%)",
      "--color-ring": "hsl(270 90% 75%)",
    },
  },

  ocean: {
    label: "Oceano",
    swatch:
      "linear-gradient(135deg, hsl(210 95% 55%) 0%, hsl(195 90% 50%) 50%, hsl(180 80% 45%) 100%)",
    light: {
      "--color-brand": "hsl(210 95% 55%)",
      "--color-brand-50": "hsl(210 100% 97%)",
      "--color-brand-100": "hsl(210 95% 92%)",
      "--color-brand-500": "hsl(210 95% 55%)",
      "--color-brand-600": "hsl(215 90% 48%)",
      "--color-brand-700": "hsl(220 85% 40%)",
      "--color-accent-brand": "hsl(180 80% 45%)",
      "--color-primary": "hsl(210 95% 55%)",
      "--color-ring": "hsl(210 95% 55%)",
    },
    dark: {
      "--color-brand": "hsl(210 95% 70%)",
      "--color-brand-50": "hsl(210 30% 20%)",
      "--color-brand-100": "hsl(210 40% 28%)",
      "--color-brand-500": "hsl(210 95% 70%)",
      "--color-brand-600": "hsl(215 95% 75%)",
      "--color-brand-700": "hsl(220 90% 80%)",
      "--color-accent-brand": "hsl(180 80% 60%)",
      "--color-primary": "hsl(210 95% 70%)",
      "--color-ring": "hsl(210 95% 70%)",
    },
  },

  magenta: {
    label: "Magenta",
    swatch:
      "linear-gradient(135deg, hsl(320 85% 55%) 0%, hsl(290 85% 60%) 50%, hsl(260 85% 60%) 100%)",
    light: {
      "--color-brand": "hsl(320 85% 55%)",
      "--color-brand-50": "hsl(320 100% 97%)",
      "--color-brand-100": "hsl(320 95% 92%)",
      "--color-brand-500": "hsl(320 85% 55%)",
      "--color-brand-600": "hsl(322 80% 47%)",
      "--color-brand-700": "hsl(324 75% 38%)",
      "--color-accent-brand": "hsl(260 85% 60%)",
      "--color-primary": "hsl(320 85% 55%)",
      "--color-ring": "hsl(320 85% 55%)",
    },
    dark: {
      "--color-brand": "hsl(320 85% 70%)",
      "--color-brand-50": "hsl(320 30% 20%)",
      "--color-brand-100": "hsl(320 40% 28%)",
      "--color-brand-500": "hsl(320 85% 70%)",
      "--color-brand-600": "hsl(322 85% 75%)",
      "--color-brand-700": "hsl(324 80% 80%)",
      "--color-accent-brand": "hsl(260 90% 75%)",
      "--color-primary": "hsl(320 85% 70%)",
      "--color-ring": "hsl(320 85% 70%)",
    },
  },

  solar: {
    label: "Solar",
    swatch:
      "linear-gradient(135deg, hsl(48 95% 55%) 0%, hsl(28 95% 55%) 50%, hsl(0 85% 60%) 100%)",
    light: {
      "--color-brand": "hsl(38 95% 50%)",
      "--color-brand-50": "hsl(48 100% 96%)",
      "--color-brand-100": "hsl(48 95% 88%)",
      "--color-brand-500": "hsl(38 95% 50%)",
      "--color-brand-600": "hsl(32 95% 44%)",
      "--color-brand-700": "hsl(26 90% 36%)",
      "--color-accent-brand": "hsl(0 85% 60%)",
      "--color-primary": "hsl(38 95% 50%)",
      "--color-ring": "hsl(38 95% 50%)",
    },
    dark: {
      "--color-brand": "hsl(38 95% 65%)",
      "--color-brand-50": "hsl(38 30% 20%)",
      "--color-brand-100": "hsl(38 40% 28%)",
      "--color-brand-500": "hsl(38 95% 65%)",
      "--color-brand-600": "hsl(32 95% 70%)",
      "--color-brand-700": "hsl(26 90% 75%)",
      "--color-accent-brand": "hsl(0 85% 70%)",
      "--color-primary": "hsl(38 95% 65%)",
      "--color-ring": "hsl(38 95% 65%)",
    },
  },

  coral: {
    label: "Coral",
    swatch:
      "linear-gradient(135deg, hsl(15 90% 60%) 0%, hsl(345 85% 60%) 50%, hsl(320 85% 60%) 100%)",
    light: {
      "--color-brand": "hsl(15 90% 55%)",
      "--color-brand-50": "hsl(15 100% 96%)",
      "--color-brand-100": "hsl(15 95% 90%)",
      "--color-brand-500": "hsl(15 90% 55%)",
      "--color-brand-600": "hsl(10 88% 48%)",
      "--color-brand-700": "hsl(5 85% 40%)",
      "--color-accent-brand": "hsl(320 85% 60%)",
      "--color-primary": "hsl(15 90% 55%)",
      "--color-ring": "hsl(15 90% 55%)",
    },
    dark: {
      "--color-brand": "hsl(15 90% 70%)",
      "--color-brand-50": "hsl(15 30% 20%)",
      "--color-brand-100": "hsl(15 40% 28%)",
      "--color-brand-500": "hsl(15 90% 70%)",
      "--color-brand-600": "hsl(10 90% 75%)",
      "--color-brand-700": "hsl(5 85% 80%)",
      "--color-accent-brand": "hsl(320 85% 75%)",
      "--color-primary": "hsl(15 90% 70%)",
      "--color-ring": "hsl(15 90% 70%)",
    },
  },

  forest: {
    label: "Floresta",
    swatch:
      "linear-gradient(135deg, hsl(150 70% 30%) 0%, hsl(120 60% 40%) 50%, hsl(85 75% 50%) 100%)",
    light: {
      "--color-brand": "hsl(145 75% 32%)",
      "--color-brand-50": "hsl(145 60% 95%)",
      "--color-brand-100": "hsl(145 55% 88%)",
      "--color-brand-500": "hsl(145 75% 32%)",
      "--color-brand-600": "hsl(148 80% 26%)",
      "--color-brand-700": "hsl(150 85% 20%)",
      "--color-accent-brand": "hsl(85 75% 50%)",
      "--color-primary": "hsl(145 75% 32%)",
      "--color-ring": "hsl(145 75% 32%)",
    },
    dark: {
      "--color-brand": "hsl(145 75% 55%)",
      "--color-brand-50": "hsl(145 30% 16%)",
      "--color-brand-100": "hsl(145 40% 22%)",
      "--color-brand-500": "hsl(145 75% 55%)",
      "--color-brand-600": "hsl(148 75% 60%)",
      "--color-brand-700": "hsl(150 70% 70%)",
      "--color-accent-brand": "hsl(85 75% 65%)",
      "--color-primary": "hsl(145 75% 55%)",
      "--color-ring": "hsl(145 75% 55%)",
    },
  },

  cyber: {
    label: "Cyber",
    swatch:
      "linear-gradient(135deg, hsl(190 90% 50%) 0%, hsl(240 85% 60%) 50%, hsl(290 85% 60%) 100%)",
    light: {
      "--color-brand": "hsl(190 90% 45%)",
      "--color-brand-50": "hsl(190 100% 95%)",
      "--color-brand-100": "hsl(190 95% 88%)",
      "--color-brand-500": "hsl(190 90% 45%)",
      "--color-brand-600": "hsl(192 95% 38%)",
      "--color-brand-700": "hsl(194 95% 30%)",
      "--color-accent-brand": "hsl(290 85% 60%)",
      "--color-primary": "hsl(190 90% 45%)",
      "--color-ring": "hsl(190 90% 45%)",
    },
    dark: {
      "--color-brand": "hsl(190 95% 60%)",
      "--color-brand-50": "hsl(190 30% 18%)",
      "--color-brand-100": "hsl(190 45% 25%)",
      "--color-brand-500": "hsl(190 95% 60%)",
      "--color-brand-600": "hsl(192 95% 65%)",
      "--color-brand-700": "hsl(194 95% 72%)",
      "--color-accent-brand": "hsl(290 90% 72%)",
      "--color-primary": "hsl(190 95% 60%)",
      "--color-ring": "hsl(190 95% 60%)",
    },
  },

  crimson: {
    label: "Crimson",
    swatch:
      "linear-gradient(135deg, hsl(348 85% 50%) 0%, hsl(20 90% 55%) 50%, hsl(45 95% 55%) 100%)",
    light: {
      "--color-brand": "hsl(348 85% 50%)",
      "--color-brand-50": "hsl(348 100% 97%)",
      "--color-brand-100": "hsl(348 95% 92%)",
      "--color-brand-500": "hsl(348 85% 50%)",
      "--color-brand-600": "hsl(350 90% 42%)",
      "--color-brand-700": "hsl(352 90% 34%)",
      "--color-accent-brand": "hsl(45 95% 55%)",
      "--color-primary": "hsl(348 85% 50%)",
      "--color-ring": "hsl(348 85% 50%)",
    },
    dark: {
      "--color-brand": "hsl(348 85% 65%)",
      "--color-brand-50": "hsl(348 30% 20%)",
      "--color-brand-100": "hsl(348 40% 28%)",
      "--color-brand-500": "hsl(348 85% 65%)",
      "--color-brand-600": "hsl(350 85% 72%)",
      "--color-brand-700": "hsl(352 80% 78%)",
      "--color-accent-brand": "hsl(45 95% 65%)",
      "--color-primary": "hsl(348 85% 65%)",
      "--color-ring": "hsl(348 85% 65%)",
    },
  },

  slate: {
    label: "Grafite",
    swatch:
      "linear-gradient(135deg, hsl(220 25% 35%) 0%, hsl(215 35% 45%) 50%, hsl(200 80% 55%) 100%)",
    light: {
      "--color-brand": "hsl(217 33% 38%)",
      "--color-brand-50": "hsl(220 40% 96%)",
      "--color-brand-100": "hsl(220 30% 88%)",
      "--color-brand-500": "hsl(217 33% 38%)",
      "--color-brand-600": "hsl(218 38% 30%)",
      "--color-brand-700": "hsl(220 42% 22%)",
      "--color-accent-brand": "hsl(200 85% 55%)",
      "--color-primary": "hsl(217 33% 38%)",
      "--color-ring": "hsl(217 33% 38%)",
    },
    dark: {
      "--color-brand": "hsl(217 30% 75%)",
      "--color-brand-50": "hsl(217 25% 20%)",
      "--color-brand-100": "hsl(217 25% 28%)",
      "--color-brand-500": "hsl(217 30% 75%)",
      "--color-brand-600": "hsl(218 30% 80%)",
      "--color-brand-700": "hsl(220 30% 85%)",
      "--color-accent-brand": "hsl(200 90% 65%)",
      "--color-primary": "hsl(217 30% 75%)",
      "--color-ring": "hsl(217 30% 75%)",
    },
  },
};

// eslint-disable-next-line react-refresh/only-export-components
export const ACCENT_OPTIONS: { id: Accent; label: string; swatch: string }[] =
  (Object.keys(PALETTES) as Accent[]).map((id) => ({
    id,
    label: PALETTES[id].label,
    swatch: PALETTES[id].swatch,
  }));

interface AccentContextValue {
  accent: Accent;
  setAccent: (a: Accent) => void;
}

const AccentContext = createContext<AccentContextValue | null>(null);
const STORAGE_KEY = "stockflow.accent";

function applyAccent(accent: Accent, isDark: boolean) {
  const root = document.documentElement;
  const palette = PALETTES[accent];
  Object.entries(palette.light).forEach(([k, v]) => root.style.setProperty(k, v));
  if (isDark) {
    Object.entries(palette.dark).forEach(([k, v]) => root.style.setProperty(k, v));
  }
}

export function AccentProvider({ children }: { children: ReactNode }) {
  const [accent, setAccentState] = useState<Accent>(() => {
    const stored = localStorage.getItem(STORAGE_KEY) as Accent | null;
    return stored && stored in PALETTES ? stored : "emerald";
  });

  useEffect(() => {
    const isDark = document.documentElement.classList.contains("dark");
    applyAccent(accent, isDark);
    localStorage.setItem(STORAGE_KEY, accent);

    const observer = new MutationObserver(() => {
      applyAccent(accent, document.documentElement.classList.contains("dark"));
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, [accent]);

  const value = useMemo(() => ({ accent, setAccent: setAccentState }), [accent]);

  return <AccentContext.Provider value={value}>{children}</AccentContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAccent() {
  const ctx = useContext(AccentContext);
  if (!ctx) throw new Error("useAccent precisa estar dentro de <AccentProvider>");
  return ctx;
}
