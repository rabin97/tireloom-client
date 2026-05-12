"use client";

import {
  ArrowLeft,
  Bookmark,
  Briefcase,
  Calendar,
  Check,
  CheckCircle2,
  CirclePlay,
  ExternalLink,
  Eye,
  Film,
  Flag,
  Globe,
  Image as ImageIcon,
  MapPin,
  Send,
  Share2,
  Star,
  Tag,
  Users,
  VenetianMask,
  Video,
  X,
  XCircle,
} from "lucide-react";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { fromCampaignRecordToCreatorCampaign } from "@/features/campaigns/campaign-api-mappers";
import type { CreatorCampaign } from "@/features/campaigns/data";
import {
  useApplyToCampaignMutation,
  useGetCampaignQuery,
} from "@/redux/features/campaigns/campaignApi";
import type {
  CampaignRecord,
  CampaignType,
} from "@/redux/features/campaigns/campaignTypes";
import { slugify } from "@/features/auth/utils";
import { cn } from "@/lib/utils";

type ParsedDeliverables = {
  dos?: string[];
  donts?: string[];
  contentType?: string;
};

function resolveCampaignViewerState(campaign: CreatorCampaign) {
  return campaign.viewerState ?? { hasApplied: false };
}

function getApiErrorStatus(error: unknown) {
  const apiError = error as
    | { status?: number | string; data?: { statusCode?: number | string } }
    | undefined;
  const status = apiError?.status ?? apiError?.data?.statusCode;

  return typeof status === "string" ? Number(status) : status;
}

function CampaignStatePage({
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

          <section className="rounded-[2.2rem] border border-slate-200/70 bg-white/80 p-6 shadow-[0_40px_120px_rgba(2,6,23,0.35)] backdrop-blur-2xl dark:border-white/10 dark:bg-white/[0.04]">
            <div className="space-y-4">
              <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-cyan-700/80 dark:text-cyan-100/80">
                Campaign details
              </p>
              <h2 className="font-heading text-3xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
                Full brief, clear CTA, and product context in one place.
              </h2>
              <p className="text-sm leading-7 text-slate-600 dark:text-slate-300">
                This page is where creators see the complete campaign brief,
                targeting filters, deliverables, and brand rules before sending
                interest.
              </p>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}

function parseDeliverables(raw?: string | null): ParsedDeliverables {
  if (!raw) return {};

  try {
    return JSON.parse(raw) as ParsedDeliverables;
  } catch {
    return {};
  }
}

function formatCampaignType(type: CampaignType) {
  const labels: Record<CampaignType, string> = {
    SPONSORED_POST: "Sponsored post",
    PRODUCT_REVIEW: "Product review",
    BRAND_AMBASSADOR: "Ambassador",
    AFFILIATE: "Affiliate",
    GIVEAWAY: "Giveaway",
    EVENT_COVERAGE: "Event coverage",
    LONG_TERM_PARTNERSHIP: "Long-term partnership",
    UGC: "UGC",
    TAKEOVER: "Takeover",
    CO_CREATION: "Co-creation",
    SPEAKING_ENGAGEMENT: "Speaking engagement",
  };

  return labels[type] ?? type;
}

function formatEnumValue(value?: string | null) {
  if (!value) return "";

  return value
    .toLowerCase()
    .split(/[_\s-]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function formatDate(iso?: string | null) {
  if (!iso) return "-";

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(iso));
}

function formatDateTime(iso?: string | null) {
  if (!iso) return "-";

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(iso));
}

function getDaysRemaining(iso?: string | null) {
  if (!iso) return 0;

  const diff = Math.ceil(
    (new Date(iso).getTime() - Date.now()) / (1000 * 60 * 60 * 24),
  );

  return Math.max(0, diff);
}

function formatBudget(campaign: CampaignRecord) {
  if (campaign.budgetMin == null && campaign.budgetMax == null) {
    return "On application";
  }

  const formatter = new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 0,
  });
  const min = campaign.budgetMin ?? 0;
  const max = campaign.budgetMax;

  return max != null
    ? `${campaign.currency} ${formatter.format(min)}-${formatter.format(max)}`
    : `${campaign.currency} ${formatter.format(min)}`;
}

function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
    .toUpperCase();
}

function getAgeLabel(value: string) {
  const labels: Record<string, string> = {
    AGE_13_17: "13-17",
    AGE_18_24: "18-24",
    AGE_25_34: "25-34",
    AGE_35_44: "35-44",
    AGE_45_54: "45-54",
    AGE_55_PLUS: "55+",
  };

  return labels[value] ?? formatEnumValue(value);
}

function DetailSpec({
  label,
  value,
  muted,
  mono,
  children,
}: {
  label: string;
  value?: ReactNode;
  muted?: boolean;
  mono?: boolean;
  children?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1 bg-white px-4 py-3.5 dark:bg-slate-950">
      <span className="text-[0.66rem] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
        {label}
      </span>
      {children ?? (
        <span
          className={cn(
            "font-heading text-[0.98rem] font-semibold leading-snug text-slate-950 dark:text-white",
            muted &&
              "font-sans text-[0.88rem] font-medium text-slate-500 dark:text-slate-400",
            mono && "font-mono text-[0.85rem] tabular-nums",
          )}
        >
          {value}
        </span>
      )}
    </div>
  );
}

function TagChip({
  tone = "cyan",
  icon,
  children,
}: {
  tone?: "cyan" | "amber" | "emerald" | "slate";
  icon?: ReactNode;
  children: ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[0.72rem] font-semibold leading-5",
        tone === "cyan" &&
          "border-cyan-300/30 bg-cyan-300/10 text-cyan-700 dark:text-cyan-100",
        tone === "amber" &&
          "border-amber-300/30 bg-amber-300/10 text-amber-800 dark:text-amber-100",
        tone === "emerald" &&
          "border-emerald-300/30 bg-emerald-300/10 text-emerald-700 dark:text-emerald-100",
        tone === "slate" &&
          "border-slate-200 bg-slate-100 text-slate-700 dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-200",
      )}
    >
      {icon}
      {children}
    </span>
  );
}

function GuidanceBlock({
  type,
  items,
}: {
  type: "dos" | "donts";
  items: string[];
}) {
  const isDos = type === "dos";
  const Icon = isDos ? CheckCircle2 : XCircle;

  return (
    <div
      className={cn(
        "rounded-xl border px-4 py-4",
        isDos
          ? "border-emerald-300/25 bg-emerald-300/5"
          : "border-rose-300/25 bg-rose-300/5",
      )}
    >
      <h3
        className={cn(
          "flex items-center gap-2 font-heading text-sm font-semibold",
          isDos
            ? "text-emerald-700 dark:text-emerald-100"
            : "text-rose-700 dark:text-rose-100",
        )}
      >
        <Icon className="size-4" />
        {isDos ? "Do's" : "Don'ts"}
      </h3>
      <ul className="mt-3 flex flex-col gap-2">
        {items.length ? (
          items.map((item) => (
            <li
              key={item}
              className="flex items-start gap-2.5 text-sm leading-5 text-slate-700 dark:text-slate-200"
            >
              {isDos ? (
                <Check className="mt-0.5 size-4 shrink-0 text-emerald-500" />
              ) : (
                <X className="mt-0.5 size-4 shrink-0 text-rose-500" />
              )}
              <span>{item}</span>
            </li>
          ))
        ) : (
          <li className="text-sm leading-5 text-slate-500 dark:text-slate-400">
            {isDos ? "No additional guidance." : "No restrictions specified."}
          </li>
        )}
      </ul>
    </div>
  );
}

export function CampaignDetailsPage({
  campaignId,
  canSendInterest = true,
}: {
  campaignId: string;
  canSendInterest?: boolean;
}) {
  const [interestError, setInterestError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [applyToCampaign, { isLoading: isSendingInterest }] =
    useApplyToCampaignMutation();
  const {
    data: serverCampaign,
    isLoading: isCampaignLoading,
    error: campaignError,
    refetch: refetchCampaign,
  } = useGetCampaignQuery(campaignId, {
    refetchOnMountOrArgChange: true,
  });

  if (isCampaignLoading && !serverCampaign) {
    return (
      <CampaignStatePage
        eyebrow="Campaign details"
        title="Opening campaign brief..."
        description="We are loading the full campaign details."
        actions={null}
      />
    );
  }

  if (campaignError && !serverCampaign) {
    const status = getApiErrorStatus(campaignError);
    const message =
      (campaignError as { data?: { message?: string } })?.data?.message ??
      "We could not load this campaign right now.";

    if (status && status !== 404) {
      return (
        <CampaignStatePage
          eyebrow="Campaign details"
          title="We could not open this campaign."
          description={message}
          actions={
            <Button
              className="rounded-full bg-white text-slate-950 hover:bg-cyan-50"
              onClick={() => window.location.reload()}
            >
              Try again
            </Button>
          }
        />
      );
    }
  }

  if (!serverCampaign) {
    return (
      <CampaignStatePage
        eyebrow="Campaign details"
        title="Campaign not found."
        description="The brief you opened may have moved or is no longer available."
        actions={
          <Button
            asChild
            className="rounded-full bg-white text-slate-950 hover:bg-cyan-50"
          >
            <Link href="/campaigns">Back to campaigns</Link>
          </Button>
        }
      />
    );
  }

  const loadedCampaign = serverCampaign;
  const campaign = fromCampaignRecordToCreatorCampaign(loadedCampaign);
  const viewerState = resolveCampaignViewerState(campaign);
  const hasSentInterest = viewerState.hasApplied;
  const parsedDeliverables = parseDeliverables(
    loadedCampaign.deliverablesDescription,
  );
  const dos = parsedDeliverables.dos ?? campaign.dos;
  const donts = parsedDeliverables.donts ?? campaign.donts;
  const typeLabel = formatCampaignType(serverCampaign.type);
  const totalDeliverables =
    (loadedCampaign.numberOfReels ?? 0) +
    (loadedCampaign.numberOfPosts ?? 0) +
    (loadedCampaign.numberOfStories ?? 0) +
    (loadedCampaign.numberOfVideos ?? 0);
  const inferredReels =
    totalDeliverables === 0 && /reel/i.test(loadedCampaign.title)
      ? 1
      : (loadedCampaign.numberOfReels ?? 0);
  const daysRemaining = getDaysRemaining(loadedCampaign.applicationDeadline);
  const brandName =
    loadedCampaign.brandProfile?.companyName?.trim() || campaign.brand;
  const brandSlug = slugify(brandName);
  const initials = getInitials(brandName);
  const maxCreators = loadedCampaign.maxCreators ?? campaign.influencerCount;
  const applicationCount =
    loadedCampaign.applicationCount ?? loadedCampaign._count?.applications ?? 0;
  const spotsOpen = Math.max(0, maxCreators - applicationCount);
  const applicantPercent = Math.min(
    100,
    (applicationCount / Math.max(1, maxCreators)) * 100,
  );

  async function handleSendInterest() {
    if (hasSentInterest || isSendingInterest) {
      return;
    }

    setInterestError(null);

    try {
      await applyToCampaign({ campaignId }).unwrap();
      await refetchCampaign();
    } catch (error) {
      const status = getApiErrorStatus(error);
      if (status === 409) {
        await refetchCampaign();
        return;
      }

      setInterestError(
        (error as { data?: { message?: string } })?.data?.message ??
          "We could not send your interest right now.",
      );
    }
  }

  async function handleShare() {
    const url = window.location.href;

    try {
      if (navigator.share) {
        await navigator.share({
          title: loadedCampaign.title,
          text: `View ${loadedCampaign.title} on Tierloom.`,
          url,
        });
      } else {
        await navigator.clipboard.writeText(url);
        toast.success("Campaign link copied.");
      }
    } catch {
      toast.error("Could not share this campaign.");
    }
  }

  return (
    <main className="app-shell">
      <div className="app-shell-overlay" />
      <div className="app-shell-grid" />

      <div className="relative mx-auto w-full max-w-6xl px-4 pb-12 pt-3 sm:px-6 lg:px-8">
        <Button
          asChild
          variant="ghost"
          className="mb-4 h-8 rounded-full border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-950 dark:border-white/10 dark:bg-slate-950 dark:text-slate-300 dark:hover:bg-white/[0.06] dark:hover:text-white"
        >
          <Link href="/campaigns">
            <ArrowLeft className="size-3.5" />
            Back to campaigns
          </Link>
        </Button>

        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="min-w-0">
            <section className="overflow-hidden rounded-[1.25rem] bg-white shadow-[0_0_0_1px_rgba(15,23,42,0.1)] dark:bg-slate-950 dark:shadow-[0_0_0_1px_rgba(255,255,255,0.1)]">
              <div className="relative h-[200px] bg-[radial-gradient(circle_at_78%_22%,rgba(255,255,255,0.3),transparent_55%),radial-gradient(circle_at_18%_90%,rgba(34,211,238,0.45),transparent_60%),linear-gradient(135deg,#0c4a6e_0%,#0e7490_45%,#06b6d4_90%)]">
                <div className="absolute left-4 right-4 top-4 flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-2.5 py-1 text-[0.7rem] font-bold uppercase tracking-[0.14em] text-emerald-900">
                    <span className="size-1.5 rounded-full bg-emerald-500 shadow-[0_0_0_4px_rgba(16,185,129,0.2)]" />
                    {serverCampaign.status}
                  </span>
                  {serverCampaign.isPublic ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-2.5 py-1 text-[0.7rem] font-semibold text-white backdrop-blur-md">
                      <Globe className="size-3" />
                      Public
                    </span>
                  ) : null}
                  {serverCampaign.isFeatured ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-2.5 py-1 text-[0.7rem] font-semibold text-white backdrop-blur-md">
                      <Star className="size-3" />
                      Featured
                    </span>
                  ) : null}
                </div>
                <span className="absolute bottom-4 left-4 text-[0.7rem] font-bold uppercase tracking-[0.22em] text-white/85">
                  {typeLabel}
                </span>
              </div>

              <div className="relative -mt-8 flex items-start gap-4 px-6">
                <div className="grid size-[78px] shrink-0 place-items-center overflow-hidden rounded-[18px] bg-white font-heading text-xl font-semibold text-slate-950 shadow-[0_14px_40px_rgba(2,6,23,0.22),0_0_0_1px_rgba(0,0,0,0.05)]">
                  {serverCampaign.brandProfile?.logoUrl ? (
                    <img
                      src={serverCampaign.brandProfile.logoUrl}
                      alt={brandName}
                      className="size-full object-cover"
                    />
                  ) : (
                    <span>{initials}</span>
                  )}
                </div>
                <div className="min-w-0 flex-1 pt-10">
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {brandName}
                  </p>
                  <h1 className="font-heading mt-1 text-[1.9rem] font-semibold leading-[1.15] tracking-[-0.01em] text-slate-950 dark:text-white">
                    {serverCampaign.title}
                  </h1>
                </div>
              </div>

              <div className="mt-1 flex flex-wrap items-center gap-2 px-6 pb-5 pt-4 text-xs text-slate-500 dark:text-slate-400">
                <Eye className="size-3.5" />
                <b className="text-slate-950 dark:text-white">
                  {serverCampaign.viewCount}
                </b>
                view{serverCampaign.viewCount === 1 ? "" : "s"}
                <span className="size-1 rounded-full bg-current opacity-50" />
                <Users className="size-3.5" />
                <b className="text-slate-950 dark:text-white">
                  {applicationCount}
                </b>
                applicant{applicationCount === 1 ? "" : "s"}
                <span className="size-1 rounded-full bg-current opacity-50" />
                <Share2 className="size-3.5" />
                <b className="text-slate-950 dark:text-white">
                  {serverCampaign.shareCount ?? 0}
                </b>
                share{serverCampaign.shareCount === 1 ? "" : "s"}
                <span className="size-1 rounded-full bg-current opacity-50" />
                <Calendar className="size-3.5" />
                Posted {formatDate(serverCampaign.createdAt)}
              </div>
            </section>

            <section className="mt-4 rounded-[1.25rem] bg-white px-6 py-5 shadow-[0_0_0_1px_rgba(15,23,42,0.1)] dark:bg-slate-950 dark:shadow-[0_0_0_1px_rgba(255,255,255,0.1)]">
              <h2 className="font-heading text-[1.15rem] font-semibold tracking-[-0.005em] text-slate-950 dark:text-white">
                About this campaign
              </h2>
              <p className="mt-3 text-[0.92rem] leading-6 text-slate-950 dark:text-slate-100">
                {serverCampaign.description || "-"}
              </p>
              <div className="mt-4 grid overflow-hidden rounded-xl bg-slate-200/80 dark:bg-white/10 md:grid-cols-2">
                <DetailSpec label="Campaign type" value={typeLabel} />
                <DetailSpec
                  label="Content type"
                  value={parsedDeliverables.contentType || campaign.contentType}
                />
                <DetailSpec label="Campaign ID" value={serverCampaign.slug} mono />
                <DetailSpec
                  label="Categories"
                  value={
                    serverCampaign.requiredNiches.length
                      ? serverCampaign.requiredNiches
                          .map(formatEnumValue)
                          .join(", ")
                      : "Uncategorized"
                  }
                  muted
                />
              </div>
            </section>

            <section className="mt-4 rounded-[1.25rem] bg-white px-6 py-5 shadow-[0_0_0_1px_rgba(15,23,42,0.1)] dark:bg-slate-950 dark:shadow-[0_0_0_1px_rgba(255,255,255,0.1)]">
              <h2 className="font-heading text-[1.15rem] font-semibold tracking-[-0.005em] text-slate-950 dark:text-white">
                Deliverables
              </h2>
              <div className="mt-3 grid overflow-hidden rounded-xl bg-slate-200/80 dark:bg-white/10 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  { label: "Reels", value: inferredReels, icon: Film },
                  {
                    label: "Posts",
                    value: serverCampaign.numberOfPosts ?? 0,
                    icon: ImageIcon,
                  },
                  {
                    label: "Stories",
                    value: serverCampaign.numberOfStories ?? 0,
                    icon: CirclePlay,
                  },
                  {
                    label: "Videos",
                    value: serverCampaign.numberOfVideos ?? 0,
                    icon: Video,
                  },
                ].map(({ label, value, icon: Icon }) => (
                  <div
                    key={label}
                    className={cn(
                      "flex flex-col items-start gap-1.5 bg-white p-4 dark:bg-slate-950",
                      label === "Reels" &&
                        inferredReels > 0 &&
                        "bg-cyan-50/70 dark:bg-cyan-300/10",
                    )}
                  >
                    <span className="grid size-8 place-items-center rounded-lg bg-cyan-300/10 text-cyan-700 dark:text-cyan-100">
                      <Icon className="size-4" />
                    </span>
                    <span className="font-heading text-2xl font-semibold leading-none text-slate-950 dark:text-white">
                      {value}
                    </span>
                    <span className="text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                      {label}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-3 grid gap-3 md:grid-cols-2">
                <GuidanceBlock type="dos" items={dos} />
                <GuidanceBlock type="donts" items={donts} />
              </div>
            </section>

            <section className="mt-4 rounded-[1.25rem] bg-white px-6 py-5 shadow-[0_0_0_1px_rgba(15,23,42,0.1)] dark:bg-slate-950 dark:shadow-[0_0_0_1px_rgba(255,255,255,0.1)]">
              <h2 className="font-heading text-[1.15rem] font-semibold tracking-[-0.005em] text-slate-950 dark:text-white">
                Eligibility &amp; requirements
              </h2>
              <div className="mt-4 grid overflow-hidden rounded-xl bg-slate-200/80 dark:bg-white/10 md:grid-cols-2">
                <DetailSpec
                  label="Tier requirement"
                  value={
                    !serverCampaign.tierRequirement ||
                    serverCampaign.tierRequirement === "ANY"
                      ? "Any tier"
                      : formatEnumValue(serverCampaign.tierRequirement)
                  }
                />
                <DetailSpec
                  label="Followers"
                  value={
                    serverCampaign.minFollowers || serverCampaign.maxFollowers
                      ? `${serverCampaign.minFollowers ?? 0}-${serverCampaign.maxFollowers ?? "∞"}`
                      : "No minimum"
                  }
                  muted
                />
                <DetailSpec
                  label="Min engagement rate"
                  value={
                    serverCampaign.minEngagementRate
                      ? `${serverCampaign.minEngagementRate}%`
                      : "Not specified"
                  }
                  muted
                />
                <DetailSpec label="Required niches">
                  <div className="flex flex-wrap gap-1.5">
                    {serverCampaign.requiredNiches.length ? (
                      serverCampaign.requiredNiches.map((niche) => (
                        <TagChip
                          key={niche}
                          icon={<Tag className="size-3" />}
                        >
                          {formatEnumValue(niche)}
                        </TagChip>
                      ))
                    ) : (
                      <span className="text-sm text-slate-500 dark:text-slate-400">
                        Any
                      </span>
                    )}
                  </div>
                </DetailSpec>
                <DetailSpec
                  label="Required platforms"
                  value={
                    serverCampaign.targetPlatforms?.length
                      ? serverCampaign.targetPlatforms.map(formatEnumValue).join(", ")
                      : "Creator's choice"
                  }
                  muted
                />
                <DetailSpec
                  label="Required content types"
                  value={
                    serverCampaign.requiredContentTypes?.length
                      ? serverCampaign.requiredContentTypes
                          .map(formatEnumValue)
                          .join(", ")
                      : "Flexible"
                  }
                  muted
                />
                <DetailSpec
                  label="Required languages"
                  value={
                    serverCampaign.requiredLanguages?.length
                      ? serverCampaign.requiredLanguages.join(", ")
                      : "Any"
                  }
                  muted
                />
                <DetailSpec
                  label="Exclusivity"
                  value={
                    serverCampaign.exclusivityRequired
                      ? `Required (${serverCampaign.exclusivityDurationDays ?? 0} days)`
                      : "Not required"
                  }
                  muted
                />
              </div>
            </section>

            <section className="mt-4 rounded-[1.25rem] bg-white px-6 py-5 shadow-[0_0_0_1px_rgba(15,23,42,0.1)] dark:bg-slate-950 dark:shadow-[0_0_0_1px_rgba(255,255,255,0.1)]">
              <h2 className="font-heading text-[1.15rem] font-semibold tracking-[-0.005em] text-slate-950 dark:text-white">
                Timeline
              </h2>
              <div className="mt-4 grid overflow-hidden rounded-xl bg-slate-200/80 dark:bg-white/10 md:grid-cols-2">
                <DetailSpec
                  label="Application deadline"
                  value={formatDateTime(serverCampaign.applicationDeadline)}
                />
                <DetailSpec
                  label="Campaign starts"
                  value={
                    serverCampaign.campaignStartDate
                      ? formatDate(serverCampaign.campaignStartDate)
                      : "After acceptance"
                  }
                  muted
                />
                <DetailSpec
                  label="Campaign ends"
                  value={
                    serverCampaign.campaignEndDate
                      ? formatDate(serverCampaign.campaignEndDate)
                      : "TBD"
                  }
                  muted
                />
                <DetailSpec
                  label="Content delivery"
                  value={
                    serverCampaign.contentDeadline
                      ? formatDate(serverCampaign.contentDeadline)
                      : "TBD"
                  }
                  muted
                />
                <DetailSpec
                  label="Posted on"
                  value={formatDate(serverCampaign.createdAt)}
                  muted
                />
                <DetailSpec
                  label="Last updated"
                  value={formatDate(serverCampaign.updatedAt)}
                  muted
                />
              </div>
            </section>

            <section className="mt-4 rounded-[1.25rem] bg-white px-6 py-5 shadow-[0_0_0_1px_rgba(15,23,42,0.1)] dark:bg-slate-950 dark:shadow-[0_0_0_1px_rgba(255,255,255,0.1)]">
              <h2 className="font-heading text-[1.15rem] font-semibold tracking-[-0.005em] text-slate-950 dark:text-white">
                Compensation &amp; usage rights
              </h2>
              <div className="mt-4 grid overflow-hidden rounded-xl bg-slate-200/80 dark:bg-white/10 md:grid-cols-2">
                <DetailSpec label="Currency" value={serverCampaign.currency} />
                <DetailSpec label="Budget" value={formatBudget(serverCampaign)} muted />
                <DetailSpec
                  label="Payment method"
                  value={serverCampaign.paymentMethod || "Tierloom Wallet"}
                  muted
                />
                <DetailSpec
                  label="Usage rights"
                  value={serverCampaign.usageRights || "Standard creator license"}
                  muted
                />
              </div>
            </section>
          </div>

          <aside className="flex flex-col gap-4 lg:sticky lg:top-20">
            <section className="overflow-hidden rounded-[1.25rem] bg-white shadow-[0_0_0_1px_rgba(15,23,42,0.1)] dark:bg-slate-950 dark:shadow-[0_0_0_1px_rgba(255,255,255,0.1)]">
              <div className="h-1.5 bg-gradient-to-r from-orange-500 via-amber-500 to-red-500" />
              <div className="flex flex-col gap-3.5 px-5 py-5">
                <div className="flex items-center gap-3.5 border-b border-dashed border-slate-200 pb-3.5 dark:border-white/10">
                  <span className="font-heading text-5xl font-semibold leading-none tracking-[-0.02em] text-orange-700">
                    {daysRemaining}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-slate-950 dark:text-white">
                      days remaining
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      Apply by {formatDate(serverCampaign.applicationDeadline)}
                    </p>
                  </div>
                </div>

                <div className="flex items-baseline justify-between gap-3 text-sm">
                  <span className="text-slate-500 dark:text-slate-400">
                    Compensation
                  </span>
                  <span className="font-semibold text-slate-950 dark:text-white">
                    {formatBudget(serverCampaign)}
                  </span>
                </div>
                <div className="flex items-baseline justify-between gap-3 text-sm">
                  <span className="text-slate-500 dark:text-slate-400">
                    Deliverables
                  </span>
                  <span className="font-semibold text-slate-950 dark:text-white">
                    {inferredReels > 0
                      ? `${inferredReels} Reel${inferredReels === 1 ? "" : "s"}`
                      : `${totalDeliverables} items`}
                  </span>
                </div>
                <div className="flex items-baseline justify-between gap-3 text-sm">
                  <span className="text-slate-500 dark:text-slate-400">
                    Spots
                  </span>
                  <span className="font-mono font-semibold tabular-nums text-slate-950 dark:text-white">
                    {serverCampaign.acceptedCount} / {maxCreators}
                  </span>
                </div>

                <div className="rounded-xl bg-slate-100 px-3.5 py-3 dark:bg-white/[0.06]">
                  <div className="flex justify-between text-xs">
                    <span>Applicants</span>
                    <b className="font-heading">
                      {applicationCount} / {maxCreators}
                    </b>
                  </div>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
                    <div
                      className="h-full rounded-full bg-cyan-700"
                      style={{ width: `${applicantPercent}%` }}
                    />
                  </div>
                  <div className="mt-1.5 flex justify-between text-[0.7rem] text-slate-500 dark:text-slate-400">
                    <span>
                      {applicationCount ? "Applications open" : "Be the first to apply"}
                    </span>
                    <span>
                      {spotsOpen} spot{spotsOpen === 1 ? "" : "s"} open
                    </span>
                  </div>
                </div>

                {canSendInterest ? (
                  <button
                    type="button"
                    onClick={() => void handleSendInterest()}
                    disabled={hasSentInterest || isSendingInterest}
                    className={cn(
                      "inline-flex h-11 items-center justify-center gap-2 rounded-xl text-sm font-semibold text-white shadow-[0_10px_24px_rgba(8,145,178,0.2)] transition active:translate-y-px disabled:cursor-not-allowed disabled:opacity-70",
                      hasSentInterest
                        ? "bg-emerald-600"
                        : "bg-cyan-700 hover:bg-cyan-800",
                    )}
                  >
                    {hasSentInterest ? (
                      <>
                        <CheckCircle2 className="size-4" />
                        Interest sent
                      </>
                    ) : isSendingInterest ? (
                      "Sending interest..."
                    ) : (
                      <>
                        <Send className="size-4" />
                        Apply to campaign
                      </>
                    )}
                  </button>
                ) : null}

                {interestError ? (
                  <p className="rounded-xl border border-rose-200/70 bg-rose-50 px-3 py-2 text-xs leading-5 text-rose-700 dark:border-rose-300/16 dark:bg-rose-400/10 dark:text-rose-100">
                    {interestError}
                  </p>
                ) : hasSentInterest ? (
                  <p className="rounded-xl border border-emerald-200/70 bg-emerald-50 px-3 py-2 text-xs leading-5 text-emerald-700 dark:border-emerald-300/16 dark:bg-emerald-400/10 dark:text-emerald-100">
                    The brand has been notified and can review your profile from
                    this campaign.
                  </p>
                ) : null}

                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setSaved((current) => !current)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-2.5 py-1.5 text-[0.72rem] font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-950 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/[0.06] dark:hover:text-white"
                  >
                    <Bookmark className="size-3" />
                    {saved ? "Saved" : "Save"}
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleShare()}
                    className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-2.5 py-1.5 text-[0.72rem] font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-950 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/[0.06] dark:hover:text-white"
                  >
                    <Share2 className="size-3" />
                    Share
                  </button>
                  <a
                    href={`mailto:support@tierloom.com?subject=Report campaign ${encodeURIComponent(serverCampaign.slug)}`}
                    className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-2.5 py-1.5 text-[0.72rem] font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-950 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/[0.06] dark:hover:text-white"
                  >
                    <Flag className="size-3" />
                    Report
                  </a>
                </div>
              </div>
            </section>

            <section className="rounded-[1.25rem] bg-white px-5 py-5 shadow-[0_0_0_1px_rgba(15,23,42,0.1)] dark:bg-slate-950 dark:shadow-[0_0_0_1px_rgba(255,255,255,0.1)]">
              <h3 className="font-heading text-base font-semibold tracking-[-0.005em] text-slate-950 dark:text-white">
                Audience targeting
              </h3>
              <div className="mt-3 flex flex-col gap-3">
                <div className="flex items-start gap-2.5">
                  <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-slate-100 text-slate-500 dark:bg-white/[0.06] dark:text-slate-300">
                    <MapPin className="size-3.5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                      Countries
                    </p>
                    <div className="mt-1 flex flex-wrap gap-1.5">
                      {serverCampaign.targetCountries.length ? (
                        serverCampaign.targetCountries.map((country) => (
                          <TagChip
                            key={country}
                            tone="emerald"
                            icon={<MapPin className="size-3" />}
                          >
                            {country}
                          </TagChip>
                        ))
                      ) : (
                        <span className="text-sm font-medium text-slate-950 dark:text-white">
                          Global
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-slate-100 text-slate-500 dark:bg-white/[0.06] dark:text-slate-300">
                    <Users className="size-3.5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                      Age groups
                    </p>
                    <div className="mt-1 flex flex-wrap gap-1.5">
                      {serverCampaign.targetAgeGroups.length ? (
                        serverCampaign.targetAgeGroups.map((ageGroup) => (
                          <TagChip
                            key={ageGroup}
                            tone="amber"
                            icon={<Users className="size-3" />}
                          >
                            {getAgeLabel(ageGroup)}
                          </TagChip>
                        ))
                      ) : (
                        <span className="text-sm font-medium text-slate-950 dark:text-white">
                          All ages
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-slate-100 text-slate-500 dark:bg-white/[0.06] dark:text-slate-300">
                    <VenetianMask className="size-3.5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                      Gender
                    </p>
                    <p className="mt-0.5 text-sm font-medium text-slate-950 dark:text-white">
                      {serverCampaign.targetGenders.length
                        ? serverCampaign.targetGenders
                            .map(formatEnumValue)
                            .join(", ")
                        : "All genders"}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-slate-100 text-slate-500 dark:bg-white/[0.06] dark:text-slate-300">
                    <Briefcase className="size-3.5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                      Tier requirement
                    </p>
                    <p className="mt-0.5 text-sm font-medium text-slate-950 dark:text-white">
                      {!serverCampaign.tierRequirement ||
                      serverCampaign.tierRequirement === "ANY"
                        ? "All creator tiers welcome"
                        : formatEnumValue(serverCampaign.tierRequirement)}
                    </p>
                  </div>
                </div>
              </div>
            </section>

            <section className="rounded-[1.25rem] bg-white px-5 py-5 shadow-[0_0_0_1px_rgba(15,23,42,0.1)] dark:bg-slate-950 dark:shadow-[0_0_0_1px_rgba(255,255,255,0.1)]">
              <h3 className="font-heading text-base font-semibold tracking-[-0.005em] text-slate-950 dark:text-white">
                About the brand
              </h3>
              <div className="mt-3 flex items-center gap-3">
                <div className="grid size-13 shrink-0 place-items-center overflow-hidden rounded-xl bg-white font-heading font-semibold text-slate-950 shadow-[0_8px_24px_rgba(2,6,23,0.16),0_0_0_1px_rgba(15,23,42,0.1)]">
                  {serverCampaign.brandProfile?.logoUrl ? (
                    <img
                      src={serverCampaign.brandProfile.logoUrl}
                      alt=""
                      className="size-full object-cover"
                    />
                  ) : (
                    <span>{initials}</span>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-heading text-sm font-semibold leading-tight text-slate-950 dark:text-white">
                    {brandName}
                  </p>
                  <p className="mt-0.5 text-[0.72rem] text-slate-500 dark:text-slate-400">
                    Verified brand · 1 active campaign
                  </p>
                </div>
              </div>
              <Button
                asChild
                variant="ghost"
                className="mt-3 h-8 w-full rounded-full border border-slate-200 bg-white text-xs text-slate-950 hover:bg-slate-100 dark:border-white/10 dark:bg-white/[0.06] dark:text-white dark:hover:bg-white/[0.1]"
              >
                <Link href={`/b/${brandSlug}`}>
                  <ExternalLink className="size-3.5" />
                  View brand page
                </Link>
              </Button>
            </section>
          </aside>
        </div>
      </div>
    </main>
  );
}
