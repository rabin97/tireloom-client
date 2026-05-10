"use client";

import LinkExtension from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import type { JSONContent } from "@tiptap/core";
import {
    AlignLeft,
    ArrowRight,
    BadgeCheck,
    Calendar,
    Check,
    Compass,
    Copy,
    FileStack,
    FileText,
    Globe,
    Image as ImageIcon,
    Lock,
    Megaphone,
    MessageCircle,
    Play,
    PenLine,
    Edit3,
    Plus,
    Repeat2,
    Send,
    Sparkles,
    Target,
    ThumbsUp,
    Users,
    Video,
    X,
} from "lucide-react";
import { Dialog as DialogPrimitive } from "radix-ui";
import { useCallback, useEffect, useRef, useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { DialogOverlay, DialogPortal, Dialog } from "@/components/ui/dialog";
import { sanitizeRichTextHtml } from "@/lib/sanitize-html";
import { cn } from "@/lib/utils";
import type {
    ComposerCategoryId,
    ComposerMediaType,
    DiscoverViewer,
} from "./discover-page";

// ── Types ─────────────────────────────────────────────────────────────────────

export type PostTypeId =
    | "post"
    | "collab"
    | "announcement"
    | "ugc"
    | "recap"
    | "milestone";
type ComposerStep = "picker" | "compose";

export type PostComposerDialogSubmitData = {
    categoryId: ComposerCategoryId;
    headline: string;
    body: string;
    bodyJson: JSONContent;
    media: ComposerMediaType;
    secondaryTags: string[];
    typeLabel: string;
    highlights: string[];
    tags: string[];
    visibility: "Public" | "Followers";
};

// ── Static data ───────────────────────────────────────────────────────────────

type PostTypeDef = {
    id: PostTypeId;
    categoryId: ComposerCategoryId;
    label: string;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    icon: React.ComponentType<any>;
    help: string;
    placeholder: string;
    headlinePh: string;
    iconWrapperCn: string;
    iconCn: string;
};

const POST_TYPES: PostTypeDef[] = [
    {
        id: "post",
        categoryId: "announcement",
        label: "Normal Post",
        icon: MessageCircle,
        help: "Share your thoughts, updates, ideas, or quick notes.",
        placeholder: "Share your thoughts...",
        headlinePh: "Title (optional)",
        iconWrapperCn: "border-sky-500/25 bg-sky-50 dark:border-sky-400/30 dark:bg-sky-400/[0.08]",
        iconCn: "text-sky-600 dark:text-sky-300",
    },
    {
        id: "collab",
        categoryId: "brand_collab",
        label: "Brand Collab",
        icon: Sparkles,
        help: "Find creators, announce partnership needs, or share a paid collab.",
        placeholder: "Describe the collab — what you're making and who you want to make it with…",
        headlinePh: "e.g. Looking for 3 beauty creators for our spring drop",
        iconWrapperCn: "border-cyan-500/25 bg-cyan-50 dark:border-cyan-400/30 dark:bg-cyan-400/[0.08]",
        iconCn: "text-cyan-600 dark:text-cyan-300",
    },
    {
        id: "announcement",
        categoryId: "announcement",
        label: "Announcement",
        icon: Megaphone,
        help: "Updates, launches, company news. Clean editorial post.",
        placeholder: "Share an update, launch, or news…",
        headlinePh: "Headline (optional)",
        iconWrapperCn: "border-amber-500/25 bg-amber-50 dark:border-amber-400/30 dark:bg-amber-400/[0.08]",
        iconCn: "text-amber-600 dark:text-amber-300",
    },
    {
        id: "ugc",
        categoryId: "ugc_video",
        label: "UGC Video",
        icon: Video,
        help: "Showcase reels, samples, or UGC requests.",
        placeholder: "Hook, script angle, or what makes this clip work…",
        headlinePh: "Video title",
        iconWrapperCn: "border-violet-500/25 bg-violet-50 dark:border-violet-400/30 dark:bg-violet-400/[0.08]",
        iconCn: "text-violet-600 dark:text-violet-300",
    },
    {
        id: "recap",
        categoryId: "collab_recap",
        label: "Collab Recap",
        icon: Copy,
        help: "Case-study post for a completed collaboration. Show the proof.",
        placeholder: "What was delivered? Numbers and outcomes…",
        headlinePh: "Recap title — e.g. Bouquet Goods · Spring '26",
        iconWrapperCn: "border-emerald-500/25 bg-emerald-50 dark:border-emerald-400/30 dark:bg-emerald-400/[0.08]",
        iconCn: "text-emerald-600 dark:text-emerald-300",
    },
    {
        id: "milestone",
        categoryId: "milestone",
        label: "Milestone",
        icon: Target,
        help: "Followers, revenue, awards, tier upgrades. Celebration card.",
        placeholder: "Tell the story behind the number…",
        headlinePh: "Milestone title (optional)",
        iconWrapperCn: "border-orange-500/25 bg-orange-50 dark:border-orange-400/30 dark:bg-orange-400/[0.08]",
        iconCn: "text-orange-600 dark:text-orange-300",
    },
];

const SECONDARY_TAGS: Record<PostTypeId, string[]> = {
    post: [],
    collab: ["UGC", "Paid", "Looking for creators", "Looking for brands", "Product launch", "Long-term"],
    announcement: ["Product", "Pricing", "Hiring", "Press", "Feature"],
    ugc: ["Reel", "TikTok", "Shorts", "YouTube", "Voiceover", "Trending audio"],
    recap: ["Skincare", "Food", "Fashion", "Tech", "Travel", "Wellness"],
    milestone: ["Followers", "Revenue", "Award", "Tier upgrade", "Review"],
};

const MEDIA_OPTIONS: Array<{
    id: ComposerMediaType;
    label: string;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    icon: React.ComponentType<any>;
}> = [
    { id: null, label: "Text only", icon: AlignLeft },
    { id: "image", label: "Image", icon: ImageIcon },
    { id: "video", label: "Video", icon: Video },
    { id: "pdf", label: "PDF", icon: FileText },
];

const TYPE_STRIP_GRADIENTS: Record<PostTypeId, string> = {
    post: "from-sky-600 to-cyan-400",
    collab: "from-cyan-600 to-sky-400",
    announcement: "from-amber-700 to-amber-400",
    ugc: "from-violet-700 to-fuchsia-500",
    recap: "from-emerald-700 to-emerald-400",
    milestone: "from-orange-700 to-orange-400",
};

const triggerToneStyles = {
    cyan: {
        accent: "from-cyan-300 via-sky-500 to-teal-300",
    },
    amber: {
        accent: "from-amber-300 via-orange-400 to-yellow-300",
    },
    violet: {
        accent: "from-violet-300 via-fuchsia-400 to-sky-300",
    },
} as const;

const composerTriggerQuickActions: Array<{
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    mediaType: ComposerMediaType;
    postType: PostTypeId;
}> = [
    {
        label: "Photo",
        icon: ImageIcon,
        mediaType: "image",
        postType: "recap",
    },
    {
        label: "Video",
        icon: Video,
        mediaType: "video",
        postType: "ugc",
    },
    {
        label: "Document",
        icon: FileStack,
        mediaType: "pdf",
        postType: "recap",
    },
    {
        label: "Announcement",
        icon: Megaphone,
        mediaType: null,
        postType: "announcement",
    },
    {
        label: "UGC",
        icon: Sparkles,
        mediaType: "video",
        postType: "ugc",
    },
];

// ── Small reusable primitives ─────────────────────────────────────────────────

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
    className,
    fallbackClassName,
}: {
    name: string;
    avatarUrl?: string;
    className?: string;
    fallbackClassName?: string;
}) {
    return (
        <Avatar className={className}>
            {avatarUrl ? (
                <AvatarImage src={avatarUrl} alt={`${name} profile picture`} />
            ) : null}
            <AvatarFallback className={fallbackClassName}>
                {getInitials(name)}
            </AvatarFallback>
        </Avatar>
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

function currentActorTone(role: DiscoverViewer["systemRole"]) {
    if (role === "BRAND") {
        return "amber" as const;
    }

    if (role === "AGENCY") {
        return "violet" as const;
    }

    return "cyan" as const;
}

function EyebrowLabel({ children }: { children: React.ReactNode }) {
    return (
        <span className="text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
            {children}
        </span>
    );
}

function SmallInput({
    placeholder,
    value,
    onChange,
    type = "text",
}: {
    placeholder?: string;
    value: string;
    onChange: (v: string) => void;
    type?: string;
}) {
    return (
        <input
            type={type}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            className="h-9 w-full rounded-[10px] border border-slate-200 bg-white px-3 text-[0.85rem] text-slate-950 placeholder:text-slate-400 transition-all duration-150 focus:border-cyan-500 focus:bg-cyan-50/30 focus:outline-none focus:ring-2 focus:ring-cyan-400/[0.15] dark:border-white/[0.12] dark:bg-white/[0.02] dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-cyan-400 dark:focus:bg-cyan-400/[0.03]"
        />
    );
}

function Segmented({
    value,
    options,
    onChange,
}: {
    value: string;
    options: string[];
    onChange: (v: string) => void;
}) {
    return (
        <div className="inline-flex flex-wrap gap-0.5 rounded-[10px] border border-slate-200 bg-slate-100/80 p-0.5 dark:border-white/[0.12] dark:bg-white/[0.04]">
            {options.map((o) => (
                <button
                    key={o}
                    type="button"
                    onClick={() => onChange(o)}
                    className={cn(
                        "rounded-[7px] px-2.5 py-1.5 text-[0.73rem] font-semibold transition-all duration-100",
                        value === o
                            ? "bg-white text-cyan-700 shadow-sm dark:bg-cyan-400/[0.14] dark:text-cyan-300 dark:shadow-none"
                            : "text-slate-500 hover:text-slate-950 dark:text-slate-400 dark:hover:text-slate-200",
                    )}
                >
                    {o}
                </button>
            ))}
        </div>
    );
}

// ── Type-specific form sections ───────────────────────────────────────────────

type FormSectionProps = {
    fields: Record<string, string>;
    set: (k: string, v: string) => void;
};

function CollabForm({ fields, set }: FormSectionProps) {
    return (
        <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2 flex flex-col gap-1.5">
                <EyebrowLabel>Campaign goal</EyebrowLabel>
                <SmallInput placeholder="e.g. Drive trial of our spring drop" value={fields.goal ?? ""} onChange={(v) => set("goal", v)} />
            </div>
            <div className="flex flex-col gap-1.5">
                <EyebrowLabel>Niche</EyebrowLabel>
                <SmallInput placeholder="Beauty, Lifestyle…" value={fields.niche ?? ""} onChange={(v) => set("niche", v)} />
            </div>
            <div className="flex flex-col gap-1.5">
                <EyebrowLabel>Budget range</EyebrowLabel>
                <SmallInput placeholder="$1,000 – $3,000" value={fields.budget ?? ""} onChange={(v) => set("budget", v)} />
            </div>
            <div className="col-span-2 flex flex-col gap-1.5">
                <EyebrowLabel>Deliverables</EyebrowLabel>
                <SmallInput placeholder="2 reels + 1 grid post" value={fields.deliverables ?? ""} onChange={(v) => set("deliverables", v)} />
            </div>
            <div className="flex flex-col gap-1.5">
                <EyebrowLabel>Deadline</EyebrowLabel>
                <SmallInput type="date" value={fields.deadline ?? ""} onChange={(v) => set("deadline", v)} />
            </div>
            <div className="flex flex-col gap-1.5">
                <EyebrowLabel>Who can apply</EyebrowLabel>
                <Segmented value={fields.audience ?? "Creator"} options={["Creator", "Brand", "Agency"]} onChange={(v) => set("audience", v)} />
            </div>
            <div className="col-span-2 flex flex-col gap-1.5">
                <EyebrowLabel>Primary CTA</EyebrowLabel>
                <Segmented value={fields.cta ?? "Apply"} options={["Apply", "Message", "View Campaign"]} onChange={(v) => set("cta", v)} />
            </div>
        </div>
    );
}

function AnnouncementForm({ fields, set }: FormSectionProps) {
    return (
        <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2 flex flex-col gap-1.5">
                <EyebrowLabel>Optional link</EyebrowLabel>
                <SmallInput placeholder="https://…" value={fields.link ?? ""} onChange={(v) => set("link", v)} />
            </div>
            <div className="flex flex-col gap-1.5">
                <EyebrowLabel>CTA label</EyebrowLabel>
                <SmallInput placeholder="Learn more" value={fields.cta ?? ""} onChange={(v) => set("cta", v)} />
            </div>
        </div>
    );
}

function UGCForm({ fields, set }: FormSectionProps) {
    return (
        <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2 flex flex-col gap-1.5">
                <EyebrowLabel>Platform style</EyebrowLabel>
                <Segmented value={fields.platform ?? "Reel"} options={["Reel", "TikTok", "Shorts", "YouTube"]} onChange={(v) => set("platform", v)} />
            </div>
            <div className="col-span-2 flex flex-col gap-1.5">
                <EyebrowLabel>Hook / angle</EyebrowLabel>
                <SmallInput placeholder="Open with the unboxing close-up" value={fields.hook ?? ""} onChange={(v) => set("hook", v)} />
            </div>
            <div className="flex flex-col gap-1.5">
                <EyebrowLabel>Linked product</EyebrowLabel>
                <SmallInput placeholder="Bouquet Goods · Spring '26" value={fields.linked ?? ""} onChange={(v) => set("linked", v)} />
            </div>
            <div className="flex flex-col gap-1.5">
                <EyebrowLabel>Duration</EyebrowLabel>
                <SmallInput placeholder="00:18" value={fields.duration ?? ""} onChange={(v) => set("duration", v)} />
            </div>
            <div className="col-span-2 flex flex-col gap-1.5">
                <EyebrowLabel>Usage rights</EyebrowLabel>
                <Segmented value={fields.rights ?? "Organic"} options={["Organic", "Paid ads", "Portfolio"]} onChange={(v) => set("rights", v)} />
            </div>
        </div>
    );
}

function RecapForm({ fields, set }: FormSectionProps) {
    return (
        <div className="grid gap-3">
            <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                    <EyebrowLabel>Brand / creator</EyebrowLabel>
                    <SmallInput placeholder="Bouquet Goods" value={fields.partner ?? ""} onChange={(v) => set("partner", v)} />
                </div>
                <div className="flex flex-col gap-1.5">
                    <EyebrowLabel>Campaign link</EyebrowLabel>
                    <SmallInput placeholder="https://…" value={fields.link ?? ""} onChange={(v) => set("link", v)} />
                </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
                <div className="flex flex-col gap-1.5">
                    <EyebrowLabel>Views</EyebrowLabel>
                    <SmallInput placeholder="412k" value={fields.views ?? ""} onChange={(v) => set("views", v)} />
                </div>
                <div className="flex flex-col gap-1.5">
                    <EyebrowLabel>Engagement</EyebrowLabel>
                    <SmallInput placeholder="6.4%" value={fields.eng ?? ""} onChange={(v) => set("eng", v)} />
                </div>
                <div className="flex flex-col gap-1.5">
                    <EyebrowLabel>Conversions</EyebrowLabel>
                    <SmallInput placeholder="1,204" value={fields.conv ?? ""} onChange={(v) => set("conv", v)} />
                </div>
            </div>
            <div className="flex flex-col gap-1.5">
                <EyebrowLabel>What was delivered</EyebrowLabel>
                <SmallInput placeholder="2 reels + 1 grid + 1 newsletter feature" value={fields.delivered ?? ""} onChange={(v) => set("delivered", v)} />
            </div>
            <div className="flex flex-col gap-1.5">
                <EyebrowLabel>Testimonial / quote</EyebrowLabel>
                <SmallInput placeholder='"Mira showed up in every meeting…"' value={fields.quote ?? ""} onChange={(v) => set("quote", v)} />
            </div>
        </div>
    );
}

function MilestoneForm({ fields, set }: FormSectionProps) {
    return (
        <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2 flex flex-col gap-1.5">
                <EyebrowLabel>Type</EyebrowLabel>
                <Segmented
                    value={fields.kind ?? "Followers"}
                    options={["Followers", "Revenue", "Award", "Tier upgrade"]}
                    onChange={(v) => set("kind", v)}
                />
            </div>
            <div className="flex flex-col gap-1.5">
                <EyebrowLabel>Number / achievement</EyebrowLabel>
                <SmallInput placeholder="1,000,000 followers" value={fields.value ?? ""} onChange={(v) => set("value", v)} />
            </div>
            <div className="flex flex-col gap-1.5">
                <EyebrowLabel>Date</EyebrowLabel>
                <SmallInput type="date" value={fields.date ?? ""} onChange={(v) => set("date", v)} />
            </div>
            <div className="col-span-2 flex flex-col gap-1.5">
                <EyebrowLabel>Shoutout (optional)</EyebrowLabel>
                <SmallInput placeholder="Thanks to the Bouquet team for the trust…" value={fields.shoutout ?? ""} onChange={(v) => set("shoutout", v)} />
            </div>
        </div>
    );
}

const TYPE_FORMS: Record<PostTypeId, React.ComponentType<FormSectionProps>> = {
    post: function NormalPostForm() {
        return null;
    },
    collab: CollabForm,
    announcement: AnnouncementForm,
    ugc: UGCForm,
    recap: RecapForm,
    milestone: MilestoneForm,
};

// ── Tiptap body editor ────────────────────────────────────────────────────────

const ComposerLinkExtension = LinkExtension.configure({
    openOnClick: false,
    autolink: true,
    HTMLAttributes: {
        class: "text-cyan-400 hover:underline",
        rel: "noopener noreferrer nofollow",
        target: "_blank",
    },
    isAllowedUri: (url, { defaultValidate }) => {
        if (!defaultValidate(url)) return false;
        try {
            const parsed = new URL(url, "https://tierloom.local");
            return (
                parsed.protocol === "http:" ||
                parsed.protocol === "https:" ||
                parsed.protocol === "mailto:"
            );
        } catch {
            return false;
        }
    },
});

function BodyEditor({
    placeholder,
    body,
    onBodyChange,
}: {
    placeholder: string;
    body: string;
    onBodyChange: (html: string, json: JSONContent) => void;
}) {
    const editor = useEditor({
        extensions: [
            StarterKit,
            ComposerLinkExtension,
            Placeholder.configure({ placeholder }),
        ],
        content: body || "",
        immediatelyRender: false,
        editorProps: {
            attributes: {
                class: "min-h-[120px] max-h-[200px] overflow-y-auto w-full px-3 py-2.5 text-[0.88rem] leading-[1.55] text-slate-950 dark:text-slate-100 focus:outline-none [&_.ProseMirror-trailingBreak]:hidden scrollbar-hide",
                "aria-label": "Post body",
                "aria-multiline": "true",
            },
        },
        onUpdate: ({ editor }) => {
            onBodyChange(editor.getHTML(), editor.getJSON());
        },
    });

    const prevBodyRef = useRef(body);
    useEffect(() => {
        if (!editor) return;
        if (!body && prevBodyRef.current) {
            editor.commands.clearContent(true);
        }
        prevBodyRef.current = body;
    }, [body, editor]);

    return (
        <div className="relative w-full overflow-hidden rounded-[12px] border border-slate-200 bg-white transition-all duration-150 focus-within:border-cyan-500 focus-within:bg-cyan-50/30 focus-within:ring-2 focus-within:ring-cyan-400/[0.15] dark:border-white/[0.12] dark:bg-white/[0.02] dark:focus-within:border-cyan-400 dark:focus-within:bg-cyan-400/[0.03]">
            <EditorContent editor={editor} />
        </div>
    );
}

// ── Live preview card ─────────────────────────────────────────────────────────

function PreviewCard({
    type,
    headline,
    bodyHtml,
    fields,
    secondary,
    media,
    user,
}: {
    type: PostTypeId;
    headline: string;
    bodyHtml: string;
    fields: Record<string, string>;
    secondary: string[];
    media: ComposerMediaType;
    user: DiscoverViewer;
}) {
    const pt = POST_TYPES.find((t) => t.id === type)!;
    const gradient = TYPE_STRIP_GRADIENTS[type];
    const sanitizedBody = sanitizeRichTextHtml(bodyHtml);
    const userName =
        [user.firstName, user.lastName].filter(Boolean).join(" ") || user.username || "You";
    const initials = userName
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((p: string) => p[0]?.toUpperCase())
        .join("");

    const ReactionBar = (
        <div className="grid grid-cols-4 border-t border-slate-200 dark:border-white/[0.06]">
            {(
                [
                    [ThumbsUp, "Like"],
                    [MessageCircle, "Comment"],
                    [Repeat2, "Repost"],
                    [Send, "Send"],
                ] as const
            ).map(([Icon, label]) => (
                <div
                    key={label}
                    className="flex items-center justify-center gap-1.5 py-2.5 text-[0.68rem] font-semibold text-slate-500 dark:text-slate-400"
                >
                    <Icon className="size-3" />
                    {label}
                </div>
            ))}
        </div>
    );

    return (
        <div className="overflow-hidden rounded-[14px] border border-slate-200 bg-white text-sm shadow-sm dark:border-white/[0.08] dark:bg-[#0e1a2c] dark:shadow-none">
            {/* Type strip */}
            <div
                className={cn(
                    "flex items-center gap-2 bg-gradient-to-r px-3.5 py-2 text-[0.64rem] font-bold uppercase tracking-[0.14em] text-white",
                    gradient,
                )}
            >
                <pt.icon className="size-3" />
                <span>{pt.label}</span>
                <span className="ml-auto flex gap-1">
                    {secondary.slice(0, 2).map((t) => (
                        <span
                            key={t}
                            className="rounded-full bg-white/20 px-1.5 py-0.5 text-[0.52rem] tracking-[0.1em]"
                        >
                            {t}
                        </span>
                    ))}
                    {secondary.length > 2 && (
                        <span className="rounded-full bg-white/20 px-1.5 py-0.5 text-[0.52rem]">
                            +{secondary.length - 2}
                        </span>
                    )}
                </span>
            </div>

            {/* Author row */}
            <div className="flex items-start gap-2.5 px-3.5 pb-2 pt-3">
                <div className="grid size-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-cyan-300 via-sky-400 to-teal-300 text-[11px] font-bold text-slate-950">
                    {initials}
                </div>
                <div>
                    <div className="flex items-center gap-1 text-[0.84rem] font-semibold text-slate-950 dark:text-slate-100">
                        {userName}
                        <BadgeCheck className="size-3 text-cyan-400" />
                    </div>
                    <div className="text-[0.68rem] text-slate-500 dark:text-slate-400">just now · public</div>
                </div>
            </div>

            {/* Headline */}
            {headline && (
                <div className="px-3.5 pb-1.5 font-heading text-[0.98rem] font-semibold leading-snug text-slate-950 dark:text-slate-100">
                    {headline}
                </div>
            )}

            {/* Body */}
            <div className="px-3.5 pb-3">
                {sanitizedBody ? (
                    <div
                        className="prose-sm text-[0.8rem] leading-[1.5] text-slate-700 dark:prose-invert dark:text-slate-300 [&_a]:text-cyan-600 dark:[&_a]:text-cyan-400 [&_a]:no-underline hover:[&_a]:underline"
                        dangerouslySetInnerHTML={{ __html: sanitizedBody }}
                    />
                ) : (
                    <div className="text-[0.8rem] italic text-slate-400 dark:text-slate-500">
                        Your post body will appear here…
                    </div>
                )}
            </div>

            {/* Type-specific extras */}
            {type === "collab" &&
                (fields.budget || fields.niche || fields.deadline) && (
                    <div className="mx-3.5 mb-3 grid grid-cols-3 overflow-hidden rounded-[10px] border border-cyan-400/[0.2] bg-cyan-400/[0.04]">
                        {(
                            [
                                ["Budget", fields.budget],
                                ["Niche", fields.niche],
                                ["Deadline", fields.deadline],
                            ] as const
                        ).map(([l, v]) => (
                            <div key={l} className="px-3 py-2.5">
                                <div className="text-[0.58rem] font-bold uppercase tracking-[0.12em] text-slate-500">
                                    {l}
                                </div>
                                <div className="mt-0.5 text-[0.86rem] font-semibold text-slate-950 dark:text-slate-100">
                                    {v || "—"}
                                </div>
                            </div>
                        ))}
                    </div>
                )}

            {type === "ugc" && media === "video" && (
                <div className="relative mx-3.5 mb-3 max-h-[120px] overflow-hidden rounded-[10px] aspect-video bg-slate-900">
                    <div className="absolute inset-0 bg-gradient-to-br from-violet-600/60 to-fuchsia-500/60" />
                    <div className="absolute inset-0 grid place-items-center">
                        <div className="grid size-10 place-items-center rounded-full bg-white/90">
                            <Play className="ml-0.5 size-4 text-slate-950" />
                        </div>
                    </div>
                    {fields.platform && (
                        <div className="absolute left-2 top-2 rounded-full bg-black/50 px-2 py-0.5 text-[0.58rem] font-semibold text-white backdrop-blur-sm">
                            {fields.platform}
                        </div>
                    )}
                    {fields.duration && (
                        <div className="absolute bottom-2 right-2 rounded bg-black/60 px-1.5 py-0.5 font-mono text-[0.6rem] text-white">
                            {fields.duration}
                        </div>
                    )}
                </div>
            )}

            {type === "recap" &&
                (fields.views || fields.eng || fields.conv) && (
                    <div className="mx-3.5 mb-3 grid grid-cols-3 overflow-hidden rounded-[10px] border border-emerald-400/[0.2] bg-emerald-400/[0.04]">
                        {(
                            [
                                ["Views", fields.views],
                                ["Engagement", fields.eng],
                                ["Conv.", fields.conv],
                            ] as const
                        ).map(([l, v]) => (
                            <div key={l} className="px-3 py-2.5">
                                <div className="text-[0.58rem] font-bold uppercase tracking-[0.12em] text-slate-500">
                                    {l}
                                </div>
                                <div className="mt-0.5 tabular-nums text-[0.88rem] font-semibold text-slate-950 dark:text-slate-100">
                                    {v || "—"}
                                </div>
                            </div>
                        ))}
                    </div>
                )}

            {type === "milestone" && fields.value && (
                <div className="mx-3.5 mb-3 rounded-[10px] border border-orange-400/[0.2] bg-gradient-to-br from-orange-500/[0.16] to-cyan-400/[0.06] p-4 text-center">
                    <div className="font-heading text-[1.75rem] font-semibold leading-none text-slate-950 dark:text-slate-100">
                        {fields.value}
                    </div>
                    <div className="mt-1.5 text-[0.62rem] font-bold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">
                        {fields.kind || "Milestone"}
                    </div>
                </div>
            )}

            {ReactionBar}
        </div>
    );
}

// ── Main dialog ───────────────────────────────────────────────────────────────

export type PostComposerDialogProps = {
    user: DiscoverViewer;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    isSubmitting: boolean;
    submitError: string | null;
    onSubmit: (data: PostComposerDialogSubmitData) => Promise<boolean>;
    onResetDraft?: () => void;
    initialType?: PostTypeId | null;
    initialMedia?: ComposerMediaType;
};

export function PostComposerDialog({
    user,
    open,
    onOpenChange,
    isSubmitting,
    submitError,
    onSubmit,
    onResetDraft,
    initialType = null,
    initialMedia = null,
}: PostComposerDialogProps) {
    const [step, setStep] = useState<ComposerStep>(
        initialType ? "compose" : "picker",
    );
    const [type, setType] = useState<PostTypeId | null>(initialType);
    const [headline, setHeadline] = useState("");
    const [body, setBody] = useState("");
    const [bodyJson, setBodyJson] = useState<JSONContent>({
        type: "doc",
        content: [{ type: "paragraph" }],
    });
    const [secondary, setSecondary] = useState<string[]>([]);
    const [fields, setFields] = useState<Record<string, string>>({});
    const [media, setMedia] = useState<ComposerMediaType>(
        initialMedia ?? (initialType === "ugc" ? "video" : null),
    );
    const [visibility, setVisibility] = useState<"Public" | "Followers">("Public");

    const activeType = type ? POST_TYPES.find((t) => t.id === type) : null;

    const set = useCallback((k: string, v: string) => {
        setFields((f) => ({ ...f, [k]: v }));
    }, []);

    const toggleTag = useCallback((t: string) => {
        setSecondary((s) =>
            s.includes(t) ? s.filter((x) => x !== t) : [...s, t],
        );
    }, []);

    const handleBodyChange = useCallback((html: string, json: JSONContent) => {
        setBody(html);
        setBodyJson(json);
    }, []);

    const reset = useCallback(() => {
        setStep("picker");
        setType(null);
        setHeadline("");
        setBody("");
        setBodyJson({ type: "doc", content: [{ type: "paragraph" }] });
        setSecondary([]);
        setFields({});
        setMedia(null);
        setVisibility("Public");
        onResetDraft?.();
    }, [onResetDraft]);

    const pickType = useCallback((id: PostTypeId) => {
        setType(id);
        setStep("compose");
        setFields({});
        setSecondary([]);
        // Smart defaults
        if (id === "ugc") setMedia("video");
        else setMedia(null);
    }, []);

    const bodyPlainText = body.replace(/<[^>]*>/g, "").trim();
    const canPost =
        bodyPlainText ||
        headline.trim() ||
        (type === "milestone" && fields.value) ||
        (type === "ugc" && fields.linked);

    const buildHighlights = useCallback(
        (t: PostTypeId, f: Record<string, string>): string[] => {
            const h: string[] = [];
            if (t === "collab") {
                if (f.budget) h.push(`Budget: ${f.budget}`);
                if (f.niche) h.push(`Niche: ${f.niche}`);
                if (f.deliverables) h.push(`Deliverables: ${f.deliverables}`);
                if (f.deadline) h.push(`Deadline: ${f.deadline}`);
                if (f.goal) h.push(`Goal: ${f.goal}`);
                if (f.audience) h.push(`For: ${f.audience}s`);
                if (f.cta) h.push(`CTA: ${f.cta}`);
            } else if (t === "ugc") {
                if (f.platform) h.push(`Platform: ${f.platform}`);
                if (f.hook) h.push(`Hook: ${f.hook}`);
                if (f.linked) h.push(`Campaign: ${f.linked}`);
                if (f.duration) h.push(`Duration: ${f.duration}`);
                if (f.rights) h.push(`Rights: ${f.rights}`);
            } else if (t === "recap") {
                if (f.partner) h.push(`Brand: ${f.partner}`);
                if (f.views) h.push(`Views: ${f.views}`);
                if (f.eng) h.push(`Engagement: ${f.eng}`);
                if (f.conv) h.push(`Conversions: ${f.conv}`);
                if (f.delivered) h.push(`Delivered: ${f.delivered}`);
                if (f.quote) h.push(`Quote: ${f.quote}`);
            } else if (t === "milestone") {
                if (f.value) h.push(`Achievement: ${f.value}`);
                if (f.kind) h.push(`Type: ${f.kind}`);
                if (f.shoutout) h.push(`Shoutout: ${f.shoutout}`);
            } else if (t === "announcement") {
                if (f.link) h.push(`Link: ${f.link}`);
                if (f.cta) h.push(`CTA: ${f.cta}`);
            }
            return h;
        },
        [],
    );

    const handleSubmit = useCallback(async () => {
        if (!type || !activeType || isSubmitting) return;

        const data: PostComposerDialogSubmitData = {
            categoryId: activeType.categoryId,
            headline,
            body,
            bodyJson,
            media,
            secondaryTags: secondary,
            typeLabel: activeType.label,
            highlights: buildHighlights(type, fields),
            tags: secondary,
            visibility,
        };

        const ok = await onSubmit(data);
        if (ok) {
            reset();
        }
    }, [
        type,
        activeType,
        isSubmitting,
        headline,
        body,
        bodyJson,
        media,
        secondary,
        fields,
        visibility,
        onSubmit,
        reset,
        buildHighlights,
    ]);

    // Esc in compose step goes back to picker instead of closing
    useEffect(() => {
        if (!open) return;
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape" && step === "compose") {
                e.stopPropagation();
                setStep("picker");
            }
        };
        window.addEventListener("keydown", onKey, true);
        return () => window.removeEventListener("keydown", onKey, true);
    }, [open, step]);

    // Reset when dialog closes
    useEffect(() => {
        if (!open) {
            const t = setTimeout(reset, 300);
            return () => clearTimeout(t);
        }
    }, [open, reset]);

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogPortal>
                <DialogOverlay />
                <DialogPrimitive.Content
                    aria-label="New post composer"
                    className={cn(
                        "fixed left-[50%] top-[50%] z-50 flex w-[calc(100vw-32px)] translate-x-[-50%] translate-y-[-50%] flex-col gap-0 overflow-hidden rounded-[22px] border border-slate-200 bg-white text-slate-950 shadow-[0_30px_80px_rgba(15,23,42,0.18)] duration-200 dark:border-white/[0.07] dark:bg-[#0a1220] dark:text-slate-100 dark:shadow-[0_30px_80px_rgba(0,0,0,0.6)]",
                        "data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[state=closed]:slide-out-to-left-1/2 data-[state=closed]:slide-out-to-top-[48%] data-[state=open]:slide-in-from-left-1/2 data-[state=open]:slide-in-from-top-[48%]",
                        step === "picker"
                            ? "max-w-[1040px]"
                            : "max-w-[1120px]",
                    )}
                    style={{ maxHeight: "calc(100vh - 80px)" }}
                >
                    {/* ── Header ─────────────────────────────────────────── */}
                    <div className="flex shrink-0 items-center gap-3.5 border-b border-slate-200 px-6 py-5 dark:border-white/[0.06]">
                        <div className="grid size-11 shrink-0 place-items-center rounded-full border border-cyan-500/25 bg-cyan-50 text-cyan-600 dark:border-cyan-400/35 dark:bg-cyan-400/10 dark:text-cyan-300">
                            {step === "picker" ? (
                                <PenLine className="size-[18px] stroke-[1.8]" />
                            ) : (
                                <Edit3 className="size-[18px] stroke-[1.8]" />
                            )}
                        </div>
                        <div className="min-w-0 flex-1">
                            <h3 className="font-heading text-[1.35rem] font-semibold leading-none tracking-[-0.005em] text-slate-950 dark:text-slate-100">
                                New Post
                            </h3>
                            <p className="mt-1 text-[0.8rem] text-slate-500 dark:text-slate-400">
                                {step === "picker"
                                    ? "Pick a post type to begin"
                                    : "Fill in the details — your card updates live"}
                            </p>
                        </div>

                        {/* Step pips */}
                        <div className="mr-4 flex items-center gap-6">
                            {(["picker", "compose"] as const).map((s, i) => {
                                const done = step === "compose" && s === "picker";
                                const active = step === s;
                                return (
                                    <span
                                        key={s}
                                        className={cn(
                                            "flex items-center gap-2 text-[0.72rem] font-semibold uppercase tracking-[0.04em]",
                                            active
                                                ? "text-cyan-600 dark:text-cyan-300"
                                                : done
                                                  ? "text-slate-500 dark:text-slate-400"
                                                  : "text-slate-400 dark:text-slate-500",
                                        )}
                                    >
                                        <span
                                            className={cn(
                                                "grid size-[22px] place-items-center rounded-full border text-[0.68rem]",
                                                active
                                                    ? "border-cyan-500/40 bg-cyan-50 text-cyan-700 dark:border-cyan-400/50 dark:bg-cyan-400/[0.16] dark:text-cyan-300"
                                                    : done
                                                      ? "border-cyan-500/25 bg-cyan-50/70 text-cyan-600 dark:border-cyan-400/25 dark:bg-cyan-400/[0.04] dark:text-cyan-400"
                                                      : "border-slate-200 bg-slate-100 text-slate-500 dark:border-white/[0.08] dark:bg-white/[0.06] dark:text-slate-400",
                                            )}
                                        >
                                            {done ? (
                                                <Check className="size-[11px]" />
                                            ) : (
                                                i + 1
                                            )}
                                        </span>
                                        {s === "picker" ? "Type" : "Compose"}
                                    </span>
                                );
                            })}
                        </div>

                        <button
                            type="button"
                            onClick={() => onOpenChange(false)}
                            className="grid size-9 place-items-center rounded-full text-slate-500 transition-all hover:bg-slate-100 hover:text-slate-950 dark:text-slate-400 dark:hover:bg-white/[0.06] dark:hover:text-slate-100"
                        >
                            <X className="size-[18px]" />
                        </button>
                    </div>

                    {/* ── Step 1: Type Picker ─────────────────────────────── */}
                    {step === "picker" && (
                        <div className="flex flex-col gap-6 overflow-auto p-8">
                            <div>
                                <h2 className="font-heading text-[1.8rem] font-semibold leading-none tracking-[-0.01em] text-slate-950 dark:text-slate-100">
                                    What are you posting?
                                </h2>
                                <p className="mt-2 max-w-[520px] text-[0.92rem] leading-[1.45] text-slate-600 dark:text-slate-400">
                                    Pick a primary type. The form and the post card
                                    both adapt to fit. You can add secondary tags after.
                                </p>
                            </div>

                            <div className="grid grid-cols-2 gap-3.5 md:grid-cols-3 xl:grid-cols-6">
                                {POST_TYPES.map((t) => {
                                    const Icon = t.icon;
                                    const isActive = type === t.id;
                                    return (
                                        <button
                                            key={t.id}
                                            type="button"
                                            onClick={() => pickType(t.id)}
                                            className={cn(
                                                "group relative flex min-h-[168px] flex-col gap-3 rounded-[18px] border p-[18px] text-left transition-all duration-150 hover:-translate-y-0.5",
                                                isActive
                                                    ? "border-cyan-500 bg-cyan-50 shadow-[0_0_0_1px_rgba(6,182,212,0.35)_inset,0_18px_44px_rgba(6,182,212,0.12)] dark:border-cyan-400 dark:bg-cyan-400/[0.08] dark:shadow-[0_0_0_1px_#22d3ee_inset,0_18px_44px_rgba(34,211,238,0.15)]"
                                                    : "border-slate-200 bg-slate-50 hover:border-cyan-300 hover:bg-white dark:border-white/[0.18] dark:bg-white/[0.02] dark:hover:border-cyan-400/50 dark:hover:bg-cyan-400/[0.04]",
                                            )}
                                        >
                                            <div
                                                className={cn(
                                                    "grid size-11 shrink-0 place-items-center rounded-xl border",
                                                    t.iconWrapperCn,
                                                )}
                                            >
                                                <Icon
                                                    className={cn("size-5", t.iconCn)}
                                                />
                                            </div>
                                            <div className="min-w-0">
                                                <h4 className="font-heading text-[1rem] font-semibold leading-snug text-slate-950 dark:text-slate-100">
                                                    {t.label}
                                                </h4>
                                                <p className="mt-1.5 text-[0.79rem] leading-[1.45] text-slate-600 dark:text-slate-400">
                                                    {t.help}
                                                </p>
                                            </div>
                                            {isActive && (
                                                <span className="absolute right-3.5 top-3.5 grid size-[22px] place-items-center rounded-full bg-cyan-400 text-slate-950">
                                                    <Check className="size-3 stroke-[3]" />
                                                </span>
                                            )}
                                        </button>
                                    );
                                })}
                            </div>

                            <p className="text-[0.75rem] text-slate-500 dark:text-slate-500">
                                Tip: tap any card to begin ·{" "}
                                <kbd className="rounded border border-slate-200 bg-slate-100 px-1.5 py-0.5 font-mono text-[0.67rem] text-slate-600 dark:border-white/[0.08] dark:bg-white/[0.06] dark:text-slate-300">
                                    Esc
                                </kbd>{" "}
                                to close
                            </p>
                        </div>
                    )}

                    {/* ── Step 2: Compose ─────────────────────────────────── */}
                    {step === "compose" && activeType && (
                        <>
                            <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)_380px] overflow-hidden">
                                {/* Left: form */}
                                <div className="flex flex-col gap-[18px] overflow-auto px-6 py-5 scrollbar-hide">
                                    {/* Compact type tabs */}
                                    <div className="grid grid-cols-3 gap-1.5 rounded-[14px] border border-slate-200 bg-slate-100/70 p-1.5 dark:border-white/[0.12] dark:bg-white/[0.03] sm:grid-cols-6">
                                        {POST_TYPES.map((t) => {
                                            const Icon = t.icon;
                                            return (
                                                <button
                                                    key={t.id}
                                                    type="button"
                                                    onClick={() => pickType(t.id)}
                                                    className={cn(
                                                        "flex flex-col items-center gap-1.5 rounded-[10px] px-2 py-3 text-[0.72rem] font-semibold transition-all duration-100",
                                                        type === t.id
                                                            ? "bg-white text-cyan-700 shadow-[0_0_0_1px_rgba(6,182,212,0.28)_inset] dark:bg-cyan-400/[0.10] dark:text-cyan-300 dark:shadow-[0_0_0_1px_rgba(34,211,238,0.4)_inset]"
                                                            : "text-slate-500 hover:bg-white hover:text-slate-950 dark:text-slate-400 dark:hover:bg-white/[0.04] dark:hover:text-slate-200",
                                                    )}
                                                >
                                                    <Icon className="size-[18px]" />
                                                    <span>{t.label}</span>
                                                </button>
                                            );
                                        })}
                                    </div>

                                    {/* Headline */}
                                    <section className="flex flex-col gap-2">
                                        {activeType.id === "post" ? (
                                            <EyebrowLabel>Title</EyebrowLabel>
                                        ) : null}
                                        <input
                                            aria-label="Post headline"
                                            className="w-full rounded-[12px] border border-slate-200 bg-white px-4 py-3 text-[1.02rem] font-semibold text-slate-950 placeholder:text-slate-400 transition-all duration-150 focus:border-cyan-500 focus:bg-cyan-50/30 focus:outline-none focus:ring-2 focus:ring-cyan-400/[0.15] dark:border-white/[0.12] dark:bg-white/[0.02] dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-cyan-400 dark:focus:bg-cyan-400/[0.04]"
                                            placeholder={activeType.headlinePh}
                                            value={headline}
                                            onChange={(e) =>
                                                setHeadline(e.target.value)
                                            }
                                        />
                                    </section>

                                    {/* Body / Tiptap editor */}
                                    <section className="flex flex-col gap-2">
                                        {activeType.id === "post" ? (
                                            <EyebrowLabel>Description</EyebrowLabel>
                                        ) : null}
                                        <BodyEditor
                                            key={type}
                                            placeholder={activeType.placeholder}
                                            body={body}
                                            onBodyChange={handleBodyChange}
                                        />
                                    </section>

                                    {activeType.id !== "post" && (
                                        <>
                                            {/* Type-specific fields */}
                                            <section className="flex flex-col gap-2.5">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-[0.67rem] font-bold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-500">
                                                        {activeType.label} details
                                                    </span>
                                                    <span className="text-[0.7rem] text-slate-500 dark:text-slate-600">
                                                        — shape your post
                                                    </span>
                                                </div>
                                                {(() => {
                                                    const TypeForm =
                                                        TYPE_FORMS[activeType.id];
                                                    return (
                                                        <TypeForm
                                                            fields={fields}
                                                            set={set}
                                                        />
                                                    );
                                                })()}
                                            </section>

                                            {SECONDARY_TAGS[activeType.id]
                                                .length ? (
                                                <section className="flex flex-col gap-2.5">
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-[0.67rem] font-bold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-500">
                                                            Secondary tags
                                                        </span>
                                                        <span className="text-[0.7rem] text-slate-500 dark:text-slate-600">
                                                            — optional, multi-select
                                                        </span>
                                                    </div>
                                                    <div className="flex flex-wrap gap-2">
                                                        {SECONDARY_TAGS[
                                                            activeType.id
                                                        ].map((t) => (
                                                                <button
                                                                    key={t}
                                                                    type="button"
                                                                    onClick={() =>
                                                                        toggleTag(
                                                                            t,
                                                                        )
                                                                    }
                                                                    className={cn(
                                                                        "inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-[0.75rem] font-medium transition-all duration-100",
                                                                        secondary.includes(
                                                                            t,
                                                                        )
                                                                            ? "border-cyan-500 bg-cyan-50 text-cyan-700 dark:border-cyan-400 dark:bg-cyan-400/[0.06] dark:text-cyan-300"
                                                                            : "border-slate-200 bg-white text-slate-600 hover:border-cyan-300 hover:text-slate-950 dark:border-white/[0.22] dark:bg-transparent dark:text-slate-300 dark:hover:border-cyan-400/50 dark:hover:text-slate-100",
                                                                    )}
                                                                >
                                                                    {secondary.includes(
                                                                        t,
                                                                    ) ? (
                                                                        <Check className="size-3 text-cyan-400" />
                                                                    ) : (
                                                                        <Plus className="size-3 text-cyan-400" />
                                                                    )}
                                                                    {t}
                                                                </button>
                                                            ),
                                                        )}
                                                    </div>
                                                </section>
                                            ) : null}
                                        </>
                                    )}

                                    {/* Media type */}
                                    <section className="flex flex-col gap-2.5">
                                        <span className="text-[0.67rem] font-bold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-500">
                                            Attach media
                                        </span>
                                        <div className="flex flex-wrap gap-2">
                                            {MEDIA_OPTIONS.map((m) => {
                                                const Icon = m.icon;
                                                return (
                                                    <button
                                                        key={String(m.id)}
                                                        type="button"
                                                        onClick={() => setMedia(m.id)}
                                                        className={cn(
                                                            "inline-flex h-9 items-center gap-2 rounded-full border px-3.5 text-[0.78rem] font-medium transition-all duration-100",
                                                            media === m.id
                                                                ? "border-cyan-500 bg-cyan-50 text-cyan-700 dark:border-cyan-400 dark:bg-cyan-400/[0.06] dark:text-cyan-300"
                                                                : "border-slate-200 bg-white text-slate-600 hover:border-cyan-300 hover:text-slate-950 dark:border-white/[0.22] dark:bg-transparent dark:text-slate-300 dark:hover:border-cyan-400/50 dark:hover:text-slate-100",
                                                        )}
                                                    >
                                                        <Icon className="size-3.5" />
                                                        {m.label}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                        {media !== null && (
                                            <div className="flex flex-col items-center gap-2 rounded-[12px] border border-dashed border-slate-300 bg-slate-50 py-5 text-center text-[0.8rem] text-slate-500 dark:border-white/[0.28] dark:bg-transparent dark:text-slate-400">
                                                {media === "image" ? (
                                                    <ImageIcon className="size-5 text-cyan-400" />
                                                ) : media === "video" ? (
                                                    <Video className="size-5 text-cyan-400" />
                                                ) : (
                                                    <FileText className="size-5 text-cyan-400" />
                                                )}
                                                <span>
                                                    Drop{" "}
                                                    {media === "pdf"
                                                        ? "a PDF"
                                                        : `a ${media}`}{" "}
                                                    here, or{" "}
                                                    <span className="cursor-pointer font-semibold text-cyan-400">
                                                        browse
                                                    </span>
                                                </span>
                                            </div>
                                        )}
                                    </section>
                                </div>

                                {/* Right: live preview */}
                                <div className="flex flex-col gap-3.5 overflow-auto border-l border-slate-200 bg-gradient-to-b from-slate-50 to-transparent px-5 py-5 scrollbar-hide dark:border-white/[0.06] dark:from-white/[0.02]">
                                    <div className="flex shrink-0 items-center gap-2 text-[0.67rem] font-bold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-500">
                                        <span className="inline-block size-1.5 animate-pulse rounded-full bg-emerald-500" />
                                        <span>Live preview</span>
                                        <span className="ml-auto flex items-center gap-1 text-[0.69rem] font-medium normal-case tracking-normal text-slate-500 dark:text-slate-400">
                                            <Compass className="size-2.5" />
                                            How it appears in Discover
                                        </span>
                                    </div>

                                    {type && (
                                        <PreviewCard
                                            type={type}
                                            headline={headline}
                                            bodyHtml={body}
                                            fields={fields}
                                            secondary={secondary}
                                            media={media}
                                            user={user}
                                        />
                                    )}
                                    <p className="text-center text-[0.67rem] text-slate-500 dark:text-slate-500">
                                        Updates as you type
                                    </p>
                                </div>
                            </div>

                            {/* Footer */}
                            <div className="flex shrink-0 items-center justify-between gap-3 border-t border-slate-200 bg-slate-50 px-6 py-4 dark:border-white/[0.06] dark:bg-black/20">
                                <div className="flex items-center gap-2.5 text-[0.72rem] text-slate-500 dark:text-slate-500">
                                    <Lock className="size-3" />
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setVisibility((v) =>
                                                v === "Public" ? "Followers" : "Public",
                                            )
                                        }
                                        className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-2.5 py-1.5 text-[0.7rem] font-semibold text-slate-600 transition-all hover:border-cyan-300 hover:text-slate-950 dark:border-white/[0.08] dark:bg-white/[0.04] dark:text-slate-300 dark:hover:border-cyan-400/40 dark:hover:text-slate-100"
                                    >
                                        {visibility === "Public" ? (
                                            <Globe className="size-2.5" />
                                        ) : (
                                            <Users className="size-2.5" />
                                        )}
                                        {visibility}
                                    </button>
                                    <button
                                        type="button"
                                        className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-2.5 py-1.5 text-[0.7rem] font-semibold text-slate-600 transition-all hover:border-cyan-300 hover:text-slate-950 dark:border-white/[0.08] dark:bg-white/[0.04] dark:text-slate-300 dark:hover:border-cyan-400/40 dark:hover:text-slate-100"
                                    >
                                        <Calendar className="size-2.5" />
                                        Schedule
                                    </button>
                                </div>

                                <div className="flex items-center gap-2">
                                    {submitError && (
                                        <span className="text-[0.75rem] text-rose-400">
                                            {submitError}
                                        </span>
                                    )}
                                    <button
                                        type="button"
                                        onClick={reset}
                                        className="rounded-full px-4 py-2 text-[0.82rem] font-medium text-slate-500 transition-all hover:bg-slate-100 hover:text-slate-950 dark:text-slate-400 dark:hover:bg-white/[0.06] dark:hover:text-slate-100"
                                    >
                                        Reset
                                    </button>
                                    <button
                                        type="button"
                                        onClick={handleSubmit}
                                        disabled={!canPost || isSubmitting}
                                        className="inline-flex items-center gap-2 rounded-full bg-slate-950 px-5 py-2.5 text-[0.88rem] font-semibold text-white transition-all hover:bg-slate-800 active:translate-y-px disabled:cursor-not-allowed disabled:opacity-40 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100"
                                    >
                                        {isSubmitting ? "Posting…" : "Post to Discover"}
                                        <ArrowRight className="size-3.5" />
                                    </button>
                                </div>
                            </div>
                        </>
                    )}
                </DialogPrimitive.Content>
            </DialogPortal>
        </Dialog>
    );
}

// ── Trigger card with new composer wired in ───────────────────────────────────
// Keeps the existing LinkedIn-style prompt bar. Clicking it opens the new modal.

export type PostComposerTriggerNewProps = {
    user: DiscoverViewer;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    isSubmitting: boolean;
    submitError: string | null;
    onSubmit: (data: PostComposerDialogSubmitData) => Promise<boolean>;
    onResetDraft?: () => void;
};

export function PostComposerTriggerNew({
    user,
    open,
    onOpenChange,
    isSubmitting,
    submitError,
    onSubmit,
    onResetDraft,
}: PostComposerTriggerNewProps) {
    const tone = triggerToneStyles[currentActorTone(user.systemRole)];
    const name = currentActorName(user);
    const avatarUrl = currentActorAvatarUrl(user);
    const [initialType, setInitialType] = useState<PostTypeId | null>(null);
    const [initialMedia, setInitialMedia] = useState<ComposerMediaType>(null);
    const [composerIntentKey, setComposerIntentKey] = useState(0);

    const openComposer = useCallback(
        (postType: PostTypeId | null, mediaType: ComposerMediaType) => {
            setInitialType(postType);
            setInitialMedia(mediaType);
            setComposerIntentKey((current) => current + 1);
            onOpenChange(true);
        },
        [onOpenChange],
    );

    return (
        <>
            {/* Trigger card copied from the original composer; opens the new modal. */}
            <section className="rounded-sm border border-slate-200/80 bg-white p-4 shadow-sm dark:border-white/8 dark:bg-[#0f1a2e]">
                <div className="flex items-center gap-3">
                    <ActorAvatar
                        name={name}
                        avatarUrl={avatarUrl}
                        className="size-10 shrink-0 border border-slate-200 bg-white dark:border-white/10"
                        fallbackClassName={cn(
                            "bg-gradient-to-br text-sm font-semibold text-slate-950",
                            tone.accent,
                        )}
                    />
                    <button
                        type="button"
                        onClick={() => openComposer(null, null)}
                        className="h-10 flex-1 rounded-full border border-slate-200 bg-slate-50 px-4 text-left text-sm text-slate-400 transition hover:border-slate-300 hover:bg-white dark:border-white/[0.09] dark:bg-white/[0.04] dark:text-slate-500 dark:hover:bg-white/[0.07]"
                    >
                        Start a post…
                    </button>
                    <Button
                        type="button"
                        size="sm"
                        onClick={() => openComposer(null, null)}
                        className="hidden shrink-0 rounded-full bg-cyan-600 text-white hover:bg-cyan-700 dark:bg-cyan-500 dark:hover:bg-cyan-600 sm:flex"
                    >
                        <PenLine className="size-4" />
                        New Post
                    </Button>
                </div>

                <div className="mt-3 flex gap-2 overflow-x-auto border-t border-slate-200/70 pt-3 pb-0.5 dark:border-white/[0.07]">
                    {composerTriggerQuickActions.map((action) => {
                        const Icon = action.icon;
                        return (
                            <button
                                key={action.label}
                                type="button"
                                onClick={() =>
                                    openComposer(
                                        action.postType,
                                        action.mediaType,
                                    )
                                }
                                className="flex shrink-0 items-center gap-1.5 rounded-full border border-slate-200/70 bg-white/80 px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-white hover:text-slate-950 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300 dark:hover:bg-white/[0.08] dark:hover:text-white"
                            >
                                <Icon className="size-3.5" />
                                {action.label}
                            </button>
                        );
                    })}
                </div>
            </section>

            {/* Redesigned composer dialog */}
            <PostComposerDialog
                key={composerIntentKey}
                user={user}
                open={open}
                onOpenChange={onOpenChange}
                isSubmitting={isSubmitting}
                submitError={submitError}
                onSubmit={onSubmit}
                onResetDraft={onResetDraft}
                initialType={initialType}
                initialMedia={initialMedia}
            />
        </>
    );
}
