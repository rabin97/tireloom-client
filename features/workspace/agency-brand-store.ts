"use client";

import type { CampaignTone } from "@/features/campaigns/data";
import { formatEnumLabel, slugify } from "@/features/auth/utils";
import type { WorkspaceBrand } from "@/features/workspace/data";

export type StoredAgencyBrand = WorkspaceBrand & {
  createdAt: string;
  updatedAt?: string;
  websiteUrl?: string;
  status: "ACTIVE" | "INACTIVE";
  industry: string[];
  country?: string;
  operatingIn: string[];
  targetNiches: string[];
  preferredPlatforms: string[];
  avgCampaignBudget?: string;
};

export type AgencyBrandOnboardingInput = {
  companyName: string;
  websiteUrl?: string;
  industry: string[];
  country?: string;
  operatingIn: string[];
  targetNiches: string[];
  preferredPlatforms: string[];
  avgCampaignBudget?: string;
  summary?: string;
};

const brandTones: CampaignTone[] = [
  "cyan",
  "amber",
  "emerald",
  "rose",
  "violet",
];

function buildAgencyBrandStorageKey(workspaceSlug: string) {
  return `tierloom.workspace.agency-brands.${workspaceSlug}`;
}

function normalizeStoredBrand(value: unknown): StoredAgencyBrand | null {
  if (!value || typeof value !== "object") return null;

  const brand = value as Partial<StoredAgencyBrand>;

  if (!brand.id || !brand.name || !brand.handle || !brand.tone) {
    return null;
  }

  return {
    id: brand.id,
    name: brand.name,
    handle: brand.handle,
    category: brand.category ?? "Client brand",
    market: brand.market ?? "Agency-managed",
    summary: brand.summary ?? "Agency-managed brand workspace.",
    tone: brand.tone,
    status: brand.status === "INACTIVE" ? "INACTIVE" : "ACTIVE",
    createdAt: brand.createdAt ?? new Date().toISOString(),
    updatedAt: brand.updatedAt,
    websiteUrl: brand.websiteUrl,
    industry: Array.isArray(brand.industry) ? brand.industry : [],
    country: brand.country,
    operatingIn: Array.isArray(brand.operatingIn) ? brand.operatingIn : [],
    targetNiches: Array.isArray(brand.targetNiches) ? brand.targetNiches : [],
    preferredPlatforms: Array.isArray(brand.preferredPlatforms)
      ? brand.preferredPlatforms
      : [],
    avgCampaignBudget: brand.avgCampaignBudget,
  };
}

function formatList(values: string[]) {
  return values.map(formatEnumLabel).join(", ");
}

function buildBrandSummary(input: AgencyBrandOnboardingInput) {
  const customSummary = input.summary?.trim();

  if (customSummary) {
    return customSummary;
  }

  const nicheSummary =
    input.targetNiches.length > 0
      ? `${formatList(input.targetNiches.slice(0, 2))} creators`
      : "creator-fit campaigns";
  const platformSummary =
    input.preferredPlatforms.length > 0
      ? ` across ${formatList(input.preferredPlatforms.slice(0, 2))}`
      : "";

  return `Agency-managed brand ready for ${nicheSummary}${platformSummary}.`;
}

function createUniqueHandle(name: string, existingBrands: WorkspaceBrand[]) {
  const baseHandle = slugify(name) || "client-brand";
  const existingHandles = new Set(existingBrands.map((brand) => brand.handle));
  let handle = baseHandle;
  let attempt = 1;

  while (existingHandles.has(handle)) {
    attempt += 1;
    handle = `${baseHandle}-${attempt}`.slice(0, 50);
  }

  return handle;
}

export function createStoredAgencyBrand(
  input: AgencyBrandOnboardingInput,
  existingBrands: WorkspaceBrand[],
): StoredAgencyBrand {
  const name = input.companyName.trim();
  const handle = createUniqueHandle(name, existingBrands);
  const tone = brandTones[existingBrands.length % brandTones.length];
  const primaryIndustry = input.industry[0];
  const primaryMarket =
    input.operatingIn[0]?.trim() || input.country?.trim() || "Agency-managed";

  return {
    id: `agency-brand-${handle}-${Date.now().toString(36)}`,
    name,
    handle,
    category: primaryIndustry ? formatEnumLabel(primaryIndustry) : "Client brand",
    market: primaryMarket,
    summary: buildBrandSummary(input),
    tone,
    status: "ACTIVE",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    websiteUrl: input.websiteUrl?.trim() || undefined,
    industry: input.industry,
    country: input.country?.trim() || undefined,
    operatingIn: input.operatingIn,
    targetNiches: input.targetNiches,
    preferredPlatforms: input.preferredPlatforms,
    avgCampaignBudget: input.avgCampaignBudget?.trim() || undefined,
  };
}

export function readStoredAgencyBrands(workspaceSlug: string) {
  if (typeof window === "undefined") {
    return [] as StoredAgencyBrand[];
  }

  try {
    const raw = window.localStorage.getItem(
      buildAgencyBrandStorageKey(workspaceSlug),
    );

    if (!raw) {
      return [] as StoredAgencyBrand[];
    }

    const parsed = JSON.parse(raw) as unknown;

    if (!Array.isArray(parsed)) {
      return [] as StoredAgencyBrand[];
    }

    return parsed
      .map(normalizeStoredBrand)
      .filter((brand): brand is StoredAgencyBrand => Boolean(brand));
  } catch {
    return [] as StoredAgencyBrand[];
  }
}

export function writeStoredAgencyBrands(
  workspaceSlug: string,
  brands: StoredAgencyBrand[],
) {
  if (typeof window === "undefined") {
    return brands;
  }

  window.localStorage.setItem(
    buildAgencyBrandStorageKey(workspaceSlug),
    JSON.stringify(brands),
  );

  return brands;
}

export function upsertStoredAgencyBrand(
  workspaceSlug: string,
  brand: StoredAgencyBrand,
) {
  const current = readStoredAgencyBrands(workspaceSlug);
  const next = [brand, ...current.filter((item) => item.id !== brand.id)];
  return writeStoredAgencyBrands(workspaceSlug, next);
}

export function updateStoredAgencyBrand(
  workspaceSlug: string,
  brandId: string,
  updates: Partial<StoredAgencyBrand>,
) {
  const current = readStoredAgencyBrands(workspaceSlug);
  let updatedBrand: StoredAgencyBrand | null = null;

  const next = current.map((brand) => {
    if (brand.id !== brandId) return brand;

    updatedBrand = {
      ...brand,
      ...updates,
      id: brand.id,
      handle: updates.handle ?? brand.handle,
      createdAt: brand.createdAt,
      updatedAt: new Date().toISOString(),
    };

    return updatedBrand;
  });

  writeStoredAgencyBrands(workspaceSlug, next);

  return updatedBrand;
}

export function mergeWorkspaceBrands(
  baseBrands: WorkspaceBrand[],
  managedBrands: WorkspaceBrand[],
) {
  const seen = new Set<string>();
  const merged: WorkspaceBrand[] = [];

  for (const brand of [...baseBrands, ...managedBrands]) {
    if (seen.has(brand.id)) continue;
    seen.add(brand.id);
    merged.push(brand);
  }

  return merged;
}
