"use client";

import type { CreatorCampaign } from "@/features/campaigns/data";
import type { WorkspaceCampaignFormValues } from "@/features/workspace/campaign-form-schema";
import type { WorkspaceCampaignRecord, WorkspaceCampaignStatus } from "@/features/workspace/data";

function buildCampaignStorageKey(workspaceSlug: string) {
  return `tierloom.workspace.campaigns.${workspaceSlug}`;
}

export function readStoredWorkspaceCampaigns(workspaceSlug: string) {
  if (typeof window === "undefined") {
    return [] as WorkspaceCampaignRecord[];
  }

  try {
    const raw = window.localStorage.getItem(buildCampaignStorageKey(workspaceSlug));

    if (!raw) {
      return [] as WorkspaceCampaignRecord[];
    }

    const parsed = JSON.parse(raw) as WorkspaceCampaignRecord[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [] as WorkspaceCampaignRecord[];
  }
}

export function writeStoredWorkspaceCampaigns(
  workspaceSlug: string,
  campaigns: WorkspaceCampaignRecord[],
) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(
    buildCampaignStorageKey(workspaceSlug),
    JSON.stringify(campaigns),
  );
}

export function upsertWorkspaceCampaign(
  workspaceSlug: string,
  campaign: WorkspaceCampaignRecord,
) {
  const current = readStoredWorkspaceCampaigns(workspaceSlug);
  const next = current.filter((item) => item.id !== campaign.id);
  next.unshift(campaign);
  writeStoredWorkspaceCampaigns(workspaceSlug, next);
}

export function mergeWorkspaceCampaigns(
  baseCampaigns: WorkspaceCampaignRecord[],
  storedCampaigns: WorkspaceCampaignRecord[],
) {
  const baseIds = new Set(baseCampaigns.map((campaign) => campaign.id));

  return [
    ...storedCampaigns.filter((campaign) => !baseIds.has(campaign.id)),
    ...baseCampaigns,
  ];
}

export function updateWorkspaceCampaignStatus(
  workspaceSlug: string,
  campaign: WorkspaceCampaignRecord,
  status: WorkspaceCampaignStatus,
) {
  upsertWorkspaceCampaign(workspaceSlug, {
    ...campaign,
    status,
    updatedAt: status === "Live" ? "Went live just now" : "Saved just now",
  });
}

export function clearWorkspaceCampaignDraft(
  workspaceSlug: string,
  campaignId: string,
) {
  const current = readStoredWorkspaceCampaigns(workspaceSlug);
  writeStoredWorkspaceCampaigns(
    workspaceSlug,
    current.filter((item) => item.id !== campaignId),
  );
}

export function buildWorkspaceCampaignFromForm(
  values: WorkspaceCampaignFormValues,
  brandName: string,
  campaignId: string,
  status: WorkspaceCampaignStatus,
  updatedAt: string,
): WorkspaceCampaignRecord {
  const baseCampaign: CreatorCampaign = {
    id: campaignId,
    brand: brandName,
    campaignName: values.campaignName,
    influencerLocation: values.influencerLocation?.trim() || undefined,
    campaignType: values.campaignType,
    contentType: values.contentType,
    deliverables: {
      reels: values.reels,
      stories: values.stories,
      posts: values.posts,
      youtubeReviewSeconds: values.youtubeReviewSeconds,
    },
    influencerCount: values.influencerCount,
    minFollowers: values.minFollowers,
    maxApplicants: values.maxApplicants,
    freeProduct: values.includeFreeProduct
      ? {
          imageUrl: values.freeProductImageUrl ?? "",
          name: values.freeProductName ?? "",
          description: values.freeProductDescription ?? "",
        }
      : undefined,
    niche: values.niche?.trim() || undefined,
    campaignNote: values.campaignNote,
    gender: values.gender,
    ageGroup: {
      min: values.ageMin,
      max: values.ageMax,
    },
    dos: values.dos,
    donts: values.donts,
    campaignBudget: values.campaignBudget?.trim() || undefined,
    matchScore: values.matchScore,
    visibility: values.visibility,
    applicationWindow: values.applicationWindow,
    modes:
      values.visibility === "Premium targeted"
        ? ["FOR_YOU", "PREMIUM_TARGETED"]
        : ["FOR_YOU", "OPEN_CALL"],
    tone: values.tone,
  };

  return {
    ...baseCampaign,
    brandId: values.brandId,
    status,
    updatedAt,
    applicationCount: 0,
    canReviewApplications: false,
  };
}
