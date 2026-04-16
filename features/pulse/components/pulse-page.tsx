"use client";

import {
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Compass,
  Flame,
  Plus,
  Sparkles,
  TrendingUp,
  UserPlus,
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

import { AppNav } from "@/components/app-nav";
import { Button } from "@/components/ui/button";
import { ApiError, fetchCurrentUser } from "@/features/auth/api";
import { clearAuthSession, getAuthSession } from "@/features/auth/storage";
import {
  getOnboardingHref,
  getWorkspaceHref,
  hasCompletedOnboarding,
} from "@/features/auth/utils";
import {
  buildPulseExperience,
  pulseModes,
  type PulseCard,
  type PulseGrowthTask,
  type PulseMode,
  type PulseSuggestion,
  type PulseTrendingItem,
} from "@/features/pulse/data";
import type { AuthSession, CurrentUser } from "@/features/auth/types";
import { cn } from "@/lib/utils";

type PulseState =
  | { status: "loading" }
  | { status: "redirecting" }
  | { status: "unauthenticated" }
  | { status: "error"; message: string }
  | { status: "ready"; session: AuthSession; user: CurrentUser };

const toneClasses = {
  cyan: {
    panel:
      "border-cyan-200/80 bg-[linear-gradient(180deg,rgba(255,255,255,0.96),rgba(236,254,255,0.92))] before:bg-[radial-gradient(circle_at_top_left,rgba(34,211,238,0.16),transparent_36%)] dark:border-cyan-300/18 dark:bg-[linear-gradient(180deg,rgba(10,20,40,0.9),rgba(4,9,20,0.92))] dark:before:bg-[radial-gradient(circle_at_top_left,rgba(34,211,238,0.22),transparent_36%)]",
    icon: "bg-cyan-100 text-cyan-700 ring-cyan-200/40 dark:bg-cyan-300/14 dark:text-cyan-100 dark:ring-cyan-200/12",
    metric: "text-cyan-700 dark:text-cyan-100",
  },
  emerald: {
    panel:
      "border-emerald-200/80 bg-[linear-gradient(180deg,rgba(255,255,255,0.96),rgba(236,253,245,0.92))] before:bg-[radial-gradient(circle_at_top_left,rgba(74,222,128,0.16),transparent_36%)] dark:border-emerald-300/18 dark:bg-[linear-gradient(180deg,rgba(10,20,40,0.9),rgba(3,10,18,0.92))] dark:before:bg-[radial-gradient(circle_at_top_left,rgba(74,222,128,0.18),transparent_36%)]",
    icon: "bg-emerald-100 text-emerald-700 ring-emerald-200/40 dark:bg-emerald-300/12 dark:text-emerald-700 dark:text-emerald-100 dark:ring-emerald-200/12",
    metric: "text-emerald-700 dark:text-emerald-100",
  },
  amber: {
    panel:
      "border-amber-200/80 bg-[linear-gradient(180deg,rgba(255,255,255,0.96),rgba(255,251,235,0.92))] before:bg-[radial-gradient(circle_at_top_left,rgba(251,191,36,0.16),transparent_36%)] dark:border-amber-300/18 dark:bg-[linear-gradient(180deg,rgba(18,20,34,0.9),rgba(7,9,18,0.94))] dark:before:bg-[radial-gradient(circle_at_top_left,rgba(251,191,36,0.2),transparent_36%)]",
    icon: "bg-amber-100 text-amber-700 ring-amber-200/40 dark:bg-amber-300/12 dark:text-amber-100 dark:ring-amber-200/12",
    metric: "text-amber-700 dark:text-amber-100",
  },
  violet: {
    panel:
      "border-violet-200/80 bg-[linear-gradient(180deg,rgba(255,255,255,0.96),rgba(245,243,255,0.92))] before:bg-[radial-gradient(circle_at_top_left,rgba(167,139,250,0.16),transparent_36%)] dark:border-violet-300/18 dark:bg-[linear-gradient(180deg,rgba(14,18,36,0.9),rgba(6,8,20,0.94))] dark:before:bg-[radial-gradient(circle_at_top_left,rgba(167,139,250,0.2),transparent_36%)]",
    icon: "bg-violet-100 text-violet-700 ring-violet-200/40 dark:bg-violet-300/12 dark:text-violet-100 dark:ring-violet-200/12",
    metric: "text-violet-700 dark:text-violet-100",
  },
  rose: {
    panel:
      "border-rose-200/80 bg-[linear-gradient(180deg,rgba(255,255,255,0.96),rgba(255,241,242,0.92))] before:bg-[radial-gradient(circle_at_top_left,rgba(251,113,133,0.14),transparent_36%)] dark:border-rose-300/18 dark:bg-[linear-gradient(180deg,rgba(18,18,34,0.9),rgba(6,8,18,0.94))] dark:before:bg-[radial-gradient(circle_at_top_left,rgba(251,113,133,0.18),transparent_36%)]",
    icon: "bg-rose-100 text-rose-700 ring-rose-200/40 dark:bg-rose-300/12 dark:text-rose-100 dark:ring-rose-200/12",
    metric: "text-rose-700 dark:text-rose-100",
  },
} as const;

const spanClasses: Record<PulseCard["span"], string> = {
  hero: "md:col-span-8 xl:col-span-6 md:min-h-[21rem]",
  wide: "md:col-span-8 xl:col-span-5 md:min-h-[16rem]",
  standard: "md:col-span-6 xl:col-span-4 md:min-h-[16rem]",
  tall: "md:col-span-4 xl:col-span-3 md:min-h-[21rem]",
  compact: "md:col-span-4 xl:col-span-3 md:min-h-[14rem]",
};

const toneAccentGradients = {
  cyan: "from-cyan-300 via-sky-400 to-teal-300",
  emerald: "from-emerald-300 via-teal-400 to-cyan-300",
  amber: "from-amber-300 via-orange-400 to-yellow-300",
  violet: "from-violet-300 via-fuchsia-400 to-sky-300",
  rose: "from-rose-300 via-pink-400 to-orange-300",
} as const;

const toneBandGradients = {
  cyan: "from-cyan-400 to-sky-500",
  emerald: "from-emerald-400 to-teal-500",
  amber: "from-amber-400 to-orange-500",
  violet: "from-violet-400 to-fuchsia-500",
  rose: "from-rose-400 to-pink-500",
} as const;

const roleTone = {
  CREATOR: "cyan",
  BRAND: "amber",
  AGENCY: "violet",
} as const;

const roleLabel = {
  CREATOR: "Creator",
  BRAND: "Brand",
  AGENCY: "Agency",
} as const;

function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
}

function PulseLoadingState({ title, body }: { title: string; body: string }) {
  return (
    <main className="app-shell">
      <div className="app-shell-overlay" />
      <div className="app-shell-grid" />
      <div className="relative flex min-h-screen items-center justify-center px-6">
        <div className="max-w-xl rounded-[2rem] border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] p-10 text-center shadow-[0_40px_120px_rgba(2,6,23,0.35)] backdrop-blur-2xl">
          <div className="mx-auto mb-5 flex size-14 items-center justify-center rounded-[1.4rem] bg-cyan-300/14 text-cyan-700 dark:text-cyan-100 ring-1 ring-cyan-200/18">
            <Sparkles className="size-6" />
          </div>
          <h1 className="font-heading text-4xl font-semibold tracking-[-0.05em] text-slate-950 dark:text-white">
            {title}
          </h1>
          <p className="mt-4 text-base leading-7 text-slate-600 dark:text-slate-300">{body}</p>
        </div>
      </div>
    </main>
  );
}

function PulseAccessState({
  title,
  description,
  actions,
}: {
  title: string;
  description: string;
  actions: ReactNode;
}) {
  return (
    <main className="app-shell">
      <div className="app-shell-overlay" />
      <div className="app-shell-grid" />
      <div className="relative mx-auto flex min-h-screen w-full max-w-6xl items-center px-6 py-12 lg:px-8">
        <div className="grid w-full gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <section className="space-y-6">
            <div className="inline-flex rounded-full border border-cyan-300/18 bg-cyan-300/10 px-4 py-2 text-sm text-cyan-700 dark:text-cyan-50">
              Product home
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

          <section className="rounded-[2.3rem] app-panel p-5">
            <div className="grid gap-4 md:grid-cols-2">
              <PreviewCard
                eyebrow="Identity signals"
                title="Trust, proof, and profile quality live together."
                body="Pulse starts from the actual schema: reviews, badges, media-kit motion, invites, and deal momentum."
              />
              <PreviewCard
                eyebrow="Open layout"
                title="A plaza, not a dashboard prison."
                body="The product home stays wide and breathable, using bands, cards, and drawers instead of permanent side rails."
              />
              <PreviewCard
                eyebrow="Opportunity layer"
                title="Work should surface where identity already lives."
                body="Campaign-fit cards, shortlist pressure, and renewals appear in the same surface as profile momentum."
              />
              <PreviewCard
                eyebrow="Role-aware"
                title="One route, different gravity by role."
                body="Creators, brands, and agencies all land in Pulse, but the stream re-weights what matters for each one."
              />
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}

function PreviewCard({
  eyebrow,
  title,
  body,
}: {
  eyebrow: string;
  title: string;
  body: string;
}) {
  return (
    <article className="rounded-[1.7rem] app-deep-card p-5">
      <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-cyan-700/80 dark:text-cyan-100/80">
        {eyebrow}
      </p>
      <h2 className="font-heading mt-3 text-2xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
        {title}
      </h2>
      <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">{body}</p>
    </article>
  );
}


function PulseCardView({ card }: { card: PulseCard }) {
  const Icon = card.icon;
  const tone = toneClasses[card.tone];
  const accentGradient = toneAccentGradients[card.tone];
  const bandGradient = toneBandGradients[card.tone];

  return (
    <article
      className={cn(
        "group relative overflow-hidden rounded-[2rem] border shadow-[0_24px_80px_rgba(2,6,23,0.2)] transition-transform duration-300 hover:-translate-y-1",
        "before:absolute before:inset-0 before:opacity-90",
        spanClasses[card.span],
        tone.panel,
      )}
    >
      {/* Gradient top band */}
      <div className={cn("h-1.5 w-full bg-gradient-to-r", bandGradient)} />

      <div className="absolute inset-0 top-1.5 bg-[linear-gradient(180deg,rgba(255,255,255,0.02),transparent_40%)]" />
      <div className="relative flex h-[calc(100%-6px)] flex-col gap-5 p-5">
        {/* Visual header with mini avatar strip */}
        <div className="flex items-center gap-2">
          <div className={cn("h-6 w-6 rounded-full bg-gradient-to-br", accentGradient)} />
          <div className={cn("h-4 w-4 rounded-full bg-gradient-to-br opacity-60", accentGradient)} />
          <div className={cn("h-3 w-3 rounded-full bg-gradient-to-br opacity-30", accentGradient)} />
        </div>

        <div className="space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-2">
              <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-slate-500 dark:text-slate-400">
                {card.eyebrow}
              </p>
              <h2 className="font-heading text-[2rem] leading-[1.02] font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
                {card.title}
              </h2>
            </div>
            <div
              className={cn(
                "flex size-12 shrink-0 items-center justify-center rounded-[1.1rem] ring-1",
                tone.icon,
              )}
            >
              <Icon className="size-5" />
            </div>
          </div>

          <p className="max-w-xl text-sm leading-7 text-slate-600 dark:text-slate-300">{card.body}</p>
        </div>

        <div className="mt-auto space-y-4">
          {card.metric ? (
            <div className="space-y-2">
              <p className={cn("text-sm font-semibold tracking-[0.1em] uppercase", tone.metric)}>
                {card.metric}
              </p>
              {/* Mini sparkline bars */}
              <div className="flex items-end gap-1">
                {[35, 55, 42, 68, 52, 80, 74].map((h, i) => (
                  <div
                    key={i}
                    className={cn("w-2 rounded-t-sm bg-gradient-to-t opacity-70", accentGradient)}
                    style={{ height: `${h * 0.4}px` }}
                  />
                ))}
              </div>
            </div>
          ) : null}

          <div className="flex flex-wrap gap-2">
            {card.chips.map((chip) => (
              <span
                key={chip}
                className="rounded-full border border-slate-200/70 dark:border-white/10 bg-white/88 dark:bg-white/[0.06] px-3 py-1.5 text-xs font-medium tracking-[0.04em] text-slate-700 dark:text-slate-200"
              >
                {chip}
              </span>
            ))}
          </div>
        </div>
      </div>
    </article>
  );
}

function TrendingStrip({ items }: { items: PulseTrendingItem[] }) {
  return (
    <section className="py-2">
      <div className="mb-4 flex items-center gap-3">
        <div className="flex size-8 items-center justify-center rounded-[0.8rem] bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-[0_8px_20px_rgba(251,146,60,0.35)]">
          <Flame className="size-4" />
        </div>
        <div>
          <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-slate-500 dark:text-slate-400">
            What's moving
          </p>
          <h2 className="font-heading text-2xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
            Trending in your space
          </h2>
        </div>
      </div>

      <div className="flex gap-3 overflow-x-auto pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {items.map((item) => {
          const Icon = item.icon;
          const accent = toneAccentGradients[item.tone];
          return (
            <button
              key={item.id}
              type="button"
              className="group flex min-w-[220px] max-w-[220px] flex-col gap-3 rounded-[1.8rem] border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] p-4 text-left shadow-[0_16px_40px_rgba(2,6,23,0.12)] backdrop-blur-xl transition hover:-translate-y-0.5 hover:shadow-[0_20px_48px_rgba(2,6,23,0.18)]"
            >
              <div className="flex items-center justify-between gap-2">
                <div className={cn("flex size-9 items-center justify-center rounded-[0.9rem] bg-gradient-to-br text-slate-950 shadow-sm", accent)}>
                  <Icon className="size-4" />
                </div>
                {item.hot && (
                  <span className="flex items-center gap-1 rounded-full border border-amber-300/30 bg-amber-300/12 px-2 py-0.5 text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-amber-700 dark:text-amber-300">
                    <Flame className="size-2.5" />
                    Hot
                  </span>
                )}
              </div>

              <div className="space-y-1">
                <p className="text-sm font-semibold leading-5 text-slate-950 dark:text-white line-clamp-2">
                  {item.label}
                </p>
                <p className="text-[0.7rem] uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                  {item.category}
                </p>
              </div>

              <div className="mt-auto flex items-center gap-1.5">
                <TrendingUp className="size-3 text-emerald-600 dark:text-emerald-400" />
                <p className="text-[0.72rem] text-slate-600 dark:text-slate-300">{item.signal}</p>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}

function GrowthPanel({ tasks }: { tasks: PulseGrowthTask[] }) {
  const completedCount = tasks.filter((t) => t.progress === 100).length;

  return (
    <section className="rounded-[2rem] border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] shadow-[0_20px_60px_rgba(2,6,23,0.18)] backdrop-blur-xl overflow-hidden">
      {/* Header band */}
      <div className="h-1 w-full bg-gradient-to-r from-cyan-400 via-emerald-400 to-teal-400" />
      <div className="p-5">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-cyan-700/80 dark:text-cyan-100/80">
              Profile momentum
            </p>
            <h3 className="font-heading mt-1 text-xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
              Grow your presence
            </h3>
          </div>
          <div className="flex size-9 items-center justify-center rounded-[0.9rem] bg-cyan-300/14 text-cyan-700 dark:text-cyan-100 ring-1 ring-cyan-200/18">
            <TrendingUp className="size-4" />
          </div>
        </div>

        <div className="mb-4 flex items-center gap-2">
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100 dark:bg-white/[0.06]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-emerald-400 transition-all duration-700"
              style={{ width: `${(completedCount / tasks.length) * 100}%` }}
            />
          </div>
          <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
            {completedCount}/{tasks.length}
          </p>
        </div>

        <div className="space-y-2.5">
          {tasks.map((task) => {
            const Icon = task.icon;
            const isDone = task.progress === 100;
            return (
              <div
                key={task.id}
                className={cn(
                  "rounded-[1.4rem] border p-3.5 transition",
                  isDone
                    ? "border-emerald-200/60 dark:border-emerald-300/14 bg-emerald-50/60 dark:bg-emerald-300/[0.04]"
                    : "border-slate-200/70 dark:border-white/8 bg-slate-50/60 dark:bg-white/[0.02] hover:border-slate-300/70 dark:hover:border-white/14",
                )}
              >
                <div className="flex items-start gap-3">
                  <div className={cn(
                    "mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-[0.7rem]",
                    isDone
                      ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-300/16 dark:text-emerald-100"
                      : "bg-slate-100 text-slate-600 dark:bg-white/[0.06] dark:text-slate-300",
                  )}>
                    {isDone ? <CheckCircle2 className="size-4" /> : <Icon className="size-4" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className={cn(
                      "text-sm font-semibold leading-tight",
                      isDone ? "text-emerald-800 dark:text-emerald-200 line-through opacity-70" : "text-slate-950 dark:text-white",
                    )}>
                      {task.title}
                    </p>
                    {!isDone && (
                      <>
                        <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400 line-clamp-1">
                          {task.description}
                        </p>
                        <div className="mt-2 flex items-center gap-2">
                          <div className="h-1 flex-1 overflow-hidden rounded-full bg-slate-200 dark:bg-white/[0.08]">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-sky-500 transition-all"
                              style={{ width: `${task.progress}%` }}
                            />
                          </div>
                          <p className="text-[0.65rem] font-semibold text-slate-500 dark:text-slate-400">
                            {task.progress}%
                          </p>
                        </div>
                      </>
                    )}
                  </div>
                  {!isDone && (
                    <ChevronRight className="mt-0.5 size-3.5 shrink-0 text-slate-400 dark:text-slate-500" />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function SuggestedConnections({ suggestions }: { suggestions: PulseSuggestion[] }) {
  const [followed, setFollowed] = useState<Set<string>>(new Set());

  return (
    <section className="rounded-[2rem] border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] shadow-[0_20px_60px_rgba(2,6,23,0.18)] backdrop-blur-xl overflow-hidden">
      <div className="h-1 w-full bg-gradient-to-r from-violet-400 via-fuchsia-400 to-rose-400" />
      <div className="p-5">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-violet-700/80 dark:text-violet-100/80">
              Network
            </p>
            <h3 className="font-heading mt-1 text-xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
              Suggested for you
            </h3>
          </div>
          <div className="flex size-9 items-center justify-center rounded-[0.9rem] bg-violet-300/14 text-violet-700 dark:text-violet-100 ring-1 ring-violet-200/18">
            <UserPlus className="size-4" />
          </div>
        </div>

        <div className="space-y-3">
          {suggestions.map((s) => {
            const accent = toneAccentGradients[s.tone];
            const isFollowing = followed.has(s.id);
            const rLabel = roleLabel[s.role as keyof typeof roleLabel];

            return (
              <div key={s.id} className="flex items-center gap-3">
                <div className={cn(
                  "flex size-10 shrink-0 items-center justify-center rounded-[0.9rem] bg-gradient-to-br text-sm font-semibold text-slate-950 shadow-[0_8px_20px_rgba(15,23,42,0.12)]",
                  accent,
                )}>
                  {getInitials(s.name)}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <p className="truncate text-sm font-semibold text-slate-950 dark:text-white">
                      {s.name}
                    </p>
                    <span className={cn(
                      "shrink-0 rounded-full border px-1.5 py-0.5 text-[0.6rem] font-semibold uppercase tracking-[0.12em]",
                      s.role === "CREATOR" && "border-cyan-300/18 bg-cyan-300/10 text-cyan-700 dark:text-cyan-100",
                      s.role === "BRAND" && "border-amber-300/18 bg-amber-300/10 text-amber-700 dark:text-amber-100",
                      s.role === "AGENCY" && "border-violet-300/18 bg-violet-300/10 text-violet-700 dark:text-violet-100",
                    )}>
                      {rLabel}
                    </span>
                  </div>
                  <p className="truncate text-[0.7rem] text-slate-500 dark:text-slate-400">
                    {s.mutualCount} mutual connections
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    startTransition(() => {
                      setFollowed((prev) => {
                        const next = new Set(prev);
                        if (next.has(s.id)) {
                          next.delete(s.id);
                        } else {
                          next.add(s.id);
                        }
                        return next;
                      });
                    })
                  }
                  className={cn(
                    "shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium transition",
                    isFollowing
                      ? "border-slate-200/70 dark:border-white/10 bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-slate-300"
                      : "border-cyan-300/28 bg-cyan-300/12 text-cyan-700 dark:text-cyan-100 hover:bg-cyan-300/20",
                  )}
                >
                  {isFollowing ? "Following" : "Connect"}
                </button>
              </div>
            );
          })}
        </div>

        <button
          type="button"
          className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-[1.2rem] border border-slate-200/70 dark:border-white/10 bg-slate-50/60 dark:bg-white/[0.02] py-2.5 text-xs font-medium text-slate-600 dark:text-slate-300 transition hover:bg-slate-100/80 dark:hover:bg-white/[0.05]"
        >
          See more suggestions
          <ArrowRight className="size-3" />
        </button>
      </div>
    </section>
  );
}

export function PulsePage() {
  const router = useRouter();
  const [state, setState] = useState<PulseState>({ status: "loading" });
  const [activeMode, setActiveMode] = useState<PulseMode>("FOR_YOU");
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query.trim().toLowerCase());
  const [selectedSignal, setSelectedSignal] = useState<string | null>(null);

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
                : "We could not open Pulse right now. Please try again.",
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
      <PulseLoadingState
        title="Opening Pulse…"
        body="We are checking your session and loading the identity-first product home."
      />
    );
  }

  if (state.status === "redirecting") {
    return (
      <PulseLoadingState
        title="Routing you into onboarding…"
        body="Pulse only opens after the role profile is ready, so we are taking you to the correct completion flow."
      />
    );
  }

  if (state.status === "unauthenticated") {
    return (
      <PulseAccessState
        title="Pulse opens after sign-in."
        description="The product home is authenticated because it is role-aware and session-aware. Once you sign in, it can personalize the stream around creator proof, brand operations, or agency momentum."
        actions={
          <>
            <Button asChild className="rounded-full bg-white text-slate-950 hover:bg-cyan-50">
              <Link href="/login">Sign in</Link>
            </Button>
            <Button
              asChild
              variant="outline"
              className="rounded-full border-slate-200/70 dark:border-white/12 bg-white/80 dark:bg-white/[0.04] text-slate-950 dark:text-white hover:bg-white/[0.08] hover:text-slate-950 dark:hover:text-white"
            >
              <Link href="/register">Create account</Link>
            </Button>
            <Button
              asChild
              variant="ghost"
              className="rounded-full text-slate-600 dark:text-slate-300 hover:bg-white/[0.06] hover:text-slate-950 dark:hover:text-white"
            >
              <Link href="/">Back to public site</Link>
            </Button>
          </>
        }
      />
    );
  }

  if (state.status === "error") {
    return (
      <PulseAccessState
        title="We could not open Pulse."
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
              className="rounded-full text-slate-600 dark:text-slate-300 hover:bg-white/[0.06] hover:text-slate-950 dark:hover:text-white"
            >
              <Link href="/">Back to public site</Link>
            </Button>
          </>
        }
      />
    );
  }

  const experience = buildPulseExperience(state.user);
  const activeModeMeta =
    pulseModes.find((mode) => mode.value === activeMode) ?? pulseModes[0];
  const visibleCards = experience.cards.filter((card) => {
    if (!card.modes.includes(activeMode)) {
      return false;
    }

    if (!deferredQuery) {
      return true;
    }

    const haystack = [card.eyebrow, card.title, card.body, ...card.chips]
      .join(" ")
      .toLowerCase();

    return haystack.includes(deferredQuery);
  });

  const selectedComposerAction =
    experience.composerActions.find((action) => action.label === selectedSignal) ??
    experience.composerActions[0];

  return (
    <main className="app-shell">
      <div className="app-shell-overlay" />
      <div className="app-shell-grid" />
      <div className="absolute left-[-10rem] top-24 size-96 rounded-full bg-cyan-400/10 blur-3xl" />
      <div className="absolute bottom-[-8rem] right-[-6rem] size-[28rem] rounded-full bg-violet-400/10 blur-3xl" />

      <AppNav
        activePage="pulse"
        identity={experience.identityLabel}
        roleLabel={experience.supportLabel}
        workspaceHref={getWorkspaceHref(state.user)}
        query={query}
        onQueryChange={setQuery}
        onSignOut={() => {
          clearAuthSession();
          startTransition(() => {
            router.push("/login");
          });
        }}
      />

      <div className="relative mx-auto w-full max-w-[1600px] px-4 pb-12 pt-4 sm:px-6 lg:px-8">

        {/* Hero + Radar */}
        <section className="grid gap-6 py-8 xl:grid-cols-[1.15fr_0.85fr] xl:items-start">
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
              {experience.stats.map((stat, i) => {
                const gradients = [
                  "from-cyan-400/20 via-sky-400/10 to-transparent",
                  "from-emerald-400/18 via-teal-400/10 to-transparent",
                  "from-violet-400/18 via-fuchsia-400/10 to-transparent",
                ];
                const bands = ["from-cyan-400 to-sky-500", "from-emerald-400 to-teal-500", "from-violet-400 to-fuchsia-500"];
                return (
                  <article
                    key={stat.label}
                    className="relative overflow-hidden rounded-[1.8rem] border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] p-5 shadow-[0_22px_60px_rgba(2,6,23,0.22)] backdrop-blur-xl"
                  >
                    <div className={cn("absolute inset-x-0 top-0 h-28 bg-gradient-to-b", gradients[i])} />
                    <div className={cn("mb-4 h-1 w-10 rounded-full bg-gradient-to-r", bands[i])} />
                    <p className="relative text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-cyan-700/80 dark:text-cyan-100/80">
                      {stat.label}
                    </p>
                    <p className="relative font-heading mt-3 text-xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
                      {stat.value}
                    </p>
                  </article>
                );
              })}
            </div>
          </div>

          <aside className="relative overflow-hidden rounded-[2.2rem] border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] shadow-[0_32px_100px_rgba(2,6,23,0.28)] backdrop-blur-2xl">
            {/* Role-accent gradient header */}
            <div className={cn("h-40 w-full bg-gradient-to-br", experience.roleAccent)}>
              <div className="flex h-full items-end px-6 pb-4">
                <div className="flex items-center gap-3">
                  <div className={cn("flex size-14 items-center justify-center rounded-[1.4rem] bg-gradient-to-br text-xl font-bold text-slate-950 shadow-[0_14px_32px_rgba(15,23,42,0.18)]", experience.roleAccent)}>
                    {getInitials(experience.identityLabel)}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-950">{experience.identityLabel}</p>
                    <p className="text-xs text-slate-700/80">{experience.supportLabel}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-6 space-y-5">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-cyan-700/80 dark:text-cyan-100/80">
                    Network radar
                  </p>
                  <h2 className="font-heading mt-2 text-2xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
                    {experience.radarTitle}
                  </h2>
                </div>
                <div className="flex size-10 items-center justify-center rounded-[1rem] border border-slate-200/70 dark:border-white/10 bg-slate-100/90 dark:bg-slate-950/30 text-cyan-700 dark:text-cyan-100">
                  <Compass className="size-4" />
                </div>
              </div>

              <p className="text-sm leading-7 text-slate-600 dark:text-slate-300">
                {experience.radarSummary}
              </p>

              <div className="grid gap-2.5">
                {experience.radarSignals.map((signal, i) => {
                  const barWidths = [72, 56, 88];
                  return (
                    <div
                      key={signal.label}
                      className="rounded-[1.4rem] border border-slate-200/70 dark:border-white/10 bg-slate-100/90 dark:bg-slate-950/32 px-4 py-3.5"
                    >
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <p className="text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
                          {signal.label}
                        </p>
                        <div className="h-1 w-16 overflow-hidden rounded-full bg-slate-200 dark:bg-white/[0.08]">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-emerald-400"
                            style={{ width: `${barWidths[i] ?? 60}%` }}
                          />
                        </div>
                      </div>
                      <p className="text-sm leading-5 text-slate-950 dark:text-white">{signal.value}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </aside>
        </section>

        {/* Trending Strip */}
        <TrendingStrip items={experience.trending} />

        {/* Signal Studio */}
        <section
          id="signal-studio"
          className="mt-6 rounded-[2.4rem] border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] p-5 shadow-[0_32px_100px_rgba(2,6,23,0.25)] backdrop-blur-2xl sm:p-6 overflow-hidden"
        >
          <div className="h-1 w-full bg-gradient-to-r from-cyan-400 via-sky-400 to-violet-400 -mx-5 sm:-mx-6 mb-6" style={{ width: "calc(100% + 2.5rem)" }} />
          <div className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr] xl:items-start">
            <div className="space-y-5">
              <div className="space-y-2">
                <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-cyan-700/80 dark:text-cyan-100/80">
                  Signal studio
                </p>
                <h2 className="font-heading text-3xl font-semibold tracking-[-0.05em] text-slate-950 dark:text-white">
                  {experience.composerTitle}
                </h2>
                <p className="max-w-3xl text-sm leading-7 text-slate-600 dark:text-slate-300">
                  {experience.composerDescription}
                </p>
              </div>

              <div className="grid gap-3 md:grid-cols-2">
                {experience.composerActions.map((action) => {
                  const Icon = action.icon;
                  const isActive = selectedComposerAction?.label === action.label;

                  return (
                    <button
                      key={action.label}
                      type="button"
                      onClick={() =>
                        startTransition(() => {
                          setSelectedSignal(action.label);
                        })
                      }
                      className={cn(
                        "rounded-[1.6rem] border px-4 py-4 text-left transition",
                        isActive
                          ? "border-cyan-300/28 bg-cyan-300/10 shadow-[0_20px_48px_rgba(34,211,238,0.08)]"
                          : "border-slate-200/70 dark:border-white/10 bg-slate-100/90 dark:bg-slate-950/28 hover:border-white/18 hover:bg-white/[0.05]",
                      )}
                    >
                      <div className="flex items-start gap-3">
                        <div
                          className={cn(
                            "mt-0.5 flex size-10 items-center justify-center rounded-[1rem] ring-1",
                            isActive
                              ? "bg-cyan-300/12 text-cyan-700 dark:text-cyan-100 ring-cyan-200/18"
                              : "bg-white/88 dark:bg-white/[0.06] text-slate-700 dark:text-slate-200 ring-white/8",
                          )}
                        >
                          <Icon className="size-4" />
                        </div>
                        <div>
                          <p className="font-heading text-lg font-semibold tracking-[-0.03em] text-slate-950 dark:text-white">
                            {action.label}
                          </p>
                          <p className="mt-1.5 text-sm leading-6 text-slate-600 dark:text-slate-300">
                            {action.hint}
                          </p>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="rounded-[2rem] border border-slate-200/70 dark:border-white/10 bg-slate-950/36 p-5">
              <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-cyan-700/80 dark:text-cyan-100/80">
                Selected format
              </p>
              <h3 className="font-heading mt-3 text-2xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
                {selectedComposerAction?.label}
              </h3>
              <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-300">
                {selectedComposerAction?.hint}
              </p>

              <div className="mt-5 grid grid-cols-3 gap-2">
                {[45, 65, 55, 78, 62, 88].map((h, i) => (
                  <div key={i} className="flex h-16 items-end gap-1">
                    <div
                      className="flex-1 rounded-t-[0.6rem] bg-gradient-to-t from-cyan-500/80 to-cyan-300/40"
                      style={{ height: `${h}%` }}
                    />
                    <div
                      className="flex-1 rounded-t-[0.6rem] bg-gradient-to-t from-sky-500/60 to-sky-300/30"
                      style={{ height: `${h * 0.7}%` }}
                    />
                  </div>
                ))}
              </div>

              <div className="mt-5 flex flex-wrap gap-3">
                <Button
                  type="button"
                  className="rounded-full bg-white text-slate-950 hover:bg-cyan-50"
                  onClick={() =>
                    startTransition(() => {
                      setQuery("");
                      setActiveMode("PULSE");
                    })
                  }
                >
                  <Plus className="size-4" />
                  Focus Pulse mode
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  className="rounded-full border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] text-slate-950 dark:text-white hover:bg-white/[0.08] hover:text-slate-950 dark:hover:text-white"
                  onClick={() =>
                    startTransition(() => {
                      setSelectedSignal(experience.composerActions[0]?.label ?? null);
                    })
                  }
                >
                  <Compass className="size-4" />
                  Reset studio
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* Stream + Sidebar */}
        <section className="mt-8 grid gap-6 xl:grid-cols-[1fr_316px] xl:items-start">
          {/* Main stream */}
          <div className="space-y-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="space-y-1.5">
                <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-slate-500 dark:text-slate-400">
                  Stream mode
                </p>
                <h2 className="font-heading text-3xl font-semibold tracking-[-0.05em] text-slate-950 dark:text-white">
                  {activeModeMeta.label}
                </h2>
                <p className="max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-300">
                  {activeModeMeta.description}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {pulseModes.map((mode) => (
                  <button
                    key={mode.value}
                    type="button"
                    onClick={() =>
                      startTransition(() => {
                        setActiveMode(mode.value);
                      })
                    }
                    className={cn(
                      "rounded-full border px-3.5 py-2 text-sm transition",
                      activeMode === mode.value
                        ? "border-cyan-300/30 bg-cyan-300/12 text-cyan-700 dark:text-cyan-50 shadow-[0_14px_28px_rgba(34,211,238,0.08)]"
                        : "border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] text-slate-600 dark:text-slate-300 hover:bg-white/[0.08] hover:text-slate-950 dark:hover:text-white",
                    )}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-5 md:grid-cols-12">
              {visibleCards.length ? (
                visibleCards.map((card) => <PulseCardView key={card.id} card={card} />)
              ) : (
                <div className="md:col-span-12">
                  <div className="rounded-[2rem] border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] p-8 text-center shadow-[0_30px_90px_rgba(2,6,23,0.2)] backdrop-blur-2xl">
                    <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-cyan-700/80 dark:text-cyan-100/80">
                      No exact match
                    </p>
                    <h2 className="font-heading mt-3 text-2xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
                      Try a broader search or switch the stream mode.
                    </h2>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Sidebar: Growth + Suggestions */}
          <aside className="hidden xl:flex xl:flex-col xl:gap-4">
            <GrowthPanel tasks={experience.growthTasks} />
            <SuggestedConnections suggestions={experience.suggestions} />
          </aside>
        </section>

        {/* What’s next*/}
        <section className="mt-8 pt-8 border-t border-slate-200/70 dark:border-white/10">
          <div className="rounded-[2.3rem] border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] p-6 shadow-[0_30px_90px_rgba(2,6,23,0.22)] backdrop-blur-2xl overflow-hidden">
            <div className="h-1 w-full bg-gradient-to-r from-slate-300 via-slate-400 to-slate-300 dark:from-white/20 dark:via-white/30 dark:to-white/20 -mx-6 mb-6" style={{ width: "calc(100% + 3rem)" }} />
            <div className="grid gap-6 xl:grid-cols-[0.92fr_1.08fr] xl:items-center">
              <div className="space-y-3">
                <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-cyan-700/80 dark:text-cyan-100/80">
                  What comes next
                </p>
                <h2 className="font-heading text-3xl font-semibold tracking-[-0.05em] text-slate-950 dark:text-white">
                  Pulse is the first product square. The rest of the network grows around it.
                </h2>
                <p className="max-w-2xl text-sm leading-7 text-slate-600 dark:text-slate-300">
                  Discover, Campaigns, Inbox, and public identity surfaces all send motion back into Pulse — making it the command surface it is designed to be.
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                {[
                  { name: "Discover", desc: "Public feed where proof and conversations live.", gradient: "from-cyan-400 to-sky-500" },
                  { name: "Campaigns", desc: "Invite flows, deal rooms, and milestone tracking.", gradient: "from-amber-400 to-orange-500" },
                  { name: "Inbox", desc: "Contextual conversations tied to deals and teams.", gradient: "from-violet-400 to-fuchsia-500" },
                ].map((item) => (
                  <div
                    key={item.name}
                    className="relative overflow-hidden rounded-[1.6rem] border border-slate-200/70 dark:border-white/10 bg-slate-100/90 dark:bg-slate-950/30 p-4"
                  >
                    <div className={cn("mb-3 h-1 w-8 rounded-full bg-gradient-to-r", item.gradient)} />
                    <p className="font-heading text-xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
                      {item.name}
                    </p>
                    <p className="mt-1.5 text-xs leading-5 text-slate-600 dark:text-slate-300">
                      {item.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <Button
                asChild
                variant="ghost"
                className="rounded-full border border-slate-200/70 dark:border-white/10 bg-white/84 dark:bg-white/[0.05] text-slate-950 dark:text-white hover:bg-white/[0.1] hover:text-slate-950 dark:hover:text-white"
              >
                <Link href="/discover">
                  Go to Discover
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
