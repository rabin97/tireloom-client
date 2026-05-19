"use client";

import * as React from "react";
import {
  ThemeProvider as NextThemesProvider,
  useTheme as useNextTheme,
} from "next-themes";

type ThemeName = "light" | "dark";
type ThemePreference = ThemeName | "system";

type ThemeContextValue = {
  resolvedTheme: ThemeName;
  setTheme: (theme: ThemePreference) => void;
  theme: ThemePreference;
};

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
      storageKey="theme"
    >
      {children}
    </NextThemesProvider>
  );
}

export function useTheme(): ThemeContextValue {
  const { resolvedTheme, setTheme, theme } = useNextTheme();

  const resolved = resolvedTheme === "dark" ? "dark" : "light";
  const preference =
    theme === "light" || theme === "dark" || theme === "system" ? theme : "system";

  return {
    resolvedTheme: resolved,
    setTheme: (nextTheme) => setTheme(nextTheme),
    theme: preference,
  };
}
