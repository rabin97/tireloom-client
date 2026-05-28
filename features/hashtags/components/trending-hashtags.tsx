"use client";

import Link from "next/link";
import { TrendingUp, Hash, Flame, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { buildHashtagHref } from "@/features/hashtags/utils";
import {
  useGetTrendingHashtagsQuery,
  useTrackHashtagEventMutation,
} from "@/redux/features/hashtags/hashtagsApi";

function formatCount(n?: number): string | null {
  if (typeof n !== "number") return null;
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}k`;
  return `${n}`;
}

type TrendingHashtagsProps = {
  limit?: number;
  title?: string;
  className?: string;
  /** Compact mode renders a smaller pill list instead of full rows */
  compact?: boolean;
};

export function TrendingHashtags({
  limit = 10,
  title = "Trending",
  className,
  compact = false,
}: TrendingHashtagsProps) {
  const { data: trending = [], isLoading, isError } = useGetTrendingHashtagsQuery({ limit });
  const [trackEvent] = useTrackHashtagEventMutation();

  if (isError) return null;

  if (compact) {
    return (
      <div className={cn("space-y-2", className)}>
        <div className="flex items-center gap-1.5">
          <Flame className="size-3.5 text-orange-500" />
          <p className="text-[0.65rem] font-bold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
            {title}
          </p>
        </div>
        {isLoading ? (
          <div className="flex items-center gap-2 py-1">
            <Loader2 className="size-3.5 animate-spin text-slate-400" />
            <span className="text-xs text-slate-400">Loading…</span>
          </div>
        ) : (
          <div className="flex flex-wrap gap-1.5">
            {trending.map((item) => (
              <Link
                key={item.tag}
                href={buildHashtagHref(item.tag)}
                onClick={() =>
                  trackEvent({
                    tag: item.tag,
                    action: "click",
                    source: "trending",
                  }).catch(() => {})
                }
                className="rounded-full border border-slate-200/70 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-600 transition hover:border-cyan-300/40 hover:bg-cyan-50/60 hover:text-cyan-700 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-400 dark:hover:border-cyan-400/30 dark:hover:bg-cyan-400/[0.06] dark:hover:text-cyan-300"
                aria-label={`Browse posts tagged #${item.tag}`}
              >
                #{item.tag}
              </Link>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <section
      className={cn(
        "overflow-hidden rounded-sm border border-slate-200/80 bg-white shadow-sm dark:border-white/[0.08] dark:bg-[#0f1a2e]",
        className,
      )}
      aria-label="Trending hashtags"
    >
      <div className="flex items-center gap-2 border-b border-slate-100/80 px-4 py-3 dark:border-white/[0.06]">
        <div className="flex size-6 items-center justify-center rounded-md bg-orange-100 dark:bg-orange-400/10">
          <Flame className="size-3.5 text-orange-500 dark:text-orange-400" />
        </div>
        <h2 className="text-sm font-bold text-slate-950 dark:text-white">
          {title}
        </h2>
        <TrendingUp className="ml-auto size-3.5 text-slate-400 dark:text-slate-500" />
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center gap-2 py-8">
          <Loader2 className="size-4 animate-spin text-slate-400" />
          <span className="text-sm text-slate-400">Loading trends…</span>
        </div>
      ) : trending.length === 0 ? (
        <div className="px-4 py-6 text-center">
          <Hash className="mx-auto mb-2 size-6 text-slate-300 dark:text-slate-600" />
          <p className="text-sm text-slate-400 dark:text-slate-500">
            No trending tags yet
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-slate-100/70 dark:divide-white/[0.05]">
          {trending.map((item, index) => {
            const count = formatCount(item.postCount);

            return (
              <li key={item.tag}>
                <Link
                href={buildHashtagHref(item.tag)}
                onClick={() =>
                  trackEvent({
                    tag: item.tag,
                    action: "click",
                    source: "trending",
                  }).catch(() => {})
                }
                className="group flex items-center gap-3 px-4 py-2.5 transition-colors hover:bg-slate-50/80 dark:hover:bg-white/[0.03]"
              >
                <span className="w-5 text-center text-[0.68rem] font-bold tabular-nums text-slate-400 dark:text-slate-500">
                  {index + 1}
                </span>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-slate-900 transition-colors group-hover:text-cyan-700 dark:text-white dark:group-hover:text-cyan-300">
                    #{item.tag}
                  </p>
                  <p className="mt-0.5 text-[0.68rem] text-slate-400 dark:text-slate-500">
                    {count ? `${count} posts` : "Trending now"}
                    {item.velocityLabel ? ` · ${item.velocityLabel}` : ""}
                  </p>
                </div>

                {item.velocityLabel && (
                  <span className="shrink-0 rounded-full bg-orange-50 px-2 py-0.5 text-[0.6rem] font-semibold text-orange-600 dark:bg-orange-400/10 dark:text-orange-400">
                    {item.velocityLabel}
                  </span>
                )}
                </Link>
              </li>
            );
          })}
        </ul>
      )}

      <div className="border-t border-slate-100/80 px-4 py-2.5 dark:border-white/[0.06]">
        <Link
          href="/hashtag"
          className="text-xs font-semibold text-cyan-700 transition-colors hover:text-cyan-600 dark:text-cyan-400 dark:hover:text-cyan-300"
        >
          See all trending →
        </Link>
      </div>
    </section>
  );
}
