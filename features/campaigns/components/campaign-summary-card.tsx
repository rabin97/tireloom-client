"use client";

import {
  CircleDollarSign,
  MapPin,
  Target,
  Users,
  type LucideIcon,
} from "lucide-react";
import type { ReactNode } from "react";

import {
  getPremiumFeatureLabels,
  type CreatorCampaign,
} from "@/features/campaigns/data";
import { cn } from "@/lib/utils";

const toneClasses = {
  cyan: {
    panel:
      "border-cyan-200/80 bg-[linear-gradient(180deg,rgba(255,255,255,0.98),rgba(236,254,255,0.92))] dark:border-cyan-300/16 dark:bg-[linear-gradient(180deg,rgba(8,23,38,0.92),rgba(4,14,26,0.94))]",
    glow: "from-cyan-300/24 via-sky-300/12 to-emerald-300/10",
    accent:
      "border-cyan-300/22 bg-cyan-300/10 text-cyan-700 dark:text-cyan-100",
    metric: "text-cyan-700 dark:text-cyan-100",
  },
  amber: {
    panel:
      "border-amber-200/80 bg-[linear-gradient(180deg,rgba(255,255,255,0.98),rgba(255,251,235,0.92))] dark:border-amber-300/16 dark:bg-[linear-gradient(180deg,rgba(28,20,12,0.92),rgba(17,11,7,0.94))]",
    glow: "from-amber-300/24 via-orange-300/12 to-cyan-300/10",
    accent:
      "border-amber-300/22 bg-amber-300/10 text-amber-700 dark:text-amber-100",
    metric: "text-amber-700 dark:text-amber-100",
  },
  emerald: {
    panel:
      "border-emerald-200/80 bg-[linear-gradient(180deg,rgba(255,255,255,0.98),rgba(236,253,245,0.92))] dark:border-emerald-300/16 dark:bg-[linear-gradient(180deg,rgba(8,24,18,0.92),rgba(4,14,12,0.94))]",
    glow: "from-emerald-300/22 via-cyan-300/12 to-sky-300/10",
    accent:
      "border-emerald-300/22 bg-emerald-300/10 text-emerald-700 dark:text-emerald-100",
    metric: "text-emerald-700 dark:text-emerald-100",
  },
  violet: {
    panel:
      "border-violet-200/80 bg-[linear-gradient(180deg,rgba(255,255,255,0.98),rgba(245,243,255,0.92))] dark:border-violet-300/16 dark:bg-[linear-gradient(180deg,rgba(18,16,36,0.92),rgba(10,8,24,0.94))]",
    glow: "from-violet-300/22 via-fuchsia-300/12 to-cyan-300/10",
    accent:
      "border-violet-300/22 bg-violet-300/10 text-violet-700 dark:text-violet-100",
    metric: "text-violet-700 dark:text-violet-100",
  },
  rose: {
    panel:
      "border-rose-200/80 bg-[linear-gradient(180deg,rgba(255,255,255,0.98),rgba(255,241,242,0.92))] dark:border-rose-300/16 dark:bg-[linear-gradient(180deg,rgba(32,14,22,0.92),rgba(18,7,13,0.94))]",
    glow: "from-rose-300/22 via-fuchsia-300/12 to-amber-300/10",
    accent:
      "border-rose-300/22 bg-rose-300/10 text-rose-700 dark:text-rose-100",
    metric: "text-rose-700 dark:text-rose-100",
  },
} as const;

function formatAgeRange(min: number, max: number) {
  return `${min}-${max} years`;
}

function summarizeDeliverables(card: CreatorCampaign) {
  const entries = [
    card.deliverables.reels
      ? `${card.deliverables.reels} reel${card.deliverables.reels > 1 ? "s" : ""}`
      : null,
    card.deliverables.stories
      ? `${card.deliverables.stories} stor${card.deliverables.stories > 1 ? "ies" : "y"}`
      : null,
    card.deliverables.posts
      ? `${card.deliverables.posts} post${card.deliverables.posts > 1 ? "s" : ""}`
      : null,
    card.deliverables.youtubeReviewSeconds
      ? `YouTube review ${card.deliverables.youtubeReviewSeconds}s`
      : null,
  ];

  return entries.filter(Boolean) as string[];
}

function SummaryTile({
  icon: Icon,
  label,
  value,
  valueClassName,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  valueClassName?: string;
}) {
  return (
    <div className="rounded-[1.25rem] border border-slate-200/70 bg-white/84 p-3 dark:border-white/10 dark:bg-white/[0.05]">
      <div className="flex items-center gap-2 text-[0.72rem] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
        <Icon className="size-3.5" />
        {label}
      </div>
      <p
        className={cn(
          "mt-3 text-sm font-semibold leading-6 text-slate-950 dark:text-white",
          valueClassName,
        )}
      >
        {value}
      </p>
    </div>
  );
}

export function CampaignSummaryCard({
  card,
  primaryAction,
  secondaryAction,
  statusBadge,
  footerLabel = "Application window",
  footerTitle,
  footerNote,
}: {
  card: CreatorCampaign;
  primaryAction: ReactNode;
  secondaryAction?: ReactNode;
  statusBadge?: ReactNode;
  footerLabel?: string;
  footerTitle?: string;
  footerNote?: string;
}) {
  const tone = toneClasses[card.tone];
  const deliverables = summarizeDeliverables(card);
  const premiumFeatureLabels = getPremiumFeatureLabels(card);

  return (
    <article
      className={cn(
        "relative overflow-hidden rounded-[2rem] border p-5 shadow-[0_24px_70px_rgba(2,6,23,0.16)] backdrop-blur-2xl",
        tone.panel,
      )}
    >
      <div
        className={cn(
          "absolute inset-x-0 top-0 h-28 bg-gradient-to-br opacity-90",
          tone.glow,
        )}
      />
      <div className="relative space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
              <span className="rounded-full border border-slate-200/70 bg-white/80 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-slate-700 dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-100">
                {card.brand}
              </span>
              <span
                className={cn(
                  "rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em]",
                  tone.accent,
                )}
              >
                {card.visibility}
              </span>
              {statusBadge}
              {premiumFeatureLabels.length ? (
                <span className="rounded-full border border-slate-200/70 bg-white/80 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-slate-600 dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-200">
                  {premiumFeatureLabels.length} paid filters
                </span>
              ) : null}
            </div>

            <div className="space-y-2">
              <h2 className="font-heading max-w-3xl text-[1.85rem] font-semibold leading-[1.04] tracking-[-0.045em] text-slate-950 dark:text-white">
                {card.campaignName}
              </h2>
              <p className="max-w-3xl text-sm leading-7 text-slate-600 dark:text-slate-300">
                {card.campaignNote}
              </p>
            </div>
          </div>

          <div className="min-w-[8rem] rounded-[1.45rem] border border-slate-200/70 bg-white/84 px-4 py-3 text-right dark:border-white/10 dark:bg-white/[0.06]">
            <p className="text-[0.72rem] font-semibold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">
              Match score
            </p>
            <p
              className={cn(
                "font-heading mt-2 text-3xl font-semibold tracking-[-0.05em]",
                tone.metric,
              )}
            >
              {card.matchScore}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {[card.campaignType, card.contentType, card.niche ?? "Open niche", card.gender].map(
            (item) => (
              <span
                key={item}
                className="rounded-full border border-slate-200/70 bg-white/78 px-3 py-1.5 text-xs font-medium text-slate-700 dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-200"
              >
                {item}
              </span>
            ),
          )}
        </div>

        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          <SummaryTile
            icon={MapPin}
            label="Location"
            value={card.influencerLocation ?? "Open geography"}
          />
          <SummaryTile
            icon={Users}
            label="Creators needed"
            value={`${card.influencerCount} creators`}
          />
          <SummaryTile
            icon={Target}
            label="Age group"
            value={formatAgeRange(card.ageGroup.min, card.ageGroup.max)}
          />
          <SummaryTile
            icon={CircleDollarSign}
            label="Budget"
            value={card.campaignBudget ?? "Optional / on request"}
            valueClassName={card.campaignBudget ? tone.metric : undefined}
          />
        </div>

        <div className="space-y-3">
          <p className="text-[0.72rem] font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
            Deliverables
          </p>
          <div className="flex flex-wrap gap-2">
            {deliverables.map((deliverable) => (
              <span
                key={deliverable}
                className="rounded-full border border-slate-200/70 bg-slate-100/90 px-3 py-1.5 text-xs font-medium text-slate-700 dark:border-white/10 dark:bg-slate-950/36 dark:text-slate-200"
              >
                {deliverable}
              </span>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-4 rounded-[1.45rem] border border-slate-200/70 bg-white/80 p-4 dark:border-white/10 dark:bg-white/[0.05] lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-1">
            <p className="text-[0.72rem] font-semibold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">
              {footerLabel}
            </p>
            <p className="text-sm font-semibold text-slate-950 dark:text-white">
              {footerTitle ?? card.applicationWindow}
            </p>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              {footerNote ??
                (card.freeProduct
                  ? `Free product included: ${card.freeProduct.name}`
                  : "No free product bundle attached to this brief.")}
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            {secondaryAction}
            {primaryAction}
          </div>
        </div>
      </div>
    </article>
  );
}
