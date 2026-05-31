import { ApiError } from "@/features/auth/api";
import type { ApiEnvelope } from "@/features/auth/types";

// ── Enums ─────────────────────────────────────────────────────────────────────

export type PartnershipStatus = "OPEN" | "SELECTIVE" | "CLOSED";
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

// ── Response shapes ───────────────────────────────────────────────────────────

export type AgencyServiceOffering = {
  id: string;
  name: string;
  category: string;
  description: string | null;
  deliverable: string | null;
  tags: string[];
  sortOrder: number | null;
};

export type AgencyClientShowcase = {
  id: string;
  name: string;
  industry: string | null;
  engagementType: string | null;
  outcome: string | null;
  year: string | null;
  sortOrder: number | null;
};

export type AgencyProfileFull = {
  id: string;
  userId: string;
  agencyName: string;
  tagline: string | null;
  description: string | null;
  logoUrl: string | null;
  coverImageUrl: string | null;
  websiteUrl: string | null;
  contactEmail: string | null;
  contactPhone: string | null;
  country: string | null;
  city: string | null;
  specializations: ContentCategory[];
  foundedYear: number | null;
  teamSize: string | null;
  trustChips: string[];
  partnershipStatus: PartnershipStatus | null;
  partnershipNote: string | null;
  serviceAreas: string[];
  creatorNetworkSize: string | null;
  managedPlatforms: PlatformType[];
  industryFocus: ContentCategory[];
  engagementTypes: string[];
  serviceOfferings: AgencyServiceOffering[];
  clientShowcase?: AgencyClientShowcase[];
  clientShowcases?: AgencyClientShowcase[];
};

// ── Request payload types ─────────────────────────────────────────────────────

export type UpdateAgencyHeroPayload = {
  coverImageUrl?: string;
  logoUrl?: string;
  agencyName?: string;
  specializations?: ContentCategory[];
  tagline?: string;
  description?: string;
  country?: string;
  city?: string;
  foundedYear?: number;
  teamSize?: string;
  websiteUrl?: string;
  trustChips?: string[];
  partnershipStatus?: PartnershipStatus;
  partnershipNote?: string;
};

export type UpdateAgencyContextPayload = {
  serviceAreas?: string[];
  creatorNetworkSize?: string;
  managedPlatforms?: PlatformType[];
  industryFocus?: ContentCategory[];
  engagementTypes?: string[];
  websiteUrl?: string;
};

export type CreateAgencyServicePayload = {
  name: string;
  category: string;
  description?: string;
  deliverable?: string;
  tags?: string[];
  sortOrder?: number;
};

export type UpdateAgencyServicePayload = Partial<CreateAgencyServicePayload>;

export type CreateAgencyClientPayload = {
  name: string;
  industry?: string;
  engagementType?: string;
  outcome?: string;
  year?: string;
  sortOrder?: number;
};

export type UpdateAgencyClientPayload = Partial<CreateAgencyClientPayload>;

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

export function getAgencyProfile(token: string) {
  return req<AgencyProfileFull>("/agency/me", token);
}

export function getAgencyProfileById(token: string, id: string) {
  return req<AgencyProfileFull>(`/agency/${id}`, token);
}

// ── Hero ──────────────────────────────────────────────────────────────────────

export function updateAgencyHero(
  token: string,
  payload: UpdateAgencyHeroPayload,
) {
  return req<AgencyProfileFull>("/agency/me/hero", token, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

// ── Context rail ──────────────────────────────────────────────────────────────

export function updateAgencyContext(
  token: string,
  payload: UpdateAgencyContextPayload,
) {
  return req<AgencyProfileFull>("/agency/me/context", token, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

// ── Service offerings ─────────────────────────────────────────────────────────

export function listAgencyServices(token: string) {
  return req<AgencyServiceOffering[]>("/agency/me/services", token);
}

export function createAgencyService(
  token: string,
  payload: CreateAgencyServicePayload,
) {
  return req<AgencyServiceOffering>("/agency/me/services", token, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateAgencyService(
  token: string,
  id: string,
  payload: UpdateAgencyServicePayload,
) {
  return req<AgencyServiceOffering>(`/agency/me/services/${id}`, token, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export function deleteAgencyService(token: string, id: string) {
  return req<{ id: string }>(`/agency/me/services/${id}`, token, {
    method: "DELETE",
  });
}

// ── Client showcase ───────────────────────────────────────────────────────────

export function listAgencyClients(token: string) {
  return req<AgencyClientShowcase[]>("/agency/me/clients", token);
}

export function createAgencyClient(
  token: string,
  payload: CreateAgencyClientPayload,
) {
  return req<AgencyClientShowcase>("/agency/me/clients", token, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateAgencyClient(
  token: string,
  id: string,
  payload: UpdateAgencyClientPayload,
) {
  return req<AgencyClientShowcase>(`/agency/me/clients/${id}`, token, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export function deleteAgencyClient(token: string, id: string) {
  return req<{ id: string }>(`/agency/me/clients/${id}`, token, {
    method: "DELETE",
  });
}
