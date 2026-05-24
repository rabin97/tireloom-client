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
  coverImageUrl?: string | null;
  username: string;
  subscription?: {
    tier?: string | null;
  } | null;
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
  isFeatured?: boolean;
  budgetMin?: number | null;
  budgetMax?: number | null;
  currency: string;
  paymentMethod?: string | null;
  maxCreators?: number | null;
  acceptedCount: number;
  numberOfPosts?: number | null;
  numberOfStories?: number | null;
  numberOfReels?: number | null;
  numberOfVideos?: number | null;
  minFollowers?: number | null;
  maxFollowers?: number | null;
  minEngagementRate?: number | null;
  targetGenders: string[];
  targetAgeGroups: string[];
  requiredNiches: string[];
  targetPlatforms?: string[];
  requiredContentTypes?: string[];
  requiredLanguages?: string[];
  targetCountries: string[];
  tierRequirement?: string;
  exclusivityRequired?: boolean | null;
  exclusivityDurationDays?: number | null;
  applicationDeadline?: string | null;
  campaignStartDate?: string | null;
  campaignEndDate?: string | null;
  contentDeadline?: string | null;
  deliverablesDescription?: string | null;
  hasProduct?: boolean | null;
  productName?: string | null;
  productDescription?: string | null;
  productImageUrl?: string | null;
  matchScore?: number | null;
  viewCount: number;
  applicationCount: number;
  shareCount?: number;
  usageRights?: string | null;
  hasApplied?: boolean;
  brandProfile: CampaignBrandProfile;
  _count: { applications: number };
  campaignImageUrl?: string | null;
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
  profileUrl?: string | null;
  followersCount?: number | string | null;
  followingCount?: number | null;
  postsCount?: number | null;
  avgLikes?: number | null;
  avgComments?: number | null;
  avgShares?: number | null;
  avgViews?: number | null;
  engagementRate?: number | null;
  reachEstimate?: number | string | null;
  impressionsAvg?: number | string | null;
  fakeFollowerScore?: number | null;
  authenticityScore?: number | null;
  isPrimary?: boolean;
  isActive?: boolean;
  verificationStatus?: string;
  syncStatus?: string | null;
  lastSyncedAt?: string | null;
};

export type CampaignApplicationPortfolioItem = {
  id: string;
  title: string;
  description?: string | null;
  mediaType: string;
  mediaUrl: string;
  thumbnailUrl?: string | null;
  platform?: string | null;
  brandName?: string | null;
  category?: string | null;
  publishedAt?: string | null;
  likes?: number | null;
  comments?: number | null;
  views?: number | string | null;
  engagementRate?: number | null;
  isFeatured: boolean;
  tags: string[];
  createdAt: string;
};

export type CampaignApplicationCreator = {
  id: string;
  userId: string;
  avatarUrl?: string | null;
  coverImageUrl?: string | null;
  bio?: string | null;
  tagline?: string | null;
  headline?: string | null;
  profileSlug?: string | null;
  city?: string | null;
  state?: string | null;
  country?: string | null;
  languages?: string[];
  niches: string[];
  contentTypes: string[];
  contentStyle?: string | null;
  primaryPlatform?: string | null;
  careerTier: string;
  trustChips?: string[];
  totalFollowers?: number | string | null;
  totalReach?: number | string | null;
  avgEngagementRate?: number | null;
  tierloomReach?: number | string | null;
  tierloomImpressions?: number | string | null;
  tierloomEngagements?: number | string | null;
  tierloomEngagementRate?: number | null;
  totalCampaigns?: number;
  completedCampaigns?: number;
  avgRating?: number | null;
  reviewCount: number;
  endorsementCount?: number;
  responseRate?: number | null;
  avgResponseTimeHrs?: number | null;
  onTimeDeliveryRate?: number | null;
  minRate?: number | null;
  maxRate?: number | null;
  currency?: string | null;
  tags?: string[];
  createdAt?: string;
  updatedAt?: string;
  user: {
    id: string;
    username: string;
    firstName: string;
    lastName: string;
    avatarUrl?: string | null;
    coverImageUrl?: string | null;
    country?: string | null;
    isVerified?: boolean;
  };
  socialProfiles: CampaignApplicationSocialProfile[];
  portfolioItems?: CampaignApplicationPortfolioItem[];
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

export type PresignedCampaignImageUpload = {
  uploadUrl: string;
  publicUrl: string;
  key: string;
  method: "PUT";
  headers: Record<string, string>;
  expiresIn: number;
  maxBytes: number;
  contentType: string;
};

export type CreateCampaignImageUploadPayload = {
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
  campaignImageUrl?: string;
  usageRights?: string;
  matchScore?: number;
};

export type UpdateCampaignPayload = Partial<CreateCampaignPayload>;
