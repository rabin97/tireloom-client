"use client";

import { useEffect, useState } from "react";

/**
 * Returns an adjusted polling interval based on browser tab visibility.
 * Slows to hiddenMs when the tab is hidden, restores activeMs when visible.
 */
export function usePollingInterval(activeMs: number, hiddenMs = 60_000): number {
  const [interval, setIntervalMs] = useState<number>(() =>
    typeof document !== "undefined" && document.hidden ? hiddenMs : activeMs,
  );

  useEffect(() => {
    const update = () => {
      setIntervalMs(document.hidden ? hiddenMs : activeMs);
    };
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, [activeMs, hiddenMs]);

  return interval;
}

/**
 * Fires refetch immediately when the browser tab becomes visible or the
 * window regains focus — ensures stale data is refreshed on return.
 */
export function useRefetchOnFocus(refetch: () => void): void {
  useEffect(() => {
    const onVisible = () => {
      if (!document.hidden) refetch();
    };
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("focus", onVisible);
    return () => {
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("focus", onVisible);
    };
  }, [refetch]);
}
