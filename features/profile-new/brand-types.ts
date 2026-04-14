export type BrandPartnershipStatus = "open" | "selective" | "closed";

export type BrandCampaignOutcome =
  | "Repeat collab"
  | "Performance lift"
  | "Brand launch"
  | "UGC campaign";

export type BrandCampaignEntry = {
  id: string;
  year: string;
  title: string;
  outcome: BrandCampaignOutcome;
  body: string;
  chips: string[];
};

export type BrandSocialLink = {
  id: string;
  platform: string;
  url: string;
  contentLabel: string;
};

export type BrandHeroData = {
  coverUrl: string;
  logoUrl: string;
  companyName: string;
  industry: string[];
  tagline: string;
  description: string;
  headquarters: string;
  foundedYear: string;
  companySize: string;
  websiteUrl: string;
  trustChips: string[];
  partnershipStatus: BrandPartnershipStatus;
  partnershipNote: string;
};

export type BrandContextData = {
  avgBudget: string;
  currency: string;
  paymentMethod: string;
  operatingIn: string[];
  targetNiches: string[];
  preferredPlatforms: string[];
  preferredCreatorTiers: string[];
  targetAudienceMarkets: string[];
};

export type BrandProfileData = {
  hero: BrandHeroData;
  context: BrandContextData;
  campaigns: BrandCampaignEntry[];
  socialLinks: BrandSocialLink[];
};
