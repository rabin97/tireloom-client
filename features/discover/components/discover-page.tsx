"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import {
  AlignLeft,
  ArrowRight,
  Bell,
  Building2,
  FileStack,
  Heart,
  Image as ImageIcon,
  LogOut,
  MapPin,
  Megaphone,
  MessageSquareMore,
  Play,
  Plus,
  Repeat2,
  Search,
  Send,
  Share2,
  Sparkles,
  Target,
  Upload,
  UsersRound,
  Video,
  X,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  startTransition,
  useEffect,
  useDeferredValue,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { ModeToggle } from "@/components/mode-toggle";
import { Button } from "@/components/ui/button";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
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
import { ApiError, fetchCurrentUser } from "@/features/auth/api";
import { clearAuthSession, getAuthSession } from "@/features/auth/storage";
import type { AuthSession, CurrentUser, SystemRole } from "@/features/auth/types";
import {
  getOnboardingHref,
  getProductHomeHref,
  hasCompletedOnboarding,
} from "@/features/auth/utils";
import {
  buildDiscoverExperience,
  type DiscoverComment,
  type DiscoverPost,
} from "@/features/discover/data";
import { cn } from "@/lib/utils";

type DiscoverState =
  | { status: "loading" }
  | { status: "redirecting" }
  | { status: "unauthenticated" }
  | { status: "error"; message: string }
  | { status: "ready"; session: AuthSession; user: CurrentUser };

type SpotlightRole = Extract<SystemRole, "CREATOR" | "BRAND" | "AGENCY">;

type SpotlightItem = {
  handle: string;
  name: string;
  tagline: string;
  role: SpotlightRole;
  metricLabel: string;
  metricValue: string;
};

const toneStyles = {
  cyan: {
    accent: "from-cyan-300 via-sky-500 to-teal-300",
    badge:
      "border-cyan-300/18 bg-cyan-300/10 text-cyan-700 dark:border-cyan-300/16 dark:bg-cyan-300/12 dark:text-cyan-50",
    media:
      "border-cyan-200/80 bg-[linear-gradient(180deg,rgba(255,255,255,0.98),rgba(236,254,255,0.92))] dark:border-cyan-300/14 dark:bg-[linear-gradient(180deg,rgba(7,20,38,0.95),rgba(4,11,21,0.98))]",
    soft:
      "border-cyan-200/70 bg-cyan-50/80 text-cyan-700 dark:border-cyan-300/12 dark:bg-cyan-300/10 dark:text-cyan-50",
  },
  amber: {
    accent: "from-amber-300 via-orange-400 to-yellow-300",
    badge:
      "border-amber-300/18 bg-amber-300/10 text-amber-700 dark:border-amber-300/16 dark:bg-amber-300/12 dark:text-amber-50",
    media:
      "border-amber-200/80 bg-[linear-gradient(180deg,rgba(255,255,255,0.98),rgba(255,247,237,0.92))] dark:border-amber-300/14 dark:bg-[linear-gradient(180deg,rgba(33,20,8,0.95),rgba(20,12,4,0.98))]",
    soft:
      "border-amber-200/70 bg-amber-50/80 text-amber-700 dark:border-amber-300/12 dark:bg-amber-300/10 dark:text-amber-50",
  },
  emerald: {
    accent: "from-emerald-300 via-teal-400 to-cyan-300",
    badge:
      "border-emerald-300/18 bg-emerald-300/10 text-emerald-700 dark:border-emerald-300/16 dark:bg-emerald-300/12 dark:text-emerald-50",
    media:
      "border-emerald-200/80 bg-[linear-gradient(180deg,rgba(255,255,255,0.98),rgba(236,253,245,0.92))] dark:border-emerald-300/14 dark:bg-[linear-gradient(180deg,rgba(7,24,17,0.95),rgba(4,13,9,0.98))]",
    soft:
      "border-emerald-200/70 bg-emerald-50/80 text-emerald-700 dark:border-emerald-300/12 dark:bg-emerald-300/10 dark:text-emerald-50",
  },
  violet: {
    accent: "from-violet-300 via-fuchsia-400 to-sky-300",
    badge:
      "border-violet-300/18 bg-violet-300/10 text-violet-700 dark:border-violet-300/16 dark:bg-violet-300/12 dark:text-violet-50",
    media:
      "border-violet-200/80 bg-[linear-gradient(180deg,rgba(255,255,255,0.98),rgba(245,243,255,0.92))] dark:border-violet-300/14 dark:bg-[linear-gradient(180deg,rgba(20,12,34,0.95),rgba(10,6,20,0.98))]",
    soft:
      "border-violet-200/70 bg-violet-50/80 text-violet-700 dark:border-violet-300/12 dark:bg-violet-300/10 dark:text-violet-50",
  },
  rose: {
    accent: "from-rose-300 via-orange-300 to-amber-200",
    badge:
      "border-rose-300/18 bg-rose-300/10 text-rose-700 dark:border-rose-300/16 dark:bg-rose-300/12 dark:text-rose-50",
    media:
      "border-rose-200/80 bg-[linear-gradient(180deg,rgba(255,255,255,0.98),rgba(255,241,242,0.92))] dark:border-rose-300/14 dark:bg-[linear-gradient(180deg,rgba(32,12,22,0.95),rgba(18,6,12,0.98))]",
    soft:
      "border-rose-200/70 bg-rose-50/80 text-rose-700 dark:border-rose-300/12 dark:bg-rose-300/10 dark:text-rose-50",
  },
} as const;

const roleChipClasses = {
  CREATOR:
    "border-cyan-300/18 bg-cyan-300/10 text-cyan-700 dark:border-cyan-300/16 dark:bg-cyan-300/12 dark:text-cyan-50",
  BRAND:
    "border-amber-300/18 bg-amber-300/10 text-amber-700 dark:border-amber-300/16 dark:bg-amber-300/12 dark:text-amber-50",
  AGENCY:
    "border-violet-300/18 bg-violet-300/10 text-violet-700 dark:border-violet-300/16 dark:bg-violet-300/12 dark:text-violet-50",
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

type ComposerCategoryId = (typeof composerCategories)[number]["id"];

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

function currentActorName(user: CurrentUser) {
  if (user.systemRole === "BRAND") {
    return (
      user.brandProfile?.companyName ||
      user.ownedWorkspaces[0]?.name ||
      `${user.firstName} ${user.lastName}`
    );
  }

  if (user.systemRole === "AGENCY") {
    return (
      user.agencyProfile?.agencyName ||
      user.ownedWorkspaces[0]?.name ||
      `${user.firstName} ${user.lastName}`
    );
  }

  return `${user.firstName} ${user.lastName}`;
}

function currentActorTagline(user: CurrentUser) {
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

function currentActorLocation(user: CurrentUser) {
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

function createCommentPreviewText(body: string, expanded: boolean) {
  const maxLength = 215;

  if (expanded || body.length <= maxLength) {
    return {
      text: body,
      truncated: false,
    };
  }

  return {
    text: `${body.slice(0, maxLength).trimEnd()}...`,
    truncated: true,
  };
}

function getPostScore(post: DiscoverPost) {
  return (
    post.engagement.backs +
    post.engagement.comments * 2 +
    post.engagement.echoes * 2 +
    post.engagement.shares * 3 +
    post.engagement.signals * 2
  );
}

function buildSpotlights(posts: DiscoverPost[], role: SpotlightRole, limit = 3) {
  const map = new Map<string, SpotlightItem & { score: number }>();

  for (const post of posts) {
    if (post.role !== role) {
      continue;
    }

    const score = getPostScore(post);
    const existing = map.get(post.actorHandle);

    if (!existing || score > existing.score) {
      map.set(post.actorHandle, {
        handle: post.actorHandle,
        name: post.actorName,
        tagline: post.actorTagline,
        role,
        metricLabel: "Signal score",
        metricValue: formatCount(score),
        score,
      });
    }
  }

  return [...map.values()]
    .sort((left, right) => right.score - left.score)
    .slice(0, limit);
}

function getOpportunitySpotlight(posts: DiscoverPost[]) {
  return posts.find((post) => post.modes.includes("OPPORTUNITIES")) ?? posts[0] ?? null;
}

function DiscoverStatePage({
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
                title: "Back, comment, echo, share, and proof stay native to the product.",
              },
            ].map((item) => (
              <article key={item.label} className="rounded-[1.7rem] app-deep-card p-5">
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

function DiscoverDock({
  identity,
  roleLabel,
  query,
  onQueryChange,
  onSignOut,
}: {
  identity: string;
  roleLabel: string;
  query: string;
  onQueryChange: (value: string) => void;
  onSignOut: () => void;
}) {
  const navItems = [
    { label: "Pulse", href: getProductHomeHref(), active: false },
    { label: "Discover", href: "/discover", active: true },
    { label: "Campaigns", href: "/campaigns", active: false },
    { label: "Profile", href: "/profile", active: false },
  ] as const;

  return (
    <header className="sticky top-3 z-40 mb-6">
      <div className="rounded-[2rem] app-chrome px-4 py-3 sm:px-5">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/" className="flex items-center gap-3">
              <div className="flex size-11 items-center justify-center rounded-[1.25rem] bg-gradient-to-br from-cyan-300 via-blue-500 to-teal-300 text-sm font-bold text-slate-950 shadow-[0_14px_32px_rgba(34,211,238,0.28)]">
                T
              </div>
              <div>
                <p className="font-heading text-xl font-semibold tracking-tight text-slate-950 dark:text-white">
                  Tierloom
                </p>
                <p className="text-xs tracking-[0.08em] text-slate-500 dark:text-slate-400">
                  discovery network
                </p>
              </div>
            </Link>

            <nav className="app-nav-track hidden items-center gap-1 rounded-full p-1 lg:flex">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn("app-nav-item", item.active && "app-nav-item-active")}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>

          <div className="flex flex-1 flex-col gap-3 lg:flex-row lg:items-center lg:justify-end">
            <label className="app-search group flex h-11 min-w-0 flex-1 items-center gap-3 rounded-full px-4 transition lg:max-w-lg">
              <Search className="app-search-icon size-4" />
              <input
                className="app-search-input"
                type="search"
                value={query}
                onChange={(event) => onQueryChange(event.target.value)}
                placeholder="Search posts, creators, brands, agencies, research, openings..."
              />
            </label>

            <div className="flex items-center justify-between gap-3 sm:justify-end">
              <div className="app-identity-chip rounded-full px-4 py-2.5 text-right">
                <p className="text-sm font-medium text-slate-950 dark:text-white">{identity}</p>
                <p className="text-xs tracking-[0.08em] text-slate-500 dark:text-slate-400">
                  {roleLabel}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <ModeToggle />
                <Button
                  size="icon"
                  variant="ghost"
                  aria-label="Open inbox"
                  className="app-icon-button rounded-full"
                >
                  <MessageSquareMore className="size-4" />
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  aria-label="Open notifications"
                  className="app-icon-button rounded-full"
                >
                  <Bell className="size-4" />
                </Button>
                <Button
                  size="sm"
                  className="rounded-full bg-white text-slate-950 hover:bg-cyan-50"
                  onClick={onSignOut}
                >
                  <LogOut className="size-4" />
                  Sign out
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}


function ProfileRail({
  user,
  circleCount,
}: {
  user: CurrentUser;
  circleCount: number;
}) {
  const tone = toneStyles[currentActorTone(user.systemRole)];
  const name = currentActorName(user);
  const location = currentActorLocation(user);
  const roleLabel = currentActorRoleLabel(user.systemRole);
  const bio = currentActorTagline(user);

  return (
    <div className="sticky top-6">
      <section className="overflow-hidden rounded-3xl app-panel">
        <div className={cn("h-24 bg-gradient-to-r", tone.accent)} />
        <div className="px-5 pb-5">
          <div className="-mt-9 flex items-end justify-between gap-4">
            <div
              className={cn(
                "flex size-[4.5rem] items-center justify-center rounded-full border-4 border-white bg-gradient-to-br text-xl font-semibold text-slate-950 shadow-[0_14px_36px_rgba(15,23,42,0.14)] dark:border-slate-950",
                tone.accent,
              )}
            >
              {getInitials(name)}
            </div>
            <span
              className={cn(
                "rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em]",
                roleChipClasses[user.systemRole],
              )}
            >
              {roleLabel}
            </span>
          </div>

          <div className="mt-4 space-y-1.5">
            <div>
              <h2 className="font-heading text-[1.6rem] font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
                {name}
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">@{user.username}</p>
            </div>
            <p className="line-clamp-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
              {bio}
            </p>
            <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <MapPin className="size-3.5" />
              <span>{location}</span>
            </div>
          </div>

          <div className="mt-4">
            <div className="rounded-xl border border-slate-200/70 bg-white/84 p-2.5 text-center dark:border-white/10 dark:bg-white/[0.04]">
              <p className="text-[0.62rem] font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                Circle
              </p>
              <p className="mt-1.5 text-base font-semibold text-slate-950 dark:text-white">
                {formatCount(circleCount)}
              </p>
            </div>
          </div>

          <div className="mt-4 flex gap-2">
            <Button asChild size="sm" className="flex-1 rounded-full bg-white text-slate-950 hover:bg-cyan-50">
              <Link href="/profile">View profile</Link>
            </Button>
            <Button
              asChild
              size="sm"
              variant="ghost"
              className="flex-1 rounded-full border border-slate-200/70 bg-white/80 text-slate-950 hover:bg-white dark:border-white/10 dark:bg-white/[0.04] dark:text-white dark:hover:bg-white/[0.08]"
            >
              <Link href={getProductHomeHref()}>Open Pulse</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}

type ComposerMediaType = "image" | "video" | "pdf" | null;

function PostComposerTrigger({
  user,
  open,
  onOpenChange,
  composerTitle,
  composerBody,
  composerMediaType,
  onTitleChange,
  onBodyChange,
  onMediaTypeChange,
  onCreatePost,
  onResetDraft,
}: {
  user: CurrentUser;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  composerTitle: string;
  composerBody: string;
  composerMediaType: ComposerMediaType;
  onTitleChange: (value: string) => void;
  onBodyChange: (value: string) => void;
  onMediaTypeChange: (type: ComposerMediaType) => void;
  onCreatePost: () => void;
  onResetDraft: () => void;
}) {
  const tone = toneStyles[currentActorTone(user.systemRole)];
  const name = currentActorName(user);
  const [activeCategoryId, setActiveCategoryId] = useState<ComposerCategoryId>("brand_collab");
  const [mediaUpload, setMediaUpload] = useState<{
    type: ComposerMediaType;
    file: File;
    preview: string | null;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Only treat the upload as active when the type still matches
  const activeMediaUpload = mediaUpload?.type === composerMediaType ? mediaUpload : null;

  const editor = useEditor({
    extensions: [StarterKit],
    content: composerBody,
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class:
          "min-h-[140px] w-full px-2 py-2 text-sm leading-7 text-slate-950 dark:text-white placeholder:text-slate-400 focus:outline-none",
      },
    },
    onUpdate: ({ editor }) => {
      onBodyChange(editor.getText());
    },
  });

  useEffect(() => {
    if (editor && composerBody !== editor.getText()) {
      editor.commands.setContent(composerBody);
    }
  }, [composerBody, editor]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {/* LinkedIn-style compact trigger card */}
      <section className="rounded-3xl app-panel p-4">
        <div className="flex items-center gap-3">
          <div
            className={cn(
              "flex size-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br text-sm font-semibold text-slate-950",
              tone.accent,
            )}
          >
            {getInitials(name)}
          </div>
          <DialogTrigger asChild>
            <button
              type="button"
              className="flex-1 h-11 rounded-2xl border border-slate-200/70 bg-slate-100/90 px-4 text-left text-sm text-slate-400 transition hover:border-slate-300/80 hover:bg-white/80 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-500 dark:hover:bg-white/[0.07]"
            >
              What&apos;s on your mind?
            </button>
          </DialogTrigger>
          <DialogTrigger asChild>
            <Button
              type="button"
              size="sm"
              className="hidden shrink-0 rounded-full bg-white text-slate-950 hover:bg-cyan-50 sm:flex"
            >
              <Plus className="size-4" />
              Post
            </Button>
          </DialogTrigger>
        </div>

        <div className="mt-3 flex gap-2 overflow-x-auto border-t border-slate-200/60 pt-3 pb-0.5 dark:border-white/10">
          {[
            { label: "Photo", icon: ImageIcon },
            { label: "Video", icon: Video },
            { label: "Document", icon: FileStack },
            { label: "Announcement", icon: Megaphone },
            { label: "UGC", icon: Sparkles },
          ].map((action) => {
            const Icon = action.icon;
            return (
              <DialogTrigger key={action.label} asChild>
                <button
                  type="button"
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
      <DialogContent className="max-w-2xl gap-0 p-0 dark:border-white/10 dark:bg-slate-950">
        <DialogHeader className="border-b border-slate-200/60 px-6 pt-5 pb-4 dark:border-white/10">
          <div className="flex items-center gap-3">
            <div
              className={cn(
                "flex size-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br text-sm font-semibold text-slate-950",
                tone.accent,
              )}
            >
              {getInitials(name)}
            </div>
            <div>
              <DialogTitle className="text-base">{name}</DialogTitle>
              <DialogDescription className="mt-0.5 text-xs">
                @{user.username} · {currentActorRoleLabel(user.systemRole)}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-4 px-6 py-5">
          {/* Post category pills */}
          <div className="space-y-2">
            <p className="text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
              Post type
            </p>
            <div className="flex flex-wrap gap-2">
              {composerCategories.map((category) => {
                const Icon = category.icon;
                const isActive = activeCategoryId === category.id;
                return (
                  <button
                    key={category.id}
                    type="button"
                    onClick={() => setActiveCategoryId(category.id)}
                    className={cn(
                      "flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition",
                      isActive
                        ? "border-cyan-300/30 bg-cyan-300/12 text-cyan-700 dark:text-cyan-100"
                        : "border-slate-200/70 bg-white/84 text-slate-600 hover:bg-white hover:text-slate-950 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300 dark:hover:bg-white/[0.08] dark:hover:text-white",
                    )}
                  >
                    <Icon className="size-3.5" />
                    {category.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Title */}
          <input
            value={composerTitle}
            onChange={(event) => onTitleChange(event.target.value)}
            className="h-11 w-full rounded-xl border border-slate-200/70 bg-slate-100/90 px-4 text-sm text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-cyan-300/40 focus:bg-white dark:border-white/10 dark:bg-white/[0.04] dark:text-white dark:focus:border-cyan-400/30 dark:focus:bg-white/[0.07]"
            placeholder="Headline (optional)"
          />

          {/* Body — Tiptap rich text editor */}
          <div className="rounded-xl border border-slate-200/70 bg-slate-100/90 px-4 py-3 transition focus-within:border-cyan-300/40 focus-within:bg-white dark:border-white/10 dark:bg-white/[0.04] dark:focus-within:border-cyan-400/30 dark:focus-within:bg-white/[0.07]">
            <EditorContent editor={editor} />
          </div>

          {/* Content type selector */}
          <div className="space-y-3">
            <p className="text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
              Attach media
            </p>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { type: null as ComposerMediaType, label: "Text only", icon: AlignLeft },
                  { type: "image" as ComposerMediaType, label: "Image", icon: ImageIcon },
                  { type: "video" as ComposerMediaType, label: "Video", icon: Video },
                  { type: "pdf" as ComposerMediaType, label: "PDF", icon: FileStack },
                ]
              ).map(({ type, label, icon: Icon }) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => onMediaTypeChange(type)}
                  className={cn(
                    "flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition",
                    composerMediaType === type
                      ? "border-cyan-300/30 bg-cyan-300/12 text-cyan-700 dark:border-cyan-400/30 dark:bg-cyan-400/10 dark:text-cyan-100"
                      : "border-slate-200/70 bg-white/84 text-slate-600 hover:bg-white hover:text-slate-950 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300 dark:hover:bg-white/[0.08] dark:hover:text-white",
                  )}
                >
                  <Icon className="size-3.5" />
                  {label}
                </button>
              ))}
            </div>

            {/* File upload area */}
            {composerMediaType !== null && (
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
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      setMediaUpload({
                        type: composerMediaType,
                        file,
                        preview:
                          composerMediaType === "image"
                            ? URL.createObjectURL(file)
                            : null,
                      });
                    }
                    e.target.value = "";
                  }}
                />

                {activeMediaUpload ? (
                  <div className="flex items-center gap-3 rounded-xl border border-slate-200/70 bg-slate-100/90 p-3 dark:border-white/10 dark:bg-white/4">
                    {composerMediaType === "image" && activeMediaUpload.preview ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={activeMediaUpload.preview}
                        alt="Preview"
                        className="size-14 shrink-0 rounded-lg object-cover"
                      />
                    ) : (
                      <div className="flex size-14 shrink-0 items-center justify-center rounded-lg bg-slate-200/70 dark:bg-white/10">
                        {composerMediaType === "video" ? (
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
                        {(activeMediaUpload.file.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setMediaUpload(null)}
                      className="shrink-0 rounded-full p-1 text-slate-400 transition hover:bg-slate-200/70 hover:text-slate-950 dark:hover:bg-white/10 dark:hover:text-white"
                    >
                      <X className="size-4" />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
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
            )}
          </div>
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
            onClick={() => {
              onCreatePost();
              onOpenChange(false);
            }}
          >
            Post to Discover
            <ArrowRight className="size-4" />
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}


function PostMediaSurface({ post }: { post: DiscoverPost }) {
  const tone = toneStyles[post.tone];

  if (post.mediaKind === "video") {
    return (
      <div className={cn("overflow-hidden rounded-[1.55rem] border p-4", tone.media)}>
        <div className="relative overflow-hidden rounded-[1.25rem] bg-slate-950">
          <div className={cn("aspect-[16/9] bg-gradient-to-br opacity-90", tone.accent)} />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.2),transparent_38%)]" />
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="flex size-16 items-center justify-center rounded-full bg-white/90 text-slate-950 shadow-[0_20px_50px_rgba(15,23,42,0.35)]">
              <Play className="ml-1 size-6" />
            </div>
          </div>
          <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-3 border-t border-white/10 bg-slate-950/70 px-4 py-3 text-white backdrop-blur">
            <div>
              <p className="text-sm font-semibold">{post.mediaTitle}</p>
              <p className="text-xs text-white/70">{post.mediaMeta}</p>
            </div>
            <div className="rounded-full border border-white/12 bg-white/10 px-3 py-1 text-xs">
              {post.mediaMetric}
            </div>
          </div>
        </div>

        <div className="mt-4 grid gap-2 sm:grid-cols-3">
          {post.highlights.map((highlight, index) => (
            <div
              key={highlight}
              className="rounded-[1.1rem] border border-white/60 bg-white/70 p-3 dark:border-white/8 dark:bg-white/[0.04]"
            >
              <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                Cue {index + 1}
              </p>
              <p className="mt-2 text-sm leading-6 text-slate-700 dark:text-slate-200">
                {highlight}
              </p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (post.mediaKind === "document") {
    return (
      <div className={cn("overflow-hidden rounded-[1.55rem] border p-4", tone.media)}>
        <div className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <div className="relative mx-auto w-full max-w-[15rem]">
            <div className="absolute inset-x-6 top-4 h-44 rounded-[1.2rem] border border-slate-200/70 bg-white/70 dark:border-white/10 dark:bg-white/[0.04]" />
            <div className="absolute inset-x-3 top-2 h-44 rounded-[1.2rem] border border-slate-200/70 bg-white/82 dark:border-white/10 dark:bg-white/[0.05]" />
            <div className="relative h-44 rounded-[1.4rem] border border-slate-200/70 bg-white/96 p-4 shadow-[0_18px_40px_rgba(15,23,42,0.1)] dark:border-white/12 dark:bg-slate-950/60">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-slate-950 dark:text-white">
                  <FileStack className="size-4" />
                  <span className="text-sm font-semibold">PDF carousel</span>
                </div>
                <span className="rounded-full border border-slate-200/70 bg-slate-100/90 px-2.5 py-1 text-[0.68rem] text-slate-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300">
                  {post.highlights.length + 1} pages
                </span>
              </div>

              <div className="mt-4 space-y-2">
                {post.highlights.slice(0, 3).map((item, index) => (
                  <div
                    key={item}
                    className="flex items-center gap-3 rounded-full border border-slate-200/70 bg-slate-100/80 px-3 py-2 dark:border-white/10 dark:bg-white/[0.04]"
                  >
                    <span className="flex size-6 items-center justify-center rounded-full bg-slate-900 text-[0.68rem] font-semibold text-white dark:bg-white dark:text-slate-950">
                      {index + 1}
                    </span>
                    <span className="truncate text-xs text-slate-700 dark:text-slate-200">
                      {item}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-4 flex items-center justify-between">
                <div className="flex gap-1.5">
                  {Array.from({ length: Math.min(post.highlights.length + 1, 5) }).map(
                    (_, index) => (
                      <span
                        key={`${post.id}-dot-${index}`}
                        className={cn(
                          "size-1.5 rounded-full",
                          index === 0 ? "bg-slate-900 dark:bg-white" : "bg-slate-300 dark:bg-white/30",
                        )}
                      />
                    ),
                  )}
                </div>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  Swipeable preview
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <p className="text-sm font-semibold text-slate-950 dark:text-white">
              {post.mediaTitle}
            </p>
            <p className="text-sm leading-6 text-slate-600 dark:text-slate-300">
              {post.mediaMeta}
            </p>
            <div className="rounded-[1.2rem] border border-slate-200/70 bg-white/70 p-4 dark:border-white/10 dark:bg-white/[0.04]">
              <p className="text-sm leading-6 text-slate-700 dark:text-slate-200">
                {post.mediaMetric}
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (post.mediaKind === "research") {
    return (
      <div className={cn("overflow-hidden rounded-[1.55rem] border p-4", tone.media)}>
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-slate-950 dark:text-white">{post.mediaTitle}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">{post.mediaMeta}</p>
          </div>
          <div className="rounded-full border border-slate-200/70 bg-white/80 px-3 py-1 text-xs text-slate-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300">
            {post.mediaMetric}
          </div>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {post.highlights.map((item, index) => (
            <div
              key={item}
              className="rounded-[1.2rem] border border-slate-200/70 bg-white/82 p-4 dark:border-white/10 dark:bg-white/[0.04]"
            >
              <div className="flex h-24 items-end gap-2">
                <div
                  className={cn("w-full rounded-t-[0.9rem] bg-gradient-to-t", tone.accent)}
                  style={{ height: `${52 + index * 14}%` }}
                />
              </div>
              <p className="mt-3 text-sm leading-6 text-slate-700 dark:text-slate-200">{item}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (post.mediaKind === "announcement") {
    return (
      <div className={cn("overflow-hidden rounded-[1.55rem] border p-4", tone.media)}>
        <div className={cn("rounded-[1.35rem] bg-gradient-to-br p-5 text-slate-950", tone.accent)}>
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[0.72rem] font-semibold uppercase tracking-[0.18em] text-slate-900/70">
                Opportunity spotlight
              </p>
              <p className="mt-2 font-heading text-[1.7rem] font-semibold leading-tight tracking-[-0.04em]">
                {post.mediaTitle}
              </p>
            </div>
            <div className="rounded-full border border-slate-950/10 bg-white/50 px-3 py-1 text-xs">
              {post.mediaMeta}
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            {post.highlights.map((highlight) => (
              <span
                key={highlight}
                className="rounded-full border border-slate-950/10 bg-white/55 px-3 py-1.5 text-xs"
              >
                {highlight}
              </span>
            ))}
          </div>

          <div className="mt-5 rounded-[1.1rem] border border-slate-950/10 bg-white/45 px-4 py-3 text-sm leading-6 text-slate-900/85">
            {post.mediaMetric}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={cn("overflow-hidden rounded-[1.55rem] border p-4", tone.media)}>
      <div className="grid gap-3 sm:grid-cols-[1.15fr_0.85fr]">
        <div className={cn("min-h-[16rem] rounded-[1.35rem] bg-gradient-to-br p-4", tone.accent)}>
          <div className="flex items-center justify-between gap-3">
            <div className="rounded-full border border-slate-950/10 bg-white/55 p-2 text-slate-900">
              <ImageIcon className="size-4" />
            </div>
            <div className="rounded-full border border-slate-950/10 bg-white/55 px-3 py-1 text-xs text-slate-900">
              {post.mediaMeta}
            </div>
          </div>

          <div className="mt-6 grid h-[calc(100%-4rem)] grid-cols-2 gap-3">
            <div className="rounded-[1.2rem] bg-white/75" />
            <div className="rounded-[1.2rem] bg-white/45" />
            <div className="rounded-[1.2rem] bg-white/55" />
            <div className="rounded-[1.2rem] bg-white/85 px-3 py-3 text-sm font-medium text-slate-900">
              {post.mediaTitle}
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <div className="rounded-[1.2rem] border border-slate-200/70 bg-white/82 p-4 dark:border-white/10 dark:bg-white/[0.04]">
            <p className="text-sm font-semibold text-slate-950 dark:text-white">{post.mediaTitle}</p>
            <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
              {post.mediaMetric}
            </p>
          </div>

          {post.highlights.map((item) => (
            <div
              key={item}
              className="rounded-[1.2rem] border border-slate-200/70 bg-white/82 p-4 text-sm leading-6 text-slate-700 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200"
            >
              {item}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function FeedActionButton({
  label,
  icon,
  count,
  active = false,
  onClick,
}: {
  label: string;
  icon: ReactNode;
  count: number;
  active?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-medium transition",
        active
          ? "bg-cyan-300/12 text-cyan-700 dark:bg-cyan-300/12 dark:text-cyan-50"
          : "text-slate-600 hover:bg-slate-100/90 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-white/[0.06] dark:hover:text-white",
      )}
    >
      {icon}
      <span>{label}</span>
      <span className="text-xs text-slate-500 dark:text-slate-400">{formatCount(count)}</span>
    </button>
  );
}

function CommentPreview({
  comment,
}: {
  comment: DiscoverComment;
}) {
  const [expanded, setExpanded] = useState(false);
  const preview = createCommentPreviewText(comment.body, expanded);

  return (
    <div className="rounded-[1.2rem] border border-slate-200/70 bg-slate-100/90 p-4 dark:border-white/10 dark:bg-slate-950/30">
      <div className="flex flex-wrap items-center gap-2">
        <p className="text-sm font-semibold text-slate-950 dark:text-white">{comment.authorName}</p>
        <span className="rounded-full border border-slate-200/70 bg-white/80 px-2.5 py-1 text-[0.68rem] uppercase tracking-[0.14em] text-slate-500 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-400">
          {comment.authorRoleLabel}
        </span>
        <span className="text-xs text-slate-500 dark:text-slate-400">{comment.timestampLabel}</span>
      </div>
      <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
        {preview.text}
      </p>
      {!expanded && preview.truncated ? (
        <button
          type="button"
          onClick={() => setExpanded(true)}
          className="mt-1 text-xs font-medium text-slate-950 underline underline-offset-4 dark:text-white"
        >
          ...more
        </button>
      ) : null}
    </div>
  );
}

function DiscoverPostCard({
  post,
  isFollowing,
  onToggleFollow,
  onToggleBack,
  onToggleComments,
  onToggleEcho,
  onShare,
  onToggleProof,
  onCommentDraftChange,
  onCommentSubmit,
}: {
  post: DiscoverPost;
  isFollowing: boolean;
  onToggleFollow: () => void;
  onToggleBack: () => void;
  onToggleComments: () => void;
  onToggleEcho: () => void;
  onShare: () => void;
  onToggleProof: () => void;
  onCommentDraftChange: (value: string) => void;
  onCommentSubmit: () => void;
}) {
  const [bodyExpanded, setBodyExpanded] = useState(false);
  const tone = toneStyles[post.tone];
  const RoleIcon = roleIcons[post.role];
  const bodyPreview = createCommentPreviewText(post.body, bodyExpanded);
  const visibleComments = post.viewerState.commentsOpen ? post.comments : post.comments.slice(0, 1);

  return (
    <article className="overflow-hidden rounded-3xl app-panel p-5">
      <div className="flex items-start gap-4">
        <div
          className={cn(
            "flex size-14 shrink-0 items-center justify-center rounded-[1.35rem] bg-gradient-to-br text-base font-semibold text-slate-950 shadow-[0_14px_32px_rgba(15,23,42,0.14)]",
            tone.accent,
          )}
        >
          {getInitials(post.actorName)}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <p className="truncate text-base font-semibold text-slate-950 dark:text-white">
                  {post.actorName}
                </p>
                <RoleIcon className="size-4 text-slate-500 dark:text-slate-400" />
                <span
                  className={cn(
                    "rounded-full border px-2.5 py-1 text-[0.68rem] font-semibold uppercase tracking-[0.14em]",
                    roleChipClasses[post.role],
                  )}
                >
                  {post.actorRoleLabel}
                </span>
              </div>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                {post.actorTagline}
              </p>
              <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span>{post.actorHandle}</span>
                <span>•</span>
                <span>{post.location}</span>
                <span>•</span>
                <span>{post.timestampLabel}</span>
              </div>
            </div>

            <Button
              type="button"
              size="sm"
              variant="ghost"
              className="rounded-full border border-slate-200/70 bg-white/84 text-slate-950 hover:bg-white dark:border-white/10 dark:bg-white/[0.04] dark:text-white dark:hover:bg-white/[0.08]"
              onClick={onToggleFollow}
            >
              <Plus className="size-4" />
              Collab
            </Button>
          </div>
        </div>
      </div>

      <div className="mt-4 space-y-3">
        <div className="flex flex-wrap items-center gap-2 text-xs uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
          <span className={cn("rounded-full border px-3 py-1", tone.badge)}>{post.typeLabel}</span>
          <span>{post.formatLabel}</span>
        </div>

        <div className="space-y-3">
          <h3 className="text-[1.1rem] font-semibold leading-7 text-slate-950 dark:text-white">
            {post.title}
          </h3>
          <div className="text-sm leading-7 text-slate-600 dark:text-slate-300">
            <p>{bodyPreview.text}</p>
            {!bodyExpanded && bodyPreview.truncated ? (
              <button
                type="button"
                onClick={() => setBodyExpanded(true)}
                className="mt-1 inline-flex font-medium text-slate-950 underline underline-offset-4 dark:text-white"
              >
                ...more
              </button>
            ) : null}
          </div>
        </div>
      </div>

      <div className="mt-4">
        <PostMediaSurface post={post} />
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {post.tags.slice(0, 5).map((tag) => (
          <span
            key={`${post.id}-${tag}`}
            className="rounded-full border border-slate-200/70 bg-white/82 px-3 py-1.5 text-xs font-medium text-slate-700 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200"
          >
            {tag}
          </span>
        ))}
        <span className={cn("rounded-full border px-3 py-1.5 text-xs font-medium", tone.soft)}>
          Proof cue: {post.signalActionLabel}
        </span>
      </div>

      {post.comments.length ? (
        <div className="mt-4">
          <button
            type="button"
            onClick={onToggleComments}
            className="text-sm font-medium text-slate-600 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white"
          >
            View {formatCount(post.engagement.comments)} comments
          </button>
        </div>
      ) : null}

      <div className="mt-3 grid gap-2 border-y border-slate-200/70 py-2 dark:border-white/10 sm:grid-cols-5">
        <FeedActionButton
          label="Back"
          count={post.engagement.backs}
          icon={<Sparkles className="size-4" />}
          active={post.viewerState.backed}
          onClick={onToggleBack}
        />
        <FeedActionButton
          label="Comment"
          count={post.engagement.comments}
          icon={<MessageSquareMore className="size-4" />}
          active={post.viewerState.commentsOpen}
          onClick={onToggleComments}
        />
        <FeedActionButton
          label="Echo"
          count={post.engagement.echoes}
          icon={<Repeat2 className="size-4" />}
          active={post.viewerState.echoed}
          onClick={onToggleEcho}
        />
        <FeedActionButton
          label="Share"
          count={post.engagement.shares}
          icon={<Send className="size-4" />}
          onClick={onShare}
        />
        <FeedActionButton
          label="Proof"
          count={post.engagement.signals}
          icon={<Target className="size-4" />}
          active={post.viewerState.signaled}
          onClick={onToggleProof}
        />
      </div>

      {visibleComments.length ? (
        <div className="mt-4 space-y-3">
          {visibleComments.map((comment) => (
            <CommentPreview
              key={comment.id}
              comment={comment}
            />
          ))}
        </div>
      ) : null}

      {post.viewerState.commentsOpen ? (
        <div className="mt-4 rounded-[1.4rem] border border-slate-200/70 bg-white/80 p-3 dark:border-white/10 dark:bg-white/[0.04]">
          <textarea
            value={post.commentDraft}
            onChange={(event) => onCommentDraftChange(event.target.value)}
            className="min-h-[88px] w-full resize-none bg-transparent px-2 py-2 text-sm text-slate-950 placeholder:text-slate-500 focus:outline-none dark:text-white"
            placeholder="Add perspective, feedback, or a warm response..."
          />
          <div className="flex justify-end">
            <Button
              type="button"
              className="rounded-full bg-white text-slate-950 hover:bg-cyan-50"
              onClick={onCommentSubmit}
            >
              Comment
            </Button>
          </div>
        </div>
      ) : null}
    </article>
  );
}


function InsightRail({
  posts,
}: {
  posts: DiscoverPost[];
}) {
  const trendingPosts = [...posts]
    .sort((a, b) => getPostScore(b) - getPostScore(a))
    .slice(0, 5);

  const trendingCreators = buildSpotlights(posts, "CREATOR", 6);

  return (
    <div className="sticky top-6 space-y-5">
      {/* Trending posts */}
      <section className="rounded-3xl app-panel p-5">
        <div className="space-y-1.5">
          <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-slate-500 dark:text-slate-400">
            What&apos;s hot
          </p>
          <h2 className="font-heading text-[1.45rem] font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
            Trending posts
          </h2>
        </div>
        <div className="mt-4 space-y-3">
          {trendingPosts.map((post) => (
            <div
              key={post.id}
              className="rounded-[1.2rem] border border-slate-200/70 bg-white/84 p-3.5 dark:border-white/10 dark:bg-white/[0.04]"
            >
              <p className="line-clamp-2 text-sm font-medium leading-5 text-slate-950 dark:text-white">
                {post.title}
              </p>
              <div className="mt-2 flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                <span className="flex items-center gap-1">
                  <Heart className="size-3" />
                  {formatCount(post.engagement.backs)}
                </span>
                <span className="flex items-center gap-1">
                  <MessageSquareMore className="size-3" />
                  {formatCount(post.engagement.comments)}
                </span>
                <span className="flex items-center gap-1">
                  <Share2 className="size-3" />
                  {formatCount(post.engagement.shares)}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Trending creators carousel */}
      <section className="rounded-3xl app-panel p-5">
        <div className="space-y-1.5">
          <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-slate-500 dark:text-slate-400">
            People to follow
          </p>
          <h2 className="font-heading text-[1.45rem] font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
            Trending creators
          </h2>
        </div>
        <div className="mt-4">
          <Carousel opts={{ align: "start", loop: true }}>
            <CarouselContent className="-ml-3">
              {trendingCreators.map((creator) => {
                const tone = toneStyles[currentActorTone(creator.role)];
                const circleCount = Math.round(creator.score * 4 + 48);
                return (
                  <CarouselItem key={creator.handle} className="pl-3 basis-[88%]">
                    <div className="rounded-[1.3rem] border border-slate-200/70 bg-white/84 p-4 dark:border-white/10 dark:bg-white/[0.04]">
                      <div className="flex items-center gap-3">
                        <div
                          className={cn(
                            "flex size-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br text-sm font-semibold text-slate-950",
                            tone.accent,
                          )}
                        >
                          {getInitials(creator.name)}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <p className="truncate text-sm font-semibold text-slate-950 dark:text-white">
                              {creator.name}
                            </p>
                            <span
                              className={cn(
                                "shrink-0 rounded-full border px-2 py-0.5 text-[0.6rem] font-semibold uppercase tracking-[0.12em]",
                                roleChipClasses[creator.role],
                              )}
                            >
                              Creator
                            </span>
                          </div>
                          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                            {creator.handle}
                          </p>
                        </div>
                      </div>
                      <p className="mt-3 line-clamp-2 text-xs leading-5 text-slate-600 dark:text-slate-300">
                        {creator.tagline}
                      </p>
                      <div className="mt-2 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                        <span>{formatCount(circleCount)} in circle</span>
                        <span className={cn("rounded-full border px-2.5 py-0.5 text-[0.65rem] font-medium", tone.soft)}>
                          {creator.metricLabel}: {creator.metricValue}
                        </span>
                      </div>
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
        </div>
      </section>
    </div>
  );
}

function DiscoverReadyPage({
  session,
  user,
}: {
  session: AuthSession;
  user: CurrentUser;
}) {
  const router = useRouter();
  const experience = buildDiscoverExperience(user);
  const [posts, setPosts] = useState<DiscoverPost[]>(() => experience.posts);
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query.trim().toLowerCase());
  const [composerTitle, setComposerTitle] = useState("");
  const [composerBody, setComposerBody] = useState("");
  const [composerMediaType, setComposerMediaType] = useState<ComposerMediaType>(null);
  const [followedActors, setFollowedActors] = useState<string[]>([]);
  const [composerOpen, setComposerOpen] = useState(false);

  const visiblePosts = posts.filter((post) => {
    if (!deferredQuery) {
      return true;
    }

    const haystack = [
      post.actorName,
      post.actorHandle,
      post.actorTagline,
      post.title,
      post.body,
      post.typeLabel,
      post.formatLabel,
      post.location,
      post.mediaTitle,
      post.mediaMeta,
      post.mediaMetric,
      post.signalActionLabel,
      ...post.tags,
      ...post.highlights,
      ...post.comments.map((comment) => comment.body),
    ]
      .join(" ")
      .toLowerCase();

    return haystack.includes(deferredQuery);
  });

  const circleCount = new Set(posts.map((post) => post.actorHandle)).size + 24;

  function updatePost(postId: string, updater: (post: DiscoverPost) => DiscoverPost) {
    setPosts((current) =>
      current.map((post) => (post.id === postId ? updater(post) : post)),
    );
  }

  function toggleFollow(actorHandle: string) {
    setFollowedActors((current) =>
      current.includes(actorHandle)
        ? current.filter((handle) => handle !== actorHandle)
        : [...current, actorHandle],
    );
  }

  function handleCreatePost() {
    const title = composerTitle.trim();
    const body = composerBody.trim();

    if (!title && !body) {
      return;
    }

    const mediaKind =
      composerMediaType === "video"
        ? "video"
        : composerMediaType === "pdf"
          ? "document"
          : "photo";

    const createdPost: DiscoverPost = {
      id:
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : `discover-${Date.now()}`,
      role: user.systemRole,
      actorName: currentActorName(user),
      actorHandle: `@${user.username}`,
      actorTagline: currentActorTagline(user),
      actorRoleLabel: currentActorRoleLabel(user.systemRole),
      location: currentActorLocation(user),
      timestampLabel: "Just now",
      tone: currentActorTone(user.systemRole),
      formatLabel: "Post",
      typeLabel: "Post",
      title,
      body,
      mediaKind,
      mediaTitle: title || "New post",
      mediaMeta: "Just now",
      mediaMetric: "",
      highlights: [],
      tags: [],
      signalActionLabel: "Signal",
      engagement: {
        backs: 0,
        comments: 0,
        echoes: 0,
        shares: 0,
        signals: 0,
      },
      comments: [],
      commentDraft: "",
      modes: [],
      viewerState: {
        backed: false,
        echoed: false,
        signaled: false,
        saved: false,
        commentsOpen: false,
      },
    };

    startTransition(() => {
      setPosts((current) => [createdPost, ...current]);
      setComposerTitle("");
      setComposerBody("");
      setComposerMediaType(null);
    });
  }

  return (
    <main className="app-shell">
      <div className="app-shell-overlay" />
      <div className="app-shell-grid" />
      <div className="absolute left-[-10rem] top-20 size-96 rounded-full bg-cyan-400/12 blur-3xl" />
      <div className="absolute bottom-[-8rem] right-[-4rem] size-[26rem] rounded-full bg-violet-400/12 blur-3xl" />

      <div className="relative mx-auto w-full max-w-[1600px] px-4 pb-14 pt-4 sm:px-6 lg:px-8">
        <DiscoverDock
          identity={`@${session.user.username}`}
          roleLabel={experience.roleLabel}
          query={query}
          onQueryChange={setQuery}
          onSignOut={() => {
            clearAuthSession();
            startTransition(() => {
              router.push("/login");
            });
          }}
        />

        <section className="grid gap-5 xl:grid-cols-[17rem_minmax(0,1fr)_20rem] xl:items-start">
          <aside className="order-2 xl:order-1">
            <ProfileRail
              user={user}
              circleCount={circleCount}
            />
          </aside>

          <section className="order-1 space-y-4 xl:order-2">
            <PostComposerTrigger
              user={user}
              open={composerOpen}
              onOpenChange={setComposerOpen}
              composerTitle={composerTitle}
              composerBody={composerBody}
              composerMediaType={composerMediaType}
              onTitleChange={setComposerTitle}
              onBodyChange={setComposerBody}
              onMediaTypeChange={setComposerMediaType}
              onCreatePost={handleCreatePost}
              onResetDraft={() => {
                setComposerTitle("");
                setComposerBody("");
                setComposerMediaType(null);
              }}
            />

            <div className="space-y-5">
              {visiblePosts.length ? (
                visiblePosts.map((post) => (
                  <DiscoverPostCard
                    key={post.id}
                    post={post}
                    isFollowing={followedActors.includes(post.actorHandle)}
                    onToggleFollow={() => toggleFollow(post.actorHandle)}
                    onToggleBack={() =>
                      updatePost(post.id, (current) => {
                        const nextBacked = !current.viewerState.backed;

                        return {
                          ...current,
                          engagement: {
                            ...current.engagement,
                            backs: current.engagement.backs + (nextBacked ? 1 : -1),
                          },
                          viewerState: {
                            ...current.viewerState,
                            backed: nextBacked,
                          },
                        };
                      })
                    }
                    onToggleComments={() =>
                      updatePost(post.id, (current) => ({
                        ...current,
                        viewerState: {
                          ...current.viewerState,
                          commentsOpen: !current.viewerState.commentsOpen,
                        },
                      }))
                    }
                    onToggleEcho={() =>
                      updatePost(post.id, (current) => {
                        const nextEchoed = !current.viewerState.echoed;

                        return {
                          ...current,
                          engagement: {
                            ...current.engagement,
                            echoes: current.engagement.echoes + (nextEchoed ? 1 : -1),
                          },
                          viewerState: {
                            ...current.viewerState,
                            echoed: nextEchoed,
                          },
                        };
                      })
                    }
                    onShare={() =>
                      updatePost(post.id, (current) => ({
                        ...current,
                        engagement: {
                          ...current.engagement,
                          shares: current.engagement.shares + 1,
                        },
                      }))
                    }
                    onToggleProof={() =>
                      updatePost(post.id, (current) => {
                        const nextSignaled = !current.viewerState.signaled;

                        return {
                          ...current,
                          engagement: {
                            ...current.engagement,
                            signals: current.engagement.signals + (nextSignaled ? 1 : -1),
                          },
                          viewerState: {
                            ...current.viewerState,
                            signaled: nextSignaled,
                            saved: nextSignaled,
                          },
                        };
                      })
                    }
                    onCommentDraftChange={(value) =>
                      updatePost(post.id, (current) => ({
                        ...current,
                        commentDraft: value,
                      }))
                    }
                    onCommentSubmit={() =>
                      updatePost(post.id, (current) => {
                        const draft = current.commentDraft.trim();

                        if (!draft) {
                          return current;
                        }

                        const nextComment: DiscoverComment = {
                          id:
                            typeof crypto !== "undefined" && "randomUUID" in crypto
                              ? crypto.randomUUID()
                              : `${current.id}-${current.comments.length + 1}`,
                          authorName: currentActorName(user),
                          authorRoleLabel: currentActorRoleLabel(user.systemRole),
                          body: draft,
                          timestampLabel: "Just now",
                        };

                        return {
                          ...current,
                          comments: [nextComment, ...current.comments],
                          commentDraft: "",
                          engagement: {
                            ...current.engagement,
                            comments: current.engagement.comments + 1,
                          },
                        };
                      })
                    }
                  />
                ))
              ) : (
                <div className="rounded-3xl app-panel p-8 text-center">
                  <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-cyan-700/80 dark:text-cyan-100/80">
                    No match
                  </p>
                  <h3 className="font-heading mt-3 text-3xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
                    Broaden the query or switch the feed mode.
                  </h3>
                  <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-300">
                    Try a different mode or remove the role filter to open the feed back up.
                  </p>
                </div>
              )}
            </div>
          </section>

          <aside className="order-3 xl:order-3">
            <InsightRail posts={visiblePosts} />
          </aside>
        </section>
      </div>
    </main>
  );
}

export function DiscoverPage() {
  const router = useRouter();
  const [state, setState] = useState<DiscoverState>({ status: "loading" });

  useEffect(() => {
    let active = true;

    async function bootstrap() {
      const session = getAuthSession();

      if (!session) {
        if (active) {
          setState({ status: "unauthenticated" });
        }
        return;
      }

      try {
        const user = await fetchCurrentUser(session.accessToken);

        if (!hasCompletedOnboarding(user, user.systemRole)) {
          if (active) {
            setState({ status: "redirecting" });
          }

          startTransition(() => {
            router.replace(getOnboardingHref(user.systemRole));
          });
          return;
        }

        if (active) {
          setState({ status: "ready", session, user });
        }
      } catch (error) {
        if (error instanceof ApiError && error.statusCode === 401) {
          clearAuthSession();
          if (active) {
            setState({ status: "unauthenticated" });
          }
          return;
        }

        if (active) {
          setState({
            status: "error",
            message:
              error instanceof ApiError
                ? error.message
                : "We could not open Discover right now. Please try again.",
          });
        }
      }
    }

    void bootstrap();

    return () => {
      active = false;
    };
  }, [router]);

  if (state.status === "loading") {
    return (
      <DiscoverStatePage
        eyebrow="Discovery network"
        title="Opening Discover..."
        description="We are checking the session and loading the role-aware discovery feed."
        actions={null}
      />
    );
  }

  if (state.status === "redirecting") {
    return (
      <DiscoverStatePage
        eyebrow="Discovery network"
        title="Routing you into onboarding..."
        description="Discover opens after the role profile is ready, so we are taking you to the correct setup flow first."
        actions={null}
      />
    );
  }

  if (state.status === "unauthenticated") {
    return (
      <DiscoverStatePage
        eyebrow="Discovery network"
        title="Discover opens after sign-in."
        description="This page uses role context to open a mixed feed of creator proof, brand movement, agency updates, research, and collaboration opportunities."
        actions={
          <>
            <Button asChild className="rounded-full bg-white text-slate-950 hover:bg-cyan-50">
              <Link href="/login">Sign in</Link>
            </Button>
            <Button
              asChild
              variant="ghost"
              className="rounded-full border border-slate-200/70 bg-white/80 text-slate-950 hover:bg-white dark:border-white/10 dark:bg-white/[0.04] dark:text-white dark:hover:bg-white/[0.08]"
            >
              <Link href="/register">Create account</Link>
            </Button>
          </>
        }
      />
    );
  }

  if (state.status === "error") {
    return (
      <DiscoverStatePage
        eyebrow="Discovery network"
        title="We could not open Discover."
        description={state.message}
        actions={
          <>
            <Button
              className="rounded-full bg-white text-slate-950 hover:bg-cyan-50"
              onClick={() => window.location.reload()}
            >
              Try again
            </Button>
            <Button
              asChild
              variant="ghost"
              className="rounded-full border border-slate-200/70 bg-white/80 text-slate-950 hover:bg-white dark:border-white/10 dark:bg-white/[0.04] dark:text-white dark:hover:bg-white/[0.08]"
            >
              <Link href={getProductHomeHref()}>Go to Pulse</Link>
            </Button>
          </>
        }
      />
    );
  }

  return (
    <DiscoverReadyPage
      key={state.user.id}
      session={state.session}
      user={state.user}
    />
  );
}
