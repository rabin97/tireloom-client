"use client";

import Link from "next/link";
import { Hash } from "lucide-react";
import { cn } from "@/lib/utils";
import { buildHashtagHref, normalizeHashtag } from "@/features/hashtags/utils";
import { useTrackHashtagEventMutation } from "@/redux/features/hashtags/hashtagsApi";
import type { HashtagAnalyticsEvent } from "@/features/hashtags/types";

type ChipVariant = "default" | "trending" | "subtle" | "feed-pill";

const variantClasses: Record<ChipVariant, string> = {
  default:
    "border border-cyan-300/20 bg-cyan-300/10 text-cyan-700 hover:bg-cyan-300/18 hover:border-cyan-400/30 dark:border-cyan-300/16 dark:bg-cyan-300/12 dark:text-cyan-300 dark:hover:bg-cyan-300/20",
  trending:
    "border border-violet-300/20 bg-violet-300/10 text-violet-700 hover:bg-violet-300/18 hover:border-violet-400/30 dark:border-violet-300/16 dark:bg-violet-300/12 dark:text-violet-300 dark:hover:bg-violet-300/20",
  subtle:
    "text-slate-500 hover:text-cyan-700 dark:text-slate-400 dark:hover:text-cyan-300",
  "feed-pill":
    "rounded-full border border-slate-200/70 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600 hover:border-cyan-300/40 hover:bg-cyan-50 hover:text-cyan-700 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-400 dark:hover:border-cyan-400/30 dark:hover:bg-cyan-400/[0.06] dark:hover:text-cyan-300",
};

type HashtagChipProps = {
  tag: string;
  variant?: ChipVariant;
  showIcon?: boolean;
  className?: string;
  source?: HashtagAnalyticsEvent["source"];
};

export function HashtagChip({
  tag,
  variant = "default",
  showIcon = false,
  className,
  source = "post",
}: HashtagChipProps) {
  const normalized = normalizeHashtag(tag);
  const [trackEvent] = useTrackHashtagEventMutation();

  function handleClick() {
    trackEvent({ tag: normalized, action: "click", source }).catch(() => {});
  }

  if (variant === "feed-pill") {
    return (
      <Link
        href={buildHashtagHref(normalized)}
        onClick={handleClick}
        className={cn(variantClasses["feed-pill"], className)}
        aria-label={`Browse posts tagged #${normalized}`}
      >
        #{normalized}
      </Link>
    );
  }

  return (
    <Link
      href={buildHashtagHref(normalized)}
      onClick={handleClick}
      className={cn(
        "inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-xs font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500/40",
        variantClasses[variant],
        className,
      )}
      aria-label={`Browse posts tagged #${normalized}`}
    >
      {showIcon && <Hash className="size-3 opacity-70" />}
      #{normalized}
    </Link>
  );
}
