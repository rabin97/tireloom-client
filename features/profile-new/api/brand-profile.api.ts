import { API_BASE_URL } from "@/features/auth/constants";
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

// ── Response shapes ───────────────────────────────────────────────────────────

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
  socialLinks: BrandSocialLink[];
  campaignShowcases: BrandCampaignShowcase[];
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
  token: string,
  options: RequestInit = {},
): Promise<T> {
  let response: Response;

  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      cache: "no-store",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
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
