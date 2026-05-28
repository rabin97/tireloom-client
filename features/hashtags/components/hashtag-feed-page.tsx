"use client";

import Link from "next/link";
import {
  ArrowLeft,
  Hash,
  Loader2,
  MessageSquare,
  Repeat2,
  Share2,
  ThumbsUp,
  TrendingUp,
} from "lucide-react";
import { useCallback, useRef } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { buildHashtagHref, normalizeHashtag } from "@/features/hashtags/utils";
import { HashtagText } from "./hashtag-text";
import { TrendingHashtags } from "./trending-hashtags";
import {
  useGetHashtagFeedQuery,
  useTrackHashtagEventMutation,
} from "@/redux/features/hashtags/hashtagsApi";
import { buildPublicProfileHref } from "@/features/profile/profile-routing";
import type { HashtagFeedPost } from "@/features/hashtags/types";

const FEED_PAGE_SIZE = 10;

function formatCount(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}k`;
  return `${n}`;
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

function PostCard({ post }: { post: HashtagFeedPost }) {
  const profileHref = buildPublicProfileHref(post.actorHandle);

  return (
    <article className="overflow-hidden rounded-sm border border-slate-200/80 bg-white shadow-sm dark:border-white/[0.08] dark:bg-[#0f1a2e]">
      {/* Actor header */}
      <div className="flex items-start gap-3 px-4 pt-4 pb-3">
        <Link href={profileHref} className="shrink-0">
          <Avatar className="size-10 border border-slate-200 dark:border-white/10">
            {post.actorAvatarUrl && (
              <AvatarImage src={post.actorAvatarUrl} alt={post.actorName} />
            )}
            <AvatarFallback className="bg-gradient-to-br from-cyan-300 via-sky-500 to-teal-300 text-sm font-semibold text-slate-950">
              {getInitials(post.actorName)}
            </AvatarFallback>
          </Avatar>
        </Link>
        <div className="min-w-0 flex-1">
          <Link href={profileHref} className="group block">
            <p className="truncate text-sm font-semibold text-slate-900 transition-colors group-hover:text-cyan-700 dark:text-white dark:group-hover:text-cyan-300">
              {post.actorName}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              @{post.actorHandle}
              {post.actorRoleLabel ? ` · ${post.actorRoleLabel}` : ""}
            </p>
          </Link>
        </div>
        <span className="shrink-0 text-xs text-slate-400 dark:text-slate-500">
          {post.timestampLabel}
        </span>
      </div>

      {/* Post body */}
      <div className="px-4 pb-3">
        <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-700 dark:text-slate-200">
          <HashtagText text={post.body} source="feed" />
        </p>
      </div>

      {/* Preview image */}
      {post.previewImageUrl && (
        <div className="px-4 pb-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={post.previewImageUrl}
            alt="Post media"
            className="w-full rounded-xl border border-slate-200/70 object-cover dark:border-white/10"
            style={{ maxHeight: 320 }}
            loading="lazy"
          />
        </div>
      )}

      {/* Hashtag chips */}
      {post.tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5 px-4 pb-3">
          {post.tags.map((tag) => (
            <Link
              key={tag}
              href={buildHashtagHref(tag)}
              className="rounded-full border border-cyan-300/20 bg-cyan-300/10 px-2 py-0.5 text-xs font-semibold text-cyan-700 transition hover:bg-cyan-300/18 dark:border-cyan-300/16 dark:bg-cyan-300/12 dark:text-cyan-300"
            >
              #{tag}
            </Link>
          ))}
        </div>
      )}

      {/* Engagement row */}
      <div className="flex items-center gap-1 border-t border-slate-100/80 px-4 py-2 dark:border-white/[0.05]">
        {[
          { icon: ThumbsUp, count: post.likeCount, label: "likes" },
          { icon: MessageSquare, count: post.commentCount, label: "comments" },
          { icon: Repeat2, count: post.repostCount, label: "reposts" },
          { icon: Share2, count: post.shareCount, label: "shares" },
        ].map(({ icon: Icon, count, label }) => (
          <button
            key={label}
            type="button"
            aria-label={`${count} ${label}`}
            className="inline-flex min-h-9 flex-1 items-center justify-center gap-1.5 rounded-lg px-2 text-xs font-semibold text-slate-500 transition-colors hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/[0.04] dark:hover:text-white"
          >
            <Icon className="size-3.5" />
            <span>{formatCount(count)}</span>
          </button>
        ))}
      </div>
    </article>
  );
}

function FeedSkeleton() {
  return (
    <div className="space-y-4">
      {[1, 2, 3].map((i) => (
        <div
          key={i}
          className="overflow-hidden rounded-sm border border-slate-200/80 bg-white p-4 shadow-sm dark:border-white/[0.08] dark:bg-[#0f1a2e]"
        >
          <div className="flex items-start gap-3">
            <div className="size-10 shrink-0 animate-pulse rounded-full bg-slate-200 dark:bg-white/10" />
            <div className="flex-1 space-y-2">
              <div className="h-3.5 w-32 animate-pulse rounded bg-slate-200 dark:bg-white/10" />
              <div className="h-3 w-24 animate-pulse rounded bg-slate-100 dark:bg-white/[0.06]" />
            </div>
          </div>
          <div className="mt-4 space-y-2">
            <div className="h-3.5 w-full animate-pulse rounded bg-slate-100 dark:bg-white/[0.06]" />
            <div className="h-3.5 w-4/5 animate-pulse rounded bg-slate-100 dark:bg-white/[0.06]" />
            <div className="h-3.5 w-3/5 animate-pulse rounded bg-slate-100 dark:bg-white/[0.06]" />
          </div>
        </div>
      ))}
    </div>
  );
}

type HashtagFeedPageProps = {
  tag: string;
};

export function HashtagFeedPage({ tag }: HashtagFeedPageProps) {
  const normalized = normalizeHashtag(tag);
  const [trackEvent] = useTrackHashtagEventMutation();
  const sentinelRef = useRef<HTMLDivElement>(null);

  const {
    data,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useGetHashtagFeedQuery({ tag: normalized, limit: FEED_PAGE_SIZE });

  const loadMore = useCallback(() => {
    if (!data?.nextCursor || isFetching) return;
    // RTK Query merge handles cursor-based pagination
    void refetch();
  }, [data?.nextCursor, isFetching, refetch]);

  const posts = data?.posts ?? [];
  const totalPosts = data?.totalPosts ?? 0;

  return (
    <main className="app-shell">
      <div className="app-shell-overlay" />
      <div className="app-shell-grid" />

      <div className="relative mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
        {/* Back nav */}
        <Link
          href="/discover"
          className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 transition-colors hover:text-slate-950 dark:text-slate-400 dark:hover:text-white"
        >
          <ArrowLeft className="size-4" />
          Back to Discover
        </Link>

        {/* Hero header */}
        <div className="mb-8 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-white/[0.08] dark:bg-[#0f1a2e]">
          <div className="flex items-start gap-4">
            <div className="flex size-14 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-400 to-teal-500 shadow-lg">
              <Hash className="size-7 text-white" />
            </div>
            <div className="flex-1">
              <h1 className="font-heading text-3xl font-bold tracking-[-0.04em] text-slate-950 dark:text-white">
                #{normalized}
              </h1>
              {!isLoading && (
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  {totalPosts > 0
                    ? `${formatCount(totalPosts)} posts`
                    : "No posts yet — be the first!"}
                </p>
              )}
            </div>
            {data?.trendingScore !== undefined && data.trendingScore > 0 && (
              <div className="flex items-center gap-1.5 rounded-full border border-orange-200/80 bg-orange-50 px-3 py-1.5 dark:border-orange-400/20 dark:bg-orange-400/10">
                <TrendingUp className="size-3.5 text-orange-500 dark:text-orange-400" />
                <span className="text-xs font-semibold text-orange-600 dark:text-orange-400">
                  Trending
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Grid: feed + sidebar */}
        <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
          {/* Feed column */}
          <div className="space-y-4">
            {isLoading ? (
              <FeedSkeleton />
            ) : isError ? (
              <div className="rounded-2xl border border-rose-200/80 bg-rose-50 p-8 text-center dark:border-rose-400/20 dark:bg-rose-400/[0.06]">
                <p className="text-sm font-semibold text-rose-700 dark:text-rose-400">
                  Could not load posts for #{normalized}.
                </p>
                <button
                  type="button"
                  onClick={() => refetch()}
                  className="mt-3 text-sm text-rose-600 underline hover:no-underline dark:text-rose-400"
                >
                  Try again
                </button>
              </div>
            ) : posts.length === 0 ? (
              <div className="rounded-2xl border border-slate-200/80 bg-white p-12 text-center dark:border-white/[0.08] dark:bg-[#0f1a2e]">
                <Hash className="mx-auto mb-3 size-10 text-slate-300 dark:text-slate-600" />
                <h2 className="text-base font-semibold text-slate-700 dark:text-white">
                  No posts yet for #{normalized}
                </h2>
                <p className="mt-1 text-sm text-slate-400 dark:text-slate-500">
                  Be the first to post with this hashtag.
                </p>
              </div>
            ) : (
              <>
                {posts.map((post) => (
                  <PostCard key={post.id} post={post} />
                ))}

                {data?.hasMore && (
                  <div ref={sentinelRef} className="pt-2 text-center">
                    <button
                      type="button"
                      onClick={loadMore}
                      disabled={isFetching}
                      className="inline-flex items-center gap-2 rounded-full border border-slate-200/80 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-60 dark:border-white/10 dark:bg-white/[0.04] dark:text-white dark:hover:bg-white/[0.07]"
                    >
                      {isFetching ? (
                        <>
                          <Loader2 className="size-4 animate-spin" />
                          Loading…
                        </>
                      ) : (
                        "Load more posts"
                      )}
                    </button>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Sidebar */}
          <aside className="space-y-4">
            <TrendingHashtags limit={10} title="Trending Hashtags" />
          </aside>
        </div>
      </div>
    </main>
  );
}
