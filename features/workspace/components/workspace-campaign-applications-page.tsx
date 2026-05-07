"use client";

import Link from "next/link";
import { useMemo, useState, type ReactNode } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  CircleDollarSign,
  Clock3,
  MapPin,
  Pencil,
  Target,
  Users,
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
import type { CurrentUser } from "@/features/auth/types";
import { getProductHomeHref, getWorkspaceContext } from "@/features/auth/utils";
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

function formatApplicationDate(value: string) {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
  }).format(new Date(value));
}

function parseCampaignBudgetValue(campaign: WorkspaceCampaignRecord) {
  if (!campaign.campaignBudget) return 0;
  const normalized = campaign.campaignBudget.replace(/[^\d.]/g, "");
  const value = Number(normalized);
  return Number.isFinite(value) ? value : 0;
}

function formatCurrencyCompact(value: number) {
  if (value <= 0) return "Not set";
  if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(1).replace(".0", "")}M`;
  if (value >= 1_000) return `$${Math.round(value / 1_000)}k`;
  return `$${value.toLocaleString()}`;
}

function getDeliverablesSummary(campaign: WorkspaceCampaignRecord) {
  const parts = [
    campaign.deliverables.reels ? `${campaign.deliverables.reels} reels` : null,
    campaign.deliverables.stories ? `${campaign.deliverables.stories} stories` : null,
    campaign.deliverables.posts ? `${campaign.deliverables.posts} posts` : null,
    campaign.deliverables.youtubeReviewSeconds
      ? `${campaign.deliverables.youtubeReviewSeconds}s video`
      : null,
  ].filter(Boolean);

  return parts.length ? parts.join(" + ") : "Deliverables to be confirmed";
}

function getApplicationCreatorName(application: CampaignApplicationRecord) {
  const { firstName, lastName, username } = application.creatorProfile.user;
  return `${firstName} ${lastName}`.trim() || `@${username}`;
}

function getApplicationStatusClasses(status: CampaignApplicationRecord["status"]) {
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
  onReview: (application: CampaignApplicationRecord, action: "accept" | "decline") => void;
  isReviewing: boolean;
}) {
  const creator = application.creatorProfile;
  const user = creator.user;
  const displayName = getApplicationCreatorName(application);
  const location = [creator.city, creator.country || user.country].filter(Boolean).join(", ");
  const primarySocial = creator.socialProfiles[0];
  const canReview = application.status === "PENDING" || application.status === "SHORTLISTED";

  return (
    <article className="rounded-[1.2rem] border border-slate-200/70 bg-white/86 p-4 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04]">
      <Link
        href={`/profile-new/${encodeURIComponent(user.username)}`}
        className="block rounded-xl transition hover:bg-slate-50/80 dark:hover:bg-white/[0.05]"
      >
        <div className="flex gap-3">
          <Avatar className="size-12 border border-slate-200/70 bg-white text-slate-950 dark:border-white/10 dark:bg-white/[0.08] dark:text-white">
            <AvatarFallback className="text-sm font-semibold">{getInitials(displayName)}</AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="truncate text-sm font-semibold text-slate-950 dark:text-white">{displayName}</h3>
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
              @{user.username} • applied {formatApplicationDate(application.createdAt)}
            </p>
            <p className="mt-2 line-clamp-2 text-sm leading-5 text-slate-600 dark:text-slate-300">
              {creator.headline || creator.tagline || creator.bio || "Creator profile is ready for review."}
            </p>
          </div>
        </div>
      </Link>

      <div className="mt-4 grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl bg-slate-100 px-3 py-2 text-xs text-slate-700 dark:bg-white/[0.07] dark:text-slate-200">
          {creator.careerTier.toLowerCase()} tier
        </div>
        <div className="rounded-xl bg-slate-100 px-3 py-2 text-xs text-slate-700 dark:bg-white/[0.07] dark:text-slate-200">
          {formatCompactNumber(creator.totalFollowers)} followers
        </div>
        <div className="rounded-xl bg-slate-100 px-3 py-2 text-xs text-slate-700 dark:bg-white/[0.07] dark:text-slate-200">
          {primarySocial?.platform?.toLowerCase() ?? creator.primaryPlatform?.toLowerCase() ?? "platform"}
        </div>
        <div className="rounded-xl bg-slate-100 px-3 py-2 text-xs text-slate-700 dark:bg-white/[0.07] dark:text-slate-200">
          {location || "Location open"}
        </div>
      </div>

      {application.pitchMessage ? (
        <div className="mt-4 rounded-[1rem] border border-slate-200/70 bg-slate-50/80 p-3 dark:border-white/10 dark:bg-white/[0.03]">
          <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-slate-500">Pitch message</p>
          <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{application.pitchMessage}</p>
        </div>
      ) : null}

      {canReview ? (
        <div className="mt-4 grid grid-cols-2 gap-2">
          <Button
            type="button"
            className="h-9 rounded-full bg-emerald-600 text-xs text-white hover:bg-emerald-700"
            onClick={() => onReview(application, "accept")}
            disabled={isReviewing}
          >
            <CheckCircle2 className="size-3.5" />
            Accept
          </Button>
          <Button
            type="button"
            variant="outline"
            className="h-9 rounded-full border-rose-200 text-xs text-rose-700 hover:bg-rose-50 dark:border-rose-300/20 dark:text-rose-100 dark:hover:bg-rose-400/10"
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
  const [filter, setFilter] = useState<ApplicationFilter>("ALL");
  const [pendingReview, setPendingReview] = useState<{
    application: CampaignApplicationRecord;
    action: "accept" | "decline";
  } | null>(null);
  const [reviewError, setReviewError] = useState<string | null>(null);

  const localCampaign = useMemo(
    () => readStoredWorkspaceCampaigns(slug).find((campaign) => campaign.id === campaignId),
    [campaignId, slug],
  );

  const {
    data: serverCampaign,
    isLoading: isCampaignLoading,
    isError: isCampaignError,
  } = useGetCampaignQuery(campaignId, {
    skip: state.status !== "ready",
  });

  const campaign = useMemo(
    () => (serverCampaign ? fromCampaignRecordToWorkspaceCampaign(serverCampaign) : localCampaign),
    [localCampaign, serverCampaign],
  );

  const isLocalDraftOnly = Boolean(!serverCampaign && !isCampaignLoading && localCampaign && isCampaignError);

  const { data: applications = [], isLoading: isApplicationsLoading } = useListCampaignApplicationsQuery(campaignId, {
    skip: state.status !== "ready" || !serverCampaign || isLocalDraftOnly,
  });

  const [acceptApplication, { isLoading: isAcceptingApplication }] = useAcceptCampaignApplicationMutation();
  const [rejectApplication, { isLoading: isRejectingApplication }] = useRejectCampaignApplicationMutation();
  const isReviewingApplication = isAcceptingApplication || isRejectingApplication;

  const filteredApplications = useMemo(() => {
    if (filter === "ALL") return applications;
    return applications.filter((application) => application.status === filter);
  }, [applications, filter]);

  const pendingCount = applications.filter((application) => application.status === "PENDING").length;
  const acceptedCount = applications.filter((application) => application.status === "ACCEPTED").length;
  const rejectedCount = applications.filter((application) => application.status === "REJECTED").length;
  const shortlistCount = applications.filter((application) => application.status === "SHORTLISTED").length;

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

  return (
    <main className="app-shell min-h-screen bg-slate-50/50 pb-10 dark:bg-transparent">
      <div className="app-shell-overlay" />
      <div className="app-shell-grid" />

      <div className="relative mx-auto w-full max-w-[1480px] px-4 py-6 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <Button
              asChild
              variant="ghost"
              className="mb-4 rounded-full border border-slate-200/70 bg-white/84 px-3 text-slate-700 hover:bg-white dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200"
            >
              <Link href={`/workspace/${slug}`}>
                <ArrowLeft className="size-4" />
                Back to workspace
              </Link>
            </Button>
            <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-slate-500">
              Campaign applications
            </p>
            <h1 className="font-heading mt-2 text-4xl font-semibold tracking-[-0.05em] text-slate-950 dark:text-white">
              {campaign?.campaignName ?? "Loading campaign..."}
            </h1>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600 dark:text-slate-300">
              Review only the creators who applied to this campaign. Campaign details stay here for context, while
              application decisions stay scoped to this one brief.
            </p>
          </div>

          <div className="flex shrink-0 gap-2">
            <Button
              asChild
              variant="outline"
              className="rounded-full border-slate-200/70 bg-white/84 text-slate-950 hover:bg-white dark:border-white/10 dark:bg-white/[0.05] dark:text-white"
            >
              <Link href={`/workspace/${slug}/campaigns/${campaignId}/edit`}>
                <Pencil className="size-4" />
                Edit campaign
              </Link>
            </Button>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {[
            { label: "Total applications", value: applications.length.toString(), icon: Users },
            { label: "Pending review", value: pendingCount.toString(), icon: Clock3 },
            { label: "Accepted", value: acceptedCount.toString(), icon: CheckCircle2 },
            { label: "Rejected", value: rejectedCount.toString(), icon: XCircle },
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

        <div className="mt-5 grid gap-5 xl:grid-cols-[1.35fr_0.85fr]">
          <section className="rounded-[1.7rem] border border-slate-200/70 bg-white/84 p-5 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04]">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 className="text-lg font-semibold text-slate-950 dark:text-white">Applications</h2>
                <p className="mt-1 text-sm leading-6 text-slate-500 dark:text-slate-400">
                  Every creator shown here applied to this campaign only.
                </p>
              </div>
              <div className="flex rounded-full border border-slate-200/70 bg-white/84 p-1 shadow-sm dark:border-white/10 dark:bg-white/[0.04]">
                {[
                  { id: "ALL", label: "All", count: applications.length },
                  { id: "PENDING", label: "Pending", count: pendingCount },
                  { id: "ACCEPTED", label: "Accepted", count: acceptedCount },
                  { id: "REJECTED", label: "Rejected", count: rejectedCount },
                ].map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setFilter(option.id as ApplicationFilter)}
                    className={cn(
                      "rounded-full px-4 py-1.5 text-xs font-semibold transition-all",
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

            {reviewError ? (
              <p className="mt-4 rounded-xl border border-rose-200/70 bg-rose-50 px-3 py-2 text-xs leading-5 text-rose-700 dark:border-rose-300/16 dark:bg-rose-400/10 dark:text-rose-100">
                {reviewError}
              </p>
            ) : null}

            {isLocalDraftOnly ? (
              <div className="mt-5 rounded-[1.2rem] border border-dashed border-slate-200/80 bg-slate-50/70 p-5 text-sm leading-6 text-slate-500 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-300">
                This campaign exists as a local draft right now. Launch it from the workspace before collecting creator
                applications.
              </div>
            ) : isApplicationsLoading || isCampaignLoading ? (
              <div className="mt-5 rounded-[1.2rem] border border-slate-200/70 bg-slate-50/80 p-5 text-sm text-slate-500 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300">
                Loading campaign applications...
              </div>
            ) : filteredApplications.length ? (
              <div className="mt-5 space-y-4">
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

          <aside className="space-y-5">
            <section className="rounded-[1.7rem] border border-slate-200/70 bg-slate-950 p-5 text-white shadow-sm dark:border-white/10">
              <div className="flex flex-wrap gap-2">
                <span className="rounded-full border border-white/12 bg-white/10 px-2.5 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.16em]">
                  {campaign?.status ?? "Draft"}
                </span>
                <span className="rounded-full border border-cyan-300/20 bg-cyan-300/10 px-2.5 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-cyan-100">
                  {campaign?.visibility ?? "Open call"}
                </span>
              </div>
              <h2 className="mt-4 text-lg font-semibold">Campaign context</h2>
              <p className="mt-2 text-sm leading-6 text-slate-300">
                {campaign?.campaignNote ?? "Loading campaign brief..."}
              </p>
              <div className="mt-6 space-y-4">
                <div>
                  <p className="mb-2 text-xs font-medium text-slate-300">Readiness</p>
                  <div className="h-2 overflow-hidden rounded-full bg-white/12">
                    <div
                      className="h-full rounded-full bg-cyan-300"
                      style={{ width: `${Math.max(18, campaign?.matchScore ?? 18)}%` }}
                    />
                  </div>
                  <p className="mt-2 text-xs text-slate-400">
                    Match score {campaign?.matchScore ?? 0} with {shortlistCount} shortlisted creator
                    {shortlistCount === 1 ? "" : "s"}.
                  </p>
                </div>
              </div>
            </section>

            <section className="rounded-[1.7rem] border border-slate-200/70 bg-white/84 p-5 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04]">
              <h2 className="text-lg font-semibold text-slate-950 dark:text-white">Brief snapshot</h2>
              <div className="mt-4 space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <Users className="mt-0.5 size-4 text-slate-400" />
                  <div>
                    <p className="font-medium text-slate-950 dark:text-white">{campaign?.influencerCount ?? 0} creator slots</p>
                    <p className="text-slate-500 dark:text-slate-400">Needed for this campaign.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <CircleDollarSign className="mt-0.5 size-4 text-slate-400" />
                  <div>
                    <p className="font-medium text-slate-950 dark:text-white">
                      {campaign ? formatCurrencyCompact(parseCampaignBudgetValue(campaign)) : "Not set"}
                    </p>
                    <p className="text-slate-500 dark:text-slate-400">Budget signal from the campaign brief.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 size-4 text-slate-400" />
                  <div>
                    <p className="font-medium text-slate-950 dark:text-white">
                      {campaign?.influencerLocation || "Open nationwide"}
                    </p>
                    <p className="text-slate-500 dark:text-slate-400">Target creator location.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Target className="mt-0.5 size-4 text-slate-400" />
                  <div>
                    <p className="font-medium text-slate-950 dark:text-white">
                      {campaign ? `${campaign.ageGroup.min}-${campaign.ageGroup.max} years` : "Loading"}
                    </p>
                    <p className="text-slate-500 dark:text-slate-400">Audience age range.</p>
                  </div>
                </div>
              </div>
            </section>

            <section className="rounded-[1.7rem] border border-slate-200/70 bg-white/84 p-5 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04]">
              <h2 className="text-lg font-semibold text-slate-950 dark:text-white">Deliverables</h2>
              <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">
                {campaign ? getDeliverablesSummary(campaign) : "Loading deliverables..."}
              </p>
            </section>
          </aside>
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
              {pendingReview?.action === "accept" ? "Accept this creator?" : "Decline this creator?"}
            </DialogTitle>
            <DialogDescription>
              {pendingReview ? (
                <>
                  You are about to {pendingReview.action} {getApplicationCreatorName(pendingReview.application)} for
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
                  ? "Accept creator"
                  : "Decline creator"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  );
}
