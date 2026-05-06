// Shared types for campaign API responses and payloads

export type CampaignStatus =
  | "DRAFT"
  | "OPEN"
  | "IN_REVIEW"
  | "ACTIVE"
  | "PAUSED"
  | "COMPLETED"
  | "CANCELLED"
  | "ARCHIVED";

export type CampaignType =
  | "SPONSORED_POST"
  | "PRODUCT_REVIEW"
  | "BRAND_AMBASSADOR"
  | "AFFILIATE"
  | "GIVEAWAY"
  | "EVENT_COVERAGE"
  | "LONG_TERM_PARTNERSHIP"
  | "UGC"
  | "TAKEOVER"
  | "CO_CREATION"
  | "SPEAKING_ENGAGEMENT";

export type CampaignBrandProfile = {
  id?: string;
  companyName: string;
  logoUrl?: string | null;
};

export type CampaignRecord = {
  id: string;
  brandProfileId?: string;
  title: string;
  slug: string;
  description: string;
  status: CampaignStatus;
  type: CampaignType;
  isPublic: boolean;
  budgetMin?: number | null;
  budgetMax?: number | null;
  currency: string;
  maxCreators?: number | null;
  acceptedCount: number;
  numberOfPosts?: number | null;
  numberOfStories?: number | null;
  numberOfReels?: number | null;
  numberOfVideos?: number | null;
  minFollowers?: number | null;
  targetGenders: string[];
  targetAgeGroups: string[];
  requiredNiches: string[];
  targetCountries: string[];
  applicationDeadline?: string | null;
  campaignStartDate?: string | null;
  campaignEndDate?: string | null;
  deliverablesDescription?: string | null;
  hasProduct?: boolean | null;
  productName?: string | null;
  productDescription?: string | null;
  productImageUrl?: string | null;
  matchScore?: number | null;
  viewCount: number;
  applicationCount: number;
  hasApplied?: boolean;
  brandProfile: CampaignBrandProfile;
  _count: { applications: number };
  createdAt: string;
  updatedAt: string;
};

export type CampaignApplicationStatus =
  | "PENDING"
  | "SHORTLISTED"
  | "ACCEPTED"
  | "REJECTED"
  | "WITHDRAWN"
  | "COMPLETED";

export type CampaignApplicationSocialProfile = {
  id: string;
  platform: string;
  handle: string;
  followersCount?: number | string | null;
  engagementRate?: number | null;
  isPrimary?: boolean;
};

export type CampaignApplicationCreator = {
  id: string;
  userId: string;
  bio?: string | null;
  tagline?: string | null;
  headline?: string | null;
  city?: string | null;
  country?: string | null;
  niches: string[];
  contentTypes: string[];
  primaryPlatform?: string | null;
  careerTier: string;
  totalFollowers?: number | string | null;
  avgEngagementRate?: number | null;
  avgRating?: number | null;
  reviewCount: number;
  minRate?: number | null;
  maxRate?: number | null;
  currency?: string | null;
  user: {
    id: string;
    username: string;
    firstName: string;
    lastName: string;
    avatarUrl?: string | null;
    country?: string | null;
  };
  socialProfiles: CampaignApplicationSocialProfile[];
};

export type CampaignApplicationRecord = {
  id: string;
  campaignId: string;
  creatorProfileId: string;
  pitchMessage?: string | null;
  proposedRate?: number | null;
  currency?: string | null;
  portfolioUrls: string[];
  status: CampaignApplicationStatus;
  reviewedAt?: string | null;
  reviewNotes?: string | null;
  createdAt: string;
  updatedAt: string;
  creatorProfile: CampaignApplicationCreator;
};

export type PaginatedMeta = {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

export type PaginatedCampaignResult = {
  data: CampaignRecord[];
  meta: PaginatedMeta;
};

export type PresignedCampaignProductImageUpload = {
  uploadUrl: string;
  publicUrl: string;
  key: string;
  method: "PUT";
  headers: Record<string, string>;
  expiresIn: number;
  maxBytes: number;
  contentType: string;
};

export type CreateCampaignProductImageUploadPayload = {
  fileName: string;
  contentType: string;
  contentLength: number;
};

export type CreateCampaignPayload = {
  title: string;
  type: CampaignType;
  description?: string;
  deliverablesDescription?: string;
  numberOfPosts?: number;
  numberOfStories?: number;
  numberOfReels?: number;
  numberOfVideos?: number;
  maxCreators?: number;
  budgetMin?: number;
  budgetMax?: number;
  currency?: string;
  paymentMethod?: string;
  isPublic?: boolean;
  tierRequirement?: string;
  targetPlatforms?: string[];
  minFollowers?: number;
  maxFollowers?: number;
  targetAgeGroups?: string[];
  targetGenders?: string[];
  requiredNiches?: string[];
  requiredContentTypes?: string[];
  targetCountries?: string[];
  requiredLanguages?: string[];
  exclusivityRequired?: boolean;
  exclusivityDurationDays?: number;
  applicationDeadline?: string;
  campaignStartDate?: string;
  campaignEndDate?: string;
  contentDeadline?: string;
  hasProduct?: boolean;
  productName?: string;
  productDescription?: string;
  productImageUrl?: string;
  usageRights?: string;
  matchScore?: number;
};

export type UpdateCampaignPayload = Partial<CreateCampaignPayload>;
