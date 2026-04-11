"use client";

import {
  ArrowRight,
  Bell,
  Building2,
  Check,
  FileStack,
  Image as ImageIcon,
  LogOut,
  MapPin,
  MessageSquareMore,
  Play,
  Plus,
  Repeat2,
  Search,
  Send,
  Sparkles,
  Target,
  TrendingUp,
  UsersRound,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  startTransition,
  useDeferredValue,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import { ModeToggle } from "@/components/mode-toggle";
import { Button } from "@/components/ui/button";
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
  discoverModes,
  discoverRoleFilters,
  type DiscoverComment,
  type DiscoverExperience,
  type DiscoverMode,
  type DiscoverPost,
  type DiscoverRoleFilter,
  type DiscoverTemplate,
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

function RailCard({
  title,
  eyebrow,
  children,
}: {
  title: string;
  eyebrow: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-[1.8rem] app-panel p-5">
      <div className="space-y-1.5">
        <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-slate-500 dark:text-slate-400">
          {eyebrow}
        </p>
        <h2 className="font-heading text-[1.65rem] font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
          {title}
        </h2>
      </div>
      <div className="mt-5">{children}</div>
    </section>
  );
}

function ProfileRail({
  user,
  experience,
  postCount,
  savedCount,
  connectionCount,
}: {
  user: CurrentUser;
  experience: DiscoverExperience;
  postCount: number;
  savedCount: number;
  connectionCount: number;
}) {
  const tone = toneStyles[currentActorTone(user.systemRole)];
  const name = currentActorName(user);
  const location = currentActorLocation(user);
  const roleLabel = currentActorRoleLabel(user.systemRole);

  return (
    <div className="space-y-5 xl:sticky xl:top-24">
      <section className="overflow-hidden rounded-[1.9rem] app-panel">
        <div className={cn("h-28 bg-gradient-to-r", tone.accent)} />
        <div className="px-5 pb-5">
          <div className="-mt-10 flex items-end justify-between gap-4">
            <div
              className={cn(
                "flex size-20 items-center justify-center rounded-[1.6rem] border-4 border-white bg-gradient-to-br text-xl font-semibold text-slate-950 shadow-[0_18px_45px_rgba(15,23,42,0.16)] dark:border-slate-950",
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

          <div className="mt-4 space-y-2">
            <div>
              <h2 className="font-heading text-[1.8rem] font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
                {name}
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">@{user.username}</p>
            </div>
            <p className="text-sm leading-6 text-slate-600 dark:text-slate-300">
              {currentActorTagline(user)}
            </p>
            <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
              <MapPin className="size-4" />
              <span>{location}</span>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-3 gap-3">
            {[
              { label: "Feed posts", value: formatCount(postCount) },
              { label: "Saved proof", value: formatCount(savedCount) },
              { label: "Connections", value: formatCount(connectionCount) },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-[1.2rem] border border-slate-200/70 bg-white/84 p-3 text-center dark:border-white/10 dark:bg-white/[0.04]"
              >
                <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                  {item.label}
                </p>
                <p className="mt-2 text-lg font-semibold text-slate-950 dark:text-white">
                  {item.value}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-5 flex gap-2">
            <Button asChild className="flex-1 rounded-full bg-white text-slate-950 hover:bg-cyan-50">
              <Link href="/profile">View profile</Link>
            </Button>
            <Button
              asChild
              variant="ghost"
              className="flex-1 rounded-full border border-slate-200/70 bg-white/80 text-slate-950 hover:bg-white dark:border-white/10 dark:bg-white/[0.04] dark:text-white dark:hover:bg-white/[0.08]"
            >
              <Link href={getProductHomeHref()}>Open Pulse</Link>
            </Button>
          </div>
        </div>
      </section>

      <RailCard title="Your lane" eyebrow="Profile context">
        <div className="space-y-3">
          {experience.stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.label}
                className="rounded-[1.3rem] border border-slate-200/70 bg-white/84 p-4 dark:border-white/10 dark:bg-white/[0.04]"
              >
                <div className="flex items-start gap-3">
                  <div className={cn("rounded-full border p-2", tone.soft)}>
                    <Icon className="size-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-950 dark:text-white">
                      {stat.label}
                    </p>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                      {stat.value}
                    </p>
                    <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
                      {stat.detail}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </RailCard>
    </div>
  );
}

function FeedComposer({
  user,
  experience,
  activeTemplate,
  activeTemplateId,
  composerTitle,
  composerBody,
  onTemplateChange,
  onTitleChange,
  onBodyChange,
  onCreatePost,
  onResetDraft,
}: {
  user: CurrentUser;
  experience: DiscoverExperience;
  activeTemplate: DiscoverTemplate | undefined;
  activeTemplateId: string;
  composerTitle: string;
  composerBody: string;
  onTemplateChange: (template: DiscoverTemplate) => void;
  onTitleChange: (value: string) => void;
  onBodyChange: (value: string) => void;
  onCreatePost: () => void;
  onResetDraft: () => void;
}) {
  const tone = toneStyles[currentActorTone(user.systemRole)];

  return (
    <section className="rounded-[1.9rem] app-panel p-5">
      <div className="flex items-start gap-4">
        <div
          className={cn(
            "flex size-14 shrink-0 items-center justify-center rounded-[1.3rem] bg-gradient-to-br text-base font-semibold text-slate-950",
            tone.accent,
          )}
        >
          {getInitials(currentActorName(user))}
        </div>

        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-heading text-[1.55rem] font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
              Share a market signal
            </p>
            <span
              className={cn(
                "rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em]",
                roleChipClasses[user.systemRole],
              )}
            >
              {currentActorRoleLabel(user.systemRole)}
            </span>
          </div>
          <p className="text-sm leading-6 text-slate-600 dark:text-slate-300">
            {experience.composerDescription}
          </p>
        </div>
      </div>

      <div className="mt-5 flex gap-2 overflow-x-auto pb-1">
        {experience.templates.map((template) => (
          <button
            key={template.id}
            type="button"
            onClick={() => onTemplateChange(template)}
            className={cn(
              "shrink-0 rounded-full border px-4 py-2.5 text-sm transition",
              activeTemplateId === template.id
                ? "border-cyan-300/30 bg-cyan-300/12 text-cyan-700 shadow-[0_14px_28px_rgba(34,211,238,0.08)] dark:text-cyan-50"
                : "border-slate-200/70 bg-white/84 text-slate-600 hover:bg-white hover:text-slate-950 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300 dark:hover:bg-white/[0.08] dark:hover:text-white",
            )}
          >
            {template.label}
          </button>
        ))}
      </div>

      <div className="mt-4 grid gap-4">
        <input
          value={composerTitle}
          onChange={(event) => onTitleChange(event.target.value)}
          className="h-12 w-full rounded-[1.2rem] border border-slate-200/70 bg-slate-100/90 px-4 text-sm text-slate-950 outline-none transition placeholder:text-slate-500 focus:border-cyan-300/30 dark:border-white/10 dark:bg-slate-950/32 dark:text-white"
          placeholder={activeTemplate?.seedTitle ?? "Write a post title"}
        />
        <textarea
          value={composerBody}
          onChange={(event) => onBodyChange(event.target.value)}
          className="min-h-[132px] w-full rounded-[1.2rem] border border-slate-200/70 bg-slate-100/90 px-4 py-4 text-sm leading-7 text-slate-950 outline-none transition placeholder:text-slate-500 focus:border-cyan-300/30 dark:border-white/10 dark:bg-slate-950/32 dark:text-white"
          placeholder={activeTemplate?.seedBody ?? "Write your discovery post"}
        />
      </div>

      {activeTemplate ? (
        <div className="mt-4 space-y-3">
          <div className="flex flex-wrap gap-2">
            {activeTemplate.tags.map((tag) => (
              <span
                key={`${activeTemplate.id}-${tag}`}
                className="rounded-full border border-slate-200/70 bg-white/84 px-3 py-1.5 text-xs font-medium text-slate-700 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200"
              >
                {tag}
              </span>
            ))}
          </div>
          <p className="text-sm leading-6 text-slate-500 dark:text-slate-400">
            {activeTemplate.description}
          </p>
        </div>
      ) : null}

      <div className="mt-5 flex flex-wrap gap-3">
        <Button
          type="button"
          className="rounded-full bg-white text-slate-950 hover:bg-cyan-50"
          onClick={onCreatePost}
        >
          Post to Discover
          <ArrowRight className="size-4" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          className="rounded-full border border-slate-200/70 bg-white/80 text-slate-950 hover:bg-white dark:border-white/10 dark:bg-white/[0.04] dark:text-white dark:hover:bg-white/[0.08]"
          onClick={onResetDraft}
        >
          Reset draft
        </Button>
      </div>
    </section>
  );
}

function FeedFilterBar({
  activeMode,
  activeRoleFilter,
  onModeChange,
  onRoleFilterChange,
}: {
  activeMode: DiscoverMode;
  activeRoleFilter: DiscoverRoleFilter;
  onModeChange: (mode: DiscoverMode) => void;
  onRoleFilterChange: (filter: DiscoverRoleFilter) => void;
}) {
  return (
    <section className="rounded-[1.9rem] app-panel p-5">
      <div className="space-y-1.5">
        <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-slate-500 dark:text-slate-400">
          Discovery controls
        </p>
        <h2 className="font-heading text-[1.55rem] font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
          Feed modes
        </h2>
      </div>

      <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
        {discoverModes.map((mode) => (
          <button
            key={mode.value}
            type="button"
            onClick={() => onModeChange(mode.value)}
            className={cn(
              "shrink-0 rounded-full border px-4 py-2.5 text-sm transition",
              activeMode === mode.value
                ? "border-cyan-300/30 bg-cyan-300/12 text-cyan-700 dark:text-cyan-50"
                : "border-slate-200/70 bg-white/84 text-slate-600 hover:bg-white hover:text-slate-950 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300 dark:hover:bg-white/[0.08] dark:hover:text-white",
            )}
          >
            {mode.label}
          </button>
        ))}
      </div>

      <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
        {discoverRoleFilters.map((filter) => (
          <button
            key={filter.value}
            type="button"
            onClick={() => onRoleFilterChange(filter.value)}
            className={cn(
              "shrink-0 rounded-full border px-4 py-2.5 text-sm transition",
              activeRoleFilter === filter.value
                ? "border-amber-300/30 bg-amber-300/12 text-amber-700 dark:text-amber-50"
                : "border-slate-200/70 bg-white/84 text-slate-600 hover:bg-white hover:text-slate-950 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300 dark:hover:bg-white/[0.08] dark:hover:text-white",
            )}
          >
            {filter.label}
          </button>
        ))}
      </div>
    </section>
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
  collapsed = false,
}: {
  comment: DiscoverComment;
  collapsed?: boolean;
}) {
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
        {comment.body}
      </p>
      {collapsed ? (
        <p className="mt-2 text-xs font-medium text-slate-500 dark:text-slate-400">
          First comment visible
        </p>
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
  const preview = createCommentPreviewText(post.body, bodyExpanded);
  const showMore = post.body.length > 215;
  const visibleComments = post.viewerState.commentsOpen ? post.comments : post.comments.slice(0, 1);

  return (
    <article className="overflow-hidden rounded-[1.9rem] app-panel p-5">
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
              className={cn(
                "rounded-full border",
                isFollowing
                  ? "border-cyan-300/30 bg-cyan-300/12 text-cyan-700 dark:text-cyan-50"
                  : "border-slate-200/70 bg-white/84 text-slate-950 hover:bg-white dark:border-white/10 dark:bg-white/[0.04] dark:text-white dark:hover:bg-white/[0.08]",
              )}
              onClick={onToggleFollow}
            >
              {isFollowing ? <Check className="size-4" /> : <Plus className="size-4" />}
              {isFollowing ? "Following" : "Follow"}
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
            <p>{preview.text}</p>
            {showMore ? (
              <button
                type="button"
                onClick={() => setBodyExpanded((current) => !current)}
                className="mt-1 inline-flex font-medium text-slate-950 underline underline-offset-4 dark:text-white"
              >
                {preview.truncated ? "...more" : "show less"}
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

      <div className="mt-4 flex items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
        <div className="flex flex-wrap items-center gap-3">
          <span>{formatCount(post.engagement.backs)} backs</span>
          <span>{formatCount(post.engagement.echoes)} echoes</span>
          <span>{formatCount(post.engagement.shares)} shares</span>
        </div>
        {post.comments.length ? (
          <button
            type="button"
            onClick={onToggleComments}
            className="font-medium text-slate-600 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white"
          >
            {post.viewerState.commentsOpen
              ? "Hide discussion"
              : `View ${formatCount(post.engagement.comments)} comments`}
          </button>
        ) : null}
      </div>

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
          {visibleComments.map((comment, index) => (
            <CommentPreview
              key={comment.id}
              comment={comment}
              collapsed={!post.viewerState.commentsOpen && index === 0}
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

function SpotlightList({
  title,
  eyebrow,
  items,
}: {
  title: string;
  eyebrow: string;
  items: SpotlightItem[];
}) {
  return (
    <RailCard title={title} eyebrow={eyebrow}>
      <div className="space-y-3">
        {items.length ? (
          items.map((item) => {
            const RoleIcon = roleIcons[item.role];

            return (
              <div
                key={item.handle}
                className="rounded-[1.3rem] border border-slate-200/70 bg-white/84 p-4 dark:border-white/10 dark:bg-white/[0.04]"
              >
                <div className="flex items-start gap-3">
                  <div
                    className={cn(
                      "flex size-11 shrink-0 items-center justify-center rounded-[1rem] bg-gradient-to-br text-sm font-semibold text-slate-950",
                      toneStyles[currentActorTone(item.role)].accent,
                    )}
                  >
                    {getInitials(item.name)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-sm font-semibold text-slate-950 dark:text-white">
                        {item.name}
                      </p>
                      <RoleIcon className="size-4 text-slate-500 dark:text-slate-400" />
                    </div>
                    <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
                      {item.tagline}
                    </p>
                    <div className="mt-2 flex items-center justify-between gap-3 text-xs">
                      <span className="text-slate-500 dark:text-slate-400">{item.handle}</span>
                      <span className="font-medium text-slate-700 dark:text-slate-200">
                        {item.metricLabel}: {item.metricValue}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          <div className="rounded-[1.3rem] border border-dashed border-slate-200/70 bg-slate-100/90 p-4 text-sm leading-6 text-slate-600 dark:border-white/10 dark:bg-slate-950/30 dark:text-slate-300">
            No profiles surfaced in this lane yet.
          </div>
        )}
      </div>
    </RailCard>
  );
}

function InsightRail({
  experience,
  posts,
  savedPosts,
}: {
  experience: DiscoverExperience;
  posts: DiscoverPost[];
  savedPosts: DiscoverPost[];
}) {
  const creatorSpotlights = buildSpotlights(posts, "CREATOR");
  const brandSpotlights = buildSpotlights(posts, "BRAND");
  const opportunity = getOpportunitySpotlight(posts);

  return (
    <div className="space-y-5 xl:sticky xl:top-24">
      <RailCard title="Live insights" eyebrow="Right rail">
        <div className="space-y-3">
          {experience.stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.label}
                className="rounded-[1.3rem] border border-slate-200/70 bg-white/84 p-4 dark:border-white/10 dark:bg-white/[0.04]"
              >
                <div className="flex items-start gap-3">
                  <div className="rounded-full border border-slate-200/70 bg-slate-100/90 p-2 dark:border-white/10 dark:bg-white/[0.04]">
                    <Icon className="size-4 text-slate-700 dark:text-slate-200" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-950 dark:text-white">
                      {stat.label}
                    </p>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                      {stat.value}
                    </p>
                    <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
                      {stat.detail}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </RailCard>

      <SpotlightList title="Top creators" eyebrow="People to watch" items={creatorSpotlights} />
      <SpotlightList title="Top brands" eyebrow="Brands in motion" items={brandSpotlights} />

      <RailCard title="Promoted signal" eyebrow="Opportunity spotlight">
        {opportunity ? (
          <div
            className={cn(
              "rounded-[1.4rem] border p-4",
              toneStyles[opportunity.tone].media,
            )}
          >
            <div className="flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
              <TrendingUp className="size-4" />
              <span>{opportunity.typeLabel}</span>
            </div>
            <p className="mt-3 font-heading text-[1.6rem] font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
              {opportunity.title}
            </p>
            <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">
              {opportunity.mediaMetric}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {opportunity.highlights.map((highlight) => (
                <span
                  key={highlight}
                  className="rounded-full border border-slate-200/70 bg-white/84 px-3 py-1.5 text-xs text-slate-700 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200"
                >
                  {highlight}
                </span>
              ))}
            </div>
          </div>
        ) : (
          <div className="rounded-[1.3rem] border border-dashed border-slate-200/70 bg-slate-100/90 p-4 text-sm leading-6 text-slate-600 dark:border-white/10 dark:bg-slate-950/30 dark:text-slate-300">
            New opportunities will appear here once posts are flowing.
          </div>
        )}
      </RailCard>

      <RailCard title="Saved proof" eyebrow="Private board">
        <div className="space-y-3">
          {savedPosts.length ? (
            savedPosts.slice(0, 4).map((post) => (
              <div
                key={post.id}
                className="rounded-[1.3rem] border border-slate-200/70 bg-white/84 p-4 dark:border-white/10 dark:bg-white/[0.04]"
              >
                <p className="text-sm font-semibold text-slate-950 dark:text-white">
                  {post.actorName}
                </p>
                <p className="mt-1 text-xs uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                  {post.typeLabel}
                </p>
                <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
                  {post.title}
                </p>
              </div>
            ))
          ) : (
            <div className="rounded-[1.3rem] border border-dashed border-slate-200/70 bg-slate-100/90 p-4 text-sm leading-6 text-slate-600 dark:border-white/10 dark:bg-slate-950/30 dark:text-slate-300">
              Save posts here while comparing proof, openings, launches, research, and roster movement.
            </div>
          )}
        </div>
      </RailCard>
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
  const [activeMode, setActiveMode] = useState<DiscoverMode>("ALL");
  const [activeRoleFilter, setActiveRoleFilter] =
    useState<DiscoverRoleFilter>("ALL_ROLES");
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query.trim().toLowerCase());
  const [activeTemplateId, setActiveTemplateId] = useState(
    experience.templates[0]?.id ?? "",
  );
  const [composerTitle, setComposerTitle] = useState(
    experience.templates[0]?.seedTitle ?? "",
  );
  const [composerBody, setComposerBody] = useState(
    experience.templates[0]?.seedBody ?? "",
  );
  const [followedActors, setFollowedActors] = useState<string[]>([]);

  const activeTemplate =
    experience.templates.find((template) => template.id === activeTemplateId) ??
    experience.templates[0];

  const visiblePosts = posts.filter((post) => {
    if (activeMode === "SAVED") {
      if (!post.viewerState.signaled) {
        return false;
      }
    } else if (!post.modes.includes(activeMode)) {
      return false;
    }

    if (activeRoleFilter !== "ALL_ROLES" && post.role !== activeRoleFilter) {
      return false;
    }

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

  const savedPosts = posts.filter((post) => post.viewerState.signaled);
  const connectionCount = new Set(posts.map((post) => post.actorHandle)).size;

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

  function handleTemplateChange(template: DiscoverTemplate) {
    startTransition(() => {
      setActiveTemplateId(template.id);
      setComposerTitle(template.seedTitle);
      setComposerBody(template.seedBody);
    });
  }

  function handleCreatePost() {
    const title = composerTitle.trim();
    const body = composerBody.trim();

    if (!title && !body) {
      return;
    }

    const nextTemplate = activeTemplate ?? experience.templates[0];

    if (!nextTemplate) {
      return;
    }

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
      formatLabel: nextTemplate.formatLabel,
      typeLabel: nextTemplate.label,
      title: title || nextTemplate.seedTitle,
      body: body || nextTemplate.seedBody,
      mediaKind:
        nextTemplate.modes.includes("VIDEO")
          ? "video"
          : nextTemplate.modes.includes("RESEARCH")
            ? "research"
            : nextTemplate.modes.includes("OPPORTUNITIES")
              ? "announcement"
              : "photo",
      mediaTitle:
        nextTemplate.label === "UGC video"
          ? "New creator cut"
          : nextTemplate.label === "Trend report"
            ? "Fresh market note"
            : `${nextTemplate.label} card`,
      mediaMeta: `${nextTemplate.formatLabel} • local prototype post`,
      mediaMetric:
        "Client-side discovery prototype. Engagement lives locally until APIs are wired.",
      highlights: nextTemplate.tags.slice(0, 3),
      tags: nextTemplate.tags,
      signalActionLabel: nextTemplate.signalActionLabel,
      engagement: {
        backs: 0,
        comments: 0,
        echoes: 0,
        shares: 0,
        signals: 0,
      },
      comments: [],
      commentDraft: "",
      modes: nextTemplate.modes,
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
      setComposerTitle(nextTemplate.seedTitle);
      setComposerBody(nextTemplate.seedBody);
      setActiveMode("ALL");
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

        <section className="grid gap-6 xl:grid-cols-[18rem_minmax(0,1fr)_20rem] xl:items-start">
          <aside className="order-2 xl:order-1">
            <ProfileRail
              user={user}
              experience={experience}
              postCount={posts.length}
              savedCount={savedPosts.length}
              connectionCount={connectionCount}
            />
          </aside>

          <section className="order-1 space-y-5 xl:order-2">
            <section className="rounded-[1.9rem] app-panel p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-2">
                  <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-cyan-700/80 dark:text-cyan-100/80">
                    {experience.kicker}
                  </p>
                  <h1 className="font-heading max-w-3xl text-[2.5rem] font-semibold leading-none tracking-[-0.055em] text-slate-950 dark:text-white sm:text-[3rem]">
                    LinkedIn-style discovery, still native to Tierloom.
                  </h1>
                  <p className="max-w-3xl text-sm leading-7 text-slate-600 dark:text-slate-300">
                    {experience.description}
                  </p>
                </div>
                <div className="rounded-[1.3rem] border border-slate-200/70 bg-white/84 px-4 py-3 text-sm text-slate-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300">
                  Posts in the middle, profile on the left, insights on the right.
                </div>
              </div>
            </section>

            <FeedComposer
              user={user}
              experience={experience}
              activeTemplate={activeTemplate}
              activeTemplateId={activeTemplateId}
              composerTitle={composerTitle}
              composerBody={composerBody}
              onTemplateChange={handleTemplateChange}
              onTitleChange={setComposerTitle}
              onBodyChange={setComposerBody}
              onCreatePost={handleCreatePost}
              onResetDraft={() => {
                if (!activeTemplate) {
                  return;
                }

                setComposerTitle(activeTemplate.seedTitle);
                setComposerBody(activeTemplate.seedBody);
              }}
            />

            <FeedFilterBar
              activeMode={activeMode}
              activeRoleFilter={activeRoleFilter}
              onModeChange={(mode) =>
                startTransition(() => {
                  setActiveMode(mode);
                })
              }
              onRoleFilterChange={(filter) =>
                startTransition(() => {
                  setActiveRoleFilter(filter);
                })
              }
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
                <div className="rounded-[1.9rem] app-panel p-8 text-center">
                  <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-cyan-700/80 dark:text-cyan-100/80">
                    No match
                  </p>
                  <h3 className="font-heading mt-3 text-3xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
                    Broaden the query or switch the feed mode.
                  </h3>
                  <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-300">
                    This feed filters by both role and post type, so one smaller query or a different mode usually opens it back up.
                  </p>
                </div>
              )}
            </div>
          </section>

          <aside className="order-3 xl:order-3">
            <InsightRail experience={experience} posts={visiblePosts} savedPosts={savedPosts} />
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
