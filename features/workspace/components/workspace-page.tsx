"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { startTransition, useMemo, useState, type ReactNode } from "react";
import {
  ArrowUpRight,
  BarChart3,
  Building2,
  ChevronRight,
  CircleDollarSign,
  FileText,
  MapPin,
  Pencil,
  Plus,
  Target,
  Users,
  X,
} from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import type { CurrentUser } from "@/features/auth/types";
import { getOwnedWorkspace, getProductHomeHref, getWorkspaceContext, slugify } from "@/features/auth/utils";
import { CreatorShortlistPage } from "@/features/creator-shortlist/components/creator-shortlist-page";
import { BrandRecordsPage } from "@/features/workspace/components/brand-records-page";
import { ContractsPage } from "@/features/workspace/components/contracts-page";
import { WalletPayoutsPage } from "@/features/workspace/components/wallet-payouts-page";
import { WorkspaceSettingsPage } from "@/features/workspace/components/settings-page";
import { TeamMembersPage } from "@/features/workspace/components/team-members-page";

// Workspace roles that may create, edit, and publish campaigns
const CAMPAIGN_WRITE_ROLES = ["OWNER", "ADMIN", "MANAGER"] as const;

function resolveWorkspaceRole(user: CurrentUser): string {
  if (user.ownedWorkspaces && user.ownedWorkspaces.length > 0) return "OWNER";
  if (user.systemRole === "BRAND" || user.systemRole === "AGENCY") return "OWNER";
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
import { buildWorkspaceExperience, type WorkspaceBrand, type WorkspaceCampaignRecord } from "@/features/workspace/data";
import { AgencyBrandOnboardingDialog } from "@/features/workspace/components/agency-brand-onboarding-dialog";
import { fromCampaignRecordToWorkspaceCampaign } from "@/features/workspace/campaign-api-mappers";
import {
  useListWorkspaceCampaignsQuery,
  usePublishCampaignMutation,
} from "@/redux/features/campaigns/campaignApi";
import { cn } from "@/lib/utils";

type WorkspaceState =
  | { status: "unauthenticated" }
  | { status: "creator-blocked" }
  | {
      status: "wrong-workspace";
      expectedHref: string;
      expectedSlug: string;
      workspaceName: string;
    }
  | { status: "ready"; accessToken: string; user: CurrentUser };

type CampaignFilter = "ALL" | "Draft" | "Live";
type CampaignSort = "default" | "match" | "creators";
type WorkspaceSection =
  | "overview"
  | "campaign-board"
  | "applications"
  | "creator-shortlist"
  | "brand-records"
  | "contracts"
  | "wallet-payouts"
  | "analytics"
  | "templates"
  | "assets-library"
  | "team-members"
  | "integrations"
  | "settings";

type WorkspaceNavItem = {
  id: WorkspaceSection;
  label: string;
  initials: string;
  tone: keyof typeof navToneClasses;
};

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
  amber: "border-amber-300/30 bg-amber-300/14 text-amber-700 dark:text-amber-100",
  emerald: "border-emerald-300/25 bg-emerald-300/12 text-emerald-700 dark:text-emerald-100",
  violet: "border-violet-300/25 bg-violet-300/12 text-violet-700 dark:text-violet-100",
  rose: "border-rose-300/25 bg-rose-300/12 text-rose-700 dark:text-rose-100",
};

const navToneClasses = {
  slate: "bg-slate-100 text-slate-500 dark:bg-white/[0.06] dark:text-slate-300",
  cyan: "bg-cyan-50 text-cyan-700 dark:bg-cyan-300/10 dark:text-cyan-100",
  emerald: "bg-emerald-50 text-emerald-700 dark:bg-emerald-300/10 dark:text-emerald-100",
  amber: "bg-amber-50 text-amber-700 dark:bg-amber-300/10 dark:text-amber-100",
  rose: "bg-rose-50 text-rose-700 dark:bg-rose-300/10 dark:text-rose-100",
};

const workspaceNavPrimary: WorkspaceNavItem[] = [
  { id: "overview", label: "Overview", initials: "OV", tone: "slate" },
  { id: "campaign-board", label: "Campaign board", initials: "CP", tone: "slate" },
  { id: "applications", label: "Applications", initials: "AP", tone: "slate" },
  { id: "creator-shortlist", label: "Creator shortlist", initials: "CR", tone: "slate" },
  { id: "brand-records", label: "Brand records", initials: "BR", tone: "slate" },
  { id: "contracts", label: "Contracts", initials: "CO", tone: "slate" },
  { id: "wallet-payouts", label: "Wallet & payouts", initials: "WA", tone: "slate" },
];

const workspaceNavSecondary: WorkspaceNavItem[] = [
  { id: "analytics", label: "Analytics", initials: "AN", tone: "emerald" },
  { id: "templates", label: "Templates", initials: "TM", tone: "cyan" },
  { id: "assets-library", label: "Assets library", initials: "AS", tone: "amber" },
  { id: "team-members", label: "Team members", initials: "TE", tone: "slate" },
  { id: "integrations", label: "Integrations", initials: "IN", tone: "slate" },
  { id: "settings", label: "Settings", initials: "SE", tone: "rose" },
];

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
    items.push(`${campaign.deliverables.reels} reel${campaign.deliverables.reels > 1 ? "s" : ""}`);
  }
  if (campaign.deliverables.stories) {
    items.push(`${campaign.deliverables.stories} stor${campaign.deliverables.stories > 1 ? "ies" : "y"}`);
  }
  if (campaign.deliverables.posts) {
    items.push(`${campaign.deliverables.posts} post${campaign.deliverables.posts > 1 ? "s" : ""}`);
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
            <p className="max-w-2xl text-lg leading-8 text-slate-600 dark:text-slate-300">{description}</p>
          </div>
          <div className="flex flex-wrap gap-3">{actions}</div>
        </div>
      </div>
    </main>
  );
}

function WorkspaceCampaignCard({ campaign, onClick }: { campaign: WorkspaceCampaignRecord; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "group h-full rounded-[1.55rem] border bg-white/84 p-5 text-left shadow-sm transition-all hover:-translate-y-0.5 hover:bg-white hover:shadow-[0_18px_48px_rgba(15,23,42,0.08)] dark:bg-white/[0.04] dark:hover:bg-white/[0.08]",
        campaign.status === "Live"
          ? "border-emerald-300/55 hover:border-emerald-400/70 dark:border-emerald-300/25"
          : "border-slate-200/70 hover:border-slate-300 dark:border-white/10",
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className={cn("size-2.5 rounded-full", toneColors[campaign.tone])} />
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
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">{campaign.updatedAt}</span>
      </div>

      <div className="mt-4">
        <h3 className="font-heading text-2xl font-semibold tracking-[-0.03em] text-slate-950 dark:text-white">
          {campaign.campaignName}
        </h3>
        <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{campaign.campaignNote}</p>
      </div>

      <div className={cn("mt-5 rounded-[1.35rem] border border-transparent p-4", toneBgSubtle[campaign.tone])}>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-slate-500">Deliverables</p>
            <p className="mt-1 text-sm font-medium text-slate-900 dark:text-white">
              {getDeliverablesSummary(campaign)}
            </p>
          </div>
          <div>
            <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-slate-500">Match score</p>
            <p className={cn("mt-1 text-sm font-semibold", toneText[campaign.tone])}>{campaign.matchScore}/100 fit</p>
          </div>
          <div>
            <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-slate-500">Creator targeting</p>
            <p className="mt-1 text-sm font-medium text-slate-900 dark:text-white">
              {campaign.influencerCount} creator
              {campaign.influencerCount === 1 ? "" : "s"}
              {campaign.minFollowers ? ` • ${campaign.minFollowers.toLocaleString()}+ followers` : ""}
            </p>
          </div>
          <div>
            <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-slate-500">Budget</p>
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
          <p className="mt-2 text-sm text-slate-900 dark:text-white">{campaign.applicationWindow}</p>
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
  createHref,
  canWrite,
}: {
  campaigns: WorkspaceCampaignRecord[];
  filter: CampaignFilter;
  sort: CampaignSort;
  onFilterChange: (filter: CampaignFilter) => void;
  onSortChange: (sort: CampaignSort) => void;
  onPreviewCampaign: (campaignId: string) => void;
  emptyLabel: string;
  emptyDescription: string;
  createHref: string;
  canWrite: boolean;
}) {
  return (
    <section className="flex flex-1 flex-col min-h-0">
      {/* Filters & Sort Controls */}
      <div className="flex flex-col gap-4 pb-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="inline-flex w-fit items-center gap-2 rounded-full border border-slate-200/70 bg-white/84 px-3 py-1.5 text-xs font-semibold text-slate-600 shadow-sm dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300">
          <span className="size-2 rounded-full bg-slate-950 dark:bg-white" />
          {campaigns.length} campaign{campaigns.length === 1 ? "" : "s"}
        </div>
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
            {canWrite ? (
              <Link
                href={createHref}
                className="group flex min-h-[24rem] h-full flex-col items-center justify-center rounded-[1.55rem] border border-dashed border-slate-300/80 bg-white/58 p-6 text-center shadow-sm transition-all hover:-translate-y-0.5 hover:border-slate-400 hover:bg-white dark:border-white/15 dark:bg-white/[0.03] dark:hover:bg-white/[0.07]"
              >
                <span className="flex size-12 items-center justify-center rounded-full bg-slate-950 text-white transition-transform group-hover:scale-105 dark:bg-white dark:text-slate-950">
                  <Plus className="size-5" />
                </span>
                <p className="mt-4 text-sm font-semibold text-slate-950 dark:text-white">Create campaign</p>
                <p className="mt-2 max-w-xs text-sm leading-6 text-slate-500 dark:text-slate-400">
                  Add another brief to keep this brand&apos;s creator pipeline moving.
                </p>
              </Link>
            ) : null}
          </div>
        ) : (
          <div className="rounded-[1.6rem] border border-slate-200/70 bg-white/84 py-16 text-center shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04]">
            <FileText className="mx-auto size-8 text-slate-400/50" />
            <p className="mt-4 text-sm font-medium text-slate-900 dark:text-white">{emptyLabel}</p>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{emptyDescription}</p>
            {canWrite ? (
              <Button asChild className="mt-5 rounded-full bg-slate-950 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950">
                <Link href={createHref}>
                  <Plus className="size-4" />
                  Create campaign
                </Link>
              </Button>
            ) : null}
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
  if (numeric >= 1_000_000) return `${(numeric / 1_000_000).toFixed(1).replace(".0", "")}M`;
  if (numeric >= 1_000) return `${Math.round(numeric / 1_000)}k`;
  return numeric.toLocaleString();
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

function WorkspaceSidebarNavItem({
  item,
  active,
  onSelect,
}: {
  item: WorkspaceNavItem;
  active: boolean;
  onSelect: (section: WorkspaceSection) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onSelect(item.id)}
      className={cn(
        "flex h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-sm font-semibold transition-all",
        active
          ? "bg-slate-950 text-white shadow-sm dark:bg-white dark:text-slate-950"
          : "text-slate-950 hover:bg-slate-100/80 dark:text-white dark:hover:bg-white/[0.06]",
      )}
    >
      <span
        className={cn(
          "inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-xs font-bold",
          active ? "bg-white/12 text-white dark:bg-slate-950/10 dark:text-slate-950" : navToneClasses[item.tone],
        )}
      >
        {item.initials}
      </span>
      <span className="min-w-0 flex-1 truncate">{item.label}</span>
      {active ? (
        <span className="rounded-full bg-cyan-100 px-3 py-1 text-xs font-bold text-cyan-700 dark:bg-cyan-300/20 dark:text-cyan-900">
          Active
        </span>
      ) : null}
    </button>
  );
}

function WorkspaceSidebar({
  experience,
  isAgency,
  canWrite,
  brands,
  campaigns,
  activeBrandId,
  activeSection,
  onBrandChange,
  onAddBrand,
  onSectionChange,
}: {
  experience: ReturnType<typeof buildWorkspaceExperience>;
  isAgency: boolean;
  canWrite: boolean;
  brands: WorkspaceBrand[];
  campaigns: WorkspaceCampaignRecord[];
  activeBrandId: string;
  activeSection: WorkspaceSection;
  onBrandChange: (brandId: string) => void;
  onAddBrand: () => void;
  onSectionChange: (section: WorkspaceSection) => void;
}) {
  return (
    <aside className="hidden w-80 shrink-0 xl:block">
      <div className="sticky top-24 flex h-[calc(100vh-6rem)] flex-col gap-4 overflow-hidden">
        <section className="rounded-[1.75rem] border border-slate-200/70 bg-white/84 p-5 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04]">
          <div className="flex items-center gap-3">
            <Avatar className="size-11 border border-slate-200/70 bg-white/90 text-slate-950 dark:border-white/10 dark:bg-white/[0.08] dark:text-white">
              <AvatarFallback className="text-sm font-semibold">{getInitials(experience.workspaceName)}</AvatarFallback>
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

        <section className="flex-1 overflow-hidden rounded-[1.75rem] border border-slate-200/70 bg-white/84 p-5 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04]">
          <div className="h-full overflow-auto pr-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-slate-500">
              Brand operations
            </p>
            <nav className="mt-4 space-y-3" aria-label="Workspace sections">
              {workspaceNavPrimary.map((item) => (
                <WorkspaceSidebarNavItem
                  key={item.id}
                  item={item}
                  active={activeSection === item.id}
                  onSelect={onSectionChange}
                />
              ))}
            </nav>

            <div className="my-5 h-px bg-slate-200/80 dark:bg-white/10" />

            <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-slate-500">More</p>
            <nav className="mt-4 space-y-3" aria-label="Workspace tools">
              {workspaceNavSecondary.map((item) => (
                <WorkspaceSidebarNavItem
                  key={item.id}
                  item={item}
                  active={activeSection === item.id}
                  onSelect={onSectionChange}
                />
              ))}
            </nav>

            {brands.length > 1 || (isAgency && canWrite) ? (
              <div className="mt-5 rounded-[1.2rem] border border-slate-200/70 bg-slate-50/80 p-3 dark:border-white/10 dark:bg-white/[0.04]">
                <div className="mb-3 flex items-center justify-between gap-3">
                  <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-slate-500">
                    Brand context
                  </p>
                  {isAgency && canWrite ? (
                    <button
                      type="button"
                      onClick={onAddBrand}
                      className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-200"
                    >
                      Add
                    </button>
                  ) : null}
                </div>
                <div className="space-y-2">
                  {brands.map((brand) => {
                    const brandCampaignCount = campaigns.filter((campaign) => campaign.brandId === brand.id).length;

                    return (
                      <button
                        key={brand.id}
                        type="button"
                        onClick={() => onBrandChange(brand.id)}
                        className={cn(
                          "w-full rounded-xl border px-3 py-2 text-left transition",
                          activeBrandId === brand.id
                            ? "border-slate-300 bg-white shadow-sm dark:border-white/15 dark:bg-white/[0.08]"
                            : "border-transparent hover:bg-white/80 dark:hover:bg-white/[0.05]",
                        )}
                      >
                        <p className="truncate text-sm font-semibold text-slate-950 dark:text-white">{brand.name}</p>
                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                          {brandCampaignCount} campaign{brandCampaignCount === 1 ? "" : "s"}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : null}
          </div>
        </section>
      </div>
    </aside>
  );
}

function OverviewMetricCard({
  label,
  value,
  detail,
  tone,
}: {
  label: string;
  value: string;
  detail: string;
  tone: "cyan" | "emerald" | "amber" | "rose";
}) {
  const detailToneClass = {
    cyan: "bg-cyan-50 text-cyan-700 dark:bg-cyan-300/10 dark:text-cyan-100",
    emerald: "bg-emerald-50 text-emerald-700 dark:bg-emerald-300/10 dark:text-emerald-100",
    amber: "bg-amber-50 text-amber-700 dark:bg-amber-300/10 dark:text-amber-100",
    rose: "bg-rose-50 text-rose-700 dark:bg-rose-300/10 dark:text-rose-100",
  }[tone];
  const dotToneClass = {
    cyan: "bg-cyan-500",
    emerald: "bg-emerald-500",
    amber: "bg-amber-500",
    rose: "bg-rose-500",
  }[tone];

  return (
    <article className="rounded-[1.35rem] border border-slate-200/70 bg-white/84 p-5 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04]">
      <div className="flex items-center justify-between gap-3">
        <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-slate-500">{label}</p>
        <span className={cn("size-2.5 rounded-full", dotToneClass)} />
      </div>
      <p className="mt-4 text-3xl font-bold tracking-[-0.03em] text-slate-950 dark:text-white">{value}</p>
      <p className={cn("mt-3 inline-flex rounded-full px-2.5 py-1 text-xs font-semibold", detailToneClass)}>{detail}</p>
    </article>
  );
}

function WorkspaceOverview({
  brands,
  campaigns,
  activeBrand,
  isCampaignsLoading,
  canWrite,
  slug,
  onOpenCampaignBoard,
  onOpenSection,
}: {
  brands: WorkspaceBrand[];
  campaigns: WorkspaceCampaignRecord[];
  activeBrand: WorkspaceBrand | null;
  isCampaignsLoading: boolean;
  canWrite: boolean;
  slug: string;
  onOpenCampaignBoard: () => void;
  onOpenSection: (section: WorkspaceSection) => void;
}) {
  const liveCampaigns = campaigns.filter((campaign) => campaign.status === "Live");
  const draftCampaigns = campaigns.filter((campaign) => campaign.status === "Draft");
  const totalCreators = campaigns.reduce((total, campaign) => total + campaign.influencerCount, 0);
  const avgMatchScore =
    campaigns.length > 0
      ? Math.round(campaigns.reduce((total, campaign) => total + campaign.matchScore, 0) / campaigns.length)
      : 0;
  const reservedBudget = campaigns.reduce((total, campaign) => total + parseCampaignBudgetValue(campaign), 0);
  const highFitCampaigns = campaigns.filter((campaign) => campaign.matchScore >= 80).length;
  const latestCampaigns = [...campaigns].slice(0, 4);

  return (
    <section className="flex min-h-0 flex-1 flex-col overflow-auto pb-8 pr-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <div className="flex flex-col gap-4 pb-6 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-slate-500">
            Workspace overview
          </p>
          <h1 className="font-heading mt-2 text-4xl font-semibold tracking-[-0.05em] text-slate-950 dark:text-white">
            Overview
          </h1>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600 dark:text-slate-300">
            Track campaign health, creator pipeline, budgets, and the next operational actions for this workspace.
          </p>
        </div>
        <div className="flex shrink-0 gap-2">
          <Button
            type="button"
            variant="outline"
            className="rounded-full border-slate-200/70 bg-white/84 text-slate-950 hover:bg-white dark:border-white/10 dark:bg-white/[0.05] dark:text-white"
            onClick={onOpenCampaignBoard}
          >
            <BarChart3 className="size-4" />
            Campaign board
          </Button>
          {canWrite ? (
            <Button asChild className="rounded-full bg-slate-950 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950">
              <Link href={`/workspace/${slug}/campaigns/new${activeBrand ? `?brandId=${activeBrand.id}` : ""}`}>
                Create campaign
              </Link>
            </Button>
          ) : null}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <OverviewMetricCard
          label="Live campaigns"
          value={isCampaignsLoading ? "..." : liveCampaigns.length.toString()}
          detail={`${draftCampaigns.length} draft${draftCampaigns.length === 1 ? "" : "s"}`}
          tone="cyan"
        />
        <OverviewMetricCard
          label="Creator slots"
          value={isCampaignsLoading ? "..." : formatCompactNumber(totalCreators)}
          detail={`${highFitCampaigns} high-fit brief${highFitCampaigns === 1 ? "" : "s"}`}
          tone="emerald"
        />
        <OverviewMetricCard
          label="Reserved budget"
          value={isCampaignsLoading ? "..." : formatCurrencyCompact(reservedBudget)}
          detail={reservedBudget > 0 ? "Budget synced" : "Needs setup"}
          tone="amber"
        />
        <OverviewMetricCard
          label="Avg match score"
          value={isCampaignsLoading ? "..." : avgMatchScore ? `${avgMatchScore}` : "N/A"}
          detail={avgMatchScore >= 80 ? "Strong targeting" : "Review targeting"}
          tone={avgMatchScore >= 80 ? "emerald" : "rose"}
        />
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[1.45fr_0.9fr]">
        <section className="rounded-[1.7rem] border border-slate-200/70 bg-white/84 p-5 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04]">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-slate-950 dark:text-white">Campaign performance</h2>
              <p className="mt-1 text-sm leading-6 text-slate-500 dark:text-slate-400">
                Live, draft, and match quality snapshots across {brands.length} brand context
                {brands.length === 1 ? "" : "s"}.
              </p>
            </div>
            <span className="rounded-full border border-slate-200/70 bg-white px-3 py-1 text-xs font-semibold text-slate-600 dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-200">
              All time
            </span>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            {[
              { label: "Draft briefs", value: draftCampaigns.length, tone: "bg-amber-400" },
              { label: "Live outreach", value: liveCampaigns.length, tone: "bg-cyan-400" },
              { label: "Creator demand", value: totalCreators, tone: "bg-emerald-400" },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-[1.1rem] border border-slate-200/70 bg-slate-50/80 p-4 dark:border-white/10 dark:bg-white/[0.04]"
              >
                <div className="flex items-center gap-2">
                  <span className={cn("size-2.5 rounded-full", item.tone)} />
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">{item.label}</p>
                </div>
                <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-200/80 dark:bg-white/10">
                  <div
                    className={cn("h-full rounded-full", item.tone)}
                    style={{ width: `${Math.min(100, Math.max(14, item.value * 18))}%` }}
                  />
                </div>
                <p className="mt-3 text-2xl font-bold text-slate-950 dark:text-white">{formatCompactNumber(item.value)}</p>
              </div>
            ))}
          </div>

          <div className="mt-5 rounded-[1.2rem] border border-slate-200/70 bg-cyan-50/60 p-4 dark:border-cyan-300/10 dark:bg-cyan-300/10">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-slate-950 dark:text-white">Recommended next step</p>
                <p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-300">
                  Review draft briefs and publish the strongest one while creator demand is high.
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                className="rounded-full bg-white/90 dark:bg-white/[0.06]"
                onClick={onOpenCampaignBoard}
              >
                Open board
                <ArrowUpRight className="size-4" />
              </Button>
            </div>
          </div>
        </section>

        <section className="rounded-[1.7rem] border border-slate-200/70 bg-slate-950 p-5 text-white shadow-sm dark:border-white/10">
          <h2 className="text-lg font-semibold">Workspace health</h2>
          <div className="mt-5 flex items-end gap-3">
            <p className="text-6xl font-bold tracking-[-0.06em]">{avgMatchScore >= 80 ? 91 : 76}</p>
            <p className="pb-2 text-sm font-medium text-cyan-100">readiness score</p>
          </div>
          <p className="mt-4 text-sm leading-6 text-slate-300">
            {avgMatchScore >= 80
              ? "Brief quality, budget clarity, and targeting are in a healthy range."
              : "Targeting and campaign clarity need a quick review before scaling outreach."}
          </p>
          <div className="mt-6 space-y-4">
            {[
              ["Brief quality", Math.max(54, avgMatchScore)],
              ["Approval speed", liveCampaigns.length ? 78 : 42],
              ["Budget clarity", reservedBudget ? 86 : 38],
            ].map(([label, value]) => (
              <div key={label as string}>
                <div className="mb-2 flex justify-between text-xs font-medium text-slate-300">
                  <span>{label}</span>
                  <span>{value}%</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-white/12">
                  <div className="h-full rounded-full bg-cyan-300" style={{ width: `${value}%` }} />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-2">
        <section className="rounded-[1.7rem] border border-slate-200/70 bg-white/84 p-5 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04]">
          <h2 className="text-lg font-semibold text-slate-950 dark:text-white">Today&apos;s focus</h2>
          <div className="mt-4 space-y-3">
            {[
              {
                title: "Review creator applications",
                label: "Applications",
                section: "applications" as const,
                classes: "bg-cyan-50 text-cyan-700 dark:bg-cyan-300/10 dark:text-cyan-100",
              },
              {
                title: "Confirm payment consent for live briefs",
                label: "Contracts",
                section: "contracts" as const,
                classes: "bg-amber-50 text-amber-700 dark:bg-amber-300/10 dark:text-amber-100",
              },
              {
                title: "Refresh product pack assets",
                label: "Assets library",
                section: "assets-library" as const,
                classes: "bg-emerald-50 text-emerald-700 dark:bg-emerald-300/10 dark:text-emerald-100",
              },
            ].map((item) => (
              <button
                type="button"
                onClick={() => onOpenSection(item.section)}
                key={item.title}
                className="group flex w-full items-center justify-between gap-3 rounded-[1rem] border border-slate-200/70 bg-slate-50/70 p-3 text-left transition-all hover:border-slate-300 hover:bg-white dark:border-white/10 dark:bg-white/[0.04] dark:hover:bg-white/[0.08]"
              >
                <p className="min-w-0 text-sm font-medium text-slate-900 dark:text-white">{item.title}</p>
                <span className="inline-flex shrink-0 items-center gap-2">
                  <span className={cn("rounded-full px-2.5 py-1 text-xs font-semibold", item.classes)}>
                    {item.label}
                  </span>
                  <ChevronRight className="size-4 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-slate-700 dark:group-hover:text-white" />
                </span>
              </button>
            ))}
          </div>
        </section>

        <section className="rounded-[1.7rem] border border-slate-200/70 bg-white/84 p-5 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04]">
          <h2 className="text-lg font-semibold text-slate-950 dark:text-white">Recent campaign activity</h2>
          <div className="mt-4 space-y-3">
            {latestCampaigns.length ? (
              latestCampaigns.map((campaign) => (
                <div
                  key={campaign.id}
                  className="flex items-start gap-3 rounded-[1rem] border border-slate-200/70 bg-slate-50/70 p-3 dark:border-white/10 dark:bg-white/[0.04]"
                >
                  <span className={cn("mt-1 size-2.5 shrink-0 rounded-full", toneColors[campaign.tone])} />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-950 dark:text-white">{campaign.campaignName}</p>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      {campaign.status} • {campaign.updatedAt}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <p className="rounded-[1rem] border border-dashed border-slate-200/80 bg-slate-50/70 p-4 text-sm leading-6 text-slate-500 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-300">
                No campaign activity yet. Create a campaign to start filling this overview with live operational data.
              </p>
            )}
          </div>
        </section>
      </div>
    </section>
  );
}

function WorkspaceSectionPlaceholder({ section }: { section: WorkspaceSection }) {
  const item = [...workspaceNavPrimary, ...workspaceNavSecondary].find((navItem) => navItem.id === section);
  const description =
    section === "applications"
      ? "Application review now opens per campaign. Start in Campaign board, open the campaign you want, then move into its dedicated applications page."
      : "This section is now represented in the workspace sidebar. I started with the Overview page, and this canvas is ready for the next detailed page build.";

  return (
    <section className="flex min-h-0 flex-1 items-center justify-center overflow-auto pb-8">
      <div className="max-w-xl rounded-[1.8rem] border border-slate-200/70 bg-white/84 p-8 text-center shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04]">
        <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-slate-100 text-sm font-bold text-slate-500 dark:bg-white/[0.07] dark:text-slate-300">
          {item?.initials ?? "TL"}
        </div>
        <h1 className="font-heading mt-5 text-3xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
          {item?.label ?? "Workspace section"}
        </h1>
        <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">
          {description}
        </p>
      </div>
    </section>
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
            <span className="text-sm font-semibold text-slate-600 dark:text-slate-300">Campaign preview</span>
          </div>
          <div className="flex items-center gap-2">
            {canWrite ? (
              <Button asChild variant="outline" className="h-8 rounded-full px-3 text-xs">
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
              <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{campaign.campaignNote}</p>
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
                  <p className="text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-slate-500">Match score</p>
                  <p className={cn("mt-1 text-lg font-bold", toneText[campaign.tone])}>
                    {campaign.matchScore}/100 fit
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
                <p className="mt-1.5 text-sm text-slate-900 dark:text-white">{campaign.influencerCount} needed</p>
              </div>
            </div>

            {canWrite ? (
              <div className="rounded-[1.35rem] border border-slate-200/70 bg-white/84 p-4 shadow-sm dark:border-white/10 dark:bg-white/[0.04]">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h4 className="text-sm font-semibold text-slate-950 dark:text-white">Applications</h4>
                    <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
                      Review creator applications on a dedicated page scoped to this campaign.
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full border border-slate-200/70 bg-slate-950 px-3 py-1.5 text-xs font-semibold text-white dark:border-white/10 dark:bg-white dark:text-slate-950">
                    {campaign.applicationCount ?? 0} application{(campaign.applicationCount ?? 0) === 1 ? "" : "s"}
                  </span>
                </div>

                {campaign.canReviewApplications ? (
                  <div className="mt-4 rounded-[1.15rem] border border-slate-200/70 bg-slate-50/80 p-4 dark:border-white/10 dark:bg-white/[0.04]">
                    <p className="text-sm leading-6 text-slate-600 dark:text-slate-300">
                      Open the applications page to review only the creators who applied to this campaign, with
                      acceptance and decline actions in one place.
                    </p>
                    <Button asChild className="mt-4 rounded-full bg-slate-950 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950">
                      <Link href={`/workspace/${slug}/campaigns/${campaign.id}/applications`}>
                        View applications
                      </Link>
                    </Button>
                  </div>
                ) : (
                  <div className="mt-4 rounded-[1.15rem] border border-dashed border-slate-200/80 bg-slate-50/70 p-4 text-sm leading-6 text-slate-500 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-300">
                    Launch this campaign from the workspace first. Applications appear only after a real campaign is live
                    and accepting creator interest.
                  </div>
                )}
              </div>
            ) : null}

            <div className="border-t border-slate-200/70 pt-5 dark:border-white/10">
              <h4 className="mb-3 text-sm font-semibold text-slate-950 dark:text-white">Do&apos;s and don&apos;ts</h4>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-[1.15rem] border border-emerald-200/70 bg-emerald-50/80 p-4 dark:border-emerald-300/15 dark:bg-emerald-300/10">
                  <p className="mb-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400">Do&apos;s</p>
                  <ul className="space-y-1.5 text-sm text-slate-600 dark:text-slate-300">
                    {campaign.dos.map((item) => (
                      <li key={item} className="flex gap-2">
                        <span className="text-emerald-500">•</span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-[1.15rem] border border-rose-200/70 bg-rose-50/80 p-4 dark:border-rose-300/15 dark:bg-rose-300/10">
                  <p className="mb-2 text-xs font-semibold text-rose-600 dark:text-rose-400">Don&apos;ts</p>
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
                <h4 className="mb-3 text-sm font-semibold text-slate-950 dark:text-white">Free product</h4>
                <div className="rounded-xl border border-slate-200 p-4 dark:border-white/10">
                  <p className="font-medium text-slate-900 dark:text-white">{campaign.freeProduct.name}</p>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{campaign.freeProduct.description}</p>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </>
  );
}

function WorkspaceReadyView({ user, slug, accessToken }: { user: CurrentUser; slug: string; accessToken: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const experience = useMemo(() => buildWorkspaceExperience(user), [user]);
  const isAgency = experience.canManageMultipleBrands;
  const [filter, setFilter] = useState<CampaignFilter>("ALL");
  const [sort, setSort] = useState<CampaignSort>("default");
  const [activeSection, setActiveSection] = useState<WorkspaceSection>("overview");
  const [previewCampaignId, setPreviewCampaignId] = useState<string | null>(null);
  const [managedBrands, setManagedBrands] = useState<StoredAgencyBrand[]>(() =>
    user.systemRole === "AGENCY" ? readStoredAgencyBrands(slug) : [],
  );
  const [isBrandDialogOpen, setIsBrandDialogOpen] = useState(false);
  const [storedCampaigns, setStoredCampaigns] = useState<WorkspaceCampaignRecord[]>(() =>
    readStoredWorkspaceCampaigns(slug),
  );
  const workspaceId = useMemo(() => resolveWorkspaceId(user), [user]);

  const { data: serverCampaigns = [], isLoading: isCampaignsLoading } = useListWorkspaceCampaignsQuery(
    { workspaceId: workspaceId ?? "" },
    { skip: !workspaceId },
  );

  const [publishCampaign, { isLoading: isPublishingCampaign }] = usePublishCampaignMutation();

  // Phase 6: resolve workspace role and derive write capability
  const workspaceRole = resolveWorkspaceRole(user);
  const canWrite = CAMPAIGN_WRITE_ROLES.includes(workspaceRole as (typeof CAMPAIGN_WRITE_ROLES)[number]);

  const mappedServerCampaigns = useMemo(
    () => serverCampaigns.map(fromCampaignRecordToWorkspaceCampaign),
    [serverCampaigns],
  );

  const baseBrands = useMemo(
    () => (isAgency ? mergeWorkspaceBrands(experience.brands, managedBrands) : experience.brands),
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

  const activeBrand = brands.find((brand) => brand.id === activeBrandId) ?? brands[0] ?? null;

  const brandCampaigns = useMemo(() => {
    if (!activeBrand) return [];
    return campaigns.filter((campaign) => campaign.brandId === activeBrand.id);
  }, [activeBrand, campaigns]);

  const visibleCampaigns = useMemo(() => {
    const filtered = brandCampaigns.filter((campaign) => (filter === "ALL" ? true : campaign.status === filter));

    if (sort === "match") {
      return [...filtered].sort((left, right) => right.matchScore - left.matchScore);
    }

    if (sort === "creators") {
      return [...filtered].sort((left, right) => right.influencerCount - left.influencerCount);
    }

    return filtered;
  }, [brandCampaigns, filter, sort]);

  const previewCampaign = campaigns.find((campaign) => campaign.id === previewCampaignId) ?? null;

  const campaignSectionTitle = isAgency ? `${activeBrand?.name ?? "Brand"} campaign board` : "Campaign board";

  const campaignSectionDescription = isAgency
    ? "Use the active brand view to sort by match or creator volume, then open the fuller campaign cards for quick reviews."
    : "Browse richer campaign cards with better summaries, clearer targeting details, and faster scanability for internal review.";
  const createCampaignHref = `/workspace/${slug}/campaigns/new${activeBrand ? `?brandId=${activeBrand.id}` : ""}`;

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
    const storedCampaign = readStoredWorkspaceCampaigns(slug).find((campaign) => campaign.id === campaignId);

    if (storedCampaign) {
      updateWorkspaceCampaignStatus(slug, storedCampaign, "Live");
      setStoredCampaigns(readStoredWorkspaceCampaigns(slug));
      return;
    }

    await publishCampaign(campaignId).unwrap();
  }

  return (
    <main className="app-shell h-[calc(100dvh-3.5rem)] min-h-[calc(100dvh-3.5rem)] overflow-hidden bg-slate-50/50 dark:bg-transparent">
      <div className="app-shell-overlay" />
      <div className="app-shell-grid" />

      {/* Main Layout - Full height, no outer scroll */}
      <div className="relative mx-auto flex h-full min-h-0 w-full max-w-[1480px] gap-6 overflow-hidden px-4 pt-6 sm:px-6 lg:px-8">
        <WorkspaceSidebar
          experience={experience}
          isAgency={isAgency}
          canWrite={canWrite}
          brands={brands}
          campaigns={campaigns}
          activeBrandId={activeBrandId}
          activeSection={activeSection}
          onBrandChange={handleBrandChange}
          onAddBrand={() => setIsBrandDialogOpen(true)}
          onSectionChange={setActiveSection}
        />

        {/* Main Content Area */}
        <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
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
            <div className="mt-3 overflow-x-auto">
              <div className="flex gap-2 pb-1">
                {[...workspaceNavPrimary, ...workspaceNavSecondary].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveSection(item.id)}
                    className={cn(
                      "inline-flex shrink-0 items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold transition-all",
                      activeSection === item.id
                        ? "border-slate-950 bg-slate-950 text-white dark:border-white dark:bg-white dark:text-slate-950"
                        : "border-slate-200/70 bg-white text-slate-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300",
                    )}
                  >
                    <span
                      className={cn(
                        "inline-flex size-5 items-center justify-center rounded-md text-[0.6rem] font-bold",
                        activeSection === item.id
                          ? "bg-white/12 text-white dark:bg-slate-950/10 dark:text-slate-950"
                          : navToneClasses[item.tone],
                      )}
                    >
                      {item.initials}
                    </span>
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </section>

          {activeSection === "overview" ? (
            <div className="flex min-h-0 flex-1 flex-col overflow-hidden pt-6">
              <WorkspaceOverview
                brands={brands}
                campaigns={campaigns}
                activeBrand={activeBrand}
                isCampaignsLoading={isCampaignsLoading}
                canWrite={canWrite}
                slug={slug}
                onOpenCampaignBoard={() => setActiveSection("campaign-board")}
                onOpenSection={setActiveSection}
              />
            </div>
          ) : activeSection === "campaign-board" ? (
            <div className="flex min-h-0 flex-1 flex-col overflow-hidden pt-6">
              <div className="flex flex-col gap-4 pb-6 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-slate-500">
                    Campaign operations
                  </p>
                  <h1 className="font-heading mt-2 text-4xl font-semibold tracking-[-0.05em] text-slate-950 dark:text-white">
                    {campaignSectionTitle}
                  </h1>
                  <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600 dark:text-slate-300">
                    {isCampaignsLoading ? "Loading live campaigns from the workspace..." : campaignSectionDescription}
                  </p>
                </div>
                <div className="flex shrink-0 gap-2">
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
                      <Link href={createCampaignHref}>
                        Create campaign
                      </Link>
                    </Button>
                  ) : null}
                </div>
              </div>

              <CampaignBoard
                campaigns={visibleCampaigns}
                filter={filter}
                sort={sort}
                onFilterChange={setFilter}
                onSortChange={setSort}
                onPreviewCampaign={setPreviewCampaignId}
                emptyLabel={isCampaignsLoading ? "Loading campaigns..." : "No campaigns match this filter"}
                emptyDescription={
                  isCampaignsLoading
                    ? "We are pulling the latest campaigns from the server."
                    : "Try a different filter or create a new campaign for this brand."
                }
                createHref={createCampaignHref}
                canWrite={canWrite}
              />
            </div>
          ) : activeSection === "creator-shortlist" ? (
            <div className="flex min-h-0 flex-1 flex-col overflow-hidden pt-6">
              <CreatorShortlistPage embedded />
            </div>
          ) : activeSection === "brand-records" ? (
            <div className="flex min-h-0 flex-1 flex-col overflow-hidden pt-6">
              <BrandRecordsPage />
            </div>
          ) : activeSection === "contracts" ? (
            <div className="flex min-h-0 flex-1 flex-col overflow-hidden pt-6">
              <ContractsPage />
            </div>
          ) : activeSection === "wallet-payouts" ? (
            <div className="flex min-h-0 flex-1 flex-col overflow-hidden pt-6">
              <WalletPayoutsPage />
            </div>
          ) : activeSection === "settings" ? (
            <div className="flex min-h-0 flex-1 flex-col overflow-hidden pt-6">
              <WorkspaceSettingsPage />
            </div>
          ) : activeSection === "team-members" ? (
            <div className="flex min-h-0 flex-1 flex-col overflow-hidden pt-6">
              <TeamMembersPage />
            </div>
          ) : (
            <div className="flex min-h-0 flex-1 flex-col overflow-hidden pt-6">
              <WorkspaceSectionPlaceholder section={activeSection} />
            </div>
          )}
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

function resolveWorkspaceState(
  initialUser: CurrentUser | null,
  initialAccessToken: string | null,
  slug: string,
): WorkspaceState {
  if (!initialUser || !initialAccessToken) {
    return { status: "unauthenticated" };
  }

  if (initialUser.systemRole === "CREATOR") {
    return { status: "creator-blocked" };
  }

  const workspace = getWorkspaceContext(initialUser);

  if (workspace.slug !== slug) {
    return {
      status: "wrong-workspace",
      expectedHref: workspace.href,
      expectedSlug: workspace.slug,
      workspaceName: workspace.name,
    };
  }

  return {
    status: "ready",
    accessToken: initialAccessToken,
    user: initialUser,
  };
}

export function WorkspacePage({
  slug,
  initialAccessToken,
  initialUser,
}: {
  slug: string;
  initialAccessToken: string | null;
  initialUser: CurrentUser | null;
}) {
  const state = resolveWorkspaceState(initialUser, initialAccessToken, slug);

  if (state.status === "unauthenticated") {
    return (
      <WorkspaceAccessState
        eyebrow="Workspace"
        title="Workspace opens after sign-in."
        description="Brand and agency workspaces depend on an authenticated session."
        actions={
          <Button asChild className="rounded-full bg-white text-slate-950 hover:bg-cyan-50">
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
          <Button asChild className="rounded-full bg-white text-slate-950 hover:bg-cyan-50">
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
          <Button asChild className="rounded-full bg-white text-slate-950 hover:bg-cyan-50">
            <Link href={state.expectedHref}>Open correct workspace</Link>
          </Button>
        }
      />
    );
  }

  return <WorkspaceReadyView user={state.user} slug={slug} accessToken={state.accessToken} />;
}
