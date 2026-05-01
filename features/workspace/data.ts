import type { CurrentUser } from "@/features/auth/types";
import {
  getOwnedWorkspace,
  getWorkspaceContext,
  slugify,
} from "@/features/auth/utils";
import type { CampaignTone, CreatorCampaign } from "@/features/campaigns/data";

export type WorkspaceBrand = {
  id: string;
  name: string;
  handle: string;
  category: string;
  market: string;
  summary: string;
  tone: CampaignTone;
  status?: "ACTIVE" | "INACTIVE";
  websiteUrl?: string;
  industry?: string[];
  country?: string;
  operatingIn?: string[];
  targetNiches?: string[];
  preferredPlatforms?: string[];
  avgCampaignBudget?: string;
  createdAt?: string;
  updatedAt?: string;
};

export type WorkspaceCampaignStatus = "Draft" | "Live";

export type WorkspaceCampaignRecord = CreatorCampaign & {
  brandId: string;
  status: WorkspaceCampaignStatus;
  updatedAt: string;
};

export type WorkspaceRole = {
  id: string;
  brandId: string;
  title: string;
  summary: string;
  members: string[];
  permissions: string[];
};

export type WorkspaceExperience = {
  workspaceName: string;
  roleLabel: string;
  canManageMultipleBrands: boolean;
  brands: WorkspaceBrand[];
  roles: WorkspaceRole[];
};

function buildPrimaryBrand(user: CurrentUser): WorkspaceBrand {
  const workspace = getWorkspaceContext(user);
  const ownedWorkspace = getOwnedWorkspace(user, user.systemRole);
  const brandName =
    user.systemRole === "BRAND"
      ? user.brandProfile?.companyName
      : user.agencyProfile?.agencyName;
  const name = brandName?.trim() || ownedWorkspace?.name || workspace.name;
  const id =
    user.brandProfile?.id ||
    user.agencyProfile?.id ||
    ownedWorkspace?.brandProfileId ||
    ownedWorkspace?.agencyProfileId ||
    ownedWorkspace?.id ||
    workspace.slug;

  return {
    id,
    name,
    handle: ownedWorkspace?.slug || slugify(name) || workspace.slug,
    category: user.systemRole === "BRAND" ? "Brand" : "Agency",
    market: "Primary workspace",
    summary:
      user.systemRole === "BRAND"
        ? "Create, edit, and publish live campaigns from the real workspace record."
        : "Manage live campaigns from the shared agency workspace.",
    tone: user.systemRole === "BRAND" ? "amber" : "violet",
  };
}

export function buildWorkspaceExperience(user: CurrentUser): WorkspaceExperience {
  const workspace = getWorkspaceContext(user);
  const primaryBrand = buildPrimaryBrand(user);
  const roleLabel =
    user.systemRole === "AGENCY" ? "Agency campaign ops" : "Brand campaign ops";

  return {
    workspaceName: workspace.name,
    roleLabel,
    canManageMultipleBrands: user.systemRole === "AGENCY",
    brands: [primaryBrand],
    roles: [
      {
        id: `${primaryBrand.id}-manager`,
        brandId: primaryBrand.id,
        title: "Manager",
        summary: "Owns campaign creation, edits, publishing, and daily workflow.",
        members: [],
        permissions: [
          "Create campaign",
          "Edit campaign",
          "Publish campaign",
        ],
      },
    ],
  };
}
