"use client";

import {
  ArrowUpRight,
  FileText,
  Heart,
  Image as ImageIcon,
  MessageSquareMore,
  PlayCircle,
  RefreshCw,
  Repeat2,
  Rss,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useMemo } from "react";

import { Button } from "@/components/ui/button";
import type { DiscoverPost } from "@/features/discover/data";
import { cn } from "@/lib/utils";
import { useGetDiscoverFeedQuery } from "@/redux/features/discover/postsApi";

type ActivitySectionProps = {
  username: string;
  displayName: string;
  showPostAction?: boolean;
};

function normalizeHandle(value: string) {
  return value.trim().replace(/^@/, "").toLowerCase();
}

function formatCount(value: number) {
  if (value >= 1000) {
    return `${(value / 1000).toFixed(value >= 10000 ? 0 : 1)}k`;
  }

  return `${value}`;
}

function postPreviewImage(post: DiscoverPost) {
  return (
    post.previewImageUrl ||
    post.mediaImages?.[0] ||
    (post.mediaKind === "photo" ? post.mediaUrl : undefined)
  );
}

function postBodyPreview(post: DiscoverPost) {
  const text = post.body.trim() || post.mediaTitle.trim() || "Shared a new update.";
  return text.length > 130 ? `${text.slice(0, 127).trimEnd()}...` : text;
}

function MediaIcon({ post }: { post: DiscoverPost }) {
  if (post.mediaKind === "video") {
    return <PlayCircle className="size-4" />;
  }

  if (post.mediaKind === "document") {
    return <FileText className="size-4" />;
  }

  if (post.mediaKind === "photo") {
    return <ImageIcon className="size-4" />;
  }

  return <Rss className="size-4" />;
}

function isPlayableVideoSource(value?: string) {
  return Boolean(value && /\.(mp4|mov|webm|ogg)(\?.*)?$/i.test(value));
}

function ActivityMedia({ post }: { post: DiscoverPost }) {
  const previewImage = postPreviewImage(post);
  const mediaTitle = post.mediaTitle || post.title || "Post media";

  if (post.mediaKind === "video" && isPlayableVideoSource(post.mediaUrl)) {
    return (
      <div className="relative h-full w-full bg-slate-950">
        <video
          src={post.mediaUrl}
          poster={previewImage}
          muted
          playsInline
          preload="metadata"
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent" />
        <div className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-white/90 px-2.5 py-1 text-[0.68rem] font-semibold text-slate-900 shadow-sm">
          <PlayCircle className="size-3.5 text-cyan-600" />
          Video
        </div>
      </div>
    );
  }

  if (previewImage) {
    return (
      <div className="relative h-full w-full bg-slate-100">
        <Image
          src={previewImage}
          alt={mediaTitle}
          fill
          sizes="(min-width: 1024px) 260px, (min-width: 640px) 50vw, 100vw"
          unoptimized
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/55 via-transparent to-transparent" />
        <div className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-white/90 px-2.5 py-1 text-[0.68rem] font-semibold text-slate-900 shadow-sm">
          <MediaIcon post={post} />
          {post.mediaKind === "video"
            ? "Video"
            : post.mediaKind === "document"
              ? "Document"
              : "Image"}
        </div>
      </div>
    );
  }

  if (post.mediaKind === "document") {
    return (
      <div className="flex h-full w-full flex-col justify-between bg-[linear-gradient(135deg,rgba(248,250,252,0.98),rgba(224,242,254,0.92))] p-4 dark:bg-[linear-gradient(135deg,rgba(15,23,42,0.98),rgba(14,116,144,0.35))]">
        <div className="flex size-12 items-center justify-center rounded-xl bg-white text-cyan-600 shadow-sm dark:bg-slate-900">
          <FileText className="size-6" />
        </div>
        <div>
          <p className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-cyan-700 dark:text-cyan-100">
            PDF / Doc
          </p>
          <p className="mt-1 line-clamp-2 text-sm font-semibold text-slate-950 dark:text-white">
            {mediaTitle}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full w-full flex-col justify-between bg-[linear-gradient(135deg,rgba(248,250,252,0.98),rgba(241,245,249,0.94))] p-4 dark:bg-[linear-gradient(135deg,rgba(15,23,42,0.98),rgba(30,41,59,0.92))]">
      <div className="flex size-12 items-center justify-center rounded-xl bg-white text-slate-500 shadow-sm dark:bg-slate-900 dark:text-slate-300">
        <MediaIcon post={post} />
      </div>
      <div>
        <p className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">
          {post.mediaKind === "text" ? "Text" : post.formatLabel || "Post"}
        </p>
        <p className="mt-1 line-clamp-2 text-sm font-semibold text-slate-950 dark:text-white">
          {mediaTitle}
        </p>
      </div>
    </div>
  );
}

function ActivitySkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {[0, 1, 2].map((item) => (
        <div
          key={item}
          className="h-72 animate-pulse rounded-[1.1rem] border border-slate-200/70 bg-white/70 dark:border-slate-800 dark:bg-slate-900/40"
        />
      ))}
    </div>
  );
}

export function ActivitySection({
  username,
  displayName,
  showPostAction = true,
}: ActivitySectionProps) {
  const normalizedUsername = normalizeHandle(username);
  const activityHref = normalizedUsername
    ? `/discover?creator=${encodeURIComponent(normalizedUsername)}`
    : "/discover";
  const {
    data,
    isError,
    isFetching,
    isLoading,
    refetch,
  } = useGetDiscoverFeedQuery({
    creator: normalizedUsername || undefined,
    limit: 12,
  });
  const recentPosts = useMemo(
    () =>
      (data?.posts ?? [])
        .filter((post) => normalizeHandle(post.actorHandle) === normalizedUsername)
        .slice(0, 3),
    [data?.posts, normalizedUsername],
  );

  return (
    <section className="app-deep-card rounded-sm border border-slate-200/60 p-5 shadow-sm dark:border-slate-800 sm:p-6">
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-heading text-2xl font-bold text-slate-900 dark:text-white">
            Activity
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Recent Discover posts from {displayName}.
          </p>
        </div>
        {showPostAction ? (
          <Button
            asChild
            size="sm"
            className="w-fit rounded-full bg-slate-950 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100"
          >
            <Link href="/discover">Post update</Link>
          </Button>
        ) : null}
      </div>

      {isLoading ? (
        <ActivitySkeleton />
      ) : isError ? (
        <div className="rounded-[1.1rem] border border-rose-200 bg-rose-50/80 p-4 text-sm text-rose-700 dark:border-rose-400/20 dark:bg-rose-400/10 dark:text-rose-100">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <span>Activity could not load right now.</span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="w-fit rounded-full bg-white"
              onClick={() => void refetch()}
            >
              <RefreshCw className={cn("size-3.5", isFetching && "animate-spin")} />
              Retry
            </Button>
          </div>
        </div>
      ) : recentPosts.length ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {recentPosts.map((post) => {
            const engagement = post.engagement;

            return (
              <Link
                key={post.id}
                href={`/discover/${encodeURIComponent(post.id)}`}
                className="group flex h-full min-h-72 flex-col overflow-hidden rounded-[1.1rem] border border-slate-200/70 bg-white/90 transition hover:-translate-y-0.5 hover:border-cyan-200 hover:bg-white hover:shadow-md dark:border-slate-800 dark:bg-slate-900/50 dark:hover:border-cyan-400/30"
              >
                <div className="relative aspect-[4/3] overflow-hidden">
                  <ActivityMedia post={post} />
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <div className="flex min-w-0 items-center gap-2 text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-slate-400">
                    <span className="truncate">{post.formatLabel}</span>
                    <span>•</span>
                    <span className="shrink-0">{post.timestampLabel}</span>
                  </div>
                  <h3 className="mt-1 line-clamp-1 text-sm font-semibold text-slate-950 dark:text-white">
                    {post.title || "Creator post"}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs leading-5 text-slate-500 dark:text-slate-400">
                    {postBodyPreview(post)}
                  </p>
                  <div className="mt-auto flex items-center gap-3 pt-4 text-[0.7rem] font-medium text-slate-400">
                    <span className="flex items-center gap-1">
                      <Heart className="size-3" />
                      {formatCount(engagement.likes)}
                    </span>
                    <span className="flex items-center gap-1">
                      <MessageSquareMore className="size-3" />
                      {formatCount(engagement.comments)}
                    </span>
                    <span className="flex items-center gap-1">
                      <Repeat2 className="size-3" />
                      {formatCount(engagement.reposts)}
                    </span>
                    <ArrowUpRight className="ml-auto size-4 text-slate-300 transition group-hover:text-cyan-500" />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      ) : (
        <div className="rounded-[1.1rem] border border-dashed border-slate-200 bg-white/60 p-6 text-center dark:border-slate-800 dark:bg-slate-900/30">
          <Rss className="mx-auto mb-3 size-7 text-slate-300" />
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
            No recent activity yet
          </p>
          <p className="mt-1 text-xs text-slate-500">
            New Discover posts will appear here.
          </p>
        </div>
      )}

      <div className="mt-6 flex justify-center border-t border-slate-200/70 pt-5 dark:border-slate-800">
        <Button
          asChild
          variant="ghost"
          className="rounded-full px-5 text-slate-700 hover:bg-slate-100 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white"
        >
          <Link href={activityHref}>
            View all posts
            <ArrowUpRight className="ml-1 size-4" />
          </Link>
        </Button>
      </div>
    </section>
  );
}
