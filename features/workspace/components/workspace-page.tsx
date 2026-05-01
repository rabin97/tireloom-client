"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  startTransition,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  Building2,
  CheckCircle2,
  ChevronRight,
  CircleDollarSign,
  ExternalLink,
  FileText,
  MapPin,
  Pencil,
  Plus,
  Search,
  Target,
  Users,
  X,
  XCircle,
} from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { resolveCurrentUserSession } from "@/features/auth/client-session";
import type { AuthSession, CurrentUser } from "@/features/auth/types";
import {
  getOwnedWorkspace,
  getProductHomeHref,
  getWorkspaceContext,
  slugify,
} from "@/features/auth/utils";

// Workspace roles that may create, edit, and publish campaigns
const CAMPAIGN_WRITE_ROLES = ["OWNER", "ADMIN", "MANAGER"] as const;

function resolveWorkspaceRole(user: CurrentUser): string {
  if (user.ownedWorkspaces && user.ownedWorkspaces.length > 0) return "OWNER";
  if (user.systemRole === "BRAND" || user.systemRole === "AGENCY")
    return "OWNER";
  return "MEMBER";
}
import {
  mergeWorkspaceCampaigns,
  readStoredWorkspaceCampaigns,
  updateWorkspaceCampaignStatus,
} from "@/features/workspace/campaign-store";
import {
  createStoredAgencyBrand,
  mergeWorkspaceBrands,
  readStoredAgencyBrands,
  upsertStoredAgencyBrand,
  type AgencyBrandOnboardingInput,
  type StoredAgencyBrand,
} from "@/features/workspace/agency-brand-store";
import { onboardAgencyBrand } from "@/features/workspace/agency-brand-api";
import {
  buildWorkspaceExperience,
  type WorkspaceBrand,
  type WorkspaceCampaignRecord,
} from "@/features/workspace/data";
import { AgencyBrandOnboardingDialog } from "@/features/workspace/components/agency-brand-onboarding-dialog";
import { fromCampaignRecordToWorkspaceCampaign } from "@/features/workspace/campaign-api-mappers";
import {
  useAcceptCampaignApplicationMutation,
  useListCampaignApplicationsQuery,
  useListWorkspaceCampaignsQuery,
  usePublishCampaignMutation,
  useRejectCampaignApplicationMutation,
} from "@/redux/features/campaigns/campaignApi";
import type { CampaignApplicationRecord } from "@/redux/features/campaigns/campaignTypes";
import { cn } from "@/lib/utils";

type WorkspaceState =
  | { status: "loading" }
  | { status: "unauthenticated" }
  | { status: "creator-blocked" }
  | {
      status: "wrong-workspace";
      expectedHref: string;
      expectedSlug: string;
      workspaceName: string;
    }
  | { status: "error"; message: string }
  | { status: "ready"; session: AuthSession; user: CurrentUser };

type CampaignFilter = "ALL" | "Draft" | "Live";
type CampaignSort = "default" | "match" | "creators";
type BrandStatusFilter = "ACTIVE" | "ALL";

const toneColors = {
  cyan: "bg-cyan-400",
  amber: "bg-amber-400",
  emerald: "bg-emerald-400",
  violet: "bg-violet-400",
  rose: "bg-rose-400",
};

const toneBgSubtle = {
  cyan: "bg-cyan-50 dark:bg-cyan-950/30",
  amber: "bg-amber-50 dark:bg-amber-950/30",
  emerald: "bg-emerald-50 dark:bg-emerald-950/30",
  violet: "bg-violet-50 dark:bg-violet-950/30",
  rose: "bg-rose-50 dark:bg-rose-950/30",
};

const toneText = {
  cyan: "text-cyan-700 dark:text-cyan-200",
  amber: "text-amber-700 dark:text-amber-200",
  emerald: "text-emerald-700 dark:text-emerald-200",
  violet: "text-violet-700 dark:text-violet-200",
  rose: "text-rose-700 dark:text-rose-200",
};

const toneBadge = {
  cyan: "border-cyan-300/25 bg-cyan-300/12 text-cyan-700 dark:text-cyan-100",
  amber:
    "border-amber-300/30 bg-amber-300/14 text-amber-700 dark:text-amber-100",
  emerald:
    "border-emerald-300/25 bg-emerald-300/12 text-emerald-700 dark:text-emerald-100",
  violet:
    "border-violet-300/25 bg-violet-300/12 text-violet-700 dark:text-violet-100",
  rose: "border-rose-300/25 bg-rose-300/12 text-rose-700 dark:text-rose-100",
};

function getInitials(value: string) {
  return value
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

function resolveWorkspaceId(user: CurrentUser) {
  return (
    user.brandProfile?.workspaceId ||
    user.agencyProfile?.workspaceId ||
    getOwnedWorkspace(user, user.systemRole)?.id ||
    null
  );
}

function buildBrandsFromCampaigns(
  baseBrands: WorkspaceBrand[],
  campaigns: WorkspaceCampaignRecord[],
): WorkspaceBrand[] {
  const seen = new Set(baseBrands.map((brand) => brand.id));
  const nextBrands = [...baseBrands];

  for (const campaign of campaigns) {
    if (seen.has(campaign.brandId)) continue;

    const handle = slugify(campaign.brand) || campaign.brandId;
    nextBrands.push({
      id: campaign.brandId,
      name: campaign.brand,
      handle,
      category: "Brand",
      market: "Workspace campaign",
      summary: "Loaded from the live workspace campaign list.",
      tone: campaign.tone,
    });
    seen.add(campaign.brandId);
  }

  return nextBrands;
}

function getDeliverablesSummary(campaign: WorkspaceCampaignRecord) {
  const items: string[] = [];

  if (campaign.deliverables.reels) {
    items.push(
      `${campaign.deliverables.reels} reel${campaign.deliverables.reels > 1 ? "s" : ""}`,
    );
  }
  if (campaign.deliverables.stories) {
    items.push(
      `${campaign.deliverables.stories} stor${campaign.deliverables.stories > 1 ? "ies" : "y"}`,
    );
  }
  if (campaign.deliverables.posts) {
    items.push(
      `${campaign.deliverables.posts} post${campaign.deliverables.posts > 1 ? "s" : ""}`,
    );
  }
  if (campaign.deliverables.youtubeReviewSeconds) {
    items.push(`${campaign.deliverables.youtubeReviewSeconds}s YouTube`);
  }

  return items.length > 0 ? items.join(" • ") : "Custom deliverables";
}

function statusBadge(status: WorkspaceCampaignRecord["status"]) {
  return (
    <span
      className={cn(
        "rounded-full border px-2.5 py-0.5 text-[0.65rem] font-semibold uppercase tracking-[0.16em]",
        status === "Live"
          ? "border-emerald-300/25 bg-emerald-300/10 text-emerald-700 dark:text-emerald-100"
          : "border-slate-200/70 bg-white/80 text-slate-600 dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-200",
      )}
    >
      {status}
    </span>
  );
}

function WorkspaceAccessState({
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
      <div className="relative mx-auto flex min-h-screen w-full max-w-5xl items-center px-6 py-12 lg:px-8">
        <div className="w-full space-y-8 rounded-[2.2rem] border border-slate-200/70 bg-white/82 p-8 shadow-[0_30px_90px_rgba(2,6,23,0.18)] backdrop-blur-2xl dark:border-white/10 dark:bg-white/[0.04]">
          <div className="inline-flex rounded-full border border-cyan-300/18 bg-cyan-300/10 px-4 py-2 text-sm text-cyan-700 dark:text-cyan-50">
            {eyebrow}
          </div>
          <div className="space-y-4">
            <h1 className="font-heading max-w-3xl text-5xl font-semibold tracking-[-0.055em] text-slate-950 dark:text-white sm:text-6xl">
              {title}
            </h1>
            <p className="max-w-2xl text-lg leading-8 text-slate-600 dark:text-slate-300">
              {description}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">{actions}</div>
        </div>
      </div>
    </main>
  );
}

function WorkspaceCampaignCard({
  campaign,
  onClick,
}: {
  campaign: WorkspaceCampaignRecord;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="group h-full rounded-[1.55rem] border border-slate-200/70 bg-white/84 p-5 text-left shadow-sm transition-all hover:-translate-y-0.5 hover:border-slate-300 hover:bg-white hover:shadow-[0_18px_48px_rgba(15,23,42,0.08)] dark:border-white/10 dark:bg-white/[0.04] dark:hover:bg-white/[0.08]"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div
            className={cn("size-2.5 rounded-full", toneColors[campaign.tone])}
          />
          {statusBadge(campaign.status)}
          <span className="rounded-full border border-slate-200/70 bg-white/80 px-2.5 py-0.5 text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-slate-600 dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-300">
            {campaign.campaignType}
          </span>
          <span
            className={cn(
              "rounded-full border px-2.5 py-0.5 text-[0.65rem] font-semibold uppercase tracking-[0.16em]",
              toneBadge[campaign.tone],
            )}
          >
            {campaign.visibility}
          </span>
        </div>
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
          {campaign.updatedAt}
        </span>
      </div>

      <div className="mt-4">
        <h3 className="font-heading text-2xl font-semibold tracking-[-0.03em] text-slate-950 dark:text-white">
          {campaign.campaignName}
        </h3>
        <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
          {campaign.campaignNote}
        </p>
      </div>

      <div
        className={cn(
          "mt-5 rounded-[1.35rem] border border-transparent p-4",
          toneBgSubtle[campaign.tone],
        )}
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-slate-500">
              Deliverables
            </p>
            <p className="mt-1 text-sm font-medium text-slate-900 dark:text-white">
              {getDeliverablesSummary(campaign)}
            </p>
          </div>
          <div>
            <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-slate-500">
              Match score
            </p>
            <p
              className={cn(
                "mt-1 text-sm font-semibold",
                toneText[campaign.tone],
              )}
            >
              {campaign.matchScore}/100 fit
            </p>
          </div>
          <div>
            <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-slate-500">
              Creator targeting
            </p>
            <p className="mt-1 text-sm font-medium text-slate-900 dark:text-white">
              {campaign.influencerCount} creator
              {campaign.influencerCount === 1 ? "" : "s"}
              {campaign.minFollowers
                ? ` • ${campaign.minFollowers.toLocaleString()}+ followers`
                : ""}
            </p>
          </div>
          <div>
            <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-slate-500">
              Budget
            </p>
            <p className="mt-1 text-sm font-medium text-slate-900 dark:text-white">
              {campaign.campaignBudget || "Budget on request"}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        <div className="rounded-[1rem] border border-slate-200/70 bg-slate-50/80 p-3 dark:border-white/10 dark:bg-white/[0.05]">
          <div className="flex items-center gap-2 text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-slate-500">
            <MapPin className="size-3.5" />
            Location
          </div>
          <p className="mt-2 text-sm text-slate-900 dark:text-white">
            {campaign.influencerLocation || "Open nationwide"}
          </p>
        </div>
        <div className="rounded-[1rem] border border-slate-200/70 bg-slate-50/80 p-3 dark:border-white/10 dark:bg-white/[0.05]">
          <div className="flex items-center gap-2 text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-slate-500">
            <Target className="size-3.5" />
            Audience
          </div>
          <p className="mt-2 text-sm text-slate-900 dark:text-white">
            {campaign.ageGroup.min}-{campaign.ageGroup.max} years
            {campaign.niche ? ` • ${campaign.niche}` : ""}
          </p>
        </div>
        <div className="rounded-[1rem] border border-slate-200/70 bg-slate-50/80 p-3 dark:border-white/10 dark:bg-white/[0.05]">
          <div className="flex items-center gap-2 text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-slate-500">
            <CircleDollarSign className="size-3.5" />
            Timeline
          </div>
          <p className="mt-2 text-sm text-slate-900 dark:text-white">
            {campaign.applicationWindow}
          </p>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/70 pt-4 dark:border-white/10">
        <div className="flex flex-wrap gap-2 text-xs">
          {campaign.freeProduct ? (
            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-slate-700 dark:bg-white/10 dark:text-slate-200">
              Includes product pack
            </span>
          ) : null}
          {campaign.maxApplicants ? (
            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-slate-700 dark:bg-white/10 dark:text-slate-200">
              Max {campaign.maxApplicants} applicants
            </span>
          ) : null}
        </div>
        <span className="inline-flex items-center gap-1 text-sm font-medium text-slate-700 transition-colors group-hover:text-slate-950 dark:text-slate-200 dark:group-hover:text-white">
          Open preview
          <ChevronRight className="size-4" />
        </span>
      </div>
    </button>
  );
}

function CampaignBoard({
  campaigns,
  filter,
  sort,
  onFilterChange,
  onSortChange,
  onPreviewCampaign,
  emptyLabel,
  emptyDescription,
}: {
  campaigns: WorkspaceCampaignRecord[];
  filter: CampaignFilter;
  sort: CampaignSort;
  onFilterChange: (filter: CampaignFilter) => void;
  onSortChange: (sort: CampaignSort) => void;
  onPreviewCampaign: (campaignId: string) => void;
  emptyLabel: string;
  emptyDescription: string;
}) {
  return (
    <section className="flex flex-1 flex-col min-h-0">
      {/* Filters & Sort Controls */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-end pb-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="flex rounded-full border border-slate-200/70 bg-white/84 p-1 shadow-sm dark:border-white/10 dark:bg-white/[0.04]">
            {(["ALL", "Draft", "Live"] as const).map((value) => (
              <button
                key={value}
                onClick={() => onFilterChange(value)}
                className={cn(
                  "rounded-full px-4 py-1.5 text-xs font-semibold transition-all",
                  filter === value
                    ? "bg-slate-950 text-white dark:bg-white dark:text-slate-950"
                    : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white",
                )}
              >
                {value === "ALL" ? "All" : value}
              </button>
            ))}
          </div>

          <div className="flex rounded-full border border-slate-200/70 bg-white/84 p-1 shadow-sm dark:border-white/10 dark:bg-white/[0.04]">
            {[
              { id: "default", label: "Recent" },
              { id: "match", label: "Best match" },
              { id: "creators", label: "Creator count" },
            ].map((option) => (
              <button
                key={option.id}
                onClick={() => onSortChange(option.id as CampaignSort)}
                className={cn(
                  "rounded-full px-4 py-1.5 text-xs font-semibold transition-all",
                  sort === option.id
                    ? "bg-white text-slate-950 shadow-sm dark:bg-white/10 dark:text-white"
                    : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white",
                )}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Scrollable Cards Area - ONLY this part scrolls */}
      <div className="flex-1 min-h-0 overflow-auto pb-8 pr-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {campaigns.length > 0 ? (
          <div className="grid gap-4 xl:grid-cols-2">
            {campaigns.map((campaign) => (
              <WorkspaceCampaignCard
                key={campaign.id}
                campaign={campaign}
                onClick={() => onPreviewCampaign(campaign.id)}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-[1.6rem] border border-slate-200/70 bg-white/84 py-16 text-center shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04]">
            <FileText className="mx-auto size-8 text-slate-400/50" />
            <p className="mt-4 text-sm font-medium text-slate-900 dark:text-white">
              {emptyLabel}
            </p>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              {emptyDescription}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}

function formatCompactNumber(value?: number | string | null) {
  if (value === undefined || value === null) return "Not synced";
  const numeric = Number(value);
  if (!Number.isFinite(numeric) || numeric <= 0) return "Not synced";
  if (numeric >= 1_000_000)
    return `${(numeric / 1_000_000).toFixed(1).replace(".0", "")}M`;
  if (numeric >= 1_000) return `${Math.round(numeric / 1_000)}k`;
  return numeric.toLocaleString();
}

function formatApplicationDate(value: string) {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
  }).format(new Date(value));
}

function getApplicationCreatorName(application: CampaignApplicationRecord) {
  const { firstName, lastName, username } = application.creatorProfile.user;
  return `${firstName} ${lastName}`.trim() || `@${username}`;
}

function getApplicationStatusClasses(
  status: CampaignApplicationRecord["status"],
) {
  if (status === "ACCEPTED") {
    return "border-emerald-300/25 bg-emerald-300/10 text-emerald-700 dark:text-emerald-100";
  }

  if (status === "REJECTED") {
    return "border-rose-300/25 bg-rose-300/10 text-rose-700 dark:text-rose-100";
  }

  return "border-amber-300/25 bg-amber-300/10 text-amber-700 dark:text-amber-100";
}

function ApplicationCard({
  application,
  onReview,
  isReviewing,
}: {
  application: CampaignApplicationRecord;
  onReview: (
    application: CampaignApplicationRecord,
    action: "accept" | "decline",
  ) => void;
  isReviewing: boolean;
}) {
  const creator = application.creatorProfile;
  const user = creator.user;
  const displayName = getApplicationCreatorName(application);
  const location = [creator.city, creator.country || user.country]
    .filter(Boolean)
    .join(", ");
  const primarySocial = creator.socialProfiles[0];
  const canReview =
    application.status === "PENDING" || application.status === "SHORTLISTED";

  return (
    <article className="rounded-[1.15rem] border border-slate-200/70 bg-white/84 p-3 shadow-sm dark:border-white/10 dark:bg-white/[0.04]">
      <Link
        href={`/u/${user.username}`}
        className="block rounded-xl p-1 transition hover:bg-slate-50 dark:hover:bg-white/[0.05]"
      >
        <div className="flex gap-3">
          <Avatar className="size-11 border border-slate-200/70 bg-white text-slate-950 dark:border-white/10 dark:bg-white/[0.08] dark:text-white">
            <AvatarFallback className="text-sm font-semibold">
              {getInitials(displayName)}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h4 className="truncate text-sm font-semibold text-slate-950 dark:text-white">
                {displayName}
              </h4>
              <span
                className={cn(
                  "rounded-full border px-2 py-0.5 text-[0.62rem] font-semibold uppercase tracking-[0.14em]",
                  getApplicationStatusClasses(application.status),
                )}
              >
                {application.status.toLowerCase()}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              @{user.username} • sent{" "}
              {formatApplicationDate(application.createdAt)}
            </p>
            <p className="mt-2 line-clamp-2 text-sm leading-5 text-slate-600 dark:text-slate-300">
              {creator.headline ||
                creator.tagline ||
                creator.bio ||
                "Creator profile is ready for review."}
            </p>
          </div>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
          <span className="rounded-lg bg-slate-100 px-2.5 py-2 text-slate-700 dark:bg-white/[0.07] dark:text-slate-200">
            {creator.careerTier.toLowerCase()} tier
          </span>
          <span className="rounded-lg bg-slate-100 px-2.5 py-2 text-slate-700 dark:bg-white/[0.07] dark:text-slate-200">
            {formatCompactNumber(creator.totalFollowers)} followers
          </span>
          <span className="rounded-lg bg-slate-100 px-2.5 py-2 text-slate-700 dark:bg-white/[0.07] dark:text-slate-200">
            {primarySocial?.platform?.toLowerCase() ??
              creator.primaryPlatform?.toLowerCase() ??
              "platform"}
          </span>
          <span className="rounded-lg bg-slate-100 px-2.5 py-2 text-slate-700 dark:bg-white/[0.07] dark:text-slate-200">
            {location || "Location open"}
          </span>
        </div>
      </Link>

      {canReview ? (
        <div className="mt-3 grid grid-cols-2 gap-2">
          <Button
            type="button"
            className="h-8 rounded-full bg-emerald-600 text-xs text-white hover:bg-emerald-700"
            onClick={() => onReview(application, "accept")}
            disabled={isReviewing}
          >
            <CheckCircle2 className="size-3.5" />
            Accept
          </Button>
          <Button
            type="button"
            variant="outline"
            className="h-8 rounded-full border-rose-200 text-xs text-rose-700 hover:bg-rose-50 dark:border-rose-300/20 dark:text-rose-100 dark:hover:bg-rose-400/10"
            onClick={() => onReview(application, "decline")}
            disabled={isReviewing}
          >
            <XCircle className="size-3.5" />
            Decline
          </Button>
        </div>
      ) : null}
    </article>
  );
}

function CampaignDetailPanel({
  campaign,
  onClose,
  slug,
  onLaunch,
  canWrite,
  isLaunching,
}: {
  campaign: WorkspaceCampaignRecord | null;
  onClose: () => void;
  slug: string;
  onLaunch: (campaignId: string) => Promise<void>;
  canWrite: boolean;
  isLaunching: boolean;
}) {
  const campaignId = campaign?.id ?? "";
  const [pendingReview, setPendingReview] = useState<{
    application: CampaignApplicationRecord;
    action: "accept" | "decline";
  } | null>(null);
  const [reviewError, setReviewError] = useState<string | null>(null);
  const { data: applications = [], isLoading: isApplicationsLoading } =
    useListCampaignApplicationsQuery(campaignId, {
      skip: !campaignId || !canWrite,
    });
  const [acceptApplication, { isLoading: isAcceptingApplication }] =
    useAcceptCampaignApplicationMutation();
  const [rejectApplication, { isLoading: isRejectingApplication }] =
    useRejectCampaignApplicationMutation();
  const isReviewingApplication =
    isAcceptingApplication || isRejectingApplication;

  async function handleConfirmReview() {
    if (!pendingReview || !campaign) return;

    setReviewError(null);

    try {
      if (pendingReview.action === "accept") {
        await acceptApplication({
          campaignId: campaign.id,
          applicationId: pendingReview.application.id,
        }).unwrap();
      } else {
        await rejectApplication({
          campaignId: campaign.id,
          applicationId: pendingReview.application.id,
        }).unwrap();
      }

      setPendingReview(null);
    } catch (error) {
      setReviewError(
        (error as { data?: { message?: string } })?.data?.message ??
          "We could not update this creator interest right now.",
      );
    }
  }

  if (!campaign) return null;

  return (
    <>
      <div
        className="fixed inset-0 z-40 bg-slate-950/20 backdrop-blur-sm transition-opacity dark:bg-slate-950/40"
        onClick={onClose}
      />
      <div className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col overflow-hidden border-l border-slate-200 bg-white shadow-2xl transition-transform dark:border-white/10 dark:bg-slate-950 sm:max-w-lg">
        <div className="flex items-center justify-between border-b border-slate-200/70 p-5 dark:border-white/10">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="rounded-full hover:bg-slate-100 dark:hover:bg-white/10"
            >
              <X className="size-4" />
            </Button>
            <span className="text-sm font-semibold text-slate-600 dark:text-slate-300">
              Campaign preview
            </span>
          </div>
          <div className="flex items-center gap-2">
            {canWrite ? (
              <Button
                asChild
                variant="outline"
                className="h-8 rounded-full px-3 text-xs"
              >
                <Link href={`/workspace/${slug}/campaigns/${campaign.id}/edit`}>
                  <Pencil className="mr-1.5 size-3" />
                  Edit
                </Link>
              </Button>
            ) : null}
            {canWrite && campaign.status === "Draft" ? (
              <Button
                className="h-8 rounded-full bg-slate-950 px-3 text-xs text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-200"
                onClick={async () => {
                  await onLaunch(campaign.id);
                  onClose();
                }}
                disabled={isLaunching}
              >
                {isLaunching ? "Launching..." : "Launch"}
              </Button>
            ) : null}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          <div className="space-y-6">
            <div>
              <div className="mb-3 flex flex-wrap gap-2">
                {statusBadge(campaign.status)}
                <span
                  className={cn(
                    "rounded-full border px-2.5 py-0.5 text-[0.65rem] font-semibold uppercase tracking-[0.16em]",
                    toneBadge[campaign.tone],
                  )}
                >
                  {campaign.visibility}
                </span>
              </div>
              <h2 className="font-heading text-3xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
                {campaign.campaignName}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {campaign.campaignNote}
              </p>
            </div>

            <div className={cn("rounded-2xl p-4", toneBgSubtle[campaign.tone])}>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-slate-500">
                    Deliverables
                  </p>
                  <p className="mt-1 text-sm font-medium text-slate-900 dark:text-white">
                    {getDeliverablesSummary(campaign)}
                  </p>
                </div>
                <div>
                  <p className="text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-slate-500">
                    Match score
                  </p>
                  <p
                    className={cn(
                      "mt-1 text-lg font-bold",
                      toneText[campaign.tone],
                    )}
                  >
                    {campaign.matchScore}
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-y-5">
              <div>
                <div className="flex items-center gap-1.5 text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-slate-500">
                  <MapPin className="size-3" /> Location
                </div>
                <p className="mt-1.5 text-sm text-slate-900 dark:text-white">
                  {campaign.influencerLocation || "Open nationwide"}
                </p>
              </div>
              <div>
                <div className="flex items-center gap-1.5 text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-slate-500">
                  <Target className="size-3" /> Age group
                </div>
                <p className="mt-1.5 text-sm text-slate-900 dark:text-white">
                  {campaign.ageGroup.min}-{campaign.ageGroup.max} years
                </p>
              </div>
              <div>
                <div className="flex items-center gap-1.5 text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-slate-500">
                  <CircleDollarSign className="size-3" /> Budget
                </div>
                <p className="mt-1.5 text-sm text-slate-900 dark:text-white">
                  {campaign.campaignBudget || "On request"}
                </p>
              </div>
              <div>
                <div className="flex items-center gap-1.5 text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-slate-500">
                  <Users className="size-3" /> Creators
                </div>
                <p className="mt-1.5 text-sm text-slate-900 dark:text-white">
                  {campaign.influencerCount} needed
                </p>
              </div>
            </div>

            {canWrite ? (
              <div className="border-t border-slate-200/70 pt-5 dark:border-white/10">
                <div className="mb-3 flex items-center justify-between gap-3">
                  <div>
                    <h4 className="text-sm font-semibold text-slate-950 dark:text-white">
                      Creator interest
                    </h4>
                    <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
                      Review creators who sent interest for this campaign.
                    </p>
                  </div>
                  <span className="rounded-full border border-slate-200/70 bg-white px-2.5 py-1 text-xs font-semibold text-slate-600 dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-200">
                    {applications.length}
                  </span>
                </div>

                {reviewError ? (
                  <p className="mb-3 rounded-xl border border-rose-200/70 bg-rose-50 px-3 py-2 text-xs leading-5 text-rose-700 dark:border-rose-300/16 dark:bg-rose-400/10 dark:text-rose-100">
                    {reviewError}
                  </p>
                ) : null}

                {isApplicationsLoading ? (
                  <div className="rounded-[1.15rem] border border-slate-200/70 bg-slate-50/80 p-4 text-sm text-slate-500 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300">
                    Loading creator interest...
                  </div>
                ) : applications.length ? (
                  <div className="space-y-3">
                    {applications.map((application) => (
                      <ApplicationCard
                        key={application.id}
                        application={application}
                        onReview={(nextApplication, action) => {
                          setReviewError(null);
                          setPendingReview({
                            application: nextApplication,
                            action,
                          });
                        }}
                        isReviewing={isReviewingApplication}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="rounded-[1.15rem] border border-dashed border-slate-200/80 bg-slate-50/70 p-4 text-sm leading-6 text-slate-500 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-300">
                    No creators have sent interest yet. New interest will appear
                    here with profile links and review actions.
                  </div>
                )}
              </div>
            ) : null}

            <div className="border-t border-slate-200/70 pt-5 dark:border-white/10">
              <h4 className="mb-3 text-sm font-semibold text-slate-950 dark:text-white">
                Do&apos;s and don&apos;ts
              </h4>
              <div className="space-y-4">
                <div>
                  <p className="mb-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                    Do&apos;s
                  </p>
                  <ul className="space-y-1.5 text-sm text-slate-600 dark:text-slate-300">
                    {campaign.dos.map((item) => (
                      <li key={item} className="flex gap-2">
                        <span className="text-emerald-500">•</span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="mb-2 text-xs font-semibold text-rose-600 dark:text-rose-400">
                    Don&apos;ts
                  </p>
                  <ul className="space-y-1.5 text-sm text-slate-600 dark:text-slate-300">
                    {campaign.donts.map((item) => (
                      <li key={item} className="flex gap-2">
                        <span className="text-rose-500">•</span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            {campaign.freeProduct ? (
              <div className="border-t border-slate-200/70 pt-5 dark:border-white/10">
                <h4 className="mb-3 text-sm font-semibold text-slate-950 dark:text-white">
                  Free product
                </h4>
                <div className="rounded-xl border border-slate-200 p-4 dark:border-white/10">
                  <p className="font-medium text-slate-900 dark:text-white">
                    {campaign.freeProduct.name}
                  </p>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                    {campaign.freeProduct.description}
                  </p>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>

      <Dialog
        open={Boolean(pendingReview)}
        onOpenChange={(open) => {
          if (!open && !isReviewingApplication) {
            setPendingReview(null);
            setReviewError(null);
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {pendingReview?.action === "accept"
                ? "Accept this creator?"
                : "Decline this creator?"}
            </DialogTitle>
            <DialogDescription>
              {pendingReview ? (
                <>
                  You are about to {pendingReview.action}{" "}
                  {getApplicationCreatorName(pendingReview.application)} for
                  this campaign. This will update the campaign application and
                  notify the creator.
                </>
              ) : null}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              className="rounded-full"
              onClick={() => {
                setPendingReview(null);
                setReviewError(null);
              }}
              disabled={isReviewingApplication}
            >
              Cancel
            </Button>
            <Button
              type="button"
              className={cn(
                "rounded-full text-white",
                pendingReview?.action === "accept"
                  ? "bg-emerald-600 hover:bg-emerald-700"
                  : "bg-rose-600 hover:bg-rose-700",
              )}
              onClick={() => void handleConfirmReview()}
              disabled={isReviewingApplication}
            >
              {isReviewingApplication
                ? "Updating..."
                : pendingReview?.action === "accept"
                  ? "Accept creator"
                  : "Decline creator"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

function WorkspaceReadyView({
  user,
  slug,
  accessToken,
}: {
  user: CurrentUser;
  slug: string;
  accessToken: string;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const experience = useMemo(() => buildWorkspaceExperience(user), [user]);
  const isAgency = experience.canManageMultipleBrands;
  const [filter, setFilter] = useState<CampaignFilter>("ALL");
  const [sort, setSort] = useState<CampaignSort>("default");
  const [brandSearch, setBrandSearch] = useState("");
  const [brandStatusFilter, setBrandStatusFilter] =
    useState<BrandStatusFilter>("ACTIVE");
  const [previewCampaignId, setPreviewCampaignId] = useState<string | null>(
    null,
  );
  const [managedBrands, setManagedBrands] = useState<StoredAgencyBrand[]>(
    () => (user.systemRole === "AGENCY" ? readStoredAgencyBrands(slug) : []),
  );
  const [isBrandDialogOpen, setIsBrandDialogOpen] = useState(false);
  const [storedCampaigns, setStoredCampaigns] = useState<
    WorkspaceCampaignRecord[]
  >(() => readStoredWorkspaceCampaigns(slug));
  const workspaceId = useMemo(() => resolveWorkspaceId(user), [user]);

  const { data: serverCampaigns = [], isLoading: isCampaignsLoading } =
    useListWorkspaceCampaignsQuery(
      { workspaceId: workspaceId ?? "" },
      { skip: !workspaceId },
    );

  const [publishCampaign, { isLoading: isPublishingCampaign }] =
    usePublishCampaignMutation();

  // Phase 6: resolve workspace role and derive write capability
  const workspaceRole = resolveWorkspaceRole(user);
  const canWrite = CAMPAIGN_WRITE_ROLES.includes(
    workspaceRole as (typeof CAMPAIGN_WRITE_ROLES)[number],
  );

  const mappedServerCampaigns = useMemo(
    () => serverCampaigns.map(fromCampaignRecordToWorkspaceCampaign),
    [serverCampaigns],
  );

  const baseBrands = useMemo(
    () =>
      isAgency
        ? mergeWorkspaceBrands(experience.brands, managedBrands)
        : experience.brands,
    [experience.brands, isAgency, managedBrands],
  );

  const brands = useMemo(
    () => buildBrandsFromCampaigns(baseBrands, mappedServerCampaigns),
    [baseBrands, mappedServerCampaigns],
  );

  const [selectedBrandId, setSelectedBrandId] = useState<string>(() => {
    const requestedBrand = searchParams.get("brandId");
    return requestedBrand && brands.some((brand) => brand.id === requestedBrand)
      ? requestedBrand
      : (brands[0]?.id ?? "");
  });

  const campaigns = useMemo(() => {
    return mergeWorkspaceCampaigns(mappedServerCampaigns, storedCampaigns);
  }, [mappedServerCampaigns, storedCampaigns]);

  const requestedBrandId = searchParams.get("brandId");
  const activeBrandId = useMemo(() => {
    if (requestedBrandId && brands.some((brand) => brand.id === requestedBrandId)) {
      return requestedBrandId;
    }

    if (selectedBrandId && brands.some((brand) => brand.id === selectedBrandId)) {
      return selectedBrandId;
    }

    return brands[0]?.id ?? "";
  }, [brands, requestedBrandId, selectedBrandId]);

  const activeBrand =
    brands.find((brand) => brand.id === activeBrandId) ?? brands[0] ?? null;

  const visibleBrands = useMemo(() => {
    const normalizedSearch = brandSearch.trim().toLowerCase();

    return brands.filter((brand) => {
      const matchesStatus =
        brandStatusFilter === "ALL" || (brand.status ?? "ACTIVE") === "ACTIVE";
      const matchesSearch =
        !normalizedSearch ||
        brand.name.toLowerCase().includes(normalizedSearch) ||
        brand.category.toLowerCase().includes(normalizedSearch) ||
        brand.market.toLowerCase().includes(normalizedSearch);

      return matchesStatus && matchesSearch;
    });
  }, [brandSearch, brandStatusFilter, brands]);

  const brandCampaigns = useMemo(() => {
    if (!activeBrand) return [];
    return campaigns.filter((campaign) => campaign.brandId === activeBrand.id);
  }, [activeBrand, campaigns]);

  const visibleCampaigns = useMemo(() => {
    const filtered = brandCampaigns.filter((campaign) =>
      filter === "ALL" ? true : campaign.status === filter,
    );

    if (sort === "match") {
      return [...filtered].sort(
        (left, right) => right.matchScore - left.matchScore,
      );
    }

    if (sort === "creators") {
      return [...filtered].sort(
        (left, right) => right.influencerCount - left.influencerCount,
      );
    }

    return filtered;
  }, [brandCampaigns, filter, sort]);

  const previewCampaign =
    campaigns.find((campaign) => campaign.id === previewCampaignId) ?? null;

  const campaignSectionTitle = isAgency
    ? `${activeBrand?.name ?? "Brand"} campaign board`
    : "Campaign board";

  const campaignSectionDescription = isAgency
    ? "Use the active brand view to sort by match or creator volume, then open the fuller campaign cards for quick reviews."
    : "Browse richer campaign cards with better summaries, clearer targeting details, and faster scanability for internal review.";

  function handleBrandChange(brandId: string) {
    setSelectedBrandId(brandId);
    setPreviewCampaignId(null);
    startTransition(() => {
      router.replace(`/workspace/${slug}?brandId=${brandId}`, {
        scroll: false,
      });
    });
  }

  async function handleAgencyBrandCreated(input: AgencyBrandOnboardingInput) {
    const relation = await onboardAgencyBrand(accessToken, input);
    const brand: StoredAgencyBrand = {
      ...createStoredAgencyBrand(input, brands),
      id: relation.brandProfile.id,
      name: relation.brandProfile.companyName,
    };
    const nextBrands = upsertStoredAgencyBrand(slug, brand);
    setManagedBrands(nextBrands);
    setSelectedBrandId(brand.id);
    setPreviewCampaignId(null);
    setFilter("ALL");
    setSort("default");
    startTransition(() => {
      router.replace(`/workspace/${slug}?brandId=${brand.id}`, {
        scroll: false,
      });
    });

    return brand;
  }

  async function handleLaunch(campaignId: string) {
    const storedCampaign = readStoredWorkspaceCampaigns(slug).find(
      (campaign) => campaign.id === campaignId,
    );

    if (storedCampaign) {
      updateWorkspaceCampaignStatus(slug, storedCampaign, "Live");
      setStoredCampaigns(readStoredWorkspaceCampaigns(slug));
      return;
    }

    await publishCampaign(campaignId).unwrap();
  }

  return (
    <main className="app-shell  bg-slate-50/50 dark:bg-transparent">
      <div className="app-shell-overlay" />
      <div className="app-shell-grid" />

      {/* Main Layout - Full height, no outer scroll */}
      <div className="relative mx-auto flex h-[calc(100vh-6rem)] w-full max-w-[1480px] gap-6 px-4 pt-6 sm:px-6 lg:px-8 overflow-hidden">
        {/* Sidebar */}
        <aside className="hidden w-72 shrink-0 xl:block">
          <div className="sticky top-24 flex flex-col gap-4 h-[calc(100vh-6rem)] overflow-hidden">
            {/* Section 1: Agency info */}
            <section className="rounded-[1.75rem] border border-slate-200/70 bg-white/84 p-5 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04]">
              <div className="flex items-center gap-3">
                <Avatar className="size-11 border border-slate-200/70 bg-white/90 text-slate-950 dark:border-white/10 dark:bg-white/[0.08] dark:text-white">
                  <AvatarFallback className="text-sm font-semibold">
                    {getInitials(experience.workspaceName)}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <p className="font-heading truncate text-lg font-semibold tracking-[-0.02em] text-slate-950 dark:text-white">
                    {experience.workspaceName}
                  </p>
                  <span className="mt-1 inline-block rounded-full border border-cyan-300/20 bg-cyan-300/10 px-2 py-0.5 text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-cyan-700 dark:text-cyan-100">
                    {experience.roleLabel}
                  </span>
                </div>
              </div>
              <p className="mt-3 text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-slate-400">
                {isAgency ? "Agency" : "Brand"} workspace
              </p>
            </section>

            {/* Section 2: Brands */}
            <section className="flex-1 overflow-hidden rounded-[1.75rem] border border-slate-200/70 bg-white/84 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04]">
              <div className="flex items-center justify-between gap-3 px-4 pb-2 pt-4">
                <div>
                  <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-slate-500">
                    Brands
                  </p>
                  {isAgency ? (
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      {visibleBrands.length} of {brands.length} visible
                    </p>
                  ) : null}
                </div>
                {isAgency && canWrite ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    title="Add brand"
                    aria-label="Add brand"
                    className="rounded-full border border-slate-200/70 bg-white/80 text-slate-700 hover:bg-white dark:border-white/10 dark:bg-white/[0.05] dark:text-white"
                    onClick={() => setIsBrandDialogOpen(true)}
                  >
                    <Plus className="size-4" />
                  </Button>
                ) : null}
              </div>
              <div className="space-y-2 px-3 pb-3">
                <label className="flex h-10 items-center gap-2 rounded-full border border-slate-200/70 bg-white/84 px-3 text-slate-500 shadow-sm dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-300">
                  <Search className="size-4" />
                  <input
                    value={brandSearch}
                    onChange={(event) => setBrandSearch(event.target.value)}
                    placeholder="Search brands"
                    className="min-w-0 flex-1 bg-transparent text-sm font-medium text-slate-900 outline-none placeholder:text-slate-400 dark:text-white"
                  />
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(["ACTIVE", "ALL"] as const).map((value) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setBrandStatusFilter(value)}
                      className={cn(
                        "rounded-full border px-3 py-1.5 text-xs font-semibold transition",
                        brandStatusFilter === value
                          ? "border-slate-950 bg-slate-950 text-white dark:border-white dark:bg-white dark:text-slate-950"
                          : "border-slate-200/70 bg-white/84 text-slate-600 hover:bg-white dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300",
                      )}
                    >
                      {value === "ACTIVE" ? "Active" : "All"}
                    </button>
                  ))}
                </div>
              </div>
              <div className="px-3 pb-4 overflow-auto h-full [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                <div className="space-y-2">
                  {visibleBrands.length ? (
                    visibleBrands.map((brand) => {
                    const brandCampaignCount = campaigns.filter(
                      (c) => c.brandId === brand.id,
                    ).length;

                    return (
                      <div
                        key={brand.id}
                        className={cn(
                          "relative flex w-full items-stretch gap-2 rounded-[1.1rem] border p-2.5 text-left transition-all",
                          activeBrandId === brand.id
                            ? "border-slate-200/80 bg-white shadow-sm ring-1 ring-slate-200/50 dark:border-white/10 dark:bg-white/[0.08] dark:ring-white/10"
                            : "border-transparent bg-transparent hover:bg-slate-100/80 dark:hover:bg-white/[0.04]",
                        )}
                      >
                        <button
                          type="button"
                          onClick={() => handleBrandChange(brand.id)}
                          className="min-w-0 flex-1 p-1 text-left"
                        >
                          <div className="flex items-center gap-2.5">
                            <div
                              className={cn(
                                "size-2.5 shrink-0 rounded-full",
                                toneColors[brand.tone],
                              )}
                            />
                            <p
                              className={cn(
                                "truncate text-sm font-semibold",
                                activeBrandId === brand.id
                                  ? "text-slate-900 dark:text-white"
                                  : "text-slate-600 dark:text-slate-300",
                              )}
                            >
                              {brand.name}
                            </p>
                          </div>
                          <p
                            className={cn(
                              "mt-1.5 line-clamp-2 text-xs leading-5",
                              activeBrandId === brand.id
                                ? "text-slate-600 dark:text-slate-300"
                                : "text-slate-500 dark:text-slate-400",
                            )}
                          >
                            {brand.summary}
                          </p>
                          <p
                            className={cn(
                              "mt-2 text-[0.68rem] font-semibold uppercase tracking-[0.16em]",
                              activeBrandId === brand.id
                                ? "text-slate-500 dark:text-slate-400"
                                : "text-slate-400 dark:text-slate-500",
                            )}
                          >
                            {brandCampaignCount} campaign
                            {brandCampaignCount === 1 ? "" : "s"}
                          </p>
                        </button>
                        <Link
                          href={`/workspace/${slug}/brands/${brand.id}`}
                          title={`Open ${brand.name} details`}
                          aria-label={`Open ${brand.name} details`}
                          className="flex w-9 shrink-0 items-center justify-center rounded-full text-slate-400 transition hover:bg-white hover:text-slate-950 dark:hover:bg-white/[0.08] dark:hover:text-white"
                        >
                          <ExternalLink className="size-3.5" />
                        </Link>
                      </div>
                    );
                  })
                  ) : (
                    <div className="rounded-[1.1rem] border border-dashed border-slate-200/80 bg-slate-50/80 p-4 text-sm leading-6 text-slate-500 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-300">
                      No brands match this view.
                    </div>
                  )}
                </div>
              </div>
            </section>
          </div>
        </aside>

        {/* Main Content Area */}
        <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
          {/* Mobile header */}
          <section className="xl:hidden rounded-[1.7rem] border border-slate-200/70 bg-white/84 p-4 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04]">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="font-heading text-xl font-semibold tracking-[-0.02em] text-slate-950 dark:text-white">
                  {experience.workspaceName}
                </p>
                <p className="mt-0.5 text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-slate-500">
                  {experience.roleLabel}
                </p>
              </div>
              <Avatar className="size-10 border border-slate-200/70 bg-white/90 text-slate-950 dark:border-white/10 dark:bg-white/[0.08] dark:text-white">
                <AvatarFallback className="text-sm font-semibold">
                  {getInitials(experience.workspaceName)}
                </AvatarFallback>
              </Avatar>
            </div>
            {(brands.length > 1 || (isAgency && canWrite)) && (
              <div className="mt-3 overflow-x-auto">
                <div className="flex gap-2 pb-1">
                  {brands.map((brand) => (
                    <button
                      key={brand.id}
                      onClick={() => handleBrandChange(brand.id)}
                      className={cn(
                        "shrink-0 rounded-full border px-3 py-1.5 text-xs font-semibold transition-all",
                        activeBrandId === brand.id
                          ? "border-slate-950 bg-slate-950 text-white dark:border-white dark:bg-white dark:text-slate-950"
                          : "border-slate-200/70 bg-white text-slate-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300",
                      )}
                    >
                      {brand.name}
                    </button>
                  ))}
                  {isAgency && canWrite ? (
                    <button
                      type="button"
                      onClick={() => setIsBrandDialogOpen(true)}
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-dashed border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-white/15 dark:bg-white/[0.04] dark:text-slate-200 dark:hover:bg-white/[0.08]"
                    >
                      <Plus className="size-3.5" />
                      Add brand
                    </button>
                  ) : null}
                </div>
              </div>
            )}
          </section>

          {/* Workspace Action Bar */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between py-6">
            <div>
              <h1 className="font-heading text-3xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
                {campaignSectionTitle}
              </h1>
              <p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-300">
                {isCampaignsLoading
                  ? "Loading live campaigns from the workspace..."
                  : campaignSectionDescription}
              </p>
            </div>
            <div className="flex shrink-0 gap-2">
              {activeBrand ? (
                <Button
                  asChild
                  variant="outline"
                  className="rounded-full border-slate-200/70 bg-white/84 text-slate-950 hover:bg-white dark:border-white/10 dark:bg-white/[0.05] dark:text-white dark:hover:bg-white/[0.1]"
                >
                  <Link href={`/workspace/${slug}/brands/${activeBrand.id}`}>
                    <ExternalLink className="size-4" />
                    Manage brand
                  </Link>
                </Button>
              ) : null}
              <Button
                asChild
                variant="ghost"
                className="rounded-full border border-slate-200/70 bg-white/84 text-slate-950 hover:bg-white dark:border-white/10 dark:bg-white/[0.05] dark:text-white dark:hover:bg-white/[0.1]"
              >
                <Link href={getProductHomeHref()}>Back to Discover</Link>
              </Button>
              {isAgency && canWrite ? (
                <Button
                  type="button"
                  variant="outline"
                  className="rounded-full border-slate-200/70 bg-white/84 text-slate-950 hover:bg-white dark:border-white/10 dark:bg-white/[0.05] dark:text-white dark:hover:bg-white/[0.1]"
                  onClick={() => setIsBrandDialogOpen(true)}
                >
                  <Building2 className="size-4" />
                  Add brand
                </Button>
              ) : null}
              {canWrite ? (
                <Button
                  asChild
                  className="rounded-full bg-slate-950 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950"
                >
                  <Link
                    href={`/workspace/${slug}/campaigns/new${activeBrand ? `?brandId=${activeBrand.id}` : ""}`}
                  >
                    Create campaign
                  </Link>
                </Button>
              ) : null}
            </div>
          </div>

          {/* Campaign Board - Now properly scrollable */}
          <CampaignBoard
            campaigns={visibleCampaigns}
            filter={filter}
            sort={sort}
            onFilterChange={setFilter}
            onSortChange={setSort}
            onPreviewCampaign={setPreviewCampaignId}
            emptyLabel={
              isCampaignsLoading
                ? "Loading campaigns..."
                : "No campaigns match this filter"
            }
            emptyDescription={
              isCampaignsLoading
                ? "We are pulling the latest campaigns from the server."
                : "Try a different filter or create a new campaign for this brand."
            }
          />
        </div>
      </div>

      <CampaignDetailPanel
        campaign={previewCampaign}
        slug={slug}
        onClose={() => setPreviewCampaignId(null)}
        onLaunch={handleLaunch}
        canWrite={canWrite}
        isLaunching={isPublishingCampaign}
      />
      {isAgency ? (
        <AgencyBrandOnboardingDialog
          open={isBrandDialogOpen}
          onOpenChange={setIsBrandDialogOpen}
          workspaceSlug={slug}
          existingBrands={brands}
          onBrandCreated={handleAgencyBrandCreated}
        />
      ) : null}
    </main>
  );
}

export function WorkspacePage({ slug }: { slug: string }) {
  const router = useRouter();
  const [state, setState] = useState<WorkspaceState>({ status: "loading" });

  useEffect(() => {
    let active = true;

    async function bootstrap() {
      try {
        const resolved = await resolveCurrentUserSession();

        if (!resolved) {
          if (active) setState({ status: "unauthenticated" });
          return;
        }

        if (resolved.user.systemRole === "CREATOR") {
          if (active) setState({ status: "creator-blocked" });
          startTransition(() => {
            router.replace(getProductHomeHref());
          });
          return;
        }

        const workspace = getWorkspaceContext(resolved.user);

        if (workspace.slug !== slug) {
          if (active) {
            setState({
              status: "wrong-workspace",
              expectedHref: workspace.href,
              expectedSlug: workspace.slug,
              workspaceName: workspace.name,
            });
          }
          return;
        }

        if (active) {
          setState({
            status: "ready",
            session: resolved.session,
            user: resolved.user,
          });
        }
      } catch (error) {
        if (active) {
          setState({
            status: "error",
            message:
              error instanceof Error
                ? error.message
                : "We could not open workspace right now.",
          });
        }
      }
    }

    void bootstrap();
    return () => {
      active = false;
    };
  }, [router, slug]);

  if (state.status === "loading") {
    return (
      <WorkspaceAccessState
        eyebrow="Workspace"
        title="Opening workspace..."
        description="Loading workspace..."
        actions={null}
      />
    );
  }

  if (state.status === "unauthenticated") {
    return (
      <WorkspaceAccessState
        eyebrow="Workspace"
        title="Workspace opens after sign-in."
        description="Brand and agency workspaces depend on an authenticated session."
        actions={
          <Button
            asChild
            className="rounded-full bg-white text-slate-950 hover:bg-cyan-50"
          >
            <Link href="/login">Sign in</Link>
          </Button>
        }
      />
    );
  }

  if (state.status === "creator-blocked") {
    return (
      <WorkspaceAccessState
        eyebrow="Workspace"
        title="Workspace is hidden for creators right now."
        description="We are routing creators back to Discover until the creator workspace is ready."
        actions={
          <Button
            asChild
            className="rounded-full bg-white text-slate-950 hover:bg-cyan-50"
          >
            <Link href={getProductHomeHref()}>Open Discover</Link>
          </Button>
        }
      />
    );
  }

  if (state.status === "wrong-workspace") {
    return (
      <WorkspaceAccessState
        eyebrow="Workspace"
        title="That workspace slug does not match this account."
        description={`The right workspace for this account is ${state.workspaceName}.`}
        actions={
          <Button
            asChild
            className="rounded-full bg-white text-slate-950 hover:bg-cyan-50"
          >
            <Link href={state.expectedHref}>Open correct workspace</Link>
          </Button>
        }
      />
    );
  }

  if (state.status === "error") {
    return (
      <WorkspaceAccessState
        eyebrow="Workspace"
        title="We could not open workspace."
        description={state.message}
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

  return (
    <WorkspaceReadyView
      user={state.user}
      slug={slug}
      accessToken={state.session.accessToken}
    />
  );
}
