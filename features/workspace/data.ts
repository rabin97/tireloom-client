import type { LucideIcon } from "lucide-react";
import {
  BadgeCheck,
  BellRing,
  BriefcaseBusiness,
  CalendarClock,
  CircleDollarSign,
  Compass,
  FileCheck2,
  Gauge,
  HandCoins,
  Handshake,
  LayoutGrid,
  MessageSquareQuote,
  Radar,
  ShieldCheck,
  Star,
  Telescope,
  TrendingUp,
  UserRoundCheck,
  UsersRound,
  Waves,
} from "lucide-react";

import type { CurrentUser } from "@/features/auth/types";
import {
  formatEnumLabel,
  getWorkspaceContext,
} from "@/features/auth/utils";

export const workspaceModes = [
  {
    value: "OVERVIEW",
    label: "Overview",
    description: "See the whole operating surface in one pass.",
  },
  {
    value: "OPERATIONS",
    label: "Operations",
    description: "Deadlines, handoffs, approvals, and next actions.",
  },
  {
    value: "TEAM",
    label: "Team",
    description: "Role context, ownership, and collaboration posture.",
  },
  {
    value: "SIGNALS",
    label: "Signals",
    description: "Trust, positioning, proof, and commercial cues.",
  },
] as const;

export type WorkspaceMode = (typeof workspaceModes)[number]["value"];

type Tone = "cyan" | "amber" | "emerald" | "violet" | "rose";

export type WorkspaceStat = {
  label: string;
  value: string;
  detail: string;
  icon: LucideIcon;
};

export type WorkspaceSignal = {
  label: string;
  value: string;
};

export type WorkspaceAction = {
  label: string;
  description: string;
  icon: LucideIcon;
};

export type WorkspaceCard = {
  id: string;
  title: string;
  summary: string;
  chips: string[];
  metricLabel: string;
  metricValue: string;
  tone: Tone;
  icon: LucideIcon;
  modes: WorkspaceMode[];
};

export type WorkspaceLane = {
  id: string;
  label: string;
  description: string;
  cards: WorkspaceCard[];
};

export type WorkspaceActor = {
  title: string;
  subtitle: string;
  summary: string;
  tone: Tone;
};

export type WorkspaceInsight = {
  label: string;
  value: string;
  detail: string;
};

export type WorkspaceExperience = {
  kicker: string;
  title: string;
  description: string;
  roleLabel: string;
  identityLabel: string;
  supportLabel: string;
  roleAccent: string;
  contextChips: string[];
  stats: WorkspaceStat[];
  radarTitle: string;
  radarSummary: string;
  radarSignals: WorkspaceSignal[];
  actions: WorkspaceAction[];
  lanes: WorkspaceLane[];
  actorsTitle: string;
  actorsDescription: string;
  actors: WorkspaceActor[];
  insights: WorkspaceInsight[];
};

function formatMoney(value: number, currency = "INR") {
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(value);
  } catch {
    return `${currency} ${new Intl.NumberFormat("en-US").format(value)}`;
  }
}

function formatRateRange(user: CurrentUser) {
  const min = user.creatorProfile?.minRate;
  const max = user.creatorProfile?.maxRate;
  const currency = user.creatorProfile?.currency ?? "INR";

  if (min && max) {
    return `${formatMoney(min, currency)} - ${formatMoney(max, currency)}`;
  }

  if (min) {
    return `Starts at ${formatMoney(min, currency)}`;
  }

  if (max) {
    return `Up to ${formatMoney(max, currency)}`;
  }

  return "Custom pricing";
}

function creatorExperience(user: CurrentUser): WorkspaceExperience {
  const workspace = getWorkspaceContext(user);
  const displayName = `${user.firstName} ${user.lastName}`;
  const headline =
    user.creatorProfile?.headline ||
    `${displayName} creator workspace`;
  const tagline =
    user.creatorProfile?.tagline || `@${user.username}`;
  const niches =
    user.creatorProfile?.niches?.slice(0, 2).map(formatEnumLabel) ?? [
      "Education",
      "SaaS",
    ];
  const formats =
    user.creatorProfile?.contentTypes?.slice(0, 2).map(formatEnumLabel) ?? [
      "Reel",
      "Carousel",
    ];
  const platform = user.creatorProfile?.primaryPlatform
    ? formatEnumLabel(user.creatorProfile.primaryPlatform)
    : "Instagram";
  const rateLabel = formatRateRange(user);
  const availability = user.creatorProfile?.isOpenToWork
    ? "Open for campaigns"
    : "Selective openings";

  return {
    kicker: "Creator workspace",
    title: "Run your creator business from one clear operating cockpit.",
    description:
      "This personal workspace keeps profile quality, opportunity replies, delivery pressure, and proof-building connected. It is a solo operator surface, not fake enterprise chrome.",
    roleLabel: "Solo creator ops",
    identityLabel: headline,
    supportLabel: tagline,
    roleAccent: "from-cyan-300/28 via-sky-300/16 to-emerald-300/14",
    contextChips: [workspace.name, `${niches[0]} x ${platform}`, availability],
    stats: [
      {
        label: "Offer lane",
        value: `${niches[0]} x ${formats[0]}`,
        detail: "The strongest work comes when niche and format read clearly together.",
        icon: Compass,
      },
      {
        label: "Commercial signal",
        value: rateLabel,
        detail: "Pricing posture should feel clear enough to reduce negotiation friction.",
        icon: CircleDollarSign,
      },
      {
        label: "Operating mode",
        value: availability,
        detail: "This workspace should show when the creator is actively ready for new work.",
        icon: Gauge,
      },
    ],
    radarTitle: "Solo command brief",
    radarSummary:
      "Creators need a quiet operating layer where inbound quality, delivery commitments, and proof loops stay visible at the same time.",
    radarSignals: [
      { label: "Current gravity", value: `${niches.join(" • ")} focus` },
      { label: "Primary platform", value: platform },
      { label: "Working rhythm", value: "Profile, replies, and delivery in one loop" },
    ],
    actions: [
      {
        label: "Tighten the offer",
        description:
          "Refine headline, rates, and formats so inbound work starts from clearer commercial expectations.",
        icon: BadgeCheck,
      },
      {
        label: "Triage opportunities",
        description:
          "Separate warm leads, active briefs, and low-fit requests before the inbox turns noisy.",
        icon: Telescope,
      },
      {
        label: "Protect delivery rhythm",
        description:
          "Keep revisions, approvals, and publishing windows structured inside the same surface.",
        icon: CalendarClock,
      },
      {
        label: "Compound proof",
        description:
          "Turn each finished project into stronger media-kit and profile trust for the next close.",
        icon: Star,
      },
    ],
    lanes: [
      {
        id: "identity-stack",
        label: "Identity stack",
        description:
          "The layer that shapes how a buyer reads the creator before a single message is sent.",
        cards: [
          {
            id: "creator-identity-1",
            title: "Profile headline and media kit are the first screening surface.",
            summary:
              "The workspace should keep identity assets sharp enough that better-fit brands understand the offer in minutes.",
            chips: [platform, niches[0], "Profile quality"],
            metricLabel: "State",
            metricValue: "Buyer-ready identity",
            tone: "cyan",
            icon: BadgeCheck,
            modes: ["OVERVIEW", "SIGNALS"],
          },
          {
            id: "creator-identity-2",
            title: "Commercial clarity belongs beside the creative story.",
            summary:
              "Rates, formats, and availability should feel operationally visible without flattening the creator into a rate card.",
            chips: ["Offer clarity", rateLabel, availability],
            metricLabel: "Signal",
            metricValue: "Lower negotiation drag",
            tone: "amber",
            icon: CircleDollarSign,
            modes: ["OVERVIEW", "OPERATIONS", "SIGNALS"],
          },
        ],
      },
      {
        id: "opportunity-flow",
        label: "Opportunity flow",
        description:
          "Where campaign fits, warm briefs, and negotiation pressure get triaged.",
        cards: [
          {
            id: "creator-opportunity-1",
            title: "Warm opportunities should be ranked by proof fit, not volume.",
            summary:
              "The right creator workspace helps decide which briefs deserve energy before the day turns into reactive messaging.",
            chips: ["Briefs", niches[1] ?? niches[0], "High-fit"],
            metricLabel: "Priority",
            metricValue: "Focus the shortlist-worthy work first",
            tone: "violet",
            icon: Telescope,
            modes: ["OVERVIEW", "OPERATIONS"],
          },
          {
            id: "creator-opportunity-2",
            title: "Negotiation should stay attached to context, not leak into memory.",
            summary:
              "Usage rights, timeline pressure, and deliverable scope need a home near the opportunity itself.",
            chips: ["Scope", "Usage rights", "Timeline"],
            metricLabel: "Outcome",
            metricValue: "Cleaner close decisions",
            tone: "rose",
            icon: Handshake,
            modes: ["OPERATIONS", "TEAM"],
          },
        ],
      },
      {
        id: "delivery-rhythm",
        label: "Delivery rhythm",
        description:
          "Live work, revision requests, approvals, and publishing handoffs.",
        cards: [
          {
            id: "creator-delivery-1",
            title: "Approvals should be visible before they become silent blockers.",
            summary:
              "A solo workspace is strongest when deadlines, review loops, and pending client feedback stay legible.",
            chips: ["Approvals", "Revisions", "Deadlines"],
            metricLabel: "Risk",
            metricValue: "Reduce hidden blockers",
            tone: "emerald",
            icon: CalendarClock,
            modes: ["OVERVIEW", "OPERATIONS"],
          },
          {
            id: "creator-delivery-2",
            title: "Publishing and reporting belong near the work that created them.",
            summary:
              "This is how each completed campaign becomes clean proof instead of lost admin residue.",
            chips: ["Publishing", "Reporting", "Outcome loop"],
            metricLabel: "Loop",
            metricValue: "Delivery feeds trust",
            tone: "cyan",
            icon: FileCheck2,
            modes: ["OPERATIONS", "SIGNALS"],
          },
        ],
      },
      {
        id: "proof-loop",
        label: "Proof loop",
        description:
          "The part of the workspace where finished work becomes future trust.",
        cards: [
          {
            id: "creator-proof-1",
            title: "Reviews, kit visits, and finished campaigns should compound together.",
            summary:
              "The creator workspace is strongest when it remembers that proof is an operating asset, not just a vanity stat.",
            chips: ["Reviews", "Media kit", "Trust growth"],
            metricLabel: "Momentum",
            metricValue: "Proof compounds future fit",
            tone: "amber",
            icon: TrendingUp,
            modes: ["OVERVIEW", "SIGNALS"],
          },
        ],
      },
    ],
    actorsTitle: "Operating stack",
    actorsDescription:
      "Even a solo creator still works through repeat collaboration layers. This panel makes those relationships visible without pretending the creator needs a big-org dashboard.",
    actors: [
      {
        title: "Owner seat",
        subtitle: displayName,
        summary:
          "The creator owns profile quality, negotiation judgment, and the final shape of the offer.",
        tone: "cyan",
      },
      {
        title: "Review loop",
        subtitle: "Brand and agency contacts",
        summary:
          "Approvals and revisions should stay structured enough that delivery pressure does not dissolve into chat chaos.",
        tone: "amber",
      },
      {
        title: "Proof engine",
        subtitle: "Media kit and results",
        summary:
          "Each completed deal should make the next opportunity easier to evaluate and easier to win.",
        tone: "emerald",
      },
    ],
    insights: [
      {
        label: "Design note",
        value: "A creator workspace should feel calm, solo, and commercially sharp.",
        detail:
          "It is not a CRM clone. It is a focused operating layer for creative work, replies, deadlines, and proof.",
      },
      {
        label: "Product truth",
        value: "The profile and the workspace are different jobs.",
        detail:
          "One wins trust in public. The other keeps the private operating system clean enough to support that trust.",
      },
      {
        label: "Build next",
        value: "Deals and inbox should eventually dock directly into this surface.",
        detail:
          "That would make creator-side execution and response quality feel even more connected.",
      },
    ],
  };
}

function brandExperience(user: CurrentUser): WorkspaceExperience {
  const workspace = getWorkspaceContext(user);
  const companyName =
    user.brandProfile?.companyName || workspace.name;
  const tagline =
    user.brandProfile?.tagline || workspace.slug;
  const targetNiches =
    user.brandProfile?.targetNiches?.slice(0, 3).map(formatEnumLabel) ?? [
      "SaaS",
      "Education",
      "Business",
    ];
  const platforms =
    user.brandProfile?.preferredPlatforms?.slice(0, 3).map(formatEnumLabel) ?? [
      "Instagram",
      "LinkedIn",
    ];
  const budgetLabel = user.brandProfile?.avgCampaignBudget
    ? formatMoney(
        user.brandProfile.avgCampaignBudget,
        user.brandProfile.currency ?? "INR",
      )
    : "Budget posture still hidden";
  const paymentLabel = user.brandProfile?.preferredPaymentMethod
    ? formatEnumLabel(user.brandProfile.preferredPaymentMethod)
    : "Payment method not set";

  return {
    kicker: "Brand workspace",
    title: "Run creator programs from the workspace where targeting, approvals, and reporting stay connected.",
    description:
      "This brand workspace is the team-side operating layer behind campaigns. It keeps creator fit, internal operators, commercial posture, and live program movement legible in one place.",
    roleLabel: "Brand program ops",
    identityLabel: companyName,
    supportLabel: tagline,
    roleAccent: "from-amber-300/26 via-orange-300/16 to-cyan-300/14",
    contextChips: [workspace.name, targetNiches[0], budgetLabel],
    stats: [
      {
        label: "Program lane",
        value: targetNiches.slice(0, 2).join(" • "),
        detail: "Targeting should make creator-fit decisions easier before a shortlist even starts.",
        icon: Compass,
      },
      {
        label: "Commercial posture",
        value: budgetLabel,
        detail: "Budget clarity signals seriousness and reduces vague inbound from both sides.",
        icon: CircleDollarSign,
      },
      {
        label: "Team context",
        value: workspace.name,
        detail: "The workspace is the operating layer where program ownership becomes visible.",
        icon: UsersRound,
      },
    ],
    radarTitle: "Program brief",
    radarSummary:
      "The brand workspace should feel like a command surface for creator programs, not a boxed admin panel with disconnected approvals.",
    radarSignals: [
      { label: "Creator fit", value: `${targetNiches.join(" • ")} targeting` },
      { label: "Preferred platforms", value: platforms.join(" • ") },
      { label: "Payment posture", value: `${budgetLabel} • ${paymentLabel}` },
    ],
    actions: [
      {
        label: "Sharpen the shortlist logic",
        description:
          "Keep target niches, creator tiers, and platform preferences visible enough that matching quality improves.",
        icon: Telescope,
      },
      {
        label: "Name clear owners",
        description:
          "Programs move faster when campaign leadership, approvals, and reporting ownership are obvious in the workspace.",
        icon: UserRoundCheck,
      },
      {
        label: "Surface budget boundaries",
        description:
          "Commercial posture should sit close to campaign planning instead of living in someone’s head.",
        icon: HandCoins,
      },
      {
        label: "Close the reporting loop",
        description:
          "Results should strengthen future creator trust and improve the next campaign’s decision quality.",
        icon: TrendingUp,
      },
    ],
    lanes: [
      {
        id: "program-board",
        label: "Program board",
        description:
          "The current operating picture for briefs, launches, and active creator programs.",
        cards: [
          {
            id: "brand-program-1",
            title: "Campaign plans should live next to the targeting logic that shaped them.",
            summary:
              "The workspace becomes stronger when brief quality and shortlist quality are visible inside the same page.",
            chips: ["Brief design", targetNiches[0], "Program ops"],
            metricLabel: "Benefit",
            metricValue: "Less drift between strategy and execution",
            tone: "amber",
            icon: LayoutGrid,
            modes: ["OVERVIEW", "OPERATIONS"],
          },
          {
            id: "brand-program-2",
            title: "Live programs need clearer ownership than a floating spreadsheet can provide.",
            summary:
              "This surface keeps timelines, open questions, and launch pressure attached to the program itself.",
            chips: ["Ownership", "Launch pressure", "Timeline"],
            metricLabel: "State",
            metricValue: "Operator-visible work",
            tone: "cyan",
            icon: BellRing,
            modes: ["OVERVIEW", "TEAM", "OPERATIONS"],
          },
        ],
      },
      {
        id: "creator-fit",
        label: "Creator fit",
        description:
          "The layer where targeting, trust, and shortlist confidence become legible.",
        cards: [
          {
            id: "brand-fit-1",
            title: "The best creator matches should feel explainable before outreach starts.",
            summary:
              "A strong workspace helps the team articulate why a creator fits the brief beyond follower count or instinct.",
            chips: ["Targeting", platforms[0], "Trust cues"],
            metricLabel: "Match quality",
            metricValue: "Fit before volume",
            tone: "violet",
            icon: BadgeCheck,
            modes: ["OVERVIEW", "SIGNALS"],
          },
          {
            id: "brand-fit-2",
            title: "Saved creators, notes, and internal POV should reinforce each other.",
            summary:
              "That is what turns a workspace into a real program system rather than a flat directory.",
            chips: ["Saved creators", "Notes", "Context sharing"],
            metricLabel: "Impact",
            metricValue: "Shared taste becomes reusable",
            tone: "emerald",
            icon: MessageSquareQuote,
            modes: ["TEAM", "SIGNALS"],
          },
        ],
      },
      {
        id: "approvals-spend",
        label: "Approvals and spend",
        description:
          "Budgets, payment posture, rights questions, and approval friction.",
        cards: [
          {
            id: "brand-approval-1",
            title: "Budget visibility should reduce vague negotiation, not increase bureaucracy.",
            summary:
              "Keeping commercial boundaries close to the campaign context prevents repetitive alignment work.",
            chips: [budgetLabel, paymentLabel, "Commercial layer"],
            metricLabel: "Result",
            metricValue: "Cleaner negotiation windows",
            tone: "rose",
            icon: CircleDollarSign,
            modes: ["OPERATIONS", "SIGNALS"],
          },
        ],
      },
      {
        id: "team-rhythm",
        label: "Team rhythm",
        description:
          "Member roles, invite pressure, and the cadence of how the team actually operates.",
        cards: [
          {
            id: "brand-team-1",
            title: "A real brand workspace makes ownership feel visible without adding dashboard clutter.",
            summary:
              "Campaign owners, finance reviewers, and reporting operators should all be legible in one operating view.",
            chips: ["Invites", "Ownership", workspace.name],
            metricLabel: "Posture",
            metricValue: "Multi-seat and readable",
            tone: "cyan",
            icon: UsersRound,
            modes: ["OVERVIEW", "TEAM"],
          },
        ],
      },
    ],
    actorsTitle: "Operator layer",
    actorsDescription:
      "Brand workspaces matter because creator programs are team sports. This panel keeps the shared operating roles legible without collapsing into enterprise clutter.",
    actors: [
      {
        title: "Campaign owner",
        subtitle: "Program lead",
        summary:
          "Owns the brief, shortlist direction, and the pace of decision-making across the workspace.",
        tone: "amber",
      },
      {
        title: "Finance and approvals",
        subtitle: "Budget guardrail",
        summary:
          "Keeps spend, payment posture, and internal sign-off visible where campaign work actually happens.",
        tone: "rose",
      },
      {
        title: "Reporting and insights",
        subtitle: "Proof loop operator",
        summary:
          "Turns outcomes into reusable trust signals that improve the next creator decision.",
        tone: "cyan",
      },
    ],
    insights: [
      {
        label: "Design note",
        value: "Brand workspace should feel strategic, not spreadsheet-bound.",
        detail:
          "The team needs room for judgment, targeting, and shared visibility, not just checklists.",
      },
      {
        label: "Product truth",
        value: "Discovery, campaigns, and approvals are one chain.",
        detail:
          "When they split into separate mental models, the program gets slower and creator fit gets weaker.",
      },
      {
        label: "Build next",
        value: "Workspace tabs for team and campaign rooms can layer in naturally.",
        detail:
          "The overview page is already setting the information architecture for those deeper surfaces.",
      },
    ],
  };
}

function agencyExperience(user: CurrentUser): WorkspaceExperience {
  const workspace = getWorkspaceContext(user);
  const agencyName =
    user.agencyProfile?.agencyName || workspace.name;
  const tagline =
    user.agencyProfile?.tagline || workspace.slug;
  const specializations =
    user.agencyProfile?.specializations?.slice(0, 3).map(formatEnumLabel) ?? [
      "SaaS",
      "Education",
      "Lifestyle",
    ];
  const serviceOfferings =
    user.agencyProfile?.serviceOfferings?.slice(0, 4) ?? [
      "Campaign Management",
      "Creator Pod Design",
      "Reporting",
    ];

  return {
    kicker: "Agency workspace",
    title: "Manage roster, client pressure, and delivery quality from one relationship workspace.",
    description:
      "The agency workspace is where talent packaging, client-side operations, and delivery proof meet. It should feel like relationship command, not a brand-only dashboard in disguise.",
    roleLabel: "Agency relationship ops",
    identityLabel: agencyName,
    supportLabel: tagline,
    roleAccent: "from-violet-300/28 via-fuchsia-300/18 to-cyan-300/14",
    contextChips: [workspace.name, specializations[0], serviceOfferings[0]],
    stats: [
      {
        label: "Roster angle",
        value: specializations.slice(0, 2).join(" • "),
        detail: "The agency wins when talent packaging feels legible and differentiated.",
        icon: Waves,
      },
      {
        label: "Service stack",
        value: serviceOfferings.slice(0, 2).join(" • "),
        detail: "Services should sound operational and relationship-aware, not generic.",
        icon: BriefcaseBusiness,
      },
      {
        label: "Workspace posture",
        value: workspace.name,
        detail: "This is the team layer where client context and creator context finally meet.",
        icon: UsersRound,
      },
    ],
    radarTitle: "Relationship command brief",
    radarSummary:
      "Agencies need a blended workspace. It should show client movement, creator pods, negotiation pressure, and delivery trust inside the same field of view.",
    radarSignals: [
      { label: "Specialization pull", value: specializations.join(" • ") },
      { label: "Current service read", value: serviceOfferings.join(" • ") },
      { label: "Operating model", value: "Client-side and talent-side visibility together" },
    ],
    actions: [
      {
        label: "Package creator pods",
        description:
          "Show how talent is grouped strategically for briefs instead of hiding that thinking in side docs.",
        icon: Waves,
      },
      {
        label: "Keep client pressure visible",
        description:
          "Incoming asks, deadline movement, and internal blockers should stay close to the brief context.",
        icon: Telescope,
      },
      {
        label: "Protect negotiation hygiene",
        description:
          "Usage rights, scope changes, and budget clarity should not disappear into scattered threads.",
        icon: Handshake,
      },
      {
        label: "Compound relationship proof",
        description:
          "Wins should strengthen both the agency reputation and the represented creators at the same time.",
        icon: TrendingUp,
      },
    ],
    lanes: [
      {
        id: "client-briefs",
        label: "Client briefs",
        description:
          "Where incoming opportunities and shaping requests first land inside the workspace.",
        cards: [
          {
            id: "agency-brief-1",
            title: "Client briefs should open next to the creator packaging logic they need.",
            summary:
              "The workspace becomes far more strategic when the team can see both the ask and the roster logic in the same surface.",
            chips: ["Client demand", specializations[0], "Pod design"],
            metricLabel: "Benefit",
            metricValue: "Faster shortlist assembly",
            tone: "amber",
            icon: Telescope,
            modes: ["OVERVIEW", "OPERATIONS"],
          },
          {
            id: "agency-brief-2",
            title: "Renewals and retained work need their own operating visibility.",
            summary:
              "Relationship quality becomes a real asset when the workspace can distinguish fresh briefs from expanding accounts.",
            chips: ["Renewals", "Account growth", "Client trust"],
            metricLabel: "Signal",
            metricValue: "Relationship depth visible",
            tone: "cyan",
            icon: Radar,
            modes: ["OVERVIEW", "SIGNALS"],
          },
        ],
      },
      {
        id: "creator-pods",
        label: "Creator pods",
        description:
          "The roster design layer where talent is packaged into client-ready combinations.",
        cards: [
          {
            id: "agency-pods-1",
            title: "Creator pods should read like strategic packaging, not hidden spreadsheet groupings.",
            summary:
              "This is where the agency’s taste, trust logic, and market positioning become visible.",
            chips: ["Roster", "Pod strategy", specializations[1] ?? specializations[0]],
            metricLabel: "Edge",
            metricValue: "Taste becomes operational",
            tone: "violet",
            icon: UsersRound,
            modes: ["OVERVIEW", "TEAM", "SIGNALS"],
          },
        ],
      },
      {
        id: "negotiation-rights",
        label: "Negotiation and rights",
        description:
          "Budget, usage, revisions, and approval complexity tracked close to the work.",
        cards: [
          {
            id: "agency-negotiation-1",
            title: "Scope and rights questions should stay attached to the relationship thread that created them.",
            summary:
              "That is how agencies keep context intact while coordinating both client and creator expectations.",
            chips: ["Usage rights", "Scope", "Approvals"],
            metricLabel: "Outcome",
            metricValue: "Lower friction handoff",
            tone: "rose",
            icon: HandCoins,
            modes: ["OPERATIONS", "TEAM"],
          },
        ],
      },
      {
        id: "delivery-proof",
        label: "Delivery and proof",
        description:
          "The part of the workspace where execution quality becomes future leverage.",
        cards: [
          {
            id: "agency-delivery-1",
            title: "Delivery should strengthen both the client relationship and the represented talent.",
            summary:
              "The best agency workspace closes the loop from execution into stronger future positioning.",
            chips: ["Reporting", "Renewal signal", "Roster trust"],
            metricLabel: "Loop",
            metricValue: "Execution feeds relationship proof",
            tone: "emerald",
            icon: ShieldCheck,
            modes: ["OVERVIEW", "OPERATIONS", "SIGNALS"],
          },
        ],
      },
    ],
    actorsTitle: "Relationship layer",
    actorsDescription:
      "Agency workspaces are multi-sided by nature. This panel keeps the major operating seats readable without forcing a rigid enterprise shell.",
    actors: [
      {
        title: "Account lead",
        subtitle: "Client relationship owner",
        summary:
          "Keeps brief quality, renewal pressure, and stakeholder alignment visible for the rest of the team.",
        tone: "amber",
      },
      {
        title: "Talent pod lead",
        subtitle: "Roster packaging seat",
        summary:
          "Frames creator combinations, proof density, and fit logic for each brief or retained account.",
        tone: "violet",
      },
      {
        title: "Reporting and delivery ops",
        subtitle: "Execution proof seat",
        summary:
          "Protects handoff quality, closes reporting loops, and turns outcomes into stronger future leverage.",
        tone: "emerald",
      },
    ],
    insights: [
      {
        label: "Design note",
        value: "Agency workspace should feel like relationship command, not borrowed brand UI.",
        detail:
          "It has to show creators, clients, and operational risk together or it misses the actual agency job.",
      },
      {
        label: "Product truth",
        value: "The agency layer is valuable because it packages both sides of the market.",
        detail:
          "That packaging should become visible in the workspace, not stay hidden behind private memory.",
      },
      {
        label: "Build next",
        value: "Managed creators, managed brands, and team routes can nest under this surface.",
        detail:
          "The overview page is laying the groundwork for those deeper role-aware workspace tabs.",
      },
    ],
  };
}

export function buildWorkspaceExperience(user: CurrentUser): WorkspaceExperience {
  if (user.systemRole === "BRAND") {
    return brandExperience(user);
  }

  if (user.systemRole === "AGENCY") {
    return agencyExperience(user);
  }

  return creatorExperience(user);
}
