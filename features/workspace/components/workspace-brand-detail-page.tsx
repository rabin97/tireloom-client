"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  startTransition,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  ArrowLeft,
  BadgeCheck,
  Building2,
  CalendarClock,
  CircleDollarSign,
  FileText,
  Globe2,
  MapPin,
  Pencil,
  ShieldCheck,
  Target,
  Users,
} from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  AuthInput,
  AuthSelect,
  AuthTextarea,
  ChipMultiSelect,
  Field,
  TagsInput,
} from "@/features/auth/components/auth-form-primitives";
import {
  CONTENT_CATEGORIES,
  PLATFORM_TYPES,
} from "@/features/auth/constants";
import { resolveCurrentUserSession } from "@/features/auth/client-session";
import type { AuthSession, CurrentUser } from "@/features/auth/types";
import {
  formatEnumLabel,
  getOwnedWorkspace,
  getProductHomeHref,
  getWorkspaceContext,
} from "@/features/auth/utils";
import {
  mergeWorkspaceCampaigns,
  readStoredWorkspaceCampaigns,
} from "@/features/workspace/campaign-store";
import { fromCampaignRecordToWorkspaceCampaign } from "@/features/workspace/campaign-api-mappers";
import {
  mergeWorkspaceBrands,
  readStoredAgencyBrands,
  updateStoredAgencyBrand,
  type StoredAgencyBrand,
} from "@/features/workspace/agency-brand-store";
import {
  buildWorkspaceExperience,
  type WorkspaceBrand,
  type WorkspaceCampaignRecord,
} from "@/features/workspace/data";
import { useListWorkspaceCampaignsQuery } from "@/redux/features/campaigns/campaignApi";
import { cn } from "@/lib/utils";

type BrandDetailState =
  | { status: "loading" }
  | { status: "unauthenticated" }
  | { status: "creator-blocked" }
  | {
      status: "wrong-workspace";
      expectedHref: string;
      workspaceName: string;
    }
  | { status: "error"; message: string }
  | { status: "ready"; session: AuthSession; user: CurrentUser };

type BrandTab = "overview" | "campaigns" | "team" | "settings";

type BrandDraft = {
  companyName: string;
  websiteUrl: string;
  industry: string[];
  country: string;
  operatingIn: string[];
  targetNiches: string[];
  preferredPlatforms: string[];
  avgCampaignBudget: string;
  summary: string;
  status: "ACTIVE" | "INACTIVE";
};

type BrandDraftErrors = Partial<Record<keyof BrandDraft, string>>;

const CAMPAIGN_WRITE_ROLES = ["OWNER", "ADMIN", "MANAGER"] as const;

const tabs: Array<{ id: BrandTab; label: string }> = [
  { id: "overview", label: "Overview" },
  { id: "campaigns", label: "Campaigns" },
  { id: "team", label: "Team access" },
  { id: "settings", label: "Settings" },
];

const countrySuggestions = [
  "India",
  "United States",
  "United Kingdom",
  "UAE",
  "Singapore",
];

const toneClasses = {
  cyan: "bg-cyan-400 text-cyan-700 dark:text-cyan-100",
  amber: "bg-amber-400 text-amber-700 dark:text-amber-100",
  emerald: "bg-emerald-400 text-emerald-700 dark:text-emerald-100",
  violet: "bg-violet-400 text-violet-700 dark:text-violet-100",
  rose: "bg-rose-400 text-rose-700 dark:text-rose-100",
};

function resolveWorkspaceRole(user: CurrentUser): string {
  if (user.ownedWorkspaces && user.ownedWorkspaces.length > 0) return "OWNER";
  if (user.systemRole === "BRAND" || user.systemRole === "AGENCY") {
    return "OWNER";
  }
  return "MEMBER";
}

function resolveWorkspaceId(user: CurrentUser) {
  return (
    user.brandProfile?.workspaceId ||
    user.agencyProfile?.workspaceId ||
    getOwnedWorkspace(user, user.systemRole)?.id ||
    null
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

function isValidUrl(value: string) {
  if (!value.trim()) return true;

  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function formatOptionalList(values?: string[]) {
  if (!values?.length) return "Not set";
  return values.map(formatEnumLabel).join(", ");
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

function buildDraft(brand: WorkspaceBrand): BrandDraft {
  return {
    companyName: brand.name,
    websiteUrl: brand.websiteUrl ?? "",
    industry: brand.industry ?? [],
    country: brand.country ?? "",
    operatingIn: brand.operatingIn ?? [],
    targetNiches: brand.targetNiches ?? [],
    preferredPlatforms: brand.preferredPlatforms ?? [],
    avgCampaignBudget: brand.avgCampaignBudget ?? "",
    summary: brand.summary,
    status: brand.status ?? "ACTIVE",
  };
}

function WorkspaceBrandAccessState({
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
        <div className="w-full space-y-8 rounded-[2rem] border border-slate-200/70 bg-white/86 p-8 shadow-[0_30px_90px_rgba(2,6,23,0.16)] backdrop-blur-2xl dark:border-white/10 dark:bg-white/[0.04]">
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

function InfoTile({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Building2;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-[1.15rem] border border-slate-200/70 bg-white/84 p-4 dark:border-white/10 dark:bg-white/[0.04]">
      <div className="flex items-center gap-2 text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-slate-500">
        <Icon className="size-3.5" />
        {label}
      </div>
      <p className="mt-2 text-sm font-semibold leading-6 text-slate-950 dark:text-white">
        {value}
      </p>
    </div>
  );
}

function PillList({
  values,
  emptyLabel = "Not set",
}: {
  values?: string[];
  emptyLabel?: string;
}) {
  if (!values?.length) {
    return <p className="text-sm text-slate-500 dark:text-slate-400">{emptyLabel}</p>;
  }

  return (
    <div className="flex flex-wrap gap-2">
      {values.map((value) => (
        <span
          key={value}
          className="rounded-full border border-slate-200/70 bg-white/84 px-3 py-1 text-xs font-semibold text-slate-700 dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-200"
        >
          {formatEnumLabel(value)}
        </span>
      ))}
    </div>
  );
}

function CampaignMiniCard({
  campaign,
  slug,
}: {
  campaign: WorkspaceCampaignRecord;
  slug: string;
}) {
  return (
    <article className="rounded-[1.25rem] border border-slate-200/70 bg-white/84 p-4 shadow-sm dark:border-white/10 dark:bg-white/[0.04]">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-slate-200/70 bg-white px-2.5 py-0.5 text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-slate-600 dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-200">
              {campaign.status}
            </span>
            <span className="rounded-full border border-slate-200/70 bg-white px-2.5 py-0.5 text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-slate-600 dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-200">
              {campaign.campaignType}
            </span>
          </div>
          <h3 className="font-heading mt-3 text-xl font-semibold tracking-[-0.03em] text-slate-950 dark:text-white">
            {campaign.campaignName}
          </h3>
          <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
            {campaign.campaignNote}
          </p>
        </div>
        <Button asChild variant="outline" className="h-8 rounded-full px-3 text-xs">
          <Link href={`/workspace/${slug}/campaigns/${campaign.id}/edit`}>
            <Pencil className="size-3" />
            Edit
          </Link>
        </Button>
      </div>
      <div className="mt-4 grid gap-3 text-sm sm:grid-cols-3">
        <span className="rounded-xl bg-slate-100 px-3 py-2 text-slate-700 dark:bg-white/[0.07] dark:text-slate-200">
          {getDeliverablesSummary(campaign)}
        </span>
        <span className="rounded-xl bg-slate-100 px-3 py-2 text-slate-700 dark:bg-white/[0.07] dark:text-slate-200">
          {campaign.influencerCount} creator
          {campaign.influencerCount === 1 ? "" : "s"}
        </span>
        <span className="rounded-xl bg-slate-100 px-3 py-2 text-slate-700 dark:bg-white/[0.07] dark:text-slate-200">
          {campaign.campaignBudget || "Budget on request"}
        </span>
      </div>
    </article>
  );
}

function WorkspaceBrandReadyView({
  user,
  slug,
  brandId,
}: {
  user: CurrentUser;
  slug: string;
  brandId: string;
}) {
  const router = useRouter();
  const experience = useMemo(() => buildWorkspaceExperience(user), [user]);
  const [activeTab, setActiveTab] = useState<BrandTab>("overview");
  const [managedBrands, setManagedBrands] = useState<StoredAgencyBrand[]>(
    () => (user.systemRole === "AGENCY" ? readStoredAgencyBrands(slug) : []),
  );
  const [storedCampaigns] = useState<WorkspaceCampaignRecord[]>(() =>
    readStoredWorkspaceCampaigns(slug),
  );
  const brands = useMemo(
    () =>
      user.systemRole === "AGENCY"
        ? mergeWorkspaceBrands(experience.brands, managedBrands)
        : experience.brands,
    [experience.brands, managedBrands, user.systemRole],
  );
  const brand = brands.find((item) => item.id === brandId) ?? null;
  const managedBrand =
    managedBrands.find((item) => item.id === brandId) ?? null;
  const workspaceId = useMemo(() => resolveWorkspaceId(user), [user]);
  const { data: serverCampaigns = [], isLoading: isCampaignsLoading } =
    useListWorkspaceCampaignsQuery(
      { workspaceId: workspaceId ?? "" },
      { skip: !workspaceId },
    );
  const mappedServerCampaigns = useMemo(
    () => serverCampaigns.map(fromCampaignRecordToWorkspaceCampaign),
    [serverCampaigns],
  );
  const campaigns = useMemo(
    () => mergeWorkspaceCampaigns(mappedServerCampaigns, storedCampaigns),
    [mappedServerCampaigns, storedCampaigns],
  );
  const brandCampaigns = useMemo(() => {
    if (!brand) return [];
    return campaigns.filter((campaign) => campaign.brandId === brand.id);
  }, [brand, campaigns]);
  const workspaceRole = resolveWorkspaceRole(user);
  const canWrite = CAMPAIGN_WRITE_ROLES.includes(
    workspaceRole as (typeof CAMPAIGN_WRITE_ROLES)[number],
  );
  const canEditBrand =
    user.systemRole === "AGENCY" && Boolean(managedBrand) && canWrite;
  const [draft, setDraft] = useState<BrandDraft | null>(() =>
    brand ? buildDraft(brand) : null,
  );
  const [errors, setErrors] = useState<BrandDraftErrors>({});
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  const categoryOptions = useMemo(
    () =>
      CONTENT_CATEGORIES.map((item) => ({
        value: item,
        label: formatEnumLabel(item),
      })),
    [],
  );
  const platformOptions = useMemo(
    () =>
      PLATFORM_TYPES.map((item) => ({
        value: item,
        label: formatEnumLabel(item),
      })),
    [],
  );

  if (!brand) {
    return (
      <WorkspaceBrandAccessState
        eyebrow="Brand"
        title="That brand is not available in this workspace."
        description="The brand may have been removed, archived, or it may not belong to the signed-in workspace."
        actions={
          <Button asChild className="rounded-full bg-white text-slate-950 hover:bg-cyan-50">
            <Link href={`/workspace/${slug}`}>Back to workspace</Link>
          </Button>
        }
      />
    );
  }

  function updateDraft<K extends keyof BrandDraft>(
    key: K,
    value: BrandDraft[K],
  ) {
    setDraft((current) => (current ? { ...current, [key]: value } : current));
    setErrors((current) => ({ ...current, [key]: undefined }));
    setSaveMessage(null);
  }

  function validateDraft(nextDraft: BrandDraft) {
    const nextErrors: BrandDraftErrors = {};

    if (nextDraft.companyName.trim().length < 2) {
      nextErrors.companyName = "Brand name must be at least 2 characters.";
    }

    if (!isValidUrl(nextDraft.websiteUrl)) {
      nextErrors.websiteUrl = "Enter a valid website URL.";
    }

    if (nextDraft.industry.length === 0) {
      nextErrors.industry = "Pick at least one industry.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  function handleSaveBrand() {
    if (!draft || !managedBrand || !validateDraft(draft)) return;

    const primaryIndustry = draft.industry[0];
    const primaryMarket =
      draft.operatingIn[0]?.trim() || draft.country.trim() || managedBrand.market;
    const updatedBrand = updateStoredAgencyBrand(slug, managedBrand.id, {
      name: draft.companyName.trim(),
      websiteUrl: draft.websiteUrl.trim() || undefined,
      industry: draft.industry,
      country: draft.country.trim() || undefined,
      operatingIn: draft.operatingIn,
      targetNiches: draft.targetNiches,
      preferredPlatforms: draft.preferredPlatforms,
      avgCampaignBudget: draft.avgCampaignBudget.trim() || undefined,
      summary: draft.summary.trim() || "Agency-managed brand workspace.",
      status: draft.status,
      category: primaryIndustry
        ? formatEnumLabel(primaryIndustry)
        : managedBrand.category,
      market: primaryMarket,
    });

    if (!updatedBrand) {
      setSaveMessage("We could not save this brand.");
      return;
    }

    setManagedBrands(readStoredAgencyBrands(slug));
    setDraft(buildDraft(updatedBrand));
    setSaveMessage("Brand details saved.");
  }

  const activeCampaignCount = brandCampaigns.filter(
    (campaign) => campaign.status === "Live",
  ).length;
  const statusLabel = (brand.status ?? "ACTIVE").toLowerCase();
  const toneClass = toneClasses[brand.tone];

  return (
    <main className="app-shell bg-slate-50/50 dark:bg-transparent">
      <div className="app-shell-overlay" />
      <div className="app-shell-grid" />
      <div className="relative mx-auto min-h-screen w-full max-w-[1320px] px-4 py-6 sm:px-6 lg:px-8">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <Button
            type="button"
            variant="ghost"
            className="rounded-full border border-slate-200/70 bg-white/84 text-slate-700 hover:bg-white dark:border-white/10 dark:bg-white/[0.05] dark:text-white"
            onClick={() => {
              startTransition(() => {
                router.push(`/workspace/${slug}?brandId=${brand.id}`);
              });
            }}
          >
            <ArrowLeft className="size-4" />
            Workspace
          </Button>
          <div className="flex flex-wrap gap-2">
            <Button
              asChild
              variant="outline"
              className="rounded-full border-slate-200/70 bg-white/84"
            >
              <Link href={`/workspace/${slug}/campaigns/new?brandId=${brand.id}`}>
                Create campaign
              </Link>
            </Button>
            <Button
              asChild
              variant="ghost"
              className="rounded-full border border-slate-200/70 bg-white/84 text-slate-700 hover:bg-white dark:border-white/10 dark:bg-white/[0.05] dark:text-white"
            >
              <Link href={getProductHomeHref()}>Back to Discover</Link>
            </Button>
          </div>
        </div>

        <section className="overflow-hidden rounded-[1.75rem] border border-slate-200/70 bg-white/86 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04]">
          <div className="grid gap-0 lg:grid-cols-[minmax(0,1fr)_360px]">
            <div className="p-6 sm:p-8">
              <div className="flex flex-wrap items-center gap-3">
                <Avatar className="size-14 border border-slate-200/70 bg-white text-slate-950 dark:border-white/10 dark:bg-white/[0.08] dark:text-white">
                  <AvatarFallback className="text-base font-semibold">
                    {getInitials(brand.name)}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full border border-slate-200/70 bg-white/84 px-2.5 py-0.5 text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-slate-600 dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-200">
                      {statusLabel}
                    </span>
                    <span className="rounded-full border border-slate-200/70 bg-white/84 px-2.5 py-0.5 text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-slate-600 dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-200">
                      {brand.category}
                    </span>
                  </div>
                  <h1 className="font-heading mt-3 text-4xl font-semibold tracking-[-0.05em] text-slate-950 dark:text-white sm:text-5xl">
                    {brand.name}
                  </h1>
                </div>
              </div>
              <p className="mt-5 max-w-3xl text-sm leading-7 text-slate-600 dark:text-slate-300 sm:text-base">
                {brand.summary}
              </p>
            </div>
            <div className="border-t border-slate-200/70 bg-slate-50/70 p-6 dark:border-white/10 dark:bg-white/[0.03] lg:border-l lg:border-t-0">
              <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
                <InfoTile
                  icon={Building2}
                  label="Workspace"
                  value={experience.workspaceName}
                />
                <InfoTile
                  icon={FileText}
                  label="Campaigns"
                  value={`${brandCampaigns.length} total, ${activeCampaignCount} live`}
                />
                <InfoTile icon={MapPin} label="Market" value={brand.market} />
              </div>
            </div>
          </div>
        </section>

        <div className="mt-5 flex gap-2 overflow-x-auto pb-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "shrink-0 rounded-full border px-4 py-2 text-sm font-semibold transition-all",
                activeTab === tab.id
                  ? "border-slate-950 bg-slate-950 text-white dark:border-white dark:bg-white dark:text-slate-950"
                  : "border-slate-200/70 bg-white/84 text-slate-600 hover:bg-white dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300",
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === "overview" ? (
          <section className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
            <div className="space-y-5">
              <div className="rounded-[1.5rem] border border-slate-200/70 bg-white/84 p-5 shadow-sm dark:border-white/10 dark:bg-white/[0.04]">
                <div className="flex items-center gap-3">
                  <div
                    className={cn(
                      "flex size-10 items-center justify-center rounded-2xl text-white",
                      toneClass.split(" ")[0],
                    )}
                  >
                    <Target className="size-4" />
                  </div>
                  <div>
                    <h2 className="font-heading text-xl font-semibold tracking-[-0.03em] text-slate-950 dark:text-white">
                      Creator fit
                    </h2>
                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                      {formatOptionalList(brand.targetNiches)}
                    </p>
                  </div>
                </div>
                <div className="mt-5 grid gap-5 sm:grid-cols-2">
                  <div>
                    <p className="mb-2 text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-slate-500">
                      Target niches
                    </p>
                    <PillList values={brand.targetNiches} />
                  </div>
                  <div>
                    <p className="mb-2 text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-slate-500">
                      Preferred platforms
                    </p>
                    <PillList values={brand.preferredPlatforms} />
                  </div>
                </div>
              </div>

              <div className="rounded-[1.5rem] border border-slate-200/70 bg-white/84 p-5 shadow-sm dark:border-white/10 dark:bg-white/[0.04]">
                <h2 className="font-heading text-xl font-semibold tracking-[-0.03em] text-slate-950 dark:text-white">
                  Brand context
                </h2>
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  <InfoTile
                    icon={Globe2}
                    label="Website"
                    value={brand.websiteUrl || "Not set"}
                  />
                  <InfoTile
                    icon={MapPin}
                    label="Operating in"
                    value={brand.operatingIn?.join(", ") || "Not set"}
                  />
                  <InfoTile
                    icon={CircleDollarSign}
                    label="Average budget"
                    value={brand.avgCampaignBudget || "Not set"}
                  />
                  <InfoTile
                    icon={CalendarClock}
                    label="Created"
                    value={
                      brand.createdAt
                        ? new Intl.DateTimeFormat("en", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          }).format(new Date(brand.createdAt))
                        : "Not synced"
                    }
                  />
                </div>
              </div>
            </div>

            <aside className="space-y-5">
              <div className="rounded-[1.5rem] border border-slate-200/70 bg-white/84 p-5 shadow-sm dark:border-white/10 dark:bg-white/[0.04]">
                <div className="flex items-center gap-3">
                  <ShieldCheck className="size-5 text-slate-500" />
                  <h2 className="font-heading text-xl font-semibold tracking-[-0.03em] text-slate-950 dark:text-white">
                    Access
                  </h2>
                </div>
                <div className="mt-4 space-y-3 text-sm">
                  <div className="flex items-center justify-between gap-3 rounded-xl bg-slate-100 px-3 py-2 dark:bg-white/[0.07]">
                    <span className="text-slate-600 dark:text-slate-300">Role</span>
                    <span className="font-semibold text-slate-950 dark:text-white">
                      {workspaceRole}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-3 rounded-xl bg-slate-100 px-3 py-2 dark:bg-white/[0.07]">
                    <span className="text-slate-600 dark:text-slate-300">Edit</span>
                    <span className="font-semibold text-slate-950 dark:text-white">
                      {canEditBrand ? "Allowed" : "Read only"}
                    </span>
                  </div>
                </div>
              </div>

              <div className="rounded-[1.5rem] border border-slate-200/70 bg-white/84 p-5 shadow-sm dark:border-white/10 dark:bg-white/[0.04]">
                <div className="flex items-center gap-3">
                  <Users className="size-5 text-slate-500" />
                  <h2 className="font-heading text-xl font-semibold tracking-[-0.03em] text-slate-950 dark:text-white">
                    Assigned team
                  </h2>
                </div>
                <div className="mt-4 space-y-2">
                  {["Owner", "Brand manager", "Campaign reviewer"].map((role) => (
                    <div
                      key={role}
                      className="flex items-center justify-between rounded-xl bg-slate-100 px-3 py-2 text-sm dark:bg-white/[0.07]"
                    >
                      <span className="text-slate-600 dark:text-slate-300">
                        {role}
                      </span>
                      <BadgeCheck className="size-4 text-emerald-500" />
                    </div>
                  ))}
                </div>
              </div>
            </aside>
          </section>
        ) : null}

        {activeTab === "campaigns" ? (
          <section className="mt-5 rounded-[1.5rem] border border-slate-200/70 bg-white/84 p-5 shadow-sm dark:border-white/10 dark:bg-white/[0.04]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-heading text-2xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
                  Campaigns
                </h2>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  {brandCampaigns.length} campaign
                  {brandCampaigns.length === 1 ? "" : "s"}
                </p>
              </div>
              <Button asChild className="rounded-full bg-slate-950 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950">
                <Link href={`/workspace/${slug}/campaigns/new?brandId=${brand.id}`}>
                  Create campaign
                </Link>
              </Button>
            </div>

            <div className="mt-5 space-y-3">
              {isCampaignsLoading ? (
                <div className="rounded-[1.2rem] border border-slate-200/70 bg-slate-50/80 p-5 text-sm text-slate-500 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300">
                  Loading campaigns...
                </div>
              ) : brandCampaigns.length ? (
                brandCampaigns.map((campaign) => (
                  <CampaignMiniCard
                    key={campaign.id}
                    campaign={campaign}
                    slug={slug}
                  />
                ))
              ) : (
                <div className="rounded-[1.2rem] border border-dashed border-slate-200/80 bg-slate-50/80 p-8 text-center dark:border-white/10 dark:bg-white/[0.03]">
                  <FileText className="mx-auto size-8 text-slate-400" />
                  <p className="mt-3 text-sm font-semibold text-slate-950 dark:text-white">
                    No campaigns yet
                  </p>
                </div>
              )}
            </div>
          </section>
        ) : null}

        {activeTab === "team" ? (
          <section className="mt-5 grid gap-5 lg:grid-cols-3">
            {["Owner", "Admin", "Brand manager", "Campaign manager", "Reviewer", "Viewer"].map(
              (role) => (
                <article
                  key={role}
                  className="rounded-[1.35rem] border border-slate-200/70 bg-white/84 p-5 shadow-sm dark:border-white/10 dark:bg-white/[0.04]"
                >
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="font-heading text-lg font-semibold tracking-[-0.03em] text-slate-950 dark:text-white">
                      {role}
                    </h3>
                    <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600 dark:bg-white/[0.07] dark:text-slate-200">
                      0
                    </span>
                  </div>
                  <p className="mt-3 text-sm leading-6 text-slate-500 dark:text-slate-400">
                    {role === "Owner"
                      ? "Full workspace and brand control."
                      : role === "Viewer"
                        ? "Read-only brand visibility."
                        : "Scoped brand operations access."}
                  </p>
                </article>
              ),
            )}
          </section>
        ) : null}

        {activeTab === "settings" ? (
          <section className="mt-5 rounded-[1.5rem] border border-slate-200/70 bg-white/84 p-5 shadow-sm dark:border-white/10 dark:bg-white/[0.04]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-heading text-2xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
                  Brand settings
                </h2>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  {canEditBrand ? "Editable client brand record" : "Read-only brand record"}
                </p>
              </div>
              {canEditBrand && draft ? (
                <Button
                  type="button"
                  className="rounded-full bg-slate-950 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950"
                  onClick={handleSaveBrand}
                >
                  Save changes
                </Button>
              ) : null}
            </div>

            {saveMessage ? (
              <p className="mt-4 rounded-xl border border-emerald-200/70 bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-700 dark:border-emerald-300/15 dark:bg-emerald-400/10 dark:text-emerald-100">
                {saveMessage}
              </p>
            ) : null}

            {canEditBrand && draft ? (
              <div className="mt-5 grid gap-5 lg:grid-cols-2">
                <Field label="Brand name" error={errors.companyName}>
                  <AuthInput
                    value={draft.companyName}
                    onChange={(event) =>
                      updateDraft("companyName", event.target.value)
                    }
                    error={Boolean(errors.companyName)}
                  />
                </Field>
                <Field label="Website" optional error={errors.websiteUrl}>
                  <AuthInput
                    value={draft.websiteUrl}
                    onChange={(event) =>
                      updateDraft("websiteUrl", event.target.value)
                    }
                    placeholder="https://brand.com"
                    error={Boolean(errors.websiteUrl)}
                  />
                </Field>
                <Field label="Status">
                  <AuthSelect
                    value={draft.status}
                    onChange={(event) =>
                      updateDraft(
                        "status",
                        event.target.value as BrandDraft["status"],
                      )
                    }
                  >
                    <option value="ACTIVE">Active</option>
                    <option value="INACTIVE">Inactive</option>
                  </AuthSelect>
                </Field>
                <Field label="Country" optional>
                  <AuthInput
                    value={draft.country}
                    onChange={(event) =>
                      updateDraft("country", event.target.value)
                    }
                    placeholder="India"
                  />
                </Field>
                <div className="lg:col-span-2">
                  <Field label="Industry" error={errors.industry}>
                    <ChipMultiSelect
                      value={draft.industry}
                      onChange={(values) => updateDraft("industry", values)}
                      options={categoryOptions}
                    />
                  </Field>
                </div>
                <div className="lg:col-span-2">
                  <Field label="Operating markets" optional>
                    <TagsInput
                      value={draft.operatingIn}
                      onChange={(values) => updateDraft("operatingIn", values)}
                      placeholder="Add market"
                      suggestions={countrySuggestions}
                    />
                  </Field>
                </div>
                <div className="lg:col-span-2">
                  <Field label="Target niches">
                    <ChipMultiSelect
                      value={draft.targetNiches}
                      onChange={(values) => updateDraft("targetNiches", values)}
                      options={categoryOptions}
                    />
                  </Field>
                </div>
                <div className="lg:col-span-2">
                  <Field label="Preferred platforms">
                    <ChipMultiSelect
                      value={draft.preferredPlatforms}
                      onChange={(values) =>
                        updateDraft("preferredPlatforms", values)
                      }
                      options={platformOptions}
                    />
                  </Field>
                </div>
                <Field label="Average campaign budget" optional>
                  <AuthInput
                    value={draft.avgCampaignBudget}
                    onChange={(event) =>
                      updateDraft("avgCampaignBudget", event.target.value)
                    }
                    placeholder="50000"
                  />
                </Field>
                <div className="lg:col-span-2">
                  <Field label="Internal summary" optional>
                    <AuthTextarea
                      value={draft.summary}
                      onChange={(event) =>
                        updateDraft("summary", event.target.value)
                      }
                    />
                  </Field>
                </div>
              </div>
            ) : (
              <div className="mt-5 rounded-[1.2rem] border border-slate-200/70 bg-slate-50/80 p-5 text-sm leading-6 text-slate-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300">
                This brand can be viewed from this workspace. Editable client
                brand records are available for agency-managed brands.
              </div>
            )}
          </section>
        ) : null}
      </div>
    </main>
  );
}

export function WorkspaceBrandDetailPage({
  slug,
  brandId,
}: {
  slug: string;
  brandId: string;
}) {
  const router = useRouter();
  const [state, setState] = useState<BrandDetailState>({ status: "loading" });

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
                : "We could not open this brand right now.",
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
      <WorkspaceBrandAccessState
        eyebrow="Brand"
        title="Opening brand..."
        description="Loading brand..."
        actions={null}
      />
    );
  }

  if (state.status === "unauthenticated") {
    return (
      <WorkspaceBrandAccessState
        eyebrow="Brand"
        title="Brand details open after sign-in."
        description="Workspace brand records depend on an authenticated session."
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
      <WorkspaceBrandAccessState
        eyebrow="Brand"
        title="Brand operations are hidden for creators right now."
        description="Creators are routed back to Discover until creator workspace operations are ready."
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
      <WorkspaceBrandAccessState
        eyebrow="Brand"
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

  if (state.status === "error") {
    return (
      <WorkspaceBrandAccessState
        eyebrow="Brand"
        title="We could not open this brand."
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
    <WorkspaceBrandReadyView
      user={state.user}
      slug={slug}
      brandId={brandId}
    />
  );
}
