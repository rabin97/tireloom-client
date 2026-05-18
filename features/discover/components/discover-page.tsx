"use client";

import type { JSONContent } from "@tiptap/core";
import {
    AlignLeft,
    ArrowRight,
    Aperture,
    BadgeCheck,
    Building2,
    Copy,
    Edit2,
    FileStack,
    Globe2,
    Image as ImageIcon,
    MapPin,
    Megaphone,
    MessageSquareMore,
    MoreHorizontal,
    PenLine,
    Plus,
    Repeat2,
    Reply,
    Send,
    Share2,
    Sparkles,
    Target,
    ThumbsUp,
    Trash2,
    Upload,
    UsersRound,
    Video,
    X,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    startTransition,
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
    type ReactNode,
} from "react";
import { toast } from "sonner";
import { SharePostDialog } from "./share-post-dialog";

import {
    DiscoverSkeleton,
    FeedSkeleton,
} from "@/components/skeletons/discover-skeleton";
import { Logo } from "@/components/logo";
import {
    richTextJsonFromText,
    richTextHtmlToPlainText,
    TiptapRichTextEditor,
    TiptapRichTextPreview,
} from "@/components/rich-text/tiptap-rich-text";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
    Carousel,
    CarouselContent,
    CarouselItem,
    CarouselNext,
    CarouselPrevious,
    type CarouselApi,
} from "@/components/ui/carousel";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import type { AuthUser, CurrentUser, SystemRole } from "@/features/auth/types";
import { isUserPremium } from "@/features/auth/utils";
import {
    type DiscoverComment,
    type DiscoverPost,
} from "@/features/discover/data";
import { normalizeServerPost } from "@/features/discover/feed";
import {
    buildDiscoverPostShareUrl,
    copyTextToClipboard,
} from "@/features/discover/share";
import { usePostImpressionTracker } from "@/features/discover/use-post-impression-tracker";
import { resolveProfileCoverImageUrl } from "@/features/profile/cover-image";
import { buildPublicProfileHref } from "@/features/profile/profile-routing";
import { cn } from "@/lib/utils";
import { useGetCurrentUserQuery } from "@/redux/features/auth/authApi";
import {
    DISCOVER_FEED_PAGE_SIZE,
    useCreatePostMutation,
    useCreatePresignedUploadMutation,
    useDeletePostMutation,
    useGetDiscoverFeedQuery,
    useGetDiscoverInsightsQuery,
    useGetDiscoverPostQuery,
    useRepostPostMutation,
    useSharePostMutation,
    useTogglePostLikeMutation,
    useTrackPostImpressionsMutation,
    type DiscoverInsightsPayload,
    type DiscoverPostImpressionEvent,
    type DiscoverPostImpressionSource,
    type DiscoverSuggestedPerson,
} from "@/redux/features/discover/postsApi";
import {
    useFollowUserMutation,
    useUnfollowUserMutation,
} from "@/redux/features/social/socialApi";
import { CommentsSection } from "./comments-section";
import { PremiumUpgradeCard } from "./premium-upgrade-card";

export type DiscoverViewer = AuthUser &
    Partial<
        Pick<
            CurrentUser,
            | "creatorProfile"
            | "brandProfile"
            | "agencyProfile"
            | "ownedWorkspaces"
        >
    >;

const toneStyles = {
    cyan: {
        accent: "from-cyan-300 via-sky-500 to-teal-300",
        badge: "border-cyan-300/18 bg-cyan-300/10 text-cyan-700 dark:border-cyan-300/16 dark:bg-cyan-300/12 dark:text-cyan-50",
        media: "border-cyan-200/80 bg-[linear-gradient(180deg,rgba(255,255,255,0.98),rgba(236,254,255,0.92))] dark:border-cyan-300/14 dark:bg-[linear-gradient(180deg,rgba(7,20,38,0.95),rgba(4,11,21,0.98))]",
        soft: "border-cyan-200/70 bg-cyan-50/80 text-cyan-700 dark:border-cyan-300/12 dark:bg-cyan-300/10 dark:text-cyan-50",
    },
    amber: {
        accent: "from-amber-300 via-orange-400 to-yellow-300",
        badge: "border-amber-300/18 bg-amber-300/10 text-amber-700 dark:border-amber-300/16 dark:bg-amber-300/12 dark:text-amber-50",
        media: "border-amber-200/80 bg-[linear-gradient(180deg,rgba(255,255,255,0.98),rgba(255,247,237,0.92))] dark:border-amber-300/14 dark:bg-[linear-gradient(180deg,rgba(33,20,8,0.95),rgba(20,12,4,0.98))]",
        soft: "border-amber-200/70 bg-amber-50/80 text-amber-700 dark:border-amber-300/12 dark:bg-amber-300/10 dark:text-amber-50",
    },
    emerald: {
        accent: "from-emerald-300 via-teal-400 to-cyan-300",
        badge: "border-emerald-300/18 bg-emerald-300/10 text-emerald-700 dark:border-emerald-300/16 dark:bg-emerald-300/12 dark:text-emerald-50",
        media: "border-emerald-200/80 bg-[linear-gradient(180deg,rgba(255,255,255,0.98),rgba(236,253,245,0.92))] dark:border-emerald-300/14 dark:bg-[linear-gradient(180deg,rgba(7,24,17,0.95),rgba(4,13,9,0.98))]",
        soft: "border-emerald-200/70 bg-emerald-50/80 text-emerald-700 dark:border-emerald-300/12 dark:bg-emerald-300/10 dark:text-emerald-50",
    },
    violet: {
        accent: "from-violet-300 via-fuchsia-400 to-sky-300",
        badge: "border-violet-300/18 bg-violet-300/10 text-violet-700 dark:border-violet-300/16 dark:bg-violet-300/12 dark:text-violet-50",
        media: "border-violet-200/80 bg-[linear-gradient(180deg,rgba(255,255,255,0.98),rgba(245,243,255,0.92))] dark:border-violet-300/14 dark:bg-[linear-gradient(180deg,rgba(20,12,34,0.95),rgba(10,6,20,0.98))]",
        soft: "border-violet-200/70 bg-violet-50/80 text-violet-700 dark:border-violet-300/12 dark:bg-violet-300/10 dark:text-violet-50",
    },
    rose: {
        accent: "from-rose-300 via-orange-300 to-amber-200",
        badge: "border-rose-300/18 bg-rose-300/10 text-rose-700 dark:border-rose-300/16 dark:bg-rose-300/12 dark:text-rose-50",
        media: "border-rose-200/80 bg-[linear-gradient(180deg,rgba(255,255,255,0.98),rgba(255,241,242,0.92))] dark:border-rose-300/14 dark:bg-[linear-gradient(180deg,rgba(32,12,22,0.95),rgba(18,6,12,0.98))]",
        soft: "border-rose-200/70 bg-rose-50/80 text-rose-700 dark:border-rose-300/12 dark:bg-rose-300/10 dark:text-rose-50",
    },
} as const;

const INLINE_COMMENT_REPLY_DEPTH_CAP = 3;

const roleChipClasses = {
    CREATOR:
        "border-cyan-300/18 bg-cyan-300/10 text-cyan-700 dark:border-cyan-300/16 dark:bg-cyan-300/12 dark:text-cyan-50",
    BRAND: "border-amber-300/18 bg-amber-300/10 text-amber-700 dark:border-amber-300/16 dark:bg-amber-300/12 dark:text-amber-50",
    AGENCY: "border-violet-300/18 bg-violet-300/10 text-violet-700 dark:border-violet-300/16 dark:bg-violet-300/12 dark:text-violet-50",
} as const;

const roleIcons = {
    CREATOR: Sparkles,
    BRAND: Building2,
    AGENCY: UsersRound,
} as const;

const composerCategories = [
    { id: "brand_collab", label: "Brand Collab", icon: Sparkles },
    { id: "announcement", label: "Announcement", icon: Megaphone },
    { id: "ugc_video", label: "UGC Video", icon: Video },
    { id: "collab_recap", label: "Collab Recap", icon: FileStack },
    { id: "milestone", label: "Milestone", icon: Target },
] as const;

export type ComposerCategoryId = (typeof composerCategories)[number]["id"];

const discoveryModes = [
    { id: "all", label: "All studio" },
    { id: "reels", label: "Reels" },
    { id: "posts", label: "Posts" },
    { id: "brand_ready", label: "Brand-ready" },
] as const;

type DiscoveryModeId = (typeof discoveryModes)[number]["id"];

type ReelMoment = {
    id: string;
    actorName: string;
    actorHandle: string;
    title: string;
    meta: string;
    metric: string;
    accent: keyof typeof toneStyles;
    videoUrl?: string;
    posterUrl?: string;
    href?: string;
};

const fallbackReelMoments: ReelMoment[] = [
    {
        id: "demo-reel-behind-the-brief",
        actorName: "Mira Studio",
        actorHandle: "@mirastudio",
        title: "30-sec skincare hook test",
        meta: "Reel concept",
        metric: "81% watch-through",
        accent: "rose",
    },
    {
        id: "demo-reel-packaging-loop",
        actorName: "Avi Frames",
        actorHandle: "@aviframes",
        title: "Unboxing loop for launch week",
        meta: "UGC reel",
        metric: "12 brand saves",
        accent: "emerald",
    },
    {
        id: "demo-reel-street-style",
        actorName: "Naya Creates",
        actorHandle: "@nayacreates",
        title: "Street-style voiceover cut",
        meta: "Creator reel",
        metric: "4 collab signals",
        accent: "amber",
    },
];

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
    isPremium = false,
    showPremiumMark = true,
    className,
    fallbackClassName,
}: {
    name: string;
    avatarUrl?: string;
    isPremium?: boolean;
    showPremiumMark?: boolean;
    className?: string;
    fallbackClassName?: string;
}) {
    return (
        <Avatar
            className={cn(
                className,
                isPremium &&
                    "border-transparent bg-[conic-gradient(from_210deg,#8f5b12,#f7d67a,#fff4bd,#d39a2d,#8f5b12)] p-[2px] shadow-[0_0_0_1px_rgba(217,160,54,0.35),0_8px_22px_rgba(217,160,54,0.18)] after:border-amber-200/70 dark:after:border-amber-200/60",
            )}
        >
            {avatarUrl ? (
                <AvatarImage
                    src={avatarUrl}
                    alt={`${name} profile picture`}
                />
            ) : null}
            <AvatarFallback
                className={fallbackClassName}
            >
                {getInitials(name)}
            </AvatarFallback>
            {isPremium && showPremiumMark ? <PremiumLogoMark /> : null}
        </Avatar>
    );
}

function PremiumLogoMark() {
    return (
        <span
            aria-label="Premium member"
            title="Premium member"
            className="absolute -right-1 -bottom-1 z-10 inline-flex size-5 items-center justify-center rounded-full border border-amber-200/80 bg-white shadow-[0_2px_8px_rgba(146,92,19,0.32)] ring-2 ring-background dark:bg-slate-950"
        >
            <Logo className="size-3 drop-shadow-[0_1px_2px_rgba(146,92,19,0.45)] [&_path]:fill-amber-500" />
        </span>
    );
}

function currentActorName(user: DiscoverViewer) {
    if (user.systemRole === "BRAND") {
        return (
            user.brandProfile?.companyName ||
            user.ownedWorkspaces?.[0]?.name ||
            `${user.firstName} ${user.lastName}`
        );
    }

    if (user.systemRole === "AGENCY") {
        return (
            user.agencyProfile?.agencyName ||
            user.ownedWorkspaces?.[0]?.name ||
            `${user.firstName} ${user.lastName}`
        );
    }

    return `${user.firstName} ${user.lastName}`;
}

function currentActorTagline(user: DiscoverViewer) {
    if (user.systemRole === "BRAND") {
        return (
            user.brandProfile?.tagline ||
            user.brandProfile?.description ||
            "Brand team shaping creator programs in public."
        );
    }

    if (user.systemRole === "AGENCY") {
        return (
            user.agencyProfile?.tagline ||
            user.agencyProfile?.description ||
            "Agency team packaging creators, briefs, and operator signals."
        );
    }

    return (
        user.creatorProfile?.tagline ||
        user.creatorProfile?.headline ||
        "Creator publishing proof, momentum, and collaboration intent."
    );
}

function currentActorAvatarUrl(user: DiscoverViewer) {
    if (user.systemRole === "BRAND") {
        return user.brandProfile?.logoUrl || user.avatarUrl || undefined;
    }

    if (user.systemRole === "AGENCY") {
        return user.agencyProfile?.logoUrl || user.avatarUrl || undefined;
    }

    const creatorProfile = user.creatorProfile as
        | ({ avatarUrl?: string | null } & NonNullable<
              DiscoverViewer["creatorProfile"]
          >)
        | null
        | undefined;

    return creatorProfile?.avatarUrl || user.avatarUrl || undefined;
}

function currentActorCoverImageUrl(user: DiscoverViewer) {
    if (user.systemRole === "BRAND") {
        return user.brandProfile?.coverImageUrl || user.coverImageUrl;
    }

    if (user.systemRole === "AGENCY") {
        return user.agencyProfile?.coverImageUrl || user.coverImageUrl;
    }

    return user.creatorProfile?.coverImageUrl || user.coverImageUrl;
}

function currentActorLocation(user: DiscoverViewer) {
    if (user.systemRole === "BRAND") {
        return (
            [user.brandProfile?.headquarters, user.brandProfile?.country]
                .filter(Boolean)
                .join(", ") || "Brand workspace"
        );
    }

    if (user.systemRole === "AGENCY") {
        return (
            [user.agencyProfile?.city, user.agencyProfile?.country]
                .filter(Boolean)
                .join(", ") || "Agency workspace"
        );
    }

    return (
        [user.creatorProfile?.city, user.creatorProfile?.country]
            .filter(Boolean)
            .join(", ") || "Creator workspace"
    );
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

function currentActorRoleLabel(role: SystemRole) {
    if (role === "BRAND") {
        return "Brand team";
    }

    if (role === "AGENCY") {
        return "Agency";
    }

    return "Creator";
}

function resolveDiscoverRole(role: unknown): SystemRole {
    return role === "BRAND" || role === "AGENCY" || role === "CREATOR"
        ? role
        : "CREATOR";
}

function resolveDiscoverToneStyle(tone: unknown, role: SystemRole) {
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

function safeText(value: unknown, fallback: string) {
    return typeof value === "string" && value.trim() ? value.trim() : fallback;
}

function resolvePremiumFlag(...values: unknown[]) {
    return values.some((value) => {
        if (typeof value === "boolean") return value;
        if (typeof value === "number") return value === 1;
        if (typeof value === "string") {
            const normalized = value.trim().toLowerCase();
            return normalized === "true" || normalized === "premium";
        }

        return false;
    });
}

function isRecordValue(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null;
}

function safeStringArray(value: unknown) {
    return Array.isArray(value)
        ? value.filter(
              (item): item is string =>
                  typeof item === "string" && Boolean(item.trim()),
          )
        : [];
}

function safeCount(value: unknown) {
    let count = 0;

    if (typeof value === "number" && Number.isFinite(value)) {
        count = value;
    } else if (typeof value === "bigint") {
        count = Number(value);
    } else if (typeof value === "string") {
        const parsed = Number(value);
        count = Number.isFinite(parsed) ? parsed : 0;
    }

    return count > 0 ? Math.trunc(count) : 0;
}

function resolveUserCircleCount(user: DiscoverViewer) {
    const followers = safeCount(user.followerCount ?? user.followersCount);
    const following = safeCount(user.followingCount);

    return followers + following;
}

function resolveUserProfileViews(user: DiscoverViewer) {
    return safeCount(
        user.profileViewState?.totalViews ??
            user.profileViews ??
            user.profileViewCount ??
            user.totalProfileViews,
    );
}

function resolvePostEngagement(
    engagement: DiscoverPost["engagement"] | undefined,
) {
    const legacy = engagement as
        | (DiscoverPost["engagement"] & { backs?: number; echoes?: number })
        | undefined;

    return {
        likes: safeCount(engagement?.likes ?? legacy?.backs),
        comments: safeCount(engagement?.comments),
        reposts: safeCount(engagement?.reposts ?? legacy?.echoes),
        shares: safeCount(engagement?.shares),
        signals: safeCount(engagement?.signals),
    };
}

function resolvePostViewerState(
    viewerState: DiscoverPost["viewerState"] | undefined,
) {
    const legacy = viewerState as
        | (DiscoverPost["viewerState"] & { backed?: boolean; echoed?: boolean })
        | undefined;

    return {
        liked: Boolean(viewerState?.liked ?? legacy?.backed),
        reposted: Boolean(viewerState?.reposted ?? legacy?.echoed),
        following: Boolean(
            viewerState?.following ??
            (viewerState as { isFollowing?: boolean } | undefined)?.isFollowing,
        ),
        signaled: Boolean(viewerState?.signaled),
        saved: Boolean(viewerState?.saved),
        commentsOpen: Boolean(viewerState?.commentsOpen),
    };
}

function getRepostTargetId(post: DiscoverPost) {
    return post.repost?.original?.id || post.id;
}

function normalizeActorHandle(handle: unknown) {
    return typeof handle === "string"
        ? handle.trim().replace(/^@/, "").toLowerCase()
        : "";
}

function isCurrentUserRepost(post: DiscoverPost, user: DiscoverViewer) {
    return Boolean(
        post.repost &&
        normalizeActorHandle(post.actorHandle) ===
            normalizeActorHandle(user.username),
    );
}

function getActorFollowKey(actorId: unknown, actorHandle: unknown) {
    if (typeof actorId === "string" && actorId.trim()) {
        return actorId.trim();
    }

    const handle = normalizeActorHandle(actorHandle);
    return handle || "";
}

function isCurrentUserActor(post: DiscoverPost, user: DiscoverViewer) {
    return Boolean(
        (post.actorId && post.actorId === user.id) ||
        normalizeActorHandle(post.actorHandle) ===
            normalizeActorHandle(user.username),
    );
}

function withDiscoverPostDefaults(post: DiscoverPost): DiscoverPost {
    const role = resolveDiscoverRole(post.role);

    return {
        ...post,
        id: safeText(post.id, safeText(post.actorHandle, "discover-post")),
        actorId:
            typeof post.actorId === "string" && post.actorId.trim()
                ? post.actorId.trim()
                : undefined,
        role,
        actorName: safeText(post.actorName, "Tierloom creator"),
        actorHandle: safeText(post.actorHandle, `@${post.id || "tierloom"}`),
        actorTagline: safeText(
            post.actorTagline,
            "Publishing creator proof in public",
        ),
        actorRoleLabel: safeText(
            post.actorRoleLabel,
            currentActorRoleLabel(role),
        ),
        location: safeText(post.location, "Creator workspace"),
        timestampLabel: safeText(post.timestampLabel, "Just now"),
        formatLabel: safeText(post.formatLabel, "Post"),
        typeLabel: safeText(post.typeLabel, "Creator post"),
        title: safeText(post.title, "Creator post"),
        body: safeText(post.body, "This post is still being prepared."),
        mediaTitle: safeText(
            post.mediaTitle,
            safeText(post.title, "Post preview"),
        ),
        mediaMeta: safeText(post.mediaMeta, ""),
        mediaMetric: safeText(post.mediaMetric, ""),
        highlights: safeStringArray(post.highlights),
        tags: safeStringArray(post.tags),
        signalActionLabel: safeText(post.signalActionLabel, "Save proof"),
        comments: Array.isArray(post.comments) ? post.comments : [],
        engagement: resolvePostEngagement(post.engagement),
        viewerState: resolvePostViewerState(post.viewerState),
    };
}

export function DiscoverStatePage({
    eyebrow,
    title,
    description,
    actions,
}: {
    eyebrow: string;
    title: string;
    description: string;
    actions: ReactNode;
}) {
    return (
        <main className="app-shell">
            <div className="app-shell-overlay" />
            <div className="app-shell-grid" />
            <div className="relative mx-auto flex min-h-screen w-full max-w-6xl items-center px-6 py-12 lg:px-8">
                <div className="grid w-full gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
                    <section className="space-y-6">
                        <div className="inline-flex rounded-full border border-cyan-300/18 bg-cyan-300/10 px-4 py-2 text-sm text-cyan-700 dark:text-cyan-50">
                            {eyebrow}
                        </div>
                        <div className="space-y-4">
                            <h1 className="font-heading max-w-2xl text-5xl font-semibold tracking-[-0.055em] text-slate-950 dark:text-white sm:text-6xl">
                                {title}
                            </h1>
                            <p className="max-w-2xl text-lg leading-8 text-slate-600 dark:text-slate-300">
                                {description}
                            </p>
                        </div>
                        <div className="flex flex-wrap gap-3">{actions}</div>
                    </section>

                    <section className="grid gap-4 rounded-[2.3rem] border border-slate-200/70 bg-white/80 p-5 shadow-[0_40px_120px_rgba(2,6,23,0.35)] backdrop-blur-2xl dark:border-white/10 dark:bg-white/[0.04] sm:grid-cols-2">
                        {[
                            {
                                label: "Feed-first",
                                title: "Posts sit in the center so proof and conversations read like a real network.",
                            },
                            {
                                label: "Profile rail",
                                title: "Your profile stays visible on the left so connection context is always nearby.",
                            },
                            {
                                label: "Right insights",
                                title: "Top creators, brands, and opportunity signals stay scannable on the side.",
                            },
                            {
                                label: "Tierloom actions",
                                title: "Like, comment, repost, share, and proof stay native to the product.",
                            },
                        ].map((item) => (
                            <article
                                key={item.label}
                                className="rounded-[1.7rem] app-deep-card p-5"
                            >
                                <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-cyan-700/80 dark:text-cyan-100/80">
                                    {item.label}
                                </p>
                                <p className="font-heading mt-3 text-2xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
                                    {item.title}
                                </p>
                            </article>
                        ))}
                    </section>
                </div>
            </div>
        </main>
    );
}

function ProfileRail({
    user,
    circleCount,
    profileViewsCount,
    isPremium,
}: {
    user: DiscoverViewer;
    circleCount: number;
    profileViewsCount: number;
    isPremium: boolean;
}) {
    const tone = toneStyles[currentActorTone(user.systemRole)];
    const name = currentActorName(user);
    const location = currentActorLocation(user);
    const roleLabel = currentActorRoleLabel(user.systemRole);
    const bio = currentActorTagline(user);
    const coverImageUrl = resolveProfileCoverImageUrl(
        currentActorCoverImageUrl(user),
    );
    const avatarUrl = currentActorAvatarUrl(user);
    const profileHref = buildPublicProfileHref(user.username);

    return (
        <div className="sticky top-20">
            <section className="group overflow-hidden rounded-[1.5rem] border border-white/70 bg-white/82 shadow-[0_24px_70px_rgba(15,23,42,0.08)] backdrop-blur-xl dark:border-white/[0.08] dark:bg-white/[0.045] dark:shadow-black/20">
                <Link
                    href={profileHref}
                    className="relative block h-24 overflow-hidden"
                >
                    <div
                        className="h-full bg-cover bg-center transition-transform duration-500 group-hover:scale-110"
                        style={{ backgroundImage: `url(${coverImageUrl})` }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-white/90 dark:to-[#101827]/95" />
                </Link>
                <div className="px-4 pb-4">
                    <div className="-mt-8 flex items-end justify-between gap-3">
                        <Link
                            href={profileHref}
                            className="relative z-10 block"
                        >
                            <ActorAvatar
                                name={name}
                                avatarUrl={avatarUrl}
                                isPremium={isPremium}
                                className="size-16 border-[3px] border-white bg-white shadow-md dark:border-[#101827]"
                                fallbackClassName={cn(
                                    "bg-gradient-to-br text-lg font-semibold text-slate-950",
                                    tone.accent,
                                )}
                            />
                        </Link>
                        <span
                            className={cn(
                                "rounded-full border px-2.5 py-0.5 text-[0.65rem] font-semibold uppercase tracking-[0.12em] shadow-sm",
                                roleChipClasses[user.systemRole],
                            )}
                        >
                            {roleLabel}
                        </span>
                    </div>

                    <div className="mt-3 space-y-1">
                        <Link href={profileHref} className="group/name block">
                            <h2 className="text-base font-semibold text-slate-950 transition-colors group-hover/name:text-primary dark:text-white dark:group-hover/name:text-primary">
                                {name}
                            </h2>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                @{user.username}
                            </p>
                        </Link>
                        <p className="line-clamp-2 text-xs leading-5 text-slate-600 dark:text-slate-300">
                            {bio}
                        </p>
                        <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                            <MapPin className="size-3" />
                            <span>{location}</span>
                        </div>
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-2">
                        <div className="px-3 py-2 text-center">
                            <p className="text-[0.68rem] font-medium uppercase tracking-[0.12em] text-slate-400 dark:text-slate-500">
                                Circle
                            </p>
                            <p className="mt-1 rounded-xl bg-cyan-50 px-2 py-1 text-sm font-semibold text-cyan-700 dark:bg-cyan-400/10 dark:text-cyan-100">
                                {formatCount(circleCount)}
                            </p>
                        </div>
                        <div className="px-3 py-2 text-center">
                            <p className="text-[0.68rem] font-medium uppercase tracking-[0.12em] text-slate-400 dark:text-slate-500">
                                Views
                            </p>
                            <p className="mt-1 rounded-xl bg-violet-50 px-2 py-1 text-sm font-semibold text-violet-700 dark:bg-violet-400/10 dark:text-violet-100">
                                {formatCount(profileViewsCount)}
                            </p>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}

export type ComposerMediaType = "image" | "video" | "pdf" | null;
type ComposerConcreteMediaType = Exclude<ComposerMediaType, null>;
export type ComposerUpload = {
    type: ComposerConcreteMediaType;
    file: File;
    preview: string | null;
    aspectRatio?: string;
    width?: number;
    height?: number;
};

function normalizeMediaAspectRatio(width: number, height: number) {
    if (!width || !height) {
        return undefined;
    }

    const ratio = width / height;

    if (ratio <= 0.68) {
        return "9/16";
    }

    if (ratio <= 0.9) {
        return "4/5";
    }

    if (ratio <= 1.15) {
        return "1/1";
    }

    return "16/9";
}

export function readUploadMediaMetrics(
    file: File,
    mediaType: ComposerConcreteMediaType,
    previewUrl: string | null,
): Promise<Pick<ComposerUpload, "aspectRatio" | "width" | "height">> {
    if (mediaType === "pdf" || typeof window === "undefined" || !previewUrl) {
        return Promise.resolve({});
    }

    return new Promise((resolve) => {
        let settled = false;

        function finish(
            metrics: Pick<ComposerUpload, "aspectRatio" | "width" | "height">,
        ) {
            if (settled) {
                return;
            }

            settled = true;
            window.clearTimeout(timeout);
            resolve(metrics);
        }

        const timeout = window.setTimeout(() => finish({}), 1800);

        if (mediaType === "image") {
            const image = new window.Image();

            image.onload = () => {
                const width = image.naturalWidth;
                const height = image.naturalHeight;
                finish({
                    width,
                    height,
                    aspectRatio: normalizeMediaAspectRatio(width, height),
                });
            };
            image.onerror = () => finish({});
            image.src = previewUrl;
            return;
        }

        const video = document.createElement("video");
        video.preload = "metadata";
        video.muted = true;
        video.playsInline = true;
        video.onloadedmetadata = () => {
            const width = video.videoWidth;
            const height = video.videoHeight;
            finish({
                width,
                height,
                aspectRatio: normalizeMediaAspectRatio(width, height),
            });
        };
        video.onerror = () => finish({});
        video.src = previewUrl;
    });
}

export function fallbackComposerAspectRatio(
    categoryId: ComposerCategoryId,
    mediaType: ComposerMediaType,
) {
    if (mediaType === "video" && categoryId === "ugc_video") {
        return "9/16";
    }

    if (mediaType === "image") {
        return "1/1";
    }

    return undefined;
}

export function resolveUploadContentType(
    file: File,
    mediaType: ComposerConcreteMediaType,
) {
    if (file.type) {
        return file.type;
    }

    if (mediaType === "pdf") {
        return "application/pdf";
    }

    if (mediaType === "image") {
        return "image/jpeg";
    }

    return "video/mp4";
}

export function revokeUploadPreview(upload: ComposerUpload | null) {
    if (upload?.preview) {
        URL.revokeObjectURL(upload.preview);
    }
}

export function formatComposerUploadError(error: unknown) {
    if (error instanceof Error) {
        return error.message;
    }

    return "We could not upload this file. Please try again.";
}

export function PostComposerTrigger({
    user,
    isPremium = false,
    open,
    onOpenChange,
    composerTitle,
    composerBody,
    composerMediaType,
    composerUpload,
    isSubmitting,
    submitError,
    onTitleChange,
    onBodyChange,
    onMediaTypeChange,
    onUploadChange,
    onCreatePost,
    onResetDraft,
}: {
    user: DiscoverViewer;
    isPremium?: boolean;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    composerTitle: string;
    composerBody: string;
    composerMediaType: ComposerMediaType;
    composerUpload: ComposerUpload | null;
    isSubmitting: boolean;
    submitError: string | null;
    onTitleChange: (value: string) => void;
    onBodyChange: (value: string, content: JSONContent) => void;
    onMediaTypeChange: (type: ComposerMediaType) => void;
    onUploadChange: (upload: ComposerUpload | null) => void;
    onCreatePost: (categoryId: ComposerCategoryId) => Promise<boolean>;
    onResetDraft: () => void;
}) {
    const tone = toneStyles[currentActorTone(user.systemRole)];
    const name = currentActorName(user);
    const avatarUrl = currentActorAvatarUrl(user);
    const [activeCategoryId, setActiveCategoryId] =
        useState<ComposerCategoryId>("announcement");
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Only treat the upload as active when the type still matches
    const activeMediaUpload =
        composerUpload?.type === composerMediaType ? composerUpload : null;

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            {/* Post composer trigger card */}
            <section className="overflow-hidden rounded-[1.45rem] border border-white/70 bg-white/86 p-4 shadow-[0_18px_55px_rgba(15,23,42,0.08)] backdrop-blur-xl dark:border-white/[0.08] dark:bg-white/[0.045]">
                <div className="flex items-center gap-3">
                    <ActorAvatar
                        name={name}
                        avatarUrl={avatarUrl}
                        isPremium={isPremium}
                        showPremiumMark={false}
                        className="size-10 shrink-0 border border-slate-200 bg-white dark:border-white/10"
                        fallbackClassName={cn(
                            "bg-gradient-to-br text-sm font-semibold text-slate-950",
                            tone.accent,
                        )}
                    />
                    <DialogTrigger asChild>
                        <button
                            type="button"
                            className="h-11 flex-1 rounded-full border border-slate-200/80 bg-slate-50/80 px-4 text-left text-sm font-medium text-slate-400 transition hover:border-cyan-200 hover:bg-white hover:text-slate-500 dark:border-white/[0.09] dark:bg-white/[0.04] dark:text-slate-500 dark:hover:bg-white/[0.07]"
                        >
                            Share a reel, proof post, or brand signal...
                        </button>
                    </DialogTrigger>
                    <DialogTrigger asChild>
                        <Button
                            type="button"
                            size="sm"
                            className="hidden h-10 shrink-0 rounded-full bg-slate-950 px-4 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100 sm:flex"
                        >
                            <Plus className="size-4" />
                            Post
                        </Button>
                    </DialogTrigger>
                </div>

                <div className="mt-3 flex flex-wrap gap-2 border-t border-slate-200/70 pt-3 pb-0.5 dark:border-white/[0.07]">
                    {[
                        {
                            label: "Photo",
                            icon: ImageIcon,
                            mediaType: "image" as ComposerMediaType,
                            categoryId: "collab_recap" as ComposerCategoryId,
                        },
                        {
                            label: "Video",
                            icon: Video,
                            mediaType: "video" as ComposerMediaType,
                            categoryId: "ugc_video" as ComposerCategoryId,
                        },
                        {
                            label: "Document",
                            icon: FileStack,
                            mediaType: "pdf" as ComposerMediaType,
                            categoryId: "collab_recap" as ComposerCategoryId,
                        },
                        {
                            label: "Announcement",
                            icon: Megaphone,
                            mediaType: null as ComposerMediaType,
                            categoryId: "announcement" as ComposerCategoryId,
                        },
                        {
                            label: "UGC",
                            icon: Sparkles,
                            mediaType: "video" as ComposerMediaType,
                            categoryId: "ugc_video" as ComposerCategoryId,
                        },
                    ].map((action) => {
                        const Icon = action.icon;
                        return (
                            <DialogTrigger key={action.label} asChild>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setActiveCategoryId(action.categoryId);
                                        onMediaTypeChange(action.mediaType);
                                    }}
                                    className="flex shrink-0 items-center gap-1.5 rounded-full border border-slate-200/70 bg-white/80 px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-white hover:text-slate-950 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300 dark:hover:bg-white/[0.08] dark:hover:text-white"
                                >
                                    <Icon className="size-3.5" />
                                    {action.label}
                                </button>
                            </DialogTrigger>
                        );
                    })}
                </div>
            </section>

            {/* Post creation modal */}
            <DialogContent className="max-w-2xl h-[680px] flex flex-col gap-0 p-0 overflow-hidden dark:border-white/10 dark:bg-slate-950">
                <DialogHeader className="border-b border-slate-200/50 px-6 py-4 dark:border-white/5 bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm">
                    <div className="flex items-center gap-2.5">
                        <div className="flex size-8 items-center justify-center rounded-lg bg-cyan-500/10 text-cyan-600 dark:bg-cyan-400/10 dark:text-cyan-400">
                            <PenLine className="size-4.5" />
                        </div>
                        <div>
                            <DialogTitle className="text-sm font-bold text-slate-950 dark:text-white">
                                New Post
                            </DialogTitle>
                            <DialogDescription className="text-[0.65rem] font-medium text-slate-500 dark:text-slate-400">
                                Share your thoughts with the community
                            </DialogDescription>
                        </div>
                    </div>
                </DialogHeader>

                <div className="flex-1 overflow-y-auto space-y-3.5 px-5 py-4 scrollbar-hide">
                    {/* Category Selection Row */}
                    <div className="space-y-1.5 pb-1">
                        <p className="text-[0.6rem] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                            Post Category
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                            {composerCategories.map((category) => {
                                const Icon = category.icon;
                                const isActive =
                                    activeCategoryId === category.id;
                                return (
                                    <button
                                        key={category.id}
                                        type="button"
                                        onClick={() =>
                                            setActiveCategoryId(category.id)
                                        }
                                        className={cn(
                                            "flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[0.65rem] font-medium transition-all",
                                            isActive
                                                ? "border-cyan-500/20 bg-cyan-500/10 text-cyan-700 dark:text-cyan-100"
                                                : "border-slate-200/60 bg-white text-slate-500 hover:border-slate-300 hover:text-slate-950 dark:border-white/5 dark:bg-white/[0.03] dark:text-slate-400 dark:hover:text-white",
                                        )}
                                    >
                                        <Icon className="size-3" />
                                        {category.label}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Headline */}
                    <input
                        value={composerTitle}
                        onChange={(event) => onTitleChange(event.target.value)}
                        className="h-10 w-full rounded-xl border border-slate-200/70 bg-slate-50/50 px-4 text-sm font-semibold text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-cyan-500/30 focus:bg-white dark:border-white/10 dark:bg-white/[0.02] dark:text-white dark:focus:border-cyan-400/20 dark:focus:bg-white/[0.04]"
                        placeholder="Headline (optional)"
                    />

                    {/* Editor */}
                    <div className="rounded-xl border border-slate-200/70 bg-slate-50/50 transition-all focus-within:border-cyan-500/30 focus-within:bg-white dark:border-white/10 dark:bg-white/[0.02] dark:focus-within:border-cyan-400/20 dark:focus-within:bg-white/[0.04]">
                        <div className="p-1">
                            <TiptapRichTextEditor
                                value={composerBody}
                                onChange={onBodyChange}
                                placeholder="Share an update, win, collab, or idea..."
                            />
                        </div>
                    </div>

                    {/* Media Type Selection */}
                    <div className="space-y-1.5">
                        <p className="text-[0.6rem] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                            Attach Media
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                            {[
                                {
                                    type: null,
                                    label: "Text only",
                                    icon: AlignLeft,
                                },
                                {
                                    type: "image",
                                    label: "Image",
                                    icon: ImageIcon,
                                },
                                { type: "video", label: "Video", icon: Video },
                                { type: "pdf", label: "PDF", icon: FileStack },
                            ].map(({ type, label, icon: Icon }) => (
                                <button
                                    key={label}
                                    type="button"
                                    onClick={() =>
                                        onMediaTypeChange(
                                            type as ComposerMediaType,
                                        )
                                    }
                                    className={cn(
                                        "flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[0.65rem] font-medium transition-all",
                                        composerMediaType === type
                                            ? "border-cyan-300/30 bg-cyan-300/12 text-cyan-700 dark:border-cyan-400/30 dark:bg-cyan-400/10 dark:text-cyan-100"
                                            : "border-slate-200/70 bg-white/84 text-slate-500 hover:bg-white hover:text-slate-950 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300 dark:hover:bg-white/[0.08] dark:hover:text-white",
                                    )}
                                >
                                    <Icon className="size-3" />
                                    {label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Media Upload Section */}
                    {composerMediaType !== null && (
                        <div className="space-y-3 border-t border-slate-100 pt-3 dark:border-white/5">
                            <div>
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    className="sr-only"
                                    accept={
                                        composerMediaType === "image"
                                            ? "image/*"
                                            : composerMediaType === "video"
                                              ? "video/*"
                                              : "application/pdf"
                                    }
                                    onChange={async (e) => {
                                        const input = e.currentTarget;
                                        const file = input.files?.[0];
                                        if (file) {
                                            if (composerMediaType === null) {
                                                return;
                                            }

                                            const preview =
                                                URL.createObjectURL(file);
                                            const metrics =
                                                await readUploadMediaMetrics(
                                                    file,
                                                    composerMediaType,
                                                    preview,
                                                );

                                            onUploadChange({
                                                type: composerMediaType,
                                                file,
                                                preview,
                                                ...metrics,
                                            });
                                        }
                                        input.value = "";
                                    }}
                                />

                                {activeMediaUpload ? (
                                    <div className="flex items-center gap-3 rounded-xl border border-slate-200/70 bg-slate-100/90 p-3 dark:border-white/10 dark:bg-white/4">
                                        {composerMediaType === "image" &&
                                        activeMediaUpload.preview ? (
                                            // eslint-disable-next-line @next/next/no-img-element
                                            <img
                                                src={activeMediaUpload.preview}
                                                alt="Preview"
                                                className="size-14 shrink-0 rounded-lg object-cover"
                                            />
                                        ) : (
                                            <div className="flex size-14 shrink-0 items-center justify-center rounded-lg bg-slate-200/70 dark:bg-white/10">
                                                {composerMediaType ===
                                                "video" ? (
                                                    <Video className="size-6 text-slate-500 dark:text-slate-400" />
                                                ) : (
                                                    <FileStack className="size-6 text-slate-500 dark:text-slate-400" />
                                                )}
                                            </div>
                                        )}
                                        <div className="min-w-0 flex-1">
                                            <p className="truncate text-sm font-medium text-slate-950 dark:text-white">
                                                {activeMediaUpload.file.name}
                                            </p>
                                            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                                                {activeMediaUpload.aspectRatio
                                                    ? `${activeMediaUpload.aspectRatio} · `
                                                    : ""}
                                                {(
                                                    activeMediaUpload.file
                                                        .size /
                                                    1024 /
                                                    1024
                                                ).toFixed(2)}{" "}
                                                MB
                                            </p>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => onUploadChange(null)}
                                            className="shrink-0 rounded-full p-1 text-slate-400 transition hover:bg-slate-200/70 hover:text-slate-950 dark:hover:bg-white/10 dark:hover:text-white"
                                        >
                                            <X className="size-4" />
                                        </button>
                                    </div>
                                ) : (
                                    <button
                                        type="button"
                                        onClick={() =>
                                            fileInputRef.current?.click()
                                        }
                                        className="flex w-full flex-col items-center gap-2 rounded-xl border border-dashed border-slate-300/80 bg-slate-50/80 px-4 py-6 text-center transition hover:border-cyan-300/60 hover:bg-cyan-50/40 dark:border-white/10 dark:bg-white/[0.02] dark:hover:border-cyan-400/30 dark:hover:bg-cyan-400/[0.04]"
                                    >
                                        <Upload className="size-5 text-slate-400 dark:text-slate-500" />
                                        <span className="text-sm font-medium text-slate-600 dark:text-slate-300">
                                            {composerMediaType === "image"
                                                ? "Upload an image"
                                                : composerMediaType === "video"
                                                  ? "Upload a video"
                                                  : "Upload a PDF"}
                                        </span>
                                        <span className="text-xs text-slate-400 dark:text-slate-500">
                                            {composerMediaType === "image"
                                                ? "PNG, JPG, GIF, WebP"
                                                : composerMediaType === "video"
                                                  ? "MP4, MOV, WebM"
                                                  : "PDF files only"}
                                        </span>
                                    </button>
                                )}
                            </div>
                        </div>
                    )}

                    {submitError ? (
                        <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:border-rose-400/20 dark:bg-rose-400/10 dark:text-rose-100">
                            {submitError}
                        </p>
                    ) : null}
                </div>

                <DialogFooter className="border-t border-slate-200/60 px-6 pb-5 pt-4 dark:border-white/10">
                    <Button
                        type="button"
                        variant="ghost"
                        className="rounded-full border border-slate-200/70 text-slate-600 hover:bg-slate-100 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/[0.06]"
                        onClick={onResetDraft}
                    >
                        Reset
                    </Button>
                    <Button
                        type="button"
                        className="rounded-full bg-slate-950 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100"
                        disabled={isSubmitting}
                        onClick={async () => {
                            const created =
                                await onCreatePost(activeCategoryId);
                            if (created) {
                                onOpenChange(false);
                            }
                        }}
                    >
                        {isSubmitting ? "Uploading..." : "Post to Discover"}
                        <ArrowRight className="size-4" />
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

function looksLikeVideoUrl(value?: string) {
    if (!value) {
        return false;
    }

    return /\.(mp4|mov|webm|ogg)(\?.*)?$/i.test(value);
}

function looksLikeMediaSource(value?: string) {
    if (!value) {
        return false;
    }

    return /^(https?:\/\/|\/|blob:|data:)/i.test(value);
}

function resolvePhotoSource(post: DiscoverPost) {
    const source = [post.previewImageUrl, post.mediaUrl, post.mediaMeta].find(
        (value) => looksLikeMediaSource(value),
    );

    return source;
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

type MediaPresentation = "reel" | "portrait" | "square" | "landscape";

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

function resolveMediaPresentation(post: DiscoverPost): MediaPresentation {
    const ratio = parseMediaAspectRatio(post.mediaAspectRatio);

    if (ratio) {
        if (ratio <= 0.68) {
            return "reel";
        }

        if (ratio <= 0.9) {
            return "portrait";
        }

        if (ratio <= 1.15) {
            return "square";
        }

        return "landscape";
    }

    const mediaContext = [
        post.formatLabel,
        post.typeLabel,
        post.mediaTitle,
        post.mediaMeta,
    ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

    if (
        post.mediaKind === "video" &&
        /\b(reel|short|ugc|story|tiktok|portrait|vertical)\b/.test(mediaContext)
    ) {
        return "reel";
    }

    if (post.mediaKind === "photo") {
        return "square";
    }

    return "landscape";
}

function isReelPost(post: DiscoverPost) {
    return (
        post.mediaKind === "video" &&
        (resolveMediaPresentation(post) === "reel" ||
            /\b(reel|short|ugc|story|tiktok|vertical)\b/i.test(
                [
                    post.formatLabel,
                    post.typeLabel,
                    post.mediaTitle,
                    post.mediaMeta,
                    post.body,
                ]
                    .filter(Boolean)
                    .join(" "),
            ))
    );
}

function isBrandReadyPost(post: DiscoverPost) {
    const role = resolveDiscoverRole(post.role);
    const content = [
        post.formatLabel,
        post.typeLabel,
        post.title,
        post.body,
        ...safeStringArray(post.tags),
    ]
        .join(" ")
        .toLowerCase();

    return (
        role === "BRAND" ||
        content.includes("brand") ||
        content.includes("collab") ||
        content.includes("brief") ||
        content.includes("ugc") ||
        content.includes("campaign")
    );
}

function postMatchesDiscoveryMode(post: DiscoverPost, mode: DiscoveryModeId) {
    if (mode === "reels") {
        return isReelPost(post);
    }

    if (mode === "posts") {
        return !isReelPost(post);
    }

    if (mode === "brand_ready") {
        return isBrandReadyPost(post);
    }

    return true;
}

function resolveToneKey(post: DiscoverPost): keyof typeof toneStyles {
    const role = resolveDiscoverRole(post.role);
    const tone = typeof post.tone === "string" ? post.tone.toLowerCase() : "";

    if (
        tone === "cyan" ||
        tone === "amber" ||
        tone === "emerald" ||
        tone === "violet" ||
        tone === "rose"
    ) {
        return tone;
    }

    return currentActorTone(role);
}

function buildReelMoments(posts: DiscoverPost[]): ReelMoment[] {
    const liveReels = posts.filter(isReelPost).slice(0, 5).map((post) => ({
        id: post.id,
        actorName: safeText(post.actorName, "Tierloom creator"),
        actorHandle: safeText(post.actorHandle, "@tierloom"),
        title: safeText(post.mediaTitle || post.title, "Creator reel"),
        meta: safeText(post.formatLabel, "Reel"),
        metric:
            safeText(post.mediaMetric, "") ||
            `${formatCount(resolvePostEngagement(post.engagement).likes)} reactions`,
        accent: resolveToneKey(post),
        videoUrl: resolveVideoSource(post),
        posterUrl: post.previewImageUrl,
        href: `/discover/${encodeURIComponent(post.id)}`,
    }));

    return [...liveReels, ...fallbackReelMoments].slice(0, 6);
}

function resolveAspectRatioClass(post: DiscoverPost) {
    const presentation = resolveMediaPresentation(post);

    if (presentation === "reel") {
        return "aspect-[9/16]";
    }

    if (presentation === "portrait") {
        return "aspect-[4/5]";
    }

    if (presentation === "square") {
        return "aspect-square";
    }

    return "aspect-[16/9]";
}

function resolveMediaFrameClass(post: DiscoverPost) {
    const presentation = resolveMediaPresentation(post);

    if (presentation === "reel") {
        return "mx-auto w-full max-w-[22rem] sm:max-w-[24rem]";
    }

    if (presentation === "portrait") {
        return "mx-auto w-full max-w-[30rem]";
    }

    if (presentation === "square") {
        return "mx-auto w-full max-w-[36rem]";
    }

    return "w-full";
}

function resolveImageObjectClass(post: DiscoverPost) {
    const presentation = resolveMediaPresentation(post);

    return presentation === "landscape" ? "object-contain" : "object-cover";
}

function PdfPageCarousel({
    documentUrl,
    post,
}: {
    documentUrl: string;
    post: DiscoverPost;
}) {
    const [api, setApi] = useState<CarouselApi>();
    const [currentPage, setCurrentPage] = useState(1);
    const pageCount = Math.max(
        post.documentPageCount ??
            (documentUrl.includes("multi-page.pdf") ? 4 : 1),
        1,
    );

    useEffect(() => {
        if (!api) {
            return;
        }

        const syncCurrentPage = () => {
            setCurrentPage(api.selectedScrollSnap() + 1);
        };

        syncCurrentPage();
        api.on("select", syncCurrentPage);
        api.on("reInit", syncCurrentPage);

        return () => {
            api.off("select", syncCurrentPage);
            api.off("reInit", syncCurrentPage);
        };
    }, [api]);

    return (
        <Carousel
            setApi={setApi}
            opts={{ align: "start", loop: false }}
            className="mx-auto w-full max-w-[38rem] rounded-xl border border-slate-200/70 bg-white p-3 dark:border-white/10 dark:bg-slate-950"
        >
            <div className="mb-3 flex items-center justify-between gap-3 px-1">
                <div className="flex items-center gap-2">
                    <div className="rounded-full border border-slate-200/70 bg-slate-50 p-2 text-slate-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300">
                        <FileStack className="size-4" />
                    </div>
                    <div>
                        <p className="text-sm font-semibold text-slate-950 dark:text-white">
                            {post.mediaTitle}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                            Page {currentPage} of {pageCount}
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <CarouselPrevious
                        className="static translate-y-0"
                        variant="outline"
                        size="icon-sm"
                    />
                    <CarouselNext
                        className="static translate-y-0"
                        variant="outline"
                        size="icon-sm"
                    />
                </div>
            </div>

            <CarouselContent className="-ml-0">
                {Array.from({ length: pageCount }, (_, index) => {
                    const page = index + 1;
                    const pageUrl = `${documentUrl}#page=${page}&toolbar=0&navpanes=0&scrollbar=0&view=FitH`;

                    return (
                        <CarouselItem key={page} className="pl-0">
                            <div className="overflow-hidden rounded-[1rem] border border-slate-200/70 bg-white dark:border-white/10 dark:bg-slate-950">
                                <iframe
                                    src={pageUrl}
                                    className="h-[32rem] max-h-[70vh] w-full"
                                    title={`${post.mediaTitle} page ${page}`}
                                    loading="lazy"
                                />
                            </div>
                        </CarouselItem>
                    );
                })}
            </CarouselContent>
        </Carousel>
    );
}

function resolvePostImages(post: DiscoverPost): string[] {
    if (post.mediaImages?.length) {
        return post.mediaImages;
    }

    const single = resolvePhotoSource(post);
    return single ? [single] : [];
}

function ImageCarousel({
    images,
    alt,
    aspectClass,
    frameClassName,
    imageClassName,
}: {
    images: string[];
    alt: string;
    aspectClass: string;
    frameClassName?: string;
    imageClassName?: string;
}) {
    const [api, setApi] = useState<CarouselApi>();
    const [current, setCurrent] = useState(1);

    useEffect(() => {
        if (!api) return;
        const sync = () => setCurrent(api.selectedScrollSnap() + 1);
        sync();
        api.on("select", sync);
        api.on("reInit", sync);
        return () => {
            api.off("select", sync);
            api.off("reInit", sync);
        };
    }, [api]);

    if (images.length === 1) {
        return (
            <div
                className={cn(
                    "overflow-hidden rounded-xl border border-slate-200/70 bg-slate-50 dark:border-white/10 dark:bg-slate-950",
                    frameClassName,
                )}
            >
                <div className={cn("relative w-full", aspectClass)}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                        src={images[0]}
                        alt={alt}
                        className={cn(
                            "absolute inset-0 h-full w-full",
                            imageClassName,
                        )}
                        loading="lazy"
                    />
                </div>
            </div>
        );
    }

    return (
        <Carousel
            setApi={setApi}
            opts={{ align: "start", loop: false }}
            className={cn(
                "relative overflow-hidden rounded-xl border border-slate-200/70 bg-slate-50 dark:border-white/10 dark:bg-slate-950",
                frameClassName,
            )}
        >
            <CarouselContent className="-ml-0">
                {images.map((src, index) => (
                    <CarouselItem key={`${src}-${index}`} className="pl-0">
                        <div className={cn("relative w-full", aspectClass)}>
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                                src={src}
                                alt={`${alt} ${index + 1}`}
                                className={cn(
                                    "absolute inset-0 h-full w-full",
                                    imageClassName,
                                )}
                                loading="lazy"
                            />
                        </div>
                    </CarouselItem>
                ))}
            </CarouselContent>
            <CarouselPrevious
                className="left-2 size-8 cursor-pointer border border-slate-200/70 bg-white/90 text-slate-700 hover:bg-white dark:border-white/10 dark:bg-slate-950/80 dark:text-slate-200"
                variant="outline"
                size="icon-sm"
            />
            <CarouselNext
                className="right-2 size-8 cursor-pointer border border-slate-200/70 bg-white/90 text-slate-700 hover:bg-white dark:border-white/10 dark:bg-slate-950/80 dark:text-slate-200"
                variant="outline"
                size="icon-sm"
            />
            <div className="pointer-events-none absolute bottom-2 right-2 rounded-full bg-slate-950/70 px-2 py-0.5 text-[0.7rem] font-medium text-white">
                {current} / {images.length}
            </div>
        </Carousel>
    );
}

function PostMediaSurface({ post }: { post: DiscoverPost }) {
    const videoSource = resolveVideoSource(post);
    const documentSource = resolveDocumentSource(post);
    const [detectedVideo, setDetectedVideo] = useState<{
        postId: string;
        source?: string;
        aspectRatio: string;
    } | null>(null);
    const detectedVideoAspectRatio =
        detectedVideo?.postId === post.id &&
        detectedVideo.source === videoSource
            ? detectedVideo.aspectRatio
            : null;
    const displayPost = detectedVideoAspectRatio
        ? { ...post, mediaAspectRatio: detectedVideoAspectRatio }
        : post;
    const aspectRatioClass = resolveAspectRatioClass(displayPost);
    const frameClassName = resolveMediaFrameClass(displayPost);

    if (post.mediaKind === "video") {
        if (!videoSource) return null;
        const isReel = resolveMediaPresentation(displayPost) === "reel";
        return (
            <div className={frameClassName}>
                <div
                    className={cn(
                        "overflow-hidden border border-slate-200/70 bg-slate-950 shadow-[0_18px_40px_rgba(15,23,42,0.12)] dark:border-white/10",
                        isReel
                            ? "rounded-[1.8rem] ring-8 ring-slate-950/[0.03] dark:ring-white/[0.04]"
                            : "rounded-xl",
                        aspectRatioClass,
                    )}
                >
                    <div className="relative h-full w-full">
                        <video
                            src={videoSource}
                            controls
                            playsInline
                            preload="metadata"
                            poster={post.previewImageUrl}
                            className="absolute inset-0 h-full w-full bg-slate-950 object-contain"
                            onLoadedMetadata={(event) => {
                                const video = event.currentTarget;
                                const aspectRatio = normalizeMediaAspectRatio(
                                    video.videoWidth,
                                    video.videoHeight,
                                );

                                if (aspectRatio) {
                                    setDetectedVideo({
                                        postId: post.id,
                                        source: videoSource,
                                        aspectRatio,
                                    });
                                }
                            }}
                        />
                        {isReel ? (
                            <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/80 via-slate-950/18 to-transparent p-4">
                                <div className="flex items-end justify-between gap-3 text-white">
                                    <div className="min-w-0">
                                        <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-cyan-100">
                                            Reel preview
                                        </p>
                                        <p className="mt-1 line-clamp-1 text-sm font-semibold">
                                            {post.mediaTitle}
                                        </p>
                                    </div>
                                    {post.durationLabel ? (
                                        <span className="rounded-full bg-white/18 px-2 py-1 text-[0.68rem] font-semibold backdrop-blur">
                                            {post.durationLabel}
                                        </span>
                                    ) : null}
                                </div>
                            </div>
                        ) : null}
                    </div>
                </div>
            </div>
        );
    }

    if (post.mediaKind === "document") {
        if (!documentSource) return null;
        return <PdfPageCarousel documentUrl={documentSource} post={post} />;
    }

    if (post.mediaKind === "photo") {
        const images = resolvePostImages(post);
        if (!images.length) return null;
        return (
            <ImageCarousel
                images={images}
                alt={post.mediaTitle}
                aspectClass={aspectRatioClass}
                frameClassName={frameClassName}
                imageClassName={resolveImageObjectClass(displayPost)}
            />
        );
    }

    // research / text / announcement render nothing — title + description carry the card
    return null;
}

function FeedActionButton({
    label,
    icon,
    active = false,
    activeColor,
    disabled = false,
    onClick,
}: {
    label: string;
    icon: ReactNode;
    active?: boolean;
    /** Tailwind color classes applied to icon + label when active. */
    activeColor?: string;
    disabled?: boolean;
    onClick: () => void;
}) {
    return (
        <button
            type="button"
            onClick={onClick}
            disabled={disabled}
            aria-pressed={active}
            className={cn(
                "group inline-flex min-h-11 flex-col items-center justify-center gap-0.5 px-2 py-1.5 text-[0.78rem] font-semibold transition-all duration-150 motion-safe:active:scale-95",
                active && activeColor
                    ? activeColor
                    : "text-slate-600 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white",
                disabled &&
                    "cursor-default opacity-80 motion-safe:active:scale-100",
            )}
        >
            <span
                className={cn(
                    "inline-flex transition-transform duration-200 motion-safe:group-hover:scale-110 motion-safe:group-active:scale-90",
                    active && "motion-safe:animate-[pop_0.25s_ease-out]",
                )}
            >
                {icon}
            </span>
            <span>{label}</span>
        </button>
    );
}

type InlineCommentItem = DiscoverComment & {
    liked: boolean;
    likeCount: number;
    replies: InlineCommentItem[];
};

function buildInlineCommentItems(
    comments?: DiscoverComment[],
): InlineCommentItem[] {
    const safeComments = Array.isArray(comments) ? comments : [];

    return safeComments.map((comment, index) => ({
        ...comment,
        authorName: safeText(comment.authorName, "Tierloom member"),
        authorHandle: safeText(comment.authorHandle, "@tierloom"),
        authorAvatarUrl: safeText(comment.authorAvatarUrl, "") || undefined,
        authorRoleLabel: safeText(comment.authorRoleLabel, "Member"),
        body: safeText(comment.body, ""),
        timestampLabel: safeText(comment.timestampLabel, "Just now"),
        liked: comment.liked ?? false,
        likeCount:
            comment.likeCount ?? Math.max(0, safeComments.length - index - 1),
        replies: [],
    }));
}

function createLocalInlineComment(
    authorName: string,
    authorHandle: string,
    authorRoleLabel: string,
    body: string,
    authorId: string,
    authorAvatarUrl?: string,
): InlineCommentItem {
    return {
        id:
            typeof crypto !== "undefined" && "randomUUID" in crypto
                ? crypto.randomUUID()
                : `inline-comment-${Date.now()}`,
        authorName,
        authorHandle,
        authorId,
        authorAvatarUrl,
        authorRoleLabel,
        body,
        bodyJson: richTextJsonFromText(body),
        timestampLabel: "Just now",
        liked: false,
        likeCount: 0,
        replies: [],
    };
}

function InlineCommentArea({
    post,
    currentUser,
    currentUserId,
    usesServerComments,
    expanded,
    onExpand,
    onAdjustCommentCount,
    serverReplyTargetId,
    autoFocusServerComposer,
    onServerComposerFocusHandled,
    onServerReplyConsumed,
    onOpenServerComments,
}: {
    post: DiscoverPost;
    currentUser: DiscoverViewer;
    currentUserId: string | null;
    usesServerComments: boolean;
    expanded: boolean;
    onExpand: () => void;
    onAdjustCommentCount: (delta: number) => void;
    serverReplyTargetId: string | null;
    autoFocusServerComposer: boolean;
    onServerComposerFocusHandled: () => void;
    onServerReplyConsumed: () => void;
    onOpenServerComments: (options?: {
        focusComposer?: boolean;
        replyToCommentId?: string | null;
    }) => void;
}) {
    const meName = currentActorName(currentUser);
    const meRoleLabel = currentActorRoleLabel(currentUser.systemRole);
    const meAvatarUrl = currentActorAvatarUrl(currentUser);
    const [draft, setDraft] = useState("");
    const [inlineComments, setInlineComments] = useState<InlineCommentItem[]>(
        () => buildInlineCommentItems(post.comments),
    );
    const visiblePreviewCount = 1;
    const engagement = resolvePostEngagement(post.engagement);
    const fallbackPreviewComments = inlineComments.slice(
        0,
        visiblePreviewCount,
    );
    const visibleComments =
        !usesServerComments && expanded
            ? inlineComments
            : fallbackPreviewComments;
    const hasMore = usesServerComments
        ? engagement.comments > visibleComments.length
        : inlineComments.length > visiblePreviewCount;

    if (expanded && usesServerComments) {
        return (
            <div className="border-t border-slate-200/70 bg-slate-50/60 px-4 py-4 dark:border-white/10 dark:bg-white/[0.03] sm:px-5">
                <CommentsSection
                    postId={post.id}
                    currentUserId={currentUserId}
                    currentUserName={meName}
                    currentUserAvatarUrl={meAvatarUrl}
                    autoFocusComposer={autoFocusServerComposer}
                    initialReplyTargetId={serverReplyTargetId}
                    onComposerAutoFocusHandled={onServerComposerFocusHandled}
                    onReplyTargetConsumed={onServerReplyConsumed}
                    onCommentCreated={() => onAdjustCommentCount(1)}
                    onCommentDeleted={() => onAdjustCommentCount(-1)}
                />
            </div>
        );
    }

    const handleLocalCommentSubmit = () => {
        const trimmed = draft.trim();
        if (!trimmed) {
            return;
        }

        setInlineComments((current) => [
            createLocalInlineComment(
                meName,
                currentUser.username || meName,
                meRoleLabel,
                trimmed,
                currentUserId || "local",
                meAvatarUrl,
            ),
            ...current,
        ]);
        setDraft("");
        onAdjustCommentCount(1);
    };

    return (
        <div className="min-w-0 border-t border-slate-200/70 bg-white px-4 py-3 font-sans text-[0.9rem] text-slate-700 dark:border-white/10 dark:bg-[#0f1a2e] dark:text-slate-200 sm:px-5">
            <div className="flex items-start gap-2.5">
                <ActorAvatar
                    name={meName}
                    avatarUrl={meAvatarUrl}
                    className="size-8 shrink-0 border border-slate-200 dark:border-white/10 sm:size-9"
                    fallbackClassName={cn(
                        "bg-gradient-to-br font-semibold text-slate-950 sm:text-[0.76rem] text-[0.72rem]",
                        toneStyles[currentActorTone(currentUser.systemRole)]
                            .accent,
                    )}
                />

                {usesServerComments ? (
                    <button
                        type="button"
                        onClick={() =>
                            onOpenServerComments({ focusComposer: true })
                        }
                        className="min-h-10 min-w-0 flex-1 rounded-full border border-slate-300/80 bg-slate-50 px-4 py-2 text-left text-[0.9rem] text-slate-500 shadow-[inset_0_1px_0_rgba(255,255,255,0.86)] transition hover:border-primary/40 hover:bg-white hover:text-slate-700 dark:border-white/15 dark:bg-white/[0.04] dark:text-slate-400 dark:hover:bg-white/[0.07] dark:hover:text-slate-200"
                    >
                        Add a comment…
                    </button>
                ) : (
                    <div className="min-w-0 flex-1 rounded-xl border border-slate-200/80 bg-slate-50/70 p-2.5 dark:border-white/10 dark:bg-white/[0.03]">
                        <div>
                            <textarea
                                value={draft}
                                onChange={(event) =>
                                    setDraft(event.target.value)
                                }
                                placeholder="Add a comment…"
                                rows={1}
                                maxLength={2000}
                                className="min-h-10 w-full resize-none rounded-full border border-slate-300/80 bg-white px-4 py-2 text-[0.9rem] leading-6 text-slate-900 shadow-[inset_0_1px_0_rgba(255,255,255,0.8)] placeholder:text-slate-400 focus:border-primary/50 focus:outline-none focus:ring-2 focus:ring-primary/10 dark:border-white/15 dark:bg-white/[0.04] dark:text-white"
                            />
                        </div>
                        <div className="mt-2 flex justify-end">
                            <Button
                                type="button"
                                size="sm"
                                disabled={!draft.trim()}
                                className="h-8 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/85 disabled:bg-primary/12 disabled:text-primary/45 dark:disabled:bg-primary/20 dark:disabled:text-primary"
                                onClick={handleLocalCommentSubmit}
                            >
                                Comment
                            </Button>
                        </div>
                    </div>
                )}
            </div>

            {visibleComments.length ? (
                <ul className="mt-3.5 space-y-3.5">
                    {visibleComments.map((comment) => (
                        <li key={comment.id}>
                            <InlineCommentRow
                                comment={comment}
                                currentUserName={meName}
                                currentUserAvatarUrl={meAvatarUrl}
                                currentUserRoleLabel={meRoleLabel}
                                currentUserId={currentUserId}
                                depth={0}
                                usesServerComments={usesServerComments}
                                onAdjustCommentCount={onAdjustCommentCount}
                                onRequestServerReply={(commentId) =>
                                    onOpenServerComments({
                                        replyToCommentId: commentId,
                                    })
                                }
                            />
                        </li>
                    ))}
                </ul>
            ) : null}

            {hasMore && !expanded ? (
                <button
                    type="button"
                    onClick={onExpand}
                    className="mt-2.5 inline-flex items-center gap-1 text-[0.78rem] font-semibold text-slate-600 transition hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
                >
                    View all comments
                </button>
            ) : null}
        </div>
    );
}

function InlineCommentRow({
    comment,
    currentUserName,
    currentUserId,
    currentUserAvatarUrl,
    currentUserRoleLabel,
    depth,
    usesServerComments,
    onAdjustCommentCount,
    onRequestServerReply,
}: {
    comment: InlineCommentItem;
    currentUserName: string;
    currentUserId: string | null;
    currentUserAvatarUrl?: string;
    currentUserRoleLabel: string;
    depth: number;
    usesServerComments: boolean;
    onAdjustCommentCount: (delta: number) => void;
    onRequestServerReply: (commentId: string) => void;
}) {
    const [expanded, setExpanded] = useState(false);
    const [hasOverflow, setHasOverflow] = useState(false);
    const [liked, setLiked] = useState(comment.liked);
    const [likeCount, setLikeCount] = useState(comment.likeCount);
    const [replyOpen, setReplyOpen] = useState(false);
    const [replyDraft, setReplyDraft] = useState("");
    const [replies, setReplies] = useState<InlineCommentItem[]>(
        comment.replies,
    );
    const [menuOpen, setMenuOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement | null>(null);
    const contentRef = useRef<HTMLDivElement | null>(null);

    // Close menu when clicking outside
    useEffect(() => {
        if (!menuOpen) return;
        const handleClickOutside = (e: MouseEvent) => {
            if (
                menuRef.current &&
                !menuRef.current.contains(e.target as Node)
            ) {
                setMenuOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () =>
            document.removeEventListener("mousedown", handleClickOutside);
    }, [menuOpen]);

    // Measure overflow for truncation
    useEffect(() => {
        const element = contentRef.current;
        if (!element) return;

        const measure = () => {
            if (expanded) {
                setHasOverflow(false);
                return;
            }
            setHasOverflow(element.scrollHeight > element.clientHeight + 1);
        };

        measure();
        const observer = new ResizeObserver(measure);
        observer.observe(element);
        return () => observer.disconnect();
    }, [comment.body, comment.bodyJson, expanded]);

    const isAuthor = currentUserId && comment.authorId === currentUserId;
    const authorName = safeText(comment.authorName, "Tierloom member");
    const authorAvatarUrl = safeText(comment.authorAvatarUrl, "");
    const authorRoleLabel = safeText(comment.authorRoleLabel, "Member");
    const timestampLabel = safeText(comment.timestampLabel, "Just now");
    const canReply = depth < INLINE_COMMENT_REPLY_DEPTH_CAP;

    const handleLocalReply = () => {
        const trimmed = replyDraft.trim();
        if (!trimmed) {
            return;
        }

        setReplies((current) => [
            ...current,
            createLocalInlineComment(
                currentUserName,
                currentUserName, // fallback
                currentUserRoleLabel,
                trimmed,
                "local",
                currentUserAvatarUrl,
            ),
        ]);
        setReplyDraft("");
        setReplyOpen(false);
        onAdjustCommentCount(1);
    };

    return (
        <div className="flex items-start gap-2.5">
            <Link href={buildPublicProfileHref(comment.authorHandle)}>
                <ActorAvatar
                    name={authorName}
                    avatarUrl={authorAvatarUrl || undefined}
                    className="size-8 shrink-0 border border-slate-200 dark:border-white/10 sm:size-9"
                    fallbackClassName={cn(
                        "bg-gradient-to-br font-semibold text-slate-950 sm:text-[0.76rem] text-[0.72rem]",
                        authorRoleLabel.toLowerCase().includes("brand")
                            ? toneStyles.amber.accent
                            : authorRoleLabel.toLowerCase().includes("agency")
                              ? toneStyles.violet.accent
                              : toneStyles.cyan.accent,
                    )}
                />
            </Link>
            <div className="min-w-0 flex-1">
                <div className="rounded-sm bg-slate-100/80 px-3 py-2.5 dark:bg-white/6">
                    <div className="flex items-start justify-between gap-2.5">
                        <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                                <Link
                                    href={buildPublicProfileHref(
                                        comment.authorHandle,
                                    )}
                                    className="truncate text-[0.89rem] font-semibold text-slate-950 hover:underline dark:text-white"
                                >
                                    {authorName}
                                </Link>
                                {authorRoleLabel ? (
                                    <span className="rounded-full bg-white px-1.5 py-0.5 text-[0.66rem] font-medium text-slate-600 ring-1 ring-slate-200/70 dark:bg-white/[0.08] dark:text-slate-300 dark:ring-white/10">
                                        {authorRoleLabel}
                                    </span>
                                ) : null}
                            </div>
                        </div>
                        <span className="shrink-0 pt-0.5 text-[0.74rem] text-slate-500 dark:text-slate-400">
                            {timestampLabel}
                        </span>
                    </div>
                    <div className="mt-1 text-[0.9rem] leading-[1.55] text-slate-800 dark:text-slate-100">
                        <TiptapRichTextPreview
                            content={comment.bodyJson}
                            fallbackHtml={comment.body}
                            contentRef={contentRef}
                            className={cn(
                                "discover-post-body",
                                !expanded && "line-clamp-4",
                            )}
                        />
                    </div>
                    {!expanded && hasOverflow ? (
                        <button
                            type="button"
                            onClick={() => setExpanded(true)}
                            className="mt-0.5 text-[0.76rem] font-medium text-slate-600 underline underline-offset-2 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
                        >
                            ...more
                        </button>
                    ) : null}
                </div>

                <div className="mt-1.5 flex items-center gap-2.5 px-2 text-[0.78rem] font-semibold text-slate-600 dark:text-slate-300">
                    <button
                        type="button"
                        onClick={() => {
                            setLiked((current) => {
                                const next = !current;
                                setLikeCount((count) =>
                                    Math.max(0, count + (next ? 1 : -1)),
                                );
                                return next;
                            });
                        }}
                        className={cn(
                            "transition motion-safe:active:scale-95",
                            liked
                                ? "text-sky-600 dark:text-sky-400"
                                : "hover:text-slate-900 dark:hover:text-white",
                        )}
                        title="Like"
                    >
                        <ThumbsUp className="size-3.5" />
                    </button>
                    {likeCount ? (
                        <span className="text-[0.76rem] font-medium text-slate-400 dark:text-slate-500">
                            {formatCount(likeCount)}
                        </span>
                    ) : null}
                    {canReply ? (
                        <button
                            type="button"
                            onClick={() => {
                                if (usesServerComments) {
                                    onRequestServerReply(comment.id);
                                } else {
                                    setReplyOpen((current) => !current);
                                }
                            }}
                            className="flex items-center gap-1 transition hover:text-slate-900 motion-safe:active:scale-95 dark:hover:text-white"
                            title="Reply"
                        >
                            <Reply className="size-3.5" />
                        </button>
                    ) : null}

                    {isAuthor ? (
                        <div className="relative" ref={menuRef}>
                            <button
                                type="button"
                                onClick={() => setMenuOpen((v) => !v)}
                                className="flex items-center gap-1 transition hover:text-slate-900 dark:hover:text-white"
                                title="More"
                            >
                                <MoreHorizontal className="size-3.5" />
                            </button>
                            {menuOpen && (
                                <div className="absolute left-0 bottom-full z-10 mb-1 min-w-[100px] overflow-hidden rounded-lg border border-slate-200 bg-white shadow-lg dark:border-white/10 dark:bg-slate-900">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            if (usesServerComments) {
                                                onRequestServerReply(
                                                    comment.id,
                                                );
                                            } else {
                                                // Handle local edit if needed
                                            }
                                            setMenuOpen(false);
                                        }}
                                        className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs hover:bg-slate-50 dark:hover:bg-white/5"
                                    >
                                        <Edit2 className="size-3" />
                                        Edit
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setMenuOpen(false);
                                            // Handle local delete if needed
                                            if (!usesServerComments) {
                                                // For local UI demonstration
                                                onAdjustCommentCount(-1);
                                            } else {
                                                onRequestServerReply(
                                                    comment.id,
                                                );
                                            }
                                        }}
                                        className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs text-rose-500 hover:bg-slate-50 dark:hover:bg-white/5"
                                    >
                                        <Trash2 className="size-3" />
                                        Delete
                                    </button>
                                </div>
                            )}
                        </div>
                    ) : null}
                </div>

                {!usesServerComments && canReply && replyOpen ? (
                    <div className="mt-2.5 flex items-start gap-2.5">
                        <ActorAvatar
                            name={currentUserName}
                            avatarUrl={currentUserAvatarUrl}
                            className="size-8 shrink-0 border border-slate-200 dark:border-white/10"
                            fallbackClassName={cn(
                                "bg-gradient-to-br text-[0.7rem] font-semibold text-slate-950",
                                currentUserRoleLabel
                                    .toLowerCase()
                                    .includes("brand")
                                    ? toneStyles.amber.accent
                                    : currentUserRoleLabel
                                            .toLowerCase()
                                            .includes("agency")
                                      ? toneStyles.violet.accent
                                      : toneStyles.cyan.accent,
                            )}
                        />
                        <div className="min-w-0 flex-1 rounded-xl border border-slate-200/80 bg-slate-50/70 p-2.5 dark:border-white/10 dark:bg-white/[0.03]">
                            <div>
                                <textarea
                                    value={replyDraft}
                                    onChange={(event) =>
                                        setReplyDraft(event.target.value)
                                    }
                                    placeholder={`Reply to ${authorName}…`}
                                    rows={1}
                                    maxLength={2000}
                                    className="min-h-10 w-full resize-none rounded-full border border-slate-300/80 bg-white px-4 py-2 text-[0.88rem] leading-6 text-slate-900 shadow-[inset_0_1px_0_rgba(255,255,255,0.8)] placeholder:text-slate-400 focus:border-primary/50 focus:outline-none focus:ring-2 focus:ring-primary/10 dark:border-white/15 dark:bg-white/[0.04] dark:text-white"
                                />
                            </div>
                            <div className="mt-2 flex justify-end gap-2">
                                <div className="flex flex-wrap items-center justify-end gap-2">
                                    <Button
                                        type="button"
                                        size="sm"
                                        variant="ghost"
                                        className="h-8 rounded-full px-3 text-slate-600 hover:bg-slate-100 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-white/[0.08] dark:hover:text-white"
                                        onClick={() => setReplyOpen(false)}
                                    >
                                        Cancel
                                    </Button>
                                    <Button
                                        type="button"
                                        size="sm"
                                        disabled={!replyDraft.trim()}
                                        className="h-8 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/85 disabled:bg-primary/12 disabled:text-primary/45 dark:disabled:bg-primary/20 dark:disabled:text-primary"
                                        onClick={handleLocalReply}
                                    >
                                        Reply
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </div>
                ) : null}

                {replies.length > 0 &&
                depth < INLINE_COMMENT_REPLY_DEPTH_CAP ? (
                    <div className="mt-3 ml-3 space-y-3 border-l border-slate-200/70 pl-4 dark:border-white/10">
                        {replies.map((reply) => (
                            <InlineCommentRow
                                key={reply.id}
                                comment={reply}
                                currentUserName={currentUserName}
                                currentUserAvatarUrl={currentUserAvatarUrl}
                                currentUserRoleLabel={currentUserRoleLabel}
                                usesServerComments={false}
                                depth={depth + 1}
                                onAdjustCommentCount={onAdjustCommentCount}
                                onRequestServerReply={onRequestServerReply}
                                currentUserId={null}
                            />
                        ))}
                    </div>
                ) : null}
            </div>
        </div>
    );
}

export function DiscoverPostCard({
    post,
    isFollowing,
    isFollowPending,
    canFollow,
    isReposted,
    canManage,
    isDeleting,
    currentUser,
    currentUserId,
    onToggleFollow,
    onToggleLike,
    onOpenComments,
    onRepost,
    onShare,
    shareUrl,
    onDelete,
    onAdjustCommentCount,
    onImpressionNode,
}: {
    post: DiscoverPost;
    isFollowing: boolean;
    isFollowPending: boolean;
    canFollow: boolean;
    isReposted: boolean;
    canManage: boolean;
    isDeleting: boolean;
    currentUser: DiscoverViewer;
    currentUserId: string | null;
    onToggleFollow: () => void;
    onToggleLike: () => void;
    onOpenComments: () => void;
    onRepost: () => void;
    onShare: () => Promise<boolean>;
    shareUrl: string;
    onDelete: () => Promise<boolean>;
    onAdjustCommentCount: (delta: number) => void;
    onToggleProof: () => void;
    onImpressionNode?: (
        target: {
            postId: string;
            actorId?: string;
            dataSource?: DiscoverPost["dataSource"];
        },
        node: HTMLElement | null,
    ) => void;
}) {
    const [bodyExpanded, setBodyExpanded] = useState(false);
    const [bodyHasOverflow, setBodyHasOverflow] = useState(false);
    const [serverReplyTargetId, setServerReplyTargetId] = useState<
        string | null
    >(null);
    const [autoFocusServerComposer, setAutoFocusServerComposer] =
        useState(false);
    const [shareCopied, setShareCopied] = useState(false);
    const [isShareOpen, setIsShareOpen] = useState(false);
    const [actionMenuOpen, setActionMenuOpen] = useState(false);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const bodyRef = useRef<HTMLDivElement | null>(null);
    const articleRef = useRef<HTMLElement | null>(null);
    const actionMenuRef = useRef<HTMLDivElement | null>(null);
    const shareCopiedTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(
        null,
    );
    const role = resolveDiscoverRole(post.role);
    const tone = resolveDiscoverToneStyle(post.tone, role);
    const RoleIcon = roleIcons[role];
    const roleChipClass = roleChipClasses[role];
    const actorName = safeText(post.actorName, "Tierloom creator");
    const actorProfileHref = buildPublicProfileHref(post.actorHandle);
    const actorAvatarUrl =
        safeText(post.actorAvatarUrl, "") ||
        (isCurrentUserActor(post, currentUser)
            ? currentActorAvatarUrl(currentUser) || ""
            : "");
    const actorIsPremium = resolvePremiumFlag(
        post.actorIsPremium,
        isCurrentUserActor(post, currentUser) && isUserPremium(currentUser),
    );
    const actorRoleLabel = safeText(
        post.actorRoleLabel,
        currentActorRoleLabel(role),
    );
    const timestampLabel = safeText(post.timestampLabel, "Just now");
    const engagement = resolvePostEngagement(post.engagement);
    const viewerState = resolvePostViewerState(post.viewerState);
    const repostActive = isReposted || viewerState.reposted;
    const usesServerComments = post.dataSource === "server";
    const repostOriginal = post.repost?.original ?? null;
    const isQuoteRepost = post.repost?.kind === "QUOTE";
    const simpleRepostOriginal =
        post.repost && !isQuoteRepost ? repostOriginal : null;
    const repostSourceType =
        repostOriginal?.type === "campaign" ? "campaign" : "post";
    const repostSourceOwner = repostOriginal?.actorName?.trim();
    const repostSourceLabel =
        repostSourceOwner && repostSourceOwner !== actorName
            ? `${repostSourceOwner}'s ${repostSourceType}`
            : `a ${repostSourceType}`;
    const repostContextLabel = post.repost
        ? `${actorName} ${isQuoteRepost ? "quoted" : "reposted"} ${repostSourceLabel}`
        : null;
    const title = simpleRepostOriginal
        ? safeText(simpleRepostOriginal.title, "Original post")
        : safeText(post.title, "Creator post");
    const body = simpleRepostOriginal
        ? safeText(simpleRepostOriginal.body, "")
        : safeText(
              post.body,
              isQuoteRepost ? "" : "This post is still being prepared.",
          );
    const bodyJson = simpleRepostOriginal
        ? simpleRepostOriginal.bodyJson
        : post.bodyJson;
    const mediaPost: DiscoverPost = simpleRepostOriginal?.mediaKind
        ? {
              ...post,
              mediaKind: simpleRepostOriginal.mediaKind,
              mediaTitle: safeText(simpleRepostOriginal.mediaTitle, title),
              mediaMeta: safeText(simpleRepostOriginal.mediaMeta, ""),
              mediaMetric: safeText(simpleRepostOriginal.mediaMetric, ""),
              mediaUrl: simpleRepostOriginal.mediaUrl,
              previewImageUrl: simpleRepostOriginal.previewImageUrl,
              durationLabel: simpleRepostOriginal.durationLabel,
              mediaAspectRatio: simpleRepostOriginal.mediaAspectRatio,
              documentPageCount: simpleRepostOriginal.documentPageCount,
              mediaImages: simpleRepostOriginal.mediaImages,
          }
        : post;

    const handleCommentClick = () => {
        onOpenComments();

        if (usesServerComments) {
            setServerReplyTargetId(null);
            setAutoFocusServerComposer(true);
        }
    };

    const handleOpenServerComments = ({
        focusComposer = false,
        replyToCommentId = null,
    }: {
        focusComposer?: boolean;
        replyToCommentId?: string | null;
    } = {}) => {
        onOpenComments();

        if (replyToCommentId) {
            setServerReplyTargetId(replyToCommentId);
            setAutoFocusServerComposer(false);
            return;
        }

        if (focusComposer) {
            setServerReplyTargetId(null);
            setAutoFocusServerComposer(true);
        }
    };

    const handleShareClick = async () => {
        setIsShareOpen(true);
    };

    const handleCopyLink = async () => {
        const copied = await onShare();

        if (!copied) {
            return;
        }

        setShareCopied(true);

        if (shareCopiedTimeoutRef.current) {
            clearTimeout(shareCopiedTimeoutRef.current);
        }

        shareCopiedTimeoutRef.current = setTimeout(() => {
            setShareCopied(false);
        }, 1800);
    };

    const handleActionShareClick = async () => {
        setActionMenuOpen(false);
        await handleShareClick();
    };

    const handleDeleteClick = () => {
        setActionMenuOpen(false);
        setDeleteDialogOpen(true);
    };

    const handleConfirmDelete = async () => {
        const deleted = await onDelete();

        if (deleted) {
            setDeleteDialogOpen(false);
        }
    };

    const tags = safeStringArray(post.tags);
    const mediaKindLabel = safeText(post.formatLabel, "Post");
    const nicheTag = tags[0];
    const secondaryTags = tags.slice(1, 4);
    const isReel = isReelPost(mediaPost);

    useEffect(() => {
        const element = bodyRef.current;

        if (!element) {
            return;
        }

        const measureOverflow = () => {
            if (bodyExpanded) {
                setBodyHasOverflow(false);
                return;
            }

            setBodyHasOverflow(element.scrollHeight > element.clientHeight + 1);
        };

        measureOverflow();

        if (typeof ResizeObserver === "undefined") {
            window.addEventListener("resize", measureOverflow);

            return () => {
                window.removeEventListener("resize", measureOverflow);
            };
        }

        const resizeObserver = new ResizeObserver(measureOverflow);
        resizeObserver.observe(element);

        return () => {
            resizeObserver.disconnect();
        };
    }, [body, bodyExpanded, bodyJson]);

    useEffect(() => {
        return () => {
            if (shareCopiedTimeoutRef.current) {
                clearTimeout(shareCopiedTimeoutRef.current);
            }
        };
    }, []);

    useEffect(() => {
        if (!actionMenuOpen) {
            return;
        }

        const handlePointerDown = (event: PointerEvent) => {
            const menuNode = actionMenuRef.current;

            if (menuNode?.contains(event.target as Node)) {
                return;
            }

            setActionMenuOpen(false);
        };

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                setActionMenuOpen(false);
            }
        };

        document.addEventListener("pointerdown", handlePointerDown);
        document.addEventListener("keydown", handleKeyDown);

        return () => {
            document.removeEventListener("pointerdown", handlePointerDown);
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, [actionMenuOpen]);

    useEffect(() => {
        onImpressionNode?.(
            {
                postId: post.id,
                actorId: post.actorId,
                dataSource: post.dataSource,
            },
            articleRef.current,
        );

        return () => {
            onImpressionNode?.(
                {
                    postId: post.id,
                    actorId: post.actorId,
                    dataSource: post.dataSource,
                },
                null,
            );
        };
    }, [onImpressionNode, post.actorId, post.dataSource, post.id]);

    return (
        <article
            ref={articleRef}
            className={cn(
                "group/post relative min-w-0 overflow-hidden rounded-[1.55rem] border border-white/70 bg-white/90 font-sans text-slate-900 shadow-[0_24px_70px_rgba(15,23,42,0.09)] backdrop-blur-xl transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_30px_90px_rgba(15,23,42,0.13)] dark:border-white/[0.08] dark:bg-white/[0.045] dark:text-slate-100 dark:shadow-black/20",
                isReel && "border-slate-950/10 dark:border-cyan-300/18",
            )}
        >
            <div
                className={cn(
                    "absolute left-0 top-0 h-full w-1 bg-gradient-to-b opacity-90",
                    tone.accent,
                )}
            />
            {repostContextLabel ? (
                <div className="flex items-center gap-2 border-b border-slate-100 px-5 py-2 text-[0.74rem] font-medium text-slate-500 dark:border-white/[0.06] dark:text-slate-400">
                    <Repeat2 className="size-3.5 shrink-0" />
                    <span className="min-w-0 truncate">
                        {repostContextLabel}
                    </span>
                </div>
            ) : null}

            <div className="flex items-start gap-3 px-5 pt-5">
                <Link
                    href={actorProfileHref}
                    aria-label={`View ${actorName}'s profile`}
                    className={
                        "shrink-0 rounded-full transition hover:scale-[1.03] focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
                    }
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
                    <div className="flex flex-wrap items-start justify-between gap-3 sm:flex-nowrap">
                        <Link
                            href={actorProfileHref}
                            className="group/profile block min-w-0 rounded-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
                        >
                            <div className="flex flex-wrap items-center gap-1.5">
                                <p className="truncate text-[0.95rem] font-semibold leading-5 text-slate-950 transition group-hover/profile:text-sky-600 group-hover/profile:underline  dark:text-white dark:group-hover/profile:text-sky-300">
                                    {actorName}
                                </p>
                                {post.verified ? (
                                    <BadgeCheck className="size-4 shrink-0 text-sky-600 dark:text-sky-400" />
                                ) : null}
                                {/* <span className="text-xs text-slate-500 dark:text-slate-400">
                  • {post.connectionLabel ?? "2nd"}
                </span> */}
                            </div>
                            <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[0.78rem] leading-5 text-slate-600 dark:text-slate-300">
                                <RoleIcon className="size-3.5 text-slate-500 dark:text-slate-400" />
                                <span className="truncate">
                                    {actorRoleLabel}
                                </span>
                                {post.tierLabel ? (
                                    <span
                                        className={cn(
                                            "rounded-full border px-2 py-0.5 text-[0.65rem] font-semibold uppercase tracking-[0.1em]",
                                            roleChipClass,
                                        )}
                                    >
                                        {post.tierLabel}
                                    </span>
                                ) : null}
                            </p>
                            <p className="mt-0.5 flex items-center gap-1.5 text-[0.72rem] text-slate-500 dark:text-slate-400">
                                <span>{timestampLabel}</span>
                                <span>•</span>
                                <Globe2 className="size-3" />
                            </p>
                        </Link>

                        <div className="flex shrink-0 items-center gap-1">
                            {canFollow ? (
                                <Button
                                    type="button"
                                    size="sm"
                                    variant="ghost"
                                    className={cn(
                                        "cursor-pointer rounded-full px-2.5 sm:px-3",
                                        isFollowing
                                            ? "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/[0.08] dark:hover:text-white"
                                            : "text-sky-600 hover:bg-sky-50 hover:text-sky-700 dark:text-sky-400 dark:hover:bg-sky-400/10",
                                    )}
                                    disabled={isFollowPending}
                                    onClick={onToggleFollow}
                                >
                                    {isFollowing ? (
                                        <UsersRound className="size-4" />
                                    ) : (
                                        <Plus className="size-4" />
                                    )}
                                    {isFollowing ? "Following" : "Follow"}
                                </Button>
                            ) : null}

                            {canManage ? (
                                <div ref={actionMenuRef} className="relative">
                                    <Button
                                        type="button"
                                        size="icon-sm"
                                        variant="ghost"
                                        aria-label="Post options"
                                        aria-expanded={actionMenuOpen}
                                        aria-haspopup="menu"
                                        className="cursor-pointer rounded-full text-slate-500 hover:bg-slate-100 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-white/[0.08] dark:hover:text-white"
                                        onClick={() =>
                                            setActionMenuOpen((open) => !open)
                                        }
                                    >
                                        <MoreHorizontal className="size-4" />
                                    </Button>

                                    {actionMenuOpen ? (
                                        <div
                                            role="menu"
                                            className="absolute right-0 top-full z-30 mt-1 w-44 overflow-hidden rounded-sm border border-slate-200/80 bg-white py-1 shadow-xl shadow-slate-950/10 dark:border-white/10 dark:bg-slate-950 dark:shadow-black/30"
                                        >
                                            <button
                                                type="button"
                                                role="menuitem"
                                                className="flex w-full cursor-pointer items-center gap-2 px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-50 hover:text-slate-950 dark:text-slate-200 dark:hover:bg-white/[0.06] dark:hover:text-white"
                                                onClick={() =>
                                                    void handleActionShareClick()
                                                }
                                            >
                                                <Share2 className="size-4" />
                                                {shareCopied
                                                    ? "Copied link"
                                                    : "Share post"}
                                            </button>
                                            <button
                                                type="button"
                                                role="menuitem"
                                                disabled={isDeleting}
                                                className="flex w-full cursor-pointer items-center gap-2 px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-50 hover:text-slate-950 dark:text-slate-200 dark:hover:bg-white/[0.06] dark:hover:text-white"
                                                onClick={handleDeleteClick}
                                            >
                                                <Trash2 className="size-4" />
                                                {isDeleting
                                                    ? "Deleting..."
                                                    : "Delete post"}
                                            </button>
                                        </div>
                                    ) : null}
                                </div>
                            ) : null}
                        </div>
                    </div>
                </div>
            </div>

            <div className="mt-3 px-5">
                {title && (
                    <div className="font-heading text-[1.28rem] font-semibold leading-7 text-slate-950 dark:text-white">
                        {title}
                    </div>
                )}
                {body || bodyJson ? (
                    <div className="mt-1.5 text-[0.9rem] leading-6 text-slate-700 dark:text-slate-200">
                        <TiptapRichTextPreview
                            content={bodyJson}
                            fallbackHtml={body}
                            contentRef={bodyRef}
                            className={cn(
                                "discover-post-body",
                                !bodyExpanded && "line-clamp-3",
                            )}
                        />
                        {!bodyExpanded && bodyHasOverflow ? (
                            <button
                                type="button"
                                onClick={() => setBodyExpanded(true)}
                                className="mt-0.5 cursor-pointer text-[0.82rem] font-medium text-slate-500 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white"
                            >
                                ...more
                            </button>
                        ) : null}
                    </div>
                ) : null}
            </div>

            {mediaPost.mediaKind === "video" ||
            mediaPost.mediaKind === "document" ||
            mediaPost.mediaKind === "photo" ? (
                <div className={cn("mt-4 px-5", isReel && "px-4 sm:px-5")}>
                    <PostMediaSurface post={mediaPost} />
                </div>
            ) : null}

            <div className="mt-3 flex flex-wrap items-center gap-1.5 px-5">
                <span
                    className={cn(
                        "max-w-full whitespace-normal wrap-break-word rounded-full border px-2.5 py-0.5 text-[0.7rem] font-medium",
                        tone.badge,
                    )}
                >
                    {simpleRepostOriginal?.formatLabel ?? mediaKindLabel}
                </span>
                {nicheTag ? (
                    <span
                        className={cn(
                            "max-w-full whitespace-normal wrap-break-word rounded-full border px-2.5 py-0.5 text-[0.7rem] font-medium",
                            tone.soft,
                        )}
                    >
                        {nicheTag}
                    </span>
                ) : null}
                {secondaryTags.map((tag) => (
                    <span
                        key={`${post.id}-${tag}`}
                        className="max-w-full whitespace-normal wrap-break-word rounded-full border border-slate-200/70 bg-slate-50 px-2.5 py-0.5 text-[0.7rem] font-medium text-slate-600 dark:border-white/10 dark:bg-white/4 dark:text-slate-300"
                    >
                        {tag}
                    </span>
                ))}
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 px-5 text-[0.78rem] text-slate-500 dark:text-slate-400">
                <div className="flex items-center gap-1.5">
                    <span className="inline-flex size-4 items-center justify-center rounded-full bg-sky-500 text-white">
                        <ThumbsUp className="size-2.5" />
                    </span>
                    <span>{formatCount(engagement.likes)}</span>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                    {engagement.comments ? (
                        <button
                            type="button"
                            onClick={onOpenComments}
                            className="cursor-pointer hover:text-slate-900 dark:hover:text-white"
                        >
                            {formatCount(engagement.comments)} comments
                        </button>
                    ) : null}
                    {engagement.reposts ? (
                        <span>{formatCount(engagement.reposts)} reposts</span>
                    ) : null}
                </div>
            </div>

            <div className="mt-3 grid grid-cols-4 gap-0.5 border-t border-slate-200/70 bg-slate-50/60 px-1 py-1 dark:border-white/10 dark:bg-white/[0.025]">
                <FeedActionButton
                    label="Like"
                    icon={
                        <ThumbsUp
                            className={cn(
                                "size-4",
                                viewerState.liked && "fill-current",
                            )}
                        />
                    }
                    active={viewerState.liked}
                    activeColor="text-sky-600 dark:text-sky-400"
                    onClick={onToggleLike}
                />
                <FeedActionButton
                    label="Comment"
                    icon={<MessageSquareMore className="size-4" />}
                    onClick={handleCommentClick}
                />
                <FeedActionButton
                    label="Repost"
                    icon={<Repeat2 className="size-4" />}
                    active={repostActive}
                    activeColor="text-emerald-600 dark:text-emerald-400"
                    disabled={repostActive}
                    onClick={onRepost}
                />
                <FeedActionButton
                    label={shareCopied ? "Copied" : "Share"}
                    icon={
                        shareCopied ? (
                            <Copy className="size-4" />
                        ) : (
                            <Send className="size-4" />
                        )
                    }
                    active={shareCopied}
                    activeColor="text-cyan-600 dark:text-cyan-400"
                    onClick={() => void handleShareClick()}
                />
            </div>

            <SharePostDialog
                open={isShareOpen}
                onOpenChange={setIsShareOpen}
                post={post}
                shareUrl={shareUrl}
                onShare={handleCopyLink}
                shareCopied={shareCopied}
                actorName={actorName}
                title={title}
                body={body}
            />

            {canManage ? (
                <Dialog
                    open={deleteDialogOpen}
                    onOpenChange={(open) => {
                        if (!isDeleting) {
                            setDeleteDialogOpen(open);
                        }
                    }}
                >
                    <DialogContent className="max-w-md gap-0 p-0 dark:border-white/10 dark:bg-slate-950">
                        <DialogHeader className="border-b border-slate-200/70 pb-4 dark:border-white/10">
                            <DialogTitle className="text-base">
                                Delete post?
                            </DialogTitle>
                            <DialogDescription>
                                This removes the post from Discover. This action
                                cannot be undone.
                            </DialogDescription>
                        </DialogHeader>
                        <DialogFooter className="border-t border-slate-200/70 dark:border-white/10">
                            <Button
                                type="button"
                                variant="ghost"
                                disabled={isDeleting}
                                onClick={() => setDeleteDialogOpen(false)}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="button"
                                variant="default"
                                disabled={isDeleting}
                                onClick={() => void handleConfirmDelete()}
                            >
                                <Trash2 className="size-4" />
                                {isDeleting ? "Deleting..." : "Delete"}
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            ) : null}

            <InlineCommentArea
                post={post}
                currentUser={currentUser}
                currentUserId={currentUserId}
                usesServerComments={usesServerComments}
                expanded={viewerState.commentsOpen}
                onExpand={onOpenComments}
                onAdjustCommentCount={onAdjustCommentCount}
                serverReplyTargetId={serverReplyTargetId}
                autoFocusServerComposer={autoFocusServerComposer}
                onServerComposerFocusHandled={() =>
                    setAutoFocusServerComposer(false)
                }
                onServerReplyConsumed={() => setServerReplyTargetId(null)}
                onOpenServerComments={handleOpenServerComments}
            />
        </article>
    );
}

function InsightRail({
    insights,
    isLoading,
    isError,
    currentUser,
    followOverrides,
    pendingFollowKeys,
    onToggleFollow,
}: {
    insights?: DiscoverInsightsPayload;
    isLoading: boolean;
    isError: boolean;
    currentUser: DiscoverViewer;
    followOverrides: Record<string, boolean>;
    pendingFollowKeys: string[];
    onToggleFollow: (target: {
        actorId?: string;
        actorHandle: string;
        fallbackFollowing?: boolean;
    }) => void;
}) {
    const trendingPosts = insights?.trendingPosts ?? [];
    const trendingCreators = insights?.peopleToFollow ?? [];

    function resolveFollowing(creator: DiscoverSuggestedPerson) {
        const key = getActorFollowKey(creator.actorId, creator.handle);

        return key ? (followOverrides[key] ?? creator.isFollowing) : false;
    }

    function isPending(creator: DiscoverSuggestedPerson) {
        const key = getActorFollowKey(creator.actorId, creator.handle);
        return Boolean(key && pendingFollowKeys.includes(key));
    }

    function canFollow(creator: DiscoverSuggestedPerson) {
        return Boolean(
            creator.actorId &&
            creator.actorId !== currentUser.id &&
            normalizeActorHandle(creator.handle) !==
                normalizeActorHandle(currentUser.username),
        );
    }

    function currentUserAvatarForActor(actorId: unknown, handle: unknown) {
        return (typeof actorId === "string" && actorId === currentUser.id) ||
            normalizeActorHandle(handle) ===
                normalizeActorHandle(currentUser.username)
            ? currentActorAvatarUrl(currentUser)
            : undefined;
    }

    function currentUserPremiumForActor(actorId: unknown, handle: unknown) {
        return (typeof actorId === "string" && actorId === currentUser.id) ||
            normalizeActorHandle(handle) ===
                normalizeActorHandle(currentUser.username)
            ? isUserPremium(currentUser)
            : undefined;
    }

    return (
        <div className="sticky top-20 space-y-4">
            {/* Trending posts */}
            <section className="border border-slate-200/80 bg-white p-4 shadow-sm dark:border-white/[0.08] dark:bg-[#0f1a2e]">
                <div className="flex items-center">
                    <h2 className="text-sm font-semibold text-slate-950 dark:text-white">
                        Trending now
                    </h2>
                </div>
                <div className="mt-3">
                    {isLoading ? (
                        <div className="divide-y divide-slate-200/80 dark:divide-white/[0.08]">
                            {Array.from({ length: 3 }, (_, index) => (
                                <div
                                    key={index}
                                    className="flex items-start gap-3 py-3"
                                >
                                    <div className="size-9 shrink-0 rounded-full bg-slate-100 dark:bg-white/[0.06]" />
                                    <div className="min-w-0 flex-1 space-y-2 pt-0.5">
                                        <div className="h-3 w-3/4 bg-slate-100 dark:bg-white/[0.06]" />
                                        <div className="h-3 w-full bg-slate-100 dark:bg-white/[0.06]" />
                                        <div className="h-3 w-2/3 bg-slate-100 dark:bg-white/[0.06]" />
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : trendingPosts.length ? (
                        <div className="divide-y divide-slate-200/80 dark:divide-white/[0.08]">
                            {trendingPosts.map((post) => {
                                const title = safeText(
                                    post.title,
                                    "Creator post",
                                );
                                const previewText = richTextHtmlToPlainText(
                                    post.body || post.description || "",
                                );
                                const tone =
                                    toneStyles[currentActorTone(post.role)];
                                const postIsPremium = resolvePremiumFlag(
                                    currentUserPremiumForActor(
                                        post.actorId,
                                        post.actorHandle,
                                    ),
                                    post.actorIsPremium,
                                    post.authorIsPremium,
                                    post.isPremium,
                                );

                                return (
                                    <Link
                                        key={post.id}
                                        href={`/discover/${encodeURIComponent(post.id)}`}
                                        className="group flex items-start gap-3 py-3 first:pt-1 last:pb-0"
                                    >
                                        <ActorAvatar
                                            name={post.actorName}
                                            avatarUrl={
                                                currentUserAvatarForActor(
                                                    post.actorId,
                                                    post.actorHandle,
                                                ) ??
                                                post.authorAvatarUrl ??
                                                post.avatarUrl ??
                                                undefined
                                            }
                                            isPremium={postIsPremium}
                                            showPremiumMark={false}
                                            className="size-9 shrink-0 border border-slate-200 dark:border-white/10"
                                            fallbackClassName={cn(
                                                "bg-gradient-to-br text-[0.7rem] font-semibold text-slate-950",
                                                tone.accent,
                                            )}
                                        />
                                        <div className="min-w-0 flex-1">
                                            <div className="line-clamp-1 text-[0.82rem] font-semibold leading-5 text-slate-900 transition group-hover:text-cyan-700 dark:text-white dark:group-hover:text-cyan-300">
                                                {title}
                                            </div>
                                            {previewText ? (
                                                <p className="mt-1 line-clamp-2 text-[0.72rem] leading-5 text-slate-500 dark:text-slate-400">
                                                    {previewText}
                                                </p>
                                            ) : null}
                                        </div>
                                    </Link>
                                );
                            })}
                        </div>
                    ) : (
                        <p className="border-t border-slate-200/80 py-4 text-sm leading-6 text-slate-500 dark:border-white/[0.08] dark:text-slate-400">
                            {isError
                                ? "Trending insights are warming up. Please try again shortly."
                                : "Trending modules will populate once live discover posts start landing."}
                        </p>
                    )}
                </div>
            </section>

            {/* Trending creators carousel */}
            <section className="rounded-sm border border-slate-200/80 bg-white p-4 shadow-sm dark:border-white/[0.08] dark:bg-[#0f1a2e] ">
                <div className="flex items-center justify-between">
                    <h2 className="text-sm font-semibold text-slate-950 dark:text-white">
                        People to follow
                    </h2>
                    <span className="text-[0.68rem] font-medium text-cyan-600 dark:text-cyan-400">
                        From trending
                    </span>
                </div>
                <div className="mt-4">
                    {isLoading ? (
                        <p className="rounded-lg border border-slate-200/70 bg-slate-50/80 px-3 py-4 text-sm leading-6 text-slate-500 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-400">
                            Loading creator suggestions...
                        </p>
                    ) : trendingCreators.length ? (
                        <Carousel opts={{ align: "start", loop: true }}>
                            <CarouselContent className="-ml-3">
                                {trendingCreators.map((creator) => {
                                    const tone =
                                        toneStyles[
                                            currentActorTone(creator.role)
                                        ];
                                    const creatorIsPremium = resolvePremiumFlag(
                                        currentUserPremiumForActor(
                                            creator.actorId,
                                            creator.handle,
                                        ),
                                        creator.actorIsPremium,
                                        creator.authorIsPremium,
                                        creator.isPremium,
                                    );
                                    const following = resolveFollowing(creator);
                                    const followable = canFollow(creator);
                                    return (
                                        <CarouselItem
                                            key={creator.handle}
                                            className="pl-3 basis-[90%]"
                                        >
                                            <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-3.5 dark:border-white/[0.07] dark:bg-white/[0.03]">
                                                <div className="flex items-center gap-3">
                                                    <Link
                                                        href={buildPublicProfileHref(
                                                            creator.handle,
                                                        )}
                                                        className="group/creator flex items-center gap-3 min-w-0 flex-1"
                                                    >
                                                        <ActorAvatar
                                                            name={creator.name}
                                                            avatarUrl={
                                                                currentUserAvatarForActor(
                                                                    creator.actorId,
                                                                    creator.handle,
                                                                ) ??
                                                                creator.avatarUrl ??
                                                                undefined
                                                            }
                                                            isPremium={creatorIsPremium}
                                                            showPremiumMark={false}
                                                            className="size-10 shrink-0 border border-slate-200 transition-transform group-hover/creator:scale-105 dark:border-white/10"
                                                            fallbackClassName={cn(
                                                                "bg-gradient-to-br text-sm font-semibold text-slate-950",
                                                                tone.accent,
                                                            )}
                                                        />
                                                        <div className="min-w-0 flex-1">
                                                            <p className="truncate text-[0.82rem] font-semibold text-slate-950 transition-colors group-hover/creator:text-primary dark:text-white dark:group-hover/creator:text-primary">
                                                                {creator.name}
                                                            </p>
                                                            <p className="text-[0.7rem] text-slate-500 dark:text-slate-400">
                                                                {creator.handle}
                                                            </p>
                                                        </div>
                                                    </Link>
                                                    {followable ? (
                                                        <Button
                                                            size="sm"
                                                            className={cn(
                                                                "h-7 shrink-0 rounded-full px-3 text-[0.72rem]",
                                                                following
                                                                    ? "border border-slate-200 bg-white text-slate-700 shadow-none hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200 dark:hover:bg-white/[0.08]"
                                                                    : "bg-cyan-600 text-white hover:bg-cyan-700 dark:bg-cyan-500 dark:hover:bg-cyan-600",
                                                            )}
                                                            disabled={isPending(
                                                                creator,
                                                            )}
                                                            onClick={() =>
                                                                onToggleFollow({
                                                                    actorId:
                                                                        creator.actorId,
                                                                    actorHandle:
                                                                        creator.handle,
                                                                    fallbackFollowing:
                                                                        creator.isFollowing,
                                                                })
                                                            }
                                                        >
                                                            {following
                                                                ? "Following"
                                                                : "Follow"}
                                                        </Button>
                                                    ) : null}
                                                </div>
                                                <p className="mt-2 line-clamp-2 text-[0.72rem] leading-4 text-slate-500 dark:text-slate-400">
                                                    {creator.tagline}
                                                </p>
                                            </div>
                                        </CarouselItem>
                                    );
                                })}
                            </CarouselContent>
                            <div className="mt-3 flex justify-center gap-2">
                                <CarouselPrevious className="static translate-y-0" />
                                <CarouselNext className="static translate-y-0" />
                            </div>
                        </Carousel>
                    ) : (
                        <p className="rounded-lg border border-slate-200/70 bg-slate-50/80 px-3 py-4 text-sm leading-6 text-slate-500 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-400">
                            Creator suggestions will appear once the live feed
                            has enough active authors.
                        </p>
                    )}
                </div>
            </section>
        </div>
    );
}

function DiscoveryModeSwitch({
    activeMode,
    counts,
    onModeChange,
}: {
    activeMode: DiscoveryModeId;
    counts: Record<DiscoveryModeId, number>;
    onModeChange: (mode: DiscoveryModeId) => void;
}) {
    return (
        <div className="flex gap-2 overflow-x-auto pb-1">
            {discoveryModes.map((mode) => {
                const isActive = activeMode === mode.id;
                return (
                    <button
                        key={mode.id}
                        type="button"
                        onClick={() => onModeChange(mode.id)}
                        aria-pressed={isActive}
                        className={cn(
                            "inline-flex shrink-0 items-center gap-2 rounded-full border px-3.5 py-2 text-[0.78rem] font-semibold transition",
                            isActive
                                ? "border-slate-950 bg-slate-950 text-white shadow-[0_14px_30px_rgba(15,23,42,0.18)] dark:border-white dark:bg-white dark:text-slate-950"
                                : "border-slate-200/80 bg-white/80 text-slate-600 hover:border-slate-300 hover:bg-white hover:text-slate-950 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300 dark:hover:bg-white/[0.08] dark:hover:text-white",
                        )}
                    >
                        <span>{mode.label}</span>
                        <span
                            className={cn(
                                "rounded-full px-1.5 py-0.5 text-[0.66rem]",
                                isActive
                                    ? "bg-white/16 text-white dark:bg-slate-950/10 dark:text-slate-950"
                                    : "bg-slate-100 text-slate-500 dark:bg-white/[0.08] dark:text-slate-400",
                            )}
                        >
                            {formatCount(counts[mode.id])}
                        </span>
                    </button>
                );
            })}
        </div>
    );
}

function ReelMomentCard({ moment }: { moment: ReelMoment }) {
    const tone = toneStyles[moment.accent];
    const content = (
        <article className="group/reel relative h-80 w-44 shrink-0 overflow-hidden rounded-[1.65rem] bg-slate-950 text-white shadow-[0_24px_54px_rgba(15,23,42,0.22)] ring-1 ring-white/10 transition duration-300 hover:-translate-y-1 hover:shadow-[0_30px_70px_rgba(15,23,42,0.26)]">
            {moment.videoUrl ? (
                <video
                    src={moment.videoUrl}
                    poster={moment.posterUrl}
                    playsInline
                    muted
                    preload="metadata"
                    className="absolute inset-0 h-full w-full object-cover opacity-92"
                />
            ) : (
                <div
                    className={cn(
                        "absolute inset-0 bg-gradient-to-br",
                        tone.accent,
                    )}
                />
            )}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_18%,rgba(255,255,255,0.45),transparent_18%),linear-gradient(180deg,rgba(15,23,42,0.05),rgba(15,23,42,0.88))]" />
            <div className="absolute left-3 top-3 inline-flex size-9 items-center justify-center rounded-full bg-white/18 text-white backdrop-blur">
                <Video className="size-4 fill-white/20" />
            </div>
            <div className="absolute inset-x-0 bottom-0 p-4">
                <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-white/70">
                    {moment.meta}
                </p>
                <h3 className="mt-2 line-clamp-2 text-base font-semibold leading-5">
                    {moment.title}
                </h3>
                <div className="mt-3 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                        <p className="truncate text-[0.76rem] font-semibold">
                            {moment.actorName}
                        </p>
                        <p className="truncate text-[0.7rem] text-white/62">
                            {moment.actorHandle}
                        </p>
                    </div>
                    <span className="shrink-0 rounded-full bg-white/16 px-2 py-1 text-[0.64rem] font-semibold text-white backdrop-blur">
                        {moment.metric}
                    </span>
                </div>
            </div>
        </article>
    );

    return moment.href ? (
        <Link href={moment.href} className="block">
            {content}
        </Link>
    ) : (
        content
    );
}

function ReelRunway({ moments }: { moments: ReelMoment[] }) {
    return (
        <section className="overflow-hidden rounded-[1.75rem] border border-white/70 bg-white/72 p-4 shadow-[0_24px_70px_rgba(15,23,42,0.08)] backdrop-blur-xl dark:border-white/[0.08] dark:bg-white/[0.04]">
            <div className="flex items-center justify-between gap-3">
                <div>
                    <h2 className="font-heading text-2xl font-semibold text-slate-950 dark:text-white">
                        Reel runway
                    </h2>
                    <p className="mt-1 text-sm leading-6 text-slate-500 dark:text-slate-400">
                        Vertical ideas, proof clips, and UGC loops without losing the full feed below.
                    </p>
                </div>
                <div className="hidden size-11 items-center justify-center rounded-full bg-slate-950 text-white dark:bg-white dark:text-slate-950 sm:flex">
                    <Aperture className="size-5" />
                </div>
            </div>
            <div className="mt-4 flex gap-3 overflow-x-auto pb-2">
                {moments.map((moment) => (
                    <ReelMomentCard key={moment.id} moment={moment} />
                ))}
            </div>
        </section>
    );
}

function DiscoveryCommandDeck({
    posts,
    activeMode,
    creatorFilterLabel,
    isSinglePostView,
    onModeChange,
}: {
    posts: DiscoverPost[];
    activeMode: DiscoveryModeId;
    creatorFilterLabel: string;
    isSinglePostView: boolean;
    onModeChange: (mode: DiscoveryModeId) => void;
}) {
    const reelCount = posts.filter(isReelPost).length;
    const brandReadyCount = posts.filter(isBrandReadyPost).length;
    const counts: Record<DiscoveryModeId, number> = {
        all: posts.length,
        reels: reelCount,
        posts: posts.length - reelCount,
        brand_ready: brandReadyCount,
    };
    const reelMoments = buildReelMoments(posts);

    return (
        <div className="space-y-5">
            <section className="overflow-hidden rounded-[2rem] border border-white/70 bg-[linear-gradient(135deg,rgba(255,255,255,0.94),rgba(236,254,255,0.72)_36%,rgba(255,247,237,0.75))] p-5 shadow-[0_28px_90px_rgba(15,23,42,0.1)] backdrop-blur-2xl dark:border-white/[0.08] dark:bg-[linear-gradient(135deg,rgba(15,23,42,0.78),rgba(7,35,44,0.52)_42%,rgba(45,24,18,0.45))]">
                <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_18rem] lg:items-end">
                    <div>
                        <div className="flex flex-wrap items-center gap-2 text-[0.72rem] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                            <span>Discover studio</span>
                            {creatorFilterLabel ? (
                                <>
                                    <span className="text-slate-300 dark:text-slate-600">
                                        /
                                    </span>
                                    <span className="text-cyan-700 dark:text-cyan-200">
                                        {creatorFilterLabel}
                                    </span>
                                </>
                            ) : null}
                            {isSinglePostView ? (
                                <>
                                    <span className="text-slate-300 dark:text-slate-600">
                                        /
                                    </span>
                                    <span>Shared post</span>
                                </>
                            ) : null}
                        </div>
                        <h1 className="font-heading mt-3 max-w-3xl text-4xl font-semibold leading-[1.02] text-slate-950 dark:text-white sm:text-5xl">
                            A creator feed with motion, proof, and brand intent in one place.
                        </h1>
                        <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600 dark:text-slate-300 sm:text-base">
                            Browse reels when a creator is showing the work, scan posts when the context matters, and keep the collaboration signal visible.
                        </p>
                    </div>
                    <div className="grid grid-cols-3 gap-2 lg:grid-cols-1">
                        {[
                            {
                                label: "Live posts",
                                value: formatCount(posts.length),
                                tone: "bg-slate-950 text-white dark:bg-white dark:text-slate-950",
                            },
                            {
                                label: "Reels",
                                value: formatCount(reelCount),
                                tone: "bg-cyan-50 text-cyan-700 dark:bg-cyan-400/10 dark:text-cyan-100",
                            },
                            {
                                label: "Brand-ready",
                                value: formatCount(brandReadyCount),
                                tone: "bg-amber-50 text-amber-700 dark:bg-amber-400/10 dark:text-amber-100",
                            },
                        ].map((stat) => (
                            <div
                                key={stat.label}
                                className="rounded-2xl border border-white/70 bg-white/72 p-3 shadow-sm dark:border-white/8 dark:bg-white/[0.045]"
                            >
                                <p className="text-[0.66rem] font-semibold uppercase tracking-[0.14em] text-slate-400 dark:text-slate-500">
                                    {stat.label}
                                </p>
                                <p
                                    className={cn(
                                        "mt-2 inline-flex rounded-full px-2.5 py-1 text-sm font-semibold",
                                        stat.tone,
                                    )}
                                >
                                    {stat.value}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
                <div className="mt-5">
                    <DiscoveryModeSwitch
                        activeMode={activeMode}
                        counts={counts}
                        onModeChange={onModeChange}
                    />
                </div>
            </section>
            {!isSinglePostView ? <ReelRunway moments={reelMoments} /> : null}
        </div>
    );
}

function DiscoverReadyPage({
    user,
    singlePostId,
    creatorHandle,
    isPremium,
}: {
    user: DiscoverViewer;
    singlePostId?: string;
    creatorHandle?: string;
    isPremium: boolean;
}) {
    const router = useRouter();
    const creatorFilter = normalizeActorHandle(creatorHandle);
    const creatorFilterLabel = creatorFilter ? `@${creatorFilter}` : "";
    const [localPosts, setLocalPosts] = useState<DiscoverPost[]>([]);
    const [postOverrides, setPostOverrides] = useState<
        Record<string, DiscoverPost>
    >({});
    const [deletedPostIds, setDeletedPostIds] = useState<string[]>([]);
    const [pendingDeletePostIds, setPendingDeletePostIds] = useState<string[]>(
        [],
    );
    const [composerTitle, setComposerTitle] = useState("");
    const [composerBody, setComposerBody] = useState("");
    const [composerBodyJson, setComposerBodyJson] = useState<JSONContent>(
        richTextJsonFromText(""),
    );
    const [composerMediaType, setComposerMediaType] =
        useState<ComposerMediaType>(null);
    const [composerUpload, setComposerUpload] = useState<ComposerUpload | null>(
        null,
    );
    const [composerSubmitError, setComposerSubmitError] = useState<
        string | null
    >(null);
    const [isComposerSubmitting, setIsComposerSubmitting] = useState(false);
    const [followOverrides, setFollowOverrides] = useState<
        Record<string, boolean>
    >({});
    const [pendingFollowKeys, setPendingFollowKeys] = useState<string[]>([]);
    const [composerOpen, setComposerOpen] = useState(false);
    const [activeDiscoveryMode, setActiveDiscoveryMode] =
        useState<DiscoveryModeId>("all");
    const [isCompactFeed, setIsCompactFeed] = useState(false);
    const [visibleCount, setVisibleCount] = useState(6);
    const [feedCursor, setFeedCursor] = useState<string | undefined>(undefined);
    const isSinglePostView = Boolean(singlePostId);
    const {
        data: feedData,
        error: feedError,
        isError: isFeedError,
        isFetching: isFeedFetching,
        isLoading: isFeedLoading,
        refetch: refetchFeed,
    } = useGetDiscoverFeedQuery(
        {
            cursor: feedCursor,
            creator: creatorFilter || undefined,
            limit: DISCOVER_FEED_PAGE_SIZE,
        },
        {
            skip: isSinglePostView,
        },
    );
    const {
        data: insightsData,
        isError: isInsightsError,
        isLoading: isInsightsLoading,
    } = useGetDiscoverInsightsQuery(
        { postLimit: 5, peopleLimit: 6 },
        {
            pollingInterval: 15 * 60 * 1000,
            refetchOnMountOrArgChange: 15 * 60,
            refetchOnFocus: false,
            refetchOnReconnect: false,
        },
    );
    const {
        data: singlePostData,
        error: singlePostError,
        isError: isSinglePostError,
        isLoading: isSinglePostLoading,
        refetch: refetchSinglePost,
    } = useGetDiscoverPostQuery(singlePostId ?? "", {
        skip: !isSinglePostView,
    });
    const [createPost] = useCreatePostMutation();
    const [createPresignedUpload] = useCreatePresignedUploadMutation();
    const [togglePostLike] = useTogglePostLikeMutation();
    const [sharePost] = useSharePostMutation();
    const [deletePost] = useDeletePostMutation();
    const [repostPost] = useRepostPostMutation();
    const [trackPostImpressions] = useTrackPostImpressionsMutation();
    const [followUser] = useFollowUserMutation();
    const [unfollowUser] = useUnfollowUserMutation();
    const loadMoreRef = useRef<HTMLDivElement | null>(null);
    const impressionSource = useMemo<DiscoverPostImpressionSource>(() => {
        if (isSinglePostView) {
            return "single_post";
        }

        return creatorFilter ? "creator_filter" : "feed";
    }, [creatorFilter, isSinglePostView]);
    const flushPostImpressions = useCallback(
        async (events: DiscoverPostImpressionEvent[]) => {
            if (!events.length) {
                return;
            }

            await trackPostImpressions({ events }).unwrap();
        },
        [trackPostImpressions],
    );
    const registerPostImpressionNode = usePostImpressionTracker({
        enabled: true,
        currentUserId: user.id,
        source: impressionSource,
        onFlush: flushPostImpressions,
    });
    const remotePosts = useMemo(
        () =>
            isSinglePostView
                ? singlePostData
                    ? [withDiscoverPostDefaults(singlePostData)]
                    : []
                : (feedData?.posts ?? []).map(withDiscoverPostDefaults),
        [feedData?.posts, isSinglePostView, singlePostData],
    );
    const posts = useMemo(() => {
        const merged = new Map<string, DiscoverPost>();

        for (const post of [...localPosts, ...remotePosts]) {
            if (!merged.has(post.id)) {
                merged.set(post.id, withDiscoverPostDefaults(post));
            }
        }

        const deletedIds = new Set(deletedPostIds);

        return [...merged.values()]
            .filter((post) => !deletedIds.has(post.id))
            .map((post) =>
                postOverrides[post.id]
                    ? withDiscoverPostDefaults(postOverrides[post.id])
                    : post,
            );
    }, [deletedPostIds, localPosts, postOverrides, remotePosts]);
    const activePosts = useMemo(
        () =>
            creatorFilter
                ? posts.filter(
                      (post) =>
                          normalizeActorHandle(post.actorHandle) ===
                          creatorFilter,
                  )
                : posts,
        [creatorFilter, posts],
    );
    const modeFilteredPosts = useMemo(
        () =>
            activePosts.filter((post) =>
                postMatchesDiscoveryMode(post, activeDiscoveryMode),
            ),
        [activeDiscoveryMode, activePosts],
    );
    const postsById = useMemo(
        () => new Map(posts.map((post) => [post.id, post])),
        [posts],
    );
    const repostedTargetIds = useMemo(() => {
        const ids = new Set<string>();

        for (const post of posts) {
            if (
                resolvePostViewerState(post.viewerState).reposted ||
                isCurrentUserRepost(post, user)
            ) {
                ids.add(getRepostTargetId(post));
            }
        }

        return ids;
    }, [posts, user]);
    const activeError = isSinglePostView ? singlePostError : feedError;
    const isLoadingPosts = isSinglePostView
        ? isSinglePostLoading
        : isFeedLoading;
    const isErrorPosts = isSinglePostView ? isSinglePostError : isFeedError;
    const feedStatusMessage = isSinglePostView
        ? "Loading this shared Discover post."
        : creatorFilterLabel
          ? `Showing Discover posts from ${creatorFilterLabel}.`
          : feedData?.message ||
            "The discover feed is live. New posts will keep loading as you scroll.";
    const feedErrorMessage =
        typeof activeError === "object" &&
        activeError !== null &&
        "status" in activeError &&
        typeof (activeError as { status?: number | string }).status !==
            "undefined"
            ? `We could not load ${isSinglePostView ? "this post" : "Discover"} right now (status ${(activeError as { status?: number | string }).status}).`
            : `We could not load ${isSinglePostView ? "this post" : "Discover"} right now. Please try again.`;

    const visiblePosts = isCompactFeed
        ? modeFilteredPosts.slice(0, visibleCount)
        : modeFilteredPosts;
    const circleCount = resolveUserCircleCount(user);
    const profileViewsCount = resolveUserProfileViews(user);
    const shouldShowLoadMore =
        !isSinglePostView &&
        ((isCompactFeed && visibleCount < modeFilteredPosts.length) ||
            Boolean(feedData?.hasMore) ||
            isFeedFetching);

    function resolveFollowOverride(
        actorId: unknown,
        actorHandle: unknown,
        fallbackFollowing = false,
    ) {
        const key = getActorFollowKey(actorId, actorHandle);

        return key ? (followOverrides[key] ?? fallbackFollowing) : false;
    }

    function isFollowPending(actorId: unknown, actorHandle: unknown) {
        const key = getActorFollowKey(actorId, actorHandle);
        return Boolean(key && pendingFollowKeys.includes(key));
    }

    function canFollowPostActor(post: DiscoverPost) {
        return Boolean(post.actorId && !isCurrentUserActor(post, user));
    }

    useEffect(() => {
        if (
            typeof window === "undefined" ||
            typeof window.matchMedia !== "function"
        ) {
            return;
        }

        const mediaQuery = window.matchMedia("(max-width: 767px)");
        const syncCompactFeed = () => {
            setIsCompactFeed(mediaQuery.matches);
        };

        syncCompactFeed();
        mediaQuery.addEventListener("change", syncCompactFeed);

        return () => {
            mediaQuery.removeEventListener("change", syncCompactFeed);
        };
    }, []);

    useEffect(() => {
        setVisibleCount(6);
    }, [activeDiscoveryMode, isCompactFeed]);

    useEffect(() => {
        const node = loadMoreRef.current;

        if (!node || typeof IntersectionObserver === "undefined") {
            return;
        }

        const observer = new IntersectionObserver(
            (entries) => {
                const [entry] = entries;

                if (!entry?.isIntersecting) {
                    return;
                }

                if (isCompactFeed && visibleCount < modeFilteredPosts.length) {
                    setVisibleCount((current) =>
                        Math.min(modeFilteredPosts.length, current + 4),
                    );
                    return;
                }

                if (
                    !isSinglePostView &&
                    !isFeedFetching &&
                    feedData?.hasMore &&
                    feedData.nextCursor &&
                    feedCursor !== feedData.nextCursor
                ) {
                    setFeedCursor(feedData.nextCursor);
                }
            },
            { rootMargin: "240px 0px" },
        );

        observer.observe(node);

        return () => {
            observer.disconnect();
        };
    }, [
        feedCursor,
        feedData?.hasMore,
        feedData?.nextCursor,
        modeFilteredPosts.length,
        isCompactFeed,
        isFeedFetching,
        isSinglePostView,
        visibleCount,
    ]);

    function updatePost(
        postId: string,
        updater: (post: DiscoverPost) => DiscoverPost,
    ) {
        const basePost = postsById.get(postId);

        if (!basePost) {
            return;
        }

        setPostOverrides((current) => ({
            ...current,
            [postId]: withDiscoverPostDefaults(
                updater(withDiscoverPostDefaults(current[postId] ?? basePost)),
            ),
        }));
    }

    function updatePostsByRepostTarget(
        targetPostId: string,
        updater: (post: DiscoverPost) => DiscoverPost,
    ) {
        const targetPosts = posts.filter(
            (post) => getRepostTargetId(post) === targetPostId,
        );

        if (!targetPosts.length) {
            return;
        }

        setPostOverrides((current) => {
            const next = { ...current };

            for (const basePost of targetPosts) {
                next[basePost.id] = withDiscoverPostDefaults(
                    updater(
                        withDiscoverPostDefaults(
                            current[basePost.id] ?? basePost,
                        ),
                    ),
                );
            }

            return next;
        });
    }

    async function handleTogglePostLike(post: DiscoverPost) {
        const previousEngagement = resolvePostEngagement(post.engagement);
        const previousViewerState = resolvePostViewerState(post.viewerState);
        const nextLiked = !previousViewerState.liked;

        updatePost(post.id, (current) => ({
            ...current,
            engagement: {
                ...current.engagement,
                likes: Math.max(
                    0,
                    previousEngagement.likes + (nextLiked ? 1 : -1),
                ),
            },
            viewerState: {
                ...current.viewerState,
                liked: nextLiked,
            },
        }));

        if (post.dataSource !== "server") {
            return;
        }

        try {
            const result = await togglePostLike(post.id).unwrap();
            updatePost(post.id, (current) => ({
                ...current,
                engagement: {
                    ...current.engagement,
                    likes: safeCount(result.count),
                },
                viewerState: {
                    ...current.viewerState,
                    liked: result.active,
                },
            }));
        } catch {
            updatePost(post.id, (current) => ({
                ...current,
                engagement: {
                    ...current.engagement,
                    likes: previousEngagement.likes,
                },
                viewerState: {
                    ...current.viewerState,
                    liked: previousViewerState.liked,
                },
            }));
        }
    }

    async function handleSharePost(post: DiscoverPost) {
        const previousEngagement = resolvePostEngagement(post.engagement);
        const origin =
            typeof window !== "undefined"
                ? window.location.origin
                : "http://localhost:3000";
        const shareUrl = buildDiscoverPostShareUrl({
            postId: post.id,
            origin,
            referrer: user.username || user.id,
        });

        try {
            await copyTextToClipboard(shareUrl);
        } catch {
            return false;
        }

        if (post.dataSource !== "server") {
            return true;
        }

        try {
            const result = await sharePost(post.id).unwrap();
            updatePost(post.id, (current) => ({
                ...current,
                engagement: {
                    ...current.engagement,
                    shares: safeCount(result.shareCount),
                },
            }));
        } catch {
            updatePost(post.id, (current) => ({
                ...current,
                engagement: {
                    ...current.engagement,
                    shares: previousEngagement.shares,
                },
            }));
        }

        return true;
    }

    async function handleDeletePost(post: DiscoverPost) {
        if (
            !isCurrentUserActor(post, user) ||
            pendingDeletePostIds.includes(post.id)
        ) {
            return false;
        }

        const removedLocalPosts = localPosts.filter(
            (item) => item.id === post.id,
        );
        const previousOverride = postOverrides[post.id];

        setPendingDeletePostIds((current) =>
            current.includes(post.id) ? current : [...current, post.id],
        );
        setDeletedPostIds((current) =>
            current.includes(post.id) ? current : [...current, post.id],
        );
        setLocalPosts((current) =>
            current.filter((item) => item.id !== post.id),
        );
        setPostOverrides((current) => {
            if (!(post.id in current)) {
                return current;
            }

            const next = { ...current };
            delete next[post.id];
            return next;
        });

        try {
            if (post.dataSource === "server") {
                await deletePost(post.id).unwrap();
            }

            toast.success("Post deleted", {
                description: "Your Discover post has been removed.",
            });

            if (isSinglePostView) {
                router.replace("/discover");
            }

            return true;
        } catch {
            setDeletedPostIds((current) =>
                current.filter((id) => id !== post.id),
            );

            if (removedLocalPosts.length) {
                setLocalPosts((current) => {
                    const seen = new Set(current.map((item) => item.id));
                    return [
                        ...removedLocalPosts.filter(
                            (item) => !seen.has(item.id),
                        ),
                        ...current,
                    ];
                });
            }

            if (previousOverride) {
                setPostOverrides((current) => ({
                    ...current,
                    [post.id]: previousOverride,
                }));
            }

            toast.error("Delete failed", {
                description: "Please try again later.",
            });

            return false;
        } finally {
            setPendingDeletePostIds((current) =>
                current.filter((id) => id !== post.id),
            );
        }
    }

    async function handleRepostPost(post: DiscoverPost) {
        const targetPostId = getRepostTargetId(post);
        const targetPosts = posts.filter(
            (item) => getRepostTargetId(item) === targetPostId,
        );
        const previousById = new Map(
            targetPosts.map((item) => [
                item.id,
                {
                    engagement: resolvePostEngagement(item.engagement),
                    viewerState: resolvePostViewerState(item.viewerState),
                },
            ]),
        );

        if (
            post.dataSource !== "server" ||
            repostedTargetIds.has(targetPostId) ||
            isCurrentUserRepost(post, user)
        ) {
            return;
        }

        updatePostsByRepostTarget(targetPostId, (current) => ({
            ...current,
            engagement: {
                ...current.engagement,
                reposts: resolvePostEngagement(current.engagement).reposts + 1,
            },
            viewerState: {
                ...current.viewerState,
                reposted: true,
            },
        }));

        try {
            const result = await repostPost({
                postId: targetPostId,
                kind: "SIMPLE",
            }).unwrap();
            const resultEngagement = isRecordValue(result.engagement)
                ? result.engagement
                : null;
            const serverCount = isRecordValue(result)
                ? safeCount(result.repostCount ?? resultEngagement?.reposts)
                : 0;

            if (serverCount) {
                updatePostsByRepostTarget(targetPostId, (current) => ({
                    ...current,
                    engagement: {
                        ...current.engagement,
                        reposts: serverCount,
                    },
                }));
            }

            if (
                isRecordValue(result) &&
                result.id !== post.id &&
                (typeof result.title === "string" ||
                    typeof result.actorName === "string")
            ) {
                const normalized = normalizeServerPost(result, 0);

                if (normalized) {
                    const nextPost = withDiscoverPostDefaults(normalized);
                    setLocalPosts((current) =>
                        current.some((item) => item.id === nextPost.id)
                            ? current
                            : [nextPost, ...current],
                    );
                }
            }
        } catch {
            updatePostsByRepostTarget(targetPostId, (current) => {
                const previous = previousById.get(current.id);

                if (!previous) {
                    return current;
                }

                return {
                    ...current,
                    engagement: {
                        ...current.engagement,
                        reposts: previous.engagement.reposts,
                    },
                    viewerState: {
                        ...current.viewerState,
                        reposted: previous.viewerState.reposted,
                    },
                };
            });
        }
    }

    async function handleToggleFollow(target: {
        actorId?: string;
        actorHandle: string;
        fallbackFollowing?: boolean;
    }) {
        const key = getActorFollowKey(target.actorId, target.actorHandle);

        if (
            !key ||
            !target.actorId ||
            target.actorId === user.id ||
            normalizeActorHandle(target.actorHandle) ===
                normalizeActorHandle(user.username) ||
            pendingFollowKeys.includes(key)
        ) {
            return;
        }

        const previous =
            followOverrides[key] ?? Boolean(target.fallbackFollowing);
        const next = !previous;

        setFollowOverrides((current) => ({ ...current, [key]: next }));
        setPendingFollowKeys((current) =>
            current.includes(key) ? current : [...current, key],
        );

        try {
            const result = next
                ? await followUser(target.actorId).unwrap()
                : await unfollowUser(target.actorId).unwrap();

            setFollowOverrides((current) => ({
                ...current,
                [key]: result.isFollowing,
            }));
        } catch {
            setFollowOverrides((current) => ({ ...current, [key]: previous }));
            toast.error("Follow failed", {
                description: "Please try again later.",
            });
        } finally {
            setPendingFollowKeys((current) =>
                current.filter((pendingKey) => pendingKey !== key),
            );
        }
    }

    function updateComposerMediaType(type: ComposerMediaType) {
        setComposerSubmitError(null);
        setComposerMediaType(type);
        setComposerUpload((current) => {
            if (!type || (current && current.type !== type)) {
                revokeUploadPreview(current);
                return null;
            }

            return current;
        });
    }

    function updateComposerUpload(upload: ComposerUpload | null) {
        setComposerSubmitError(null);
        setComposerUpload((current) => {
            if (current !== upload) {
                revokeUploadPreview(current);
            }

            return upload;
        });
    }

    function resetComposerDraft() {
        setComposerTitle("");
        setComposerBody("");
        setComposerBodyJson(richTextJsonFromText(""));
        setComposerMediaType(null);
        setComposerSubmitError(null);
        setComposerUpload((current) => {
            revokeUploadPreview(current);
            return null;
        });
    }

    const formatLabelMap: Record<ComposerCategoryId, string> = {
        brand_collab: "Brand Collab",
        announcement: "Announcement",
        ugc_video: "UGC Video",
        collab_recap: "Collab Recap",
        milestone: "Milestone",
    };

    const formatEnumMap: Record<ComposerCategoryId, string> = {
        brand_collab: "BRAND_COLLAB",
        announcement: "ANNOUNCEMENT",
        ugc_video: "UGC_VIDEO",
        collab_recap: "COLLAB_RECAP",
        milestone: "MILESTONE",
    };

    async function handleCreatePost(categoryId: ComposerCategoryId) {
        const title = composerTitle.trim();
        const activeUpload =
            composerUpload?.type === composerMediaType ? composerUpload : null;
        // Strip HTML tags to check if body has actual text content
        const bodyPlainText = composerBody.replace(/<[^>]*>/g, "").trim();
        const body = bodyPlainText
            ? composerBody
            : activeUpload
              ? `Shared ${activeUpload.file.name} on Discover.`
              : "";
        const bodyJson = bodyPlainText
            ? composerBodyJson
            : richTextJsonFromText(body);

        if (!bodyPlainText && !activeUpload) {
            setComposerSubmitError(
                "Add a short note or attach a file before posting.",
            );
            return false;
        }

        if (composerMediaType !== null && !activeUpload) {
            setComposerSubmitError(
                "Choose a file for the selected media type.",
            );
            return false;
        }

        if (isComposerSubmitting) {
            return false;
        }

        const clientMediaKind: DiscoverPost["mediaKind"] =
            composerMediaType === "video"
                ? "video"
                : composerMediaType === "pdf"
                  ? "document"
                  : composerMediaType === "image"
                    ? "photo"
                    : "announcement";

        const serverMediaKind =
            composerMediaType === "video"
                ? "VIDEO"
                : composerMediaType === "pdf"
                  ? "DOCUMENT"
                  : composerMediaType === "image"
                    ? "PHOTO"
                    : "ANNOUNCEMENT";

        const serverModes =
            composerMediaType === "video"
                ? ["VIDEO", "MOMENTUM"]
                : ["MOMENTUM"];
        const mediaAspectRatio =
            activeUpload?.aspectRatio ??
            fallbackComposerAspectRatio(categoryId, composerMediaType);

        setIsComposerSubmitting(true);
        setComposerSubmitError(null);

        let uploadedMedia:
            | {
                  url: string;
                  key: string;
                  fileName: string;
              }
            | undefined;

        try {
            if (activeUpload) {
                const contentType = resolveUploadContentType(
                    activeUpload.file,
                    activeUpload.type,
                );
                const presigned = await createPresignedUpload({
                    fileName: activeUpload.file.name,
                    contentType,
                    contentLength: activeUpload.file.size,
                    mediaKind: serverMediaKind,
                }).unwrap();

                const uploadResponse = await fetch(presigned.uploadUrl, {
                    method: presigned.method,
                    headers: presigned.headers,
                    body: activeUpload.file,
                });

                if (!uploadResponse.ok) {
                    throw new Error(
                        "S3 rejected the upload. Check the bucket CORS and permissions.",
                    );
                }

                uploadedMedia = {
                    url: presigned.publicUrl,
                    key: presigned.key,
                    fileName: activeUpload.file.name,
                };
            }
        } catch (error) {
            setComposerSubmitError(formatComposerUploadError(error));
            setIsComposerSubmitting(false);
            return false;
        }

        const tempId =
            typeof crypto !== "undefined" && "randomUUID" in crypto
                ? crypto.randomUUID()
                : `discover-${Date.now()}`;

        const optimisticPost: DiscoverPost = {
            id: tempId,
            actorId: user.id,
            dataSource: "local",
            role: user.systemRole,
            actorName: currentActorName(user),
            actorHandle: `@${user.username}`,
            actorAvatarUrl: currentActorAvatarUrl(user),
            actorIsPremium: isUserPremium(user),
            actorTagline: currentActorTagline(user),
            actorRoleLabel: currentActorRoleLabel(user.systemRole),
            location: currentActorLocation(user),
            timestampLabel: "Just now",
            tone: currentActorTone(user.systemRole),
            formatLabel: formatLabelMap[categoryId],
            typeLabel: formatLabelMap[categoryId],
            title,
            body,
            bodyJson,
            mediaKind: clientMediaKind,
            mediaTitle: title || "New post",
            mediaMeta: uploadedMedia?.fileName ?? "Just now",
            mediaMetric: "",
            mediaUrl: activeUpload?.preview ?? undefined,
            previewImageUrl:
                composerMediaType === "image"
                    ? (activeUpload?.preview ?? undefined)
                    : undefined,
            mediaAspectRatio,
            highlights: [],
            tags: [],
            signalActionLabel: "Signal",
            engagement: {
                likes: 0,
                comments: 0,
                reposts: 0,
                shares: 0,
                signals: 0,
            },
            comments: [],
            commentDraft: "",
            modes: ["ALL", ...serverModes] as DiscoverPost["modes"],
            viewerState: {
                liked: false,
                reposted: false,
                following: false,
                signaled: false,
                saved: false,
                commentsOpen: false,
            },
        };

        startTransition(() => {
            setLocalPosts((current) => [
                withDiscoverPostDefaults(optimisticPost),
                ...current,
            ]);
        });

        try {
            const serverPost = await createPost({
                ...(title ? { title } : {}),
                body,
                bodyJson,
                format: formatEnumMap[categoryId],
                formatLabel: formatLabelMap[categoryId],
                tone: currentActorTone(user.systemRole).toUpperCase(),
                location: currentActorLocation(user),
                mediaKind: serverMediaKind,
                mediaTitle: title || uploadedMedia?.fileName,
                mediaMeta: uploadedMedia?.fileName,
                mediaAspectRatio,
                mediaKey: uploadedMedia?.key,
                modes: serverModes,
            }).unwrap();

            const normalized = normalizeServerPost(serverPost, 0);
            if (normalized) {
                const nextPost = withDiscoverPostDefaults(normalized);

                setLocalPosts((current) =>
                    current.map((p) => (p.id === tempId ? nextPost : p)),
                );
                setPostOverrides((current) => {
                    if (!(tempId in current)) {
                        return current;
                    }

                    const next = { ...current };
                    const carried = next[tempId];

                    delete next[tempId];

                    if (carried) {
                        next[nextPost.id] = withDiscoverPostDefaults({
                            ...carried,
                            id: nextPost.id,
                        });
                    }

                    return next;
                });
            }
        } catch {
            setLocalPosts((current) => current.filter((p) => p.id !== tempId));
            setPostOverrides((current) => {
                if (!(tempId in current)) {
                    return current;
                }

                const next = { ...current };
                delete next[tempId];
                return next;
            });
            setComposerSubmitError(
                "The upload finished, but the post could not be saved.",
            );
            setIsComposerSubmitting(false);
            return false;
        }

        setIsComposerSubmitting(false);
        resetComposerDraft();
        return true;
    }

    const currentOrigin =
        typeof window !== "undefined"
            ? window.location.origin
            : "http://localhost:3000";

    return (
        <main className="app-shell">
            <div className="app-shell-overlay" />
            <div className="app-shell-grid" />

            <div className="relative mx-auto w-full max-w-7xl px-4 pb-14 pt-6 sm:px-6 lg:px-8">
                <DiscoveryCommandDeck
                    posts={activePosts}
                    activeMode={activeDiscoveryMode}
                    creatorFilterLabel={creatorFilterLabel}
                    isSinglePostView={isSinglePostView}
                    onModeChange={setActiveDiscoveryMode}
                />

                <section className="mt-5 grid gap-5 md:grid-cols-[16rem_minmax(0,1fr)] lg:grid-cols-[17rem_minmax(0,1fr)_20rem] lg:items-start">
                    <aside className="order-2 hidden self-start md:order-1 md:block md:sticky md:top-20">
                        <ProfileRail
                            user={user}
                            circleCount={circleCount}
                            profileViewsCount={profileViewsCount}
                            isPremium={isPremium}
                        />
                        {!isPremium && <PremiumUpgradeCard />}
                    </aside>

                    <section className="order-1 min-w-0 space-y-3 lg:order-2">
                        <PostComposerTrigger
                            user={user}
                            isPremium={isPremium}
                            open={composerOpen}
                            onOpenChange={setComposerOpen}
                            composerTitle={composerTitle}
                            composerBody={composerBody}
                            composerMediaType={composerMediaType}
                            composerUpload={composerUpload}
                            isSubmitting={isComposerSubmitting}
                            submitError={composerSubmitError}
                            onTitleChange={setComposerTitle}
                            onBodyChange={(value, content) => {
                                setComposerBody(value);
                                setComposerBodyJson(content);
                            }}
                            onMediaTypeChange={updateComposerMediaType}
                            onUploadChange={updateComposerUpload}
                            onCreatePost={handleCreatePost}
                            onResetDraft={resetComposerDraft}
                        />

                        {creatorFilterLabel && !isSinglePostView ? (
                            <div className="flex items-center justify-between gap-3 rounded-sm border border-cyan-200/70 bg-cyan-50/80 px-4 py-3 text-sm text-cyan-800 shadow-sm dark:border-cyan-400/20 dark:bg-cyan-400/10 dark:text-cyan-100">
                                <span className="min-w-0 truncate">
                                    Showing posts from {creatorFilterLabel}
                                </span>
                                <Link
                                    href="/discover"
                                    className="shrink-0 text-xs font-semibold uppercase tracking-[0.14em] text-cyan-700 hover:text-cyan-900 dark:text-cyan-100"
                                >
                                    Clear
                                </Link>
                            </div>
                        ) : null}

                        <div className="space-y-2">
                            {visiblePosts.length ? (
                                <>
                                    {visiblePosts.map((post) => (
                                        <DiscoverPostCard
                                            key={post.id}
                                            post={post}
                                            shareUrl={buildDiscoverPostShareUrl(
                                                {
                                                    postId: post.id,
                                                    origin: currentOrigin,
                                                    referrer:
                                                        user.username ||
                                                        user.id,
                                                },
                                            )}
                                            isFollowing={resolveFollowOverride(
                                                post.actorId,
                                                post.actorHandle,
                                                resolvePostViewerState(
                                                    post.viewerState,
                                                ).following,
                                            )}
                                            isFollowPending={isFollowPending(
                                                post.actorId,
                                                post.actorHandle,
                                            )}
                                            canFollow={canFollowPostActor(post)}
                                            isReposted={repostedTargetIds.has(
                                                getRepostTargetId(post),
                                            )}
                                            canManage={isCurrentUserActor(
                                                post,
                                                user,
                                            )}
                                            isDeleting={pendingDeletePostIds.includes(
                                                post.id,
                                            )}
                                            currentUser={user}
                                            currentUserId={user.id}
                                            onToggleFollow={() =>
                                                void handleToggleFollow({
                                                    actorId: post.actorId,
                                                    actorHandle:
                                                        post.actorHandle,
                                                    fallbackFollowing:
                                                        resolvePostViewerState(
                                                            post.viewerState,
                                                        ).following,
                                                })
                                            }
                                            onToggleLike={() =>
                                                void handleTogglePostLike(post)
                                            }
                                            onOpenComments={() =>
                                                updatePost(
                                                    post.id,
                                                    (current) =>
                                                        current.viewerState
                                                            .commentsOpen
                                                            ? current
                                                            : {
                                                                  ...current,
                                                                  viewerState: {
                                                                      ...current.viewerState,
                                                                      commentsOpen: true,
                                                                  },
                                                              },
                                                )
                                            }
                                            onRepost={() =>
                                                void handleRepostPost(post)
                                            }
                                            onShare={() =>
                                                handleSharePost(post)
                                            }
                                            onDelete={() =>
                                                handleDeletePost(post)
                                            }
                                            onAdjustCommentCount={(delta) =>
                                                updatePost(
                                                    post.id,
                                                    (current) => ({
                                                        ...current,
                                                        engagement: {
                                                            ...current.engagement,
                                                            comments: Math.max(
                                                                0,
                                                                current
                                                                    .engagement
                                                                    .comments +
                                                                    delta,
                                                            ),
                                                        },
                                                    }),
                                                )
                                            }
                                            onImpressionNode={
                                                registerPostImpressionNode
                                            }
                                            onToggleProof={() =>
                                                updatePost(
                                                    post.id,
                                                    (current) => {
                                                        const nextSignaled =
                                                            !current.viewerState
                                                                .signaled;

                                                        return {
                                                            ...current,
                                                            engagement: {
                                                                ...current.engagement,
                                                                signals:
                                                                    current
                                                                        .engagement
                                                                        .signals +
                                                                    (nextSignaled
                                                                        ? 1
                                                                        : -1),
                                                            },
                                                            viewerState: {
                                                                ...current.viewerState,
                                                                signaled:
                                                                    nextSignaled,
                                                                saved: nextSignaled,
                                                            },
                                                        };
                                                    },
                                                )
                                            }
                                        />
                                    ))}
                                    {shouldShowLoadMore ? (
                                        <div
                                            ref={loadMoreRef}
                                            className="rounded-sm border border-slate-200/70 bg-white px-4 py-3 text-center text-sm text-slate-500 shadow-sm dark:border-white/10 dark:bg-[#0f1a2e] dark:text-slate-400"
                                        >
                                            {isCompactFeed &&
                                            visibleCount <
                                                modeFilteredPosts.length
                                                ? "Loading more posts..."
                                                : isFeedFetching
                                                  ? "Fetching the next page..."
                                                  : "Scroll to load more posts..."}
                                        </div>
                                    ) : null}
                                </>
                            ) : isLoadingPosts ? (
                                <FeedSkeleton count={3} />
                            ) : isErrorPosts ? (
                                <div className="rounded-3xl app-panel p-8 text-center">
                                    <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-rose-600/80 dark:text-rose-200/80">
                                        Feed unavailable
                                    </p>
                                    <h3 className="font-heading mt-3 text-3xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
                                        Discover could not load.
                                    </h3>
                                    <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-300">
                                        {feedErrorMessage}
                                    </p>
                                    <div className="mt-5 flex justify-center">
                                        <Button
                                            type="button"
                                            className="rounded-full bg-slate-950 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100"
                                            onClick={() => {
                                                if (isSinglePostView) {
                                                    void refetchSinglePost();
                                                    return;
                                                }

                                                setFeedCursor(undefined);
                                                void refetchFeed();
                                            }}
                                        >
                                            Try again
                                        </Button>
                                    </div>
                                </div>
                            ) : (
                                <div className="rounded-3xl app-panel p-8 text-center">
                                    <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-cyan-700/80 dark:text-cyan-100/80">
                                        {creatorFilterLabel
                                            ? "No posts found"
                                            : activeDiscoveryMode === "reels"
                                              ? "No reels yet"
                                              : activeDiscoveryMode ===
                                                  "brand_ready"
                                                ? "No brand-ready signals yet"
                                                : "No posts yet"}
                                    </p>
                                    <h3 className="font-heading mt-3 text-3xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
                                        {creatorFilterLabel
                                            ? `${creatorFilterLabel} has no visible Discover posts yet.`
                                            : activeDiscoveryMode === "reels"
                                              ? "Reels will appear here as creators upload vertical video."
                                              : activeDiscoveryMode ===
                                                  "brand_ready"
                                                ? "Brand-ready posts will collect here when the feed has collab signals."
                                            : "Publish the first Discover post."}
                                    </h3>
                                    <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-300">
                                        {feedStatusMessage}
                                    </p>
                                    {shouldShowLoadMore ? (
                                        <div
                                            ref={loadMoreRef}
                                            className="mt-5 rounded-sm border border-slate-200/70 bg-white px-4 py-3 text-center text-sm text-slate-500 shadow-sm dark:border-white/10 dark:bg-[#0f1a2e] dark:text-slate-400"
                                        >
                                            {isFeedFetching
                                                ? "Looking for more posts..."
                                                : "Scroll to keep checking..."}
                                        </div>
                                    ) : null}
                                </div>
                            )}
                        </div>
                    </section>

                    <aside className="order-3 hidden lg:block lg:order-3">
                        <InsightRail
                            insights={insightsData}
                            isLoading={isInsightsLoading}
                            isError={isInsightsError}
                            currentUser={user}
                            followOverrides={followOverrides}
                            pendingFollowKeys={pendingFollowKeys}
                            onToggleFollow={(target) =>
                                void handleToggleFollow(target)
                            }
                        />
                    </aside>
                </section>
            </div>
        </main>
    );
}

export function DiscoverPage({
    singlePostId,
    creatorHandle,
}: {
    singlePostId?: string;
    creatorHandle?: string;
}) {
    const {
        data: user,
        error,
        isError,
        isLoading,
        isFetching,
        refetch,
    } = useGetCurrentUserQuery(undefined, {
        refetchOnMountOrArgChange: 600,
    });

    const isPremium = isUserPremium(user);

    if (isLoading || (!user && isFetching)) {
        return <DiscoverSkeleton />;
    }

    if (isError || !user) {
        const status =
            typeof error === "object" && error !== null && "status" in error
                ? (error as { status?: number | string }).status
                : undefined;
        const isAuthError = status === 401 || status === 403;

        return (
            <DiscoverStatePage
                eyebrow="Profile unavailable"
                title="We could not load your profile."
                description={
                    isAuthError
                        ? "Your session needs a quick refresh before Discover can show your profile details."
                        : "Discover needs your current profile before it can render the profile rail and composer."
                }
                actions={
                    <div className="flex flex-wrap gap-3">
                        <Button
                            type="button"
                            className="rounded-full bg-slate-950 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100"
                            onClick={() => void refetch()}
                        >
                            Try again
                        </Button>
                        {isAuthError ? (
                            <Button
                                asChild
                                variant="outline"
                                className="rounded-full"
                            >
                                <Link href="/login?session=expired">
                                    Sign in
                                </Link>
                            </Button>
                        ) : null}
                    </div>
                }
            />
        );
    }

    return (
        <DiscoverReadyPage
            key={`${user.id}:${singlePostId ?? "feed"}:${creatorHandle ?? "all"}`}
            user={user}
            singlePostId={singlePostId}
            creatorHandle={creatorHandle}
            isPremium={isPremium}
        />
    );
}
