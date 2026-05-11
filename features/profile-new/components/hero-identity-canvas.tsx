"use client";

import {
    Camera,
    CheckCircle2,
    Globe,
    ImageIcon,
    MapPin,
    MessageSquare,
    Pencil,
    Plus,
    Save,
    Share,
    UserPlus,
    UsersRound,
    X,
} from "lucide-react";
import Link from "next/link";
import { useRef, useState, type ChangeEvent } from "react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
    richTextHtmlToPlainText,
    TiptapRichTextEditor,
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

const inputCls =
    "w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 dark:bg-slate-900 dark:border-slate-700 dark:text-white dark:placeholder:text-slate-500";
const labelCls =
    "block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5";

const NAME_PART_MIN_LENGTH = 2;
const NAME_PART_MAX_LENGTH = 50;
const FULL_NAME_MIN_LENGTH = NAME_PART_MIN_LENGTH * 2 + 1;
const FULL_NAME_MAX_LENGTH = NAME_PART_MAX_LENGTH * 2 + 1;
const OPTIONAL_TEXT_MIN_LENGTH = 2;
const HEADLINE_MAX_LENGTH = 160;
const BIO_MAX_LENGTH = 2000;
const LOCATION_MAX_LENGTH = 120;
const LANGUAGE_MAX_LENGTH = 40;

const availabilityLabels = {
    open: "Open for work",
    selective: "Selective availability",
    unavailable: "Unavailable",
} satisfies Record<HeroSectionData["availability"], string>;

type HeroIdentityCanvasProps = {
    data: HeroSectionData;
    isOwner: boolean;
    messageHref?: string;
    isFollowing?: boolean;
    isFollowPending?: boolean;
    onToggleFollow?: () => void;
    onSave: (data: HeroSectionData) => void;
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

function getFullNameError(fullName: string) {
    const parts = fullName.trim().split(/\s+/).filter(Boolean);

    if (parts.length < 2) {
        return "Enter a first and last name.";
    }

    const firstName = parts.slice(0, -1).join(" ");
    const lastName = parts.at(-1) ?? "";

    if (
        firstName.length < NAME_PART_MIN_LENGTH ||
        lastName.length < NAME_PART_MIN_LENGTH
    ) {
        return "First and last name must be at least 2 characters.";
    }

    if (
        firstName.length > NAME_PART_MAX_LENGTH ||
        lastName.length > NAME_PART_MAX_LENGTH
    ) {
        return "First and last name must be 50 characters or fewer.";
    }

    return null;
}

function getOptionalLengthError(
    value: string,
    label: string,
    maxLength: number,
) {
    const trimmed = value.trim();

    if (!trimmed) {
        return null;
    }

    if (trimmed.length < OPTIONAL_TEXT_MIN_LENGTH) {
        return `${label} must be at least 2 characters.`;
    }

    if (trimmed.length > maxLength) {
        return `${label} must be ${maxLength} characters or fewer.`;
    }

    return null;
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
    messageHref,
    isFollowing = false,
    isFollowPending = false,
    onToggleFollow,
    onSave,
    onImageUpload,
}: HeroIdentityCanvasProps) {
    const [isEditing, setIsEditing] = useState(false);
    const [draft, setDraft] = useState<HeroSectionData>(data);
    const [newLanguage, setNewLanguage] = useState("");
    const [uploadingField, setUploadingField] = useState<
        "coverUrl" | "avatarUrl" | null
    >(null);
    const coverFileRef = useRef<HTMLInputElement>(null);
    const avatarFileRef = useRef<HTMLInputElement>(null);

    function openEdit() {
        setDraft({ ...data });
        setIsEditing(true);
    }

    function cancelEdit() {
        setDraft({ ...data });
        setIsEditing(false);
    }

    function handleSave() {
        if (
            getFullNameError(draft.fullName) ||
            getOptionalLengthError(
                draft.headline,
                "Headline",
                HEADLINE_MAX_LENGTH,
            ) ||
            getOptionalLengthError(
                draft.location,
                "Location",
                LOCATION_MAX_LENGTH,
            ) ||
            richTextHtmlToPlainText(draft.bio).length > BIO_MAX_LENGTH
        ) {
            return;
        }

        onSave(draft);
        setIsEditing(false);
    }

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
            return;
        }

        const reader = new FileReader();
        reader.onload = () => {
            const result = reader.result;
            if (typeof result !== "string") return;
            onSave({ ...data, [field]: result });
        };
        reader.readAsDataURL(file);
    }

    function addLanguage() {
        const val = newLanguage.trim();
        if (!val || draft.languages.includes(val)) return;
        setDraft((d) => ({ ...d, languages: [...d.languages, val] }));
        setNewLanguage("");
    }

    function removeLanguage(lang: string) {
        setDraft((d) => ({
            ...d,
            languages: d.languages.filter((l) => l !== lang),
        }));
    }

    const displayData = isEditing ? draft : data;
    const metrics = displayData.metrics ?? [];
    const coverImageUrl = resolveProfileCoverImageUrl(displayData.coverUrl);
    const fullNameError = getFullNameError(draft.fullName);
    const headlineError = getOptionalLengthError(
        draft.headline,
        "Headline",
        HEADLINE_MAX_LENGTH,
    );
    const locationError = getOptionalLengthError(
        draft.location,
        "Location",
        LOCATION_MAX_LENGTH,
    );
    const draftBioPlainText = richTextHtmlToPlainText(draft.bio);
    const canSaveDraft =
        !fullNameError &&
        !headlineError &&
        !locationError &&
        draftBioPlainText.length <= BIO_MAX_LENGTH &&
        draft.location.length <= LOCATION_MAX_LENGTH;
    const displayHeadline = displayData.headline.trim();
    const shouldShowHeadline =
        Boolean(displayHeadline) &&
        displayHeadline.toLowerCase() !==
            displayData.fullName.trim().toLowerCase();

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
                        <Avatar className="h-24 w-24 rounded-full border-4 border-white bg-white shadow-xl dark:border-slate-900 sm:h-32 sm:w-32">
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
                                <button
                                    type="button"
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
                                </button>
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

                {/* Edit mode form */}
                {isOwner && isEditing ? (
                    <div className="space-y-5">
                        <div className="rounded-2xl border border-cyan-200/60 bg-cyan-50/50 p-5 dark:border-cyan-900/30 dark:bg-cyan-950/20">
                            <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-cyan-700 dark:text-cyan-400">
                                Editing identity
                            </p>
                            <div className="space-y-4">
                                <div>
                                    <label className={labelCls}>
                                        Full name
                                    </label>
                                    <input
                                        className={cn(
                                            inputCls,
                                            fullNameError &&
                                                "border-rose-300 focus:border-rose-400 focus:ring-rose-400/20",
                                        )}
                                        placeholder="First and last name"
                                        value={draft.fullName}
                                        required
                                        minLength={FULL_NAME_MIN_LENGTH}
                                        maxLength={FULL_NAME_MAX_LENGTH}
                                        aria-invalid={Boolean(fullNameError)}
                                        aria-describedby={
                                            fullNameError
                                                ? "profile-full-name-error"
                                                : undefined
                                        }
                                        onChange={(e) =>
                                            setDraft((d) => ({
                                                ...d,
                                                fullName: e.target.value,
                                            }))
                                        }
                                    />
                                    {fullNameError ? (
                                        <p
                                            id="profile-full-name-error"
                                            className="mt-1 text-xs text-rose-600"
                                        >
                                            {fullNameError}
                                        </p>
                                    ) : null}
                                </div>
                                <div>
                                    <label className={labelCls}>Headline</label>
                                    <input
                                        className={cn(
                                            inputCls,
                                            headlineError &&
                                                "border-rose-300 focus:border-rose-400 focus:ring-rose-400/20",
                                        )}
                                        placeholder="Your professional headline…"
                                        value={draft.headline}
                                        minLength={OPTIONAL_TEXT_MIN_LENGTH}
                                        maxLength={HEADLINE_MAX_LENGTH}
                                        aria-invalid={Boolean(headlineError)}
                                        aria-describedby={
                                            headlineError
                                                ? "profile-headline-error"
                                                : undefined
                                        }
                                        onChange={(e) =>
                                            setDraft((d) => ({
                                                ...d,
                                                headline: e.target.value,
                                            }))
                                        }
                                    />
                                    {headlineError ? (
                                        <p
                                            id="profile-headline-error"
                                            className="mt-1 text-xs text-rose-600"
                                        >
                                            {headlineError}
                                        </p>
                                    ) : null}
                                </div>
                                <div>
                                    <label className={labelCls}>Bio</label>
                                    <div className="rounded-xl border border-slate-200 bg-white p-1 focus-within:border-cyan-400 focus-within:ring-2 focus-within:ring-cyan-400/20 dark:border-slate-700 dark:bg-slate-900">
                                        <TiptapRichTextEditor
                                            value={draft.bio}
                                            placeholder="Tell brands and agencies who you are..."
                                            editorClassName="min-h-24 max-h-64 overflow-y-auto scrollbar-hide w-full px-2 py-1.5 text-sm leading-7 text-slate-900 dark:text-white focus:outline-none prose-composer"
                                            onChange={(value) =>
                                                setDraft((d) => ({
                                                    ...d,
                                                    bio: value,
                                                }))
                                            }
                                            invalid={
                                                draftBioPlainText.length >
                                                BIO_MAX_LENGTH
                                            }
                                        />
                                    </div>
                                    {draftBioPlainText.length >
                                    BIO_MAX_LENGTH ? (
                                        <p className="mt-1 text-xs text-rose-600">
                                            Bio must be {BIO_MAX_LENGTH}{" "}
                                            characters or fewer.
                                        </p>
                                    ) : null}
                                </div>
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <div>
                                        <label className={labelCls}>
                                            Location
                                        </label>
                                        <input
                                            className={cn(
                                                inputCls,
                                                locationError &&
                                                    "border-rose-300 focus:border-rose-400 focus:ring-rose-400/20",
                                            )}
                                            placeholder="City, Country"
                                            value={draft.location}
                                            minLength={OPTIONAL_TEXT_MIN_LENGTH}
                                            maxLength={LOCATION_MAX_LENGTH}
                                            aria-invalid={Boolean(
                                                locationError,
                                            )}
                                            aria-describedby={
                                                locationError
                                                    ? "profile-location-error"
                                                    : undefined
                                            }
                                            onChange={(e) =>
                                                setDraft((d) => ({
                                                    ...d,
                                                    location: e.target.value,
                                                }))
                                            }
                                        />
                                        {locationError ? (
                                            <p
                                                id="profile-location-error"
                                                className="mt-1 text-xs text-rose-600"
                                            >
                                                {locationError}
                                            </p>
                                        ) : null}
                                    </div>
                                    <div>
                                        <label className={labelCls}>
                                            Availability
                                        </label>
                                        <select
                                            className={inputCls}
                                            value={draft.availability}
                                            onChange={(e) =>
                                                setDraft((d) => ({
                                                    ...d,
                                                    availability: e.target
                                                        .value as HeroSectionData["availability"],
                                                }))
                                            }
                                        >
                                            <option value="open">
                                                Open for work
                                            </option>
                                            <option value="selective">
                                                Selective
                                            </option>
                                            <option value="unavailable">
                                                Unavailable
                                            </option>
                                        </select>
                                    </div>
                                </div>

                                {/* Languages */}
                                <div>
                                    <label className={labelCls}>
                                        Languages
                                    </label>
                                    <div className="mb-2 flex flex-wrap gap-2">
                                        {draft.languages.map((lang) => (
                                            <span
                                                key={lang}
                                                className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-700"
                                            >
                                                {lang}
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        removeLanguage(lang)
                                                    }
                                                    className="text-slate-400 hover:text-rose-500"
                                                >
                                                    <X className="size-3" />
                                                </button>
                                            </span>
                                        ))}
                                    </div>
                                    <div className="flex gap-2">
                                        <input
                                            className={inputCls}
                                            placeholder="Add a language…"
                                            value={newLanguage}
                                            maxLength={LANGUAGE_MAX_LENGTH}
                                            onChange={(e) =>
                                                setNewLanguage(e.target.value)
                                            }
                                            onKeyDown={(e) =>
                                                e.key === "Enter" &&
                                                (e.preventDefault(),
                                                addLanguage())
                                            }
                                        />
                                        <button
                                            type="button"
                                            onClick={addLanguage}
                                            className="shrink-0 rounded-xl border border-slate-200 bg-white p-2 text-slate-500 hover:bg-slate-50"
                                        >
                                            <Plus className="size-4" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="flex gap-3">
                            <Button
                                onClick={handleSave}
                                disabled={!canSaveDraft}
                                className="rounded-full bg-slate-900 text-white hover:bg-slate-800"
                            >
                                <Save className="mr-1.5 size-4" />
                                Save changes
                            </Button>
                            <Button
                                variant="outline"
                                onClick={cancelEdit}
                                className="rounded-full"
                            >
                                Cancel
                            </Button>
                        </div>
                    </div>
                ) : (
                    /* View mode */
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
                                <button
                                    onClick={openEdit}
                                    className="shrink-0 rounded-full border border-slate-200 bg-white p-2 text-slate-400 shadow-sm transition hover:border-cyan-300 hover:text-cyan-600"
                                    aria-label="Edit profile"
                                >
                                    <Pencil className="size-4" />
                                </button>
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
                )}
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
                <div className="mt-1 text-xs text-slate-400">{stat.sub}</div>
              </div>
            ))}
          </div>
          {isOwner && (
            <p className="mt-4 text-xs text-slate-400">
              Reach, engagement and campaign stats are pulled from connected social accounts and completed deals on Tierloom.
            </p>
          )}
        </div>
      )}
    </section>
  );
}
