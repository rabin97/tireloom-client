"use client";

import { Globe2 } from "lucide-react";

import { cn } from "@/lib/utils";

export type SocialPlatform =
  | "instagram"
  | "youtube"
  | "linkedin"
  | "x"
  | "facebook"
  | "pinterest"
  | "tiktok"
  | "website";

export function normalizeSocialUrl(value: string) {
  const trimmed = value.trim();
  if (!trimmed) return "#";
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

export function getSocialHostname(value: string) {
  try {
    return new URL(normalizeSocialUrl(value)).hostname.replace(/^www\./i, "");
  } catch {
    return "";
  }
}

export function detectSocialPlatform(value: string): SocialPlatform {
  const host = getSocialHostname(value).toLowerCase();
  if (host.includes("instagram.")) return "instagram";
  if (host.includes("youtube.") || host.includes("youtu.be")) return "youtube";
  if (host.includes("linkedin.")) return "linkedin";
  if (host === "x.com" || host.includes("twitter.")) return "x";
  if (host.includes("facebook.") || host === "fb.com") return "facebook";
  if (host.includes("pinterest.")) return "pinterest";
  if (host.includes("tiktok.")) return "tiktok";
  return "website";
}

export function getSocialPlatformLabel(value: string) {
  const platform = detectSocialPlatform(value);
  const labels: Record<SocialPlatform, string> = {
    instagram: "Instagram",
    youtube: "YouTube",
    linkedin: "LinkedIn",
    x: "Twitter / X",
    facebook: "Facebook",
    pinterest: "Pinterest",
    tiktok: "TikTok",
    website: getSocialHostname(value) || "Website",
  };
  return labels[platform];
}

export function SocialPlatformIcon({
  value,
  className,
}: {
  value: string;
  className?: string;
}) {
  const platform = detectSocialPlatform(value);
  const baseClass = cn("size-7 shrink-0", className);

  if (platform === "instagram") {
    return (
      <svg viewBox="0 0 32 32" aria-hidden="true" className={baseClass}>
        <defs>
          <linearGradient id="brand-instagram-gradient" x1="4" y1="28" x2="28" y2="4">
            <stop offset="0" stopColor="#FFD600" />
            <stop offset="0.28" stopColor="#FF7A00" />
            <stop offset="0.55" stopColor="#FF0069" />
            <stop offset="0.78" stopColor="#D300C5" />
            <stop offset="1" stopColor="#7638FA" />
          </linearGradient>
        </defs>
        <rect width="32" height="32" rx="8" fill="url(#brand-instagram-gradient)" />
        <rect x="8.5" y="8.5" width="15" height="15" rx="5" fill="none" stroke="white" strokeWidth="2.4" />
        <circle cx="16" cy="16" r="4" fill="none" stroke="white" strokeWidth="2.4" />
        <circle cx="21.2" cy="10.8" r="1.5" fill="white" />
      </svg>
    );
  }

  if (platform === "youtube") {
    return (
      <svg viewBox="0 0 32 32" aria-hidden="true" className={baseClass}>
        <rect x="3" y="7" width="26" height="18" rx="5" fill="#FF0033" />
        <path d="M13.5 11.5v9l8-4.5-8-4.5Z" fill="white" />
      </svg>
    );
  }

  if (platform === "linkedin") {
    return (
      <svg viewBox="0 0 32 32" aria-hidden="true" className={baseClass}>
        <rect width="32" height="32" rx="5" fill="#0A66C2" />
        <path d="M8.2 13h4.2v12H8.2V13Zm2.1-5.8a2.4 2.4 0 1 1 0 4.8 2.4 2.4 0 0 1 0-4.8ZM14.7 13h4v1.7h.1c.6-1 1.9-2 3.9-2 4.2 0 5 2.7 5 6.2V25h-4.2v-5.4c0-1.3 0-3-1.9-3s-2.2 1.4-2.2 2.9V25h-4.2V13Z" fill="white" />
      </svg>
    );
  }

  if (platform === "x") {
    return (
      <svg viewBox="0 0 32 32" aria-hidden="true" className={baseClass}>
        <path fill="#0F172A" d="M18.7 14.1 28.7 3h-2.4l-8.7 9.6L10.8 3h-8l10.5 14.9L2.8 29h2.4l9.1-9.9 7.2 9.9h8L18.7 14.1Zm-3.2 3.5-1-1.5L6 4.8h3.7l6.7 9.1 1 1.5 8.9 11.9h-3.7l-7.1-9.7Z" />
      </svg>
    );
  }

  if (platform === "facebook") {
    return (
      <svg viewBox="0 0 32 32" aria-hidden="true" className={baseClass}>
        <path fill="#1877F2" d="M30 16a14 14 0 1 0-16.2 13.8v-9.7h-3.5V16h3.5v-3.1c0-3.5 2.1-5.4 5.3-5.4 1.5 0 3.1.3 3.1.3v3.4h-1.7c-1.7 0-2.2 1-2.2 2.1V16H22l-.6 4.1h-3.1v9.7A14 14 0 0 0 30 16Z" />
      </svg>
    );
  }

  if (platform === "pinterest") {
    return (
      <svg viewBox="0 0 32 32" aria-hidden="true" className={baseClass}>
        <circle cx="16" cy="16" r="14" fill="#E60023" />
        <path d="M16.4 6.8c-5.2 0-8 3.5-8 7.3 0 1.8 1 4.1 2.5 4.8.2.1.4.1.5-.2l.4-1.5c.1-.3 0-.4-.2-.7-.5-.6-.8-1.5-.8-2.4 0-2.7 2.1-5.3 5.3-5.3 2.9 0 4.9 2 4.9 4.8 0 3.2-1.6 5.5-3.8 5.5-1.2 0-2.1-1-1.8-2.2.3-1.4 1-2.9 1-3.9 0-.9-.5-1.7-1.5-1.7-1.2 0-2.1 1.2-2.1 2.9 0 1 .4 1.8.4 1.8l-1.5 6.1c-.3 1.3-.2 3.2-.1 4.4.1.4.6.5.8.2.6-.9 1.5-2.4 1.8-3.7l.7-2.8c.6 1.1 1.8 1.9 3.3 1.9 4.3 0 7.3-3.9 7.3-8.8 0-4.6-3.8-8.5-9.1-8.5Z" fill="white" />
      </svg>
    );
  }

  if (platform === "tiktok") {
    return (
      <svg viewBox="0 0 32 32" aria-hidden="true" className={baseClass}>
        <path fill="#0F172A" d="M22 10.1a7.2 7.2 0 0 0 4.3 1.4V16a11 11 0 0 1-4.3-.9v5.8c0 4-3.2 7.1-7.2 7.1s-7.2-3.2-7.2-7.1 3.2-7.2 7.2-7.2c.5 0 .9 0 1.3.1v4.6a3.2 3.2 0 0 0-1.3-.3 2.8 2.8 0 1 0 2.8 2.8V4h4.4v6.1Z" />
        <path fill="#25F4EE" d="M19.7 4h2.3v6.1a7 7 0 0 0 1.3.8v2.5a9.4 9.4 0 0 1-3.6-3.1V4ZM14 16.3v2.1a2.8 2.8 0 0 0-2 2.7 2.8 2.8 0 0 0 1.1 2.2A4.5 4.5 0 0 1 14 16.3Z" />
        <path fill="#FE2C55" d="M22 10.1a7 7 0 0 0 4.3 1.4v2.6a9.4 9.4 0 0 1-2.8-.4v-2.5a7 7 0 0 1-1.5-1.1ZM17.6 20.9A2.8 2.8 0 0 1 13.1 23a2.8 2.8 0 0 0 4.1-2.5V4h.4v16.9Z" />
      </svg>
    );
  }

  return <Globe2 aria-hidden="true" className={cn(baseClass, "text-slate-500")} />;
}
