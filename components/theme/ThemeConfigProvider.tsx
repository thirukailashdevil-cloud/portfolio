"use client";

import React, { createContext, useContext, useState } from "react";
import { DEFAULT_THEME_CONFIG, type ThemePaletteConfig } from "@/lib/theme";

interface ThemeConfigContextValue {
  themeConfig: ThemePaletteConfig;
  setThemeConfig: (next: ThemePaletteConfig) => void;
}

const ThemeConfigContext = createContext<ThemeConfigContextValue>({
  themeConfig: DEFAULT_THEME_CONFIG,
  setThemeConfig: () => {},
});

export function ThemeConfigProvider({
  initialConfig,
  children,
}: {
  initialConfig: ThemePaletteConfig;
  children: React.ReactNode;
}) {
  const [themeConfig, setThemeConfig] = useState<ThemePaletteConfig>(initialConfig);
  return (
    <ThemeConfigContext.Provider value={{ themeConfig, setThemeConfig }}>
      {children}
    </ThemeConfigContext.Provider>
  );
}

export function useThemeConfig() {
  return useContext(ThemeConfigContext);
}
