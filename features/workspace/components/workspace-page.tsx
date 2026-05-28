"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { startTransition, useEffect, useMemo, useState, useCallback, type ReactNode } from "react";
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
  MessageSquare,
  CheckCircle2,
  XCircle,
  Clock3,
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
import { TiptapRichTextPreview } from "@/components/rich-text/tiptap-rich-text";
import { TierBadge } from "@/features/profile-new/components/tier-badge";
import type { CreatorTier as ProfileCreatorTier } from "@/features/profile-new/types";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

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
  writeStoredWorkspaceCampaigns,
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
  useListCampaignApplicationsQuery,
  useAcceptCampaignApplicationMutation,
  useRejectCampaignApplicationMutation,
} from "@/redux/features/campaigns/campaignApi";
import type { CampaignStatus, CampaignApplicationRecord, CampaignRecord } from "@/redux/features/campaigns/campaignTypes";
import { useCreateInboxConversationMutation } from "@/redux/features/inbox/inboxApi";
import { useCreateOfferMutation } from "@/redux/features/offers/offerApi";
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
const APPLICATION_PAGE_SIZE_OPTIONS = [10, 20, 50] as const;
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
        <TiptapRichTextPreview
          fallbackHtml={campaign.campaignNote}
          className="mt-1 text-xs leading-5 text-slate-600 dark:text-slate-300 sm:mt-2 sm:text-sm sm:leading-6 line-clamp-2 overflow-hidden prose prose-sm dark:prose-invert prose-composer"
        />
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
                  onChange={(event) => {
                    setSearchQuery(event.target.value);
                  }}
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
        "hidden h-full shrink-0 pt-5 transition-[width] duration-300 xl:block",
        isCollapsed ? "w-20" : "w-80",
      )}
    >
      <div className="sticky top-5 flex h-full min-h-0 flex-col overflow-hidden">
        <TooltipProvider delayDuration={120}>
          <section
            className={cn(
              "relative flex min-h-0 flex-1 flex-col overflow-hidden rounded-t-[1.75rem] border border-sidebar-border bg-sidebar text-sidebar-foreground shadow-sm backdrop-blur-xl",
              isCollapsed ? "p-3" : "p-5",
            )}
          >
            <div
              className={cn(
                "shrink-0 border-b border-sidebar-border",
                isCollapsed ? "pb-3" : "pb-5",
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

type ApplicationFilter = "ALL" | "PENDING" | "ACCEPTED" | "REJECTED";
type ApplicationSort = "recent" | "reach" | "engagement" | "rating";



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

function getCurrencySymbol(currency?: string) {
  switch (currency?.toUpperCase()) {
    case "USD": return "$";
    case "EUR": return "€";
    case "GBP": return "£";
    case "INR": return "₹";
    default: return currency || "₹";
  }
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

function toTitleCase(value: string) {
  return value
    .split(/[\s_-]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(" ");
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

function matchesApplicationSearch(application: CampaignApplicationRecord, query: string, campaignName: string) {
  if (!query.trim()) return true;
  const creator = application.creatorProfile;
  const user = creator.user;
  const haystack = [
    getApplicationCreatorName(application),
    user.username,
    campaignName,
    creator.headline,
    creator.tagline,
    creator.city,
    creator.country,
    user.country,
    creator.careerTier,
    creator.primaryPlatform,
    application.pitchMessage,
    ...creator.niches,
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

function SingleCampaignApplicationsLoader({
  campaignId,
  onLoad,
}: {
  campaignId: string;
  onLoad: (campaignId: string, applications: CampaignApplicationRecord[]) => void;
}) {
  const { data: applications } = useListCampaignApplicationsQuery(campaignId);
  
  useEffect(() => {
    if (applications) {
      onLoad(campaignId, applications);
    }
  }, [campaignId, applications, onLoad]);
  
  return null;
}

function WorkspaceApplicationsTablePanel({
  campaigns,
  isLoading,
  canWrite,
  createHref,
  onSelectCampaign,
  onOpenCampaignBoard,
  rawCampaigns,
}: {
  campaigns: WorkspaceCampaignRecord[];
  isLoading: boolean;
  canWrite: boolean;
  createHref: string;
  onSelectCampaign: (campaignId: string) => void;
  onOpenCampaignBoard: () => void;
  rawCampaigns?: CampaignRecord[];
}) {
  const router = useRouter();
  const reviewableCampaigns = useMemo(() => {
    return campaigns.filter((campaign) => campaign.canReviewApplications);
  }, [campaigns]);

  const [applicationsMap, setApplicationsMap] = useState<Record<string, CampaignApplicationRecord[]>>({});
  const [filter, setFilter] = useState<ApplicationFilter>("ALL");
  const [campaignFilter, setCampaignFilter] = useState("ALL");
  const [sort, setSort] = useState<ApplicationSort>("recent");
  const [searchQuery, setSearchQuery] = useState("");
  const [pageIndex, setPageIndex] = useState(0);
  const [pageSize, setPageSize] = useState<number>(APPLICATION_PAGE_SIZE_OPTIONS[0]);
  const [pendingReview, setPendingReview] = useState<{
    application: CampaignApplicationRecord;
    action: "accept" | "decline";
  } | null>(null);
  const [viewingPitchApplication, setViewingPitchApplication] = useState<CampaignApplicationRecord | null>(null);
  const [reviewError, setReviewError] = useState<string | null>(null);

  const [acceptApplication, { isLoading: isAccepting }] = useAcceptCampaignApplicationMutation();
  const [rejectApplication, { isLoading: isRejecting }] = useRejectCampaignApplicationMutation();
  const isReviewing = isAccepting || isRejecting;

  const handleLoadApplications = useCallback((campaignId: string, data: CampaignApplicationRecord[]) => {
    setApplicationsMap((prev) => {
      const prevData = prev[campaignId];
      if (prevData && prevData.length === data.length && prevData.every((item, i) => item.id === data[i].id)) {
        return prev;
      }
      return { ...prev, [campaignId]: data };
    });
  }, []);

  const allApplications = useMemo(() => {
    return Object.values(applicationsMap).flat();
  }, [applicationsMap]);

  const filteredApplications = useMemo(() => {
    const byStatus = filter === "ALL" 
      ? allApplications 
      : allApplications.filter((app) => app.status === filter);

    const byCampaign =
      campaignFilter === "ALL"
        ? byStatus
        : byStatus.filter((app) => app.campaignId === campaignFilter);

    const bySearch = byCampaign.filter((app) => {
      const campaign = campaigns.find((c) => c.id === app.campaignId);
      const campaignName = campaign?.campaignName ?? "";
      return matchesApplicationSearch(app, searchQuery, campaignName);
    });

    return sortApplications(bySearch, sort);
  }, [allApplications, filter, campaignFilter, searchQuery, sort, campaigns]);

  const pageCount = Math.max(1, Math.ceil(filteredApplications.length / pageSize));
  const safePageIndex = Math.min(pageIndex, pageCount - 1);
  const paginatedApplications = filteredApplications.slice(
    safePageIndex * pageSize,
    safePageIndex * pageSize + pageSize,
  );
  const visibleStart = filteredApplications.length ? safePageIndex * pageSize + 1 : 0;
  const visibleEnd = Math.min(filteredApplications.length, (safePageIndex + 1) * pageSize);
  const canGoPrevious = safePageIndex > 0;
  const canGoNext = safePageIndex + 1 < pageCount;

  const pendingCount = allApplications.filter((app) => app.status === "PENDING").length;
  const acceptedCount = allApplications.filter((app) => app.status === "ACCEPTED").length;
  const rejectedCount = allApplications.filter((app) => app.status === "REJECTED").length;

  const [createConversation, { isLoading: isCreatingConversation }] = useCreateInboxConversationMutation();
  const [createOffer, { isLoading: isCreatingOffer }] = useCreateOfferMutation();
  const [offerPrice, setOfferPrice] = useState<number | "">("");

  function getDefaultOfferPrice(application: CampaignApplicationRecord) {
    const rawCampaign = rawCampaigns?.find((campaign) => campaign.id === application.campaignId);
    return rawCampaign?.budgetMax ?? rawCampaign?.budgetMin ?? "";
  }

  function openAcceptReview(application: CampaignApplicationRecord) {
    setOfferPrice(getDefaultOfferPrice(application));
    setPendingReview({ application, action: "accept" });
  }

  async function handleConfirmAccept() {
    if (!pendingReview || pendingReview.action !== "accept") return;
    setReviewError(null);
    if (offerPrice === "" || offerPrice <= 0) {
      setReviewError("Please enter a valid offer price.");
      return;
    }
    try {
      const campaign = campaigns.find(c => c.id === pendingReview.application.campaignId);
      const rawCampaign = rawCampaigns?.find(c => c.id === pendingReview.application.campaignId);

      await acceptApplication({
        campaignId: pendingReview.application.campaignId,
        applicationId: pendingReview.application.id,
      }).unwrap();

      const convo = await createConversation({
        participantId: pendingReview.application.creatorProfile.userId,
      }).unwrap();

      await createOffer({
        creatorId: pendingReview.application.creatorProfile.userId,
        initialAmount: Number(offerPrice),
        description: `Offer for Campaign: ${campaign?.campaignName || 'Untitled'}`,
        currency: rawCampaign?.currency || "INR",
        conversationId: convo.id,
      }).unwrap();

      setPendingReview(null);
      router.push(`/inbox`);
    } catch (error) {
      setReviewError(
        (error as { data?: { message?: string } })?.data?.message ??
          "Failed to approve creator and send offer.",
      );
    }
  }

  async function handleConfirmDecline() {
    if (!pendingReview || pendingReview.action !== "decline") return;
    setReviewError(null);
    try {
      await rejectApplication({
        campaignId: pendingReview.application.campaignId,
        applicationId: pendingReview.application.id,
      }).unwrap();
      setPendingReview(null);
    } catch (error) {
      setReviewError(
        (error as { data?: { message?: string } })?.data?.message ??
          "We could not decline this application right now.",
      );
    }
  }

  return (
    <section className="flex min-h-0 flex-1 flex-col overflow-hidden">
      {/* loaders */}
      {reviewableCampaigns.map((campaign) => (
        <SingleCampaignApplicationsLoader
          key={campaign.id}
          campaignId={campaign.id}
          onLoad={handleLoadApplications}
        />
      ))}

      <WorkspaceSectionHeader
        eyebrow="Campaign applications"
        title="Workspace applications dashboard"
        description="Review, approve, and decline creator applications across all live briefs in a single unified table."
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
        {/* Overview Stats */}
        <div className="grid gap-4 md:grid-cols-4 mb-6 mt-1">
          {[
            { label: "Total applications", value: allApplications.length.toString(), icon: Users },
            { label: "Pending review", value: pendingCount.toString(), icon: Clock3 },
            { label: "Approved", value: acceptedCount.toString(), icon: CheckCircle2 },
            { label: "Declined", value: rejectedCount.toString(), icon: XCircle },
          ].map((item) => (
            <section
              key={item.label}
              className="rounded-[1.35rem] border border-slate-200/70 bg-white/84 p-4 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04]"
            >
              <div className="flex items-center justify-between gap-3">
                <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-slate-500">{item.label}</p>
                <item.icon className="size-4 text-slate-400" />
              </div>
              <p className="mt-3 text-2xl font-bold tracking-[-0.03em] text-slate-950 dark:text-white">{item.value}</p>
            </section>
          ))}
        </div>

        {/* Table controls */}
        <section className="mb-6 rounded-[1.7rem] border border-slate-200/70 bg-white/84 p-4 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04] sm:p-5">
          <div className="mb-5 flex min-w-0 flex-col gap-4">
            <div className="max-w-2xl">
              <h2 className="text-lg font-semibold text-slate-950 dark:text-white">Application queue</h2>
              <p className="mt-1 text-sm leading-6 text-slate-500 dark:text-slate-400">
                A unified listing of all active creator applications. Click the campaign name to open campaign-specific cards.
              </p>
            </div>
            <div className="grid w-full min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3 min-[1720px]:grid-cols-[minmax(14rem,1fr)_minmax(14rem,1fr)_minmax(11rem,0.75fr)_auto] min-[1720px]:items-center">
              <label className="relative block min-w-0">
                <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                <input
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Search creators & campaigns"
                  className="h-10 w-full rounded-full border border-slate-200/70 bg-white/90 pl-9 pr-3 text-sm text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-cyan-300 dark:border-white/10 dark:bg-white/[0.05] dark:text-white"
                />
              </label>
              <select
                value={campaignFilter}
                onChange={(event) => {
                  setPageIndex(0);
                  setCampaignFilter(event.target.value);
                }}
                className="h-10 w-full min-w-0 rounded-full border border-slate-200/70 bg-white/90 px-3 text-sm font-medium text-slate-700 outline-none transition focus:border-cyan-300 dark:border-white/10 dark:bg-slate-950 dark:text-white"
                aria-label="Filter applications by campaign"
              >
                <option value="ALL">All campaigns</option>
                {reviewableCampaigns.map((campaign) => (
                  <option key={campaign.id} value={campaign.id}>
                    {campaign.campaignName}
                  </option>
                ))}
              </select>
              <select
                value={sort}
                onChange={(event) => {
                  setPageIndex(0);
                  setSort(event.target.value as ApplicationSort);
                }}
                className="h-10 w-full min-w-0 rounded-full border border-slate-200/70 bg-white/90 px-3 text-sm font-medium text-slate-700 outline-none transition focus:border-cyan-300 dark:border-white/10 dark:bg-slate-950 dark:text-white"
                aria-label="Sort applications"
              >
                <option value="recent">Recent first</option>
                <option value="reach">Highest reach</option>
                <option value="engagement">Highest engagement</option>
                <option value="rating">Highest rating</option>
              </select>
              <div className="grid grid-cols-2 gap-1 rounded-[1.25rem] border border-slate-200/70 bg-white/84 p-1 shadow-sm dark:border-white/10 dark:bg-white/[0.04] sm:col-span-2 sm:flex sm:flex-wrap xl:col-span-3 min-[1720px]:col-span-1 min-[1720px]:flex-nowrap">
                {[
                  { id: "ALL", label: "All", count: allApplications.length },
                  { id: "PENDING", label: "Pending", count: pendingCount },
                  { id: "ACCEPTED", label: "Approved", count: acceptedCount },
                  { id: "REJECTED", label: "Declined", count: rejectedCount },
                ].map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => {
                      setPageIndex(0);
                      setFilter(option.id as ApplicationFilter);
                    }}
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

          {reviewError && (
            <p className="mb-4 rounded-xl border border-rose-200/70 bg-rose-50 px-3 py-2 text-xs leading-5 text-rose-700 dark:border-rose-300/16 dark:bg-rose-400/10 dark:text-rose-100">
              {reviewError}
            </p>
          )}

          {isLoading ? (
            <div className="rounded-[1.2rem] border border-slate-200/70 bg-slate-50/80 p-5 text-sm text-slate-500 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300">
              Loading campaign applications...
            </div>
          ) : filteredApplications.length ? (
            <>
              {/* Desktop Table View */}
              <div className="hidden border border-slate-200/70 bg-white/70 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/40 rounded-[1.2rem] overflow-hidden lg:block">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[1000px] border-collapse text-left">
                    <thead className="bg-slate-50/90 text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:bg-white/[0.04] dark:text-slate-400 border-b border-slate-200/70 dark:border-white/10">
                      <tr>
                        <th className="px-5 py-4">Creator</th>
                        <th className="px-5 py-4">Campaign</th>
                        <th className="px-5 py-4">Metrics</th>
                        <th className="px-5 py-4">Platform / Niches</th>
                        <th className="px-5 py-4">Pitch Statement</th>
                        <th className="px-5 py-4">Applied</th>
                        <th className="px-5 py-4">Status</th>
                        <th className="px-5 py-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200/70 dark:divide-white/10">
                      {paginatedApplications.map((application) => {
                        const creator = application.creatorProfile;
                        const user = creator.user;
                        const displayName = getApplicationCreatorName(application);
                        const primarySocial = creator.socialProfiles.find((profile) => profile.isPrimary) ?? creator.socialProfiles[0];
                        const primaryHandle = primarySocial?.handle ? `@${primarySocial.handle.replace(/^@/, "")}` : `@${user.username}`;
                        const avatarUrl = resolveCreatorAvatarUrl(application);
                        const location = [creator.city, creator.country || user.country].filter(Boolean).join(", ");
                        const rating = formatRating(creator.avgRating);
                        const reach = formatCompactNumber(getApplicationReachValue(application));
                        const engagementRate = getEngagementRate(application);
                        const engagement = formatPercent(engagementRate);
                        const isEngagementOutlier = typeof engagementRate === "number" && engagementRate >= 25;
                        const profileHref = `/profile-new/${encodeURIComponent(user.username)}`;
                        const canReview = application.status === "PENDING" || application.status === "SHORTLISTED";
                        const campaign = campaigns.find((c) => c.id === application.campaignId);
                        const campaignName = campaign?.campaignName ?? "Loading...";

                        return (
                          <tr
                            key={application.id}
                            className="align-middle transition hover:bg-slate-50/50 dark:hover:bg-white/[0.02]"
                          >
                            {/* Creator */}
                            <td className="px-5 py-4 max-w-[14rem]">
                              <div className="flex items-center gap-3">
                                <div className="relative shrink-0">
                                  <Avatar className="size-11 border border-slate-200/70 bg-white dark:border-white/10 dark:bg-slate-900">
                                    <AvatarImage src={avatarUrl ?? undefined} alt={displayName} />
                                    <AvatarFallback className="text-xs font-semibold">{getInitials(displayName)}</AvatarFallback>
                                  </Avatar>
                                  <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2">
                                    <TierBadge
                                      tier={getProfileTier(creator.careerTier)}
                                      size={16}
                                      showLabel={false}
                                    />
                                  </div>
                                </div>
                                <div className="min-w-0">
                                  <Link href={profileHref} className="hover:text-cyan-700 dark:hover:text-cyan-200 font-semibold text-sm text-slate-900 dark:text-white truncate block">
                                    {displayName}
                                  </Link>
                                  <p className="text-xs text-slate-400 dark:text-slate-500 truncate mt-0.5">{primaryHandle}</p>
                                  {location && (
                                    <p className="text-[0.68rem] text-slate-400 dark:text-slate-600 truncate mt-0.5">{location}</p>
                                  )}
                                </div>
                              </div>
                            </td>

                            {/* Campaign */}
                            <td className="px-5 py-4 max-w-[12rem]">
                              <button
                                type="button"
                                onClick={() => onSelectCampaign(application.campaignId)}
                                className="text-sm font-semibold text-slate-900 dark:text-white hover:text-cyan-700 dark:hover:text-cyan-200 text-left truncate block max-w-full cursor-pointer"
                              >
                                {campaignName}
                              </button>
                              <p className="text-xs text-slate-400 dark:text-slate-500 truncate mt-1">
                                {toTitleCase(creator.careerTier)} tier
                              </p>
                            </td>

                            {/* Metrics */}
                            <td className="px-5 py-4">
                              <div className="flex flex-col gap-1 text-xs">
                                <div className="flex items-center gap-1.5">
                                  <span className="text-slate-400 dark:text-slate-500 font-medium">Reach:</span>
                                  <span className="font-semibold text-slate-800 dark:text-slate-200">{reach}</span>
                                </div>
                                <div className="flex items-center gap-1.5">
                                  <span className="text-slate-400 dark:text-slate-500 font-medium">Engage:</span>
                                  <span className={cn("font-semibold", isEngagementOutlier ? "text-amber-600 dark:text-amber-400" : "text-slate-800 dark:text-slate-200")}>
                                    {engagement}
                                  </span>
                                </div>
                                <div className="flex items-center gap-1.5">
                                  <span className="text-slate-400 dark:text-slate-500 font-medium">Rating:</span>
                                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                                    {rating === "New" ? "New" : `★ ${rating}`}
                                  </span>
                                </div>
                              </div>
                            </td>

                            {/* Platform & Niches */}
                            <td className="px-5 py-4 max-w-[12rem]">
                              <div className="flex flex-wrap gap-1">
                                <span className="rounded-full bg-blue-50 text-blue-700 dark:bg-blue-300/10 dark:text-blue-100 px-2 py-0.5 text-[0.62rem] font-bold uppercase tracking-wider">
                                  {toTitleCase(primarySocial?.platform ?? creator.primaryPlatform ?? "Platform")}
                                </span>
                                {creator.niches.slice(0, 2).map((niche) => (
                                  <span key={niche} className="rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-300/10 dark:text-emerald-100 px-2 py-0.5 text-[0.62rem] font-medium">
                                    {toTitleCase(niche)}
                                  </span>
                                ))}
                              </div>
                            </td>

                            {/* Pitch */}
                            <td className="px-5 py-4 max-w-[15rem]">
                              {application.pitchMessage ? (
                                <div className="group relative">
                                  <p className="line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                                    {application.pitchMessage}
                                  </p>
                                  <button
                                    type="button"
                                    onClick={() => setViewingPitchApplication(application)}
                                    className="mt-1 text-[0.68rem] font-semibold text-cyan-600 hover:text-cyan-700 dark:text-cyan-400 dark:hover:text-cyan-300 cursor-pointer block text-left"
                                  >
                                    Read full pitch
                                  </button>
                                </div>
                              ) : (
                                <span className="text-xs text-slate-400 dark:text-slate-600 italic">No pitch provided</span>
                              )}
                            </td>

                            {/* Applied Date */}
                            <td className="px-5 py-4 text-xs font-medium text-slate-500 dark:text-slate-400 whitespace-nowrap">
                              {formatApplicationDate(application.createdAt)}
                            </td>

                            {/* Status */}
                            <td className="px-5 py-4">
                              {application.status === "REJECTED" ? (
                                <span className="inline-flex rounded-full border border-rose-300/30 bg-rose-300/10 px-2.5 py-0.5 text-[0.62rem] font-bold uppercase tracking-[0.14em] text-rose-700 dark:text-rose-100">
                                  Declined
                                </span>
                              ) : application.status === "ACCEPTED" ? (
                                <span className="inline-flex rounded-full border border-emerald-300/30 bg-emerald-300/10 px-2.5 py-0.5 text-[0.62rem] font-bold uppercase tracking-[0.14em] text-emerald-700 dark:text-emerald-100">
                                  Approved
                                </span>
                              ) : (
                                <span className="inline-flex rounded-full border border-amber-300/30 bg-amber-300/10 px-2.5 py-0.5 text-[0.62rem] font-bold uppercase tracking-[0.14em] text-amber-700 dark:text-amber-100">
                                  Pending
                                </span>
                              )}
                            </td>

                            {/* Actions */}
                            <td className="px-5 py-4 text-right border-l border-slate-100 dark:border-white/5">
                              <div className="flex justify-end gap-1.5">
                                {canReview ? (
                                  <>
                                    <Button
                                      type="button"
                                      size="sm"
                                      className="h-8 rounded-full bg-emerald-600 px-3 text-xs text-white hover:bg-emerald-700 inline-flex items-center gap-1"
                                      onClick={() => openAcceptReview(application)}
                                      disabled={isReviewing}
                                    >
                                      <CheckCircle2 className="size-3" />
                                      Approve
                                    </Button>
                                    <Button
                                      type="button"
                                      size="sm"
                                      variant="outline"
                                      className="h-8 rounded-full border-rose-200 px-3 text-xs text-rose-700 hover:bg-rose-50 dark:border-rose-300/20 dark:text-rose-100 dark:hover:bg-rose-400/10 inline-flex items-center gap-1"
                                      onClick={() => setPendingReview({ application, action: "decline" })}
                                      disabled={isReviewing}
                                    >
                                      <XCircle className="size-3" />
                                      Decline
                                    </Button>
                                  </>
                                ) : (
                                  <Button
                                    asChild
                                    variant="outline"
                                    size="sm"
                                    className="h-8 rounded-full border-slate-200/70 bg-white px-3 text-xs text-slate-950 hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.05] dark:text-white"
                                  >
                                    <Link href={profileHref}>
                                      View profile
                                    </Link>
                                  </Button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Mobile List View */}
              <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,22rem),1fr))] gap-3 lg:hidden">
                {paginatedApplications.map((application) => {
                  const creator = application.creatorProfile;
                  const user = creator.user;
                  const displayName = getApplicationCreatorName(application);
                  const location = [creator.city, creator.country || user.country].filter(Boolean).join(", ");
                  const primarySocial = creator.socialProfiles.find((profile) => profile.isPrimary) ?? creator.socialProfiles[0];
                  const canReview = application.status === "PENDING" || application.status === "SHORTLISTED";
                  const avatarUrl = resolveCreatorAvatarUrl(application);
                  const primaryHandle = primarySocial?.handle ? `@${primarySocial.handle.replace(/^@/, "")}` : `@${user.username}`;
                  const profileHref = `/profile-new/${encodeURIComponent(user.username)}`;
                  const reach = formatCompactNumber(getApplicationReachValue(application));
                  const engagementRate = getEngagementRate(application);
                  const engagement = formatPercent(engagementRate);
                  const isEngagementOutlier = typeof engagementRate === "number" && engagementRate >= 25;
                  const rating = formatRating(creator.avgRating);
                  const campaign = campaigns.find((c) => c.id === application.campaignId);
                  const campaignName = campaign?.campaignName ?? "Loading...";

                  return (
                    <article key={application.id} className="rounded-[1.2rem] border border-slate-200/70 bg-white/92 p-4 dark:border-white/10 dark:bg-white/4 relative flex flex-col gap-3 shadow-sm">
                      {/* Header section with Creator name and status */}
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex gap-3 min-w-0">
                          <div className="relative shrink-0">
                            <Avatar className="size-12 border border-slate-200/70 bg-white dark:border-white/10 dark:bg-slate-900">
                              <AvatarImage src={avatarUrl ?? undefined} alt={displayName} />
                              <AvatarFallback className="text-xs font-semibold">{getInitials(displayName)}</AvatarFallback>
                            </Avatar>
                            <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2">
                              <TierBadge
                                  tier={getProfileTier(creator.careerTier)}
                                  size={14}
                                  showLabel={false}
                              />
                            </div>
                          </div>
                          <div className="min-w-0">
                            <Link href={profileHref} className="font-semibold text-slate-950 dark:text-white hover:text-cyan-700 dark:hover:text-cyan-200 text-sm truncate block">
                              {displayName}
                            </Link>
                            <p className="text-[0.7rem] text-slate-400 dark:text-slate-500 truncate">{primaryHandle}</p>
                            {location && <p className="text-[0.62rem] text-slate-400 dark:text-slate-600 truncate">{location}</p>}
                          </div>
                        </div>

                        {/* Status Badge */}
                        <div>
                          {application.status === "REJECTED" ? (
                            <span className="rounded-full border border-rose-300/30 bg-rose-300/10 px-2 py-0.5 text-[0.6rem] font-bold uppercase tracking-wider text-rose-700 dark:text-rose-100">
                              Declined
                            </span>
                          ) : application.status === "ACCEPTED" ? (
                            <span className="rounded-full border border-emerald-300/30 bg-emerald-300/10 px-2 py-0.5 text-[0.6rem] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-100">
                              Approved
                            </span>
                          ) : (
                            <span className="rounded-full border border-amber-300/30 bg-amber-300/10 px-2 py-0.5 text-[0.6rem] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-100">
                              Pending
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Campaign tag */}
                      <button
                        type="button"
                        onClick={() => onSelectCampaign(application.campaignId)}
                        className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-white/[0.03] px-2.5 py-1.5 rounded-lg border border-slate-100 dark:border-white/5 hover:bg-slate-100 dark:hover:bg-white/[0.06] text-left cursor-pointer"
                      >
                        <span className="text-[0.62rem] font-bold uppercase tracking-[0.1em] text-slate-400">Campaign:</span>
                        <span className="font-semibold truncate">{campaignName}</span>
                      </button>

                      {/* Metrics Row */}
                      <div className="grid grid-cols-3 gap-2 bg-slate-50/50 dark:bg-white/[0.02] p-2 rounded-xl border border-slate-100 dark:border-white/5 text-center">
                        <div>
                          <p className="text-[0.55rem] font-bold uppercase tracking-[0.1em] text-slate-400">Reach</p>
                          <p className="text-xs font-extrabold text-slate-900 dark:text-white mt-0.5">{reach}</p>
                        </div>
                        <div>
                          <p className="text-[0.55rem] font-bold uppercase tracking-[0.1em] text-slate-400">Engage</p>
                          <p className={cn("text-xs font-extrabold mt-0.5", isEngagementOutlier ? "text-amber-600 dark:text-amber-400" : "text-slate-900 dark:text-white")}>{engagement}</p>
                        </div>
                        <div>
                          <p className="text-[0.55rem] font-bold uppercase tracking-[0.1em] text-slate-400">Rating</p>
                          <p className="text-xs font-extrabold text-slate-900 dark:text-white mt-0.5">{rating === "New" ? "New" : `★ ${rating}`}</p>
                        </div>
                      </div>

                      {/* Platform & Niches */}
                      <div className="flex flex-wrap gap-1.5">
                        <span className="rounded-full bg-blue-50 text-blue-700 dark:bg-blue-300/10 dark:text-blue-100 px-2 py-0.5 text-[0.6rem] font-bold uppercase tracking-wider">
                          {toTitleCase(primarySocial?.platform ?? creator.primaryPlatform ?? "Platform")}
                        </span>
                        {creator.niches.slice(0, 1).map((niche) => (
                          <span key={niche} className="rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-300/10 dark:text-emerald-100 px-2 py-0.5 text-[0.6rem] font-medium">
                            {toTitleCase(niche)}
                          </span>
                        ))}
                      </div>

                      {/* Pitch (Expandable trigger) */}
                      {application.pitchMessage ? (
                        <div className="rounded-lg bg-slate-50/80 border border-slate-200/70 p-2.5 text-xs text-slate-600 dark:border-white/5 dark:bg-white/[0.02] dark:text-slate-400">
                          <p className="line-clamp-2 leading-relaxed">{application.pitchMessage}</p>
                          <button
                            type="button"
                            onClick={() => setViewingPitchApplication(application)}
                            className="mt-1 text-[0.65rem] font-bold text-cyan-600 hover:text-cyan-700 dark:text-cyan-400 dark:hover:text-cyan-300 cursor-pointer block text-left"
                          >
                            Read full pitch
                          </button>
                        </div>
                      ) : null}

                      {/* Footer action bar */}
                      <div className="flex items-center justify-between border-t border-slate-100 dark:border-white/5 pt-3 mt-1">
                        <span className="text-[0.62rem] font-medium text-slate-400 dark:text-slate-500">
                          Applied {formatApplicationDate(application.createdAt)}
                        </span>
                        
                        <div className="flex gap-2">
                          {canReview ? (
                            <>
                              <Button
                                type="button"
                                className="h-8 rounded-full bg-emerald-600 px-3 text-xs text-white hover:bg-emerald-700 flex items-center gap-1"
                                onClick={() => openAcceptReview(application)}
                                disabled={isReviewing}
                              >
                                <CheckCircle2 className="size-3" />
                                Approve
                              </Button>
                              <Button
                                type="button"
                                variant="outline"
                                className="h-8 rounded-full border-rose-200 px-3 text-xs text-rose-700 hover:bg-rose-50 dark:border-rose-300/20 dark:text-rose-100 dark:hover:bg-rose-400/10 flex items-center gap-1"
                                onClick={() => setPendingReview({ application, action: "decline" })}
                                disabled={isReviewing}
                              >
                                <XCircle className="size-3" />
                                Decline
                              </Button>
                            </>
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
                    </article>
                  );
                })}
              </div>

              <div className="mt-4 flex flex-col gap-3 border-t border-slate-200/70 pt-4 dark:border-white/10 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                  <span>
                    Showing {visibleStart}-{visibleEnd} of {filteredApplications.length}
                  </span>
                  <label className="inline-flex items-center gap-2">
                    <span>Rows</span>
                    <select
                      value={pageSize}
                      onChange={(event) => {
                        setPageIndex(0);
                        setPageSize(Number(event.target.value));
                      }}
                      className="h-8 rounded-full border border-slate-200/70 bg-white px-3 text-xs font-medium text-slate-700 outline-none transition focus:border-slate-300 focus:ring-2 focus:ring-slate-200/70 dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-200 dark:focus:border-white/20 dark:focus:ring-white/10"
                      aria-label="Rows per page"
                    >
                      {APPLICATION_PAGE_SIZE_OPTIONS.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <Pagination className="mx-0 w-auto justify-start lg:justify-end">
                  <PaginationContent>
                    <PaginationItem>
                      <PaginationPrevious
                        href="#"
                        aria-disabled={!canGoPrevious}
                        className={cn(!canGoPrevious && "pointer-events-none opacity-50")}
                        onClick={(event) => {
                          event.preventDefault();
                          if (canGoPrevious) setPageIndex((current) => Math.max(0, current - 1));
                        }}
                      />
                    </PaginationItem>
                    {safePageIndex > 0 ? (
                      <PaginationItem>
                        <PaginationLink
                          href="#"
                          onClick={(event) => {
                            event.preventDefault();
                            setPageIndex(safePageIndex - 1);
                          }}
                        >
                          {safePageIndex}
                        </PaginationLink>
                      </PaginationItem>
                    ) : null}
                    <PaginationItem>
                      <PaginationLink href="#" isActive onClick={(event) => event.preventDefault()}>
                        {safePageIndex + 1}
                      </PaginationLink>
                    </PaginationItem>
                    {canGoNext ? (
                      <PaginationItem>
                        <PaginationLink
                          href="#"
                          onClick={(event) => {
                            event.preventDefault();
                            setPageIndex(safePageIndex + 1);
                          }}
                        >
                          {safePageIndex + 2}
                        </PaginationLink>
                      </PaginationItem>
                    ) : null}
                    <PaginationItem>
                      <PaginationNext
                        href="#"
                        aria-disabled={!canGoNext}
                        className={cn(!canGoNext && "pointer-events-none opacity-50")}
                        onClick={(event) => {
                          event.preventDefault();
                          if (canGoNext) setPageIndex((current) => current + 1);
                        }}
                      />
                    </PaginationItem>
                  </PaginationContent>
                </Pagination>
              </div>
            </>
          ) : (
            <div className="rounded-[1.2rem] border border-dashed border-slate-200/80 bg-slate-50/70 p-8 text-center text-sm leading-6 text-slate-500 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-300">
              No applications match the current filter.
            </div>
          )}
        </section>
      </div>

      {/* Review Dialog */}
      <Dialog
        open={Boolean(pendingReview)}
        onOpenChange={(open) => {
          if (!open && !isReviewing && !isCreatingConversation && !isCreatingOffer) {
            setPendingReview(null);
            setReviewError(null);
          }
        }}
      >
        <DialogContent className="sm:max-w-md overflow-hidden rounded-[2rem] border border-slate-200/80 bg-white/90 p-6 shadow-[0_32px_96px_rgba(15,23,42,0.18)] backdrop-blur-2xl dark:border-white/10 dark:bg-slate-950/90">
          <DialogHeader className="p-0">
            <DialogTitle className="font-heading text-2xl font-semibold tracking-tight text-slate-950 dark:text-white">
              {pendingReview?.action === "accept" ? "Approve creator & send offer" : "Decline this creator?"}
            </DialogTitle>
            <DialogDescription className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              {pendingReview?.action === "accept" ? (
                <>
                  You are about to approve <span className="font-semibold text-slate-900 dark:text-white">{getApplicationCreatorName(pendingReview.application)}</span> for
                  the campaign. Enter the initial offer amount below to start negotiations.
                </>
              ) : pendingReview?.action === "decline" ? (
                <>
                  You are about to decline <span className="font-semibold text-slate-900 dark:text-white">{getApplicationCreatorName(pendingReview.application)}</span> for
                  the campaign. This updates the campaign application status.
                </>
              ) : null}
            </DialogDescription>
          </DialogHeader>

          {pendingReview?.action === "accept" && (
            <div className="mt-5 space-y-4">
              <div className="rounded-2xl border border-slate-200/80 bg-slate-50/50 p-4 dark:border-white/10 dark:bg-white/[0.02]">
                <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Offer Amount ({rawCampaigns?.find(c => c.id === pendingReview.application.campaignId)?.currency || 'INR'})
                </label>
                <div className="relative rounded-xl bg-white shadow-sm ring-1 ring-slate-200 focus-within:ring-2 focus-within:ring-emerald-500/30 focus-within:ring-offset-0 dark:bg-slate-900 dark:ring-white/10">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-450 dark:text-slate-500">
                    {getCurrencySymbol(rawCampaigns?.find(c => c.id === pendingReview.application.campaignId)?.currency)}
                  </span>
                  <input
                    type="number"
                    min="1"
                    className="w-full bg-transparent py-3 pl-8 pr-4 text-sm font-medium text-slate-900 outline-none placeholder:text-slate-400 dark:text-white"
                    placeholder="0.00"
                    value={offerPrice}
                    onChange={(e) => setOfferPrice(e.target.value ? Number(e.target.value) : "")}
                    disabled={isReviewing || isCreatingConversation || isCreatingOffer}
                  />
                </div>
                {reviewError && (
                  <p className="mt-2.5 text-xs font-medium text-rose-600 dark:text-rose-400 flex items-center gap-1.5">
                    <span>⚠️</span> {reviewError}
                  </p>
                )}
              </div>
            </div>
          )}

          {pendingReview?.action === "decline" && reviewError && (
            <div className="mt-4 rounded-xl border border-rose-200/40 bg-rose-50/30 p-3 text-xs font-medium text-rose-600 dark:border-rose-500/10 dark:bg-rose-500/5 dark:text-rose-400 flex items-center gap-1.5">
              <span>⚠️</span> {reviewError}
            </div>
          )}

          <DialogFooter className="p-0 mt-6 flex flex-row justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              className="h-10 rounded-full border-slate-200 bg-white px-5 text-sm font-semibold text-slate-750 hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-300 dark:hover:bg-white/[0.08]"
              onClick={() => {
                setPendingReview(null);
                setReviewError(null);
              }}
              disabled={isReviewing || isCreatingConversation || isCreatingOffer}
            >
              Cancel
            </Button>
            {pendingReview?.action === "accept" ? (
              <Button
                type="button"
                className="h-10 rounded-full bg-emerald-600 px-5 text-sm font-semibold text-white hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-650 shadow-[0_4px_12px_rgba(16,185,129,0.2)]"
                onClick={() => void handleConfirmAccept()}
                disabled={isReviewing || isCreatingConversation || isCreatingOffer}
              >
                {(isReviewing || isCreatingConversation || isCreatingOffer) ? "Processing..." : "Approve & Send"}
              </Button>
            ) : (
              <Button
                type="button"
                className="h-10 rounded-full bg-rose-600 px-5 text-sm font-semibold text-white hover:bg-rose-700 dark:bg-rose-500 dark:hover:bg-rose-600 shadow-[0_4px_12px_rgba(244,63,94,0.2)]"
                onClick={() => void handleConfirmDecline()}
                disabled={isReviewing}
              >
                {isReviewing ? "Updating..." : "Decline creator"}
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Pitch Dialog */}
      <Dialog
        open={Boolean(viewingPitchApplication)}
        onOpenChange={(open) => {
          if (!open) {
            setViewingPitchApplication(null);
          }
        }}
      >
        <DialogContent className="max-w-lg rounded-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <MessageSquare className="size-5 text-cyan-600 dark:text-cyan-400" />
              <span>Pitch Statement</span>
            </DialogTitle>
            <DialogDescription>
              Application pitch from {viewingPitchApplication ? getApplicationCreatorName(viewingPitchApplication) : "creator"}
            </DialogDescription>
          </DialogHeader>
          <div className="mt-3 rounded-xl border border-slate-200/70 bg-slate-50/50 p-4 text-sm leading-relaxed text-slate-700 dark:border-white/10 dark:bg-white/[0.02] dark:text-slate-300 max-h-60 overflow-y-auto whitespace-pre-wrap">
            {viewingPitchApplication?.pitchMessage || "No pitch statement was provided for this application."}
          </div>
          <DialogFooter className="mt-4">
            <Button
              type="button"
              className="rounded-full bg-slate-950 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100"
              onClick={() => setViewingPitchApplication(null)}
            >
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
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
              <TiptapRichTextPreview
                fallbackHtml={campaign.campaignNote}
                className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300 prose prose-sm dark:prose-invert prose-composer"
              />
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
              <div>
                <div className="flex items-center gap-1.5 text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-slate-500">
                  <ClipboardList className="size-3" /> Collaboration
                </div>
                <p className="mt-1.5 text-sm text-slate-900 dark:text-white">
                  {campaign.campaignType} ({campaign.contentType})
                </p>
              </div>
              <div>
                <div className="flex items-center gap-1.5 text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-slate-500">
                  <Sparkles className="size-3" /> Tier requirement
                </div>
                <p className="mt-1.5 text-sm text-slate-900 dark:text-white">
                  {campaign.tierRequirement === "ANY" || !campaign.tierRequirement
                    ? "Open to all tiers"
                    : campaign.tierRequirement === "RISING_PLUS"
                    ? "Rising and above"
                    : campaign.tierRequirement === "TRUSTED_PLUS"
                    ? "Trusted and above"
                    : campaign.tierRequirement === "PRO_PLUS"
                    ? "Pro and above"
                    : campaign.tierRequirement === "ELITE_ONLY"
                    ? "Elite only"
                    : campaign.tierRequirement}
                </p>
              </div>
              <div>
                <div className="flex items-center gap-1.5 text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-slate-500">
                  <Users className="size-3" /> Gender
                </div>
                <p className="mt-1.5 text-sm text-slate-900 dark:text-white">
                  {campaign.gender || "All genders"}
                </p>
              </div>
              <div>
                <div className="flex items-center gap-1.5 text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-slate-500">
                  <Library className="size-3" /> Niches
                </div>
                <p className="mt-1.5 text-sm text-slate-900 dark:text-white truncate">
                  {campaign.requiredNiches && campaign.requiredNiches.length > 0
                    ? campaign.requiredNiches.map(n => n.charAt(0).toUpperCase() + n.slice(1).toLowerCase()).join(", ")
                    : "No specific niche"}
                </p>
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
                <div className="flex gap-4 rounded-xl border border-slate-200 p-4 dark:border-white/10 bg-slate-50/20">
                  {campaign.freeProduct.imageUrl ? (
                    <div
                      role="img"
                      aria-label="Product Image"
                      className="size-16 shrink-0 rounded-lg bg-cover bg-center border border-slate-200 dark:border-white/10"
                      style={{ backgroundImage: `url(${JSON.stringify(campaign.freeProduct.imageUrl)})` }}
                    />
                  ) : null}
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-slate-900 dark:text-white">{campaign.freeProduct.name}</p>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{campaign.freeProduct.description}</p>
                  </div>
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

  // Prune stale localStorage drafts once the server campaign list has loaded.
  // Slug-based draft IDs (e.g. "brandId-campaign-name") are left over when
  // the campaign was successfully saved to the server but the localStorage
  // cleanup was skipped. Remove them so the board never shows ghost duplicates.
  const isUuid = (id: string) =>
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id);

  useEffect(() => {
    if (isCampaignsLoading || serverCampaigns.length === 0) return;

    const stored = readStoredWorkspaceCampaigns(slug);
    const pruned = stored.filter((draft) => {
      // Keep real-UUID drafts (those are intentional offline saves for existing campaigns).
      // Discard slug-based draft IDs that have no matching server record.
      if (isUuid(draft.id)) return true;
      return false; // non-UUID means it was an unsaved new-campaign auto-save
    });

    if (pruned.length !== stored.length) {
      writeStoredWorkspaceCampaigns(slug, pruned);
      setStoredCampaigns(pruned);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isCampaignsLoading, slug]);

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
    <main className="relative h-dvh min-h-dvh pt-14 pb-14 md:h-[calc(100dvh-3.5rem)] md:min-h-[calc(100dvh-3.5rem)] md:pt-0 md:pb-0 overflow-hidden bg-background text-foreground">
      <div className="app-shell-overlay" />
      <div className="app-shell-grid" />

      {/* Main Layout - Full height, no outer scroll */}
      <div className="relative mx-auto flex h-full min-h-0 w-full max-w-[1480px] gap-6 overflow-hidden px-4  sm:px-6 lg:px-8">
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
                <WorkspaceApplicationsTablePanel
                  campaigns={brandCampaigns}
                  isLoading={isCampaignsLoading}
                  canWrite={canWrite}
                  createHref={createCampaignHref}
                  onSelectCampaign={handleOpenCampaignApplications}
                  onOpenCampaignBoard={() => handleSectionChange("campaign-board")}
                  rawCampaigns={serverCampaigns}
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
