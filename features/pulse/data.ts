import type { LucideIcon } from "lucide-react";
import {
  BadgeCheck,
  BellRing,
  BriefcaseBusiness,
  CalendarClock,
  Compass,
  FileCheck2,
  HandCoins,
  HeartHandshake,
  LayoutGrid,
  MessageSquareQuote,
  Radar,
  ShieldCheck,
  Sparkles,
  Star,
  Telescope,
  TrendingUp,
  UserRoundCheck,
  Waves,
} from "lucide-react";

import type { CurrentUser, SystemRole } from "@/features/auth/types";

export const pulseModes = [
  {
    value: "FOR_YOU",
    label: "For You",
    description: "Blend trust, opportunities, and collaboration signals.",
  },
  {
    value: "PULSE",
    label: "Pulse",
    description: "Identity momentum, proof, and network movement.",
  },
  {
    value: "OPPORTUNITIES",
    label: "Opportunities",
    description: "Invites, deal steps, and campaign-fit moments.",
  },
  {
    value: "PROOF",
    label: "Proof",
    description: "Reviews, metrics, badges, and trust-layer wins.",
  },
  {
    value: "FOLLOWING",
    label: "Following",
    description: "Signals from the people, brands, and teams you track.",
  },
] as const;

export type PulseMode = (typeof pulseModes)[number]["value"];

export type PulseCard = {
  id: string;
  eyebrow: string;
  title: string;
  body: string;
  metric?: string;
  chips: string[];
  kind: "trust" | "opportunity" | "proof" | "following";
  span: "hero" | "wide" | "standard" | "tall" | "compact";
  tone: "cyan" | "emerald" | "amber" | "violet" | "rose";
  icon: LucideIcon;
  modes: PulseMode[];
};

type PulseStat = {
  label: string;
  value: string;
};

type PulseSignal = {
  label: string;
  value: string;
};

type PulseComposerAction = {
  label: string;
  hint: string;
  icon: LucideIcon;
};

export type PulseTrendingItem = {
  id: string;
  label: string;
  category: string;
  tone: "cyan" | "emerald" | "amber" | "violet" | "rose";
  signal: string;
  hot: boolean;
  icon: LucideIcon;
};

export type PulseGrowthTask = {
  id: string;
  title: string;
  description: string;
  cta: string;
  progress: number; // 0–100; 100 = completed
  icon: LucideIcon;
};

export type PulseSuggestion = {
  id: string;
  name: string;
  role: SystemRole;
  tagline: string;
  tone: "cyan" | "emerald" | "amber" | "violet" | "rose";
  mutualCount: number;
};

export type PulseExperience = {
  title: string;
  description: string;
  kicker: string;
  identityLabel: string;
  supportLabel: string;
  roleAccent: string;
  stats: PulseStat[];
  radarTitle: string;
  radarSummary: string;
  radarSignals: PulseSignal[];
  composerTitle: string;
  composerDescription: string;
  composerActions: PulseComposerAction[];
  cards: PulseCard[];
  trending: PulseTrendingItem[];
  growthTasks: PulseGrowthTask[];
  suggestions: PulseSuggestion[];
};

function getRoleDisplay(role: SystemRole) {
  if (role === "CREATOR") {
    return "Creator";
  }

  if (role === "BRAND") {
    return "Brand";
  }

  return "Agency";
}

function getIdentityLabel(user: CurrentUser) {
  if (user.systemRole === "CREATOR") {
    return user.creatorProfile?.headline || `${user.firstName} ${user.lastName}`;
  }

  if (user.systemRole === "BRAND") {
    return (
      user.brandProfile?.companyName ||
      user.ownedWorkspaces?.[0]?.name ||
      `${user.firstName} ${user.lastName}`
    );
  }

  return (
    user.agencyProfile?.agencyName ||
    user.ownedWorkspaces?.[0]?.name ||
    `${user.firstName} ${user.lastName}`
  );
}

function getSupportLabel(user: CurrentUser) {
  if (user.systemRole === "CREATOR") {
    return user.creatorProfile?.tagline || `@${user.username}`;
  }

  if (user.systemRole === "BRAND") {
    return (
      user.brandProfile?.tagline ||
      user.ownedWorkspaces?.[0]?.slug ||
      `${getRoleDisplay(user.systemRole)} workspace`
    );
  }

  return (
    user.agencyProfile?.tagline ||
    user.ownedWorkspaces?.[0]?.slug ||
    `${getRoleDisplay(user.systemRole)} workspace`
  );
}

function buildCreatorExperience(user: CurrentUser): PulseExperience {
  const headline = getIdentityLabel(user);

  return {
    title: "Your creator identity is live. Now let the market feel the momentum.",
    description:
      "Pulse turns profile depth, media-kit movement, verified proof, and invite flow into one professional surface. It feels more like a living network plaza than a boxed social timeline.",
    kicker: "Creator pulse",
    identityLabel: headline,
    supportLabel: getSupportLabel(user),
    roleAccent: "from-cyan-300/30 via-sky-400/14 to-emerald-300/20",
    stats: [
      { label: "Trust layer", value: "Badges, reviews, and profile strength" },
      { label: "Opportunity fit", value: "Invites, tier match, and media-kit reach" },
      { label: "Network proof", value: "Followers, views, and collaboration signals" },
    ],
    radarTitle: "Today in your orbit",
    radarSummary:
      "The strongest motion comes from proof-of-work and identity signals, not generic posting pressure.",
    radarSignals: [
      { label: "Profile strength", value: "Rising into trusted-tier visibility" },
      { label: "Invite pressure", value: "3 campaigns align with your primary niches" },
      { label: "Proof velocity", value: "Reviews and kit views are your biggest lifts" },
    ],
    composerTitle: "Share a signal, not noise.",
    composerDescription:
      "The composer should help creators publish proof, availability, and expertise instead of asking a generic social prompt.",
    composerActions: [
      { label: "Share insight", hint: "Publish a point of view or educational thread.", icon: Sparkles },
      { label: "Share proof of work", hint: "Show a portfolio drop, result, or client win.", icon: BadgeCheck },
      { label: "Announce availability", hint: "Let brands know you are open for campaigns.", icon: CalendarClock },
      { label: "Update media kit", hint: "Refresh the offer sheet that buyers actually inspect.", icon: FileCheck2 },
    ],
    cards: [
      {
        id: "creator-1",
        eyebrow: "Trust motion",
        title: "A new endorsement lifted your profile into stronger shortlist territory.",
        body: "Endorsements, reviews, and verified socials should compound together so discovery feels earned, not random.",
        metric: "+12% shortlist probability",
        chips: ["Endorsements", "Reviews", "Trusted signals"],
        kind: "trust",
        span: "hero",
        tone: "cyan",
        icon: ShieldCheck,
        modes: ["FOR_YOU", "PULSE", "PROOF"],
      },
      {
        id: "creator-2",
        eyebrow: "Invite flow",
        title: "A sustainable fashion brief is looking for creators with editorial proof.",
        body: "This is the kind of opportunity card Pulse can surface before the user even opens the campaigns module.",
        metric: "High niche match",
        chips: ["Campaign invite", "Fashion", "Editorial fit"],
        kind: "opportunity",
        span: "tall",
        tone: "amber",
        icon: BriefcaseBusiness,
        modes: ["FOR_YOU", "OPPORTUNITIES"],
      },
      {
        id: "creator-3",
        eyebrow: "Media-kit signal",
        title: "Your kit is being revisited by repeat buyers.",
        body: "Media-kit movement is one of the cleanest trust cues in an identity-first creator product.",
        metric: "24 views this week",
        chips: ["Media kit", "Buyer intent", "Repeat views"],
        kind: "proof",
        span: "standard",
        tone: "emerald",
        icon: LayoutGrid,
        modes: ["FOR_YOU", "PULSE", "PROOF"],
      },
      {
        id: "creator-4",
        eyebrow: "Following",
        title: "Founders and brand leads in your niche are saving creators with clearer proof blocks.",
        body: "Following mode can feel like a selective observation layer, not a noisy social graph.",
        metric: "Trend signal",
        chips: ["Following", "Benchmarks", "Positioning"],
        kind: "following",
        span: "compact",
        tone: "violet",
        icon: Compass,
        modes: ["FOR_YOU", "FOLLOWING", "PULSE"],
      },
      {
        id: "creator-5",
        eyebrow: "Proof layer",
        title: "A review just turned one completed deal into public trust capital.",
        body: "What happened in a deal room should strengthen discovery, not disappear into operations history.",
        metric: "4.9 average rating",
        chips: ["Reviews", "Deal proof", "Trust loop"],
        kind: "proof",
        span: "wide",
        tone: "rose",
        icon: MessageSquareQuote,
        modes: ["FOR_YOU", "PROOF"],
      },
      {
        id: "creator-6",
        eyebrow: "Audience pulse",
        title: "Your strongest geography is now matching more brand briefs.",
        body: "Audience-demographic data should change how opportunities find the creator, not just sit inside analytics.",
        metric: "India + UAE fit",
        chips: ["Audience geo", "Campaign fit", "Primary market"],
        kind: "opportunity",
        span: "standard",
        tone: "amber",
        icon: Radar,
        modes: ["FOR_YOU", "OPPORTUNITIES", "PULSE"],
      },
    ],
    trending: [
      { id: "t-c-1", label: "Short-form proof videos", category: "Content format", tone: "cyan", signal: "63 creators publishing", hot: true, icon: TrendingUp },
      { id: "t-c-2", label: "Media kit benchmarks", category: "Proof layer", tone: "emerald", signal: "Engagement up 38%", hot: true, icon: LayoutGrid },
      { id: "t-c-3", label: "Brand brief season", category: "Opportunities", tone: "amber", signal: "12 new briefs this week", hot: false, icon: BriefcaseBusiness },
      { id: "t-c-4", label: "Creator tier visibility", category: "Discovery", tone: "violet", signal: "Shortlist rates rising", hot: true, icon: Radar },
      { id: "t-c-5", label: "UGC × editorial blend", category: "Creative style", tone: "rose", signal: "Top format this quarter", hot: false, icon: Sparkles },
    ],
    growthTasks: [
      { id: "g-c-1", title: "Complete your media kit", description: "Buyers inspect the kit before every shortlist decision.", cta: "Finish media kit", progress: 65, icon: FileCheck2 },
      { id: "g-c-2", title: "Collect your first brand review", description: "One verified review lifts profile trust significantly.", cta: "Request a review", progress: 0, icon: Star },
      { id: "g-c-3", title: "Add 3 portfolio samples", description: "Proof samples turn interest into shortlist placement.", cta: "Upload samples", progress: 33, icon: LayoutGrid },
      { id: "g-c-4", title: "Verify a social platform", description: "Verified accounts get priority in brand discovery.", cta: "Already done", progress: 100, icon: BadgeCheck },
    ],
    suggestions: [
      { id: "s-c-1", name: "Luma Skin Co.", role: "BRAND", tagline: "Beauty brand pairing product education with creator-native UGC", tone: "amber", mutualCount: 2 },
      { id: "s-c-2", name: "Signal Deck Studio", role: "AGENCY", tagline: "Creator pods, launch strategy, and multi-market campaign ops", tone: "violet", mutualCount: 1 },
      { id: "s-c-3", name: "Aisha Rao", role: "CREATOR", tagline: "Lifestyle-tech creator building proof-first content on Instagram", tone: "rose", mutualCount: 4 },
    ],
  };
}

function buildBrandExperience(user: CurrentUser): PulseExperience {
  return {
    title: "Run creator programs from a live operating surface, not a crowded admin board.",
    description:
      "Pulse gives the brand team a panoramic view of creator fit, shortlist movement, review-backed proof, and execution friction without collapsing the product into dashboard sidebars.",
    kicker: "Brand pulse",
    identityLabel: getIdentityLabel(user),
    supportLabel: getSupportLabel(user),
    roleAccent: "from-amber-300/28 via-orange-300/16 to-cyan-300/16",
    stats: [
      { label: "Creator fit", value: "Tiering, niches, audience, and proof in one stream" },
      { label: "Campaign health", value: "Approvals, milestones, and risk movement" },
      { label: "Team context", value: "Workspace-aware ops with clear ownership" },
    ],
    radarTitle: "Program radar",
    radarSummary:
      "The highest-leverage view for brands is not content volume. It is fit, trust, and execution confidence moving together.",
    radarSignals: [
      { label: "Shortlist movement", value: "6 creators crossed fit threshold this week" },
      { label: "Approval bottleneck", value: "One deal is waiting on final sign-off" },
      { label: "Proof gap", value: "UGC creators with stronger review density are converting faster" },
    ],
    composerTitle: "Publish intent, not generic status updates.",
    composerDescription:
      "Brand-side creation should announce opportunities, campaign context, and proof of partnership quality.",
    composerActions: [
      { label: "Post campaign brief", hint: "Share the next creator opportunity with context.", icon: BriefcaseBusiness },
      { label: "Share brand proof", hint: "Publish what a great collaboration looks like.", icon: BadgeCheck },
      { label: "Announce hiring lane", hint: "Signal who you want to work with next.", icon: Telescope },
      { label: "Publish results", hint: "Turn metrics into public trust for future creators.", icon: TrendingUp },
    ],
    cards: [
      {
        id: "brand-1",
        eyebrow: "Creator fit",
        title: "A high-signal shortlist is forming around creators with proof-rich profiles.",
        body: "Brand discovery should pull from tiers, reviews, verified metrics, and deliverable reliability, not follower count alone.",
        metric: "6 shortlisted today",
        chips: ["Shortlist", "Tier match", "Proof density"],
        kind: "opportunity",
        span: "hero",
        tone: "amber",
        icon: UserRoundCheck,
        modes: ["FOR_YOU", "OPPORTUNITIES", "PULSE"],
      },
      {
        id: "brand-2",
        eyebrow: "Campaign pulse",
        title: "One campaign is nearing launch, but approvals are lagging on the final deliverable.",
        body: "This is the kind of card that keeps the feed operational without turning it into a spreadsheet.",
        metric: "1 approval pending",
        chips: ["Campaign health", "Approvals", "Launch risk"],
        kind: "opportunity",
        span: "tall",
        tone: "rose",
        icon: CalendarClock,
        modes: ["FOR_YOU", "OPPORTUNITIES"],
      },
      {
        id: "brand-3",
        eyebrow: "Proof block",
        title: "Published reports are now feeding better creator response rates.",
        body: "Brands with visible results and clean review trails should look more attractive to serious creators.",
        metric: "+19% response lift",
        chips: ["Reports", "Trust layer", "Creator response"],
        kind: "proof",
        span: "standard",
        tone: "emerald",
        icon: TrendingUp,
        modes: ["FOR_YOU", "PROOF"],
      },
      {
        id: "brand-4",
        eyebrow: "Team context",
        title: "Your workspace operators are handing off campaign states without losing decision context.",
        body: "Workspaces matter because creator programs are team sport operations, not single-user dashboards.",
        metric: "4 active operators",
        chips: ["Workspace", "Roles", "Operator visibility"],
        kind: "trust",
        span: "compact",
        tone: "violet",
        icon: HeartHandshake,
        modes: ["FOR_YOU", "PULSE", "FOLLOWING"],
      },
      {
        id: "brand-5",
        eyebrow: "Relationship proof",
        title: "A creator just highlighted your approval flow as unusually clear and fast.",
        body: "Great buyer behavior should become part of the brand’s trust layer, not stay hidden in private messages.",
        metric: "Review-ready moment",
        chips: ["Review loop", "Brand trust", "Relationship quality"],
        kind: "proof",
        span: "wide",
        tone: "cyan",
        icon: MessageSquareQuote,
        modes: ["FOR_YOU", "PROOF", "PULSE"],
      },
      {
        id: "brand-6",
        eyebrow: "Following",
        title: "Brands in adjacent categories are increasing spend on creators with deeper profile infrastructure.",
        body: "The feed should help teams read the market, not only read their own tasks.",
        metric: "Benchmark shift",
        chips: ["Following", "Market read", "Benchmarking"],
        kind: "following",
        span: "standard",
        tone: "amber",
        icon: Compass,
        modes: ["FOR_YOU", "FOLLOWING"],
      },
    ],
    trending: [
      { id: "t-b-1", label: "UGC outperforming produced", category: "ROI signals", tone: "amber", signal: "2.3× higher engagement", hot: true, icon: TrendingUp },
      { id: "t-b-2", label: "Creator review density", category: "Trust signals", tone: "emerald", signal: "Proof-rich creators converting faster", hot: true, icon: ShieldCheck },
      { id: "t-b-3", label: "Micro-creator campaigns", category: "Campaign strategy", tone: "cyan", signal: "Lower cost, higher fit rate", hot: true, icon: Radar },
      { id: "t-b-4", label: "Niche audience targeting", category: "Reach", tone: "violet", signal: "Depth over breadth trending", hot: false, icon: Compass },
      { id: "t-b-5", label: "Long-form partnerships", category: "Deals", tone: "rose", signal: "Renewal rates up 21%", hot: false, icon: HeartHandshake },
    ],
    growthTasks: [
      { id: "g-b-1", title: "Post your first campaign brief", description: "Briefs attract quality creator interest faster than cold outreach.", cta: "Post a brief", progress: 0, icon: BriefcaseBusiness },
      { id: "g-b-2", title: "Build a creator shortlist", description: "Shortlisting signals serious intent and accelerates deals.", cta: "Browse creators", progress: 40, icon: UserRoundCheck },
      { id: "g-b-3", title: "Complete your brand story", description: "Creators read your brand profile before every collaboration.", cta: "Edit brand profile", progress: 70, icon: Star },
      { id: "g-b-4", title: "Set collaboration preferences", description: "Preferences help route the right creators to your briefs.", cta: "Already done", progress: 100, icon: ShieldCheck },
    ],
    suggestions: [
      { id: "s-b-1", name: "Aryan Shah", role: "CREATOR", tagline: "Finance-first creator building trust in the SaaS and fintech space", tone: "cyan", mutualCount: 3 },
      { id: "s-b-2", name: "Common Orbit", role: "AGENCY", tagline: "Agency teams packaging creators into client-ready lineups", tone: "violet", mutualCount: 2 },
      { id: "s-b-3", name: "Mira Patel", role: "CREATOR", tagline: "Health and wellness creator with proven brand partnership track record", tone: "rose", mutualCount: 5 },
    ],
  };
}

function buildAgencyExperience(user: CurrentUser): PulseExperience {
  return {
    title: "See the whole network move: creators, clients, and ops pressure in one field of view.",
    description:
      "For agencies, Pulse should feel like an open command surface where roster trust, client-side motion, and execution risk are visible without boxing the team into left and right rails.",
    kicker: "Agency pulse",
    identityLabel: getIdentityLabel(user),
    supportLabel: getSupportLabel(user),
    roleAccent: "from-violet-300/26 via-fuchsia-300/18 to-cyan-300/14",
    stats: [
      { label: "Roster motion", value: "Talent proof, availability, and invite heat" },
      { label: "Client movement", value: "Briefs, renewals, and service opportunity" },
      { label: "Execution clarity", value: "Deals, approvals, and handoff visibility" },
    ],
    radarTitle: "Agency field view",
    radarSummary:
      "Agencies need a blended surface. It should read like a relationship network, not just a task tracker.",
    radarSignals: [
      { label: "Roster availability", value: "3 trusted creators are open for new work" },
      { label: "Client pressure", value: "One brand needs reporting support this week" },
      { label: "Service signal", value: "UGC + analytics retainers are gaining demand" },
    ],
    composerTitle: "Publish positioning that moves both sides of the marketplace.",
    composerDescription:
      "Agency creation should help frame expertise, available talent pods, and the quality of execution the team is known for.",
    composerActions: [
      { label: "Show creator pod", hint: "Present a curated talent group for a vertical.", icon: Waves },
      { label: "Publish service proof", hint: "Turn delivery wins into trust for both creators and brands.", icon: ShieldCheck },
      { label: "Announce client brief", hint: "Signal roster-fit opportunities quickly.", icon: BriefcaseBusiness },
      { label: "Share playbook", hint: "Publish strategy insights that attract the right partners.", icon: Sparkles },
    ],
    cards: [
      {
        id: "agency-1",
        eyebrow: "Roster momentum",
        title: "Your strongest creator pod is gaining trust because proof is stacking, not just views.",
        body: "Agencies win when they can present identity quality and execution reliability together.",
        metric: "5 creators in strong-fit pod",
        chips: ["Roster", "Trust layer", "Pod view"],
        kind: "trust",
        span: "hero",
        tone: "violet",
        icon: Waves,
        modes: ["FOR_YOU", "PULSE"],
      },
      {
        id: "agency-2",
        eyebrow: "Client signal",
        title: "A retained brand needs a sharper shortlist for an upcoming product launch.",
        body: "This is where opportunity and service delivery meet, and why agency pulse cannot feel like a normal social feed.",
        metric: "Launch brief incoming",
        chips: ["Client request", "Shortlist", "Launch support"],
        kind: "opportunity",
        span: "tall",
        tone: "amber",
        icon: Telescope,
        modes: ["FOR_YOU", "OPPORTUNITIES"],
      },
      {
        id: "agency-3",
        eyebrow: "Proof density",
        title: "Creators represented by your pod are converting faster after review-backed deals.",
        body: "The agency should benefit when trust compounds across the talent it helps manage.",
        metric: "+15% close rate",
        chips: ["Reviews", "Deal proof", "Roster lift"],
        kind: "proof",
        span: "standard",
        tone: "emerald",
        icon: Star,
        modes: ["FOR_YOU", "PROOF", "PULSE"],
      },
      {
        id: "agency-4",
        eyebrow: "Ops handoff",
        title: "Your workspace is keeping brand, talent, and delivery conversations in one place.",
        body: "Messaging and roles are part of the product backbone, so this card makes the operational layer feel alive.",
        metric: "9 open threads",
        chips: ["Workspace", "Messaging", "Shared visibility"],
        kind: "trust",
        span: "compact",
        tone: "cyan",
        icon: BellRing,
        modes: ["FOR_YOU", "PULSE", "FOLLOWING"],
      },
      {
        id: "agency-5",
        eyebrow: "Relationship proof",
        title: "A brand renewed because the agency pod cut revision friction in half.",
        body: "Proof in Tierloom should capture operational excellence, not only public-facing audience numbers.",
        metric: "Renewal likely",
        chips: ["Revisions", "Renewal", "Client trust"],
        kind: "proof",
        span: "wide",
        tone: "rose",
        icon: HandCoins,
        modes: ["FOR_YOU", "PROOF"],
      },
      {
        id: "agency-6",
        eyebrow: "Following",
        title: "Other agencies are packaging creators into tighter vertical pods with clearer proof blocks.",
        body: "Following mode helps teams read market structure and sharpen how they present the roster.",
        metric: "Market shift",
        chips: ["Following", "Pod strategy", "Competitive read"],
        kind: "following",
        span: "standard",
        tone: "violet",
        icon: Compass,
        modes: ["FOR_YOU", "FOLLOWING"],
      },
    ],
    trending: [
      { id: "t-a-1", label: "Roster quality over size", category: "Agency positioning", tone: "violet", signal: "Clients prefer curated pods", hot: true, icon: Waves },
      { id: "t-a-2", label: "Creator pod bundles", category: "Packaging", tone: "cyan", signal: "3× faster brief matching", hot: true, icon: HeartHandshake },
      { id: "t-a-3", label: "Performance retainers", category: "Revenue model", tone: "amber", signal: "Growing demand from brands", hot: true, icon: TrendingUp },
      { id: "t-a-4", label: "Vertical specialization", category: "Strategy", tone: "emerald", signal: "Niche agencies closing faster", hot: false, icon: Radar },
      { id: "t-a-5", label: "Agency proof publishing", category: "Trust layer", tone: "rose", signal: "Proof blocks build brand trust", hot: false, icon: ShieldCheck },
    ],
    growthTasks: [
      { id: "g-a-1", title: "Add 3 creators to your roster", description: "A visible roster proves your talent pool to incoming brands.", cta: "Add creators", progress: 33, icon: Waves },
      { id: "g-a-2", title: "Complete your agency profile", description: "Full profiles get 4× more brand contact requests.", cta: "Complete profile", progress: 80, icon: BadgeCheck },
      { id: "g-a-3", title: "Post your first client brief", description: "Briefs build momentum on both sides of the marketplace.", cta: "Post a brief", progress: 0, icon: BriefcaseBusiness },
      { id: "g-a-4", title: "Publish a service package", description: "Packages turn casual interest into structured conversations.", cta: "Already done", progress: 100, icon: Sparkles },
    ],
    suggestions: [
      { id: "s-a-1", name: "Tara Builds", role: "CREATOR", tagline: "Product-builder creator bridging SaaS and content strategy", tone: "cyan", mutualCount: 6 },
      { id: "s-a-2", name: "Northlane Labs", role: "BRAND", tagline: "Fintech brand building trust-first creator programs", tone: "amber", mutualCount: 2 },
      { id: "s-a-3", name: "Dev Mint", role: "CREATOR", tagline: "Developer-to-creator with a track record in technical education content", tone: "emerald", mutualCount: 3 },
    ],
  };
}

export function buildPulseExperience(user: CurrentUser): PulseExperience {
  if (user.systemRole === "BRAND") {
    return buildBrandExperience(user);
  }

  if (user.systemRole === "AGENCY") {
    return buildAgencyExperience(user);
  }

  return buildCreatorExperience(user);
}
