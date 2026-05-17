import {
  BadgeCheck,
  Building2,
  Camera,
  CircleDollarSign,
  Compass,
  Globe2,
  Languages,
  Layers3,
  LucideIcon,
  MapPin,
  Mic,
  PenSquare,
  Users2,
  Video,
  Wallet,
} from "lucide-react";

import { formatEnumLabel } from "@/features/auth/utils";
import type { BrandProfile, CurrentUser } from "@/features/auth/types";

type Tone = "cyan" | "amber" | "emerald" | "violet" | "rose";

export type ProfileMetric = {
  label: string;
  value: string;
  detail: string;
  icon: LucideIcon;
  tone: Tone;
};

export type ProofBlock = {
  label: string;
  title: string;
  summary: string;
  metric: string;
  tags: string[];
  tone: Tone;
};

export type ReviewBlock = {
  quote: string;
  name: string;
  role: string;
};

export type SignalBlock = {
  label: string;
  value: string;
  detail: string;
};

export type PublicCreatorProfile = {
  username: string;
  displayName: string;
  headline: string;
  tagline: string;
  bio: string;
  location: string;
  primaryPlatform: string;
  rateLabel: string;
  availabilityLabel: string;
  profileStateLabel: string;
  languages: string[];
  niches: string[];
  contentTypes: string[];
  skills: string[];
  collaborationModes: string[];
  trustChips: string[];
  metrics: ProfileMetric[];
  proofBlocks: ProofBlock[];
  reviews: ReviewBlock[];
  signalBlocks: SignalBlock[];
};

const nicheSets = [
  ["SaaS", "Education", "Business"],
  ["Fashion", "Beauty", "Lifestyle"],
  ["Travel", "Food", "Lifestyle"],
  ["Tech", "Gaming", "Startup"],
  ["Finance", "Business", "Education"],
  ["Music", "Art", "Culture"],
] as const;

const contentTypeSets = [
  ["Reels", "Carousel", "Newsletter"],
  ["Video", "Story", "UGC"],
  ["Blog Post", "Podcast Episode", "Live Stream"],
  ["Image", "Video", "Carousel"],
  ["Newsletter", "Tweet", "Blog Post"],
  ["Podcast Episode", "Video", "Story"],
] as const;

const skillSets = [
  ["Story-led scripting", "Audience research", "Creative strategy", "Conversion framing"],
  ["Photography direction", "Brand storytelling", "Usage-rights clarity", "Client approvals"],
  ["UGC packaging", "Editing", "Short-form hooks", "Creator partnerships"],
  ["Educational content", "Thought-leadership", "Workshop format", "Trust building"],
  ["Host-read scripting", "Interview flow", "Distribution planning", "Campaign reporting"],
  ["Community voice", "Trend translation", "Launch storytelling", "Content systems"],
] as const;

const collaborationSets = [
  ["Brand campaigns", "Creator retainers", "Workshop-led launches"],
  ["UGC sprints", "Long-form partnerships", "Product explainers"],
  ["Editorial collaborations", "Launch storytelling", "Media-kit packages"],
  ["Education series", "Host-read sponsorships", "Performance reviews"],
  ["Portfolio-led campaigns", "Social strategy", "Commercial shoots"],
  ["Thought-leadership drops", "Community activations", "Niche creator programs"],
] as const;

const citySets = [
  "Bangalore, India",
  "Mumbai, India",
  "Delhi, India",
  "Singapore",
  "Dubai, UAE",
  "London, UK",
] as const;

const platforms = [
  "Instagram",
  "YouTube",
  "LinkedIn",
  "Podcast",
  "Substack",
  "Blog",
] as const;

const headlineFragments = [
  "builds creator proof that feels premium before the first campaign starts.",
  "turns expertise into high-trust content systems buyers actually understand.",
  "pairs visual craft with sharp commercial clarity for modern brand work.",
  "creates educational content that moves from profile trust into revenue-ready conversations.",
  "packages storytelling, proof, and conversion fit into one creator identity.",
  "helps brands feel the operator behind the creativity, not just the audience size.",
] as const;

function hashString(value: string) {
  return value.split("").reduce((accumulator, character) => {
    return (accumulator * 31 + character.charCodeAt(0)) >>> 0;
  }, 7);
}

function pickFromSet<T>(items: readonly T[], hash: number, offset = 0) {
  return items[(hash + offset) % items.length];
}

function titleCaseUsername(username: string) {
  return username
    .split(/[._-]/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function formatRateRange(
  minRate?: number | null,
  maxRate?: number | null,
  currency?: string | null,
) {
  if (!minRate && !maxRate) {
    return null;
  }

  const nextCurrency = currency || "INR";
  const formatValue = (value: number) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: nextCurrency,
      maximumFractionDigits: 0,
    }).format(value);

  if (minRate && maxRate) {
    return `${formatValue(minRate)} - ${formatValue(maxRate)} / project`;
  }

  if (minRate) {
    return `Starts at ${formatValue(minRate)} / project`;
  }

  return `Up to ${formatValue(maxRate ?? 0)} / project`;
}

function toneCycle(index: number): Tone {
  return (["cyan", "amber", "emerald", "violet", "rose"] as const)[index % 5];
}

export function generateFallbackPublicCreatorProfile(
  rawUsername: string,
): PublicCreatorProfile {
  const username = rawUsername.toLowerCase();
  const hash = hashString(username);
  const niches = [...pickFromSet(nicheSets, hash)];
  const contentTypes = [...pickFromSet(contentTypeSets, hash, 1)];
  const skills = [...pickFromSet(skillSets, hash, 2)];
  const collaborationModes = [...pickFromSet(collaborationSets, hash, 3)];
  const primaryPlatform = pickFromSet(platforms, hash, 4);
  const displayName = titleCaseUsername(username);
  const rateStart = 12000 + (hash % 10) * 4000;
  const rateEnd = rateStart + 18000;

  return {
    username,
    displayName,
    headline: `${displayName} ${pickFromSet(headlineFragments, hash, 5)}`,
    tagline: `${niches[0]} creator with a ${primaryPlatform}-first trust layer`,
    bio: `${displayName} is positioned as a creator identity that feels clear, commercial, and trustworthy at a glance. The profile blends portfolio quality, niche depth, content format clarity, and collaboration readiness so brands and agencies understand the fit fast.`,
    location: pickFromSet(citySets, hash, 6),
    primaryPlatform,
    rateLabel: formatRateRange(rateStart, rateEnd, "INR") ?? "Custom pricing",
    availabilityLabel: hash % 2 === 0 ? "Available for campaigns" : "Selective openings this month",
    profileStateLabel: hash % 3 === 0 ? "Trusted profile momentum" : "Proof layer actively growing",
    languages: hash % 2 === 0 ? ["English", "Hindi"] : ["English", "Bengali"],
    niches,
    contentTypes,
    skills,
    collaborationModes,
    trustChips: ["Media kit ready", "Review-first positioning", "Commercial clarity", "Response friendly"],
    metrics: [
      {
        label: "Identity layer",
        value: hash % 2 === 0 ? "Profile feels buyer-ready" : "Trust signals compounding",
        detail: "Headline, niches, formats, and commercial framing work together.",
        icon: BadgeCheck,
        tone: toneCycle(hash),
      },
      {
        label: "Creative fit",
        value: `${niches[0]} x ${contentTypes[0]}`,
        detail: "The strongest booking angle comes from clearly framed niche and format overlap.",
        icon: Layers3,
        tone: toneCycle(hash + 1),
      },
      {
        label: "Working radius",
        value: pickFromSet(["Remote-first", "India + GCC", "APAC-ready", "Global async"], hash, 2),
        detail: "Public identity should show where collaboration feels most natural.",
        icon: Compass,
        tone: toneCycle(hash + 2),
      },
      {
        label: "Commercial lane",
        value: collaborationModes[0],
        detail: "This is not just a bio. It tells buyers what the creator is bookable for.",
        icon: CircleDollarSign,
        tone: toneCycle(hash + 3),
      },
    ],
    proofBlocks: [
      {
        label: "Featured proof",
        title: `${niches[0]} launch story with audience clarity built in`,
        summary:
          "A proof block should communicate why this creator can turn niche fluency into campaign confidence, not just show a vague portfolio tile.",
        metric: "Strong trust-to-interest conversion",
        tags: [niches[0], contentTypes[0], "Proof-led"],
        tone: toneCycle(hash),
      },
      {
        label: "Media-kit logic",
        title: `${primaryPlatform} presence framed as a buying surface`,
        summary:
          "Instead of treating the kit like a PDF attachment, the profile turns offer clarity and positioning into part of the identity story.",
        metric: "Commercial framing feels clear",
        tags: ["Media kit", "Offer clarity", "Positioning"],
        tone: toneCycle(hash + 1),
      },
      {
        label: "Workflow signal",
        title: `${contentTypes[1]} delivery style with review-friendly handoff`,
        summary:
          "Operations matter. Public identity gets stronger when approval style, responsiveness, and working rhythm are legible.",
        metric: "Low-friction collaboration",
        tags: ["Approvals", "Revisions", "Delivery"],
        tone: toneCycle(hash + 2),
      },
      {
        label: "Audience read",
        title: `${niches[1]} audience relevance that helps campaigns land faster`,
        summary:
          "A modern creator profile should help the buyer feel the audience match before the first meeting even happens.",
        metric: "High-fit audience narrative",
        tags: ["Audience fit", "Market signal", "Campaign-ready"],
        tone: toneCycle(hash + 3),
      },
    ],
    reviews: [
      {
        quote:
          "The profile made the creator feel trustworthy before we even opened the campaign conversation. That changed the speed of the shortlist immediately.",
        name: "Rhea Kapoor",
        role: "Brand partnerships lead",
      },
      {
        quote:
          "What stood out was the clarity. We could understand the niche, working style, and commercial fit in minutes instead of stitching context together manually.",
        name: "Noah Mehta",
        role: "Agency operator",
      },
      {
        quote:
          "This identity page feels like a living media kit, not a social bio pretending to be professional.",
        name: "Aarav Sen",
        role: "Creator program strategist",
      },
    ],
    signalBlocks: [
      {
        label: "Primary platform",
        value: primaryPlatform,
        detail: "The public page should make platform gravity obvious without overwhelming the rest of the identity.",
      },
      {
        label: "Languages",
        value: hash % 2 === 0 ? "English + Hindi" : "English + Bengali",
        detail: "Language clarity helps brands think about geography and audience fit earlier.",
      },
      {
        label: "Location",
        value: pickFromSet(citySets, hash, 6),
        detail: "Geography is treated as a signal, not just profile decoration.",
      },
      {
        label: "Availability",
        value: hash % 2 === 0 ? "Open for launches" : "Selective, high-fit work",
        detail: "Public identity should express working posture, not just raw contact details.",
      },
    ],
  };
}

export function mapCurrentUserToPublicCreatorProfile(
  user: CurrentUser,
): PublicCreatorProfile | null {
  if (user.systemRole !== "CREATOR" || !user.creatorProfile) {
    return null;
  }

  const base = generateFallbackPublicCreatorProfile(user.username);
  const profile = user.creatorProfile;
  const location = [profile.city, profile.state, profile.country]
    .filter(Boolean)
    .join(", ");

  return {
    ...base,
    username: user.username,
    displayName: `${user.firstName} ${user.lastName}`,
    headline: profile.headline || base.headline,
    tagline: profile.tagline || base.tagline,
    bio: profile.bio || base.bio,
    location: location || base.location,
    primaryPlatform: profile.primaryPlatform
      ? formatEnumLabel(profile.primaryPlatform)
      : base.primaryPlatform,
    rateLabel:
      formatRateRange(profile.minRate, profile.maxRate, profile.currency) ||
      base.rateLabel,
    availabilityLabel: profile.isOpenToWork
      ? "Available for the right partnerships"
      : "Currently selective about new work",
    profileStateLabel: profile.profileSlug
      ? `Public identity live at /${profile.profileSlug}`
      : base.profileStateLabel,
    languages: profile.languages.length ? profile.languages : base.languages,
    niches: profile.niches.length
      ? profile.niches.map(formatEnumLabel)
      : base.niches,
    contentTypes: profile.contentTypes.length
      ? profile.contentTypes.map(formatEnumLabel)
      : base.contentTypes,
    skills: profile.skills.length ? profile.skills : base.skills,
    collaborationModes: profile.tags.length
      ? profile.tags.slice(0, 3).map((tag) => tag.replace(/[-_]/g, " "))
      : base.collaborationModes,
    trustChips: [
      profile.primaryPlatform
        ? `${formatEnumLabel(profile.primaryPlatform)}-first`
        : base.trustChips[0],
      profile.isOpenToWork ? "Open to work" : "Selective availability",
      ...(profile.niches.slice(0, 2).map(formatEnumLabel) || []),
    ].slice(0, 4),
    metrics: [
      {
        label: "Primary platform",
        value: profile.primaryPlatform
          ? formatEnumLabel(profile.primaryPlatform)
          : base.metrics[0]?.value || "Multi-platform",
        detail: "Public identity should foreground the strongest publishing surface.",
        icon: profile.primaryPlatform === "YOUTUBE"
          ? Video
          : profile.primaryPlatform === "PODCAST"
            ? Mic
            : profile.primaryPlatform === "BLOG" || profile.primaryPlatform === "SUBSTACK"
              ? PenSquare
              : Camera,
        tone: "cyan",
      },
      {
        label: "Location",
        value: location || "Remote-friendly",
        detail: "Geography is presented as collaboration context, not a minor footnote.",
        icon: MapPin,
        tone: "amber",
      },
      {
        label: "Languages",
        value: (profile.languages.length ? profile.languages : base.languages).join(" + "),
        detail: "Audience and campaign fit often improve when language range is explicit.",
        icon: Languages,
        tone: "emerald",
      },
      {
        label: "Commercial lane",
        value:
          formatRateRange(profile.minRate, profile.maxRate, profile.currency) ||
          "Custom pricing",
        detail: "Pricing posture is expressed with enough clarity to support buyer confidence.",
        icon: CircleDollarSign,
        tone: "violet",
      },
    ],
  };
}

// ─── Brand public profile ────────────────────────────────────────────────────

export type BrandCollabRecord = {
  year: string;
  title: string;
  outcome: "Repeat collab" | "Performance lift" | "Brand launch" | "UGC campaign";
  body: string;
  chips: string[];
};

export type SocialChannel = {
  platform: string;
  url: string;
  contentLabel: string;
};

export type TargetingSignal = {
  eyebrow: string;
  heading: string;
  chips: string[];
};

export type CreatorReadinessRow = {
  label: string;
  value: string;
  isSet: boolean;
};

export type PublicBrandProfile = {
  workspaceSlug: string;
  companyName: string;
  tagline: string;
  description: string;
  websiteUrl: string;
  industry: string[];
  companySize: string;
  foundedYear: string;
  headquarters: string;
  operatingIn: string[];
  socialChannels: SocialChannel[];
  avgCampaignBudget: string;
  currency: string;
  preferredPaymentMethod: string;
  targetNiches: string[];
  targetAudienceCountries: string[];
  preferredPlatforms: string[];
  preferredCreatorTiers: string[];
  profileStateLabel: string;
  trustChips: string[];
  metrics: ProfileMetric[];
  collabRecords: BrandCollabRecord[];
  targetingSignals: TargetingSignal[];
  creatorReadiness: CreatorReadinessRow[];
};

const brandNameSets = [
  "Kora Studio",
  "Vivid Labs",
  "Ember Co.",
  "Axis Brand",
  "Nova Commerce",
  "Drift Market",
] as const;

const brandTaglineSets = [
  "Building products people talk about.",
  "Creator-first. Always.",
  "Campaigns with cultural reach.",
  "Where brand meets community.",
  "Growth through trusted voices.",
  "Purposeful brand partnerships.",
] as const;

const brandDescriptionSets = [
  "A D2C brand operating at the intersection of lifestyle and commerce. We run creator programs with a brief-light, trust-heavy approach — the right creator fit matters more to us than reach numbers alone.",
  "A SaaS-backed commerce platform expanding into Tier 2 markets. Our creator partnerships are built around education-led content and long-term trust over viral spikes.",
  "A consumer goods brand with a creator-program track record across fashion, beauty, and lifestyle niches. We pay on time, brief clearly, and give creative latitude.",
  "An agency-backed brand running multi-platform campaigns. We prefer micro and mid-tier creators with niche depth over mass-reach creators with low engagement.",
  "A fintech challenger brand targeting young professionals. Our creator programs blend financial education with authentic storytelling on YouTube and Instagram.",
  "A wellness brand with an audience-first philosophy. Campaigns are co-created, not dictated — briefs are short, feedback is fast, and repeat partnerships are common.",
] as const;

const brandIndustrySets = [
  ["Fashion", "Lifestyle"],
  ["SaaS", "Business"],
  ["Food", "Health"],
  ["Tech", "Startup"],
  ["Finance", "Education"],
  ["Beauty", "Wellness"],
] as const;

const brandHQSets = [
  "Bangalore, India",
  "Mumbai, India",
  "Delhi, India",
  "Singapore",
  "Dubai, UAE",
  "London, UK",
] as const;

const mockCollabSets: BrandCollabRecord[][] = [
  [
    {
      year: "2024",
      title: "Festive launch with 12 micro-creators",
      outcome: "Repeat collab",
      body: "Ran a 3-week Instagram + YouTube campaign across fashion and lifestyle niches. All deliverables cleared ahead of deadline. 4 of 12 creators re-engaged for Q1.",
      chips: ["Instagram", "YouTube", "Fashion", "Lifestyle", "Micro-tier"],
    },
    {
      year: "2023",
      title: "Product awareness — D2C expansion",
      outcome: "Performance lift",
      body: "UGC-first campaign targeting Tier 2 cities. Brief was tight and payment processed within 7 days of content approval.",
      chips: ["Reels", "UGC", "D2C", "Regional", "Nano-tier"],
    },
    {
      year: "2023",
      title: "Brand storytelling series",
      outcome: "Brand launch",
      body: "Long-form YouTube series with 3 macro creators exploring the brand's founding story. High-trust format. Creators given full creative latitude.",
      chips: ["YouTube", "Long-form", "Brand story", "Macro-tier"],
    },
  ],
  [
    {
      year: "2024",
      title: "SaaS onboarding explainer campaign",
      outcome: "Performance lift",
      body: "Partnered with 8 B2B creators on LinkedIn and YouTube to produce explainer content. Conversion rate on trial signups improved 34% during the campaign window.",
      chips: ["LinkedIn", "YouTube", "B2B", "Education", "Mid-tier"],
    },
    {
      year: "2024",
      title: "Community launch — Discord + Substack",
      outcome: "Brand launch",
      body: "Sourced 5 thought-leadership creators to help launch the brand community. Creators co-wrote the launch manifesto. Organic reach exceeded paid estimates.",
      chips: ["Substack", "LinkedIn", "Thought leadership", "Micro-tier"],
    },
    {
      year: "2023",
      title: "Repeat UGC sprint — Q4",
      outcome: "Repeat collab",
      body: "Third consecutive quarter working with the same creator cohort. Brief turnaround now down to 2 days. Payment processed same-week as delivery.",
      chips: ["Instagram", "Reels", "UGC", "Nano-tier", "Repeat"],
    },
  ],
] as const;

function formatBudget(amount: number, currency: string) {
  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    return `${currency} ${amount.toLocaleString()}`;
  }
}

function extractDomain(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

export function generateFallbackPublicBrandProfile(
  rawSlug: string,
): PublicBrandProfile {
  const slug = rawSlug.toLowerCase();
  const hash = hashString(slug);

  const industryArr = [...pickFromSet(brandIndustrySets, hash)];
  const companyName = pickFromSet(brandNameSets, hash);
  const tagline = pickFromSet(brandTaglineSets, hash, 1);
  const description = pickFromSet(brandDescriptionSets, hash, 2);
  const hq = pickFromSet(brandHQSets, hash, 3);
  const collabSet = mockCollabSets[hash % mockCollabSets.length];

  const avgBudget = 50000 + (hash % 10) * 25000;
  const currency = "INR";
  const budgetFormatted = formatBudget(avgBudget, currency);

  const niches = industryArr.slice(0, 2);
  const platforms = ["Instagram", "YouTube"];
  const tiers = hash % 2 === 0 ? ["Micro", "Mid-tier"] : ["Nano", "Micro"];

  const socialChannels: SocialChannel[] = [
    {
      platform: "Instagram",
      url: `https://instagram.com/${slug}`,
      contentLabel: "Reels · Stories · UGC",
    },
    {
      platform: "YouTube",
      url: `https://youtube.com/@${slug}`,
      contentLabel: "Long-form · Reviews · Collabs",
    },
  ];

  if (hash % 3 === 0) {
    socialChannels.push({
      platform: "LinkedIn",
      url: `https://linkedin.com/company/${slug}`,
      contentLabel: "B2B · Thought leadership",
    });
  }

  const targetingSignals: TargetingSignal[] = [
    {
      eyebrow: "Content niches",
      heading: "Topics they invest in",
      chips: niches.length ? niches : ["Not specified"],
    },
    {
      eyebrow: "Creator tier",
      heading: "Who they work with",
      chips: tiers.length ? tiers : ["Not specified"],
    },
    {
      eyebrow: "Platforms",
      heading: "Where they run campaigns",
      chips: platforms.length ? platforms : ["Not specified"],
    },
    {
      eyebrow: "Audience markets",
      heading: "Regions they target",
      chips: ["India", "Southeast Asia"],
    },
  ];

  const creatorReadiness: CreatorReadinessRow[] = [
    { label: `Budget disclosed — ${budgetFormatted} avg per campaign`, value: budgetFormatted, isSet: true },
    { label: "Payment method — Bank Transfer", value: "Bank Transfer", isSet: true },
    { label: `Website — ${extractDomain(`https://${slug}.com`)}`, value: `${slug}.com`, isSet: true },
    { label: `Headquarters — ${hq}`, value: hq, isSet: true },
    { label: `${collabSet.length} campaigns documented`, value: String(collabSet.length), isSet: true },
    { label: "Full profile", value: "Full profile", isSet: true },
  ];

  return {
    workspaceSlug: slug,
    companyName,
    tagline,
    description,
    websiteUrl: `https://${slug}.com`,
    industry: industryArr,
    companySize: hash % 2 === 0 ? "11–50 employees" : "51–200 employees",
    foundedYear: String(2015 + (hash % 8)),
    headquarters: hq,
    operatingIn: ["India", "Southeast Asia", hash % 2 === 0 ? "Middle East" : "UK"],
    socialChannels,
    avgCampaignBudget: budgetFormatted,
    currency,
    preferredPaymentMethod: "Bank Transfer",
    targetNiches: niches,
    targetAudienceCountries: ["India", "Southeast Asia"],
    preferredPlatforms: platforms,
    preferredCreatorTiers: tiers,
    profileStateLabel: "Active partner",
    trustChips: [
      industryArr[0],
      `Est. ${String(2015 + (hash % 8))}`,
      hash % 2 === 0 ? "11–50 employees" : "51–200 employees",
      "Pays via Bank Transfer",
    ],
    metrics: [
      {
        label: "Founded",
        value: String(2015 + (hash % 8)),
        detail: "Company age signals stability and campaign history depth.",
        icon: Building2,
        tone: "amber",
      },
      {
        label: "Team size",
        value: hash % 2 === 0 ? "11–50" : "51–200",
        detail: "Team size gives creators a sense of brand maturity and decision speed.",
        icon: Users2,
        tone: "cyan",
      },
      {
        label: "Headquarters",
        value: hq,
        detail: "Geographic base helps creators assess market and audience alignment.",
        icon: MapPin,
        tone: "emerald",
      },
      {
        label: "Operating in",
        value: `${3} markets`,
        detail: "Operating regions shape audience relevance for creator matching.",
        icon: Globe2,
        tone: "violet",
      },
    ],
    collabRecords: collabSet,
    targetingSignals,
    creatorReadiness,
  };
}

export function mapCurrentUserToPublicBrandProfile(
  user: CurrentUser,
): PublicBrandProfile | null {
  if (user.systemRole !== "BRAND" || !user.brandProfile) {
    return null;
  }

  const profile: BrandProfile = user.brandProfile;
  const workspace =
    user.ownedWorkspaces?.find((w) => w.brandProfileId) ??
    user.ownedWorkspaces?.[0];
  const slug = workspace?.slug ?? user.username;
  const base = generateFallbackPublicBrandProfile(slug);

  const industryLabels = profile.industry.map(formatEnumLabel);
  const avgBudget = profile.avgCampaignBudget
    ? formatBudget(profile.avgCampaignBudget, profile.currency ?? "INR")
    : base.avgCampaignBudget;

  const socialChannels: SocialChannel[] = [];
  if (profile.instagramUrl) socialChannels.push({ platform: "Instagram", url: profile.instagramUrl, contentLabel: "Reels · Stories · UGC" });
  if (profile.youtubeUrl) socialChannels.push({ platform: "YouTube", url: profile.youtubeUrl, contentLabel: "Long-form · Reviews · Collabs" });
  if (profile.twitterUrl) socialChannels.push({ platform: "Twitter / X", url: profile.twitterUrl, contentLabel: "Announcements · Engagement" });
  if (profile.linkedinUrl) socialChannels.push({ platform: "LinkedIn", url: profile.linkedinUrl, contentLabel: "B2B · Thought leadership" });
  if (profile.facebookUrl) socialChannels.push({ platform: "Facebook", url: profile.facebookUrl, contentLabel: "Community · Events · Ads" });

  const targetNiches = profile.targetNiches.length
    ? profile.targetNiches.map(formatEnumLabel)
    : base.targetNiches;
  const preferredPlatforms = profile.preferredPlatforms.length
    ? profile.preferredPlatforms.map(formatEnumLabel)
    : base.preferredPlatforms;
  const preferredCreatorTiers = profile.preferredCreatorTiers.length
    ? profile.preferredCreatorTiers.map(formatEnumLabel)
    : base.preferredCreatorTiers;

  const targetingSignals: TargetingSignal[] = [
    { eyebrow: "Content niches", heading: "Topics they invest in", chips: targetNiches.length ? targetNiches : ["Not specified"] },
    { eyebrow: "Creator tier", heading: "Who they work with", chips: preferredCreatorTiers.length ? preferredCreatorTiers : ["Not specified"] },
    { eyebrow: "Platforms", heading: "Where they run campaigns", chips: preferredPlatforms.length ? preferredPlatforms : ["Not specified"] },
    { eyebrow: "Audience markets", heading: "Regions they target", chips: profile.targetAudienceCountries.length ? profile.targetAudienceCountries : ["Not specified"] },
  ];

  const hq = profile.headquarters ?? profile.country ?? base.headquarters;
  const websiteDomain = profile.websiteUrl ? extractDomain(profile.websiteUrl) : base.workspaceSlug + ".com";

  const creatorReadiness: CreatorReadinessRow[] = [
    { label: `Budget disclosed — ${avgBudget} avg per campaign`, value: avgBudget, isSet: Boolean(profile.avgCampaignBudget) },
    { label: `Payment method — ${profile.preferredPaymentMethod ? formatEnumLabel(profile.preferredPaymentMethod) : "Not set"}`, value: profile.preferredPaymentMethod ? formatEnumLabel(profile.preferredPaymentMethod) : "Not set", isSet: Boolean(profile.preferredPaymentMethod) },
    { label: `Website — ${websiteDomain}`, value: websiteDomain, isSet: Boolean(profile.websiteUrl) },
    { label: `Headquarters — ${hq}`, value: hq, isSet: Boolean(hq) },
    { label: `${base.collabRecords.length} campaigns documented`, value: String(base.collabRecords.length), isSet: true },
    { label: profile.companyName && profile.description ? "Full profile" : "Partial profile", value: profile.companyName && profile.description ? "Full profile" : "Partial profile", isSet: Boolean(profile.companyName && profile.description) },
  ];

  const trustChips = [
    industryLabels[0] ?? base.trustChips[0],
    profile.foundedYear ? `Est. ${profile.foundedYear}` : base.trustChips[1],
    profile.companySize ?? base.trustChips[2],
    profile.preferredPaymentMethod ? `Pays via ${formatEnumLabel(profile.preferredPaymentMethod)}` : base.trustChips[3],
  ].filter(Boolean) as string[];

  return {
    ...base,
    workspaceSlug: slug,
    companyName: profile.companyName,
    tagline: profile.tagline ?? base.tagline,
    description: profile.description ?? base.description,
    websiteUrl: profile.websiteUrl ?? base.websiteUrl,
    industry: industryLabels.length ? industryLabels : base.industry,
    companySize: profile.companySize ?? base.companySize,
    foundedYear: profile.foundedYear ? String(profile.foundedYear) : base.foundedYear,
    headquarters: hq,
    operatingIn: profile.operatingIn.length ? profile.operatingIn : base.operatingIn,
    socialChannels: socialChannels.length ? socialChannels : base.socialChannels,
    avgCampaignBudget: avgBudget,
    currency: profile.currency ?? base.currency,
    preferredPaymentMethod: profile.preferredPaymentMethod ? formatEnumLabel(profile.preferredPaymentMethod) : base.preferredPaymentMethod,
    targetNiches,
    targetAudienceCountries: profile.targetAudienceCountries.length ? profile.targetAudienceCountries : base.targetAudienceCountries,
    preferredPlatforms,
    preferredCreatorTiers,
    profileStateLabel: "Active partner",
    trustChips,
    metrics: [
      {
        label: "Founded",
        value: profile.foundedYear ? String(profile.foundedYear) : base.metrics[0].value,
        detail: "Company age signals stability and campaign history depth.",
        icon: Building2,
        tone: "amber",
      },
      {
        label: "Team size",
        value: profile.companySize ?? base.metrics[1].value,
        detail: "Team size gives creators a sense of brand maturity and decision speed.",
        icon: Users2,
        tone: "cyan",
      },
      {
        label: "Headquarters",
        value: hq,
        detail: "Geographic base helps creators assess market and audience alignment.",
        icon: MapPin,
        tone: "emerald",
      },
      {
        label: "Operating in",
        value: `${(profile.operatingIn.length || base.operatingIn.length)} markets`,
        detail: "Operating regions shape audience relevance for creator matching.",
        icon: Globe2,
        tone: "violet",
      },
    ],
    targetingSignals,
    creatorReadiness,
  };
}
