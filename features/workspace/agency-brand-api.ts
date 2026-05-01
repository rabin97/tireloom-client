"use client";

import { API_BASE_URL } from "@/features/auth/constants";
import { ApiError } from "@/features/auth/api";
import type { AgencyBrandOnboardingInput } from "@/features/workspace/agency-brand-store";

type ApiEnvelope<T> = {
  data?: T;
  message?: string;
  errors?: Record<string, string>;
};

export type AgencyBrandRelationRecord = {
  id: string;
  agencyProfileId: string;
  brandProfileId: string;
  contractUrl?: string | null;
  startDate?: string | null;
  endDate?: string | null;
  isActive: boolean;
  retainerFee?: number | null;
  commissionPct?: number | null;
  createdAt: string;
  updatedAt: string;
  brandProfile: {
    id: string;
    companyName: string;
    logoUrl?: string | null;
    industry: string[];
    country?: string | null;
  };
};

function parseBudget(value?: string) {
  if (!value?.trim()) return undefined;
  const numeric = Number(value.replace(/[^0-9.]/g, ""));
  return Number.isFinite(numeric) ? numeric : undefined;
}

export async function onboardAgencyBrand(
  token: string,
  payload: AgencyBrandOnboardingInput,
) {
  const response = await fetch(`${API_BASE_URL}/agency/me/brands`, {
    method: "POST",
    cache: "no-store",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      companyName: payload.companyName,
      websiteUrl: payload.websiteUrl || undefined,
      industry: payload.industry,
      country: payload.country || undefined,
      operatingIn: payload.operatingIn,
      targetNiches: payload.targetNiches,
      preferredPlatforms: payload.preferredPlatforms,
      avgCampaignBudget: parseBudget(payload.avgCampaignBudget),
    }),
  });

  const body = (await response.json().catch(() => null)) as
    | ApiEnvelope<AgencyBrandRelationRecord>
    | null;

  if (!response.ok) {
    throw new ApiError({
      statusCode: response.status,
      message:
        body?.message ??
        response.statusText ??
        "We could not add this brand right now.",
      fieldErrors: body?.errors,
    });
  }

  return body?.data as AgencyBrandRelationRecord;
}
