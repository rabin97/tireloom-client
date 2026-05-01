import type { LucideIcon } from "lucide-react";
import {
  Building2,
  CircleDollarSign,
  Layers3,
  MapPin,
  ShieldCheck,
  Target,
} from "lucide-react";

import type { CurrentUser } from "@/features/auth/types";
import { formatEnumLabel } from "@/features/auth/utils";

export const creatorCampaignModes = [
  {
    value: "FOR_YOU",
    label: "For you",
    description: "A creator-first stream of campaigns with the strongest audience and format fit.",
  },
  {
    value: "OPEN_CALLS",
    label: "Open calls",
    description: "Free-tier campaigns that every creator can discover and express interest in.",
  },
  {
    value: "PREMIUM_TARGETED",
    label: "Premium targeted",
    description: "Paid routing where brands limit visibility by audience, location, niche, or creator size.",
  },
  {
    value: "CLOSING_SOON",
    label: "Closing soon",
    description: "Campaigns that need responses quickly before the shortlist fills up.",
  },
] as const;

export type CampaignMode = (typeof creatorCampaignModes)[number]["value"];

export type CampaignTone = "cyan" | "amber" | "emerald" | "violet" | "rose";

export type CampaignStat = {
  label: string;
  value: string;
  detail: string;
  icon: LucideIcon;
};

export type CampaignDeliverables = {
  reels: number;
  stories: number;
  posts: number;
  youtubeReviewSeconds: number;
};

export type CampaignProduct = {
  imageUrl: string;
  name: string;
  description: string;
};

export type CampaignAgeGroup = {
  min: number;
  max: number;
};

export type CreatorCampaign = {
  id: string;
  brand: string;
  campaignName: string;
  influencerLocation?: string;
  campaignType: "Paid" | "Barter";
  contentType: "Creation + posting" | "Posting only";
  deliverables: CampaignDeliverables;
  influencerCount: number;
  minFollowers?: number;
  maxApplicants?: number;
  freeProduct?: CampaignProduct;
  niche?: string;
  campaignNote: string;
  gender: string;
  ageGroup: CampaignAgeGroup;
  dos: string[];
  donts: string[];
  campaignBudget?: string;
  matchScore: number;
  visibility: "Open call" | "Premium targeted";
  applicationWindow: string;
  modes: CampaignMode[];
  tone: CampaignTone;
  engagement?: {
    likes: number;
    shares: number;
    reposts: number;
  };
  viewerState?: {
    liked: boolean;
    reposted: boolean;
  };
};

export type CreatorCampaignExperience = {
  kind: "creator";
  roleLabel: string;
  title: string;
  description: string;
  stats: CampaignStat[];
  campaigns: CreatorCampaign[];
};

export type OperatorCampaignExperience = {
  kind: "operator";
  roleLabel: string;
  title: string;
  description: string;
  stats: CampaignStat[];
  points: string[];
};

export type CampaignExperience =
  | CreatorCampaignExperience
  | OperatorCampaignExperience;

const creatorCampaignCatalog: CreatorCampaign[] = [
  {
    id: "glowlab-serum-drop",
    brand: "GlowLab",
    campaignName: "GlowLab Barrier Serum creator drop",
    influencerLocation: "Mumbai, Bengaluru, Delhi NCR",
    campaignType: "Paid",
    contentType: "Creation + posting",
    deliverables: {
      reels: 2,
      stories: 3,
      posts: 1,
      youtubeReviewSeconds: 0,
    },
    influencerCount: 12,
    minFollowers: 25000,
    maxApplicants: 40,
    freeProduct: {
      imageUrl: "/discover/product-demo.svg",
      name: "GlowLab Barrier Serum Kit",
      description:
        "A full serum launch pack with the hero product, usage guide, and a texture-led sampling insert for content closeups.",
    },
    niche: "Beauty & skincare",
    campaignNote:
      "GlowLab wants creators who can explain product texture, routine placement, and first-impression wear without making the content feel scripted.",
    gender: "Women",
    ageGroup: {
      min: 20,
      max: 34,
    },
    dos: [
      "Share the content preview before upload.",
      "Show the serum texture in natural light.",
    ],
    donts: [
      "Avoid featuring competing skincare brands in the same frame.",
      "Do not claim clinical results beyond the provided brief.",
    ],
    campaignBudget: "INR 55k - 85k",
    matchScore: 95,
    visibility: "Premium targeted",
    applicationWindow: "Closes in 36 hours",
    modes: ["FOR_YOU", "PREMIUM_TARGETED", "CLOSING_SOON"],
    tone: "cyan",
  },
  {
    id: "stridefuel-recovery-pack",
    brand: "StrideFuel",
    campaignName: "Runner recovery pack community barter",
    influencerLocation: undefined,
    campaignType: "Barter",
    contentType: "Posting only",
    deliverables: {
      reels: 1,
      stories: 4,
      posts: 0,
      youtubeReviewSeconds: 0,
    },
    influencerCount: 30,
    freeProduct: {
      imageUrl: "/discover/ugc-reel.svg",
      name: "StrideFuel Recovery Stack",
      description:
        "Creators receive electrolyte gummies, shaker accessories, and the recovery pack starter box to feature in routine content.",
    },
    campaignNote:
      "This open-call barter campaign is built for fitness and running creators who can show a real training or recovery routine without overproducing the content.",
    gender: "All genders",
    ageGroup: {
      min: 18,
      max: 30,
    },
    dos: [
      "Show how the product fits into a real workout day.",
      "Tag the brand in story frames and mention the pack name.",
    ],
    donts: [
      "Avoid making medical performance claims.",
      "Do not compare the pack directly to named competitors.",
    ],
    matchScore: 82,
    visibility: "Open call",
    applicationWindow: "Open until shortlist fills",
    modes: ["FOR_YOU", "OPEN_CALLS"],
    tone: "emerald",
  },
  {
    id: "orbit-notes-student-kit",
    brand: "Orbit Notes",
    campaignName: "Exam-season student creator brief",
    influencerLocation: "Hyderabad, Chennai, Bengaluru",
    campaignType: "Paid",
    contentType: "Creation + posting",
    deliverables: {
      reels: 1,
      stories: 2,
      posts: 2,
      youtubeReviewSeconds: 90,
    },
    influencerCount: 8,
    minFollowers: 15000,
    maxApplicants: 25,
    freeProduct: {
      imageUrl: "/discover/design-board.svg",
      name: "Orbit Notes Revision Kit",
      description:
        "A revision planner bundle, desk cards, and digital note pack meant to show the before-and-after of how students organize study weeks.",
    },
    niche: "Education & student life",
    campaignNote:
      "Orbit Notes needs calm, useful study content that feels practical for students preparing for exams, not a generic stationery unboxing.",
    gender: "All genders",
    ageGroup: {
      min: 17,
      max: 24,
    },
    dos: [
      "Show one realistic use case inside a study workflow.",
      "Mention that the notes are part of a creator collaboration.",
    ],
    donts: [
      "Avoid framing the product as a guaranteed result hack.",
      "Do not include competing planner brands in the same desk setup.",
    ],
    campaignBudget: "INR 35k - 52k",
    matchScore: 89,
    visibility: "Premium targeted",
    applicationWindow: "Priority review this weekend",
    modes: ["FOR_YOU", "PREMIUM_TARGETED"],
    tone: "violet",
  },
  {
    id: "northline-desk-setup-round",
    brand: "Northline",
    campaignName: "Desk setup refresh for working creators",
    influencerLocation: undefined,
    campaignType: "Paid",
    contentType: "Posting only",
    deliverables: {
      reels: 1,
      stories: 2,
      posts: 1,
      youtubeReviewSeconds: 0,
    },
    influencerCount: 16,
    freeProduct: {
      imageUrl: "/discover/product-demo.svg",
      name: "Northline Desk Refresh Bundle",
      description:
        "A workspace accessory bundle with stand, cable organizer, and desk light intended for creator-led setup content.",
    },
    campaignNote:
      "Northline is looking for creators whose audience already responds to workspace, productivity, and setup content that feels personal and credible.",
    gender: "All genders",
    ageGroup: {
      min: 22,
      max: 38,
    },
    dos: [
      "Show the setup before and after.",
      "Keep the voice practical and creator-native.",
    ],
    donts: [
      "Avoid using a hard-sell script.",
      "Do not overcrowd the content with unrelated products.",
    ],
    campaignBudget: "INR 22k - 36k",
    matchScore: 84,
    visibility: "Open call",
    applicationWindow: "New this week",
    modes: ["FOR_YOU", "OPEN_CALLS", "CLOSING_SOON"],
    tone: "amber",
  },
];

function getCreatorLocation(user: CurrentUser) {
  const parts = [
    user.creatorProfile?.city,
    user.creatorProfile?.state,
    user.creatorProfile?.country,
  ].filter(Boolean);

  return parts.join(", ") || "your strongest market";
}

function buildCreatorCampaignExperience(
  user: CurrentUser,
): CreatorCampaignExperience {
  const niches =
    user.creatorProfile?.niches?.slice(0, 2).map(formatEnumLabel) ?? [
      "Lifestyle",
      "Education",
    ];
  const creatorMarket = getCreatorLocation(user);
  const premiumCampaigns = creatorCampaignCatalog.filter(
    (campaign) => campaign.visibility === "Premium targeted",
  ).length;
  const openCampaigns = creatorCampaignCatalog.length - premiumCampaigns;

  return {
    kind: "creator",
    roleLabel: "Creator campaign feed",
    title: "Campaign cards built for quick scanning, with full briefs one click away.",
    description:
      "Creators should see compact campaign cards in the feed, then open a dedicated details page for the full brief, deliverables, paid filters, and brand expectations.",
    stats: [
      {
        label: "Open calls live",
        value: `${openCampaigns} campaigns`,
        detail: "These are visible to every creator because the brand stayed on the free tier.",
        icon: Layers3,
      },
      {
        label: "Premium targeted",
        value: `${premiumCampaigns} campaigns`,
        detail: "These use paid filters like niche, location, or minimum follower thresholds.",
        icon: Target,
      },
      {
        label: "Closest audience market",
        value: creatorMarket,
        detail: `Your profile currently reads strongest for ${niches[0]} and ${niches[1] ?? niches[0]} campaigns.`,
        icon: MapPin,
      },
    ],
    campaigns: creatorCampaignCatalog,
  };
}

function buildOperatorCampaignExperience(
  user: CurrentUser,
): OperatorCampaignExperience {
  const isBrand = user.systemRole === "BRAND";
  const workspaceName = isBrand
    ? user.brandProfile?.companyName
    : user.agencyProfile?.agencyName;

  return {
    kind: "operator",
    roleLabel: isBrand ? "Brand workspace" : "Agency workspace",
    title: isBrand
      ? "Campaign management belongs in Workspace. The feed stays creator-facing."
      : "Agencies can manage many brands in Workspace while creators browse the campaign feed separately.",
    description:
      "Use Workspace to create campaigns, keep drafts moving, make them live, and control paid targeting. The marketplace feed should stay light and creator-friendly.",
    stats: [
      {
        label: "Workspace owner",
        value: workspaceName || "Campaign workspace",
        detail: "The campaign lifecycle stays attached to the brand or agency operating context.",
        icon: Building2,
      },
      {
        label: "Revenue control",
        value: "Paid targeting",
        detail: "Location, niche, min followers, and max applicants become premium controls for brands.",
        icon: CircleDollarSign,
      },
      {
        label: "Team workflow",
        value: "Roles + permissions",
        detail: "Managers, content writers, and reviewers can be assigned clear campaign permissions.",
        icon: ShieldCheck,
      },
    ],
    points: [
      "Create campaigns as draft, review them, and make them live from Workspace.",
      "Use premium filters only when the brief should be shown to a narrower creator group.",
      "Let agencies switch between brands without mixing creator discovery with operator tasks.",
    ],
  };
}

export function getAllCreatorCampaigns() {
  return creatorCampaignCatalog;
}

export function getCreatorCampaignById(campaignId: string) {
  return creatorCampaignCatalog.find((campaign) => campaign.id === campaignId);
}

export function buildCampaignExperience(user: CurrentUser): CampaignExperience {
  if (user.systemRole === "CREATOR") {
    return buildCreatorCampaignExperience(user);
  }

  return buildOperatorCampaignExperience(user);
}

export function countCampaignsForMode(mode: CampaignMode) {
  return creatorCampaignCatalog.filter((campaign) => campaign.modes.includes(mode))
    .length;
}

export function getPremiumFeatureLabels(campaign: CreatorCampaign) {
  return [
    campaign.influencerLocation ? "Influencer location" : null,
    campaign.minFollowers ? "Min followers" : null,
    campaign.maxApplicants ? "Max applicants" : null,
    campaign.niche ? "Niche" : null,
  ].filter(Boolean) as string[];
}
