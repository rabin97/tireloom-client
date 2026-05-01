"use client";

import {
  CircleDollarSign,
  Clock3,
  Heart,
  MapPin,
  Repeat2,
  Share2,
  Target,
  Users,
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

export function CampaignSummaryCard({
  card,
  primaryAction,
  secondaryAction,
  statusBadge,
}: {
  card: CreatorCampaign;
  primaryAction: ReactNode;
  secondaryAction?: ReactNode;
  statusBadge?: ReactNode;
}) {
  const tone = toneClasses[card.tone];
  const deliverables = summarizeDeliverables(card);
  const premiumFeatureLabels = getPremiumFeatureLabels(card);
  const isUrgent = /close|day|soon|left/i.test(card.applicationWindow);
  const deliverableSummary = deliverables.length ? deliverables.slice(0, 2).join(" + ") : "Brief attached";
  const engagement = card.engagement ?? { likes: 0, shares: 0, reposts: 0 };

  return (
    <article
      className={cn(
        "group relative overflow-hidden rounded-[1.1rem] border p-3 shadow-[0_12px_32px_rgba(2,6,23,0.08)] backdrop-blur-2xl transition hover:-translate-y-0.5 hover:shadow-[0_18px_44px_rgba(2,6,23,0.11)]",
        tone.panel,
      )}
    >
      <div
        className={cn(
          "absolute inset-x-0 top-0 h-14 bg-gradient-to-br opacity-70",
          tone.glow,
        )}
      />
      <div className="relative space-y-2.5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="rounded-full border border-slate-200/70 bg-white/80 px-2 py-0.5 text-[0.65rem] font-semibold uppercase tracking-[0.13em] text-slate-700 dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-100">
                {card.brand}
              </span>
              <span
                className={cn(
                  "rounded-full border px-2 py-0.5 text-[0.65rem] font-semibold uppercase tracking-[0.13em]",
                  tone.accent,
                )}
              >
                {card.visibility}
              </span>
              {statusBadge}
              <span
                className={cn(
                  "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[0.65rem] font-semibold uppercase tracking-[0.13em]",
                  isUrgent
                    ? "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-300/20 dark:bg-rose-300/10 dark:text-rose-100"
                    : "border-slate-200/70 bg-white/80 text-slate-600 dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-200",
                )}
              >
                <Clock3 className="size-3" />
                {card.applicationWindow}
              </span>
              {premiumFeatureLabels.length ? (
                <span className="rounded-full border border-slate-200/70 bg-white/80 px-2 py-0.5 text-[0.65rem] font-semibold text-slate-600 dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-200">
                  {premiumFeatureLabels.length} filters
                </span>
              ) : null}
            </div>

            <div className="space-y-1">
              <h2 className="font-heading line-clamp-1 text-lg font-semibold leading-tight tracking-[-0.03em] text-slate-950 dark:text-white">
                {card.campaignName}
              </h2>
              <p className="line-clamp-1 text-sm leading-5 text-slate-600 dark:text-slate-300">
                {card.campaignNote}
              </p>
            </div>
          </div>

          <div className="shrink-0 rounded-xl border border-slate-200/70 bg-white/84 px-2.5 py-1.5 text-center dark:border-white/10 dark:bg-white/[0.06]">
            <p
              className={cn(
                "font-heading text-xl font-semibold leading-none tracking-[-0.04em]",
                tone.metric,
              )}
            >
              {card.matchScore}
            </p>
            <p className="mt-0.5 text-[0.62rem] font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
              match
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-2 rounded-xl border border-slate-200/70 bg-white/80 px-2.5 py-2 dark:border-white/10 dark:bg-white/[0.05] xl:flex-row xl:items-center xl:justify-between">
          <div className="flex min-w-0 flex-wrap gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-200">
            <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5", tone.accent)}>
              <CircleDollarSign className="size-3.5" />
              {card.campaignBudget ?? "Budget on request"}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 dark:bg-slate-950/36">
              <Target className="size-3.5" />
              {deliverableSummary}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 dark:bg-slate-950/36">
              <Users className="size-3.5" />
              {card.influencerCount} creators
            </span>
            <span className="inline-flex max-w-full items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 dark:bg-slate-950/36">
              <MapPin className="size-3.5 shrink-0" />
              <span className="truncate">{card.influencerLocation ?? "Open geography"}</span>
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 dark:bg-slate-950/36">
              <Heart className="size-3.5" />
              {engagement.likes}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 dark:bg-slate-950/36">
              <Repeat2 className="size-3.5" />
              {engagement.reposts}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 dark:bg-slate-950/36">
              <Share2 className="size-3.5" />
              {engagement.shares}
            </span>
          </div>

          <div className="flex shrink-0 flex-wrap gap-2">
            {secondaryAction}
            {primaryAction}
          </div>
        </div>
      </div>
    </article>
  );
}
