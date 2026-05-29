"use client";

import {
  BadgeCheck,
  Copy,
  FileStack,
  Globe2,
  Heart,
  MessageSquareMore,
  Repeat2,
  Share2,
  ThumbsUp,
  UsersRound,
  Building2,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import ReactPlayer from "react-player";
import { useEffect, useRef, useState } from "react";
import type { CSSProperties, ReactNode } from "react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import type { SystemRole } from "@/features/auth/types";
import type { DiscoverPost } from "@/features/discover/data";
import {
  buildDiscoverPostShareUrl,
  copyTextToClipboard,
} from "@/features/discover/share";
import { buildPublicProfileHref } from "@/features/profile/profile-routing";
import { cn } from "@/lib/utils";

const toneStyles = {
  cyan: {
    accent: "from-cyan-300 via-sky-500 to-teal-300",
    badge:
      "border-cyan-200 bg-cyan-50 text-cyan-700 dark:border-cyan-300/16 dark:bg-cyan-300/12 dark:text-cyan-50",
  },
  amber: {
    accent: "from-amber-300 via-orange-400 to-yellow-300",
    badge:
      "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-300/16 dark:bg-amber-300/12 dark:text-amber-50",
  },
  emerald: {
    accent: "from-emerald-300 via-teal-400 to-cyan-300",
    badge:
      "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-300/16 dark:bg-emerald-300/12 dark:text-emerald-50",
  },
  violet: {
    accent: "from-violet-300 via-fuchsia-400 to-sky-300",
    badge:
      "border-violet-200 bg-violet-50 text-violet-700 dark:border-violet-300/16 dark:bg-violet-300/12 dark:text-violet-50",
  },
  rose: {
    accent: "from-rose-300 via-orange-300 to-amber-200",
    badge:
      "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-300/16 dark:bg-rose-300/12 dark:text-rose-50",
  },
} as const;

const roleIcons = {
  CREATOR: Sparkles,
  BRAND: Building2,
  AGENCY: UsersRound,
} as const;

function formatCount(value: number) {
  if (value >= 1000) {
    return `${(value / 1000).toFixed(value >= 10000 ? 0 : 1)}k`;
  }

  return `${value}`;
}

function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

function ActorAvatar({
  name,
  avatarUrl,
  isPremium,
  className,
  fallbackClassName,
}: {
  name: string;
  avatarUrl?: string;
  isPremium?: boolean;
  className?: string;
  fallbackClassName?: string;
}) {
  return (
    <Avatar
      isPremium={isPremium}
      className={className}
    >
      {avatarUrl ? (
        <AvatarImage
          src={avatarUrl}
          alt={`${name} profile picture`}
        />
      ) : null}
      <AvatarFallback className={fallbackClassName}>
        {getInitials(name)}
      </AvatarFallback>
    </Avatar>
  );
}

function safeText(value: unknown, fallback: string) {
  return typeof value === "string" && value.trim() ? value.trim() : fallback;
}

function resolveDiscoverRole(role: unknown): SystemRole {
  return role === "BRAND" || role === "AGENCY" || role === "CREATOR"
    ? role
    : "CREATOR";
}

function currentActorTone(role: SystemRole) {
  if (role === "BRAND") {
    return "amber" as const;
  }

  if (role === "AGENCY") {
    return "violet" as const;
  }

  return "cyan" as const;
}

function resolveToneStyle(tone: unknown, role: SystemRole) {
  const normalized = typeof tone === "string" ? tone.toLowerCase() : "";

  if (
    normalized === "cyan" ||
    normalized === "amber" ||
    normalized === "emerald" ||
    normalized === "violet" ||
    normalized === "rose"
  ) {
    return toneStyles[normalized];
  }

  return toneStyles[currentActorTone(role)];
}

function resolvePostEngagement(post: DiscoverPost) {
  return {
    likes: Math.max(0, Math.trunc(post.engagement?.likes ?? 0)),
    comments: Math.max(0, Math.trunc(post.engagement?.comments ?? 0)),
    reposts: Math.max(0, Math.trunc(post.engagement?.reposts ?? 0)),
    shares: Math.max(0, Math.trunc(post.engagement?.shares ?? 0)),
  };
}

function looksLikeVideoUrl(value?: string) {
  return Boolean(value && /\.(mp4|mov|webm|ogg)(\?.*)?$/i.test(value));
}

function looksLikeMediaSource(value?: string) {
  return Boolean(value && /^(https?:\/\/|\/|blob:|data:)/i.test(value));
}

function resolvePhotoImages(post: DiscoverPost) {
  const images = post.mediaImages?.filter(looksLikeMediaSource) ?? [];

  if (images.length) {
    return images;
  }

  return [post.previewImageUrl, post.mediaUrl, post.mediaMeta].filter(
    looksLikeMediaSource,
  ) as string[];
}

function resolveVideoSource(post: DiscoverPost) {
  if (post.mediaUrl && looksLikeMediaSource(post.mediaUrl)) {
    return post.mediaUrl;
  }

  if (
    looksLikeMediaSource(post.mediaMeta) ||
    looksLikeVideoUrl(post.mediaMeta)
  ) {
    return post.mediaMeta;
  }

  return undefined;
}

function resolveDocumentSource(post: DiscoverPost) {
  if (post.mediaUrl && looksLikeMediaSource(post.mediaUrl)) {
    return post.mediaUrl;
  }

  if (post.mediaMeta && looksLikeMediaSource(post.mediaMeta)) {
    return post.mediaMeta;
  }

  return undefined;
}

function parseMediaAspectRatio(value?: string) {
  const normalized = value?.trim().toLowerCase();

  if (!normalized) {
    return null;
  }

  const pair = normalized.match(
    /^(\d+(?:\.\d+)?)\s*(?:\/|:|x)\s*(\d+(?:\.\d+)?)$/,
  );

  if (pair) {
    const width = Number(pair[1]);
    const height = Number(pair[2]);

    return width > 0 && height > 0 ? width / height : null;
  }

  const decimal = Number(normalized);
  return Number.isFinite(decimal) && decimal > 0 ? decimal : null;
}

function normalizeMediaAspectRatio(width: number, height: number) {
  if (!width || !height) {
    return undefined;
  }

  return `${Math.round(width)} / ${Math.round(height)}`;
}

function resolveAspectRatioClass(post: DiscoverPost) {
  const ratio = parseMediaAspectRatio(post.mediaAspectRatio);

  if (ratio && ratio <= 0.68) {
    return "aspect-[9/16]";
  }

  if (ratio && ratio <= 0.9) {
    return "aspect-[4/5]";
  }

  if (ratio && ratio <= 1.15) {
    return "aspect-square";
  }

  return "aspect-[16/9]";
}

function resolveAspectRatioStyle(post: DiscoverPost): CSSProperties | undefined {
  const ratio = parseMediaAspectRatio(post.mediaAspectRatio);

  return ratio ? { aspectRatio: String(ratio) } : undefined;
}

function PublicPostMedia({ post }: { post: DiscoverPost }) {
  const aspectRatioClass = resolveAspectRatioClass(post);
  const aspectRatioStyle = resolveAspectRatioStyle(post);
  const [imageAspectRatios, setImageAspectRatios] = useState<
    Record<string, string>
  >({});

  const resolveImageAspectStyle = (source: string) => {
    const ratio = parseMediaAspectRatio(imageAspectRatios[source]);

    return ratio ? { aspectRatio: String(ratio) } : aspectRatioStyle;
  };

  if (post.mediaKind === "video") {
    const videoSource = resolveVideoSource(post);

    if (!videoSource) {
      return null;
    }

    const videoRatio = parseMediaAspectRatio(post.mediaAspectRatio);
    const isReel = Boolean(videoRatio && videoRatio <= 0.68);

    return (
      <div className={cn("mt-5 flex w-full", isReel ? "justify-center" : "")}>
        <div
          className={cn(
            "overflow-hidden rounded-sm border border-slate-200/80 bg-slate-950 dark:border-white/10",
            isReel ? "w-full max-w-[22rem]" : "w-full",
          )}
        >
          <div
            className={cn("relative w-full", aspectRatioClass)}
            style={aspectRatioStyle}
          >
            <ReactPlayer
              src={videoSource}
              controls
              width="100%"
              height="100%"
              playsInline
              light={false}
              className="discover-react-player absolute inset-0"
            />
          </div>
        </div>
      </div>
    );
  }

  if (post.mediaKind === "document") {
    const documentSource = resolveDocumentSource(post);

    if (!documentSource) {
      return null;
    }

    return (
      <div className="mt-5 overflow-hidden rounded-sm border border-slate-200/80 bg-white dark:border-white/10 dark:bg-slate-950">
        <div className="flex items-center gap-2 border-b border-slate-200/70 px-4 py-3 dark:border-white/10">
          <FileStack className="size-4 text-slate-500 dark:text-slate-400" />
          <p className="truncate text-sm font-semibold text-slate-950 dark:text-white">
            {safeText(post.mediaTitle, "Document")}
          </p>
        </div>
        <iframe
          src={`${documentSource}#toolbar=0&navpanes=0&scrollbar=0&view=FitH`}
          className="h-[34rem] w-full"
          title={safeText(post.mediaTitle, "Post document")}
          loading="lazy"
        />
      </div>
    );
  }

  if (post.mediaKind === "photo") {
    const images = resolvePhotoImages(post);

    if (!images.length) {
      return null;
    }

    return (
      <div
        className={cn(
          "mt-5 grid gap-2",
          images.length > 1 ? "sm:grid-cols-2" : "grid-cols-1",
        )}
      >
        {images.slice(0, 4).map((src, index) => (
          <div
            key={`${src}-${index}`}
            className="overflow-hidden rounded-sm border border-slate-200/80 bg-slate-50 dark:border-white/10 dark:bg-slate-950"
          >
            <div
              className={cn("relative w-full", aspectRatioClass)}
              style={resolveImageAspectStyle(src)}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={src}
                alt={`${safeText(post.mediaTitle, post.title ?? "Post image")} ${index + 1}`}
                className="absolute inset-0 h-full w-full object-contain"
                loading={index === 0 ? "eager" : "lazy"}
                onLoad={(event) => {
                  const ratio = normalizeMediaAspectRatio(
                    event.currentTarget.naturalWidth,
                    event.currentTarget.naturalHeight,
                  );

                  if (!ratio) {
                    return;
                  }

                  setImageAspectRatios((currentRatios) =>
                    currentRatios[src] === ratio
                      ? currentRatios
                      : { ...currentRatios, [src]: ratio },
                  );
                }}
              />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return null;
}

function EngagementPill({ icon, label }: { icon: ReactNode; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/80 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300">
      {icon}
      {label}
    </span>
  );
}

export function PublicDiscoverPostPage({
  post,
  canonicalUrl,
}: {
  post: DiscoverPost;
  canonicalUrl: string;
}) {
  const role = resolveDiscoverRole(post.role);
  const RoleIcon = roleIcons[role];
  const tone = resolveToneStyle(post.tone, role);
  const actorName = safeText(post.actorName, "Tierloom creator");
  const actorProfileHref = buildPublicProfileHref(post.actorHandle);
  const actorAvatarUrl = safeText(post.actorAvatarUrl, "");
  const actorCoverImageUrl = safeText(post.actorCoverImageUrl, "");
  const actorIsPremium = Boolean(post.actorIsPremium);
  const actorRoleLabel = safeText(post.actorRoleLabel, "Creator");
  const timestampLabel = safeText(post.timestampLabel, "Just now");
  const title = safeText(post.title, "Creator post");
  const body = safeText(post.body, "");
  const tags = Array.isArray(post.tags)
    ? post.tags.filter(Boolean).slice(0, 5)
    : [];
  const [copied, setCopied] = useState(false);
  const copiedTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const engagement = resolvePostEngagement(post);

  useEffect(() => {
    return () => {
      if (copiedTimeoutRef.current) {
        clearTimeout(copiedTimeoutRef.current);
      }
    };
  }, []);

  async function handleCopyShareLink() {
    const fallbackOrigin = new URL(canonicalUrl).origin;
    const origin =
      typeof window !== "undefined" ? window.location.origin : fallbackOrigin;
    const shareUrl = buildDiscoverPostShareUrl({
      postId: post.id,
      postSlug: post.slug,
      origin,
    });

    try {
      await copyTextToClipboard(shareUrl);
      setCopied(true);
    } catch {
      return;
    }

    if (copiedTimeoutRef.current) {
      clearTimeout(copiedTimeoutRef.current);
    }

    copiedTimeoutRef.current = setTimeout(() => {
      setCopied(false);
    }, 1800);
  }

  async function handleNativeShare() {
    const shareUrl =
      typeof window !== "undefined"
        ? buildDiscoverPostShareUrl({
            postId: post.id,
            postSlug: post.slug,
            origin: window.location.origin,
          })
        : canonicalUrl;

    if (
      typeof navigator !== "undefined" &&
      typeof navigator.share === "function"
    ) {
      try {
        await navigator.share({
          title,
          text: body || `${actorName} on Tierloom`,
          url: shareUrl,
        });
      } catch {
        return;
      }
      return;
    }

    await handleCopyShareLink();
  }

  return (
    <main className="app-shell">
      <div className="app-shell-overlay" />
      <div className="app-shell-grid" />

      <div className="relative mx-auto flex min-h-screen w-full max-w-3xl flex-col px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-4 flex items-center justify-between gap-3">
          <Button
            asChild
            variant="ghost"
            className="h-9 rounded-full border border-slate-200/80 bg-white px-4 text-sm text-slate-700 shadow-sm hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200 dark:hover:bg-white/[0.08]"
          >
            <Link href="/discover">Open Discover</Link>
          </Button>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="ghost"
              className="h-9 rounded-full border border-slate-200/80 bg-white px-3 text-sm text-slate-700 shadow-sm hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200 dark:hover:bg-white/[0.08]"
              onClick={() => void handleCopyShareLink()}
            >
              <Copy className="size-4" />
              {copied ? "Copied" : "Copy link"}
            </Button>
            <Button
              type="button"
              className="h-9 rounded-full bg-slate-950 px-3 text-sm text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100"
              onClick={() => void handleNativeShare()}
            >
              <Share2 className="size-4" />
              Share
            </Button>
          </div>
        </div>

        <article className="min-w-0 overflow-hidden rounded-sm border border-slate-200/80 bg-white font-sans text-slate-900 shadow-[0_20px_60px_rgba(15,23,42,0.08)] dark:border-white/[0.08] dark:bg-[#0f1a2e] dark:text-slate-100">
          {actorCoverImageUrl ? (
            <Link
              href={actorProfileHref}
              aria-label={`View ${actorName}'s profile cover`}
              className="group/cover relative block h-28 overflow-hidden bg-slate-100 dark:bg-slate-900 sm:h-32"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={actorCoverImageUrl}
                alt=""
                className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover/cover:scale-[1.02]"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/35 via-transparent to-transparent" />
            </Link>
          ) : (
            <div className={cn("h-1.5 bg-gradient-to-r", tone.accent)} />
          )}

          <div className="px-5 py-5 sm:px-6">
            <div className="flex items-start gap-3">
              <Link
                href={actorProfileHref}
                aria-label={`View ${actorName}'s profile`}
                className={cn(
                  "shrink-0 rounded-full transition hover:scale-[1.03] focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500",
                  actorCoverImageUrl &&
                    "-mt-11 ring-4 ring-white dark:ring-[#0f1a2e]",
                )}
              >
                <ActorAvatar
                  name={actorName}
                  avatarUrl={actorAvatarUrl}
                  isPremium={actorIsPremium}
                  className="size-12 bg-white"
                  fallbackClassName={cn(
                    "bg-gradient-to-br text-sm font-semibold text-slate-950",
                    tone.accent,
                  )}
                />
              </Link>

              <div className="min-w-0 flex-1">
                <Link
                  href={actorProfileHref}
                  className="group/profile block min-w-0 rounded-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
                >
                  <div className="flex flex-wrap items-center gap-1.5">
                    <p className="truncate text-[0.98rem] font-semibold leading-5 text-slate-950 transition group-hover/profile:text-sky-600 dark:text-white dark:group-hover/profile:text-sky-300">
                      {actorName}
                    </p>
                    {post.verified ? (
                      <BadgeCheck className="size-4 shrink-0 text-sky-600 dark:text-sky-400" />
                    ) : null}
                  </div>
                  <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[0.78rem] leading-5 text-slate-600 dark:text-slate-300">
                    <RoleIcon className="size-3.5 text-slate-500 dark:text-slate-400" />
                    <span>{actorRoleLabel}</span>
                  </p>
                  <p className="mt-0.5 flex items-center gap-1.5 text-[0.72rem] text-slate-500 dark:text-slate-400">
                    <span>{timestampLabel}</span>
                    <span>•</span>
                    <Globe2 className="size-3" />
                  </p>
                </Link>
              </div>
            </div>

            <div className="mt-4">
              <h1 className="text-xl font-semibold leading-8 text-slate-950 dark:text-white sm:text-2xl">
                <Link
                  href={actorProfileHref}
                  className="rounded-sm transition hover:text-sky-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 dark:hover:text-sky-300"
                >
                  {title}
                </Link>
              </h1>
              {body ? (
                <p className="mt-2 whitespace-pre-wrap text-[0.95rem] leading-7 text-slate-700 dark:text-slate-200">
                  {body}
                </p>
              ) : null}
            </div>

            <PublicPostMedia post={post} />

            <div className="mt-5 flex flex-wrap items-center gap-1.5">
              <span
                className={cn(
                  "max-w-full whitespace-normal break-words rounded-full border px-2.5 py-0.5 text-[0.72rem] font-semibold",
                  tone.badge,
                )}
              >
                {safeText(post.formatLabel, "Post")}
              </span>
              {tags.map((tag) => (
                <span
                  key={`${post.id}-${tag}`}
                  className="max-w-full whitespace-normal break-words rounded-full border border-slate-200/70 bg-slate-50 px-2.5 py-0.5 text-[0.72rem] font-medium text-slate-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 border-t border-slate-200/70 bg-slate-50/70 px-5 py-4 dark:border-white/10 dark:bg-white/[0.03] sm:px-6">
            <EngagementPill
              icon={
                <ThumbsUp className="size-3.5 text-sky-600 dark:text-sky-400" />
              }
              label={`${formatCount(engagement.likes)} likes`}
            />
            <EngagementPill
              icon={
                <MessageSquareMore className="size-3.5 text-slate-500 dark:text-slate-400" />
              }
              label={`${formatCount(engagement.comments)} comments`}
            />
            <EngagementPill
              icon={
                <Repeat2 className="size-3.5 text-emerald-600 dark:text-emerald-400" />
              }
              label={`${formatCount(engagement.reposts)} reposts`}
            />
            <EngagementPill
              icon={
                <Heart className="size-3.5 text-rose-500 dark:text-rose-300" />
              }
              label={`${formatCount(engagement.shares)} shares`}
            />
          </div>
        </article>
      </div>
    </main>
  );
}
