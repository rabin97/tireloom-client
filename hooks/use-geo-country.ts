"use client";

import { useEffect, useState } from "react";

export type GeoCountry = {
  isoCode: string;
  name: string;
  flag: string;
};

/**
 * Calculates the flag emoji from a standard ISO 3166 country code.
 */
function getFlagEmoji(countryCode: string): string {
  const codePoints = countryCode
    .toUpperCase()
    .split("")
    .map((char) => 127397 + char.charCodeAt(0));
  try {
    return String.fromCodePoint(...codePoints);
  } catch {
    return "🌐";
  }
}

/**
 * Auto-detects the user's country via the ipapi.co free API.
 * Falls back to India (IN) if detection fails.
 */
export function useGeoCountry() {
  const [detected, setDetected] = useState<GeoCountry | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function detect() {
      try {
        const res = await fetch("https://ipapi.co/json/", { signal: AbortSignal.timeout(4000) });
        if (!res.ok) throw new Error("Failed");
        const data = (await res.json()) as { country_code?: string };
        const isoCode = data.country_code ?? "IN";
        const regionNames = new Intl.DisplayNames(["en"], { type: "region" });
        const name = regionNames.of(isoCode) ?? "India";
        const flag = getFlagEmoji(isoCode);
        if (!cancelled) {
          setDetected({ isoCode, name, flag });
        }
      } catch {
        if (!cancelled) setDetected(getFallback());
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void detect();
    return () => { cancelled = true; };
  }, []);

  return { detected, loading };
}

function getFallback(): GeoCountry {
  return { isoCode: "IN", name: "India", flag: "🇮🇳" };
}
