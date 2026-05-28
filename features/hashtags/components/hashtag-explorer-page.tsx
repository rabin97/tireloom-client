"use client";

import Link from "next/link";
import { Hash, Loader2, Search, TrendingUp, Flame } from "lucide-react";
import { useState } from "react";
import { buildHashtagHref, isValidHashtag, normalizeHashtag } from "@/features/hashtags/utils";
import {
  useGetHashtagSuggestionsQuery,
  useGetTrendingHashtagsQuery,
  useTrackHashtagEventMutation,
} from "@/redux/features/hashtags/hashtagsApi";
import { useDebounce } from "@/features/hashtags/hooks";

function formatCount(n?: number): string | null {
  if (typeof n !== "number") return null;
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}k`;
  return `${n}`;
}

export function HashtagExplorerPage() {
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebounce(query.replace(/^#/, "").trim(), 300);
  const [trackEvent] = useTrackHashtagEventMutation();

  const { data: trending = [], isLoading: trendingLoading } = useGetTrendingHashtagsQuery(
    { limit: 30 },
    { skip: debouncedQuery.length > 0 },
  );

  const { data: suggestions = [], isFetching: searchLoading } = useGetHashtagSuggestionsQuery(
    { q: debouncedQuery, limit: 20 },
    { skip: debouncedQuery.length === 0 },
  );

  const displayItems = debouncedQuery.length > 0 ? suggestions : trending;
  const isLoading = debouncedQuery.length > 0 ? searchLoading : trendingLoading;

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const normalized = normalizeHashtag(query);
    if (isValidHashtag(normalized)) {
      window.location.href = buildHashtagHref(normalized);
    }
  }

  return (
    <main className="app-shell">
      <div className="app-shell-overlay" />
      <div className="app-shell-grid" />

      <div className="relative mx-auto w-full max-w-4xl px-4 py-10 sm:px-6">
        {/* Header */}
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex size-16 items-center justify-center rounded-3xl bg-gradient-to-br from-cyan-400 via-teal-500 to-emerald-500 shadow-lg">
            <TrendingUp className="size-8 text-white" />
          </div>
          <h1 className="font-heading text-4xl font-bold tracking-[-0.05em] text-slate-950 dark:text-white">
            Trending Hashtags
          </h1>
          <p className="mt-2 text-slate-500 dark:text-slate-400">
            Discover what creators are talking about right now.
          </p>
        </div>

        {/* Search */}
        <form onSubmit={handleSearch} className="mb-8">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 size-4.5 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search hashtags… e.g. #ugc"
              className="h-12 w-full rounded-2xl border border-slate-200/80 bg-white pl-11 pr-4 text-sm text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-cyan-400/60 focus:ring-2 focus:ring-cyan-400/20 dark:border-white/10 dark:bg-[#0f1a2e] dark:text-white dark:placeholder:text-slate-500 dark:focus:border-cyan-400/30"
              aria-label="Search hashtags"
            />
            {(isLoading) && (
              <Loader2 className="absolute right-4 top-1/2 size-4 -translate-y-1/2 animate-spin text-slate-400" />
            )}
          </div>
        </form>

        {/* Section label */}
        <div className="mb-4 flex items-center gap-2">
          {debouncedQuery ? (
            <>
              <Search className="size-4 text-slate-400" />
              <span className="text-sm font-semibold text-slate-600 dark:text-slate-300">
                Results for &ldquo;{debouncedQuery}&rdquo;
              </span>
            </>
          ) : (
            <>
              <Flame className="size-4 text-orange-500" />
              <span className="text-sm font-semibold text-slate-600 dark:text-slate-300">
                Trending this week
              </span>
            </>
          )}
        </div>

        {/* Grid */}
        {isLoading ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {Array.from({ length: 12 }).map((_, i) => (
              <div
                key={i}
                className="h-20 animate-pulse rounded-2xl border border-slate-200/80 bg-slate-100 dark:border-white/[0.06] dark:bg-white/[0.04]"
              />
            ))}
          </div>
        ) : displayItems.length === 0 ? (
          <div className="rounded-2xl border border-slate-200/80 bg-white p-10 text-center dark:border-white/[0.08] dark:bg-[#0f1a2e]">
            <Hash className="mx-auto mb-3 size-8 text-slate-300 dark:text-slate-600" />
            <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
              {debouncedQuery ? `No hashtags found for "${debouncedQuery}"` : "No trending tags yet"}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {displayItems.map((item, index) => {
              const velocity = "velocityLabel" in item ? item.velocityLabel : undefined;
              const count = formatCount(item.postCount);
              return (
                <Link
                  key={item.tag}
                  href={buildHashtagHref(item.tag)}
                  onClick={() =>
                    trackEvent({ tag: item.tag, action: "click", source: "trending" }).catch(
                      () => {},
                    )
                  }
                  className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm transition-all hover:border-cyan-300/50 hover:shadow-md dark:border-white/[0.08] dark:bg-[#0f1a2e] dark:hover:border-cyan-400/30"
                >
                  {!debouncedQuery && index < 3 && (
                    <span className="absolute right-3 top-3 rounded-full bg-orange-100 px-1.5 py-0.5 text-[0.6rem] font-bold text-orange-600 dark:bg-orange-400/10 dark:text-orange-400">
                      #{index + 1}
                    </span>
                  )}
                  <div className="mb-2 flex size-8 items-center justify-center rounded-xl bg-cyan-100 dark:bg-cyan-400/10">
                    <Hash className="size-4 text-cyan-600 dark:text-cyan-400" />
                  </div>
                  <p className="truncate text-sm font-bold text-slate-900 transition-colors group-hover:text-cyan-700 dark:text-white dark:group-hover:text-cyan-300">
                    #{item.tag}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-400 dark:text-slate-500">
                    {count ? `${count} posts` : "Hashtag"}
                    {velocity ? (
                      <span className="ml-1 text-orange-500 dark:text-orange-400">↑</span>
                    ) : null}
                  </p>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
