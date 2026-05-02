"use client";

import * as React from "react";

type ThemeName = "light" | "dark";

type ThemeContextValue = {
  resolvedTheme: ThemeName;
  setTheme: React.Dispatch<React.SetStateAction<ThemeName>>;
  theme: ThemeName;
};

const THEME_STORAGE_KEY = "theme";

const ThemeContext = React.createContext<ThemeContextValue | null>(null);

function applyTheme(theme: ThemeName) {
  const root = document.documentElement;
  root.classList.toggle("dark", theme === "dark");
  root.style.colorScheme = theme;
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = React.useState<ThemeName>("light");

  React.useEffect(() => {
    const nextTheme = document.documentElement.classList.contains("dark") ? "dark" : "light";
    setTheme(nextTheme);
  }, []);

  React.useEffect(() => {
    applyTheme(theme);

    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage access errors.
    }
  }, [theme]);

  const value = React.useMemo<ThemeContextValue>(
    () => ({
      resolvedTheme: theme,
      setTheme,
      theme,
    }),
    [theme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = React.useContext(ThemeContext);

  if (!context) {
    throw new Error("useTheme must be used within ThemeProvider.");
  }

  return context;
}
