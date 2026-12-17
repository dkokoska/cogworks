import React, { createContext, useContext, useEffect, useState } from "react";
import { Palette } from "lucide-react";

export type CogWorksThemeId =
  | "midnight"
  | "oled"
  | "amber"
  | "emerald"
  | "crimson"
  | "tokyo"
  | "nordic"
  | "gruvbox"
  | "monochrome"
  | "catppuccin"
  | "rosepine"
  | "dracula"
  | "solarized"
  | "copper"
  | "everforest";

export interface CogWorksTheme {
  id: CogWorksThemeId;
  name: string;
  swatchCls: string;
  chromeColor: string;
}

export const COGWORKS_THEMES: Record<CogWorksThemeId, CogWorksTheme> = {
  midnight: {
    id: "midnight",
    name: "Midnight Slate",
    swatchCls: "bg-gradient-to-br from-slate-800 to-cyan-500",
    chromeColor: "#090d16",
  },
  oled: {
    id: "oled",
    name: "OLED Pitch Black",
    swatchCls: "bg-gradient-to-br from-black to-sky-400",
    chromeColor: "#000000",
  },
  amber: {
    id: "amber",
    name: "Amber Terminal",
    swatchCls: "bg-gradient-to-br from-stone-900 to-amber-500",
    chromeColor: "#0c0906",
  },
  emerald: {
    id: "emerald",
    name: "Emerald Quant",
    swatchCls: "bg-gradient-to-br from-emerald-950 to-emerald-400",
    chromeColor: "#040d0a",
  },
  crimson: {
    id: "crimson",
    name: "Crimson War Room",
    swatchCls: "bg-gradient-to-br from-neutral-950 to-rose-600",
    chromeColor: "#090608",
  },
  tokyo: {
    id: "tokyo",
    name: "Tokyo Night",
    swatchCls: "bg-gradient-to-br from-[#1a1b26] to-indigo-400",
    chromeColor: "#11131f",
  },
  nordic: {
    id: "nordic",
    name: "Nordic Frost",
    swatchCls: "bg-gradient-to-br from-slate-700 to-sky-300",
    chromeColor: "#131720",
  },
  gruvbox: {
    id: "gruvbox",
    name: "Gruvbox Espresso",
    swatchCls: "bg-gradient-to-br from-[#282828] to-orange-400",
    chromeColor: "#141210",
  },
  monochrome: {
    id: "monochrome",
    name: "Monochrome Graphite",
    swatchCls: "bg-gradient-to-br from-neutral-900 to-neutral-300",
    chromeColor: "#0d0d0e",
  },
  catppuccin: {
    id: "catppuccin",
    name: "Catppuccin Mocha",
    swatchCls: "bg-gradient-to-br from-[#1e1e2e] to-purple-300",
    chromeColor: "#11111b",
  },
  rosepine: {
    id: "rosepine",
    name: "Rosé Pine",
    swatchCls: "bg-gradient-to-br from-[#1f1d2e] to-rose-300",
    chromeColor: "#12101b",
  },
  dracula: {
    id: "dracula",
    name: "Dracula Violet",
    swatchCls: "bg-gradient-to-br from-[#282a36] to-violet-400",
    chromeColor: "#12131c",
  },
  solarized: {
    id: "solarized",
    name: "Solarized Abyss",
    swatchCls: "bg-gradient-to-br from-[#002b36] to-teal-400",
    chromeColor: "#001920",
  },
  copper: {
    id: "copper",
    name: "Copper Study",
    swatchCls: "bg-gradient-to-br from-[#2b1812] to-orange-300",
    chromeColor: "#110b09",
  },
  everforest: {
    id: "everforest",
    name: "Everforest Moss",
    swatchCls: "bg-gradient-to-br from-[#232a2e] to-lime-300",
    chromeColor: "#141917",
  },
};

export const COGWORKS_THEME_STORAGE_KEY = "cogworks_theme_v1";

interface ThemeContextValue {
  themeId: CogWorksThemeId;
  theme: CogWorksTheme;
  setThemeId: (id: CogWorksThemeId) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [themeId, setThemeId] = useState<CogWorksThemeId>(() => {
    try {
      const saved = window.localStorage.getItem(COGWORKS_THEME_STORAGE_KEY) as CogWorksThemeId | null;
      return saved && saved in COGWORKS_THEMES ? saved : "midnight";
    } catch {
      return "midnight";
    }
  });

  const theme = COGWORKS_THEMES[themeId];

  useEffect(() => {
    document.documentElement.dataset.theme = themeId;
    try {
      window.localStorage.setItem(COGWORKS_THEME_STORAGE_KEY, themeId);
    } catch {}
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute("content", theme.chromeColor);
    }
  }, [themeId, theme.chromeColor]);

  return <ThemeContext.Provider value={{ themeId, theme, setThemeId }}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useTheme must be used inside ThemeProvider");
  }
  return ctx;
}

export function ThemeSwitcherPill({
  compact = false,
  className = "",
}: {
  compact?: boolean;
  className?: string;
}) {
  const { themeId, theme, setThemeId } = useTheme();

  return (
    <div
      data-theme-switcher="true"
      data-active-theme={themeId}
      title={`Theme: ${theme.name}`}
      className={`inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 ${
        compact ? "h-8 px-2.5" : "h-9 px-3"
      } ${className}`}
    >
      <Palette className="h-3.5 w-3.5 shrink-0 text-cyan-400" />
      <div className="flex items-center gap-1.5">
        {(Object.values(COGWORKS_THEMES) as CogWorksTheme[]).map((t) => {
          const active = t.id === themeId;
          return (
            <button
              key={t.id}
              type="button"
              data-theme-swatch={t.id}
              aria-label={`${t.name} theme`}
              aria-pressed={active}
              title={`${t.name} theme`}
              onClick={() => setThemeId(t.id)}
              className={`h-4 w-4 rounded-full border transition ${t.swatchCls} ${
                active
                  ? "scale-110 border-white ring-2 ring-white/90"
                  : "border-slate-500 opacity-70 hover:opacity-100"
              }`}
            />
          );
        })}
      </div>
    </div>
  );
}
