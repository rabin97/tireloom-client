"use client";

import type {
  CampaignRecord,
  CampaignType,
  CreateCampaignPayload,
} from "@/redux/features/campaigns/campaignTypes";
import type { WorkspaceCampaignFormValues } from "./campaign-form-schema";

// ── Form → API payload ──────────────────────────────────────────────────────

export function toCreateCampaignPayload(
  values: WorkspaceCampaignFormValues,
): CreateCampaignPayload {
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
    requiredNiches: values.niche ? [mapNiche(values.niche)] : [],
    targetCountries: values.influencerLocation
      ? [values.influencerLocation]
      : [],
    applicationDeadline: parseApplicationWindow(values.applicationWindow),
    hasProduct: values.includeFreeProduct,
    productName: values.freeProductName?.trim() || undefined,
    productDescription: values.freeProductDescription?.trim() || undefined,
    productImageUrl: values.freeProductImageUrl?.trim() || undefined,
    deliverablesDescription: JSON.stringify({
      dos: values.dos,
      donts: values.donts,
      contentType: values.contentType,
    }),
    matchScore: values.matchScore,
  };
}

// ── API response → Form defaults (edit mode pre-population) ─────────────────

export function fromCampaignToFormValues(
  campaign: CampaignRecord,
  brandId?: string,
): Partial<WorkspaceCampaignFormValues> {
  const deliverables = parseDeliverablesDescription(
    campaign.deliverablesDescription,
  );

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
    niche:
      campaign.requiredNiches.length > 0
        ? mapNicheFromApi(campaign.requiredNiches[0])
        : "",
    dos: deliverables.dos ?? ["Share the content preview before upload."],
    donts: deliverables.donts ?? ["Avoid featuring competing brands."],
    applicationWindow: campaign.applicationDeadline
      ? daysUntil(campaign.applicationDeadline)
      : "3 days",
    tone: "cyan" as const,
    matchScore: 80,
    includeFreeProduct: Boolean(
      deliverables.productName || deliverables.productDescription,
    ),
    freeProductName: deliverables.productName ?? "",
    freeProductDescription: deliverables.productDescription ?? "",
    freeProductImageUrl: deliverables.productImageUrl ?? "",
  };
}

// ── Helpers ──────────────────────────────────────────────────────────────────

function mapCampaignType(type: "Paid" | "Barter"): CampaignType {
  return type === "Paid" ? "SPONSORED_POST" : "AFFILIATE";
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

function mapNiche(niche: string): string {
  const map: Record<string, string> = {
    "Beauty & skincare": "BEAUTY",
    "Finance & education": "FINANCE",
    Lifestyle: "LIFESTYLE",
    "SaaS & productivity": "SAAS",
    "Education & student life": "EDUCATION",
    "Fitness & wellness": "FITNESS",
    "Food & beverage": "FOOD",
    Travel: "TRAVEL",
  };
  return map[niche] ?? niche.toUpperCase().replace(/[^A-Z0-9]/g, "_");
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
  const days = Math.max(1, diff);
  return `${days} days`;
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
