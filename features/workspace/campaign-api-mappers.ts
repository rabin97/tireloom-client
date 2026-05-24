"use client";

import type {
  CampaignRecord,
  CampaignType,
  CreateCampaignPayload,
} from "@/redux/features/campaigns/campaignTypes";
import type { CampaignTone } from "@/features/campaigns/data";
import type { WorkspaceCampaignFormValues } from "./campaign-form-schema";
import type { WorkspaceCampaignRecord } from "./data";

// ── Form → API payload ──────────────────────────────────────────────────────

export function toCreateCampaignPayload(
  values: WorkspaceCampaignFormValues,
): CreateCampaignPayload {
  const productImageUrl = sanitizeUploadedProductImageUrl(
    values.freeProductImageUrl,
  );

  return {
    title: values.campaignName.trim(),
    type: mapCampaignType(values.campaignType),
    description: values.campaignNote?.trim(),
    numberOfReels: values.reels,
    numberOfStories: values.stories,
    numberOfPosts: values.posts,
    numberOfVideos: values.youtubeReviewSeconds > 0 ? 1 : undefined,
    maxCreators: values.influencerCount,
    minFollowers: values.minFollowers ?? undefined,
    budgetMax: values.campaignBudget ? parseBudget(values.campaignBudget) : undefined,
    currency: "INR",
    isPublic: values.visibility === "Open call",
    targetGenders: mapGender(values.gender),
    targetAgeGroups: mapAgeRange(values.ageMin, values.ageMax),
    // Categories (multi-select)
    requiredNiches: values.categories?.length ? values.categories : [],
    targetCountries: values.influencerLocation
      ? [values.influencerLocation]
      : [],
    applicationDeadline: parseApplicationWindow(values.applicationWindow),
    // New targeting fields
    tierRequirement: values.tierRequirement || undefined,
    targetPlatforms: values.targetPlatforms?.length ? values.targetPlatforms : undefined,
    requiredContentTypes: values.requiredContentTypes?.length ? values.requiredContentTypes : undefined,
    requiredLanguages: values.requiredLanguages?.length ? values.requiredLanguages : undefined,
    // Exclusivity
    exclusivityRequired: values.exclusivityRequired ?? undefined,
    exclusivityDurationDays:
      values.exclusivityRequired && values.exclusivityDurationDays
        ? values.exclusivityDurationDays
        : undefined,
    // Timeline
    campaignEndDate: values.campaignEndDate
      ? new Date(values.campaignEndDate).toISOString()
      : undefined,
    contentDeadline: values.contentDeadline
      ? new Date(values.contentDeadline).toISOString()
      : undefined,
    hasProduct: values.includeFreeProduct,
    productName: values.freeProductName?.trim() || undefined,
    productDescription: values.freeProductDescription?.trim() || undefined,
    productImageUrl,
    campaignImageUrl: values.campaignImageUrl || undefined,
    deliverablesDescription: JSON.stringify({
      dos: values.dos,
      donts: values.donts,
      contentType: values.contentType,
      productName: values.includeFreeProduct
        ? values.freeProductName?.trim() || undefined
        : undefined,
      productDescription: values.includeFreeProduct
        ? values.freeProductDescription?.trim() || undefined
        : undefined,
      productImageUrl: values.includeFreeProduct ? productImageUrl : undefined,
    }),
    matchScore: values.matchScore,
  };
}

export function workspaceCampaignToFormValues(
  campaign: WorkspaceCampaignRecord,
): WorkspaceCampaignFormValues {
  return {
    brandId: campaign.brandId,
    campaignName: campaign.campaignName,
    influencerLocation: campaign.influencerLocation ?? "",
    campaignType: campaign.campaignType,
    contentType: campaign.contentType,
    reels: campaign.deliverables.reels,
    stories: campaign.deliverables.stories,
    posts: campaign.deliverables.posts,
    youtubeReviewSeconds: campaign.deliverables.youtubeReviewSeconds,
    influencerCount: campaign.influencerCount,
    minFollowers: campaign.minFollowers,
    maxApplicants: campaign.maxApplicants,
    includeFreeProduct: Boolean(campaign.freeProduct),
    freeProductImageUrl: campaign.freeProduct?.imageUrl ?? "",
    freeProductName: campaign.freeProduct?.name ?? "",
    freeProductDescription: campaign.freeProduct?.description ?? "",
    campaignImageUrl: campaign.campaignImageUrl ?? "",
    // Categories from requiredNiches
    categories: campaign.requiredNiches ?? [],
    // New targeting fields (not stored in WorkspaceCampaignRecord, use defaults)
    tierRequirement: campaign.tierRequirement ?? "",
    targetPlatforms: [],
    requiredContentTypes: [],
    requiredLanguages: [],
    exclusivityRequired: false,
    exclusivityDurationDays: undefined,
    campaignEndDate: "",
    contentDeadline: "",
    campaignNote: campaign.campaignNote,
    gender: toWorkspaceCampaignGender(campaign.gender),
    ageMin: campaign.ageGroup.min,
    ageMax: campaign.ageGroup.max,
    dos: campaign.dos,
    donts: campaign.donts,
    campaignBudget: campaign.campaignBudget ?? "",
    matchScore: campaign.matchScore,
    applicationWindow: campaign.applicationWindow,
    visibility: campaign.visibility,
    tone: campaign.tone,
  };
}

function toWorkspaceCampaignGender(value: string): WorkspaceCampaignFormValues["gender"] {
  if (value === "Women" || value === "Men" || value === "Non-binary") {
    return value;
  }

  return "All genders";
}

// ── API response → Form defaults (edit mode pre-population) ─────────────────

const tonePalette: CampaignTone[] = ["cyan", "amber", "emerald", "violet", "rose"];

export function fromCampaignToFormValues(
  campaign: CampaignRecord,
  brandId?: string,
): Partial<WorkspaceCampaignFormValues> {
  const deliverables = parseDeliverablesDescription(
    campaign.deliverablesDescription,
  );
  const productName = campaign.productName ?? deliverables.productName ?? "";
  const productDescription =
    campaign.productDescription ?? deliverables.productDescription ?? "";
  const productImageUrl =
    campaign.productImageUrl ?? deliverables.productImageUrl ?? "";

  return {
    brandId: brandId ?? "",
    campaignName: campaign.title,
    campaignType: campaign.type === "AFFILIATE" ? "Barter" : "Paid",
    contentType:
      deliverables.contentType === "Posting only"
        ? "Posting only"
        : "Creation + posting",
    campaignNote: campaign.description ?? "",
    reels: campaign.numberOfReels ?? 0,
    stories: campaign.numberOfStories ?? 0,
    posts: campaign.numberOfPosts ?? 0,
    youtubeReviewSeconds: campaign.numberOfVideos ? 60 : 0,
    influencerCount: campaign.maxCreators ?? 1,
    minFollowers: campaign.minFollowers
      ? Number(campaign.minFollowers)
      : undefined,
    campaignBudget: campaign.budgetMax
      ? `INR ${campaign.budgetMax.toLocaleString()}`
      : "",
    visibility: (campaign.isPublic ? "Open call" : "Premium targeted") as "Open call" | "Premium targeted",
    gender: mapGenderFromApi(campaign.targetGenders),
    ageMin: mapAgeGroupToMin(campaign.targetAgeGroups),
    ageMax: mapAgeGroupToMax(campaign.targetAgeGroups),
    // Multi-select categories
    categories: campaign.requiredNiches ?? [],
    // New targeting fields
    tierRequirement: campaign.tierRequirement ?? "",
    targetPlatforms: campaign.targetPlatforms ?? [],
    requiredContentTypes: campaign.requiredContentTypes ?? [],
    requiredLanguages: campaign.requiredLanguages ?? [],
    // Exclusivity
    exclusivityRequired: campaign.exclusivityRequired ?? false,
    exclusivityDurationDays: campaign.exclusivityDurationDays ?? undefined,
    // Timeline
    campaignEndDate: campaign.campaignEndDate
      ? toDateInputValue(campaign.campaignEndDate)
      : "",
    contentDeadline: campaign.contentDeadline
      ? toDateInputValue(campaign.contentDeadline)
      : "",
    dos: deliverables.dos ?? ["Share the content preview before upload."],
    donts: deliverables.donts ?? ["Avoid featuring competing brands."],
    applicationWindow: campaign.applicationDeadline
      ? daysUntil(campaign.applicationDeadline)
      : "3 days",
    tone: pickTone(campaign.brandProfile?.id ?? campaign.id),
    matchScore: campaign.matchScore ?? 80,
    includeFreeProduct: Boolean(
      campaign.hasProduct ||
      productName ||
      productDescription ||
      productImageUrl,
    ),
    freeProductName: productName,
    freeProductDescription: productDescription,
    freeProductImageUrl: productImageUrl,
    campaignImageUrl: campaign.campaignImageUrl ?? "",
  };
}

export function fromCampaignRecordToWorkspaceCampaign(
  campaign: CampaignRecord,
): WorkspaceCampaignRecord {
  const deliverables = parseDeliverablesDescription(campaign.deliverablesDescription);
  const tone = pickTone(campaign.brandProfile?.id ?? campaign.id);
  const brandName = campaign.brandProfile?.companyName?.trim() || "Brand";
  const freeProductName = campaign.productName ?? deliverables.productName ?? "";
  const freeProductDescription =
    campaign.productDescription ?? deliverables.productDescription ?? "";
  const freeProductImageUrl =
    campaign.productImageUrl ?? deliverables.productImageUrl ?? "";

  return {
    id: campaign.id,
    brand: brandName,
    brandId: campaign.brandProfile?.id ?? brandName,
    campaignName: campaign.title,
    influencerLocation: formatTargetCountries(campaign.targetCountries),
    campaignType: mapCampaignTypeFromApi(campaign.type),
    contentType:
      deliverables.contentType === "Posting only"
        ? "Posting only"
        : "Creation + posting",
    deliverables: {
      reels: campaign.numberOfReels ?? 0,
      stories: campaign.numberOfStories ?? 0,
      posts: campaign.numberOfPosts ?? 0,
      youtubeReviewSeconds: campaign.numberOfVideos ? campaign.numberOfVideos * 60 : 0,
    },
    influencerCount: campaign.maxCreators ?? 1,
    minFollowers: campaign.minFollowers ? Number(campaign.minFollowers) : undefined,
    freeProduct:
      campaign.hasProduct || freeProductName || freeProductDescription || freeProductImageUrl
        ? {
            imageUrl: freeProductImageUrl || "/discover/product-demo.svg",
            name: freeProductName || `${brandName} product kit`,
            description:
              freeProductDescription || "Product details are attached to this campaign.",
          }
        : undefined,
    // Keep backward-compat niche from first required niche
    niche:
      campaign.requiredNiches.length > 0
        ? mapNicheFromApi(campaign.requiredNiches[0])
        : undefined,
    requiredNiches: campaign.requiredNiches ?? [],
    tierRequirement: campaign.tierRequirement,
    campaignNote:
      campaign.description?.trim() || "Campaign brief details will be added soon.",
    gender: mapGenderFromApi(campaign.targetGenders),
    ageGroup: {
      min: mapAgeGroupToMin(campaign.targetAgeGroups),
      max: mapAgeGroupToMax(campaign.targetAgeGroups),
    },
    dos: deliverables.dos ?? ["Share the content preview before upload."],
    donts: deliverables.donts ?? ["Avoid featuring competing brands."],
    campaignBudget: formatBudget(campaign.budgetMin, campaign.budgetMax, campaign.currency),
    matchScore: campaign.matchScore ?? 80,
    visibility: campaign.isPublic ? "Open call" : "Premium targeted",
    applicationWindow: formatApplicationWindow(campaign.applicationDeadline),
    modes: campaign.isPublic
      ? ["FOR_YOU", "OPEN_CALL"]
      : ["FOR_YOU", "PREMIUM_TARGETED"],
    tone,
    status: mapWorkspaceCampaignStatus(campaign.status),
    updatedAt: formatUpdatedAt(campaign.updatedAt),
    applicationCount: campaign.applicationCount ?? campaign._count?.applications ?? 0,
    canReviewApplications: true,
  };
}

// ── Helpers ──────────────────────────────────────────────────────────────────

function mapCampaignType(type: "Paid" | "Barter"): CampaignType {
  return type === "Paid" ? "SPONSORED_POST" : "AFFILIATE";
}

function sanitizeUploadedProductImageUrl(value?: string) {
  const imageUrl = value?.trim();
  if (!imageUrl || imageUrl.startsWith("data:")) {
    return undefined;
  }

  return imageUrl;
}

function mapGender(
  gender: WorkspaceCampaignFormValues["gender"],
): string[] {
  const map: Record<string, string[]> = {
    "All genders": [],
    Women: ["FEMALE"],
    Men: ["MALE"],
    "Non-binary": ["NON_BINARY"],
  };
  return map[gender] ?? [];
}

function mapGenderFromApi(genders: string[]): WorkspaceCampaignFormValues["gender"] {
  if (!genders || genders.length === 0) return "All genders";
  if (genders.includes("FEMALE") && genders.length === 1) return "Women";
  if (genders.includes("MALE") && genders.length === 1) return "Men";
  if (genders.includes("NON_BINARY") && genders.length === 1) return "Non-binary";
  return "All genders";
}

function mapAgeRange(min: number, max: number): string[] {
  const groups: string[] = [];
  if (min <= 17) groups.push("AGE_13_17");
  if (max >= 18 && min <= 24) groups.push("AGE_18_24");
  if (max >= 25 && min <= 34) groups.push("AGE_25_34");
  if (max >= 35 && min <= 44) groups.push("AGE_35_44");
  if (max >= 45 && min <= 54) groups.push("AGE_45_54");
  if (max >= 55) groups.push("AGE_55_PLUS");
  return groups.length > 0 ? groups : ["AGE_18_24", "AGE_25_34"];
}

function mapAgeGroupToMin(groups: string[]): number {
  if (!groups || groups.length === 0) return 18;
  if (groups.includes("AGE_13_17")) return 13;
  if (groups.includes("AGE_18_24")) return 18;
  if (groups.includes("AGE_25_34")) return 25;
  if (groups.includes("AGE_35_44")) return 35;
  if (groups.includes("AGE_45_54")) return 45;
  return 55;
}

function mapAgeGroupToMax(groups: string[]): number {
  if (!groups || groups.length === 0) return 30;
  if (groups.includes("AGE_55_PLUS")) return 65;
  if (groups.includes("AGE_45_54")) return 54;
  if (groups.includes("AGE_35_44")) return 44;
  if (groups.includes("AGE_25_34")) return 34;
  if (groups.includes("AGE_18_24")) return 24;
  return 17;
}

function mapNicheFromApi(apiNiche: string): string {
  const map: Record<string, string> = {
    BEAUTY: "Beauty & skincare",
    FINANCE: "Finance & education",
    LIFESTYLE: "Lifestyle",
    SAAS: "SaaS & productivity",
    EDUCATION: "Education & student life",
    FITNESS: "Fitness & wellness",
    FOOD: "Food & beverage",
    TRAVEL: "Travel",
  };
  return map[apiNiche] ?? apiNiche;
}

function parseBudget(budget: string): number | undefined {
  const cleaned = budget.replace(/[^0-9.]/g, "");
  const num = parseFloat(cleaned);
  return Number.isFinite(num) ? num : undefined;
}

function parseApplicationWindow(window: string): string | undefined {
  const daysMatch = window.match(/(\d+)/);
  if (!daysMatch) return undefined;
  const days = parseInt(daysMatch[1], 10);
  const deadline = new Date();
  deadline.setDate(deadline.getDate() + days);
  return deadline.toISOString();
}

function daysUntil(isoDate: string): string {
  const diff = Math.ceil(
    (new Date(isoDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24),
  );
  if (diff <= 0) return "Expired";
  return `${diff} day${diff === 1 ? "" : "s"}`;
}

function mapCampaignTypeFromApi(type: CampaignType): "Paid" | "Barter" {
  return type === "AFFILIATE" ? "Barter" : "Paid";
}

function mapWorkspaceCampaignStatus(
  status: CampaignRecord["status"],
): WorkspaceCampaignRecord["status"] {
  if (status === "DRAFT") return "Draft";
  if (status === "COMPLETED") return "Completed";
  if (status === "CANCELLED") return "Cancelled";
  if (status === "ARCHIVED") return "Expired";
  return "Live";
}

function formatTargetCountries(targetCountries: string[]): string | undefined {
  if (!targetCountries || targetCountries.length === 0) return undefined;
  return targetCountries.join(", ");
}

function formatBudget(
  min?: number | null,
  max?: number | null,
  currency = "INR",
): string | undefined {
  if (min == null && max == null) return undefined;

  const formatter = new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 0,
  });

  if (min != null && max != null) {
    return `${currency} ${formatter.format(min)} - ${formatter.format(max)}`;
  }

  const value = min ?? max;
  return value != null ? `${currency} ${formatter.format(value)}` : undefined;
}

function formatApplicationWindow(applicationDeadline?: string | null): string {
  if (!applicationDeadline) return "No deadline set";
  const diff = Math.ceil(
    (new Date(applicationDeadline).getTime() - Date.now()) / (1000 * 60 * 60 * 24),
  );
  if (diff <= 0) return "Application closed";
  return `Closes in ${diff} day${diff === 1 ? "" : "s"}`;
}

function formatUpdatedAt(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return "Updated recently";

  const diffMs = Date.now() - date.getTime();
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));

  if (diffHours < 1) return "Updated just now";
  if (diffHours < 24) return `Updated ${diffHours}h ago`;

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `Updated ${diffDays}d ago`;

  return `Updated ${date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
  })}`;
}

function pickTone(seed: string): CampaignTone {
  let hash = 0;

  for (const char of seed) {
    hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  }

  return tonePalette[hash % tonePalette.length];
}

/** Convert an ISO date string to yyyy-MM-dd for <input type="date"> */
function toDateInputValue(isoDate: string): string {
  try {
    return new Date(isoDate).toISOString().split("T")[0];
  } catch {
    return "";
  }
}

interface ParsedDeliverables {
  dos?: string[];
  donts?: string[];
  contentType?: string;
  productName?: string;
  productDescription?: string;
  productImageUrl?: string;
}

function parseDeliverablesDescription(raw?: string | null): ParsedDeliverables {
  if (!raw) return {};
  try {
    return JSON.parse(raw) as ParsedDeliverables;
  } catch {
    return {};
  }
}
