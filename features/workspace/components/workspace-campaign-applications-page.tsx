"use client";

import Link from "next/link";
import { useMemo, useState, type ReactNode } from "react";
import {
  ArrowLeft,
  ChevronRight,
  CheckCircle2,
  Clock3,
  Pencil,
  Search,
  Users,
  XCircle,
} from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { CurrentUser } from "@/features/auth/types";
import { getProductHomeHref, getWorkspaceContext } from "@/features/auth/utils";
import { TierBadge } from "@/features/profile-new/components/tier-badge";
import type { CreatorTier as ProfileCreatorTier } from "@/features/profile-new/types";
import { fromCampaignRecordToWorkspaceCampaign } from "@/features/workspace/campaign-api-mappers";
import { readStoredWorkspaceCampaigns } from "@/features/workspace/campaign-store";
import type { WorkspaceCampaignRecord } from "@/features/workspace/data";
import {
  useAcceptCampaignApplicationMutation,
  useGetCampaignQuery,
  useListCampaignApplicationsQuery,
  useRejectCampaignApplicationMutation,
} from "@/redux/features/campaigns/campaignApi";
import type { CampaignApplicationRecord } from "@/redux/features/campaigns/campaignTypes";
import type { SessionPayload } from "@/lib/session-verify";
import { cn } from "@/lib/utils";

const CAMPAIGN_WRITE_WORKSPACE_ROLES = ["OWNER", "ADMIN", "MANAGER"] as const;

type ApplicationFilter = "ALL" | "PENDING" | "ACCEPTED" | "REJECTED";
type ApplicationSort = "recent" | "reach" | "engagement" | "rating";

type ApplicationsPageState =
  | { status: "unauthenticated" }
  | { status: "creator-blocked" }
  | { status: "insufficient-permissions"; workspaceRole: string }
  | { status: "wrong-workspace"; expectedHref: string; workspaceName: string }
  | { status: "ready"; session: SessionPayload; user: CurrentUser };

function resolveWorkspaceRole(user: CurrentUser): string {
  const ownedWorkspace = user.ownedWorkspaces?.[0];
  if (ownedWorkspace) return "OWNER";
  if (user.systemRole === "BRAND" || user.systemRole === "AGENCY") return "OWNER";
  return "MEMBER";
}

function resolveApplicationsPageState(
  session: SessionPayload | null,
  slug: string,
): ApplicationsPageState {
  if (!session) {
    return { status: "unauthenticated" };
  }

  const user = session.user;

  if (user.systemRole === "CREATOR") {
    return { status: "creator-blocked" };
  }

  const workspace = getWorkspaceContext(user);
  if (workspace.slug !== slug) {
    return {
      status: "wrong-workspace",
      expectedHref: workspace.href,
      workspaceName: workspace.name,
    };
  }

  const workspaceRole = resolveWorkspaceRole(user);
  if (!CAMPAIGN_WRITE_WORKSPACE_ROLES.includes(workspaceRole as (typeof CAMPAIGN_WRITE_WORKSPACE_ROLES)[number])) {
    return { status: "insufficient-permissions", workspaceRole };
  }

  return { status: "ready", session, user };
}

function ApplicationsStatePage({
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

function getInitials(value: string) {
  return value
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

function formatCompactNumber(value?: number | string | null) {
  if (value === undefined || value === null) return "Not synced";
  const numeric = Number(value);
  if (!Number.isFinite(numeric) || numeric <= 0) return "Not synced";
  if (numeric >= 1_000_000) return `${(numeric / 1_000_000).toFixed(1).replace(".0", "")}M`;
  if (numeric >= 1_000) return `${Math.round(numeric / 1_000)}k`;
  return numeric.toLocaleString();
}

function getMetricNumber(value?: number | string | null) {
  if (value === undefined || value === null) return null;
  const numeric = Number(value);
  return Number.isFinite(numeric) && numeric > 0 ? numeric : null;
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

function formatPercent(value?: number | null) {
  if (value === undefined || value === null || !Number.isFinite(value)) return "Not synced";
  return `${value.toFixed(value >= 10 ? 0 : 1)}%`;
}

function getEngagementRate(application: CampaignApplicationRecord) {
  const primarySocial = application.creatorProfile.socialProfiles.find((profile) => profile.isPrimary) ??
    application.creatorProfile.socialProfiles[0];
  return application.creatorProfile.avgEngagementRate ?? primarySocial?.engagementRate ?? null;
}

function getApplicationReachValue(application: CampaignApplicationRecord) {
  const creator = application.creatorProfile;
  const primarySocial = creator.socialProfiles.find((profile) => profile.isPrimary) ?? creator.socialProfiles[0];

  return (
    getMetricNumber(creator.totalReach) ??
    getMetricNumber(creator.totalFollowers) ??
    getMetricNumber(primarySocial?.reachEstimate) ??
    getMetricNumber(primarySocial?.followersCount)
  );
}

function formatRating(value?: number | null) {
  if (value === undefined || value === null || !Number.isFinite(value) || value <= 0) return "New";
  return value.toFixed(1).replace(".0", "");
}

function resolveCreatorAvatarUrl(application: CampaignApplicationRecord) {
  return application.creatorProfile.avatarUrl ?? application.creatorProfile.user.avatarUrl ?? null;
}

function resolveCreatorCoverImageUrl(application: CampaignApplicationRecord) {
  return application.creatorProfile.coverImageUrl ?? application.creatorProfile.user.coverImageUrl ?? null;
}

function toTitleCase(value: string) {
  return value
    .split(/[\s_-]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(" ");
}

function getReadableCampaignName(value?: string | null) {
  if (!value) return "Loading campaign...";
  return value
    .replace(/\bof a newly product launch\b/i, "for a new product launch")
    .replace(/\bnewly product launch\b/i, "new product launch");
}

function getProfileTier(tier?: string | null): ProfileCreatorTier {
  switch (tier) {
    case "NEWCOMER":
      return "NANO";
    case "RISING":
      return "MICRO";
    case "TRUSTED":
      return "MID";
    case "PRO":
      return "MACRO";
    case "ELITE":
      return "MEGA";
    case "NANO":
    case "MICRO":
    case "MID":
    case "MACRO":
    case "MEGA":
      return tier;
    default:
      return "NANO";
  }
}

function matchesApplicationSearch(application: CampaignApplicationRecord, query: string) {
  if (!query.trim()) return true;
  const creator = application.creatorProfile;
  const user = creator.user;
  const haystack = [
    getApplicationCreatorName(application),
    user.username,
    creator.headline,
    creator.tagline,
    creator.city,
    creator.country,
    user.country,
    creator.careerTier,
    creator.primaryPlatform,
    application.pitchMessage,
    ...creator.niches,
    ...creator.contentTypes,
    ...creator.socialProfiles.flatMap((profile) => [profile.platform, profile.handle]),
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  return haystack.includes(query.trim().toLowerCase());
}

function sortApplications(applications: CampaignApplicationRecord[], sort: ApplicationSort) {
  return [...applications].sort((left, right) => {
    if (sort === "reach") {
      return (getApplicationReachValue(right) ?? -1) - (getApplicationReachValue(left) ?? -1);
    }

    if (sort === "engagement") {
      return (getEngagementRate(right) ?? -1) - (getEngagementRate(left) ?? -1);
    }

    if (sort === "rating") {
      return (right.creatorProfile.avgRating ?? -1) - (left.creatorProfile.avgRating ?? -1);
    }

    return new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime();
  });
}

function ApplicationMetric({
  label,
  value,
  tone = "default",
  note,
}: {
  label: string;
  value: string;
  tone?: "default" | "warning";
  note?: string;
}) {
  const isUnsynced = value === "Not synced";

  return (
    <div
      className={cn(
        "rounded-sm px-3 py-2",
        tone === "warning" ? "bg-amber-50 dark:bg-amber-300/10" : "bg-slate-50 dark:bg-white/[0.06]",
      )}
      title={note}
    >
      <div className="flex items-center justify-between gap-2">
        <p className="text-[0.6rem] font-semibold uppercase tracking-[0.12em] text-slate-400">{label}</p>
      </div>
      <p
        className={cn(
          "mt-1 text-sm font-bold",
          isUnsynced ? "text-slate-500 dark:text-slate-400" : "text-slate-950 dark:text-white",
        )}
      >
        {value}
      </p>
      {note ? (
        <p
          className={cn(
            "mt-0.5 truncate text-[0.62rem] font-medium",
            isUnsynced ? "text-slate-400 dark:text-slate-500" : "text-amber-700 dark:text-amber-100",
          )}
        >
          {isUnsynced ? "Needs reconnect" : note}
        </p>
      ) : null}
    </div>
  );
}

function CreatorTag({
  children,
  tone,
}: {
  children: ReactNode;
  tone: "platform" | "niche" | "review";
}) {
  const toneClasses = {
    platform: "bg-blue-50 text-blue-700 dark:bg-blue-300/10 dark:text-blue-100",
    niche: "bg-emerald-50 text-emerald-700 dark:bg-emerald-300/10 dark:text-emerald-100",
    review: "bg-amber-50 text-amber-700 dark:bg-amber-300/10 dark:text-amber-100",
  }[tone];

  return <span className={cn("rounded-full px-2.5 py-1 text-[0.68rem] font-medium", toneClasses)}>{children}</span>;
}

function CreatorTierIdentity({ tier }: { tier?: string | null }) {
  return (
    <div
    className="absolute bottom-0 left-1/2 transform -translate-x-1/2 translate-y-1/2 "
      // className="inline-flex items-center gap-2 rounded-2xl border border-slate-200/70 bg-white/82 px-2.5 py-1.5 shadow-sm dark:border-white/10 dark:bg-white/[0.04]"
      title="Tierloom creator authenticity tier"
    >
      <TierBadge
        tier={getProfileTier(tier)}
        size={30}
        showLabel={false}
        className="[&>span]:text-[0.72rem] [&>span]:font-semibold"
      />
      {/* <span className="hidden text-[0.62rem] font-semibold uppercase tracking-[0.12em] text-slate-400 sm:inline">
        Tierloom identity
      </span> */}
    </div>
  );
}

function ApplicationCard({
  application,
  onReview,
  isReviewing,
}: {
  application: CampaignApplicationRecord;
  onReview: (application: CampaignApplicationRecord, action: "accept" | "decline") => void;
  isReviewing: boolean;
}) {
  const creator = application.creatorProfile;
  const user = creator.user;
  const displayName = getApplicationCreatorName(application);
  const location = [creator.city, creator.country || user.country].filter(Boolean).join(", ");
  const primarySocial = creator.socialProfiles.find((profile) => profile.isPrimary) ?? creator.socialProfiles[0];
  const canReview = application.status === "PENDING" || application.status === "SHORTLISTED";
  const avatarUrl = resolveCreatorAvatarUrl(application);
  const coverImageUrl = resolveCreatorCoverImageUrl(application);
  const title = creator.headline || creator.tagline || `${creator.careerTier.toLowerCase()} creator`;
  const primaryHandle = primarySocial?.handle ? `@${primarySocial.handle.replace(/^@/, "")}` : `@${user.username}`;
  const profileHref = `/profile-new/${encodeURIComponent(user.username)}`;
  const reviewCount = creator.reviewCount ?? 0;
  const reach = formatCompactNumber(getApplicationReachValue(application));
  const engagementRate = getEngagementRate(application);
  const engagement = formatPercent(engagementRate);
  const isEngagementOutlier = typeof engagementRate === "number" && engagementRate >= 25;
  const rating = formatRating(creator.avgRating);

  return (
    <article className="rounded-[1.2rem] border border-slate-200/70 bg-white/92 p-4   dark:border-white/10 dark:bg-white/4">
      <div className="flex gap-4">
        {coverImageUrl ? (
          <div className="hidden h-28 w-24 shrink-0 overflow-hidden rounded-[1rem] border border-slate-200/70 bg-slate-100 dark:border-white/10 dark:bg-white/5 sm:block">
            <div
              className="size-full bg-cover bg-center"
              style={{ backgroundImage: `url(${coverImageUrl})` }}
              aria-hidden="true"
            />
          </div>
        ) : null}

        <div className="min-w-0 flex-1">
          <div className="flex items-start gap-3">
            <Avatar className="size-14 border border-slate-200/70 bg-white text-slate-950 dark:border-white/10 dark:bg-slate-900 dark:text-white relative">
              <AvatarImage src={avatarUrl ?? undefined} alt={displayName} />
              <AvatarFallback className="text-sm font-semibold">{getInitials(displayName)}</AvatarFallback>
            <div className="mt-2">
                <CreatorTierIdentity tier={creator.careerTier} />
              </div>
            </Avatar>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <Link href={profileHref} className="group inline-flex min-w-0 items-center gap-1.5">
                  <h3 className="truncate text-base font-semibold text-slate-950 group-hover:text-cyan-700 dark:text-white dark:group-hover:text-cyan-100">
                    {displayName}
                  </h3>
                </Link>
              </div>
              <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">{title}</p>
              <p className="mt-0.5 truncate text-[0.68rem] font-medium text-slate-400 dark:text-slate-500">
                {primaryHandle}
                {location ? ` · ${location}` : ""}
              </p>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2">
            <ApplicationMetric
              label="Reach"
              value={reach}
              note={reach === "Not synced" ? "Creator needs to reconnect a social account." : undefined}
            />
            <ApplicationMetric
              label="Engagement"
              value={engagement}
              tone={isEngagementOutlier ? "warning" : "default"}
              note={
                engagement === "Not synced"
                  ? "Creator needs to reconnect a social account."
                  : isEngagementOutlier
                    ? "High. Verify basis."
                    : "Synced average"
              }
            />
            <ApplicationMetric
              label="Rating"
              value={rating === "New" ? "New" : `★ ${rating}`}
              note={rating === "New" ? "No completed reviews yet." : `${reviewCount} review${reviewCount === 1 ? "" : "s"}`}
            />
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            <CreatorTag tone="platform">
              {toTitleCase(primarySocial?.platform ?? creator.primaryPlatform ?? "Platform")}
            </CreatorTag>
            {reviewCount > 0 ? (
              <CreatorTag tone="review">
                {reviewCount} review{reviewCount === 1 ? "" : "s"}
              </CreatorTag>
            ) : null}
            {creator.niches.slice(0, 2).map((niche) => (
              <CreatorTag key={niche} tone="niche">{toTitleCase(niche)}</CreatorTag>
            ))}
          </div>

          {application.pitchMessage ? (
            <p className="mt-3 line-clamp-2 rounded-xl border border-slate-200/70 bg-slate-50/80 px-3 py-2 text-xs leading-5 text-slate-600 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-300">
              {application.pitchMessage}
            </p>
          ) : null}

          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <span className="text-[0.68rem] font-medium text-slate-400 dark:text-slate-500">
              Applied {formatApplicationDate(application.createdAt)}
            </span>
            {canReview ? (
              <div className="flex gap-2">
                <Button
                  type="button"
                  className="h-8 rounded-full bg-emerald-600 px-3 text-xs text-white hover:bg-emerald-700"
                  onClick={() => onReview(application, "accept")}
                  disabled={isReviewing}
                >
                  <CheckCircle2 className="size-3.5" />
                  Approve
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="h-8 rounded-full border-rose-200 px-3 text-xs text-rose-700 hover:bg-rose-50 dark:border-rose-300/20 dark:text-rose-100 dark:hover:bg-rose-400/10"
                  onClick={() => onReview(application, "decline")}
                  disabled={isReviewing}
                >
                  <XCircle className="size-3.5" />
                  Decline
                </Button>
              </div>
            ) : (
              <Button
                asChild
                variant="outline"
                className="h-8 rounded-full border-slate-200/70 bg-white px-3 text-xs text-slate-950 hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.05] dark:text-white"
              >
                <Link href={profileHref}>
                  View profile
                </Link>
              </Button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

export function WorkspaceCampaignApplicationsPage({
  slug,
  campaignId,
  initialSession,
}: {
  slug: string;
  campaignId: string;
  initialSession: SessionPayload | null;
}) {
  const state = useMemo(
    () => resolveApplicationsPageState(initialSession, slug),
    [initialSession, slug],
  );
  if (state.status === "unauthenticated") {
    return (
      <ApplicationsStatePage
        eyebrow="Campaign applications"
        title="Sign in to review campaign applications."
        description="Workspace application review lives behind your authenticated workspace."
        actions={
          <Button asChild className="rounded-full bg-slate-950 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950">
            <Link href="/login">Go to login</Link>
          </Button>
        }
      />
    );
  }

  if (state.status === "creator-blocked") {
    return (
      <ApplicationsStatePage
        eyebrow="Campaign applications"
        title="Application review is reserved for workspace operators."
        description="Creators can browse campaigns, but application review stays inside brand and agency workspaces."
        actions={
          <Button asChild className="rounded-full bg-slate-950 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950">
            <Link href={getProductHomeHref()}>Back to Discover</Link>
          </Button>
        }
      />
    );
  }

  if (state.status === "wrong-workspace") {
    return (
      <ApplicationsStatePage
        eyebrow="Campaign applications"
        title={`This campaign belongs in ${state.workspaceName}.`}
        description="Open the matching workspace so application review, campaign records, and brand context stay aligned."
        actions={
          <Button asChild className="rounded-full bg-slate-950 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950">
            <Link href={state.expectedHref}>Open workspace</Link>
          </Button>
        }
      />
    );
  }

  if (state.status === "insufficient-permissions") {
    return (
      <ApplicationsStatePage
        eyebrow="Campaign applications"
        title="Your role cannot review campaign applications."
        description={`This workspace session resolved to ${state.workspaceRole}. Ask an owner or manager for campaign review permissions.`}
        actions={
          <Button asChild className="rounded-full bg-slate-950 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950">
            <Link href={`/workspace/${slug}`}>Back to workspace</Link>
          </Button>
        }
      />
    );
  }

  return (
    <WorkspaceCampaignApplicationsPanel
      slug={slug}
      campaignId={campaignId}
      workspaceHref={`/workspace/${slug}`}
    />
  );
}

export function WorkspaceCampaignApplicationsPanel({
  slug,
  campaignId,
  initialCampaign,
  embedded = false,
  workspaceHref = `/workspace/${slug}`,
  onBackToCampaigns,
}: {
  slug: string;
  campaignId: string;
  initialCampaign?: WorkspaceCampaignRecord | null;
  embedded?: boolean;
  workspaceHref?: string;
  onBackToCampaigns?: () => void;
}) {
  const [filter, setFilter] = useState<ApplicationFilter>("ALL");
  const [pendingReview, setPendingReview] = useState<{
    application: CampaignApplicationRecord;
    action: "accept" | "decline";
  } | null>(null);
  const [reviewError, setReviewError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [sort, setSort] = useState<ApplicationSort>("recent");

  const localCampaign = useMemo(
    () =>
      initialCampaign ??
      readStoredWorkspaceCampaigns(slug).find((campaign) => campaign.id === campaignId),
    [campaignId, initialCampaign, slug],
  );

  const {
    data: serverCampaign,
    isLoading: isCampaignLoading,
    isError: isCampaignError,
  } = useGetCampaignQuery(campaignId);

  const campaign = useMemo(
    () => (serverCampaign ? fromCampaignRecordToWorkspaceCampaign(serverCampaign) : localCampaign),
    [localCampaign, serverCampaign],
  );

  const isLocalDraftOnly = Boolean(!serverCampaign && !isCampaignLoading && localCampaign && isCampaignError);

  const {
    data: applications = [],
    isLoading: isApplicationsLoading,
  } = useListCampaignApplicationsQuery(campaignId, {
    skip: !serverCampaign || isLocalDraftOnly,
  });

  const [acceptApplication, { isLoading: isAcceptingApplication }] = useAcceptCampaignApplicationMutation();
  const [rejectApplication, { isLoading: isRejectingApplication }] = useRejectCampaignApplicationMutation();
  const isReviewingApplication = isAcceptingApplication || isRejectingApplication;

  const filteredApplications = useMemo(() => {
    const byStatus =
      filter === "ALL" ? applications : applications.filter((application) => application.status === filter);
    const bySearch = byStatus.filter((application) => matchesApplicationSearch(application, searchQuery));
    return sortApplications(bySearch, sort);
  }, [applications, filter, searchQuery, sort]);

  const pendingCount = applications.filter((application) => application.status === "PENDING").length;
  const acceptedCount = applications.filter((application) => application.status === "ACCEPTED").length;
  const rejectedCount = applications.filter((application) => application.status === "REJECTED").length;

  async function handleConfirmReview() {
    if (!pendingReview) return;

    setReviewError(null);

    try {
      if (pendingReview.action === "accept") {
        await acceptApplication({
          campaignId,
          applicationId: pendingReview.application.id,
        }).unwrap();
      } else {
        await rejectApplication({
          campaignId,
          applicationId: pendingReview.application.id,
        }).unwrap();
      }

      setPendingReview(null);
    } catch (error) {
      setReviewError(
        (error as { data?: { message?: string } })?.data?.message ??
          "We could not update this application right now.",
      );
    }
  }

  const reviewDialog = (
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
            {pendingReview?.action === "accept" ? "Approve this creator?" : "Decline this creator?"}
          </DialogTitle>
          <DialogDescription>
            {pendingReview ? (
              <>
                You are about to {pendingReview.action === "accept" ? "approve" : "decline"}{" "}
                {getApplicationCreatorName(pendingReview.application)} for
                this campaign. This updates the campaign application for this brief only.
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
                ? "Approve creator"
                : "Decline creator"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );

  if (!campaign && !isCampaignLoading) {
    return (
      <ApplicationsStatePage
        eyebrow="Campaign applications"
        title="We could not find that campaign."
        description="The campaign may have been removed, moved, or still exist only as a local draft."
        actions={
          <Button asChild className="rounded-full bg-slate-950 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950">
            <Link href={`/workspace/${slug}`}>Back to workspace</Link>
          </Button>
        }
      />
    );
  }

  const readableCampaignName = getReadableCampaignName(campaign?.campaignName);

  const content = (
    <>
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          {embedded && onBackToCampaigns ? (
            <Button
              type="button"
              variant="ghost"
              className="mb-4 rounded-full border border-slate-200/70 bg-white/84 px-3 text-slate-700 hover:bg-white dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200"
              onClick={onBackToCampaigns}
            >
              <ArrowLeft className="size-4" />
              Choose campaign
            </Button>
          ) : (
            <Button
              asChild
              variant="ghost"
              className="mb-4 rounded-full border border-slate-200/70 bg-white/84 px-3 text-slate-700 hover:bg-white dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200"
            >
              <Link href={workspaceHref}>
                <ArrowLeft className="size-4" />
                Back to workspace
              </Link>
            </Button>
          )}
          <nav className="mb-4 flex flex-wrap items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400" aria-label="Breadcrumb">
            <Link href={workspaceHref} className="hover:text-slate-950 dark:hover:text-white">
              Workspace
            </Link>
            <ChevronRight className="size-3.5" />
            <button
              type="button"
              className="hover:text-slate-950 dark:hover:text-white"
              onClick={onBackToCampaigns}
              disabled={!onBackToCampaigns}
            >
              Campaigns
            </button>
            <ChevronRight className="size-3.5" />
            <span className="max-w-xs truncate text-slate-700 dark:text-slate-200">{readableCampaignName}</span>
            <ChevronRight className="size-3.5" />
            <span className="text-slate-950 dark:text-white">Applications</span>
          </nav>
          <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-slate-500">
            Campaign applications
          </p>
          <h1 className="font-heading mt-2 text-4xl font-semibold tracking-[-0.05em] text-slate-950 dark:text-white">
            Applications
          </h1>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600 dark:text-slate-300">
            {readableCampaignName}
          </p>
        </div>

        <Button
          asChild
          variant="outline"
          className="w-fit rounded-full border-slate-200/70 bg-white/84 text-slate-950 hover:bg-white dark:border-white/10 dark:bg-white/[0.05] dark:text-white"
        >
          <Link href={`/workspace/${slug}/campaigns/${campaignId}/edit`}>
            <Pencil className="size-4" />
            Edit campaign
          </Link>
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {[
            { label: "Total applications", value: applications.length.toString(), icon: Users },
            { label: "Pending review", value: pendingCount.toString(), icon: Clock3 },
            { label: "Approved", value: acceptedCount.toString(), icon: CheckCircle2 },
            { label: "Declined", value: rejectedCount.toString(), icon: XCircle },
          ].map((item) => (
          <section
            key={item.label}
            className="rounded-[1.35rem] border border-slate-200/70 bg-white/84 p-5 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04]"
          >
            <div className="flex items-center justify-between gap-3">
              <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-slate-500">{item.label}</p>
              <item.icon className="size-4 text-slate-400" />
            </div>
            <p className="mt-4 text-3xl font-bold tracking-[-0.03em] text-slate-950 dark:text-white">{item.value}</p>
          </section>
        ))}
      </div>

      <section className="mt-5 rounded-[1.7rem] border border-slate-200/70 bg-white/84 p-4 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04] sm:p-5">
        <div className="flex min-w-0 flex-col gap-4">
          <div className="max-w-2xl">
            <h2 className="text-lg font-semibold text-slate-950 dark:text-white">Application queue</h2>
            <p className="mt-1 text-sm leading-6 text-slate-500 dark:text-slate-400">
              Review reach, engagement, rating, and the creator&apos;s pitch.
            </p>
          </div>
          <div className="grid w-full min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(14rem,1fr)_minmax(11rem,0.6fr)] min-[1720px]:grid-cols-[minmax(14rem,1fr)_minmax(11rem,0.6fr)_auto] min-[1720px]:items-center">
            <label className="relative block min-w-0">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
              <input
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search creators"
                className="h-10 w-full rounded-full border border-slate-200/70 bg-white/90 pl-9 pr-3 text-sm text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-cyan-300 dark:border-white/10 dark:bg-white/[0.05] dark:text-white"
              />
            </label>
            <select
              value={sort}
              onChange={(event) => setSort(event.target.value as ApplicationSort)}
              className="h-10 w-full min-w-0 rounded-full border border-slate-200/70 bg-white/90 px-3 text-sm font-medium text-slate-700 outline-none transition focus:border-cyan-300 dark:border-white/10 dark:bg-slate-950 dark:text-white"
              aria-label="Sort applications"
            >
              <option value="recent">Recent first</option>
              <option value="reach">Highest reach</option>
              <option value="engagement">Highest engagement</option>
              <option value="rating">Highest rating</option>
            </select>
            <div className="grid grid-cols-2 gap-1 rounded-[1.25rem] border border-slate-200/70 bg-white/84 p-1 shadow-sm dark:border-white/10 dark:bg-white/[0.04] sm:col-span-2 sm:flex sm:flex-wrap min-[1720px]:col-span-1 min-[1720px]:flex-nowrap">
              {[
                { id: "ALL", label: "All", count: applications.length },
                { id: "PENDING", label: "Pending", count: pendingCount },
                { id: "ACCEPTED", label: "Approved", count: acceptedCount },
                { id: "REJECTED", label: "Declined", count: rejectedCount },
              ].map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setFilter(option.id as ApplicationFilter)}
                  className={cn(
                    "min-w-0 whitespace-nowrap rounded-full px-3 py-1.5 text-center text-xs font-semibold transition-all sm:px-4",
                    filter === option.id
                      ? "bg-slate-950 text-white dark:bg-white dark:text-slate-950"
                      : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white",
                  )}
                >
                  {option.label} {option.count}
                </button>
              ))}
            </div>
          </div>
        </div>

        {reviewError ? (
          <p className="mt-4 rounded-xl border border-rose-200/70 bg-rose-50 px-3 py-2 text-xs leading-5 text-rose-700 dark:border-rose-300/16 dark:bg-rose-400/10 dark:text-rose-100">
            {reviewError}
          </p>
        ) : null}

        {isLocalDraftOnly ? (
          <div className="mt-5 rounded-[1.2rem] border border-dashed border-slate-200/80 bg-slate-50/70 p-5 text-sm leading-6 text-slate-500 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-300">
            This campaign exists as a local draft right now. Launch it before collecting creator applications.
          </div>
        ) : isApplicationsLoading || isCampaignLoading ? (
          <div className="mt-5 rounded-[1.2rem] border border-slate-200/70 bg-slate-50/80 p-5 text-sm text-slate-500 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300">
            Loading campaign applications...
          </div>
        ) : filteredApplications.length ? (
          <div className="mt-5 grid gap-3 xl:grid-cols-2">
            {filteredApplications.map((application) => (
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
          <div className="mt-5 rounded-[1.2rem] border border-dashed border-slate-200/80 bg-slate-50/70 p-5 text-sm leading-6 text-slate-500 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-300">
            {applications.length
              ? "No applications match the current filter."
              : "No creators have applied to this campaign yet."}
          </div>
        )}
      </section>

      {reviewDialog}
    </>
  );

  if (embedded) {
    return (
      <section className="flex min-h-0 flex-1 flex-col overflow-auto pb-8 pr-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {content}
      </section>
    );
  }

  return (
    <main className="app-shell min-h-screen bg-slate-50/50 pb-10 dark:bg-transparent">
      <div className="app-shell-overlay" />
      <div className="app-shell-grid" />
      <div className="relative mx-auto w-full max-w-[1480px] px-4 py-6 sm:px-6 lg:px-8">
        {content}
      </div>
    </main>
  );
}
