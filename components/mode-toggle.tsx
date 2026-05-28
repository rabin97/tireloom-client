"use client";

import * as React from "react";
import { Moon, Sun } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useTheme } from "@/components/theme-provider";

export function ModeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const isDark = mounted && resolvedTheme === "dark";

  return (
    <button
      onClick={() => mounted && setTheme(isDark ? "light" : "dark")}
      className={`relative flex h-8 w-14 shrink-0 cursor-pointer items-center rounded-full border px-1 shadow-inner transition-colors duration-500 ${
        isDark
          ? "border-white/10 bg-slate-950/80"
          : "border-slate-200/50 bg-sky-100"
      }`}
      aria-label="Toggle theme"
    >
      <div className="absolute inset-0 overflow-hidden rounded-full pointer-events-none">
        {/* Night Stars */}
        <div className={`absolute right-2 top-2 size-1 rounded-full bg-white transition-all duration-500 ${isDark ? "opacity-80 scale-100" : "opacity-0 scale-0 -translate-y-2"}`} />
        <div className={`absolute right-4 bottom-1.5 size-1 rounded-full bg-white transition-all duration-500 delay-75 ${isDark ? "opacity-50 scale-100" : "opacity-0 scale-0 translate-y-2"}`} />
        <div className={`absolute right-5 top-3.5 size-0.5 rounded-full bg-white transition-all duration-500 delay-100 ${isDark ? "opacity-60 scale-100" : "opacity-0 scale-0 -translate-x-2"}`} />
        
        {/* Day Clouds */}
        <div className={`absolute left-4 top-3.5 h-1 w-3.5 rounded-full bg-white transition-all duration-500 ${isDark ? "opacity-0 translate-y-4" : "opacity-100 translate-y-0"}`} />
        <div className={`absolute left-2.5 top-2 h-1 w-2.5 rounded-full bg-white transition-all duration-500 delay-75 ${isDark ? "opacity-0 translate-y-4" : "opacity-80 translate-y-0"}`} />
      </div>

      <div
        className={`relative flex size-6 items-center justify-center rounded-full shadow-[0_2px_4px_rgba(0,0,0,0.1)] transition-transform duration-500 ease-in-out ${
          isDark ? "translate-x-6 bg-slate-800" : "translate-x-0 bg-white"
        }`}
      >
        <Sun
          className={`absolute size-3.5 text-amber-500 transition-all duration-500 ease-in-out ${
            isDark ? "rotate-90 scale-0 opacity-0" : "rotate-0 scale-100 opacity-100"
          }`}
        />
        <Moon
          className={`absolute size-3.5 text-indigo-400 transition-all duration-500 ease-in-out ${
            isDark ? "rotate-0 scale-100 opacity-100" : "-rotate-90 scale-0 opacity-0"
          }`}
        />
      </div>
    </button>
  );
}
