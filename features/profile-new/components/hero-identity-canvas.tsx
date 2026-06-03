"use client";

import {
    Camera,
    CheckCircle2,
    Globe,
    ImageIcon,
    MapPin,
    MessageSquare,
    Pencil,
    Share,
    UserPlus,
    UsersRound,
} from "lucide-react";
import Link from "next/link";
import { useRef, useState, type ChangeEvent } from "react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
    TiptapRichTextPreview,
} from "@/components/rich-text/tiptap-rich-text";
import { Button } from "@/components/ui/button";
import { TierBadge } from "@/features/profile-new/components/tier-badge";
import type {
    HeroMetricData,
    HeroSectionData,
} from "@/features/profile-new/types";
import { resolveProfileCoverImageUrl } from "@/features/profile/cover-image";
import { cn } from "@/lib/utils";
import Image from "next/image";

const availabilityLabels = {
    open: "Open for work",
    selective: "Selective availability",
    unavailable: "Unavailable",
} satisfies Record<HeroSectionData["availability"], string>;

type HeroIdentityCanvasProps = {
    data: HeroSectionData;
    isOwner: boolean;
    isPremium?: boolean;
    messageHref?: string;
    isFollowing?: boolean;
    isFollowPending?: boolean;
    onToggleFollow?: () => void;
    onEditClick?: () => void;
    onImageUpload?: (
        field: "coverUrl" | "avatarUrl",
        file: File,
    ) => Promise<void> | void;
};

function getInitials(name: string) {
    const words = name.trim().split(/\s+/);
    return words
        .slice(0, 2)
        .map((w) => w[0]?.toUpperCase() ?? "")
        .join("");
}

function MessageButtonContents() {
    return (
        <>
            <MessageSquare className="mr-1.5 size-3.5" /> Message
        </>
    );
}

function MetricIcon({ id }: { id: HeroMetricData["id"] }) {
    if (id === "reach") {
        return <Globe className="size-3.5" />;
    }

    if (id === "completed") {
        return <CheckCircle2 className="size-3.5" />;
    }

    return null;
}

export function HeroIdentityCanvas({
    data,
    isOwner,
    isPremium = false,
    messageHref,
    isFollowing = false,
    isFollowPending = false,
    onToggleFollow,
    onEditClick,
    onImageUpload,
}: HeroIdentityCanvasProps) {
    const [uploadingField, setUploadingField] = useState<
        "coverUrl" | "avatarUrl" | null
    >(null);
    const coverFileRef = useRef<HTMLInputElement>(null);
    const avatarFileRef = useRef<HTMLInputElement>(null);

    async function handleImageUpload(
        event: ChangeEvent<HTMLInputElement>,
        field: "coverUrl" | "avatarUrl",
    ) {
        const file = event.target.files?.[0];
        event.target.value = "";
        if (!file) return;

        if (onImageUpload) {
            setUploadingField(field);
            try {
                await onImageUpload(field, file);
            } finally {
                setUploadingField(null);
            }
        }
    }

    const displayData = data;
    const metrics = displayData.metrics ?? [];
    const coverImageUrl = resolveProfileCoverImageUrl(displayData.coverUrl);
    const displayHeadline = displayData.headline.trim();
    const shouldShowHeadline =
        Boolean(displayHeadline) &&
        displayHeadline.toLowerCase() !==
        displayData.fullName?.trim().toLowerCase();

    function renderMessageButton(className: string) {
        if (isOwner) {
            return null;
        }

        if (messageHref) {
            return (
                <Button asChild size="sm" className={cn("text-sm", className)}>
                    <Link href={messageHref}>
                        <MessageButtonContents />
                    </Link>
                </Button>
            );
        }

        return (
            <Button size="sm" className={cn("text-sm", className)}>
                <MessageButtonContents />
            </Button>
        );
    }

    function renderFollowButton(className: string) {
        if (isOwner || !onToggleFollow) {
            return null;
        }

        return (
            <Button
                type="button"
                size="sm"
                variant={isFollowing ? "outline" : "default"}
                disabled={isFollowPending}
                onClick={onToggleFollow}
                className={cn("text-sm", className)}
            >
                {isFollowing ? (
                    <UsersRound className="mr-1.5 size-3.5" />
                ) : (
                    <UserPlus className="mr-1.5 size-3.5" />
                )}
                {isFollowing ? "Following" : "Follow"}
            </Button>
        );
    }

    return (
        <section className="app-deep-card overflow-hidden rounded-sm shadow-sm">
            {/* Cover Image */}
            <div className="group relative h-36 w-full overflow-hidden bg-slate-900 sm:h-44 md:h-48">
                <Image
                    width={1200}
                    height={400}
                    src={coverImageUrl}
                    alt="Profile cover"
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />

                {isOwner && (
                    <>
                        <input
                            ref={coverFileRef}
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(event) =>
                                handleImageUpload(event, "coverUrl")
                            }
                        />
                        <Button
                            size="sm"
                            variant="secondary"
                            disabled={uploadingField === "coverUrl"}
                            onClick={() => coverFileRef.current?.click()}
                            className="absolute right-4 top-4 z-20 flex border-white/10 bg-white/20 text-sm text-white backdrop-blur-md hover:bg-white/30"
                        >
                            <ImageIcon className="mr-1.5 size-3.5" />
                            {uploadingField === "coverUrl"
                                ? "Uploading..."
                                : "Edit Cover"}
                        </Button>
                    </>
                )}
            </div>

            <div className="relative px-6 pb-8 pt-0 sm:px-8">
                {/* Avatar Overlay */}
                <div className="relative -mt-12 z-20 mb-4 flex items-end justify-between sm:-mt-16">
                    <div className="relative inline-block">
                        <Avatar
                            isPremium={isPremium}
                            className="h-24 w-24 rounded-full border-4 border-white bg-white shadow-xl dark:border-slate-900 sm:h-32 sm:w-32">
                            <AvatarImage
                                src={displayData.avatarUrl || ""}
                                alt="Profile avatar"
                            />
                            <AvatarFallback className="bg-gradient-to-br from-cyan-400 to-blue-600 text-2xl font-bold text-white">
                                {getInitials(
                                    displayData.fullName ||
                                    displayData.headline,
                                )}
                            </AvatarFallback>
                        </Avatar>

                        {isOwner && (
                            <>
                                <input
                                    ref={avatarFileRef}
                                    type="file"
                                    accept="image/*"
                                    className="hidden"
                                    onChange={(event) =>
                                        handleImageUpload(event, "avatarUrl")
                                    }
                                />
                                <Button
                                    type="button"
                                    size="icon"
                                    variant="ghost"
                                    disabled={uploadingField === "avatarUrl"}
                                    onClick={() =>
                                        avatarFileRef.current?.click()
                                    }
                                    className="absolute bottom-1 left-1 flex size-9 items-center justify-center rounded-full bg-slate-900/75 text-white shadow transition hover:bg-slate-900 disabled:opacity-60 sm:inset-0 sm:size-auto sm:bg-slate-900/0 sm:opacity-0 sm:hover:bg-slate-900/40 sm:hover:opacity-100"
                                    aria-label={
                                        uploadingField === "avatarUrl"
                                            ? "Uploading avatar"
                                            : "Edit avatar"
                                    }
                                >
                                    <Camera className="size-7 text-white drop-shadow" />
                                </Button>
                            </>
                        )}
                    </div>

                    {/* Right: tier badge + actions */}
                    <div className="flex flex-col items-end gap-3">
                        <TierBadge
                            tier={displayData.tier}
                            size={36}
                            showLabel
                        />
                        <div className="hidden items-center gap-2 sm:flex">
                            <Button
                                variant="outline"
                                size="sm"
                                className="rounded-full text-sm shadow-sm"
                            >
                                <Share className="mr-1.5 size-3.5" /> Share
                            </Button>
                            {renderFollowButton(
                                isFollowing
                                    ? "rounded-full shadow-sm"
                                    : "rounded-full bg-slate-950 text-white shadow-md hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100",
                            )}
                            {renderMessageButton(
                                "rounded-full bg-cyan-600 text-white shadow-md hover:bg-cyan-700",
                            )}
                        </div>
                    </div>
                </div>

                {/* View mode */}
                <div className="space-y-4">
                    <div className="flex items-start justify-between gap-3">
                        <div className="space-y-1">
                            <h1 className="font-heading flex items-center gap-2 text-2xl font-bold text-slate-900 dark:text-white">
                                {displayData.fullName}
                            </h1>
                            {shouldShowHeadline ? (
                                <p className="text-base font-medium text-slate-700 dark:text-slate-200">
                                    {displayHeadline}
                                </p>
                            ) : null}
                        </div>
                        {isOwner && (
                            <Button
                                type="button"
                                size="icon"
                                variant="outline"
                                onClick={onEditClick}
                                className="shrink-0 rounded-full border border-slate-200 bg-white p-2 text-slate-400 shadow-sm transition hover:border-cyan-300 hover:text-cyan-600"
                                aria-label="Edit profile"
                            >
                                <Pencil className="size-4" />
                            </Button>
                        )}
                    </div>

                    <div className="flex flex-wrap items-center gap-3 text-sm text-slate-600 dark:text-slate-300">
                        {displayData.location && (
                            <div className="flex items-center gap-1">
                                <MapPin className="size-4 text-slate-400" />
                                {displayData.location}
                            </div>
                        )}
                        {displayData.location &&
                            displayData.languages.length > 0 && (
                                <span className="text-slate-300">•</span>
                            )}
                        {displayData.languages.length > 0 && (
                            <div className="flex items-center gap-1">
                                <Globe className="size-4 text-slate-400" />
                                {displayData.languages.join(", ")}
                            </div>
                        )}
                        {displayData.availability !== "unavailable" && (
                            <>
                                <span className="text-slate-300">•</span>
                                <div
                                    className={cn(
                                        "flex items-center gap-1 font-medium",
                                        displayData.availability === "open"
                                            ? "text-cyan-600"
                                            : "text-amber-600",
                                    )}
                                >
                                    <span
                                        className={cn(
                                            "size-2 rounded-full",
                                            displayData.availability ===
                                                "open"
                                                ? "animate-pulse bg-cyan-500"
                                                : "bg-amber-500",
                                        )}
                                    />
                                    {
                                        availabilityLabels[
                                        displayData.availability
                                        ]
                                    }
                                </div>
                            </>
                        )}
                    </div>

                    {/* Mobile actions */}
                    <div className="flex items-center gap-2 overflow-x-auto pb-2 pt-2 sm:hidden">
                        {renderFollowButton(
                            isFollowing
                                ? "shrink-0 rounded-full shadow-sm"
                                : "shrink-0 rounded-full bg-slate-950 text-white shadow-md hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100",
                        )}
                        {renderMessageButton(
                            "shrink-0 rounded-full bg-cyan-600 text-white shadow-md hover:bg-cyan-700",
                        )}
                    </div>

                    {/* Bio */}
                    {displayData.bio && (
                        <TiptapRichTextPreview
                            fallbackHtml={displayData.bio}
                            className="discover-post-body max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-300"
                        />
                    )}
                </div>
            </div>

            {/* Metrics strip */}
            {metrics.length > 0 && (
                <div className="border-t border-slate-100 bg-slate-50/50 px-6 py-5 dark:bg-slate-900/50 sm:px-8">
                    <div className="grid grid-cols-2 gap-4 divide-x divide-slate-200/60 dark:divide-slate-800 sm:grid-cols-4">
                        {metrics.map((stat) => (
                            <div
                                key={stat.id}
                                className="px-2 first:pl-0 sm:px-4"
                            >
                                <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                                    <MetricIcon id={stat.id} />
                                    {stat.label}
                                </div>
                                <div className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                                    {stat.value}
                                </div>
                                <div className="mt-1 text-xs text-slate-400">
                                    {stat.sub}
                                </div>
                            </div>
                        ))}
                    </div>
                    {isOwner && (
                        <p className="mt-4 text-xs text-slate-400">
                            Reach, engagement and campaign stats are pulled from
                            connected social accounts and completed deals on
                            Tierloom.
                        </p>
                    )}
                </div>
            )}
        </section>
    );
}
