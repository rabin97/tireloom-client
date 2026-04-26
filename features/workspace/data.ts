import type { CurrentUser } from "@/features/auth/types";
import { getWorkspaceContext } from "@/features/auth/utils";
import type { CampaignTone, CreatorCampaign } from "@/features/campaigns/data";

export type WorkspaceBrand = {
  id: string;
  name: string;
  handle: string;
  category: string;
  market: string;
  summary: string;
  tone: CampaignTone;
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
  baseCampaigns: WorkspaceCampaignRecord[];
  roles: WorkspaceRole[];
};

function buildBrandCampaigns(brandId: string, brandName: string): WorkspaceCampaignRecord[] {
  return [
    {
      id: `${brandId}-launch-brief`,
      brand: brandName,
      brandId,
      campaignName: "Creator launch brief",
      influencerLocation: "Mumbai, Bengaluru, Delhi NCR",
      campaignType: "Paid",
      contentType: "Creation + posting",
      deliverables: {
        reels: 2,
        stories: 3,
        posts: 1,
        youtubeReviewSeconds: 0,
      },
      influencerCount: 10,
      minFollowers: 25000,
      maxApplicants: 40,
      freeProduct: {
        imageUrl: "/discover/product-demo.svg",
        name: `${brandName} launch kit`,
        description:
          "A creator seeding kit with the hero product, packaging, and talking-point sheet for launch content.",
      },
      niche: "SaaS & productivity",
      campaignNote:
        "This draft is designed for creators who can explain the product clearly and still keep the content native to their audience.",
      gender: "All genders",
      ageGroup: {
        min: 22,
        max: 36,
      },
      dos: [
        "Share the content preview before upload.",
        "Show the product in a realistic creator workflow.",
      ],
      donts: [
        "Avoid featuring competing brands in the same post.",
        "Do not use claims outside the approved brief.",
      ],
      campaignBudget: "INR 65k - 95k",
      matchScore: 88,
      visibility: "Premium targeted",
      applicationWindow: "Target shortlist opens next week",
      modes: ["FOR_YOU", "PREMIUM_TARGETED"],
      tone: "cyan",
      status: "Draft",
      updatedAt: "Updated 2h ago",
    },
    {
      id: `${brandId}-ugc-sprint`,
      brand: brandName,
      brandId,
      campaignName: "UGC response sprint",
      influencerLocation: undefined,
      campaignType: "Barter",
      contentType: "Posting only",
      deliverables: {
        reels: 1,
        stories: 3,
        posts: 0,
        youtubeReviewSeconds: 0,
      },
      influencerCount: 20,
      freeProduct: {
        imageUrl: "/discover/ugc-reel.svg",
        name: `${brandName} creator pack`,
        description:
          "A product pack prepared for everyday creator-style UGC and fast open-call responses.",
      },
      campaignNote:
        "This live campaign is intentionally broad so more creators can discover it and respond without premium targeting filters.",
      gender: "All genders",
      ageGroup: {
        min: 18,
        max: 32,
      },
      dos: [
        "Keep the first three seconds creator-native.",
        "Mention the product naturally in daily routine content.",
      ],
      donts: [
        "Avoid over-scripted product claims.",
        "Do not place competitor products in-frame.",
      ],
      matchScore: 79,
      visibility: "Open call",
      applicationWindow: "Responses live now",
      modes: ["OPEN_CALLS", "FOR_YOU"],
      tone: "emerald",
      status: "Live",
      updatedAt: "Went live today",
    },
  ];
}

function buildBrandWorkspaceExperience(user: CurrentUser): WorkspaceExperience {
  const workspace = getWorkspaceContext(user);
  const brandName = user.brandProfile?.companyName || workspace.name;
  const brandId = "brand-primary";

  return {
    workspaceName: workspace.name,
    roleLabel: "Brand campaign ops",
    canManageMultipleBrands: false,
    brands: [
      {
        id: brandId,
        name: brandName,
        handle: workspace.slug,
        category: "Brand",
        market: "Primary workspace",
        summary: "Create, edit, and launch campaigns without leaving the workspace.",
        tone: "amber",
      },
    ],
    baseCampaigns: buildBrandCampaigns(brandId, brandName),
    roles: [
      {
        id: "brand-role-manager",
        brandId,
        title: "Manager",
        summary: "Owns campaign creation, edits, and launch decisions.",
        members: ["Ana R.", "Marcus T."],
        permissions: [
          "Create campaign",
          "Edit campaign",
          "Launch campaign",
          "Assign roles",
        ],
      },
      {
        id: "brand-role-writer",
        brandId,
        title: "Content Writer",
        summary: "Writes briefs, updates do's and don'ts, and prepares campaign drafts.",
        members: ["Leila P."],
        permissions: [
          "Edit draft",
          "Update deliverables",
          "Prepare for review",
        ],
      },
    ],
  };
}

function buildAgencyWorkspaceExperience(user: CurrentUser): WorkspaceExperience {
  const workspace = getWorkspaceContext(user);
  const agencyName = user.agencyProfile?.agencyName || workspace.name;

  const brands: WorkspaceBrand[] = [
    {
      id: "vexor-labs",
      name: "Vexor Labs",
      handle: "vexor-labs",
      category: "SaaS",
      market: "B2B",
      summary: "High-touch SaaS account with targeted launch campaigns.",
      tone: "cyan",
    },
    {
      id: "brigh",
      name: "Brigh",
      handle: "brigh",
      category: "Fintech",
      market: "Consumer",
      summary: "Trust-first financial education brand with stricter brief controls.",
      tone: "amber",
    },
    {
      id: "merova",
      name: "Merova",
      handle: "merova",
      category: "Lifestyle",
      market: "D2C",
      summary: "UGC-heavy brand with a mix of open calls and premium targeting.",
      tone: "rose",
    },
  ];

  return {
    workspaceName: agencyName,
    roleLabel: "Agency brand ops",
    canManageMultipleBrands: true,
    brands,
    baseCampaigns: [
      ...buildBrandCampaigns("vexor-labs", "Vexor Labs"),
      {
        ...buildBrandCampaigns("brigh", "Brigh")[0],
        id: "brigh-trust-draft",
        brandId: "brigh",
        brand: "Brigh",
        campaignName: "Trust explainer creator brief",
        campaignNote:
          "Brigh needs educational creators who can speak with calm authority about trust and onboarding in consumer finance.",
        niche: "Finance & education",
        campaignBudget: "USD 8k - 12k",
        tone: "amber",
      },
      {
        ...buildBrandCampaigns("merova", "Merova")[1],
        id: "merova-open-call-live",
        brandId: "merova",
        brand: "Merova",
        campaignName: "Lifestyle UGC open call",
        campaignNote:
          "This live open-call campaign is meant to widen creator discovery before the team narrows the shortlist.",
        tone: "rose",
        status: "Live",
      },
    ],
    roles: [
      {
        id: "agency-role-manager",
        brandId: "vexor-labs",
        title: "Manager",
        summary: "Can onboard brands, create campaigns, edit them, and launch them.",
        members: ["Ana R.", "Marcus T."],
        permissions: [
          "Onboard brand",
          "Create campaign",
          "Edit campaign",
          "Launch campaign",
          "Assign permissions",
        ],
      },
      {
        id: "agency-role-writer",
        brandId: "vexor-labs",
        title: "Content Writer",
        summary: "Writes and updates campaign briefs before they go live.",
        members: ["Leila P."],
        permissions: [
          "Edit draft",
          "Update do's and don'ts",
          "Prepare launch copy",
        ],
      },
      {
        id: "agency-role-manager-brigh",
        brandId: "brigh",
        title: "Brand Manager",
        summary: "Owns Brigh campaigns and final publish decisions.",
        members: ["Kabir S."],
        permissions: [
          "Create campaign",
          "Edit campaign",
          "Launch campaign",
        ],
      },
    ],
  };
}

export function buildWorkspaceExperience(user: CurrentUser): WorkspaceExperience {
  if (user.systemRole === "AGENCY") {
    return buildAgencyWorkspaceExperience(user);
  }

  return buildBrandWorkspaceExperience(user);
}
