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
    brand: brandName,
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
    maxApplicants: undefined,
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
    modes: buildModes(campaign),
    tone,
    engagement: {
      likes: safeCount(campaign.likeCount),
      shares: safeCount(campaign.shareCount),
      reposts: safeCount(campaign.repostCount),
    },
    viewerState: {
      liked: Boolean(
        campaign.viewerState?.liked ??
          campaign.viewerHasLiked ??
          campaign.liked,
      ),
      reposted: Boolean(
        campaign.viewerState?.reposted ??
          campaign.viewerHasReposted ??
          campaign.reposted,
      ),
    },
  };
}

function safeCount(value: unknown) {
  return typeof value === "number" && Number.isFinite(value)
    ? Math.max(0, Math.trunc(value))
    : 0;
}

function buildModes(campaign: CampaignRecord): CreatorCampaign["modes"] {
  const modes: CreatorCampaign["modes"] = campaign.isPublic
    ? ["FOR_YOU", "OPEN_CALLS"]
    : ["FOR_YOU", "PREMIUM_TARGETED"];

  if (isClosingSoon(campaign.applicationDeadline)) {
    modes.push("CLOSING_SOON");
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
  return `Closes in ${daysUntil(applicationDeadline)}`;
}

function isClosingSoon(applicationDeadline?: string | null): boolean {
  if (!applicationDeadline) return false;
  const diffMs = new Date(applicationDeadline).getTime() - Date.now();
  if (Number.isNaN(diffMs)) return false;
  return diffMs <= 1000 * 60 * 60 * 24 * 3;
}

function daysUntil(isoDate: string): string {
  const diff = Math.ceil(
    (new Date(isoDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24),
  );
  const days = Math.max(1, diff);
  return `${days} day${days === 1 ? "" : "s"}`;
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
