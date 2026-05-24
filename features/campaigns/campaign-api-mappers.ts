"use client";

import type {
  CampaignRecord,
  CampaignType,
} from "@/redux/features/campaigns/campaignTypes";
import type { CampaignTone, CreatorCampaign } from "./data";

const tonePalette: CampaignTone[] = ["cyan", "amber", "emerald", "violet", "rose"];

interface ParsedDeliverables {
  dos?: string[];
  donts?: string[];
  contentType?: string;
  productName?: string;
  productDescription?: string;
  productImageUrl?: string;
}

export function fromCampaignRecordToCreatorCampaign(
  campaign: CampaignRecord,
): CreatorCampaign {
  const deliverables = parseDeliverablesDescription(campaign.deliverablesDescription);
  const tone = pickTone(
    campaign.brandProfile?.id ?? campaign.brandProfileId ?? campaign.id,
  );
  const brandName = campaign.brandProfile?.companyName?.trim() || "Brand";
  const freeProductName = campaign.productName ?? deliverables.productName ?? "";
  const freeProductDescription =
    campaign.productDescription ?? deliverables.productDescription ?? "";
  const freeProductImageUrl =
    campaign.productImageUrl ?? deliverables.productImageUrl ?? "";

  return {
    id: campaign.id,
    slug: campaign.slug,
    brand: brandName,
    brandLogoUrl: campaign.brandProfile?.logoUrl,
    campaignImageUrl: campaign.campaignImageUrl,
    brandCoverImageUrl: campaign.brandProfile?.coverImageUrl,
    brandIsPremium: (campaign.brandProfile as any)?.isPremium === true || (campaign.brandProfile as any)?.subscription?.tier === "PREMIUM",
    campaignName: campaign.title,
    status: campaign.status,
    typeLabel: formatCampaignTypeLabel(campaign.type),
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
    maxApplicants: undefined,
    acceptedCount: campaign.acceptedCount,
    freeProduct:
      campaign.hasProduct || freeProductName || freeProductDescription || freeProductImageUrl
        ? {
            imageUrl: freeProductImageUrl || "/discover/product-demo.svg",
            name: freeProductName || `${brandName} product kit`,
            description:
              freeProductDescription || "Product details are attached to this campaign.",
          }
        : undefined,
    niche:
      campaign.requiredNiches.length > 0
        ? mapNicheFromApi(campaign.requiredNiches[0])
        : undefined,
    requiredNiches: campaign.requiredNiches,
    targetCountries: campaign.targetCountries,
    targetAgeGroups: campaign.targetAgeGroups,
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
    applicationDeadline: campaign.applicationDeadline,
    daysRemaining: getDaysRemaining(campaign.applicationDeadline),
    modes: buildModes(campaign),
    tone,
    viewerState: {
      hasApplied: Boolean(campaign.hasApplied),
    },
  };
}

export function formatCampaignTypeLabel(type: CampaignType) {
  const labels: Record<CampaignType, string> = {
    SPONSORED_POST: "Paid",
    PRODUCT_REVIEW: "Product review",
    BRAND_AMBASSADOR: "Ambassador",
    AFFILIATE: "Barter",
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

function buildModes(campaign: CampaignRecord): CreatorCampaign["modes"] {
  const modes: CreatorCampaign["modes"] = campaign.isPublic
    ? ["FOR_YOU", "OPEN_CALL"]
    : ["FOR_YOU", "PREMIUM_TARGETED"];

  if (campaign.hasApplied) {
    modes.push("APPLIED");
  }

  return modes;
}

function mapCampaignTypeFromApi(type: CampaignType): "Paid" | "Barter" {
  return type === "AFFILIATE" ? "Barter" : "Paid";
}

function mapGenderFromApi(genders: string[]): string {
  if (!genders || genders.length === 0) return "All genders";
  if (genders.includes("FEMALE") && genders.length === 1) return "Women";
  if (genders.includes("MALE") && genders.length === 1) return "Men";
  if (genders.includes("NON_BINARY") && genders.length === 1) return "Non-binary";
  return "All genders";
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

function getDaysRemaining(applicationDeadline?: string | null) {
  if (!applicationDeadline) return undefined;

  const diff = Math.ceil(
    (new Date(applicationDeadline).getTime() - Date.now()) / (1000 * 60 * 60 * 24),
  );

  return Math.max(0, diff);
}

function pickTone(seed: string): CampaignTone {
  let hash = 0;

  for (const char of seed) {
    hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  }

  return tonePalette[hash % tonePalette.length];
}

function parseDeliverablesDescription(raw?: string | null): ParsedDeliverables {
  if (!raw) return {};
  try {
    return JSON.parse(raw) as ParsedDeliverables;
  } catch {
    return {};
  }
}
