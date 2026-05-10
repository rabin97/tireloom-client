"use client";

import {
  ArrowUpRight,
  BadgeCheck,
  Check,
  CheckCircle2,
  CircleDollarSign,
  Clock3,
  Filter,
  Link2,
  Lock,
  MessageSquareMore,
  RefreshCw,
  Search,
  SlidersHorizontal,
  Sparkles,
  Star,
  UsersRound,
  X,
} from "lucide-react";
import Link from "next/link";
import {
  startTransition,
  useCallback,
  useMemo,
  useState,
  type CSSProperties,
} from "react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { WorkspaceSectionHeader } from "@/features/workspace/components/workspace-section-header";
import { cn } from "@/lib/utils";

import { useGetCurrentUserQuery } from "@/redux/features/auth/authApi";
import {
  useGenerateShortlistMutation,
  useGetShortlistQuery,
  useListShortlistsQuery,
  useUpdateCreatorStatusMutation,
  useShareShortlistMutation,
  type CreatorShortlistStatus as ApiStatus,
} from "@/redux/features/shortlist/shortlistApi";
import { useGetMySubscriptionQuery } from "@/redux/features/subscription/subscriptionApi";

import {
  creatorShortlistStatuses,
  dummyCreatorShortlist,
  normaliseEntry,
  type CreatorShortlistItem,
  type CreatorShortlistStatus,
} from "@/features/creator-shortlist/data";

import { CampaignSelector } from "./campaign-selector";

// ─── Status styling ───────────────────────────────────────────────────────────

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

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getInitials(value: string) {
  return value
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

function formatCompactNumber(value: number) {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1).replace(".0", "")}M`;
  if (value >= 1_000) return `${Math.round(value / 1_000)}k`;
  return value.toLocaleString();
}

function normalize(value: string) {
  return value.trim().toLowerCase();
}

function filterCreator(
  creator: CreatorShortlistItem,
  activeFilters: ReadonlyArray<CreatorShortlistStatus>,
  query: string,
) {
  if (activeFilters.length > 0 && !activeFilters.includes(creator.status)) return false;
  const search = normalize(query);
  if (!search) return true;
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
    .some((v) => v.includes(search));
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" ? (value as Record<string, unknown>) : null;
}

function getGenerateShortlistErrorMessage(err: unknown) {
  const data = asRecord(asRecord(err)?.data);
  const errors = asRecord(data?.errors);

  if (typeof errors?.general === "string") return errors.general;
  if (typeof data?.message === "string") return data.message;

  return "Failed to generate shortlist. Please try again.";
}

function hasCreatorMatchlistPremium(user: unknown) {
  const record = asRecord(user);
  if (!record) return false;

  const subscription =
    asRecord(record.subscription) ??
    asRecord(record.workspaceSubscription) ??
    asRecord(record.plan);
  const features = asRecord(subscription?.features) ?? asRecord(record.features);
  const directAccess = features?.canAccessCreatorMatchlist;

  if (typeof directAccess === "boolean") return directAccess;

  const status = String(subscription?.status ?? "").toUpperCase();
  const planName = String(
    subscription?.tier ?? subscription?.name ?? subscription?.plan ?? "",
  ).toUpperCase();

  return (
    ["ACTIVE", "TRIALING"].includes(status) &&
    ["PREMIUM", "PRO", "BRAND_COMMAND", "AGENCY_COMMAND"].some((token) =>
      planName.includes(token),
    )
  );
}

function getCreatorCoverStyle(creator: CreatorShortlistItem): CSSProperties {
  const coverImage = creator.coverImageUrl
    ? `url(${JSON.stringify(creator.coverImageUrl)})`
    : "linear-gradient(135deg, rgba(8,145,178,0.96), rgba(15,23,42,0.98) 48%, rgba(245,158,11,0.82))";

  return {
    backgroundImage: coverImage,
  };
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function CoverAvatarMask({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 144 62"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <path
        d="m111.34 23.88c-10.62-10.46-18.5-23.88-38.74-23.88h-1.2c-20.24 0-28.12 13.42-38.74 23.88-7.72 9.64-19.44 11.74-32.66 12.12v26h144v-26c-13.22-.38-24.94-2.48-32.66-12.12z"
        fill="currentColor"
        fillRule="evenodd"
      />
    </svg>
  );
}

function ShortlistMetric({
  label, value, detail, icon: Icon,
}: {
  label: string; value: string; detail: string; icon: typeof UsersRound;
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
      <p className="mt-4 text-2xl font-bold text-slate-950 dark:text-white">{value}</p>
      <p className="mt-1 text-xs leading-5 text-slate-600 dark:text-slate-300">{detail}</p>
    </div>
  );
}

function CreatorCard({
  creator,
  entryId,
  shortlistId,
}: {
  creator: CreatorShortlistItem;
  entryId?: string;
  shortlistId?: string;
}) {
  const [updateStatus] = useUpdateCreatorStatusMutation();

  const handleStatusChange = useCallback(
    async (newStatus: ApiStatus) => {
      if (!entryId || !shortlistId) return;
      await updateStatus({ shortlistId, entryId, shortlistStatus: newStatus });
    },
    [entryId, shortlistId, updateStatus],
  );

  return (
    <article className="overflow-hidden rounded-[1rem] border border-slate-200/70 bg-white shadow-[0_18px_45px_rgba(15,23,42,0.08)]  dark:border-white/10 dark:bg-slate-950/92">
      <div className="relative h-44 overflow-hidden bg-slate-900">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={getCreatorCoverStyle(creator)}
          aria-hidden="true"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-slate-950/10 via-slate-950/10 to-slate-950/55" />
        <div className="absolute right-3 top-3 rounded-full border border-white/25 bg-white/92 px-3 py-1 text-xs font-bold text-slate-950 shadow-sm backdrop-blur dark:bg-slate-950/82 dark:text-white">
          {creator.matchScore}% match
        </div>
        <CoverAvatarMask className="pointer-events-none absolute bottom-0 left-1/2 z-10 h-20 w-36 -translate-x-1/2 translate-y-[44%] text-white drop-shadow-[0_-12px_28px_rgba(15,23,42,0.14)] dark:text-slate-950/95" />
      </div>

      <div className="relative px-5 pb-5 pt-14 text-center">
        <Avatar className="absolute left-1/2 top-0 z-20 size-16 -translate-x-1/2 -translate-y-1/2  bg-white text-slate-950  dark:bg-slate-900 dark:text-white">
          <AvatarImage
            src={creator.avatarUrl ?? undefined}
            alt={`${creator.name} profile picture`}
          />
          <AvatarFallback className="bg-cyan-50 text-lg font-semibold text-cyan-700 dark:bg-cyan-300/10 dark:text-cyan-100">
            {getInitials(creator.name)}
          </AvatarFallback>
        </Avatar>

        <div className="flex justify-center gap-2">
          <span
            className={cn(
              "rounded-full border px-2.5 py-1 text-[0.62rem] font-semibold uppercase tracking-[0.14em]",
              statusClasses[creator.status],
            )}
          >
            {statusLabels[creator.status]}
          </span>
          {creator.fit === "High" ? (
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-300/25 bg-emerald-300/10 px-2.5 py-1 text-[0.62rem] font-semibold uppercase tracking-[0.14em] text-emerald-700 dark:text-emerald-100">
              <BadgeCheck className="size-3" />
              High fit
            </span>
          ) : null}
        </div>

        <Link
          href={`/profile-new/${encodeURIComponent(creator.username)}`}
          className="font-heading mt-3 block truncate text-xl font-semibold tracking-[-0.035em] text-slate-950 transition hover:text-cyan-700 dark:text-white dark:hover:text-cyan-100"
        >
          {creator.name}
        </Link>
        <p className="mt-1 truncate text-sm font-medium text-slate-500 dark:text-slate-400">
          @{creator.username} · {creator.primaryPlatform} · {creator.location}
        </p>
        <p className="mx-auto mt-3 line-clamp-2 min-h-10 max-w-sm text-sm leading-5 text-slate-600 dark:text-slate-300">
          {creator.headline}
        </p>

        <div className="mt-4 flex min-h-8 flex-wrap justify-center gap-2">
          {[creator.niche, ...creator.formats]
            .filter((item) => item && item !== "–")
            .slice(0, 3)
            .map((item) => (
              <span
                key={item}
                className="rounded-full border border-slate-200/70 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-600 dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-300"
              >
                {item}
              </span>
            ))}
        </div>

        <div className="mt-5 grid grid-cols-3 border-t border-dashed border-slate-200/80 pt-4 text-center dark:border-white/10">
          <div>
            <p className="text-[0.68rem] font-medium text-slate-500 dark:text-slate-400">
              Followers
            </p>
            <p className="mt-1 text-base font-bold text-slate-950 dark:text-white">
              {formatCompactNumber(creator.followers)}
            </p>
          </div>
          <div className="border-x border-slate-200/70 dark:border-white/10">
            <p className="text-[0.68rem] font-medium text-slate-500 dark:text-slate-400">
              Audience
            </p>
            <p className="mt-1 text-base font-bold text-slate-950 dark:text-white">
              {creator.audienceMatch}%
            </p>
          </div>
          <div>
            <p className="text-[0.68rem] font-medium text-slate-500 dark:text-slate-400">
              Engage
            </p>
            <p className="mt-1 text-base font-bold text-slate-950 dark:text-white">
              {creator.engagementRate}
            </p>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap justify-center gap-2">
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
          {entryId && shortlistId && creator.status === "PRIORITY" && (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => handleStatusChange("NEGOTIATING")}
              className="h-8 rounded-full border border-amber-300/30 bg-amber-50 px-3 text-xs text-amber-700 hover:bg-amber-100 dark:border-amber-300/20 dark:bg-amber-300/[0.07] dark:text-amber-200"
            >
              Create offer
            </Button>
          )}
        </div>
      </div>
    </article>
  );
}

// ─── Premium upsell banner ────────────────────────────────────────────────────

function PremiumUpsellBanner() {
  const previewCreators = dummyCreatorShortlist.slice(0, 3);
  const premiumSignals = [
    {
      label: "Platform scan",
      value: "Whole network",
      detail: "Rank creators across Tierloom, not just saved profiles.",
    },
    {
      label: "Fit scoring",
      value: "AI-ranked",
      detail: "Audience, niche, budget, format, and response signals.",
    },
    {
      label: "Outreach path",
      value: "Offer-ready",
      detail: "Move best matches into message, negotiate, and offer flows.",
    },
  ];

  return (
    <div className="overflow-hidden rounded-[1.5rem] border border-amber-200/70 bg-white/88 shadow-[0_24px_70px_rgba(2,6,23,0.09)] backdrop-blur-2xl dark:border-amber-300/15 dark:bg-white/[0.04]">
      <div className="grid lg:grid-cols-[0.88fr_1.12fr]">
        <div className="border-b border-slate-200/70 p-6 dark:border-white/10 lg:border-b-0 lg:border-r">
          <span className="inline-flex items-center gap-2 rounded-full border border-amber-300/45 bg-amber-50 px-3 py-1 text-[0.68rem] font-bold uppercase tracking-[0.16em] text-amber-700 dark:border-amber-300/20 dark:bg-amber-300/10 dark:text-amber-100">
            <Sparkles className="size-3.5" />
            Premium match intelligence
          </span>

          <h2 className="font-heading mt-5 max-w-xl text-3xl font-semibold tracking-[-0.045em] text-slate-950 dark:text-white">
            Unlock AI-ranked creators for this campaign.
          </h2>
          <p className="mt-3 max-w-xl text-sm leading-6 text-slate-600 dark:text-slate-300">
            Tierloom scans eligible creators across the platform, scores campaign fit,
            and turns the strongest matches into an offer-ready shortlist.
          </p>

          <div className="mt-6 grid gap-2 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
            {premiumSignals.map((signal) => (
              <div
                key={signal.label}
                className="rounded-[1rem] border border-slate-200/70 bg-slate-50/80 p-3 dark:border-white/10 dark:bg-white/[0.04]"
              >
                <p className="text-[0.62rem] font-bold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                  {signal.label}
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-950 dark:text-white">
                  {signal.value}
                </p>
                <p className="mt-1 text-xs leading-5 text-slate-600 dark:text-slate-300">
                  {signal.detail}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Button
              asChild
              className="h-10 rounded-full bg-slate-950 px-6 text-sm font-semibold text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100"
            >
              <Link href="/subscription/upgrade">Upgrade to Premium</Link>
            </Button>
            <span className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
              <Lock className="size-3.5" />
              Match reasons stay locked until Premium is active.
            </span>
          </div>
        </div>

        <div className="bg-cyan-50/45 p-5 dark:bg-cyan-300/[0.04]">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[0.68rem] font-bold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">
                Locked preview
              </p>
              <h3 className="font-heading mt-1 text-xl font-semibold tracking-[-0.035em] text-slate-950 dark:text-white">
                Top campaign matches
              </h3>
            </div>
            <span className="inline-flex size-10 items-center justify-center rounded-xl bg-slate-950 text-white dark:bg-white dark:text-slate-950">
              <Lock className="size-4" />
            </span>
          </div>

          <div className="mt-4 space-y-3">
            {previewCreators.map((creator, index) => (
              <div
                key={creator.id}
                className="relative overflow-hidden rounded-[1rem] border border-white/80 bg-white/86 p-3 shadow-sm dark:border-white/10 dark:bg-white/[0.05]"
              >
                <div className="flex items-start gap-3">
                  <Avatar className="size-10 border border-slate-200/70 bg-white text-slate-950 dark:border-white/10 dark:bg-white/[0.08] dark:text-white">
                    <AvatarFallback className="bg-amber-50 text-xs font-semibold text-amber-700 dark:bg-amber-300/10 dark:text-amber-100">
                      {index + 1}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate text-sm font-semibold text-slate-950 blur-[2px] dark:text-white">
                        {creator.name}
                      </p>
                      <span className="rounded-full border border-amber-300/35 bg-amber-50 px-2 py-0.5 text-[0.58rem] font-bold uppercase tracking-[0.12em] text-amber-700 dark:border-amber-300/20 dark:bg-amber-300/10 dark:text-amber-100">
                        Premium
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-500 blur-[2px] dark:text-slate-400">
                      {creator.niche} | {creator.primaryPlatform} | {creator.location}
                    </p>
                    <div className="mt-3 grid gap-2 sm:grid-cols-3">
                      <div className="rounded-lg bg-slate-100 px-2.5 py-2 dark:bg-white/[0.07]">
                        <p className="text-[0.6rem] font-bold uppercase tracking-[0.12em] text-slate-500">
                          Match
                        </p>
                        <p className="mt-1 text-sm font-semibold text-slate-950 dark:text-white">
                          {creator.matchScore}%
                        </p>
                      </div>
                      <div className="rounded-lg bg-slate-100 px-2.5 py-2 dark:bg-white/[0.07]">
                        <p className="text-[0.6rem] font-bold uppercase tracking-[0.12em] text-slate-500">
                          Audience
                        </p>
                        <p className="mt-1 text-sm font-semibold text-slate-950 dark:text-white">
                          {creator.audienceMatch}%
                        </p>
                      </div>
                      <div className="rounded-lg bg-slate-100 px-2.5 py-2 dark:bg-white/[0.07]">
                        <p className="text-[0.6rem] font-bold uppercase tracking-[0.12em] text-slate-500">
                          Rate
                        </p>
                        <p className="mt-1 truncate text-sm font-semibold text-slate-950 blur-[2px] dark:text-white">
                          {creator.rateRange}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-white to-transparent dark:from-slate-950/80" />
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-3 border-t border-slate-200/70 bg-slate-50/70 p-4 dark:border-white/10 dark:bg-white/[0.03] sm:grid-cols-3">
        <div className="flex items-center gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-white text-cyan-700 dark:bg-white/[0.08] dark:text-cyan-100">
            <UsersRound className="size-4" />
          </span>
          <p className="text-xs leading-5 text-slate-600 dark:text-slate-300">
            Shortlist creators from the full Tierloom network.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-white text-amber-700 dark:bg-white/[0.08] dark:text-amber-100">
            <Star className="size-4" />
          </span>
          <p className="text-xs leading-5 text-slate-600 dark:text-slate-300">
            See why each creator matched your campaign.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-white text-emerald-700 dark:bg-white/[0.08] dark:text-emerald-100">
            <CheckCircle2 className="size-4" />
          </span>
          <p className="text-xs leading-5 text-slate-600 dark:text-slate-300">
            Move priority matches into outreach faster.
          </p>
        </div>
      </div>
    </div>
  );
}

// ─── Generating skeleton ──────────────────────────────────────────────────────

function GeneratingSkeleton({ campaignTitle }: { campaignTitle: string }) {
  return (
    <div className="rounded-[1.5rem] border border-slate-200/70 bg-white/80 p-8 text-center shadow-[0_24px_70px_rgba(2,6,23,0.12)] backdrop-blur-2xl dark:border-white/10 dark:bg-white/[0.04]">
      <div className="inline-flex size-12 items-center justify-center rounded-2xl bg-cyan-50 text-cyan-600 dark:bg-cyan-300/10 dark:text-cyan-300">
        <Sparkles className="size-6 animate-pulse" />
      </div>
      <h2 className="font-heading mt-4 text-2xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
        Scanning creators…
      </h2>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600 dark:text-slate-300">
        Tierloom is scoring every eligible creator against{" "}
        <span className="font-semibold text-slate-950 dark:text-white">{campaignTitle}</span>.
        This usually takes a few seconds.
      </p>
      <div className="mt-6 space-y-2">
        {Array.from({ length: 3 }).map((_, i) => (
          <div
            key={i}
            className="flex animate-pulse items-center gap-3 rounded-xl border border-slate-200/70 bg-white/80 p-3 dark:border-white/10 dark:bg-white/[0.04]"
          >
            <div className="size-8 rounded-full bg-slate-200 dark:bg-white/[0.08]" />
            <div className="flex-1 space-y-1.5">
              <div className="h-3 w-32 rounded bg-slate-200 dark:bg-white/[0.08]" />
              <div className="h-2 w-48 rounded bg-slate-100 dark:bg-white/[0.05]" />
            </div>
          </div>
        ))}
      </div>
    </div>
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
        Try a different status or search term to bring the score-ranked creators back into view.
      </p>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

type CreatorShortlistPageProps = {
  embedded?: boolean;
  campaignId?: string;
};

export function CreatorShortlistPage({
  embedded = false,
  campaignId: propCampaignId,
}: CreatorShortlistPageProps) {
  const [activeFilters, setActiveFilters] = useState<CreatorShortlistStatus[]>([]);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedCampaignId, setSelectedCampaignId] = useState<string | null>(
    propCampaignId ?? null,
  );
  const [selectedCampaignTitle, setSelectedCampaignTitle] = useState<string>("");
  const [activeShortlistId, setActiveShortlistId] = useState<string | null>(null);
  const [generateError, setGenerateError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  // ── Auth / workspace ────────────────────────────────────────────────────────
  const { data: currentUser } = useGetCurrentUserQuery();
  const workspaceId =
    currentUser?.brandProfile?.workspaceId ??
    currentUser?.agencyProfile?.workspaceId ??
    null;
  const { data: subscription } = useGetMySubscriptionQuery();
  const isPremium =
    subscription?.features.canAccessCreatorMatchlist ?? hasCreatorMatchlistPremium(currentUser);

  // ── List existing shortlists ────────────────────────────────────────────────
  const { data: shortlistSummaries } = useListShortlistsQuery(
    { workspaceId: workspaceId!, campaignId: selectedCampaignId ?? undefined },
    { skip: !workspaceId },
  );

  const latestShortlistId = activeShortlistId ?? shortlistSummaries?.[0]?.id ?? null;

  // ── Fetch full shortlist ────────────────────────────────────────────────────
  const { data: shortlistData } = useGetShortlistQuery(latestShortlistId!, {
    skip: !latestShortlistId,
  });
  const currentCampaignId = selectedCampaignId ?? shortlistData?.campaignId ?? null;
  const currentCampaignTitle =
    selectedCampaignTitle || shortlistData?.campaign?.title || "this campaign";

  // ── Generate mutation ───────────────────────────────────────────────────────
  const [generateShortlist, { isLoading: isGenerating }] = useGenerateShortlistMutation();

  const handleGenerate = useCallback(
    async (campaignId: string, title: string) => {
      setSelectedCampaignId(campaignId);
      setSelectedCampaignTitle(title);
      setGenerateError(null);
      try {
        const result = await generateShortlist({ campaignId }).unwrap();
        setActiveShortlistId(result.id);
      } catch (err: unknown) {
        setGenerateError(getGenerateShortlistErrorMessage(err));
      }
    },
    [generateShortlist],
  );

  // ── Share mutation ──────────────────────────────────────────────────────────
  const [shareShortlist] = useShareShortlistMutation();
  const handleShare = useCallback(async () => {
    if (!latestShortlistId) return;
    try {
      const { shareToken } = await shareShortlist({ shortlistId: latestShortlistId }).unwrap();
      const url = `${window.location.origin}/shortlists/shared/${shareToken}`;
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* ignore */
    }
  }, [latestShortlistId, shareShortlist]);

  // ── Normalise entries ───────────────────────────────────────────────────────
  const apiCreators: CreatorShortlistItem[] = useMemo(
    () => (shortlistData?.entries ?? []).map(normaliseEntry),
    [shortlistData],
  );

  const rankedCreators = useMemo(
    () => [...apiCreators].sort((a, b) => b.matchScore - a.matchScore),
    [apiCreators],
  );

  const filteredCreators = useMemo(
    () => rankedCreators.filter((c) => filterCreator(c, activeFilters, query)),
    [rankedCreators, activeFilters, query],
  );

  // ── Metrics ─────────────────────────────────────────────────────────────────
  const priorityCount = rankedCreators.filter((c) => c.status === "PRIORITY").length;
  const negotiatingCount = rankedCreators.filter((c) => c.status === "NEGOTIATING").length;
  const averageMatch =
    rankedCreators.length > 0
      ? Math.round(
          rankedCreators.reduce((s, c) => s + c.matchScore, 0) / rankedCreators.length,
        )
      : 0;
  const fastestReply = rankedCreators[0]?.responseTime ?? "–";

  const statusFilterOptions = creatorShortlistStatuses.filter(
    (s): s is (typeof creatorShortlistStatuses)[number] & { value: CreatorShortlistStatus } =>
      s.value !== "ALL",
  );

  const activeFilterSummary =
    activeFilters.length === 0
      ? {
          label: "Score-ranked creators",
          description: "Showing every fetched creator profile, ranked by match score from highest to lowest.",
        }
      : activeFilters.length === 1
        ? (creatorShortlistStatuses.find((s) => s.value === activeFilters[0]) ??
          creatorShortlistStatuses[0])
        : {
            label: `${activeFilters.length} filters selected`,
            description: "Showing creators that match any selected status filter.",
          };

  const toggleStatusFilter = (status: CreatorShortlistStatus) => {
    startTransition(() => {
      setActiveFilters((cur) =>
        cur.includes(status) ? cur.filter((s) => s !== status) : [...cur, status],
      );
    });
  };

  // ─────────────────────────────────────────────────────────────────────────────

  const content = (
    <div
      className={cn(
        "relative w-full",
        embedded
          ? "max-w-none pb-8"
          : "mx-auto max-w-7xl px-4 pb-14 pt-5 sm:px-6 lg:px-8",
      )}
    >
      <WorkspaceSectionHeader
        eyebrow="AI Creator Matchlist"
        title="Review the creators Tierloom matched to your campaign."
        description="AI-ranked shortlist from audience, niche, format, budget, and engagement signals."
        actions={
          <>
            {isPremium && latestShortlistId && (
              <>
                <Button
                  variant="ghost"
                  onClick={handleShare}
                  className="h-9 rounded-full border border-slate-200/70 bg-white/84 px-3 text-xs text-slate-950 hover:bg-white dark:border-white/10 dark:bg-white/[0.06] dark:text-white dark:hover:bg-white/[0.1]"
                >
                  <Link2 className="size-4" />
                  {copied ? "Copied!" : "Share"}
                </Button>
                <Button
                  variant="ghost"
                  disabled={isGenerating}
                  onClick={() =>
                    currentCampaignId &&
                    handleGenerate(currentCampaignId, currentCampaignTitle)
                  }
                  className="h-9 rounded-full border border-slate-200/70 bg-white/84 px-3 text-xs text-slate-950 hover:bg-white dark:border-white/10 dark:bg-white/[0.06] dark:text-white dark:hover:bg-white/[0.1]"
                >
                  <RefreshCw className={cn("size-4", isGenerating && "animate-spin")} />
                  Regenerate
                </Button>
              </>
            )}
            <Button
              variant="ghost"
              className="h-9 rounded-full border border-slate-200/70 bg-white/84 px-3 text-xs text-slate-950 hover:bg-white dark:border-white/10 dark:bg-white/[0.06] dark:text-white dark:hover:bg-white/[0.1]"
            >
              <SlidersHorizontal className="size-4" />
              Tune criteria
            </Button>
          </>
        }
      />

      {generateError && (
        <div className="mt-4 rounded-xl border border-red-300/30 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-400/20 dark:bg-red-900/20 dark:text-red-300">
          {generateError}
        </div>
      )}

      {/* ── State machine ─────────────────────────────────────────────────── */}

      {!isPremium ? (
        <div className="mt-8">
          <PremiumUpsellBanner />
        </div>
      ) : !latestShortlistId && !selectedCampaignId && workspaceId ? (
        <div className="mt-8">
          <CampaignSelector
            workspaceId={workspaceId}
            onSelect={handleGenerate}
            isGenerating={isGenerating}
          />
        </div>
      ) : isGenerating ? (
        <div className="mt-8">
          <GeneratingSkeleton campaignTitle={currentCampaignTitle} />
        </div>
      ) : !latestShortlistId ? (
        <div className="mt-8 rounded-[1.5rem] border border-slate-200/70 bg-white/80 p-8 text-center shadow-[0_24px_70px_rgba(2,6,23,0.12)] backdrop-blur-2xl dark:border-white/10 dark:bg-white/[0.04]">
          <Sparkles className="mx-auto size-10 text-cyan-500 dark:text-cyan-300" />
          <h2 className="font-heading mt-4 text-2xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
            No shortlist yet
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600 dark:text-slate-300">
            No creators matched yet. Add a campaign brief to generate your shortlist.
          </p>
          <Button
            onClick={() =>
              currentCampaignId &&
              handleGenerate(currentCampaignId, currentCampaignTitle)
            }
            disabled={isGenerating || !currentCampaignId}
            className="mt-6 h-10 rounded-full bg-slate-950 px-6 text-sm font-semibold text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100"
          >
            <Sparkles className="size-4" />
            Generate shortlist
          </Button>
        </div>
      ) : (
        <>
          {/* Metrics */}
          <section className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <ShortlistMetric
              label="Shortlisted"
              value={`${rankedCreators.length}`}
              detail={`${priorityCount} priority creators in the current score-ranked list.`}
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
              value={fastestReply}
              detail="Response signal from the top-matched creator."
              icon={Clock3}
            />
          </section>

          <div className="mt-4">
            <section className="min-w-0 space-y-4">
              {/* Filter bar */}
              <div className="rounded-[1rem] border border-slate-200/70 bg-white/75 px-3.5 py-3 shadow-[0_14px_36px_rgba(2,6,23,0.07)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04]">
                <div className="flex flex-col gap-3 xl:flex-row xl:items-end xl:justify-between">
                  <div className="min-w-0">
                    <p className="text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
                      Shortlist feed
                    </p>
                    <h2 className="font-heading mt-1 text-xl font-semibold tracking-[-0.035em] text-slate-950 dark:text-white">
                      {activeFilterSummary.label}
                    </h2>
                    <p className="mt-1 line-clamp-1 max-w-xl text-xs leading-5 text-slate-600 dark:text-slate-300">
                      {activeFilterSummary.description}
                    </p>
                  </div>

                  <div className="flex w-full items-center gap-2 xl:w-[28rem]">
                    <div className="relative min-w-0 flex-1">
                      <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                      <Input
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Search creators"
                        className="h-9 rounded-full border-slate-200/70 bg-white/90 pl-9 text-sm dark:border-white/10 dark:bg-white/[0.05]"
                      />
                    </div>
                    <div className="relative">
                      <Button
                        size="icon"
                        variant="ghost"
                        className={cn(
                          "size-9 rounded-full border border-slate-200/70 bg-white/84 text-slate-600 hover:bg-white hover:text-slate-950 dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-300 dark:hover:bg-white/[0.1] dark:hover:text-white",
                          activeFilters.length > 0 &&
                            "border-cyan-300/40 bg-cyan-50 text-cyan-700 dark:border-cyan-300/20 dark:bg-cyan-300/10 dark:text-cyan-100",
                        )}
                        aria-label="Filter shortlist"
                        aria-expanded={filtersOpen}
                        onClick={() => setFiltersOpen((o) => !o)}
                      >
                        <Filter className="size-4" />
                      </Button>

                      {filtersOpen && (
                        <div className="absolute right-0 top-11 z-20 w-72 rounded-[1rem] border border-slate-200/80 bg-white p-2.5 shadow-[0_24px_70px_rgba(2,6,23,0.16)] dark:border-white/10 dark:bg-slate-950">
                          <div className="mb-2 flex items-center justify-between gap-3 px-1">
                            <div>
                              <p className="text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
                                Filters
                              </p>
                              <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                                {filteredCreators.length} creators visible
                              </p>
                            </div>
                            <Button
                              size="icon"
                              variant="ghost"
                              className="size-7 rounded-full text-slate-500 hover:bg-slate-100 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-white/[0.08] dark:hover:text-white"
                              aria-label="Close filters"
                              onClick={() => setFiltersOpen(false)}
                            >
                              <X className="size-3.5" />
                            </Button>
                          </div>

                          <button
                            type="button"
                            onClick={() => startTransition(() => setActiveFilters([]))}
                            className={cn(
                              "mb-1.5 flex w-full items-center justify-between gap-3 rounded-xl border px-3 py-2 text-left text-xs transition",
                              activeFilters.length === 0
                                ? "border-cyan-300/30 bg-cyan-300/12 text-cyan-700 dark:text-cyan-50"
                                : "border-transparent text-slate-600 hover:border-slate-200/70 hover:bg-slate-50 hover:text-slate-950 dark:text-slate-300 dark:hover:border-white/10 dark:hover:bg-white/[0.06] dark:hover:text-white",
                            )}
                          >
                            <span className="font-semibold">All creators</span>
                            <span className="rounded-full bg-white/80 px-2 py-0.5 text-[0.65rem] text-slate-500 dark:bg-white/[0.08] dark:text-slate-300">
                              {rankedCreators.length}
                            </span>
                          </button>

                          <div className="space-y-1.5">
                            {statusFilterOptions.map((status) => {
                              const active = activeFilters.includes(status.value);
                              const count = rankedCreators.filter(
                                (c) => c.status === status.value,
                              ).length;
                              return (
                                <button
                                  key={status.value}
                                  type="button"
                                  onClick={() => toggleStatusFilter(status.value)}
                                  className={cn(
                                    "flex w-full items-center justify-between gap-3 rounded-xl border px-3 py-2 text-left text-xs transition",
                                    active
                                      ? "border-cyan-300/30 bg-cyan-300/12 text-cyan-700 dark:text-cyan-50"
                                      : "border-transparent text-slate-600 hover:border-slate-200/70 hover:bg-slate-50 hover:text-slate-950 dark:text-slate-300 dark:hover:border-white/10 dark:hover:bg-white/[0.06] dark:hover:text-white",
                                  )}
                                >
                                  <span className="flex min-w-0 items-center gap-2">
                                    <span
                                      className={cn(
                                        "flex size-4 shrink-0 items-center justify-center rounded border",
                                        active
                                          ? "border-cyan-500 bg-cyan-500 text-white dark:border-cyan-300 dark:bg-cyan-300 dark:text-slate-950"
                                          : "border-slate-300 bg-white dark:border-white/15 dark:bg-white/[0.04]",
                                      )}
                                    >
                                      {active ? <Check className="size-3" /> : null}
                                    </span>
                                    <span className="truncate font-semibold">{status.label}</span>
                                  </span>
                                  <span className="rounded-full bg-white/80 px-2 py-0.5 text-[0.65rem] text-slate-500 dark:bg-white/[0.08] dark:text-slate-300">
                                    {count}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Creator cards */}
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {filteredCreators.length ? (
                  filteredCreators.map((creator) => {
                    const entry = shortlistData?.entries.find(
                      (e) => e.id === creator.id,
                    );
                    return (
                      <CreatorCard
                        key={creator.id}
                        creator={creator}
                        entryId={entry?.id}
                        shortlistId={latestShortlistId ?? undefined}
                      />
                    );
                  })
                ) : (
                  <div className="md:col-span-2 2xl:col-span-3">
                    <EmptyShortlistState />
                  </div>
                )}
              </div>

              {/* Footer */}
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
        </>
      )}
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
