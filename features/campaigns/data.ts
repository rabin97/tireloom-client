export const creatorCampaignModes = [
  {
    value: "FOR_YOU",
    label: "For you",
    description: "A creator-first stream of campaigns with the strongest audience and format fit.",
  },
  {
    value: "OPEN_CALL",
    label: "Open call",
    description: "Creator-visible campaigns that every eligible creator can discover and express interest in.",
  },
  {
    value: "PREMIUM_TARGETED",
    label: "Premium targeted",
    description: "Campaigns routed by audience, location, niche, or creator size.",
  },
  {
    value: "APPLIED",
    label: "Applied",
    description: "Campaigns where you have already sent interest.",
  },
] as const;

export type CampaignMode = (typeof creatorCampaignModes)[number]["value"];

export type CampaignTone = "cyan" | "amber" | "emerald" | "violet" | "rose";

export type CampaignDeliverables = {
  reels: number;
  stories: number;
  posts: number;
  youtubeReviewSeconds: number;
};

export type CampaignProduct = {
  imageUrl: string;
  name: string;
  description: string;
};

export type CampaignAgeGroup = {
  min: number;
  max: number;
};

export type CreatorCampaign = {
  id: string;
  slug?: string;
  brand: string;
  brandLogoUrl?: string | null;
  campaignName: string;
  status?: string;
  typeLabel?: string;
  influencerLocation?: string;
  campaignType: "Paid" | "Barter";
  contentType: "Creation + posting" | "Posting only";
  deliverables: CampaignDeliverables;
  influencerCount: number;
  minFollowers?: number;
  maxApplicants?: number;
  acceptedCount?: number;
  freeProduct?: CampaignProduct;
  niche?: string;
  requiredNiches?: string[];
  targetCountries?: string[];
  targetAgeGroups?: string[];
  tierRequirement?: string;
  campaignNote: string;
  gender: string;
  ageGroup: CampaignAgeGroup;
  dos: string[];
  donts: string[];
  campaignBudget?: string;
  matchScore: number;
  visibility: "Open call" | "Premium targeted";
  applicationWindow: string;
  applicationDeadline?: string | null;
  daysRemaining?: number;
  modes: CampaignMode[];
  tone: CampaignTone;
  viewerState?: {
    hasApplied: boolean;
  };
  campaignImageUrl?: string | null;
  brandCoverImageUrl?: string | null;
  brandIsPremium?: boolean;
};

export function getPremiumFeatureLabels(campaign: CreatorCampaign) {
  return [
    campaign.influencerLocation ? "Influencer location" : null,
    campaign.minFollowers ? "Min followers" : null,
    campaign.maxApplicants ? "Max applicants" : null,
    campaign.niche ? "Niche" : null,
  ].filter(Boolean) as string[];
}
