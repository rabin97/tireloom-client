import {
  BadgeCheck,
  LucideIcon,
  Sparkles,
  Star,
  TrendingUp,
  Video,
} from "lucide-react";

import { formatEnumLabel } from "@/features/auth/utils";
import type { CurrentUser } from "@/features/auth/types";
import type {
  CreatorTier as StudioCreatorTier,
  ProfileNewData,
} from "@/features/profile-new/types";

export type MediaKitStat = {
  label: string;
  value: string;
  detail: string;
  icon: LucideIcon;
};

export type MediaKitAudienceRow = {
  label: string;
  value: string;
};

export type MediaKitRateCardRow = {
  label: string;
  detail: string;
  price: string;
};

export type MediaKitProofCase = {
  label: string;
  title: string;
  summary: string;
  result: string;
  tags: string[];
  coverUrl?: string;
};

export type MediaKitPrinciple = {
  title: string;
  body: string;
};

export type CreatorMediaKit = {
  username: string;
  displayName: string;
  firstName: string;
  lastName: string;
  initials: string;
  tagline: string;
  headline: string;
  introduction: string;
  aboutLead: string;
  aboutColumns: string[];
  location: string;
  primaryPlatform: string;
  availabilityLabel: string;
  responseTimeLabel: string;
  lastUpdatedLabel: string;
  portraitUrl?: string;
  tier: StudioCreatorTier;
  isVerified: boolean;
  trustChips: string[];
  focusAreas: string[];
  formats: string[];
  languages: string[];
  statBlocks: MediaKitStat[];
  audienceRows: MediaKitAudienceRow[];
  audienceFootnote: string;
  rateCard: MediaKitRateCardRow[];
  proofCases: MediaKitProofCase[];
  principles: MediaKitPrinciple[];
  closingNote: string;
};

const fallbackNiches = [
  ["B2B SaaS", "AI Tools", "Productivity"],
  ["Tech Education", "Developer Tools", "Startup Culture"],
  ["Personal Finance", "Career Growth", "Business"],
  ["Design Systems", "Web Products", "Creative Tools"],
  ["Commerce", "Founder Stories", "Operator Playbooks"],
  ["Marketing Strategy", "Analytics", "Content Systems"],
] as const;

const fallbackFormats = [
  ["YouTube Dedicated", "LinkedIn Longform", "Instagram Carousel"],
  ["Product Explainer", "Tutorial Video", "Founder Interview"],
  ["Reel Series", "Story Set", "Newsletter Feature"],
  ["Case Study Film", "Carousel Breakdown", "Email Send"],
  ["Podcast Read", "Short-form Cutdown", "Thought Piece"],
  ["Launch Story", "Live Session", "Community Post"],
] as const;

const fallbackLocations = [
  "Bengaluru, India",
  "Mumbai, India",
  "Delhi, India",
  "Singapore",
  "Dubai, UAE",
  "London, UK",
] as const;

const fallbackPlatforms = [
  "YouTube",
  "LinkedIn",
  "Instagram",
  "Podcast",
  "Newsletter",
  "Multi-platform",
] as const;

const fallbackAudienceTemplates = [
  ["Women, 22-34", "Women, 35-44", "Men, 22-34", "India", "North America", "Avg. engagement"],
  ["Founders, 25-34", "Operators, 35-44", "Students, 18-24", "India", "SEA / GCC", "Avg. saves"],
  ["Women, 25-34", "Men, 25-34", "Women, 35-44", "United States", "India", "Avg. completion"],
  ["Decision-makers, 28-40", "Creators, 22-34", "Teams, 30-45", "APAC", "Europe", "Avg. engagement"],
] as const;

const fallbackAudienceFootnotes = [
  "Audience mix is a prototype read until direct social sync lands.",
  "Audience distribution is illustrative in this product prototype.",
  "Geography and demographic slices are sample placeholders for the media-kit flow.",
] as const;

const fallbackPrincipleSeeds = [
  {
    title: "Research first",
    body: "Every campaign starts with product context, audience intent, and a clear reason this story belongs with this creator.",
  },
  {
    title: "Trust before hype",
    body: "The work is strongest when the audience can feel clarity, proof, and restraint instead of over-scripted selling.",
  },
  {
    title: "Clean handoffs",
    body: "Briefs, revisions, and final assets work best when expectations are named early and feedback stays focused.",
  },
  {
    title: "Long-game fit",
    body: "Repeat partnerships outperform one-off noise, so the page favors alignment and credibility over vanity metrics.",
  },
  {
    title: "Buyer clarity",
    body: "Formats, rates, timing, and working style should be visible enough for a brand team to move confidently.",
  },
  {
    title: "Post-mortem mindset",
    body: "Strong campaigns do not end at publishing; learnings, reporting, and next-step notes matter just as much.",
  },
] as const;

function hashString(value: string) {
  return value.split("").reduce((accumulator, character) => {
    return (accumulator * 31 + character.charCodeAt(0)) >>> 0;
  }, 17);
}

function pickFromSet<T>(items: readonly T[], hash: number, offset = 0) {
  return items[(hash + offset) % items.length];
}

function toTitleCaseUsername(username: string) {
  return username
    .split(/[._-]/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function splitDisplayName(displayName: string) {
  const parts = displayName.trim().split(/\s+/).filter(Boolean);

  if (parts.length === 0) {
    return {
      firstName: "Creator",
      lastName: "",
    };
  }

  if (parts.length === 1) {
    return {
      firstName: parts[0],
      lastName: "",
    };
  }

  return {
    firstName: parts.slice(0, -1).join(" "),
    lastName: parts.at(-1) ?? "",
  };
}

function buildInitials(displayName: string) {
  return displayName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

function parseNumberish(value?: string | number | null) {
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : undefined;
  }

  if (!value) {
    return undefined;
  }

  const parsed = Number(value.toString().replace(/[^\d.]/g, ""));
  return Number.isFinite(parsed) && parsed > 0 ? parsed : undefined;
}

function formatCompactValue(value: number) {
  if (value >= 1_000_000) {
    return `${(value / 1_000_000).toFixed(value >= 10_000_000 ? 1 : 2).replace(/\.0$/, "")}M`;
  }

  if (value >= 1_000) {
    return `${(value / 1_000).toFixed(value >= 100_000 ? 0 : 1).replace(/\.0$/, "")}k`;
  }

  return value.toString();
}

function formatCurrency(value: number, currency: string) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(value);
}

function toStudioTier(tier?: string | null): StudioCreatorTier {
  switch (tier) {
    case "NANO":
    case "MICRO":
    case "MID":
    case "MACRO":
    case "MEGA":
      return tier;
    default:
      return "MID";
  }
}

function dedupe(values: string[]) {
  return Array.from(new Set(values.map((value) => value.trim()).filter(Boolean)));
}

function buildStatBlocks(hash: number, primaryPlatform: string): MediaKitStat[] {
  const reach = 1_200_000 + (hash % 16) * 145_000;
  const primaryAudience = 110_000 + (hash % 18) * 8_500;
  const avgViews = 140_000 + (hash % 14) * 9_500;
  const engagement = (4.1 + (hash % 16) * 0.16).toFixed(1);
  const repeatBrands = 4 + (hash % 7);

  return [
    {
      label: "Estimated reach",
      value: formatCompactValue(reach),
      detail: "Cross-platform, public-facing audience",
      icon: TrendingUp,
    },
    {
      label: `${primaryPlatform} core`,
      value: formatCompactValue(primaryAudience),
      detail: "Primary publishing gravity",
      icon: Video,
    },
    {
      label: "Avg. views",
      value: formatCompactValue(avgViews),
      detail: "Typical campaign-era performance",
      icon: Sparkles,
    },
    {
      label: "Engagement",
      value: `${engagement}%`,
      detail: "Prototype engagement read",
      icon: Star,
    },
    {
      label: "Repeat partners",
      value: repeatBrands.toString(),
      detail: "Brands that returned for more",
      icon: BadgeCheck,
    },
  ];
}

function buildAudienceRows(hash: number): MediaKitAudienceRow[] {
  const template = pickFromSet(fallbackAudienceTemplates, hash);
  const base = [42, 19, 17, 58, 16];

  return [
    { label: template[0], value: `${base[0] - (hash % 5)}%` },
    { label: template[1], value: `${base[1] + (hash % 4)}%` },
    { label: template[2], value: `${base[2] + (hash % 5)}%` },
    { label: template[3], value: `${base[3] + (hash % 7)}%` },
    { label: template[4], value: `${base[4] + (hash % 4)}%` },
    { label: template[5], value: `${(4.4 + (hash % 12) * 0.13).toFixed(1)}%` },
  ];
}

function buildRateCard(
  formats: string[],
  primaryPlatform: string,
  minRate?: number,
  maxRate?: number,
  currency = "USD",
): MediaKitRateCardRow[] {
  const baseline = minRate ?? 5_000;
  const ceiling = maxRate ?? Math.max(Math.round(baseline * 2.4), baseline + 7_500);
  const midpoint = Math.round((baseline + ceiling) / 2);
  const secondaryFormat = formats[1] ?? "Carousel";
  const tertiaryFormat = formats[2] ?? "Story set";

  return [
    {
      label: `${primaryPlatform} dedicated`,
      detail: "Deep-dive placement or flagship brand story",
      price: formatCurrency(Math.max(Math.round(ceiling * 0.92), baseline), currency),
    },
    {
      label: secondaryFormat,
      detail: "Integrated segment or campaign-specific extension",
      price: formatCurrency(Math.max(Math.round(midpoint * 0.78), baseline), currency),
    },
    {
      label: tertiaryFormat,
      detail: "Support format for launch week or social echo",
      price: formatCurrency(Math.max(Math.round(midpoint * 0.54), Math.round(baseline * 0.7)), currency),
    },
    {
      label: "Bundle",
      detail: `${primaryPlatform} feature plus social amplification`,
      price: formatCurrency(Math.round(ceiling * 1.12), currency),
    },
  ];
}

function buildFallbackProofCases(
  hash: number,
  displayName: string,
  primaryPlatform: string,
  focusAreas: string[],
  formats: string[],
): MediaKitProofCase[] {
  const secondArea = focusAreas[1] ?? "Audience clarity";

  return [
    {
      label: "Selected work",
      title: `${focusAreas[0]} series that turned expertise into a buying surface`,
      summary:
        `${displayName} used ${primaryPlatform} to make a complex topic feel practical, trustworthy, and campaign-ready from the first frame.`,
      result: `${formatCompactValue(210_000 + (hash % 15) * 18_000)} reach across launch week`,
      tags: [focusAreas[0], formats[0] ?? primaryPlatform, "Dedicated"],
    },
    {
      label: "Campaign proof",
      title: `${secondArea} breakdown packaged for decision-makers, not just followers`,
      summary:
        `The creative translated product context into a format a brand team could circulate internally without losing the creator's voice.`,
      result: `${(3.4 + (hash % 11) * 0.2).toFixed(1)}% click-through`,
      tags: [formats[1] ?? "Carousel", "Education-first", "Operator clarity"],
    },
    {
      label: "Post-mortem",
      title: `A repeatable ${formats[2] ?? "social"} format that stayed useful after launch`,
      summary:
        `Reporting, commentary, and audience signals were captured cleanly so the work could become proof for the next partnership instead of a forgotten deliverable.`,
      result: `${3 + (hash % 6)} repeat conversations opened`,
      tags: ["Reporting loop", "Repeatability", primaryPlatform],
    },
  ];
}

function buildPrinciples(hash: number) {
  return [
    pickFromSet(fallbackPrincipleSeeds, hash),
    pickFromSet(fallbackPrincipleSeeds, hash, 2),
    pickFromSet(fallbackPrincipleSeeds, hash, 4),
  ];
}

function buildAboutColumns(
  displayName: string,
  primaryPlatform: string,
  focusAreas: string[],
) {
  return [
    `${displayName} treats every brief like a strategy document first and a deliverable second. The strongest campaigns begin when product truth, audience fit, and tone are aligned before production starts.`,
    `The public story is intentionally clear: ${primaryPlatform} is the main gravity, ${focusAreas[0]} is the sharpest buying angle, and long-term fit matters more than chasing one noisy post.`,
  ];
}

export function createFallbackCreatorMediaKit(rawUsername: string): CreatorMediaKit {
  const username = rawUsername.toLowerCase();
  const hash = hashString(username);
  const displayName = toTitleCaseUsername(username);
  const { firstName, lastName } = splitDisplayName(displayName);
  const focusAreas = [...pickFromSet(fallbackNiches, hash)];
  const formats = [...pickFromSet(fallbackFormats, hash, 1)];
  const primaryPlatform = pickFromSet(fallbackPlatforms, hash, 2);

  return {
    username,
    displayName,
    firstName,
    lastName,
    initials: buildInitials(displayName),
    tagline: `${focusAreas[0]} creator with ${primaryPlatform} gravity`,
    headline:
      "A public-facing media kit that turns audience trust, campaign proof, and commercial clarity into one story.",
    introduction:
      `${displayName} builds educational, commercially legible content for teams that want more than a follower-count screenshot. The media kit reads like a working surface: audience fit, proof, rate context, and collaboration style all stay visible.`,
    aboutLead:
      "I make media kits that answer the real buyer questions before the first call.",
    aboutColumns: buildAboutColumns(displayName, primaryPlatform, focusAreas),
    location: pickFromSet(fallbackLocations, hash, 3),
    primaryPlatform,
    availabilityLabel:
      hash % 2 === 0 ? "Selective openings for aligned campaigns" : "Available for high-fit launches",
    responseTimeLabel:
      hash % 3 === 0 ? "Replies within 2 business days" : "Fast async feedback during live campaigns",
    lastUpdatedLabel: "Prototype media kit",
    tier: "MID",
    isVerified: true,
    portraitUrl: undefined,
    trustChips: [
      "Media kit ready",
      "Research-led briefs",
      "Operator-friendly",
      "Post-campaign reporting",
    ],
    focusAreas,
    formats,
    languages: hash % 2 === 0 ? ["English", "Hindi"] : ["English", "Bengali"],
    statBlocks: buildStatBlocks(hash, primaryPlatform),
    audienceRows: buildAudienceRows(hash),
    audienceFootnote: pickFromSet(fallbackAudienceFootnotes, hash),
    rateCard: buildRateCard(formats, primaryPlatform, 5_000 + (hash % 6) * 1_200, 12_000 + (hash % 6) * 2_400, "USD"),
    proofCases: buildFallbackProofCases(hash, displayName, primaryPlatform, focusAreas, formats),
    principles: buildPrinciples(hash),
    closingNote:
      "If the audience fit is strong and the product can stand up to scrutiny, this media kit is designed to help both sides move quickly without losing clarity.",
  };
}

export function mapCurrentUserToCreatorMediaKit(
  user: CurrentUser,
  data: ProfileNewData,
): CreatorMediaKit | null {
  if (user.systemRole !== "CREATOR" || !user.creatorProfile) {
    return null;
  }

  const base = createFallbackCreatorMediaKit(user.username);
  const profile = user.creatorProfile;
  const displayName = `${user.firstName} ${user.lastName}`.trim() || base.displayName;
  const { firstName, lastName } = splitDisplayName(displayName);
  const location =
    data.hero.location ||
    [profile.city, profile.state, profile.country].filter(Boolean).join(", ") ||
    base.location;
  const primaryPlatform = profile.primaryPlatform
    ? formatEnumLabel(profile.primaryPlatform)
    : base.primaryPlatform;
  const focusAreas = data.context.niches.length
    ? data.context.niches
    : profile.niches.length
      ? profile.niches.map(formatEnumLabel)
      : base.focusAreas;
  const formats = data.context.formats.length
    ? data.context.formats
    : profile.contentTypes.length
      ? profile.contentTypes.map(formatEnumLabel)
      : base.formats;
  const languages = data.hero.languages.length
    ? data.hero.languages
    : profile.languages.length
      ? profile.languages
      : base.languages;
  const minRate =
    parseNumberish(data.context.rateMin) ?? parseNumberish(profile.minRate);
  const maxRate =
    parseNumberish(data.context.rateMax) ?? parseNumberish(profile.maxRate);
  const currency = data.context.currency || profile.currency || "USD";

  return {
    ...base,
    username: user.username,
    displayName,
    firstName,
    lastName,
    initials: buildInitials(displayName),
    tagline: data.hero.tagline || base.tagline,
    headline: data.hero.headline || profile.headline || base.headline,
    introduction: data.hero.bio || profile.bio || base.introduction,
    aboutLead:
      data.hero.availabilityNote ||
      "This media kit is built to help brands and creator teams understand fit quickly without flattening the work into a one-line bio.",
    aboutColumns: buildAboutColumns(displayName, primaryPlatform, focusAreas),
    location,
    primaryPlatform,
    availabilityLabel:
      data.hero.availability === "open"
        ? "Open for the right partnerships"
        : data.hero.availability === "selective"
          ? "Selective, high-fit collaborations"
          : "Current schedule is limited",
    responseTimeLabel:
      data.context.preferredDuration ||
      (profile.isOpenToWork
        ? "Replies within 2 business days"
        : "Best for planned partnerships"),
    lastUpdatedLabel: "Live from profile studio",
    portraitUrl: data.hero.avatarUrl || undefined,
    tier: toStudioTier(profile.careerTier ?? data.hero.tier),
    isVerified: data.hero.isVerified,
    trustChips: dedupe([
      ...data.hero.trustChips,
      primaryPlatform === "Multi-platform" ? "Cross-platform" : `${primaryPlatform}-first`,
      focusAreas[0] ?? "",
      focusAreas[1] ?? "",
      profile.isOpenToWork ? "Open to work" : "Selective availability",
    ]).slice(0, 6),
    focusAreas,
    formats,
    languages,
    statBlocks: buildStatBlocks(hashString(user.username), primaryPlatform),
    audienceRows: buildAudienceRows(hashString(user.username)),
    audienceFootnote:
      "Audience analytics are shown as a product-ready preview until direct platform sync is connected.",
    rateCard: buildRateCard(formats, primaryPlatform, minRate, maxRate, currency),
    proofCases: data.proofItems.length
      ? data.proofItems.slice(0, 3).map((item) => ({
          label: item.client || item.platform,
          title: item.title,
          summary: item.summary,
          result: item.result,
          tags: item.tags.length ? item.tags : [item.platform, "Creator proof"],
          coverUrl: item.coverUrl || undefined,
        }))
      : base.proofCases,
    principles: [
      {
        title: "Working style",
        body:
          data.context.workStyle ||
          "Clear strategy, room for voice, and measured revisions keep the work strongest.",
      },
      {
        title: "Preferred duration",
        body:
          data.context.preferredDuration ||
          "The best outcomes usually come from multi-touch partnerships rather than one-off placements.",
      },
      {
        title: "Exclusivity",
        body:
          data.context.exclusivity ||
          "Category lockouts are possible when the partnership logic makes sense for both sides.",
      },
    ],
    closingNote:
      "This page is meant to make the working relationship legible: what the audience looks like, how the creator prefers to collaborate, and where the strongest campaign fit lives.",
  };
}
