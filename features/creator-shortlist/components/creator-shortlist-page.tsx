"use client";

import {
  ArrowUpRight,
  BadgeCheck,
  BookmarkCheck,
  CalendarClock,
  CheckCircle2,
  CircleDollarSign,
  Clock3,
  Filter,
  MessageSquareMore,
  Search,
  SlidersHorizontal,
  Sparkles,
  Star,
  UsersRound,
} from "lucide-react";
import Link from "next/link";
import { startTransition, useMemo, useState } from "react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

import {
  creatorShortlistStatuses,
  dummyCreatorShortlist,
  type CreatorShortlistFilter,
  type CreatorShortlistItem,
  type CreatorShortlistStatus,
} from "@/features/creator-shortlist/data";

const statusClasses: Record<CreatorShortlistStatus, string> = {
  PRIORITY:
    "border-cyan-300/25 bg-cyan-300/12 text-cyan-700 dark:text-cyan-100",
  NEGOTIATING:
    "border-amber-300/30 bg-amber-300/14 text-amber-700 dark:text-amber-100",
  AWAITING_BRIEF:
    "border-violet-300/25 bg-violet-300/12 text-violet-700 dark:text-violet-100",
  BACKUP:
    "border-slate-300/60 bg-slate-100 text-slate-600 dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-300",
};

const statusLabels: Record<CreatorShortlistStatus, string> = {
  PRIORITY: "Priority",
  NEGOTIATING: "Negotiating",
  AWAITING_BRIEF: "Awaiting brief",
  BACKUP: "Backup",
};

function getInitials(value: string) {
  return value
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

function formatCompactNumber(value: number) {
  if (value >= 1_000_000) {
    return `${(value / 1_000_000).toFixed(1).replace(".0", "")}M`;
  }

  if (value >= 1_000) {
    return `${Math.round(value / 1_000)}k`;
  }

  return value.toLocaleString();
}

function normalize(value: string) {
  return value.trim().toLowerCase();
}

function filterCreator(
  creator: CreatorShortlistItem,
  activeFilter: CreatorShortlistFilter,
  query: string,
) {
  if (activeFilter !== "ALL" && creator.status !== activeFilter) {
    return false;
  }

  const search = normalize(query);
  if (!search) {
    return true;
  }

  return [
    creator.name,
    creator.username,
    creator.location,
    creator.headline,
    creator.niche,
    creator.primaryPlatform,
    creator.campaign,
    ...creator.formats,
  ]
    .map(normalize)
    .some((value) => value.includes(search));
}

function ShortlistMetric({
  label,
  value,
  detail,
  icon: Icon,
}: {
  label: string;
  value: string;
  detail: string;
  icon: typeof UsersRound;
}) {
  return (
    <div className="rounded-[1rem] border border-slate-200/70 bg-white/82 p-4 shadow-[0_14px_36px_rgba(2,6,23,0.07)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04]">
      <div className="flex items-center justify-between gap-3">
        <span className="flex size-9 items-center justify-center rounded-md bg-slate-100 text-slate-700 dark:bg-white/[0.07] dark:text-slate-200">
          <Icon className="size-4" />
        </span>
        <p className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">
          {label}
        </p>
      </div>
      <p className="mt-4 text-2xl font-bold text-slate-950 dark:text-white">
        {value}
      </p>
      <p className="mt-1 text-xs leading-5 text-slate-600 dark:text-slate-300">
        {detail}
      </p>
    </div>
  );
}

function CreatorFitBar({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-slate-600 dark:text-slate-300">
          {label}
        </span>
        <span className="font-semibold text-slate-950 dark:text-white">
          {value}%
        </span>
      </div>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-white/[0.08]">
        <div
          className="h-full rounded-full bg-cyan-500 dark:bg-cyan-300"
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  );
}

function CreatorCard({ creator }: { creator: CreatorShortlistItem }) {
  return (
    <article className="rounded-[1.2rem] border border-slate-200/70 bg-white/86 p-4 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04]">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-start">
        <div className="min-w-0 flex-1">
          <div className="flex gap-3">
            <Avatar className="size-12 border border-slate-200/70 bg-white text-slate-950 dark:border-white/10 dark:bg-white/[0.08] dark:text-white">
              <AvatarFallback className="bg-cyan-50 text-sm font-semibold text-cyan-700 dark:bg-cyan-300/10 dark:text-cyan-100">
                {getInitials(creator.name)}
              </AvatarFallback>
            </Avatar>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  href={`/profile-new/${encodeURIComponent(creator.username)}`}
                  className="min-w-0 text-sm font-semibold text-slate-950 transition hover:text-cyan-700 dark:text-white dark:hover:text-cyan-100"
                >
                  {creator.name}
                </Link>
                <span
                  className={cn(
                    "rounded-full border px-2 py-0.5 text-[0.62rem] font-semibold uppercase tracking-[0.14em]",
                    statusClasses[creator.status],
                  )}
                >
                  {statusLabels[creator.status]}
                </span>
                {creator.fit === "High" ? (
                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-300/25 bg-emerald-300/10 px-2 py-0.5 text-[0.62rem] font-semibold uppercase tracking-[0.14em] text-emerald-700 dark:text-emerald-100">
                    <BadgeCheck className="size-3" />
                    High fit
                  </span>
                ) : null}
              </div>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                @{creator.username} | {creator.location} | {creator.primaryPlatform}
              </p>
              <p className="mt-2 line-clamp-2 text-sm leading-5 text-slate-600 dark:text-slate-300">
                {creator.headline}
              </p>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {[creator.niche, ...creator.formats].map((item) => (
              <span
                key={item}
                className="rounded-full border border-slate-200/70 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-600 dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-300"
              >
                {item}
              </span>
            ))}
          </div>

          <div className="mt-4 grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-xl bg-slate-100 px-3 py-2 text-xs text-slate-700 dark:bg-white/[0.07] dark:text-slate-200">
              <span className="block font-semibold text-slate-950 dark:text-white">
                {formatCompactNumber(creator.followers)}
              </span>
              Followers
            </div>
            <div className="rounded-xl bg-slate-100 px-3 py-2 text-xs text-slate-700 dark:bg-white/[0.07] dark:text-slate-200">
              <span className="block font-semibold text-slate-950 dark:text-white">
                {creator.engagementRate}
              </span>
              Engagement
            </div>
            <div className="rounded-xl bg-slate-100 px-3 py-2 text-xs text-slate-700 dark:bg-white/[0.07] dark:text-slate-200">
              <span className="block font-semibold text-slate-950 dark:text-white">
                {creator.rateRange}
              </span>
              Expected rate
            </div>
            <div className="rounded-xl bg-slate-100 px-3 py-2 text-xs text-slate-700 dark:bg-white/[0.07] dark:text-slate-200">
              <span className="block font-semibold text-slate-950 dark:text-white">
                {creator.responseTime}
              </span>
              Response
            </div>
          </div>
        </div>

        <aside className="w-full rounded-[1rem] border border-slate-200/70 bg-slate-50/78 p-3 dark:border-white/10 dark:bg-white/[0.03] xl:w-72">
          <div className="grid gap-3">
            <CreatorFitBar label="Match score" value={creator.matchScore} />
            <CreatorFitBar label="Audience match" value={creator.audienceMatch} />
          </div>

          <div className="mt-4 space-y-3">
            <div>
              <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                Campaign
              </p>
              <p className="mt-1 text-sm font-semibold text-slate-950 dark:text-white">
                {creator.campaign}
              </p>
            </div>
            <div>
              <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                Shortlist note
              </p>
              <p className="mt-1 text-xs leading-5 text-slate-600 dark:text-slate-300">
                {creator.notes}
              </p>
            </div>
            <div>
              <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                Proof
              </p>
              <p className="mt-1 text-xs leading-5 text-slate-600 dark:text-slate-300">
                {creator.proof}
              </p>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <Button
              asChild
              size="sm"
              className="h-8 rounded-full bg-slate-950 px-3 text-xs text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100"
            >
              <Link href={`/profile-new/${encodeURIComponent(creator.username)}`}>
                View profile
                <ArrowUpRight className="size-3.5" />
              </Link>
            </Button>
            <Button
              asChild
              size="sm"
              variant="ghost"
              className="h-8 rounded-full border border-slate-200/70 bg-white/84 px-3 text-xs text-slate-950 hover:bg-white dark:border-white/10 dark:bg-white/[0.06] dark:text-white dark:hover:bg-white/[0.1]"
            >
              <Link href={`/inbox?recipient=${encodeURIComponent(creator.username)}`}>
                <MessageSquareMore className="size-3.5" />
                Message
              </Link>
            </Button>
          </div>
        </aside>
      </div>
    </article>
  );
}

function EmptyShortlistState() {
  return (
    <div className="rounded-[1.5rem] border border-slate-200/70 bg-white/80 p-8 text-center shadow-[0_24px_70px_rgba(2,6,23,0.12)] backdrop-blur-2xl dark:border-white/10 dark:bg-white/[0.04]">
      <p className="text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-cyan-700/80 dark:text-cyan-100/80">
        No creators
      </p>
      <h2 className="font-heading mt-2 text-2xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
        No creators match this view.
      </h2>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600 dark:text-slate-300">
        Try a different status or search term to bring the shortlist back into view.
      </p>
    </div>
  );
}

type CreatorShortlistPageProps = {
  embedded?: boolean;
};

export function CreatorShortlistPage({
  embedded = false,
}: CreatorShortlistPageProps) {
  const [activeFilter, setActiveFilter] = useState<CreatorShortlistFilter>("ALL");
  const [query, setQuery] = useState("");

  const filteredCreators = useMemo(
    () =>
      dummyCreatorShortlist.filter((creator) =>
        filterCreator(creator, activeFilter, query),
      ),
    [activeFilter, query],
  );

  const priorityCount = dummyCreatorShortlist.filter(
    (creator) => creator.status === "PRIORITY",
  ).length;
  const negotiatingCount = dummyCreatorShortlist.filter(
    (creator) => creator.status === "NEGOTIATING",
  ).length;
  const averageMatch = Math.round(
    dummyCreatorShortlist.reduce((sum, creator) => sum + creator.matchScore, 0) /
      dummyCreatorShortlist.length,
  );

  const activeFilterMeta =
    creatorShortlistStatuses.find((status) => status.value === activeFilter) ??
    creatorShortlistStatuses[0];

  const content = (
    <div
      className={cn(
        "relative w-full",
        embedded
          ? "max-w-none pb-8"
          : "mx-auto max-w-7xl px-4 pb-14 pt-5 sm:px-6 lg:px-8",
      )}
    >
        <section className="rounded-[1.4rem] border border-slate-200/70 bg-white/82 p-4 shadow-[0_24px_70px_rgba(2,6,23,0.12)] backdrop-blur-2xl dark:border-white/10 dark:bg-white/[0.04] sm:p-5">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="min-w-0">
              <div className="inline-flex items-center gap-2 rounded-full border border-cyan-300/18 bg-cyan-300/10 px-3 py-1.5 text-xs font-semibold text-cyan-700 dark:text-cyan-50">
                <BookmarkCheck className="size-3.5" />
                Creator shortlist
              </div>
              <h1 className="font-heading mt-4 text-3xl font-semibold tracking-[-0.045em] text-slate-950 dark:text-white sm:text-4xl">
                Review the creators most likely to close.
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-300">
                Compare fit signals, campaign notes, rate ranges, and next-contact
                context before moving creators into offers.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button
                variant="ghost"
                className="h-9 rounded-full border border-slate-200/70 bg-white/84 px-3 text-xs text-slate-950 hover:bg-white dark:border-white/10 dark:bg-white/[0.06] dark:text-white dark:hover:bg-white/[0.1]"
              >
                <SlidersHorizontal className="size-4" />
                Tune criteria
              </Button>
              <Button className="h-9 rounded-full bg-slate-950 px-3 text-xs text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100">
                <Sparkles className="size-4" />
                Create offer
              </Button>
            </div>
          </div>
        </section>

        <section className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <ShortlistMetric
            label="Shortlisted"
            value={`${dummyCreatorShortlist.length}`}
            detail={`${priorityCount} priority creators ready for brand review.`}
            icon={UsersRound}
          />
          <ShortlistMetric
            label="Avg match"
            value={`${averageMatch}%`}
            detail="Fit score from audience, niche, format, and budget signals."
            icon={Star}
          />
          <ShortlistMetric
            label="Negotiating"
            value={`${negotiatingCount}`}
            detail="Creators already discussing rates, scope, or timing."
            icon={CircleDollarSign}
          />
          <ShortlistMetric
            label="Fastest reply"
            value="1h"
            detail="Response signal from the current dummy creator pool."
            icon={Clock3}
          />
        </section>

        <div className="mt-4 grid gap-4 lg:grid-cols-[16rem_minmax(0,1fr)] lg:items-start">
          <aside className="rounded-[1rem] border border-slate-200/70 bg-white/80 p-2.5 shadow-[0_14px_36px_rgba(2,6,23,0.07)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04] lg:sticky lg:top-20">
            <div className="mb-2 flex items-center justify-between gap-3 px-1">
              <div>
                <p className="text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
                  Views
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-950 dark:text-white">
                  {filteredCreators.length} creators
                </p>
              </div>
              <span className="flex size-8 items-center justify-center rounded-md border border-cyan-200/70 bg-cyan-50 text-cyan-700 dark:border-cyan-300/16 dark:bg-cyan-300/10 dark:text-cyan-100">
                <Filter className="size-4" />
              </span>
            </div>

            <div className="space-y-1.5">
              {creatorShortlistStatuses.map((status) => {
                const active = activeFilter === status.value;

                return (
                  <button
                    key={status.value}
                    type="button"
                    onClick={() => {
                      startTransition(() => {
                        setActiveFilter(status.value);
                      });
                    }}
                    className={cn(
                      "flex w-full items-center justify-between gap-3 rounded-xl border px-3 py-2 text-left text-xs transition",
                      active
                        ? "border-cyan-300/30 bg-cyan-300/12 text-cyan-700 dark:text-cyan-50"
                        : "border-transparent text-slate-600 hover:border-slate-200/70 hover:bg-white/70 hover:text-slate-950 dark:text-slate-300 dark:hover:border-white/10 dark:hover:bg-white/[0.06] dark:hover:text-white",
                    )}
                  >
                    <span className="font-semibold">{status.label}</span>
                    <span className="rounded-full bg-white/80 px-2 py-0.5 text-[0.65rem] text-slate-500 dark:bg-white/[0.08] dark:text-slate-300">
                      {
                        dummyCreatorShortlist.filter((creator) =>
                          status.value === "ALL"
                            ? true
                            : creator.status === status.value,
                        ).length
                      }
                    </span>
                  </button>
                );
              })}
            </div>
          </aside>

          <section className="min-w-0 space-y-4">
            <div className="rounded-[1rem] border border-slate-200/70 bg-white/75 px-3.5 py-3 shadow-[0_14px_36px_rgba(2,6,23,0.07)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04]">
              <div className="flex flex-col gap-3 xl:flex-row xl:items-end xl:justify-between">
                <div className="min-w-0">
                  <p className="text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
                    Shortlist feed
                  </p>
                  <h2 className="font-heading mt-1 text-xl font-semibold tracking-[-0.035em] text-slate-950 dark:text-white">
                    {activeFilterMeta.label}
                  </h2>
                  <p className="mt-1 line-clamp-1 max-w-xl text-xs leading-5 text-slate-600 dark:text-slate-300">
                    {activeFilterMeta.description}
                  </p>
                </div>

                <div className="flex w-full items-center gap-2 xl:w-80">
                  <div className="relative min-w-0 flex-1">
                    <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                    <Input
                      value={query}
                      onChange={(event) => setQuery(event.target.value)}
                      placeholder="Search creators"
                      className="h-9 rounded-full border-slate-200/70 bg-white/90 pl-9 text-sm dark:border-white/10 dark:bg-white/[0.05]"
                    />
                  </div>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="size-9 rounded-full border border-slate-200/70 bg-white/84 text-slate-600 hover:bg-white hover:text-slate-950 dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-300 dark:hover:bg-white/[0.1] dark:hover:text-white"
                    aria-label="Sort shortlist"
                  >
                    <CalendarClock className="size-4" />
                  </Button>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              {filteredCreators.length ? (
                filteredCreators.map((creator) => (
                  <CreatorCard key={creator.id} creator={creator} />
                ))
              ) : (
                <EmptyShortlistState />
              )}
            </div>

            <div className="rounded-[1rem] border border-slate-200/70 bg-white/75 p-4 shadow-[0_14px_36px_rgba(2,6,23,0.07)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04]">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-950 dark:text-white">
                    Next shortlist sync
                  </p>
                  <p className="mt-1 text-xs leading-5 text-slate-600 dark:text-slate-300">
                    Share the priority set with the brand owner after rate checks are confirmed.
                  </p>
                </div>
                <Button
                  variant="ghost"
                  className="h-9 rounded-full border border-emerald-300/25 bg-emerald-300/10 px-3 text-xs text-emerald-700 hover:bg-emerald-300/14 dark:text-emerald-100"
                >
                  <CheckCircle2 className="size-4" />
                  Mark reviewed
                </Button>
              </div>
            </div>
          </section>
        </div>
    </div>
  );

  if (embedded) {
    return (
      <section className="flex min-h-0 flex-1 overflow-auto pb-8 pr-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {content}
      </section>
    );
  }

  return (
    <main className="app-shell">
      <div className="app-shell-overlay" />
      <div className="app-shell-grid" />
      {content}
    </main>
  );
}
