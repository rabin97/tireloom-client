import {
  BadgeCheck,
  Camera,
  CircleDollarSign,
  Compass,
  Languages,
  Layers3,
  LucideIcon,
  MapPin,
  Mic,
  PenSquare,
  Video,
} from "lucide-react";

import { formatEnumLabel } from "@/features/auth/utils";
import type { CurrentUser } from "@/features/auth/types";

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
