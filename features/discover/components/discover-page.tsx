"use client";

import {
  ArrowRight,
  Bell,
  Bookmark,
  Building2,
  Compass,
  FileStack,
  LogOut,
  MapPin,
  MessageSquareMore,
  Play,
  Repeat2,
  Search,
  Send,
  Sparkles,
  Target,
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

import { Button } from "@/components/ui/button";
import { ApiError, fetchCurrentUser } from "@/features/auth/api";
import { clearAuthSession, getAuthSession } from "@/features/auth/storage";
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
  type DiscoverMode,
  type DiscoverPost,
  type DiscoverRoleFilter,
  type DiscoverTemplate,
} from "@/features/discover/data";
import type { AuthSession, CurrentUser, SystemRole } from "@/features/auth/types";
import { cn } from "@/lib/utils";
import { ModeToggle } from "@/components/mode-toggle";

type DiscoverState =
  | { status: "loading" }
  | { status: "redirecting" }
  | { status: "unauthenticated" }
  | { status: "error"; message: string }
  | { status: "ready"; session: AuthSession; user: CurrentUser };

const toneClasses = {
  cyan: {
    card:
      "border-cyan-200/80 bg-[linear-gradient(180deg,rgba(255,255,255,0.96),rgba(236,254,255,0.92))] before:bg-[radial-gradient(circle_at_top_left,rgba(34,211,238,0.16),transparent_38%)] dark:border-cyan-300/16 dark:bg-[linear-gradient(180deg,rgba(10,20,40,0.92),rgba(4,9,20,0.94))] dark:before:bg-[radial-gradient(circle_at_top_left,rgba(34,211,238,0.2),transparent_38%)]",
    chip: "border-cyan-300/18 bg-cyan-300/10 text-cyan-700 dark:text-cyan-50",
    metric: "text-cyan-700 dark:text-cyan-100",
    surface:
      "border-cyan-200/80 bg-[linear-gradient(180deg,rgba(255,255,255,0.96),rgba(236,254,255,0.92))] dark:border-cyan-300/16 dark:bg-[linear-gradient(180deg,rgba(6,18,34,0.95),rgba(2,8,18,0.98))]",
  },
  amber: {
    card:
      "border-amber-200/80 bg-[linear-gradient(180deg,rgba(255,255,255,0.96),rgba(255,251,235,0.92))] before:bg-[radial-gradient(circle_at_top_left,rgba(251,191,36,0.14),transparent_38%)] dark:border-amber-300/16 dark:bg-[linear-gradient(180deg,rgba(18,20,34,0.92),rgba(7,9,18,0.94))] dark:before:bg-[radial-gradient(circle_at_top_left,rgba(251,191,36,0.18),transparent_38%)]",
    chip: "border-amber-300/18 bg-amber-300/10 text-amber-700 dark:text-amber-50",
    metric: "text-amber-700 dark:text-amber-100",
    surface:
      "border-amber-200/80 bg-[linear-gradient(180deg,rgba(255,255,255,0.96),rgba(255,251,235,0.92))] dark:border-amber-300/16 dark:bg-[linear-gradient(180deg,rgba(28,18,10,0.94),rgba(20,10,4,0.98))]",
  },
  emerald: {
    card:
      "border-emerald-200/80 bg-[linear-gradient(180deg,rgba(255,255,255,0.96),rgba(236,253,245,0.92))] before:bg-[radial-gradient(circle_at_top_left,rgba(74,222,128,0.16),transparent_38%)] dark:border-emerald-300/16 dark:bg-[linear-gradient(180deg,rgba(10,20,40,0.92),rgba(3,10,18,0.94))] dark:before:bg-[radial-gradient(circle_at_top_left,rgba(74,222,128,0.18),transparent_38%)]",
    chip: "border-emerald-300/18 bg-emerald-300/10 text-emerald-700 dark:text-emerald-50",
    metric: "text-emerald-700 dark:text-emerald-100",
    surface:
      "border-emerald-200/80 bg-[linear-gradient(180deg,rgba(255,255,255,0.96),rgba(236,253,245,0.92))] dark:border-emerald-300/16 dark:bg-[linear-gradient(180deg,rgba(7,22,17,0.94),rgba(4,12,9,0.98))]",
  },
  violet: {
    card:
      "border-violet-200/80 bg-[linear-gradient(180deg,rgba(255,255,255,0.96),rgba(245,243,255,0.92))] before:bg-[radial-gradient(circle_at_top_left,rgba(167,139,250,0.16),transparent_38%)] dark:border-violet-300/16 dark:bg-[linear-gradient(180deg,rgba(14,18,36,0.92),rgba(6,8,20,0.94))] dark:before:bg-[radial-gradient(circle_at_top_left,rgba(167,139,250,0.2),transparent_38%)]",
    chip: "border-violet-300/18 bg-violet-300/10 text-violet-700 dark:text-violet-50",
    metric: "text-violet-700 dark:text-violet-100",
    surface:
      "border-violet-200/80 bg-[linear-gradient(180deg,rgba(255,255,255,0.96),rgba(245,243,255,0.92))] dark:border-violet-300/16 dark:bg-[linear-gradient(180deg,rgba(20,12,34,0.94),rgba(10,6,20,0.98))]",
  },
  rose: {
    card:
      "border-rose-200/80 bg-[linear-gradient(180deg,rgba(255,255,255,0.96),rgba(255,241,242,0.92))] before:bg-[radial-gradient(circle_at_top_left,rgba(251,113,133,0.14),transparent_38%)] dark:border-rose-300/16 dark:bg-[linear-gradient(180deg,rgba(18,18,34,0.92),rgba(6,8,18,0.94))] dark:before:bg-[radial-gradient(circle_at_top_left,rgba(251,113,133,0.18),transparent_38%)]",
    chip: "border-rose-300/18 bg-rose-300/10 text-rose-700 dark:text-rose-50",
    metric: "text-rose-700 dark:text-rose-100",
    surface:
      "border-rose-200/80 bg-[linear-gradient(180deg,rgba(255,255,255,0.96),rgba(255,241,242,0.92))] dark:border-rose-300/16 dark:bg-[linear-gradient(180deg,rgba(32,12,22,0.94),rgba(18,6,12,0.98))]",
  },
} as const;

const roleChipClasses = {
  CREATOR: "border-cyan-300/18 bg-cyan-300/10 text-cyan-700 dark:text-cyan-50",
  BRAND: "border-amber-300/18 bg-amber-300/10 text-amber-700 dark:text-amber-50",
  AGENCY: "border-violet-300/18 bg-violet-300/10 text-violet-700 dark:text-violet-50",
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

          <section className="grid gap-4 rounded-[2.3rem] border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] p-5 shadow-[0_40px_120px_rgba(2,6,23,0.35)] backdrop-blur-2xl sm:grid-cols-2">
            {[
              {
                label: "Creators",
                title: "UGC, proof drops, joining notes, milestones, and research can all live here.",
              },
              {
                label: "Brands",
                title: "Public briefs, branch openings, launches, and campaign learnings belong here too.",
              },
              {
                label: "Agencies",
                title: "Roster changes, case structures, reports, and regional moves should stay visible.",
              },
              {
                label: "Signals",
                title: "Back, comment, echo, share, and role-aware fit signals keep the feed useful.",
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
    <header className="sticky top-4 z-30">
      <div className="rounded-[2rem] app-chrome px-4 py-3 sm:px-5">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex items-center gap-4">
            <Link href="/" className="flex items-center gap-3">
              <div className="flex size-11 items-center justify-center rounded-[1.25rem] bg-gradient-to-br from-cyan-300 via-blue-500 to-teal-300 text-sm font-bold text-slate-950 shadow-[0_14px_32px_rgba(34,211,238,0.28)]">
                F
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
            <label className="app-search group flex h-11 min-w-0 flex-1 items-center gap-3 rounded-full px-4 transition lg:max-w-md">
              <Search className="app-search-icon size-4" />
              <input
                className="app-search-input"
                type="search"
                value={query}
                onChange={(event) => onQueryChange(event.target.value)}
                placeholder="Search posts, creators, brands, agencies, research, openings…"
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

function FeedActionButton({
  label,
  count,
  icon,
  active = false,
  onClick,
}: {
  label: string;
  count: number;
  icon: ReactNode;
  active?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "inline-flex items-center gap-2 rounded-full border px-3 py-2 text-sm transition",
        active
          ? "border-cyan-300/20 bg-cyan-300/10 text-cyan-700 dark:text-cyan-50"
          : "border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] text-slate-600 dark:text-slate-300 hover:bg-white/[0.08] hover:text-slate-950 dark:hover:text-white",
      )}
    >
      {icon}
      <span>{label}</span>
      <span className="text-xs text-slate-500 dark:text-slate-400">{formatCount(count)}</span>
    </button>
  );
}

function PostMediaSurface({ post }: { post: DiscoverPost }) {
  const tone = toneClasses[post.tone];

  if (post.mediaKind === "video") {
    return (
      <div
        className={cn(
          "relative overflow-hidden rounded-[1.7rem] border p-4 shadow-[0_20px_60px_rgba(2,6,23,0.22)]",
          tone.surface,
        )}
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.08),transparent_40%)]" />
        <div className="relative space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex size-12 items-center justify-center rounded-[1rem] border border-slate-200/70 dark:border-white/12 bg-white/84 dark:bg-white/[0.05] text-slate-950 dark:text-white">
                <Play className="ml-0.5 size-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-950 dark:text-white">{post.mediaTitle}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">{post.mediaMeta}</p>
              </div>
            </div>
            <div className="rounded-full border border-slate-200/70 dark:border-white/10 bg-white/84 dark:bg-white/[0.05] px-3 py-1 text-xs text-slate-600 dark:text-slate-300">
              {post.mediaMetric}
            </div>
          </div>
          <div className="grid gap-2">
            {post.highlights.map((item, index) => (
              <div key={item} className="flex items-center gap-3">
                <div className="h-2 flex-1 rounded-full bg-white/88 dark:bg-white/[0.06]">
                  <div
                    className={cn(
                      "h-2 rounded-full bg-gradient-to-r",
                      post.tone === "amber"
                        ? "from-amber-300 via-orange-300 to-cyan-300"
                        : post.tone === "violet"
                          ? "from-violet-300 via-fuchsia-300 to-cyan-300"
                          : "from-cyan-300 via-blue-400 to-teal-300",
                    )}
                    style={{ width: `${88 - index * 14}%` }}
                  />
                </div>
                <span className="w-40 text-xs text-slate-600 dark:text-slate-300">{item}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (post.mediaKind === "document") {
    return (
      <div
        className={cn(
          "relative overflow-hidden rounded-[1.7rem] border p-4 shadow-[0_20px_60px_rgba(2,6,23,0.22)]",
          tone.surface,
        )}
      >
        <div className="relative grid gap-4 md:grid-cols-[0.82fr_1.18fr] md:items-center">
          <div className="relative mx-auto h-36 w-full max-w-[12rem]">
            <div className="absolute inset-x-5 top-3 h-full rounded-[1.2rem] border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04]" />
            <div className="absolute inset-x-3 top-1 h-full rounded-[1.2rem] border border-slate-200/70 dark:border-white/10 bg-white/88 dark:bg-white/[0.06]" />
            <div className="absolute inset-0 rounded-[1.2rem] border border-slate-200/70 dark:border-white/12 bg-white/[0.1] p-4">
              <div className="flex items-center gap-2 text-slate-950 dark:text-white">
                <FileStack className="size-4" />
                <span className="text-sm font-semibold">{post.mediaTitle}</span>
              </div>
              <div className="mt-4 space-y-2">
                {post.highlights.map((item) => (
                  <div
                    key={item}
                    className="rounded-full bg-white/[0.08] px-3 py-2 text-xs text-slate-700 dark:text-slate-200"
                  >
                    {item}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div>
            <p className="text-sm font-semibold text-slate-950 dark:text-white">{post.mediaMeta}</p>
            <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
              {post.mediaMetric}
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (post.mediaKind === "research") {
    return (
      <div
        className={cn(
          "relative overflow-hidden rounded-[1.7rem] border p-4 shadow-[0_20px_60px_rgba(2,6,23,0.22)]",
          tone.surface,
        )}
      >
        <div className="relative space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-slate-950 dark:text-white">{post.mediaTitle}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">{post.mediaMeta}</p>
            </div>
            <div className="rounded-full border border-slate-200/70 dark:border-white/10 bg-white/84 dark:bg-white/[0.05] px-3 py-1 text-xs text-slate-600 dark:text-slate-300">
              {post.mediaMetric}
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {post.highlights.map((item, index) => (
              <div
                key={item}
                className="rounded-[1.2rem] border border-slate-200/70 dark:border-white/10 bg-white/84 dark:bg-white/[0.05] p-3"
              >
                <div className="flex h-20 items-end gap-2">
                  <div
                    className={cn(
                      "w-full rounded-t-xl bg-gradient-to-t",
                      post.tone === "rose"
                        ? "from-rose-400 to-orange-300"
                        : post.tone === "emerald"
                          ? "from-emerald-400 to-cyan-300"
                          : "from-cyan-400 to-blue-300",
                    )}
                    style={{ height: `${52 + index * 12}%` }}
                  />
                </div>
                <p className="mt-3 text-xs leading-5 text-slate-700 dark:text-slate-200">{item}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (post.mediaKind === "announcement") {
    return (
      <div
        className={cn(
          "relative overflow-hidden rounded-[1.7rem] border p-4 shadow-[0_20px_60px_rgba(2,6,23,0.22)]",
          tone.surface,
        )}
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.08),transparent_40%)]" />
        <div className="relative grid gap-4 md:grid-cols-[0.85fr_1.15fr] md:items-center">
          <div className="rounded-[1.5rem] border border-slate-200/70 dark:border-white/10 bg-white/84 dark:bg-white/[0.05] p-4">
            <div className="flex items-center gap-2 text-slate-950 dark:text-white">
              <MapPin className="size-4" />
              <span className="text-sm font-semibold">{post.mediaTitle}</span>
            </div>
            <div className="mt-4 grid gap-2">
              {post.highlights.map((item) => (
                <div
                  key={item}
                  className="rounded-full border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] px-3 py-2 text-xs text-slate-700 dark:text-slate-200"
                >
                  {item}
                </div>
              ))}
            </div>
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-950 dark:text-white">{post.mediaMeta}</p>
            <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
              {post.mediaMetric}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-[1.7rem] border p-4 shadow-[0_20px_60px_rgba(2,6,23,0.22)]",
        tone.surface,
      )}
    >
      <div className="relative space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-slate-950 dark:text-white">{post.mediaTitle}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">{post.mediaMeta}</p>
          </div>
          <div className="rounded-full border border-slate-200/70 dark:border-white/10 bg-white/84 dark:bg-white/[0.05] px-3 py-1 text-xs text-slate-600 dark:text-slate-300">
            {post.mediaMetric}
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          {post.highlights.map((item) => (
            <div
              key={item}
              className="rounded-[1.2rem] border border-slate-200/70 dark:border-white/10 bg-white/84 dark:bg-white/[0.05] p-4 text-sm leading-6 text-slate-700 dark:text-slate-200"
            >
              {item}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function DiscoverPostCard({
  post,
  onToggleSave,
  onToggleBack,
  onToggleComments,
  onToggleEcho,
  onShare,
  onToggleSignal,
  onCommentDraftChange,
  onCommentSubmit,
}: {
  post: DiscoverPost;
  onToggleSave: () => void;
  onToggleBack: () => void;
  onToggleComments: () => void;
  onToggleEcho: () => void;
  onShare: () => void;
  onToggleSignal: () => void;
  onCommentDraftChange: (value: string) => void;
  onCommentSubmit: () => void;
}) {
  const tone = toneClasses[post.tone];
  const RoleIcon = roleIcons[post.role];

  return (
    <article
      className={cn(
        "group relative overflow-hidden rounded-[2rem] border p-5 shadow-[0_24px_70px_rgba(2,6,23,0.2)] transition-transform duration-300 hover:-translate-y-1",
        "before:absolute before:inset-0 before:opacity-90",
        tone.card,
      )}
    >
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0.02),transparent_40%)]" />
      <div className="relative space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="flex size-12 items-center justify-center rounded-[1rem] border border-slate-200/70 dark:border-white/10 bg-white/84 dark:bg-white/[0.05] text-slate-950 dark:text-white shadow-[0_18px_32px_rgba(2,6,23,0.18)]">
              <RoleIcon className="size-5" />
            </div>

            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={cn(
                    "rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em]",
                    roleChipClasses[post.role],
                  )}
                >
                  {post.actorRoleLabel}
                </span>
                <span
                  className={cn(
                    "rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em]",
                    tone.chip,
                  )}
                >
                  {post.typeLabel}
                </span>
                <span className="rounded-full border border-slate-200/70 dark:border-white/10 bg-white/84 dark:bg-white/[0.05] px-3 py-1 text-xs text-slate-600 dark:text-slate-300">
                  {post.timestampLabel}
                </span>
              </div>

              <div>
                <p className="font-heading text-2xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
                  {post.actorName}
                </p>
                <p className="text-sm text-cyan-700 dark:text-cyan-100">{post.actorHandle}</p>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{post.actorTagline}</p>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onToggleSave}
            className={cn(
              "flex size-11 shrink-0 items-center justify-center rounded-[1rem] border transition",
              post.viewerState.saved
                ? "border-cyan-300/22 bg-cyan-300/10 text-cyan-700 dark:text-cyan-50"
                : "border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] text-slate-600 dark:text-slate-300 hover:bg-white/[0.08] hover:text-slate-950 dark:hover:text-white",
            )}
          >
            <Bookmark
              className={cn("size-4", post.viewerState.saved ? "fill-current" : "")}
            />
          </button>
        </div>

        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2 text-xs uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">
            <span>{post.formatLabel}</span>
            <span className="text-slate-600">•</span>
            <span>{post.location}</span>
          </div>

          <h3 className="font-heading text-[2rem] font-semibold leading-[1.03] tracking-[-0.05em] text-slate-950 dark:text-white sm:text-[2.3rem]">
            {post.title}
          </h3>

          <p className="text-sm leading-7 text-slate-600 dark:text-slate-300">{post.body}</p>
        </div>

        <PostMediaSurface post={post} />

        <div className="flex flex-wrap gap-2">
          {post.tags.map((item) => (
            <span
              key={`${post.id}-${item}`}
              className="rounded-full border border-slate-200/70 dark:border-white/10 bg-white/84 dark:bg-white/[0.05] px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200"
            >
              {item}
            </span>
          ))}
        </div>

        <div className="flex flex-wrap gap-2">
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
            label={post.signalActionLabel}
            count={post.engagement.signals}
            icon={<Target className="size-4" />}
            active={post.viewerState.signaled}
            onClick={onToggleSignal}
          />
        </div>

        {post.viewerState.commentsOpen ? (
          <div className="space-y-4 rounded-[1.7rem] border border-slate-200/70 dark:border-white/10 bg-slate-100/90 dark:bg-slate-950/28 p-4">
            <div className="space-y-3">
              {post.comments.map((comment: DiscoverComment) => (
                <div
                  key={comment.id}
                  className="rounded-[1.2rem] border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] p-4"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-semibold text-slate-950 dark:text-white">
                      {comment.authorName}
                    </p>
                    <span className="rounded-full border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] px-2.5 py-1 text-[0.68rem] uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                      {comment.authorRoleLabel}
                    </span>
                    <span className="text-xs text-slate-500">
                      {comment.timestampLabel}
                    </span>
                  </div>
                  <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
                    {comment.body}
                  </p>
                </div>
              ))}
            </div>

            <div className="rounded-[1.4rem] border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] p-3">
              <textarea
                value={post.commentDraft}
                onChange={(event) => onCommentDraftChange(event.target.value)}
                className="min-h-[88px] w-full resize-none bg-transparent px-2 py-2 text-sm text-slate-950 dark:text-white placeholder:text-slate-500 focus:outline-none"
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
          </div>
        ) : null}
      </div>
    </article>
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

  const activeTemplate =
    experience.templates.find((template) => template.id === activeTemplateId) ??
    experience.templates[0];
  const visiblePosts = posts.filter((post) => {
    if (activeMode === "SAVED") {
      if (!post.viewerState.saved) {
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
  const savedPosts = posts.filter((post) => post.viewerState.saved);

  function updatePost(postId: string, updater: (post: DiscoverPost) => DiscoverPost) {
    setPosts((current) =>
      current.map((post) => (post.id === postId ? updater(post) : post)),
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

        <section className="grid gap-6 py-8 xl:grid-cols-[1.05fr_0.95fr] xl:items-start">
          <div className="space-y-6">
            <div className="inline-flex rounded-full border border-cyan-300/18 bg-cyan-300/10 px-4 py-2 text-sm text-cyan-700 dark:text-cyan-50 shadow-[0_14px_28px_rgba(34,211,238,0.08)]">
              {experience.kicker}
            </div>

            <div className="space-y-5">
              <h1 className="font-heading max-w-4xl text-5xl font-semibold tracking-[-0.06em] text-slate-950 dark:text-white sm:text-6xl xl:text-7xl">
                {experience.title}
              </h1>
              <p className="max-w-3xl text-lg leading-8 text-slate-600 dark:text-slate-300">
                {experience.description}
              </p>
            </div>

            <div className="grid gap-4 lg:grid-cols-3">
              {experience.stats.map((stat) => {
                const Icon = stat.icon;

                return (
                  <article
                    key={stat.label}
                    className="rounded-[1.8rem] border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] p-5 shadow-[0_22px_60px_rgba(2,6,23,0.22)] backdrop-blur-xl"
                  >
                    <div className="inline-flex rounded-full border border-cyan-300/18 bg-cyan-300/10 p-2 text-cyan-700 dark:text-cyan-50">
                      <Icon className="size-4" />
                    </div>
                    <p className="mt-4 text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-cyan-700/80 dark:text-cyan-100/80">
                      {stat.label}
                    </p>
                    <p className="font-heading mt-3 text-2xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
                      {stat.value}
                    </p>
                    <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
                      {stat.detail}
                    </p>
                  </article>
                );
              })}
            </div>
          </div>

          <aside className="relative overflow-hidden rounded-[2.3rem] border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] p-6 shadow-[0_32px_100px_rgba(2,6,23,0.28)] backdrop-blur-2xl">
            <div
              className={cn(
                "absolute inset-x-0 top-0 h-44 bg-gradient-to-br opacity-85",
                experience.roleAccent,
              )}
            />
            <div className="relative space-y-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-cyan-700/80 dark:text-cyan-100/80">
                    Feed model
                  </p>
                  <h2 className="font-heading mt-3 text-3xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
                    {experience.boardTitle}
                  </h2>
                </div>
                <div className="flex size-13 items-center justify-center rounded-[1.25rem] border border-cyan-300/18 bg-cyan-300/10 text-cyan-700 dark:text-cyan-50">
                  <Compass className="size-5" />
                </div>
              </div>

              <p className="text-sm leading-7 text-slate-600 dark:text-slate-300">
                {experience.boardDescription}
              </p>

              <div className="grid gap-3">
                {experience.guides.slice(0, 2).map((guide) => (
                  <div
                    key={guide.role}
                    className="rounded-[1.6rem] border border-slate-200/70 dark:border-white/10 bg-slate-100/90 dark:bg-slate-950/32 p-4"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-cyan-700/80 dark:text-cyan-100/80">
                        {guide.role.toLowerCase()} lane
                      </p>
                      <span
                        className={cn(
                          "rounded-full border px-3 py-1 text-xs",
                          roleChipClasses[guide.role],
                        )}
                      >
                        {guide.role}
                      </span>
                    </div>
                    <p className="font-heading mt-2 text-2xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
                      {guide.title}
                    </p>
                    <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
                      {guide.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </section>

        <section className="grid gap-6 pb-6 xl:grid-cols-[1.08fr_0.92fr] xl:items-start">
          <section className="rounded-[2.2rem] border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] p-5 shadow-[0_26px_80px_rgba(2,6,23,0.22)] backdrop-blur-2xl">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
              <div className="space-y-3">
                <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-cyan-700/80 dark:text-cyan-100/80">
                  {experience.composerTitle}
                </p>
                <h2 className="font-heading text-3xl font-semibold tracking-[-0.05em] text-slate-950 dark:text-white">
                  Post into Discover
                </h2>
                <p className="max-w-2xl text-sm leading-7 text-slate-600 dark:text-slate-300">
                  {experience.composerDescription}
                </p>
              </div>
              <div className="rounded-full border border-amber-300/18 bg-amber-300/10 px-4 py-2 text-xs font-medium text-amber-700 dark:text-amber-50">
                Local prototype only. No API writes yet.
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              {experience.templates.map((template) => (
                <button
                  key={template.id}
                  type="button"
                  onClick={() => handleTemplateChange(template)}
                  className={cn(
                    "rounded-full border px-4 py-2.5 text-sm transition",
                    activeTemplate?.id === template.id
                      ? "border-cyan-300/30 bg-cyan-300/12 text-cyan-700 dark:text-cyan-50 shadow-[0_14px_28px_rgba(34,211,238,0.08)]"
                      : "border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] text-slate-600 dark:text-slate-300 hover:bg-white/[0.08] hover:text-slate-950 dark:hover:text-white",
                  )}
                >
                  {template.label}
                </button>
              ))}
            </div>

            <div className="mt-5 grid gap-4">
              <input
                value={composerTitle}
                onChange={(event) => setComposerTitle(event.target.value)}
                className="h-12 w-full rounded-[1.2rem] border border-slate-200/70 dark:border-white/10 bg-slate-100/90 dark:bg-slate-950/32 px-4 text-sm text-slate-950 dark:text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-300/30"
                placeholder={activeTemplate?.seedTitle ?? "Write a post title"}
              />
              <textarea
                value={composerBody}
                onChange={(event) => setComposerBody(event.target.value)}
                className="min-h-[150px] w-full rounded-[1.2rem] border border-slate-200/70 dark:border-white/10 bg-slate-100/90 dark:bg-slate-950/32 px-4 py-4 text-sm leading-7 text-slate-950 dark:text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-300/30"
                placeholder={activeTemplate?.seedBody ?? "Write your discovery post"}
              />
            </div>

            {activeTemplate ? (
              <div className="mt-5 space-y-3">
                <div className="flex flex-wrap gap-2">
                  {activeTemplate.tags.map((tag) => (
                    <span
                      key={`${activeTemplate.id}-${tag}`}
                      className="rounded-full border border-slate-200/70 dark:border-white/10 bg-white/84 dark:bg-white/[0.05] px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200"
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
                onClick={handleCreatePost}
              >
                Post to Discover
                <ArrowRight className="size-4" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                className="rounded-full border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] text-slate-950 dark:text-white hover:bg-white/[0.08] hover:text-slate-950 dark:hover:text-white"
                onClick={() => {
                  if (!activeTemplate) {
                    return;
                  }

                  setComposerTitle(activeTemplate.seedTitle);
                  setComposerBody(activeTemplate.seedBody);
                }}
              >
                Reset draft
              </Button>
            </div>
          </section>

          <section className="rounded-[2.2rem] border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] p-5 shadow-[0_26px_80px_rgba(2,6,23,0.22)] backdrop-blur-2xl">
            <div className="space-y-3">
              <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-cyan-700/80 dark:text-cyan-100/80">
                Research-backed posting lanes
              </p>
              <h2 className="font-heading text-3xl font-semibold tracking-[-0.05em] text-slate-950 dark:text-white">
                What each role can post here
              </h2>
            </div>

            <div className="mt-5 space-y-4">
              {experience.guides.map((guide) => (
                <div
                  key={guide.role}
                  className="rounded-[1.6rem] border border-slate-200/70 dark:border-white/10 bg-slate-100/90 dark:bg-slate-950/30 p-4"
                >
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-heading text-2xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
                      {guide.role === "CREATOR"
                        ? "Creators"
                        : guide.role === "BRAND"
                          ? "Brands"
                          : "Agencies"}
                    </p>
                    <span
                      className={cn(
                        "rounded-full border px-3 py-1 text-xs",
                        roleChipClasses[guide.role],
                      )}
                    >
                      {guide.role}
                    </span>
                  </div>
                  <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
                    {guide.description}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {guide.postTypes.map((item) => (
                      <span
                        key={`${guide.role}-${item}`}
                        className="rounded-full border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] px-3 py-1.5 text-xs text-slate-700 dark:text-slate-200"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </section>

        <section className="py-2">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
            <div className="space-y-2">
              <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-slate-500 dark:text-slate-400">
                Feed filters
              </p>
              <h2 className="font-heading text-4xl font-semibold tracking-[-0.05em] text-slate-950 dark:text-white">
                Discovery modes
              </h2>
              <p className="max-w-2xl text-sm leading-7 text-slate-600 dark:text-slate-300">
                Switch between content modes and role filters to see how this feed can become a real creator-brand-agency market instead of a static list.
              </p>
            </div>
          </div>

          <div className="mt-5 flex flex-col gap-3">
            <div className="flex flex-wrap gap-2">
              {discoverModes.map((mode) => (
                <button
                  key={mode.value}
                  type="button"
                  onClick={() =>
                    startTransition(() => {
                      setActiveMode(mode.value);
                    })
                  }
                  className={cn(
                    "rounded-full border px-4 py-2.5 text-sm transition",
                    activeMode === mode.value
                      ? "border-cyan-300/30 bg-cyan-300/12 text-cyan-700 dark:text-cyan-50 shadow-[0_14px_28px_rgba(34,211,238,0.08)]"
                      : "border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] text-slate-600 dark:text-slate-300 hover:bg-white/[0.08] hover:text-slate-950 dark:hover:text-white",
                  )}
                >
                  {mode.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap gap-2">
              {discoverRoleFilters.map((filter) => (
                <button
                  key={filter.value}
                  type="button"
                  onClick={() =>
                    startTransition(() => {
                      setActiveRoleFilter(filter.value);
                    })
                  }
                  className={cn(
                    "rounded-full border px-4 py-2.5 text-sm transition",
                    activeRoleFilter === filter.value
                      ? "border-amber-300/30 bg-amber-300/12 text-amber-700 dark:text-amber-50 shadow-[0_14px_28px_rgba(251,191,36,0.08)]"
                      : "border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] text-slate-600 dark:text-slate-300 hover:bg-white/[0.08] hover:text-slate-950 dark:hover:text-white",
                  )}
                >
                  {filter.label}
                </button>
              ))}
            </div>
          </div>
        </section>

        <section className="grid gap-6 pt-6 xl:grid-cols-[minmax(0,1fr)_24rem] xl:items-start">
          <div className="space-y-6">
            {visiblePosts.length ? (
              visiblePosts.map((post) => (
                <DiscoverPostCard
                  key={post.id}
                  post={post}
                  onToggleSave={() =>
                    updatePost(post.id, (current) => ({
                      ...current,
                      viewerState: {
                        ...current.viewerState,
                        saved: !current.viewerState.saved,
                      },
                    }))
                  }
                  onToggleBack={() =>
                    updatePost(post.id, (current) => {
                      const nextBacked = !current.viewerState.backed;

                      return {
                        ...current,
                        engagement: {
                          ...current.engagement,
                          backs:
                            current.engagement.backs + (nextBacked ? 1 : -1),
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
                          echoes:
                            current.engagement.echoes + (nextEchoed ? 1 : -1),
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
                  onToggleSignal={() =>
                    updatePost(post.id, (current) => {
                      const nextSignaled = !current.viewerState.signaled;

                      return {
                        ...current,
                        engagement: {
                          ...current.engagement,
                          signals:
                            current.engagement.signals + (nextSignaled ? 1 : -1),
                        },
                        viewerState: {
                          ...current.viewerState,
                          signaled: nextSignaled,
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
              <div className="rounded-[2rem] border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] p-8 text-center shadow-[0_30px_90px_rgba(2,6,23,0.2)] backdrop-blur-2xl">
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

          <div className="space-y-6 xl:sticky xl:top-28">
            <section className="rounded-[2.2rem] border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] p-5 shadow-[0_26px_80px_rgba(2,6,23,0.22)] backdrop-blur-2xl">
              <div className="space-y-3">
                <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-cyan-700/80 dark:text-cyan-100/80">
                  Saved board
                </p>
                <h2 className="font-heading text-3xl font-semibold tracking-[-0.05em] text-slate-950 dark:text-white">
                  {savedPosts.length
                    ? `${savedPosts.length} posts saved locally`
                    : "Nothing saved yet"}
                </h2>
              </div>

              <div className="mt-5 space-y-3">
                {savedPosts.length ? (
                  savedPosts.map((post) => (
                    <div
                      key={post.id}
                      className="rounded-[1.5rem] border border-slate-200/70 dark:border-white/10 bg-slate-100/90 dark:bg-slate-950/30 p-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="font-heading text-2xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
                            {post.actorName}
                          </p>
                          <p className="mt-1 text-sm text-cyan-700 dark:text-cyan-100">
                            {post.typeLabel}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            updatePost(post.id, (current) => ({
                              ...current,
                              viewerState: {
                                ...current.viewerState,
                                saved: false,
                              },
                            }))
                          }
                          className="rounded-full border border-slate-200/70 dark:border-white/10 bg-white/84 dark:bg-white/[0.05] px-3 py-1 text-xs text-slate-600 dark:text-slate-300 transition hover:bg-white/[0.1] hover:text-slate-950 dark:hover:text-white"
                        >
                          Remove
                        </button>
                      </div>
                      <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">
                        {post.title}
                      </p>
                    </div>
                  ))
                ) : (
                  <div className="rounded-[1.5rem] border border-dashed border-slate-200/70 dark:border-white/12 bg-slate-950/24 p-5 text-sm leading-7 text-slate-600 dark:text-slate-300">
                    Save posts here while comparing proof, openings, launches, research, and roster movement. This is the bridge between discovery and later workflow surfaces.
                  </div>
                )}
              </div>
            </section>

            <section className="rounded-[2.2rem] border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] p-5 shadow-[0_26px_80px_rgba(2,6,23,0.22)] backdrop-blur-2xl">
              <div className="space-y-3">
                <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-cyan-700/80 dark:text-cyan-100/80">
                  Interaction system
                </p>
                <h2 className="font-heading text-3xl font-semibold tracking-[-0.05em] text-slate-950 dark:text-white">
                  Unique, but still intuitive
                </h2>
              </div>

              <div className="mt-5 space-y-3">
                {experience.interactionHints.map((hint) => (
                  <div
                    key={hint.label}
                    className="rounded-[1.4rem] border border-slate-200/70 dark:border-white/10 bg-slate-100/90 dark:bg-slate-950/30 p-4"
                  >
                    <p className="text-sm font-semibold text-slate-950 dark:text-white">{hint.label}</p>
                    <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
                      {hint.description}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-[2.2rem] border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] p-5 shadow-[0_26px_80px_rgba(2,6,23,0.22)] backdrop-blur-2xl">
              <div className="space-y-3">
                <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-cyan-700/80 dark:text-cyan-100/80">
                  Why this feed works
                </p>
                <h2 className="font-heading text-3xl font-semibold tracking-[-0.05em] text-slate-950 dark:text-white">
                  Discovery should reward movement, not just profiles
                </h2>
              </div>

              <div className="mt-5 space-y-3">
                {[
                  "Creators attract better-fit brands when they post proof, not only polish.",
                  "Brands look more trustworthy when they publish real briefs, learnings, and human team context.",
                  "Agencies become legible when they post how they package talent, not just that they represent talent.",
                ].map((item) => (
                  <div
                    key={item}
                    className="rounded-[1.4rem] border border-slate-200/70 dark:border-white/10 bg-slate-100/90 dark:bg-slate-950/30 p-4"
                  >
                    <p className="text-sm leading-6 text-slate-600 dark:text-slate-300">{item}</p>
                  </div>
                ))}
              </div>
            </section>
          </div>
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
        title="Opening Discover…"
        description="We are checking the session and loading the role-aware discovery feed."
        actions={null}
      />
    );
  }

  if (state.status === "redirecting") {
    return (
      <DiscoverStatePage
        eyebrow="Discovery network"
        title="Routing you into onboarding…"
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
              className="rounded-full border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] text-slate-950 dark:text-white hover:bg-white/[0.08] hover:text-slate-950 dark:hover:text-white"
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
              className="rounded-full border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] text-slate-950 dark:text-white hover:bg-white/[0.08] hover:text-slate-950 dark:hover:text-white"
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
