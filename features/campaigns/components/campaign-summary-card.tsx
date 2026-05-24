"use client";

import { ArrowRight, Tag, Users } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import type { CreatorCampaign } from "@/features/campaigns/data";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const toneClasses = {
  cyan: "from-cyan-700 via-cyan-500 to-cyan-300",
  amber: "from-amber-700 via-amber-500 to-yellow-300",
  emerald: "from-emerald-700 via-emerald-500 to-teal-300",
  violet: "from-blue-900 via-blue-500 to-blue-300",
  rose: "from-pink-800 via-pink-500 to-rose-400",
} as const;

function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
    .toUpperCase();
}

function formatDate(iso?: string | null) {
  if (!iso) return "-";

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(iso));
}

function formatTitleCase(value: string) {
  return value
    .toLowerCase()
    .split(/[_\s-]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function getDaysLabel(card: CreatorCampaign) {
  if (typeof card.daysRemaining === "number") {
    return `${card.daysRemaining}d`;
  }

  const match = card.applicationWindow.match(/\d+/);
  return match ? `${match[0]}d` : "--";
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
  void primaryAction;
  void secondaryAction;

  const initials = getInitials(card.brand);
  const typeLabel = card.typeLabel ?? card.contentType;
  const status = card.status ?? (card.applicationWindow === "Application closed" ? "CLOSED" : "OPEN");
  const countries = card.targetCountries?.length
    ? card.targetCountries
    : card.influencerLocation
      ? [card.influencerLocation]
      : ["Global"];
  const tierRequirement =
    !card.tierRequirement || card.tierRequirement === "ANY"
      ? "Any tier"
      : formatTitleCase(card.tierRequirement);
  const niches = card.requiredNiches?.length
    ? card.requiredNiches
    : card.niche
      ? [card.niche]
      : [];
  const ageGroupCount = card.targetAgeGroups?.length
    ? card.targetAgeGroups.length
    : card.ageGroup
      ? 1
      : 0;

  return (
    <article className="group flex min-h-[18.5rem] flex-col overflow-hidden rounded-[1.1rem] border border-slate-200/70 bg-white transition duration-200 hover:border-cyan-300/70 dark:border-white/10 dark:bg-slate-950">
      <div className="relative h-[4.8rem] overflow-hidden">
        {card.campaignImageUrl ? (
          <img
            src={card.campaignImageUrl}
            alt={card.campaignName}
            className="absolute inset-0 size-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : card.brandCoverImageUrl ? (
          <img
            src={card.brandCoverImageUrl}
            alt={card.brand}
            className="absolute inset-0 size-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_78%_22%,rgba(255,255,255,0.3),transparent_55%),radial-gradient(circle_at_18%_90%,rgba(34,211,238,0.45),transparent_60%),linear-gradient(135deg,#0c4a6e_0%,#0e7490_45%,#06b6d4_90%)]" />
        )}
        <div className="absolute inset-0 bg-slate-950/20" />
        <span className="absolute left-3 top-3 text-[0.62rem] font-bold uppercase tracking-[0.18em] text-white z-10">
          {typeLabel}
        </span>
        <span className="absolute right-3 top-2.5 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-2.5 py-1 text-[0.65rem] font-bold uppercase tracking-[0.12em] text-slate-900 z-10">
          <span className="size-1.5 rounded-full bg-emerald-500" />
          {status}
        </span>
      </div>

      <div className="relative -mt-4 flex items-start gap-2.5 px-3.5 pb-1">
        <Avatar
          isPremium={card.brandIsPremium}
          className="size-10 shrink-0 rounded-xl after:rounded-xl border border-slate-200/70 bg-white font-heading text-sm font-semibold text-slate-950 shadow-sm"
        >
          {card.brandLogoUrl ? (
            <AvatarImage
              src={card.brandLogoUrl}
              alt={card.brand}
            />
          ) : null}
          <AvatarFallback className="bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-slate-100 font-heading text-sm font-bold rounded-xl">
            {initials}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1 pt-5 text-[0.7rem] font-medium leading-4 text-slate-500 dark:text-slate-400">
          <span className="block truncate" title={card.brand}>
            {card.brand}
          </span>
        </div>
        {statusBadge ? <div className="pt-6">{statusBadge}</div> : null}
      </div>

      <div className="flex flex-1 flex-col gap-2 px-3.5 pb-3 pt-0.5">
        <h2 className="font-heading line-clamp-2 text-base font-semibold leading-tight tracking-[-0.005em] text-slate-950 dark:text-white">
          {card.campaignName}
        </h2>
        <div className="flex flex-wrap items-center gap-1.5 text-[0.72rem] text-slate-500 dark:text-slate-400">
          <span>{countries[0]}</span>
          <span className="size-1 rounded-full bg-current opacity-50" />
          <span>
            {card.influencerCount} creator
            {card.influencerCount === 1 ? "" : "s"}
          </span>
          <span className="size-1 rounded-full bg-current opacity-50" />
          <span>{tierRequirement}</span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {niches.slice(0, 2).map((niche) => (
            <span
              key={niche}
              className="inline-flex items-center gap-1 rounded-full border border-cyan-300/30 bg-cyan-300/10 px-2 py-0.5 text-[0.7rem] font-semibold leading-5 text-cyan-700 dark:text-cyan-100"
            >
              <Tag className="size-3" />
              {formatTitleCase(niche)}
            </span>
          ))}
          {ageGroupCount > 0 ? (
            <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-100 px-2 py-0.5 text-[0.7rem] font-semibold leading-5 text-slate-700 dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-200">
              <Users className="size-3" />
              {ageGroupCount} age group{ageGroupCount > 1 ? "s" : ""}
            </span>
          ) : null}
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 border-t border-slate-200 bg-slate-100 px-3.5 py-2.5 dark:border-white/10 dark:bg-white/[0.06]">
        <div className="flex min-w-0 items-center gap-2">
          <div className="relative grid size-7 shrink-0 place-items-center rounded-full bg-[conic-gradient(#f97316_0deg_60deg,rgba(249,115,22,0.18)_60deg_360deg)]">
            <div className="absolute inset-[3px] rounded-full bg-slate-100 dark:bg-slate-900" />
            <b className="relative z-10 font-heading text-[0.7rem] leading-none text-orange-700">
              {getDaysLabel(card)}
            </b>
          </div>
          <div className="min-w-0 leading-none">
            <p className="text-[0.74rem] font-semibold text-slate-950 dark:text-white">
              {typeof card.daysRemaining === "number"
                ? `${card.daysRemaining} days left`
                : card.applicationWindow}
            </p>
            <p className="mt-1 truncate text-[0.65rem] text-slate-500 dark:text-slate-400">
              {formatDate(card.applicationDeadline)}
            </p>
          </div>
        </div>

        <Link
          href={`/campaigns/campaign-details/${card.id}`}
          className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full bg-slate-950 px-3 text-[0.76rem] font-semibold text-white transition hover:bg-slate-800 active:translate-y-px dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100"
        >
          View details
          <ArrowRight className="size-3.5" />
        </Link>
      </div>
    </article>
  );
}
