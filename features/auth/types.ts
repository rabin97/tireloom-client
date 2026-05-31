import type {
  CONTENT_CATEGORIES,
  CREATOR_TIERS,
  GENDERS,
  MEDIA_TYPES,
  PAYMENT_METHODS,
  PLATFORM_TYPES,
  SYSTEM_ROLES,
} from "@/features/auth/constants";

export type SystemRole = (typeof SYSTEM_ROLES)[number];
export type ContentCategory = (typeof CONTENT_CATEGORIES)[number];
export type MediaType = (typeof MEDIA_TYPES)[number];
export type PlatformType = (typeof PLATFORM_TYPES)[number];
export type CreatorTier = (typeof CREATOR_TIERS)[number];
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];
export type Gender = (typeof GENDERS)[number];

export type ApiEnvelope<T> = {
  success?: boolean;
  message?: string;
  data?: T;
  statusCode?: number;
  errors?: Record<string, string> | null;
};

export type AuthUser = {
  id: string;
  email: string;
  username: string;
  firstName: string;
  lastName: string;
  avatarUrl: string | null;
  coverImageUrl?: string | null;
  systemRole: SystemRole;
  isActive?: boolean;
  isVerified?: boolean;
  isOnboarded?: boolean;
  isSuspended?: boolean;
  followerCount?: number | string | null;
  followersCount?: number | string | null;
  followingCount?: number | string | null;
  profileViews?: number | string | null;
  profileViewCount?: number | string | null;
  totalProfileViews?: number | string | null;
  profileViewState?: ProfileViewState | null;
  profileSlug?: string | null;
  creatorProfile?: CreatorProfile | null;
  brandProfile?: BrandProfile | null;
  agencyProfile?: AgencyProfile | null;
  subscription?: UserSubscription | null;
};

export type UserSubscription = {
  tier?: "FREE" | "PREMIUM" | string;
  name?: string | null;
  plan?: string | null;
  status?: string | null;
  currentPeriodEnd?: string | null;
  cancelAtPeriodEnd?: boolean | null;
  features?: Record<string, unknown> | null;
};

export type ProfileViewState = {
  profileId: string | null;
  profileType: SystemRole | null;
  totalViews: number | string | null;
  uniqueViewers: number | string | null;
  repeatViewers: number | string | null;
  uniqueViewersToday: number | string | null;
  uniqueViewersLast7Days: number | string | null;
  uniqueViewersLast30Days: number | string | null;
  firstViewedAt: string | null;
  lastViewedAt: string | null;
};

export type RegisterResult = AuthUser & {
  isVerified: boolean;
  createdAt: string;
  onboardingRequired: boolean;
  verificationRequired?: boolean;
  verificationEmailQueued?: boolean;
  expiresAt?: number;
  expiresIn?: number;
};

export type AuthSession = {
  accessToken: string;
  refreshToken: string;
  user: AuthUser;
  creatorProfile: CreatorProfile | null;
  brandProfile: BrandProfile | null;
  agencyProfile?: AgencyProfile | null;
};

export type RegistrationMagicLinkVerificationResult = {
  accessToken: string;
  refreshToken: string;
  user: AuthUser;
  onboardingRequired: boolean;
  redirectTo?: string;
};

export type SessionUser = Pick<AuthUser, 'id' | 'email' | 'username' | 'firstName' | 'lastName' | 'avatarUrl' | 'coverImageUrl' | 'systemRole' | 'creatorProfile' | 'brandProfile' | 'agencyProfile'>;

export type WorkspaceSummary = {
  id: string;
  name: string;
  slug: string;
  brandProfileId?: string | null;
  agencyProfileId?: string | null;
};

export type CreatorProfile = {
  id: string;
  coverImageUrl?: string | null;
  bio?: string | null;
  tagline?: string | null;
  headline?: string | null;
  gender?: Gender | null;
  city?: string | null;
  state?: string | null;
  country?: string | null;
  languages: string[];
  niches: ContentCategory[];
  contentTypes: MediaType[];
  contentStyle?: string | null;
  primaryPlatform?: PlatformType | null;
  minRate?: number | null;
  maxRate?: number | null;
  currency?: string | null;
  isOpenToWork: boolean;
  skills: string[];
  tags: string[];
  careerTier?: CreatorTier | null;
  profileSlug?: string | null;
};

export type BrandProfile = {
  id: string;
  companyName: string;
  tagline?: string | null;
  description?: string | null;
  logoUrl?: string | null;
  coverImageUrl?: string | null;
  websiteUrl?: string | null;
  industry: ContentCategory[];
  companySize?: string | null;
  foundedYear?: number | null;
  headquarters?: string | null;
  country?: string | null;
  city?: string | null;
  operatingIn: string[];
  instagramUrl?: string | null;
  youtubeUrl?: string | null;
  twitterUrl?: string | null;
  linkedinUrl?: string | null;
  facebookUrl?: string | null;
  avgCampaignBudget?: number | null;
  currency?: string | null;
  preferredPaymentMethod?: PaymentMethod | null;
  targetNiches: ContentCategory[];
  targetAudienceCountries: string[];
  preferredPlatforms: PlatformType[];
  preferredCreatorTiers: CreatorTier[];
  workspaceId?: string | null;
};

export type AgencyProfile = {
  id: string;
  agencyName: string;
  tagline?: string | null;
  description?: string | null;
  logoUrl?: string | null;
  coverImageUrl?: string | null;
  websiteUrl?: string | null;
  contactEmail?: string | null;
  contactPhone?: string | null;
  country?: string | null;
  city?: string | null;
  specializations: ContentCategory[];
  serviceOfferings: string[];
  workspaceId?: string | null;
};

export type CurrentUser = AuthUser & {
  creatorProfile?: CreatorProfile | null;
  brandProfile?: BrandProfile | null;
  agencyProfile?: AgencyProfile | null;
  ownedWorkspaces?: WorkspaceSummary[];
};

export type SubmitState<T = unknown> = {
  status: "idle" | "submitting" | "success" | "error";
  message?: string;
  payload?: T;
};

export type ApiErrorShape = {
  statusCode: number;
  message: string;
  fieldErrors?: Record<string, string>;
};

export type CreatorOnboardingResult = {
  id: string;
  profileSlug?: string | null;
};

export type OrganizationOnboardingResult = {
  id: string;
  workspace?: WorkspaceSummary;
};
