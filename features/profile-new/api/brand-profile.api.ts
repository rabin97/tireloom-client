import { ApiError } from "@/features/auth/api";
import type { ApiEnvelope } from "@/features/auth/types";

// ── Enums ─────────────────────────────────────────────────────────────────────

export type PartnershipStatus = "OPEN" | "SELECTIVE" | "CLOSED";
export type PaymentMethod =
  | "BANK_TRANSFER"
  | "UPI"
  | "PAYPAL"
  | "STRIPE"
  | "CRYPTO"
  | "CHEQUE"
  | "RAZORPAY";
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
export type CreatorTier =
  | "NEWCOMER"
  | "RISING"
  | "TRUSTED"
  | "PRO"
  | "ELITE";

// Working-style chips — mirrors Prisma WorkingStyleTag enum.
// Used by both brands and creators so the matching module can compare directly.
export type WorkingStyleTag =
  | "VISUAL_BRIEF_FIRST"
  | "CREATOR_LED_CONCEPTS"
  | "SEVEN_DAY_REVIEW_CYCLE"
  | "USAGE_RIGHTS_UPFRONT"
  | "LONG_TERM_PARTNERSHIP"
  | "PERFORMANCE_BASED"
  | "GIFTED_COLLABS"
  | "PAID_ONLY"
  | "SCRIPT_PROVIDED"
  | "CREATIVE_FREEDOM"
  | "UGC_ONLY"
  | "POSTED_CONTENT_REQUIRED";

export type GalleryMediaType = "IMAGE" | "VIDEO";

// ── Response shapes ───────────────────────────────────────────────────────────

export type BrandGalleryCategory = {
  id: string;
  name: string;
  isDefault: boolean;
  sortOrder: number;
  _count: { items: number };
};

export type BrandGalleryItem = {
  id: string;
  title: string;
  mediaType: GalleryMediaType;
  mediaUrl: string;
  mediaKey: string | null;
  thumbnailUrl: string | null;
  categoryId: string | null;
  category: { id: string; name: string } | null;
  sortOrder: number;
  createdAt: string;
};

export type BrandCampaignShowcase = {
  id: string;
  year: string;
  title: string;
  outcome: string;
  body: string;
  chips: string[];
  sortOrder: number | null;
};

export type BrandSocialLink = {
  id: string;
  platform: string;
  url: string;
  contentLabel: string | null;
  sortOrder: number | null;
};

export type BrandProfileFull = {
  id: string;
  userId: string;
  companyName: string;
  tagline: string | null;
  description: string | null;
  logoUrl: string | null;
  coverImageUrl: string | null;
  websiteUrl: string | null;
  industry: ContentCategory[];
  companySize: string | null;
  foundedYear: number | null;
  headquarters: string | null;
  country: string | null;
  trustChips: string[];
  partnershipStatus: PartnershipStatus | null;
  partnershipNote: string | null;
  avgCampaignBudget: number | null;
  currency: string | null;
  preferredPaymentMethod: PaymentMethod | null;
  operatingIn: string[];
  targetNiches: ContentCategory[];
  preferredPlatforms: PlatformType[];
  preferredCreatorTiers: CreatorTier[];
  targetAudienceCountries: string[];
  targetCreatorCategories: ContentCategory[];
  workingStyle: WorkingStyleTag[];
  socialLinks: BrandSocialLink[];
  campaignShowcase?: BrandCampaignShowcase[];
  campaignShowcases?: BrandCampaignShowcase[];
  galleryCategories?: BrandGalleryCategory[];
  galleryItems?: BrandGalleryItem[];
  totalCampaigns?: number;
  activeCampaigns?: number;
  completedCampaigns?: number;
  avgRating?: number | null;
};

// ── Request payload types ─────────────────────────────────────────────────────

export type UpdateBrandHeroPayload = {
  coverImageUrl?: string;
  logoUrl?: string;
  companyName?: string;
  industry?: ContentCategory[];
  tagline?: string;
  description?: string;
  headquarters?: string;
  foundedYear?: number;
  companySize?: string;
  websiteUrl?: string;
  trustChips?: string[];
  partnershipStatus?: PartnershipStatus;
  partnershipNote?: string;
  workingStyle?: WorkingStyleTag[];
};

export type UpdateBrandContextPayload = {
  avgCampaignBudget?: number;
  currency?: string;
  preferredPaymentMethod?: PaymentMethod;
  operatingIn?: string[];
  targetNiches?: ContentCategory[];
  preferredPlatforms?: PlatformType[];
  preferredCreatorTiers?: CreatorTier[];
  targetAudienceCountries?: string[];
  targetCreatorCategories?: ContentCategory[];
};

export type CreateBrandCampaignPayload = {
  year: string;
  title: string;
  outcome: string;
  body: string;
  chips?: string[];
  sortOrder?: number;
};

export type UpdateBrandCampaignPayload = Partial<CreateBrandCampaignPayload>;

export type CreateBrandSocialLinkPayload = {
  platform: string;
  url: string;
  contentLabel?: string;
  sortOrder?: number;
};

export type UpdateBrandSocialLinkPayload =
  Partial<CreateBrandSocialLinkPayload>;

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

// ── Profile ───────────────────────────────────────────────────────────────────

export function getBrandProfile(token: string) {
  return req<BrandProfileFull>("/brand/me", token);
}

export function getBrandProfileById(token: string, id: string) {
  return req<BrandProfileFull>(`/brand/${id}`, token);
}

// ── Hero ──────────────────────────────────────────────────────────────────────

export function updateBrandHero(
  token: string,
  payload: UpdateBrandHeroPayload,
) {
  return req<BrandProfileFull>("/brand/me/hero", token, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

// ── Context / Creator fit ─────────────────────────────────────────────────────

export function updateBrandContext(
  token: string,
  payload: UpdateBrandContextPayload,
) {
  return req<BrandProfileFull>("/brand/me/context", token, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

// ── Campaign track record ─────────────────────────────────────────────────────

export function listBrandCampaigns(token: string) {
  return req<BrandCampaignShowcase[]>("/brand/me/campaigns", token);
}

export function createBrandCampaign(
  token: string,
  payload: CreateBrandCampaignPayload,
) {
  return req<BrandCampaignShowcase>("/brand/me/campaigns", token, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateBrandCampaign(
  token: string,
  id: string,
  payload: UpdateBrandCampaignPayload,
) {
  return req<BrandCampaignShowcase>(`/brand/me/campaigns/${id}`, token, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export function deleteBrandCampaign(token: string, id: string) {
  return req<{ id: string }>(`/brand/me/campaigns/${id}`, token, {
    method: "DELETE",
  });
}

// ── Social presence ───────────────────────────────────────────────────────────

export function listBrandSocialLinks(token: string) {
  return req<BrandSocialLink[]>("/brand/me/social-links", token);
}

export function createBrandSocialLink(
  token: string,
  payload: CreateBrandSocialLinkPayload,
) {
  return req<BrandSocialLink>("/brand/me/social-links", token, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateBrandSocialLink(
  token: string,
  id: string,
  payload: UpdateBrandSocialLinkPayload,
) {
  return req<BrandSocialLink>(`/brand/me/social-links/${id}`, token, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export function deleteBrandSocialLink(token: string, id: string) {
  return req<{ id: string }>(`/brand/me/social-links/${id}`, token, {
    method: "DELETE",
  });
}

// ── Gallery categories ────────────────────────────────────────────────────────

export type CreateBrandGalleryCategoryPayload = {
  name: string;
  sortOrder?: number;
};

export type UpdateBrandGalleryCategoryPayload =
  Partial<CreateBrandGalleryCategoryPayload>;

export function listBrandGalleryCategories(token: string) {
  return req<BrandGalleryCategory[]>("/brand/me/gallery/categories", token);
}

export function createBrandGalleryCategory(
  token: string,
  payload: CreateBrandGalleryCategoryPayload,
) {
  return req<BrandGalleryCategory>("/brand/me/gallery/categories", token, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateBrandGalleryCategory(
  token: string,
  id: string,
  payload: UpdateBrandGalleryCategoryPayload,
) {
  return req<BrandGalleryCategory>(
    `/brand/me/gallery/categories/${id}`,
    token,
    { method: "PATCH", body: JSON.stringify(payload) },
  );
}

export function deleteBrandGalleryCategory(token: string, id: string) {
  return req<{ id: string }>(`/brand/me/gallery/categories/${id}`, token, {
    method: "DELETE",
  });
}

// ── Gallery items ─────────────────────────────────────────────────────────────

export type CreateBrandGalleryItemPayload = {
  title: string;
  mediaType: GalleryMediaType;
  mediaUrl: string;
  mediaKey?: string;
  thumbnailUrl?: string;
  categoryId?: string;
  sortOrder?: number;
};

export type UpdateBrandGalleryItemPayload =
  Partial<CreateBrandGalleryItemPayload> & { categoryId?: string | null };

export function listBrandGalleryItems(token: string, categoryId?: string) {
  const qs = categoryId ? `?categoryId=${encodeURIComponent(categoryId)}` : "";
  return req<BrandGalleryItem[]>(`/brand/me/gallery${qs}`, token);
}

export function createBrandGalleryItem(
  token: string,
  payload: CreateBrandGalleryItemPayload,
) {
  return req<BrandGalleryItem>("/brand/me/gallery", token, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateBrandGalleryItem(
  token: string,
  id: string,
  payload: UpdateBrandGalleryItemPayload,
) {
  return req<BrandGalleryItem>(`/brand/me/gallery/${id}`, token, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export function deleteBrandGalleryItem(token: string, id: string) {
  return req<{ id: string }>(`/brand/me/gallery/${id}`, token, {
    method: "DELETE",
  });
}
