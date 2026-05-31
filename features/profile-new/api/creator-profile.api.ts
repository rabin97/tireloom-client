import { ApiError } from "@/features/auth/api";
import type { ApiEnvelope, SystemRole } from "@/features/auth/types";

// ── Enums (mirror Prisma / server enums) ──────────────────────────────────────

export type CreatorAvailabilityStatus = "OPEN" | "SELECTIVE" | "UNAVAILABLE";
export type CreatorTier =
  | "NEWCOMER"
  | "RISING"
  | "TRUSTED"
  | "PRO"
  | "ELITE";
export type MediaType =
  | "IMAGE"
  | "VIDEO"
  | "REEL"
  | "STORY"
  | "PODCAST_EPISODE"
  | "BLOG_POST"
  | "TWEET"
  | "CAROUSEL"
  | "LIVE_STREAM"
  | "NEWSLETTER"
  | "OTHER";
export type PlatformType =
  | "INSTAGRAM"
  | "YOUTUBE"
  | "TIKTOK"
  | "TWITTER_X"
  | "FACEBOOK"
  | "LINKEDIN"
  | "PINTEREST"
  | "SNAPCHAT"
  | "TWITCH"
  | "PODCAST"
  | "BLOG"
  | "SUBSTACK"
  | "BEEHIIV"
  | "OTHER";
export type ContentCategory =
  | "FASHION"
  | "BEAUTY"
  | "TECH"
  | "GAMING"
  | "FOOD"
  | "TRAVEL"
  | "FITNESS"
  | "HEALTH"
  | "LIFESTYLE"
  | "FINANCE"
  | "EDUCATION"
  | "PARENTING"
  | "PETS"
  | "SPORTS"
  | "MUSIC"
  | "ART"
  | "COMEDY"
  | "NEWS"
  | "POLITICS"
  | "SUSTAINABILITY"
  | "AUTOMOTIVE"
  | "REAL_ESTATE"
  | "CRYPTO"
  | "DIY"
  | "BUSINESS"
  | "SAAS"
  | "STARTUP"
  | "RETAIL"
  | "FMCG"
  | "HOSPITALITY"
  | "HEALTHCARE"
  | "E_COMMERCE"
  | "AGRITECH"
  | "EDTECH"
  | "FINTECH"
  | "LOGISTICS"
  | "MANUFACTURING"
  | "MEDIA"
  | "ENTERTAINMENT"
  | "TELECOM"
  | "OTHER";

// ── Response shapes ───────────────────────────────────────────────────────────

export type CreatorSocialProfile = {
  id: string;
  platform: PlatformType;
  handle: string;
  profileUrl: string | null;
  isPrimary: boolean;
  isActive: boolean;
};

export type CreatorPortfolioItem = {
  id: string;
  title: string;
  description: string | null;
  mediaType: MediaType;
  mediaUrl: string;
  thumbnailUrl: string | null;
  platform: PlatformType | null;
  brandName: string | null;
  category: ContentCategory | null;
  publishedAt: string | null;
  likes: number | null;
  comments: number | null;
  views: number | null;
  engagementRate: number | null;
  isFeatured: boolean;
  tags: string[];
};

export type CreatorCareerEntry = {
  id: string;
  title: string;
  organizationName: string;
  organizationLogo: string | null;
  description: string | null;
  isCurrentRole: boolean;
  startDate: string;
  endDate: string | null;
  location: string | null;
};

export type CreatorEducationEntry = {
  id: string;
  institution: string;
  degree: string | null;
  field: string | null;
  startYear: number | null;
  endYear: number | null;
  description: string | null;
};

export type CreatorCertification = {
  id: string;
  name: string;
  issuer: string;
  issueDate: string | null;
  expiryDate: string | null;
  credentialUrl: string | null;
};

export type CreatorWorkHighlight = {
  id: string;
  title: string;
  client: string | null;
  platform: string | null;
  summary: string;
  result: string | null;
  coverUrl: string | null;
  tags: string[];
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
};

export type CreatorToolkit = {
  skills: string[];
};

export type CreatorAchievement = {
  id: string;
  creatorProfileId: string;
  key: string;
  title: string;
  description: string;
  metric: string;
  threshold: number;
  unlockedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type CreatorServicePackage = {
  id: string;
  creatorProfileId: string;
  name: string;
  duration: string;
  price: string;
  features: string[];
  iconKey: string | null;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
};

export type CreatorProfileFull = {
  id: string;
  userId: string;
  coverImageUrl: string | null;
  headline: string | null;
  tagline: string | null;
  bio: string | null;
  city: string | null;
  state: string | null;
  country: string | null;
  availabilityStatus: CreatorAvailabilityStatus | null;
  availabilityNote: string | null;
  isOpenToWork: boolean;
  careerTier: CreatorTier | null;
  languages: string[];
  trustChips: string[];
  niches: ContentCategory[];
  contentTypes: MediaType[];
  workStyle: string | null;
  preferredDuration: string | null;
  exclusivityNote: string | null;
  minRate: number | null;
  maxRate: number | null;
  currency: string | null;
  totalFollowers: number | string | bigint | null;
  totalReach: number | string | bigint | null;
  avgEngagementRate: number | string | null;
  totalCampaigns: number | null;
  completedCampaigns: number | null;
  avgRating: number | string | null;
  reviewCount: number | null;
  skills: string[];
  tags: string[];
  socialProfiles: CreatorSocialProfile[];
  portfolioItems: CreatorPortfolioItem[];
  workHighlights: CreatorWorkHighlight[];
  servicePackages: CreatorServicePackage[];
  careerExperiences: CreatorCareerEntry[];
  educations: CreatorEducationEntry[];
  certifications: CreatorCertification[];
};

export type PublicCreatorProfileUser = {
  id: string;
  username: string;
  firstName: string;
  lastName: string;
  avatarUrl: string | null;
  coverImageUrl?: string | null;
  country?: string | null;
  systemRole: SystemRole;
  isVerified?: boolean;
  createdAt?: string;
  creatorProfile: CreatorProfileFull | null;
};

export type PresignedProfileImageUpload = {
  uploadUrl: string;
  publicUrl: string;
  key: string;
  method: "PUT";
  headers: Record<string, string>;
  expiresIn: number;
  maxBytes: number;
  contentType: string;
};

export type UploadCreatorProfileImageOptions = {
  allowedContentTypes?: readonly string[];
  fallbackFileName?: string;
  invalidTypeMessage?: string;
  maxBytes?: number;
  tooLargeMessage?: string;
};

// ── Request payload types ─────────────────────────────────────────────────────

export type UpdateCreatorHeroPayload = {
  coverImageUrl?: string;
  avatarUrl?: string;
  headline?: string;
  tagline?: string;
  bio?: string;
  city?: string;
  state?: string;
  country?: string;
  languages?: string[];
  availabilityStatus?: CreatorAvailabilityStatus;
  availabilityNote?: string;
  isOpenToWork?: boolean;
  trustChips?: string[];
  careerTier?: CreatorTier;
};

export type UpdateCreatorContextPayload = {
  niches?: ContentCategory[];
  contentTypes?: MediaType[];
  workStyle?: string;
  preferredDuration?: string;
  exclusivityNote?: string;
  minRate?: number;
  maxRate?: number;
  currency?: string;
  skills?: string[];
  tags?: string[];
};

export type UpdateCreatorToolkitPayload = {
  skills: string[];
};

export type CreatePortfolioItemPayload = {
  title: string;
  description?: string;
  mediaType: MediaType;
  mediaUrl: string;
  thumbnailUrl?: string;
  platform?: PlatformType;
  brandName?: string;
  category?: ContentCategory;
  publishedAt?: string;
  likes?: number;
  comments?: number;
  views?: number;
  engagementRate?: number;
  isFeatured?: boolean;
  tags?: string[];
};

export type UpdatePortfolioItemPayload = Partial<CreatePortfolioItemPayload>;

export type CreateCareerPayload = {
  title: string;
  organizationName: string;
  organizationLogo?: string;
  description?: string;
  isCurrentRole?: boolean;
  startDate: string;
  endDate?: string;
  location?: string;
};

export type UpdateCareerPayload = Partial<CreateCareerPayload>;

export type CreateEducationPayload = {
  institution: string;
  degree?: string;
  field?: string;
  startYear?: number;
  endYear?: number;
  description?: string;
};

export type UpdateEducationPayload = Partial<CreateEducationPayload>;

export type CreateCertificationPayload = {
  name: string;
  issuer: string;
  issueDate?: string;
  expiryDate?: string;
  credentialUrl?: string;
};

export type UpdateCertificationPayload = Partial<CreateCertificationPayload>;

export type CreateSocialProfilePayload = {
  platform: PlatformType;
  handle: string;
  profileUrl?: string;
  isPrimary?: boolean;
};

export type UpdateSocialProfilePayload = {
  handle?: string;
  profileUrl?: string;
  isPrimary?: boolean;
  isActive?: boolean;
};

export type CreateWorkHighlightPayload = {
  title: string;
  client?: string;
  platform?: string;
  summary: string;
  result?: string;
  coverUrl?: string | null;
  tags?: string[];
  sortOrder?: number;
};

export type UpdateWorkHighlightPayload = Partial<CreateWorkHighlightPayload>;

export type CreateServicePackagePayload = {
  name: string;
  duration: string;
  price: string;
  features?: string[];
  iconKey?: string;
  sortOrder?: number;
};

export type UpdateServicePackagePayload =
  Partial<CreateServicePackagePayload>;

// ── Internal request helper ───────────────────────────────────────────────────

async function req<T>(
  path: string,
  _token?: string,
  options: RequestInit = {},
): Promise<T> {
  let response: Response;

  try {
    response = await fetch(`/api/v1${path}`, {
      ...options,
      cache: "no-store",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        ...(options.headers ?? {}),
      },
    });
  } catch {
    throw new ApiError({
      statusCode: 0,
      message: "Network error — please check your connection and try again.",
    });
  }

  const payload = (await response.json().catch(() => null)) as
    | ApiEnvelope<T>
    | null;

  if (!response.ok) {
    const genericMessage =
      response.status >= 500
        ? "Something went wrong on our end. Please try again shortly."
        : undefined;
    throw new ApiError({
      statusCode: response.status,
      message:
        genericMessage ??
        payload?.message ??
        response.statusText ??
        "Unexpected error",
      fieldErrors: payload?.errors ?? undefined,
    });
  }

  return (payload as ApiEnvelope<T>).data as T;
}

async function publicReq<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  let response: Response;

  try {
    response = await fetch(`/api/v1${path}`, {
      ...options,
      cache: "no-store",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        ...(options.headers ?? {}),
      },
    });
  } catch {
    throw new ApiError({
      statusCode: 0,
      message: "Network error — please check your connection and try again.",
    });
  }

  const payload = (await response.json().catch(() => null)) as
    | ApiEnvelope<T>
    | null;

  if (!response.ok) {
    const genericMessage =
      response.status >= 500
        ? "Something went wrong on our end. Please try again shortly."
        : undefined;
    throw new ApiError({
      statusCode: response.status,
      message:
        genericMessage ??
        payload?.message ??
        response.statusText ??
        "Unexpected error",
      fieldErrors: payload?.errors ?? undefined,
    });
  }

  return (payload as ApiEnvelope<T>).data as T;
}

// ── Profile ───────────────────────────────────────────────────────────────────

export function getCreatorProfile(token: string) {
  return req<CreatorProfileFull>("/influencer/me", token);
}

export function getCreatorProfileById(token: string, id: string) {
  return req<CreatorProfileFull>(`/influencer/${id}`, token);
}

export function getPublicCreatorProfile(username: string) {
  return publicReq<PublicCreatorProfileUser>(
    `/influencer/public/${encodeURIComponent(username)}`,
  );
}

export async function uploadCreatorProfileImage(
  token: string,
  file: File,
  options: UploadCreatorProfileImageOptions = {},
) {
  const contentType = file.type.toLowerCase();

  if (!contentType.startsWith("image/")) {
    throw new ApiError({
      statusCode: 400,
      message:
        options.invalidTypeMessage ??
        "Choose an image file for your profile photo or cover.",
    });
  }

  if (
    options.allowedContentTypes?.length &&
    !options.allowedContentTypes
      .map((type) => type.toLowerCase())
      .includes(contentType)
  ) {
    throw new ApiError({
      statusCode: 400,
      message:
        options.invalidTypeMessage ??
        "Choose a supported image file for your profile photo or cover.",
    });
  }

  if (file.size <= 0) {
    throw new ApiError({
      statusCode: 400,
      message: "Choose an image file with content before uploading.",
    });
  }

  if (options.maxBytes && file.size > options.maxBytes) {
    throw new ApiError({
      statusCode: 400,
      message:
        options.tooLargeMessage ??
        "Choose a smaller image file before uploading.",
    });
  }

  const presigned = await req<PresignedProfileImageUpload>(
    "/discovery/uploads/presign",
    token,
    {
      method: "POST",
      body: JSON.stringify({
        fileName: file.name || options.fallbackFileName || "profile-image.jpg",
        contentType,
        contentLength: file.size,
        mediaKind: "PHOTO",
      }),
    },
  );

  if (presigned.maxBytes && file.size > presigned.maxBytes) {
    throw new ApiError({
      statusCode: 400,
      message:
        options.tooLargeMessage ??
        "Choose a smaller image file before uploading.",
    });
  }

  const uploadResponse = await fetch(presigned.uploadUrl, {
    method: presigned.method,
    headers: presigned.headers,
    body: file,
  });

  if (!uploadResponse.ok) {
    throw new ApiError({
      statusCode: uploadResponse.status,
      message: "We could not upload that image. Please try another file.",
    });
  }

  return presigned.publicUrl;
}

// ── Hero ──────────────────────────────────────────────────────────────────────

export function updateCreatorHero(
  token: string,
  payload: UpdateCreatorHeroPayload,
) {
  return req<CreatorProfileFull>("/influencer/me/hero", token, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

// ── Context ───────────────────────────────────────────────────────────────────

export function updateCreatorContext(
  token: string,
  payload: UpdateCreatorContextPayload,
) {
  return req<CreatorProfileFull>("/influencer/me/context", token, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

// ── Toolkit ──────────────────────────────────────────────────────────────────

export function getCreatorToolkit(token: string) {
  return req<CreatorToolkit>("/influencer/me/toolkit", token);
}

export function updateCreatorToolkit(
  token: string,
  payload: UpdateCreatorToolkitPayload,
) {
  return req<CreatorProfileFull>("/influencer/me/toolkit", token, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

// ── Achievements ─────────────────────────────────────────────────────────────

export function listCreatorAchievements(token: string) {
  return req<CreatorAchievement[]>("/influencer/me/achievements", token);
}

// ── Services & rates ─────────────────────────────────────────────────────────

export function listServicePackages(token: string) {
  return req<CreatorServicePackage[]>("/influencer/me/services", token);
}

export function createServicePackage(
  token: string,
  payload: CreateServicePackagePayload,
) {
  return req<CreatorServicePackage>("/influencer/me/services", token, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateServicePackage(
  token: string,
  id: string,
  payload: UpdateServicePackagePayload,
) {
  return req<CreatorServicePackage>(`/influencer/me/services/${id}`, token, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export function deleteServicePackage(token: string, id: string) {
  return req<{ id: string }>(`/influencer/me/services/${id}`, token, {
    method: "DELETE",
  });
}

// ── Portfolio ─────────────────────────────────────────────────────────────────

export function listPortfolioItems(token: string, featuredOnly = false) {
  const qs = featuredOnly ? "?featured=true" : "";
  return req<CreatorPortfolioItem[]>(`/influencer/me/portfolio${qs}`, token);
}

export function createPortfolioItem(
  token: string,
  payload: CreatePortfolioItemPayload,
) {
  return req<CreatorPortfolioItem>("/influencer/me/portfolio", token, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updatePortfolioItem(
  token: string,
  id: string,
  payload: UpdatePortfolioItemPayload,
) {
  return req<CreatorPortfolioItem>(`/influencer/me/portfolio/${id}`, token, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export function deletePortfolioItem(token: string, id: string) {
  return req<{ id: string }>(`/influencer/me/portfolio/${id}`, token, {
    method: "DELETE",
  });
}

// ── Career ────────────────────────────────────────────────────────────────────

export function listCareerEntries(token: string) {
  return req<CreatorCareerEntry[]>("/influencer/me/career", token);
}

export function createCareerEntry(
  token: string,
  payload: CreateCareerPayload,
) {
  return req<CreatorCareerEntry>("/influencer/me/career", token, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateCareerEntry(
  token: string,
  id: string,
  payload: UpdateCareerPayload,
) {
  return req<CreatorCareerEntry>(`/influencer/me/career/${id}`, token, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export function deleteCareerEntry(token: string, id: string) {
  return req<{ id: string }>(`/influencer/me/career/${id}`, token, {
    method: "DELETE",
  });
}

// ── Education ─────────────────────────────────────────────────────────────────

export function listEducationEntries(token: string) {
  return req<CreatorEducationEntry[]>("/influencer/me/education", token);
}

export function createEducationEntry(
  token: string,
  payload: CreateEducationPayload,
) {
  return req<CreatorEducationEntry>("/influencer/me/education", token, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateEducationEntry(
  token: string,
  id: string,
  payload: UpdateEducationPayload,
) {
  return req<CreatorEducationEntry>(`/influencer/me/education/${id}`, token, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export function deleteEducationEntry(token: string, id: string) {
  return req<{ id: string }>(`/influencer/me/education/${id}`, token, {
    method: "DELETE",
  });
}

// ── Certifications ────────────────────────────────────────────────────────────

export function listCertifications(token: string) {
  return req<CreatorCertification[]>("/influencer/me/certifications", token);
}

export function createCertification(
  token: string,
  payload: CreateCertificationPayload,
) {
  return req<CreatorCertification>("/influencer/me/certifications", token, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateCertification(
  token: string,
  id: string,
  payload: UpdateCertificationPayload,
) {
  return req<CreatorCertification>(
    `/influencer/me/certifications/${id}`,
    token,
    {
      method: "PATCH",
      body: JSON.stringify(payload),
    },
  );
}

export function deleteCertification(token: string, id: string) {
  return req<{ id: string }>(
    `/influencer/me/certifications/${id}`,
    token,
    { method: "DELETE" },
  );
}

// ── Social verification ───────────────────────────────────────────────────────

export function listSocialProfiles(token: string) {
  return req<CreatorSocialProfile[]>("/influencer/me/social", token);
}

export function connectSocialProfile(
  token: string,
  payload: CreateSocialProfilePayload,
) {
  return req<CreatorSocialProfile>("/influencer/me/social", token, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateSocialProfile(
  token: string,
  id: string,
  payload: UpdateSocialProfilePayload,
) {
  return req<CreatorSocialProfile>(`/influencer/me/social/${id}`, token, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export function deleteSocialProfile(token: string, id: string) {
  return req<{ id: string }>(`/influencer/me/social/${id}`, token, {
    method: "DELETE",
  });
}

// ── Work highlights ───────────────────────────────────────────────────────────

export function listWorkHighlights(token: string) {
  return req<CreatorWorkHighlight[]>("/influencer/me/work-highlights", token);
}

export function createWorkHighlight(
  token: string,
  payload: CreateWorkHighlightPayload,
) {
  return req<CreatorWorkHighlight>("/influencer/me/work-highlights", token, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateWorkHighlight(
  token: string,
  id: string,
  payload: UpdateWorkHighlightPayload,
) {
  return req<CreatorWorkHighlight>(
    `/influencer/me/work-highlights/${id}`,
    token,
    {
      method: "PATCH",
      body: JSON.stringify(payload),
    },
  );
}

export function deleteWorkHighlight(token: string, id: string) {
  return req<{ id: string }>(`/influencer/me/work-highlights/${id}`, token, {
    method: "DELETE",
  });
}
