"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { startTransition, useEffect, useMemo, useState, type ReactNode } from "react";
import {
  BarChart3,
  Building2,
  ChevronRight,
  CircleDollarSign,
  ClipboardList,
  FileText,
  LayoutDashboard,
  Library,
  ListFilter,
  MapPin,
  Menu,
  Megaphone,
  PanelLeftClose,
  PanelLeftOpen,
  Pencil,
  Plug,
  Plus,
  Search,
  Settings,
  Sparkles,
  Target,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { CurrentUser } from "@/features/auth/types";
import { getOwnedWorkspace, getProductHomeHref, getWorkspaceContext, slugify } from "@/features/auth/utils";
import { CreatorShortlistPage } from "@/features/creator-shortlist/components/creator-shortlist-page";
import { BrandRecordsPage } from "@/features/workspace/components/brand-records-page";
import { ContractsPage } from "@/features/workspace/components/contracts-page";
import { WalletPayoutsPage } from "@/features/workspace/components/wallet-payouts-page";
import { WorkspaceSettingsPage } from "@/features/workspace/components/settings-page";
import { WorkspaceSectionHeader } from "@/features/workspace/components/workspace-section-header";
import { OverviewPage } from "@/features/workspace/components/overview-page";
import { WorkspaceCampaignApplicationsPanel } from "@/features/workspace/components/workspace-campaign-applications-page";
import type { WorkspaceOverviewResponse } from "@/redux/features/workspace/workspaceTypes";
import { useOnboardAgencyBrandMutation } from "@/redux/features/workspace/workspaceApi";

// Workspace roles that may create, edit, and publish campaigns
const CAMPAIGN_WRITE_ROLES = ["OWNER", "ADMIN", "MANAGER"] as const;

function resolveWorkspaceRole(user: CurrentUser): string {
  if (user.ownedWorkspaces && user.ownedWorkspaces.length > 0) return "OWNER";
  if (user.systemRole === "BRAND" || user.systemRole === "AGENCY") return "OWNER";
  return "MEMBER";
}
import {
  clearWorkspaceCampaignDraft,
  mergeWorkspaceCampaigns,
  readStoredWorkspaceCampaigns,
} from "@/features/workspace/campaign-store";
import {
  createStoredAgencyBrand,
  mergeWorkspaceBrands,
  readStoredAgencyBrands,
  upsertStoredAgencyBrand,
  type AgencyBrandOnboardingInput,
  type StoredAgencyBrand,
} from "@/features/workspace/agency-brand-store";
import { buildWorkspaceExperience, type WorkspaceBrand, type WorkspaceCampaignRecord } from "@/features/workspace/data";
import { AgencyBrandOnboardingDialog } from "@/features/workspace/components/agency-brand-onboarding-dialog";
import {
  fromCampaignRecordToWorkspaceCampaign,
  toCreateCampaignPayload,
  workspaceCampaignToFormValues,
} from "@/features/workspace/campaign-api-mappers";
import {
  useCreateCampaignMutation,
  useListWorkspaceCampaignsQuery,
  usePublishCampaignMutation,
  useUpdateCampaignMutation,
} from "@/redux/features/campaigns/campaignApi";
import type { CampaignStatus } from "@/redux/features/campaigns/campaignTypes";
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
  | { status: "ready"; user: CurrentUser };

type CampaignFilter = "ALL" | "DRAFT" | "OPEN" | "ARCHIVED";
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
  icon: LucideIcon;
  badge?: "Premium";
};

const toneColors = {
  cyan: "bg-cyan-400",
  amber: "bg-amber-400",
  emerald: "bg-emerald-400",
  violet: "bg-violet-400",
  rose: "bg-rose-400",
};

const endedCampaignStatuses = new Set<WorkspaceCampaignRecord["status"]>([
  "Completed",
  "Expired",
  "Cancelled",
]);

const campaignFilterOptions: {
  value: CampaignFilter;
  label: string;
  description: string;
}[] = [
  {
    value: "ALL",
    label: "All campaigns",
    description: "Every campaign in this workspace.",
  },
  {
    value: "OPEN",
    label: "Open / live",
    description: "Campaigns currently accepting or managing creator activity.",
  },
  {
    value: "DRAFT",
    label: "Draft",
    description: "Campaigns still being prepared.",
  },
  {
    value: "ARCHIVED",
    label: "Archived",
    description: "Finished campaigns and campaigns no longer open.",
  },
];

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
  slate: "bg-sidebar-accent text-sidebar-accent-foreground",
  cyan: "bg-cyan-50 text-cyan-700 dark:bg-cyan-300/10 dark:text-cyan-100",
  emerald: "bg-emerald-50 text-emerald-700 dark:bg-emerald-300/10 dark:text-emerald-100",
  amber: "bg-amber-50 text-amber-700 dark:bg-amber-300/10 dark:text-amber-100",
  rose: "bg-rose-50 text-rose-700 dark:bg-rose-300/10 dark:text-rose-100",
};

const workspaceNavPrimary: WorkspaceNavItem[] = [
  { id: "overview", label: "Overview", initials: "OV", tone: "slate", icon: LayoutDashboard },
  { id: "campaign-board", label: "Campaign board", initials: "CP", tone: "slate", icon: Megaphone },
  { id: "applications", label: "Applications", initials: "AP", tone: "slate", icon: ClipboardList },
  {
    id: "creator-shortlist",
    label: "Creator shortlist",
    initials: "CR",
    tone: "slate",
    icon: Users,
    badge: "Premium",
  },
  { id: "brand-records", label: "Brand records", initials: "BR", tone: "slate", icon: Building2 },
  { id: "contracts", label: "Contracts", initials: "CO", tone: "slate", icon: FileText },
  { id: "wallet-payouts", label: "Wallet & payouts", initials: "WA", tone: "slate", icon: CircleDollarSign },
];

const workspaceNavSecondary: WorkspaceNavItem[] = [
  { id: "analytics", label: "Analytics", initials: "AN", tone: "emerald", icon: BarChart3 },
  { id: "templates", label: "Templates", initials: "TM", tone: "cyan", icon: FileText },
  { id: "assets-library", label: "Assets library", initials: "AS", tone: "amber", icon: Library },
  { id: "team-members", label: "Team members", initials: "TE", tone: "slate", icon: Users },
  { id: "integrations", label: "Integrations", initials: "IN", tone: "slate", icon: Plug },
  { id: "settings", label: "Settings", initials: "SE", tone: "rose", icon: Settings },
];

const agencyOnlyWorkspaceSections = new Set<WorkspaceSection>(["brand-records", "contracts"]);
const disabledWorkspaceSections = new Set<WorkspaceSection>([
  "analytics",
  "templates",
  "assets-library",
  "team-members",
  "integrations"
]);

function isWorkspaceSectionAvailable(section: WorkspaceSection, isAgency: boolean) {
  return isAgency || !agencyOnlyWorkspaceSections.has(section);
}

function isWorkspaceSectionDisabled(section: WorkspaceSection) {
  return disabledWorkspaceSections.has(section);
}

function isWorkspaceSectionNavigable(section: WorkspaceSection, isAgency: boolean) {
  return isWorkspaceSectionAvailable(section, isAgency) && !isWorkspaceSectionDisabled(section);
}

function getWorkspacePrimaryNavItems(isAgency: boolean) {
  return workspaceNavPrimary.filter((item) => isWorkspaceSectionAvailable(item.id, isAgency));
}

function parseWorkspaceSection(value: string | null): WorkspaceSection | null {
  if (!value) return null;
  const item = [...workspaceNavPrimary, ...workspaceNavSecondary].find((navItem) => navItem.id === value);
  return item?.id ?? null;
}

function buildWorkspaceUrl({
  slug,
  brandId,
  section,
  campaignId,
}: {
  slug: string;
  brandId?: string | null;
  section?: WorkspaceSection;
  campaignId?: string | null;
}) {
  const params = new URLSearchParams();

  if (brandId) params.set("brandId", brandId);
  if (section && section !== "overview") params.set("section", section);
  if (section === "applications" && campaignId) params.set("campaignId", campaignId);

  const query = params.toString();
  return `/workspace/${slug}${query ? `?${query}` : ""}`;
}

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

function matchesCampaignFilter(campaign: WorkspaceCampaignRecord, filter: CampaignFilter) {
  if (filter === "ALL") return true;
  if (filter === "ARCHIVED") return endedCampaignStatuses.has(campaign.status);
  if (filter === "DRAFT") return campaign.status === "Draft";
  return campaign.status === "Live";
}

function getCampaignStatusFilter(filter: CampaignFilter): CampaignStatus | undefined {
  return filter === "ALL" ? undefined : filter;
}

function campaignMatchesSearch(campaign: WorkspaceCampaignRecord, query: string) {
  const normalizedQuery = query.trim().toLowerCase();

  if (!normalizedQuery) return true;

  return [
    campaign.campaignName,
    campaign.campaignNote,
    campaign.brand,
    campaign.status,
    campaign.campaignType,
    campaign.contentType,
    campaign.visibility,
    campaign.niche,
    campaign.influencerLocation,
    campaign.campaignBudget,
  ].some((value) => value?.toLowerCase().includes(normalizedQuery));
}

function statusBadge(status: WorkspaceCampaignRecord["status"]) {
  return (
    <span
      className={cn(
        "rounded-full border px-2.5 py-0.5 text-[0.65rem] font-semibold uppercase tracking-[0.16em]",
        status === "Live" &&
          "border-emerald-300/25 bg-emerald-300/10 text-emerald-700 dark:text-emerald-100",
        status === "Draft" &&
          "border-slate-200/70 bg-white/80 text-slate-600 dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-200",
        status === "Completed" &&
          "border-cyan-300/30 bg-cyan-300/12 text-cyan-700 dark:text-cyan-100",
        status === "Expired" &&
          "border-amber-300/35 bg-amber-200/18 text-amber-800 dark:text-amber-100",
        status === "Cancelled" &&
          "border-rose-300/30 bg-rose-300/12 text-rose-700 dark:text-rose-100",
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
        "group h-full rounded-[1rem] border border-black/[0.06] bg-white/84 p-3 text-left hover:border-black/[0.12] hover:bg-white dark:border-white/10 dark:bg-white/[0.04] dark:hover:border-white/20 dark:hover:bg-white/[0.08] sm:rounded-[1.25rem] sm:p-5",
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className={cn("size-2.5 rounded-full", toneColors[campaign.tone])} />
          {statusBadge(campaign.status)}
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {campaign.visibility} · {campaign.campaignType}
          </span>
        </div>
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">{campaign.updatedAt}</span>
      </div>

      <div className="mt-2.5 sm:mt-4">
        <h3 className="font-heading text-lg font-semibold leading-6 tracking-[-0.025em] text-slate-950 dark:text-white sm:text-2xl sm:leading-8 sm:tracking-[-0.03em]">
          {campaign.campaignName}
        </h3>
        <p className="mt-1 text-xs leading-5 text-slate-600 dark:text-slate-300 sm:mt-2 sm:text-sm sm:leading-6">{campaign.campaignNote}</p>
      </div>

      <div className="mt-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-2.5 dark:border-white/10 dark:bg-white/[0.05] sm:mt-5 sm:rounded-[1.35rem] sm:p-4">
        <div className="grid grid-cols-2 gap-x-3 gap-y-2 sm:gap-3">
          <div className="min-w-0">
            <p className="text-[0.58rem] font-semibold uppercase tracking-[0.14em] text-slate-500 sm:text-[0.68rem] sm:tracking-[0.16em]">Deliverables</p>
            <p className="mt-0.5 truncate text-xs font-medium text-slate-900 dark:text-white sm:mt-1 sm:text-sm">
              {getDeliverablesSummary(campaign)}
            </p>
          </div>
          <div className="min-w-0">
            <p className="text-[0.58rem] font-semibold uppercase tracking-[0.14em] text-slate-500 sm:text-[0.68rem] sm:tracking-[0.16em]">Match score</p>
            <p className={cn("mt-0.5 truncate text-xs font-semibold sm:mt-1 sm:text-sm", toneText[campaign.tone])}>{campaign.matchScore}/100 fit</p>
          </div>
          <div className="min-w-0">
            <p className="text-[0.58rem] font-semibold uppercase tracking-[0.14em] text-slate-500 sm:text-[0.68rem] sm:tracking-[0.16em]">Creators</p>
            <p className="mt-0.5 truncate text-xs font-medium text-slate-900 dark:text-white sm:mt-1 sm:text-sm">
              {campaign.influencerCount} creator
              {campaign.influencerCount === 1 ? "" : "s"}
              {campaign.minFollowers ? ` • ${campaign.minFollowers.toLocaleString()}+ followers` : ""}
            </p>
          </div>
          <div className="min-w-0">
            <p className="text-[0.58rem] font-semibold uppercase tracking-[0.14em] text-slate-500 sm:text-[0.68rem] sm:tracking-[0.16em]">Budget</p>
            <p className="mt-0.5 truncate text-xs font-medium text-slate-900 dark:text-white sm:mt-1 sm:text-sm">
              {campaign.campaignBudget || "Budget on request"}
            </p>
          </div>
        </div>
      </div>

      <div className="hidden sm:mt-5 sm:grid sm:grid-cols-3 sm:gap-3">
        <div className="rounded-xl border border-slate-200/70 bg-slate-50/80 px-2.5 py-2 dark:border-white/10 dark:bg-white/[0.05] sm:rounded-[1rem] sm:p-3">
          <div className="flex items-center gap-1.5 text-[0.58rem] font-semibold uppercase tracking-[0.14em] text-slate-500 sm:gap-2 sm:text-[0.68rem] sm:tracking-[0.16em]">
            <MapPin className="size-3 sm:size-3.5" />
            Location
          </div>
          <p className="mt-1 truncate text-xs text-slate-900 dark:text-white sm:mt-2 sm:text-sm">
            {campaign.influencerLocation || "Open nationwide"}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200/70 bg-slate-50/80 px-2.5 py-2 dark:border-white/10 dark:bg-white/[0.05] sm:rounded-[1rem] sm:p-3">
          <div className="flex items-center gap-1.5 text-[0.58rem] font-semibold uppercase tracking-[0.14em] text-slate-500 sm:gap-2 sm:text-[0.68rem] sm:tracking-[0.16em]">
            <Target className="size-3 sm:size-3.5" />
            Audience
          </div>
          <p className="mt-1 truncate text-xs text-slate-900 dark:text-white sm:mt-2 sm:text-sm">
            {campaign.ageGroup.min}-{campaign.ageGroup.max} years
            {campaign.niche ? ` • ${campaign.niche}` : ""}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200/70 bg-slate-50/80 px-2.5 py-2 dark:border-white/10 dark:bg-white/[0.05] sm:rounded-[1rem] sm:p-3">
          <div className="flex items-center gap-1.5 text-[0.58rem] font-semibold uppercase tracking-[0.14em] text-slate-500 sm:gap-2 sm:text-[0.68rem] sm:tracking-[0.16em]">
            <CircleDollarSign className="size-3 sm:size-3.5" />
            Timeline
          </div>
          <p className="mt-1 truncate text-xs text-slate-900 dark:text-white sm:mt-2 sm:text-sm">{campaign.applicationWindow}</p>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/70 pt-3 dark:border-white/10 sm:mt-5 sm:gap-3 sm:pt-4">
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
  onFilterChange,
  onPreviewCampaign,
  emptyLabel,
  emptyDescription,
  createHref,
  canWrite,
}: {
  campaigns: WorkspaceCampaignRecord[];
  filter: CampaignFilter;
  onFilterChange: (filter: CampaignFilter) => void;
  onPreviewCampaign: (campaignId: string) => void;
  emptyLabel: string;
  emptyDescription: string;
  createHref: string;
  canWrite: boolean;
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const searchedCampaigns = useMemo(
    () => campaigns.filter((campaign) => campaignMatchesSearch(campaign, searchQuery)),
    [campaigns, searchQuery],
  );
  const hasSearchQuery = searchQuery.trim().length > 0;

  return (
    <section className="flex flex-1 flex-col min-h-0">
      <div className="relative z-10 mb-3 sm:mb-4 sm:rounded-2xl sm:border sm:border-black/[0.06] sm:bg-white/88 sm:p-2.5 sm:shadow-sm sm:backdrop-blur-xl sm:dark:border-white/10 sm:dark:bg-white/[0.05]">
        <div className="grid gap-2 lg:flex lg:items-center lg:justify-between">
          <div className="grid min-w-0 flex-1 grid-cols-2 gap-2 sm:flex sm:items-center">
            <div className="col-span-2 flex min-w-0 items-center gap-2 sm:contents">
              <label className="relative flex min-h-9 min-w-0 flex-1 items-center rounded-full border border-slate-200/80 bg-white px-3 shadow-sm transition focus-within:border-slate-300 dark:border-white/10 dark:bg-white/[0.04] sm:min-h-10 sm:px-3.5 lg:max-w-[28rem]">
                <Search className="mr-2.5 size-4 shrink-0 text-slate-400" />
                <input
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Search campaigns..."
                  className="h-full min-w-0 flex-1 bg-transparent text-[0.82rem] font-medium text-slate-900 outline-none placeholder:text-slate-400 dark:text-white dark:placeholder:text-slate-500 sm:text-sm"
                />
              </label>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    aria-label="Open campaign filters"
                    className="inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-slate-200/80 bg-white text-slate-700 shadow-sm transition hover:border-slate-300 hover:text-slate-950 data-[state=open]:border-slate-950 data-[state=open]:text-slate-950 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200 dark:hover:border-white/20 dark:hover:text-white dark:data-[state=open]:border-white dark:data-[state=open]:text-white sm:hidden"
                  >
                    <ListFilter className="size-4" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="end"
                  sideOffset={8}
                  className="w-64 rounded-2xl border-slate-200/80 bg-white p-2 shadow-[0_14px_36px_rgba(15,23,42,0.14)] dark:border-white/10 dark:bg-slate-950 sm:hidden"
                >
                  <DropdownMenuLabel>Status</DropdownMenuLabel>
                  <DropdownMenuRadioGroup
                    value={filter}
                    onValueChange={(value) => onFilterChange(value as CampaignFilter)}
                  >
                    {campaignFilterOptions.map((option) => (
                      <DropdownMenuRadioItem
                        key={option.value}
                        value={option.value}
                        onSelect={(event) => event.preventDefault()}
                        className="rounded-xl py-2 text-sm font-medium text-slate-700 focus:bg-slate-100 focus:text-slate-950 data-[state=checked]:bg-slate-100 data-[state=checked]:text-slate-950 dark:text-slate-200 dark:focus:bg-white/[0.08] dark:focus:text-white dark:data-[state=checked]:bg-white/[0.08] dark:data-[state=checked]:text-white"
                      >
                        {option.label}
                      </DropdownMenuRadioItem>
                    ))}
                  </DropdownMenuRadioGroup>
                </DropdownMenuContent>
              </DropdownMenu>

              {canWrite ? (
                <Button
                  asChild
                  size="icon"
                  className="size-9 shrink-0 rounded-full bg-slate-950 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950 sm:hidden"
                >
                  <Link href={createHref} aria-label="Create campaign">
                    <Plus className="size-4" />
                  </Link>
                </Button>
              ) : null}
            </div>

            <Select
              value={filter}
              onValueChange={(value) => onFilterChange(value as CampaignFilter)}
            >
              <SelectTrigger
                aria-label="Filter campaigns"
                className="hidden min-h-9 w-full rounded-full border-slate-200/80 bg-white px-3 py-0 text-[0.82rem] font-semibold text-slate-700 shadow-sm hover:border-slate-300 hover:text-slate-950 focus:border-slate-300 focus:ring-0 data-[state=open]:border-slate-300 data-[state=open]:bg-slate-50 data-[state=open]:text-slate-950 data-[state=open]:ring-0 dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-200 dark:hover:border-white/20 dark:hover:text-white dark:data-[state=open]:bg-white/[0.08] sm:flex sm:min-h-10 sm:w-48 sm:px-3.5 sm:text-sm"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent
                position="item-aligned"
                className="w-48 rounded-xl border-black/[0.08] shadow-[0_14px_40px_rgba(15,23,42,0.14)] dark:border-white/10"
              >
                {campaignFilterOptions.map((option) => (
                  <SelectItem
                    key={option.value}
                    value={option.value}
                    className="rounded-lg py-2 pl-2.5 pr-8 text-sm font-medium focus:bg-slate-100 focus:text-slate-950 data-[state=checked]:bg-slate-100 data-[state=checked]:text-slate-950 dark:focus:bg-white/[0.08] dark:focus:text-white dark:data-[state=checked]:bg-white/[0.08] dark:data-[state=checked]:text-white"
                  >
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

          </div>

          {canWrite ? (
            <Button
              asChild
              className="hidden h-9 w-full shrink-0 rounded-full bg-slate-950 px-4 text-[0.82rem] font-semibold text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950 sm:inline-flex sm:h-10 sm:w-auto sm:text-sm"
            >
              <Link href={createHref}>
                <Plus className="size-4" />
                Create campaign
              </Link>
            </Button>
          ) : null}
        </div>
      </div>

      {/* Scrollable Cards Area - ONLY this part scrolls */}
      <div className="flex-1 min-h-0 overflow-auto pb-8 pr-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {searchedCampaigns.length > 0 ? (
          <div className="grid gap-4 xl:grid-cols-2">
            {searchedCampaigns.map((campaign) => (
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
              {hasSearchQuery ? "No campaigns found" : emptyLabel}
            </p>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              {hasSearchQuery
                ? "Try another campaign title, brand, niche, or status."
                : emptyDescription}
            </p>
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


function WorkspaceSidebarNavItem({
  item,
  active,
  collapsed,
  disabled = false,
  onSelect,
}: {
  item: WorkspaceNavItem;
  active: boolean;
  collapsed: boolean;
  disabled?: boolean;
  onSelect: (section: WorkspaceSection) => void;
}) {
  const Icon = item.icon;
  const isPremium = item.badge === "Premium";
  const button = (
    <button
      type="button"
      disabled={disabled}
      aria-disabled={disabled}
      onClick={() => {
        if (!disabled) onSelect(item.id);
      }}
      aria-label={collapsed ? item.label : undefined}
      className={cn(
        "flex h-11 w-full cursor-pointer items-center rounded-xl text-left text-sm font-semibold transition-all",
        collapsed ? "justify-center px-0" : "gap-3 px-3",
        disabled
          ? "cursor-not-allowed text-sidebar-foreground/35 opacity-55"
          : active
          ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-sm"
          : "text-sidebar-foreground/78 hover:bg-gray-200/60 hover:text-sidebar-accent-foreground dark:hover:bg-gray-200/10",
      )}
    >
      <span
        className={cn(
          "inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-xs font-bold",
          disabled
            ? "bg-sidebar-accent/60 text-sidebar-foreground/35"
            : active
            ? "bg-sidebar-primary-foreground/15 text-sidebar-primary-foreground"
            : navToneClasses[item.tone],
        )}
      >
        <Icon className="size-4" />
      </span>
      <span className={cn("min-w-0 flex-1 truncate", collapsed && "sr-only")}>{item.label}</span>
      {disabled && !collapsed ? (
        <span className="inline-flex shrink-0 rounded-full border border-sidebar-border bg-sidebar-accent/45 px-2.5 py-1 text-[0.62rem] font-bold uppercase tracking-[0.12em] text-sidebar-foreground/45">
          Disabled
        </span>
      ) : isPremium && !collapsed ? (
        <span
          className={cn(
            "inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-1 text-[0.62rem] font-bold uppercase tracking-[0.12em]",
            active
              ? "border-amber-200/50 bg-amber-100 text-amber-800 dark:border-amber-300/30 dark:bg-amber-300/18 dark:text-amber-100"
              : "border-amber-300/35 bg-amber-50 text-amber-700 dark:border-amber-300/20 dark:bg-amber-300/10 dark:text-amber-100",
          )}
        >
          <Sparkles className="size-3" />
          Premium
        </span>
      ) : active && !collapsed ? (
        <span className="rounded-full bg-sidebar-primary-foreground/15 px-3 py-1 text-xs font-bold text-sidebar-primary-foreground">
          Active
        </span>
      ) : null}
    </button>
  );

  if (!collapsed) return button;

  return (
    <Tooltip>
      <TooltipTrigger asChild>{button}</TooltipTrigger>
      <TooltipContent side="right">
        {disabled ? `${item.label} · Disabled` : isPremium ? `${item.label} · Premium` : item.label}
      </TooltipContent>
    </Tooltip>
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
  const primaryNavItems = getWorkspacePrimaryNavItems(isAgency);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const workspaceAvatar = (className?: string) => (
    <Avatar
      className={cn(
        "size-11 border border-sidebar-border bg-sidebar-accent text-sidebar-accent-foreground",
        className,
      )}
    >
      <AvatarFallback className="text-sm font-semibold">{getInitials(experience.workspaceName)}</AvatarFallback>
    </Avatar>
  );

  return (
    <aside
      className={cn(
        "hidden h-full shrink-0 py-5 transition-[width] duration-300 xl:block",
        isCollapsed ? "w-20" : "w-72",
      )}
    >
      <div className="flex h-full min-h-0 flex-col overflow-hidden">
        <TooltipProvider delayDuration={120}>
          <section
            className={cn(
              "relative flex min-h-0 flex-1 flex-col overflow-hidden rounded-[1.75rem] border border-sidebar-border bg-sidebar text-sidebar-foreground shadow-sm backdrop-blur-xl",
              isCollapsed ? "p-3" : "p-4",
            )}
          >
            <div
              className={cn(
                "shrink-0 border-b border-sidebar-border",
                isCollapsed ? "pb-3" : "pb-4",
              )}
            >
              <div className={cn("flex gap-3", isCollapsed ? "items-center justify-center" : "items-start")}>
                {isCollapsed ? (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        type="button"
                        onClick={() => setIsCollapsed(false)}
                        className="group relative flex size-11 cursor-e-resize items-center justify-center rounded-xl outline-none transition hover:bg-gray-200/60 focus-visible:ring-2 focus-visible:ring-sidebar-ring/40 dark:hover:bg-gray-200/10"
                        aria-label="Open sidebar"
                      >
                        {workspaceAvatar("transition-opacity group-hover:opacity-0")}
                        <span className="absolute inset-0 flex items-center justify-center opacity-0 transition-opacity group-hover:opacity-100">
                          <PanelLeftOpen className="size-5 text-sidebar-accent-foreground" />
                        </span>
                      </button>
                    </TooltipTrigger>
                    <TooltipContent side="right">Open sidebar</TooltipContent>
                  </Tooltip>
                ) : (
                  workspaceAvatar()
                )}
                {!isCollapsed ? (
                  <div className="min-w-0 flex-1">
                    <p className="font-heading truncate text-lg font-semibold tracking-[-0.02em] text-sidebar-foreground">
                      {experience.workspaceName}
                    </p>
                    <span className="mt-1 inline-block truncate rounded-full border border-cyan-300/20 bg-cyan-300/10 px-2 py-0.5 text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-cyan-700 dark:text-cyan-100">
                      {experience.roleLabel}
                    </span>
                  </div>
                ) : null}
                {!isCollapsed ? (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        className="mt-0.5 size-9 cursor-w-resize rounded-xl text-sidebar-foreground/65 hover:bg-gray-200/60 hover:text-sidebar-accent-foreground dark:hover:bg-gray-200/10"
                        onClick={() => setIsCollapsed(true)}
                        aria-label="Close sidebar"
                      >
                        <PanelLeftClose className="size-4" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent side="bottom">Close sidebar</TooltipContent>
                  </Tooltip>
                ) : null}
              </div>
            </div>
            <div
              className={cn(
                "min-h-0 flex-1 overflow-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
                isCollapsed ? "pt-3" : "pr-1 pt-5",
              )}
            >
              {!isCollapsed ? (
                <p className="text-[0.68rem] truncate font-semibold uppercase tracking-[0.16em] text-sidebar-foreground/60">
                  Brand operations
                </p>
              ) : null}
              <nav className={cn("space-y-3", !isCollapsed && "mt-4")} aria-label="Workspace sections">
                {primaryNavItems.map((item) => (
                  <WorkspaceSidebarNavItem
                    key={item.id}
                    item={item}
                    active={activeSection === item.id}
                    collapsed={isCollapsed}
                    disabled={isWorkspaceSectionDisabled(item.id)}
                    onSelect={onSectionChange}
                  />
                ))}
              </nav>

              <div className="my-5 h-px bg-sidebar-border" />

              {!isCollapsed ? (
                <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-sidebar-foreground/60">More</p>
              ) : null}
              <nav className={cn("space-y-3", !isCollapsed && "mt-4")} aria-label="Workspace tools">
                {workspaceNavSecondary.map((item) => (
                  <WorkspaceSidebarNavItem
                    key={item.id}
                    item={item}
                    active={activeSection === item.id}
                    collapsed={isCollapsed}
                    disabled={isWorkspaceSectionDisabled(item.id)}
                    onSelect={onSectionChange}
                  />
                ))}
              </nav>

              {!isCollapsed && (brands.length > 1 || (isAgency && canWrite)) ? (
                <div className="mt-5 rounded-[1.2rem] border border-sidebar-border bg-sidebar-accent/45 p-3">
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-sidebar-foreground/60">
                      Brand context
                    </p>
                    {isAgency && canWrite ? (
                      <button
                        type="button"
                        onClick={onAddBrand}
                        className="rounded-full border border-sidebar-border bg-sidebar px-2.5 py-1 text-xs font-semibold text-sidebar-foreground hover:bg-gray-200/60 dark:hover:bg-gray-200/10"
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
                              ? "border-sidebar-primary/40 bg-sidebar shadow-sm"
                              : "border-transparent text-sidebar-foreground/80 hover:bg-gray-200/60 dark:hover:bg-gray-200/10",
                          )}
                        >
                          <p className="truncate text-sm font-semibold text-sidebar-foreground">{brand.name}</p>
                          <p className="mt-0.5 text-xs text-sidebar-foreground/60">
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
        </TooltipProvider>
      </div>
    </aside>
  );
}


function resolveWorkspaceLogoUrl(user: CurrentUser) {
  return user.systemRole === "AGENCY"
    ? user.agencyProfile?.logoUrl
    : user.brandProfile?.logoUrl;
}

function WorkspaceLogoMark({
  name,
  logoUrl,
  className,
}: {
  name: string;
  logoUrl?: string | null;
  className?: string;
}) {
  return (
    <Avatar className={cn("border border-sidebar-border bg-sidebar-accent text-sidebar-accent-foreground", className)}>
      {logoUrl ? <AvatarImage src={logoUrl} alt={`${name} logo`} /> : null}
      <AvatarFallback className="text-sm font-semibold">{getInitials(name)}</AvatarFallback>
    </Avatar>
  );
}

function WorkspaceMobileMenu({
  user,
  experience,
  isAgency,
  canWrite,
  brands,
  campaigns,
  activeBrandId,
  activeSection,
  navItems,
  eyebrow = "Workspace",
  createHref,
  onBrandChange,
  onAddBrand,
  onSectionChange,
}: {
  user: CurrentUser;
  experience: ReturnType<typeof buildWorkspaceExperience>;
  isAgency: boolean;
  canWrite: boolean;
  brands: WorkspaceBrand[];
  campaigns: WorkspaceCampaignRecord[];
  activeBrandId: string;
  activeSection: WorkspaceSection;
  navItems: WorkspaceNavItem[];
  eyebrow?: string;
  createHref?: string;
  onBrandChange: (brandId: string) => void;
  onAddBrand: () => void;
  onSectionChange: (section: WorkspaceSection) => void;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const activeItem = navItems.find((item) => item.id === activeSection);
  const workspaceLogoUrl = resolveWorkspaceLogoUrl(user);
  const showCreateCampaignAction = canWrite && activeSection === "applications" && Boolean(createHref);

  function handleSectionSelect(section: WorkspaceSection) {
    onSectionChange(section);
    setIsOpen(false);
  }

  function handleBrandSelect(brandId: string) {
    onBrandChange(brandId);
    setIsOpen(false);
  }

  function handleAddBrand() {
    onAddBrand();
    setIsOpen(false);
  }

  return (
    <section className="xl:hidden border-b border-slate-200/70 bg-background/88 py-3 backdrop-blur-xl dark:border-white/10">
      <div className="flex items-center gap-3">
        <Sheet open={isOpen} onOpenChange={setIsOpen}>
          <SheetTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="size-11 shrink-0 rounded-xl border border-slate-200/70 bg-white text-slate-950 shadow-sm hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.04] dark:text-white dark:hover:bg-white/[0.08]"
              aria-label="Open workspace menu"
            >
              <Menu className="size-5" />
            </Button>
          </SheetTrigger>
          <SheetContent className="w-[min(23rem,calc(100vw-1.25rem))] border-sidebar-border bg-sidebar p-0 text-sidebar-foreground">
            <SheetHeader className="border-b border-sidebar-border p-5 pr-12 text-left">
              <div className="flex items-center gap-3">
                <WorkspaceLogoMark
                  name={experience.workspaceName}
                  logoUrl={workspaceLogoUrl}
                  className="size-12 shrink-0"
                />
                <div className="min-w-0">
                  <SheetTitle className="truncate text-sidebar-foreground">
                    {experience.workspaceName}
                  </SheetTitle>
                  <SheetDescription className="mt-1 truncate text-sidebar-foreground/62">
                    {experience.roleLabel}
                  </SheetDescription>
                </div>
              </div>
            </SheetHeader>

            <div className="min-h-0 flex-1 overflow-y-auto p-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {(brands.length > 1 || (isAgency && canWrite)) ? (
                <div className="mb-6">
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-sidebar-foreground/60">
                      Brand context
                    </p>
                    {isAgency && canWrite ? (
                      <button
                        type="button"
                        onClick={handleAddBrand}
                        className="inline-flex items-center gap-1.5 rounded-full border border-sidebar-border bg-sidebar-accent px-3 py-1.5 text-xs font-semibold text-sidebar-foreground transition hover:bg-gray-200/60 dark:hover:bg-gray-200/10"
                      >
                        <Plus className="size-3.5" />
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
                          onClick={() => handleBrandSelect(brand.id)}
                          className={cn(
                            "w-full rounded-xl border px-3 py-2.5 text-left transition",
                            activeBrandId === brand.id
                              ? "border-sidebar-primary/40 bg-sidebar-accent text-sidebar-foreground shadow-sm"
                              : "border-transparent text-sidebar-foreground/78 hover:bg-gray-200/60 dark:hover:bg-gray-200/10",
                          )}
                        >
                          <p className="truncate text-sm font-semibold">{brand.name}</p>
                          <p className="mt-0.5 text-xs text-sidebar-foreground/58">
                            {brandCampaignCount} campaign{brandCampaignCount === 1 ? "" : "s"}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : null}

              <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-sidebar-foreground/60">
                Workspace sections
              </p>
              <nav className="mt-4 space-y-2.5" aria-label="Workspace menu">
                {navItems.map((item) => (
                  <WorkspaceSidebarNavItem
                    key={item.id}
                    item={item}
                    active={activeSection === item.id}
                    collapsed={false}
                    disabled={isWorkspaceSectionDisabled(item.id)}
                    onSelect={handleSectionSelect}
                  />
                ))}
              </nav>
            </div>
          </SheetContent>
        </Sheet>
        <div className="min-w-0 flex-1">
          <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
            {eyebrow}
          </p>
          <p className="font-heading truncate text-xl font-semibold tracking-[-0.02em] text-slate-950 dark:text-white">
            {activeItem?.label ?? "Overview"}
          </p>
        </div>
        {showCreateCampaignAction && createHref ? (
          <Button
            asChild
            size="icon"
            className="size-11 shrink-0 rounded-xl bg-slate-950 text-white shadow-sm hover:bg-slate-800 dark:bg-white dark:text-slate-950"
          >
            <Link href={createHref} aria-label="Create campaign">
              <Plus className="size-5" />
            </Link>
          </Button>
        ) : null}
      </div>
    </section>
  );
}



function WorkspaceSectionPlaceholder({ section }: { section: WorkspaceSection }) {
  const item = [...workspaceNavPrimary, ...workspaceNavSecondary].find((navItem) => navItem.id === section);
  const description =
    "This section is now represented in the workspace sidebar. I started with the Overview page, and this canvas is ready for the next detailed page build.";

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

function WorkspaceApplicationsCampaignPicker({
  campaigns,
  isLoading,
  canWrite,
  createHref,
  onSelectCampaign,
  onOpenCampaignBoard,
}: {
  campaigns: WorkspaceCampaignRecord[];
  isLoading: boolean;
  canWrite: boolean;
  createHref: string;
  onSelectCampaign: (campaignId: string) => void;
  onOpenCampaignBoard: () => void;
}) {
  const reviewableCampaigns = campaigns.filter((campaign) => campaign.canReviewApplications);

  return (
    <section className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <WorkspaceSectionHeader
        eyebrow="Campaign applications"
        title="Choose a campaign to review applications"
        description={
          isLoading
            ? "Loading live campaigns before opening the campaign-specific application review."
            : "Applications stay scoped to one campaign at a time, so creator decisions never bleed across briefs."
        }
        compactOnMobile
        className="hidden sm:flex"
        actions={
          <>
            <Button
              type="button"
              variant="ghost"
              className="rounded-full border border-slate-200/70 bg-white/84 text-slate-950 hover:bg-white dark:border-white/10 dark:bg-white/[0.05] dark:text-white dark:hover:bg-white/[0.1]"
              onClick={onOpenCampaignBoard}
            >
              Campaign board
            </Button>
            {canWrite ? (
              <Button
                asChild
                className="rounded-full bg-slate-950 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950"
              >
                <Link href={createHref}>Create campaign</Link>
              </Button>
            ) : null}
          </>
        }
      />

      <div className="min-h-0 flex-1 overflow-auto pb-8 pr-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {reviewableCampaigns.length ? (
          <div className="grid gap-4 xl:grid-cols-2">
            {reviewableCampaigns.map((campaign) => (
              <article
                key={campaign.id}
                className="rounded-[1.55rem] border border-slate-200/70 bg-white/84 p-5  dark:border-white/10 dark:bg-white/4 dark:hover:bg-white/8"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <div className={cn("size-2.5 rounded-full", toneColors[campaign.tone])} />
                    {statusBadge(campaign.status)}
                    <span className="rounded-full border border-slate-200/70 bg-white/80 px-2.5 py-0.5 text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-slate-600 dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-300">
                      {campaign.campaignType}
                    </span>
                  </div>
                  <span className="rounded-full border border-slate-200/50 bg-slate-100/5 px-3 py-1.5 text-xs font-semibold text-black dark:border-white/5 dark:bg-white dark:text-slate-950">
                    {campaign.applicationCount ?? 0} application{(campaign.applicationCount ?? 0) === 1 ? "" : "s"}
                  </span>
                </div>

                <h3 className="font-heading mt-4 text-2xl font-semibold tracking-[-0.03em] text-slate-950 dark:text-white">
                  {campaign.campaignName}
                </h3>
                <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
                  {campaign.campaignNote}
                </p>

                <div className="mt-5 rounded-xl border border-border/70 bg-muted/55 p-4">
                  <div className="grid gap-3 sm:grid-cols-3">
                    <div>
                      <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                        Deliverables
                      </p>
                      <p className="mt-1 text-sm font-medium text-foreground">
                        {getDeliverablesSummary(campaign)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                        Budget
                      </p>
                      <p className="mt-1 text-sm font-medium text-foreground">
                        {campaign.campaignBudget || "Budget on request"}
                      </p>
                    </div>
                    <div>
                      <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                        Creators
                      </p>
                      <p className={cn("mt-1 text-sm font-semibold", toneText[campaign.tone])}>
                        {campaign.influencerCount} needed
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/70 pt-4 dark:border-white/10">
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Review only applications submitted to this campaign.
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    className="rounded-full cursor-pointer "
                    onClick={() => onSelectCampaign(campaign.id)}
                  >
                    Open applications
                    <ChevronRight className="size-4" />
                  </Button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-[1.6rem] border border-slate-200/70 bg-white/84 py-16 text-center shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04]">
            <Users className="mx-auto size-8 text-slate-400/50" />
            <p className="mt-4 text-sm font-medium text-slate-900 dark:text-white">
              {isLoading ? "Loading campaigns..." : "No campaigns are ready for application review"}
            </p>
            <p className="mx-auto mt-1 max-w-md text-sm leading-6 text-slate-500 dark:text-slate-400">
              Publish a campaign from the campaign board first. Once creators apply, the applications tab opens the
              review UI for that campaign only.
            </p>
            <Button
              type="button"
              variant="outline"
              className="mt-5 rounded-full border-slate-200/70 bg-white/84 text-slate-950 hover:bg-white dark:border-white/10 dark:bg-white/[0.05] dark:text-white"
              onClick={onOpenCampaignBoard}
            >
              Campaign board
            </Button>
          </div>
        )}
      </div>
    </section>
  );
}

function CampaignDetailPanel({
  campaign,
  onClose,
  slug,
  onLaunch,
  onOpenApplications,
  canWrite,
  isLaunching,
  isLocalDraft,
  launchError,
}: {
  campaign: WorkspaceCampaignRecord | null;
  onClose: () => void;
  slug: string;
  onLaunch: (campaignId: string) => Promise<boolean>;
  onOpenApplications: (campaignId: string) => void;
  canWrite: boolean;
  isLaunching: boolean;
  isLocalDraft: boolean;
  launchError: string | null;
}) {
  if (!campaign) return null;

  return (
    <>
      <div
        className="fixed inset-0 z-[60] bg-slate-950/20 backdrop-blur-sm transition-opacity dark:bg-slate-950/40"
        onClick={onClose}
      />
      <div className="fixed inset-y-0 right-0 z-[70] flex w-full max-w-md flex-col overflow-hidden border-l border-slate-200 bg-white shadow-2xl transition-transform dark:border-white/10 dark:bg-slate-950 sm:max-w-lg">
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
                  const launched = await onLaunch(campaign.id);
                  if (launched) onClose();
                }}
                disabled={isLaunching}
              >
                {isLaunching ? "Launching..." : isLocalDraft ? "Save to server & launch" : "Launch"}
              </Button>
            ) : null}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {launchError ? (
            <p className="mb-4 rounded-2xl border border-rose-200/70 bg-rose-50 px-4 py-3 text-sm leading-6 text-rose-700 dark:border-rose-300/20 dark:bg-rose-400/10 dark:text-rose-100">
              {launchError}
            </p>
          ) : null}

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
                    <Button
                      type="button"
                      className="mt-4 rounded-full bg-slate-950 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950"
                      onClick={() => onOpenApplications(campaign.id)}
                    >
                      View applications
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

function WorkspaceReadyView({
  user,
  slug,
  initialOverviewData,
}: {
  user: CurrentUser;
  slug: string;
  initialOverviewData?: WorkspaceOverviewResponse | null;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const experience = useMemo(() => buildWorkspaceExperience(user), [user]);
  const isAgency = experience.canManageMultipleBrands;
  const [filter, setFilter] = useState<CampaignFilter>("ALL");
  const [onboardAgencyBrandMutation] = useOnboardAgencyBrandMutation();
  const requestedSection = parseWorkspaceSection(searchParams.get("section"));
  const requestedApplicationsCampaignId = searchParams.get("campaignId");
  const [manualActiveSection, setManualActiveSection] = useState<WorkspaceSection>(() => requestedSection ?? "overview");
  const [previewCampaignId, setPreviewCampaignId] = useState<string | null>(null);
  const [managedBrands, setManagedBrands] = useState<StoredAgencyBrand[]>(() =>
    user.systemRole === "AGENCY" ? readStoredAgencyBrands(slug) : [],
  );
  const [isBrandDialogOpen, setIsBrandDialogOpen] = useState(false);
  const [campaignLaunchError, setCampaignLaunchError] = useState<string | null>(null);
  const [storedCampaigns, setStoredCampaigns] = useState<WorkspaceCampaignRecord[]>(() =>
    readStoredWorkspaceCampaigns(slug),
  );
  const workspaceId = useMemo(() => resolveWorkspaceId(user), [user]);
  const campaignStatusFilter = getCampaignStatusFilter(filter);

  const { data: serverCampaigns = [], isLoading: isCampaignsLoading } = useListWorkspaceCampaignsQuery(
    { workspaceId: workspaceId ?? "" },
    { skip: !workspaceId },
  );
  const {
    data: filteredServerCampaigns = [],
    isLoading: isFilteredCampaignsLoading,
    isFetching: isFilteredCampaignsFetching,
  } = useListWorkspaceCampaignsQuery(
    { workspaceId: workspaceId ?? "", status: campaignStatusFilter },
    { skip: !workspaceId || !campaignStatusFilter },
  );

  const [publishCampaign, { isLoading: isPublishingCampaign }] = usePublishCampaignMutation();
  const [createCampaign, { isLoading: isCreatingCampaign }] = useCreateCampaignMutation();
  const [updateCampaign, { isLoading: isUpdatingCampaign }] = useUpdateCampaignMutation();
  const isLaunchingCampaign = isPublishingCampaign || isCreatingCampaign || isUpdatingCampaign;

  // Phase 6: resolve workspace role and derive write capability
  const workspaceRole = resolveWorkspaceRole(user);
  const canWrite = CAMPAIGN_WRITE_ROLES.includes(workspaceRole as (typeof CAMPAIGN_WRITE_ROLES)[number]);
  const workspaceNavItems = useMemo(
    () => [...getWorkspacePrimaryNavItems(isAgency), ...workspaceNavSecondary],
    [isAgency],
  );
  const requestedWorkspaceSection =
    requestedSection && isWorkspaceSectionNavigable(requestedSection, isAgency) ? requestedSection : null;
  const activeWorkspaceSection =
    requestedWorkspaceSection ??
    (isWorkspaceSectionNavigable(manualActiveSection, isAgency) ? manualActiveSection : "overview");

  const mappedServerCampaigns = useMemo(
    () => serverCampaigns.map(fromCampaignRecordToWorkspaceCampaign),
    [serverCampaigns],
  );
  const mappedFilteredServerCampaigns = useMemo(
    () =>
      (campaignStatusFilter ? filteredServerCampaigns : serverCampaigns).map(
        fromCampaignRecordToWorkspaceCampaign,
      ),
    [campaignStatusFilter, filteredServerCampaigns, serverCampaigns],
  );
  const serverCampaignIds = useMemo(
    () => new Set(serverCampaigns.map((campaign) => campaign.id)),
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
  const boardCampaigns = useMemo(() => {
    return mergeWorkspaceCampaigns(mappedFilteredServerCampaigns, storedCampaigns);
  }, [mappedFilteredServerCampaigns, storedCampaigns]);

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

  useEffect(() => {
    if (!requestedSection || isWorkspaceSectionNavigable(requestedSection, isAgency)) return;

    router.replace(
      buildWorkspaceUrl({
        slug,
        brandId: activeBrandId,
      }),
      { scroll: false },
    );
  }, [activeBrandId, isAgency, requestedSection, router, slug]);

  const activeBrand = brands.find((brand) => brand.id === activeBrandId) ?? brands[0] ?? null;

  const brandCampaigns = useMemo(() => {
    if (!activeBrand) return [];
    return campaigns.filter((campaign) => campaign.brandId === activeBrand.id);
  }, [activeBrand, campaigns]);

  const visibleCampaigns = useMemo(() => {
    if (!activeBrand) return [];
    return boardCampaigns
      .filter((campaign) => campaign.brandId === activeBrand.id)
      .filter((campaign) => matchesCampaignFilter(campaign, filter));
  }, [activeBrand, boardCampaigns, filter]);

  const previewCampaign = campaigns.find((campaign) => campaign.id === previewCampaignId) ?? null;
  const isPreviewCampaignLocalDraft = Boolean(
    previewCampaign && storedCampaigns.some((campaign) => campaign.id === previewCampaign.id) && !serverCampaignIds.has(previewCampaign.id),
  );
  const applicationsCampaign =
    campaigns.find((campaign) => campaign.id === requestedApplicationsCampaignId) ?? null;

  const campaignSectionTitle = isAgency ? `${activeBrand?.name ?? "Brand"} campaign board` : "Campaign board";

  const campaignSectionDescription = isAgency
    ? "Use the active brand view to filter campaign status, then open the fuller campaign cards for quick reviews."
    : "Browse richer campaign cards with better summaries, clearer targeting details, and faster scanability for internal review.";
  const createCampaignHref = `/workspace/${slug}/campaigns/new${activeBrand ? `?brandId=${activeBrand.id}` : ""}`;
  const isCampaignBoardLoading = campaignStatusFilter
    ? isFilteredCampaignsLoading || isFilteredCampaignsFetching
    : isCampaignsLoading;

  function handleSectionChange(section: WorkspaceSection) {
    if (!isWorkspaceSectionNavigable(section, isAgency)) return;

    const nextSection = section;
    setManualActiveSection(nextSection);
    startTransition(() => {
      router.replace(
        buildWorkspaceUrl({
          slug,
          brandId: activeBrandId,
          section: nextSection,
          campaignId: nextSection === "applications" ? requestedApplicationsCampaignId : null,
        }),
        { scroll: false },
      );
    });
  }

  function handleBrandChange(brandId: string) {
    setSelectedBrandId(brandId);
    setPreviewCampaignId(null);
    setCampaignLaunchError(null);
    startTransition(() => {
      router.replace(
        buildWorkspaceUrl({
          slug,
          brandId,
          section: activeWorkspaceSection,
        }),
        { scroll: false },
      );
    });
  }

  function handleOpenCampaignApplications(campaignId: string) {
    setPreviewCampaignId(null);
    setCampaignLaunchError(null);
    setManualActiveSection("applications");
    startTransition(() => {
      router.replace(
        buildWorkspaceUrl({
          slug,
          brandId: activeBrandId,
          section: "applications",
          campaignId,
        }),
        { scroll: false },
      );
    });
  }

  function handleWorkspaceIdentitySaved(nextSlug: string) {
    startTransition(() => {
      router.replace(
        buildWorkspaceUrl({
          slug: nextSlug,
          brandId: activeBrandId,
          section: activeWorkspaceSection,
          campaignId:
            activeWorkspaceSection === "applications"
              ? requestedApplicationsCampaignId
              : null,
        }),
        { scroll: false },
      );
      router.refresh();
    });
  }

  function handlePreviewCampaign(campaignId: string) {
    setCampaignLaunchError(null);
    setPreviewCampaignId(campaignId);
  }

  async function handleAgencyBrandCreated(input: AgencyBrandOnboardingInput) {
    const relation = await onboardAgencyBrandMutation(input).unwrap();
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
    startTransition(() => {
      router.replace(
        buildWorkspaceUrl({
          slug,
          brandId: brand.id,
          section: activeWorkspaceSection,
        }),
        { scroll: false },
      );
    });

    return brand;
  }

  function isServerCampaignId(value: string) {
    return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
  }

  function isNotFoundError(error: unknown) {
    const status = (error as { status?: number | string })?.status;
    const dataStatus = (error as { data?: { statusCode?: number } })?.data?.statusCode;
    return status === 404 || status === "404" || dataStatus === 404;
  }

  function getMutationErrorMessage(error: unknown, fallback: string) {
    if (error instanceof Error) return error.message;
    return (error as { data?: { message?: string } })?.data?.message ?? fallback;
  }

  async function handleLaunch(campaignId: string) {
    setCampaignLaunchError(null);
    const storedCampaign = readStoredWorkspaceCampaigns(slug).find((campaign) => campaign.id === campaignId);

    try {
      if (storedCampaign) {
        const payload = toCreateCampaignPayload(workspaceCampaignToFormValues(storedCampaign));
        let serverCampaignId = campaignId;

        if (isServerCampaignId(campaignId)) {
          try {
            await updateCampaign({ id: campaignId, body: payload }).unwrap();
          } catch (error) {
            if (!isNotFoundError(error)) throw error;
            const created = await createCampaign(payload).unwrap();
            serverCampaignId = created.id;
          }
        } else {
          const created = await createCampaign(payload).unwrap();
          serverCampaignId = created.id;
        }

        await publishCampaign(serverCampaignId).unwrap();
        clearWorkspaceCampaignDraft(slug, campaignId);
        setStoredCampaigns(readStoredWorkspaceCampaigns(slug));
        return true;
      }

      await publishCampaign(campaignId).unwrap();
      return true;
    } catch (error) {
      setCampaignLaunchError(
        getMutationErrorMessage(error, "We could not save this draft on the server. It is still saved locally."),
      );
      return false;
    }
  }

  return (
    <main className="app-shell relative h-[calc(100dvh-3.5rem)] min-h-[calc(100dvh-3.5rem)] overflow-hidden text-slate-900 dark:text-slate-100">
      <div className="app-shell-overlay" />
      <div className="app-shell-grid" />
      <div className="absolute -left-40 top-20 size-96 rounded-full bg-cyan-400/12 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 -right-16 size-104 rounded-full bg-violet-400/12 blur-3xl pointer-events-none" />

      {/* Main Layout - Full height, no outer scroll */}
      <div className="relative mx-auto flex h-full min-h-0 w-full max-w-[1280px] gap-6 overflow-hidden px-4 sm:px-6 lg:px-8">
        <WorkspaceSidebar
          experience={experience}
          isAgency={isAgency}
          canWrite={canWrite}
          brands={brands}
          campaigns={campaigns}
          activeBrandId={activeBrandId}
          activeSection={activeWorkspaceSection}
          onBrandChange={handleBrandChange}
          onAddBrand={() => setIsBrandDialogOpen(true)}
          onSectionChange={handleSectionChange}
        />

        {/* Main Content Area */}
        <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
          {/* Mobile header */}
          <WorkspaceMobileMenu
            user={user}
            experience={experience}
            isAgency={isAgency}
            canWrite={canWrite}
            brands={brands}
            campaigns={campaigns}
            activeBrandId={activeBrandId}
            activeSection={activeWorkspaceSection}
            navItems={workspaceNavItems}
            eyebrow={activeWorkspaceSection === "campaign-board" ? "Campaign operations" : "Workspace"}
            onBrandChange={handleBrandChange}
            onAddBrand={() => setIsBrandDialogOpen(true)}
            onSectionChange={handleSectionChange}
            createHref={createCampaignHref}
          />

          {activeWorkspaceSection === "overview" ? (
            <div className="flex min-h-0 flex-1 flex-col overflow-hidden pt-6">
              <OverviewPage
                workspaceId={workspaceId ?? ""}
                canWrite={canWrite}
                isAgency={isAgency}
                slug={slug}
                initialOverviewData={initialOverviewData}
                onOpenCampaignBoard={() => handleSectionChange("campaign-board")}
                onOpenSection={(s) => handleSectionChange(s as WorkspaceSection)}
              />
            </div>
          ) : activeWorkspaceSection === "campaign-board" ? (
            <div className="flex min-h-0 flex-1 flex-col overflow-hidden pt-3 sm:pt-6 lg:pt-8">
              <WorkspaceSectionHeader
                eyebrow="Campaign operations"
                title={campaignSectionTitle}
                description={isCampaignBoardLoading ? "Loading campaigns from the workspace..." : campaignSectionDescription}
                compactOnMobile
                className="hidden sm:flex"
                actions={
                  <>
                    <Button
                      asChild
                      variant="ghost"
                      className="hidden rounded-full border border-slate-200/70 bg-white/84 text-slate-950 hover:bg-white dark:border-white/10 dark:bg-white/[0.05] dark:text-white dark:hover:bg-white/[0.1] sm:inline-flex"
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
                  </>
                }
              />

              <CampaignBoard
                campaigns={visibleCampaigns}
                filter={filter}
                onFilterChange={setFilter}
                onPreviewCampaign={handlePreviewCampaign}
                emptyLabel={isCampaignBoardLoading ? "Loading campaigns..." : "No campaigns match this filter"}
                emptyDescription={
                  isCampaignBoardLoading
                    ? "We are pulling the latest campaigns from the server."
                    : "Try a different filter or create a new campaign for this brand."
                }
                createHref={createCampaignHref}
                canWrite={canWrite}
              />
            </div>
          ) : activeWorkspaceSection === "applications" ? (
            <div className="flex min-h-0 flex-1 flex-col overflow-hidden pt-3 sm:pt-6">
              {applicationsCampaign ? (
                <WorkspaceCampaignApplicationsPanel
                  embedded
                  slug={slug}
                  campaignId={applicationsCampaign.id}
                  initialCampaign={applicationsCampaign}
                  workspaceHref={buildWorkspaceUrl({
                    slug,
                    brandId: activeBrandId,
                    section: "applications",
                  })}
                  onBackToCampaigns={() => {
                    startTransition(() => {
                      router.replace(
                        buildWorkspaceUrl({
                          slug,
                          brandId: activeBrandId,
                          section: "applications",
                        }),
                        { scroll: false },
                      );
                    });
                  }}
                />
              ) : (
                <WorkspaceApplicationsCampaignPicker
                  campaigns={brandCampaigns}
                  isLoading={isCampaignsLoading}
                  canWrite={canWrite}
                  createHref={createCampaignHref}
                  onSelectCampaign={handleOpenCampaignApplications}
                  onOpenCampaignBoard={() => handleSectionChange("campaign-board")}
                />
              )}
            </div>
          ) : activeWorkspaceSection === "creator-shortlist" ? (
            <div className="flex min-h-0 flex-1 flex-col overflow-hidden pt-6">
              <CreatorShortlistPage embedded />
            </div>
          ) : activeWorkspaceSection === "brand-records" && isAgency ? (
            <div className="flex min-h-0 flex-1 flex-col overflow-hidden pt-6">
              <BrandRecordsPage />
            </div>
          ) : activeWorkspaceSection === "contracts" && isAgency ? (
            <div className="flex min-h-0 flex-1 flex-col overflow-hidden pt-6">
              <ContractsPage />
            </div>
          ) : activeWorkspaceSection === "wallet-payouts" ? (
            <div className="flex min-h-0 flex-1 flex-col overflow-hidden pt-6">
              <WalletPayoutsPage />
            </div>
          ) : activeWorkspaceSection === "settings" ? (
            <div className="flex min-h-0 flex-1 flex-col overflow-hidden pt-6">
              <WorkspaceSettingsPage
                user={user}
                workspaceSlug={slug}
                workspaceId={workspaceId}
                workspaceRole={workspaceRole}
                canWrite={canWrite}
                onWorkspaceIdentitySaved={handleWorkspaceIdentitySaved}
              />
            </div>
          ) : (
            <div className="flex min-h-0 flex-1 flex-col overflow-hidden pt-6">
              <WorkspaceSectionPlaceholder section={activeWorkspaceSection} />
            </div>
          )}
        </div>
      </div>

      <CampaignDetailPanel
        campaign={previewCampaign}
        slug={slug}
        onClose={() => {
          setCampaignLaunchError(null);
          setPreviewCampaignId(null);
        }}
        onLaunch={handleLaunch}
        onOpenApplications={handleOpenCampaignApplications}
        canWrite={canWrite}
        isLaunching={isLaunchingCampaign}
        isLocalDraft={isPreviewCampaignLocalDraft}
        launchError={campaignLaunchError}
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
  slug: string,
): WorkspaceState {
  if (!initialUser) {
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
    user: initialUser,
  };
}

export function WorkspacePage({
  slug,
  initialUser,
  initialOverviewData,
}: {
  slug: string;
  initialUser: CurrentUser | null;
  initialOverviewData?: WorkspaceOverviewResponse | null;
}) {
  const state = resolveWorkspaceState(initialUser, slug);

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

  return (
    <WorkspaceReadyView
      user={state.user}
      slug={slug}
      initialOverviewData={initialOverviewData}
    />
  );
}
