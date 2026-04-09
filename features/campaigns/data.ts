import type { LucideIcon } from "lucide-react";
import {
  ArrowUpRight,
  BadgeCheck,
  BellRing,
  CalendarClock,
  CheckCheck,
  CircleDollarSign,
  Compass,
  Gauge,
  Handshake,
  LayoutGrid,
  ListFilter,
  Megaphone,
  Radar,
  Telescope,
  TrendingUp,
  UsersRound,
} from "lucide-react";

import type { CurrentUser, SystemRole } from "@/features/auth/types";
import { formatEnumLabel } from "@/features/auth/utils";

export const campaignModes = [
  {
    value: "PIPELINE",
    label: "Pipeline",
    description: "Where campaigns are in motion right now.",
  },
  {
    value: "MATCHES",
    label: "Matches",
    description: "Fit signals, shortlist pressure, and recommended movement.",
  },
  {
    value: "ACTIVE",
    label: "Active",
    description: "Live delivery, approvals, and deadlines.",
  },
  {
    value: "REPORTS",
    label: "Reports",
    description: "Results, proof, and performance loops.",
  },
] as const;

export type CampaignMode = (typeof campaignModes)[number]["value"];

type Tone = "cyan" | "amber" | "emerald" | "violet" | "rose";

export type CampaignStat = {
  label: string;
  value: string;
  detail: string;
  icon: LucideIcon;
};

export type CampaignAction = {
  label: string;
  description: string;
  icon: LucideIcon;
};

export type CampaignCard = {
  id: string;
  title: string;
  partner: string;
  summary: string;
  chips: string[];
  metricLabel: string;
  metricValue: string;
  tone: Tone;
  modes: CampaignMode[];
};

export type CampaignLane = {
  id: string;
  label: string;
  description: string;
  cards: CampaignCard[];
};

export type CampaignInsight = {
  label: string;
  value: string;
  detail: string;
};

export type CampaignExperience = {
  kicker: string;
  title: string;
  description: string;
  roleLabel: string;
  actionPanelTitle: string;
  actionPanelBody: string;
  roleAccent: string;
  stats: CampaignStat[];
  actions: CampaignAction[];
  lanes: CampaignLane[];
  insights: CampaignInsight[];
};

function getRoleLabel(role: SystemRole) {
  if (role === "CREATOR") {
    return "Creator campaigns";
  }

  if (role === "BRAND") {
    return "Brand campaign ops";
  }

  return "Agency campaign command";
}

function getDisplayName(user: CurrentUser) {
  if (user.systemRole === "CREATOR") {
    return `${user.firstName} ${user.lastName}`;
  }

  if (user.systemRole === "BRAND") {
    return (
      user.brandProfile?.companyName ||
      user.ownedWorkspaces[0]?.name ||
      `${user.firstName} ${user.lastName}`
    );
  }

  return (
    user.agencyProfile?.agencyName ||
    user.ownedWorkspaces[0]?.name ||
    `${user.firstName} ${user.lastName}`
  );
}

function creatorExperience(user: CurrentUser): CampaignExperience {
  const niches = user.creatorProfile?.niches?.map(formatEnumLabel).slice(0, 2) ?? [
    "SaaS",
    "Education",
  ];
  const primaryPlatform = user.creatorProfile?.primaryPlatform
    ? formatEnumLabel(user.creatorProfile.primaryPlatform)
    : "Instagram";

  return {
    kicker: "Creator opportunity layer",
    title: "See the campaign market as a field of fit, timing, and proof.",
    description:
      "For creators, campaigns should not feel like a job board. This surface prioritizes relevance, trust, negotiation clarity, and live delivery momentum across the same open operating canvas.",
    roleLabel: getRoleLabel(user.systemRole),
    actionPanelTitle: "Your highest-leverage move",
    actionPanelBody:
      "Lean into campaigns where your niche and proof density are already obvious. The best creator workflows shorten the distance between trust and application.",
    roleAccent: "from-cyan-300/28 via-sky-300/16 to-emerald-300/16",
    stats: [
      {
        label: "Best-fit lane",
        value: `${niches[0]} x ${primaryPlatform}`,
        detail: "Strongest matching angle based on profile context.",
        icon: Compass,
      },
      {
        label: "Warm pipeline",
        value: "6 live campaign threads",
        detail: "A mix of recommendations, active reviews, and delivery work.",
        icon: Radar,
      },
      {
        label: "Deal signal",
        value: "2 negotiations near close",
        detail: "Commercial movement with clear next-step pressure.",
        icon: CircleDollarSign,
      },
    ],
    actions: [
      {
        label: "Sharpen shortlist profile",
        description: "Use stronger proof blocks before applying to premium campaigns.",
        icon: BadgeCheck,
      },
      {
        label: "Focus active deadlines",
        description: "Keep live delivery visible without losing upcoming opportunities.",
        icon: CalendarClock,
      },
      {
        label: "Raise offer clarity",
        description: "Position your rate and scope so negotiation friction stays low.",
        icon: Handshake,
      },
    ],
    lanes: [
      {
        id: "recommended",
        label: "Recommended",
        description: "Best-fit campaigns based on identity, niche, and proof.",
        cards: [
          {
            id: "creator-rec-1",
            title: "Operator-led SaaS launch stories",
            partner: "Northline Cloud",
            summary:
              "Educational creator brief built for thoughtful launch storytelling and buyer trust.",
            chips: ["High niche match", primaryPlatform, "Proof-heavy"],
            metricLabel: "Budget range",
            metricValue: "INR 35k - 65k",
            tone: "cyan",
            modes: ["PIPELINE", "MATCHES"],
          },
          {
            id: "creator-rec-2",
            title: "Fintech explainers for new-user trust",
            partner: "Ledger Bloom",
            summary:
              "Needs clear short-form education with conversion-aware positioning.",
            chips: ["Education", "Explainers", "Launch quarter"],
            metricLabel: "Fit signal",
            metricValue: "92% match",
            tone: "amber",
            modes: ["PIPELINE", "MATCHES"],
          },
        ],
      },
      {
        id: "applied",
        label: "Applied / invited",
        description: "The part of the pipeline where response quality matters most.",
        cards: [
          {
            id: "creator-applied-1",
            title: "Creator-led productivity campaign",
            partner: "Loopframe",
            summary:
              "Your application is under review because the brand liked the educational angle and profile clarity.",
            chips: ["In review", "Educational", "Brand shortlist"],
            metricLabel: "Next checkpoint",
            metricValue: "Review call in 2 days",
            tone: "violet",
            modes: ["PIPELINE", "MATCHES", "ACTIVE"],
          },
          {
            id: "creator-applied-2",
            title: "Community-first creator sprint",
            partner: "Garden House",
            summary:
              "Invite received with light negotiation still needed on usage rights and timeline.",
            chips: ["Invite", "Usage rights", "UGC"],
            metricLabel: "Negotiation",
            metricValue: "Scope under discussion",
            tone: "rose",
            modes: ["PIPELINE", "ACTIVE"],
          },
        ],
      },
      {
        id: "live",
        label: "Live delivery",
        description: "Current execution rooms, deadlines, and revision pressure.",
        cards: [
          {
            id: "creator-live-1",
            title: "AI education mini-series",
            partner: "Signal Mint",
            summary:
              "Deliverables are live, approvals are clean, and the next handoff is reporting.",
            chips: ["2 deliverables left", "Approvals healthy", "Reporting next"],
            metricLabel: "Deadline",
            metricValue: "Friday",
            tone: "emerald",
            modes: ["PIPELINE", "ACTIVE", "REPORTS"],
          },
        ],
      },
      {
        id: "proof",
        label: "Closed loop",
        description: "Past campaigns turning into proof, reviews, and stronger discovery.",
        cards: [
          {
            id: "creator-proof-1",
            title: "B2B webinar-to-content campaign",
            partner: "Foundry Stack",
            summary:
              "Completed work is feeding future shortlist trust because the review and result story are visible.",
            chips: ["Completed", "Review ready", "Case-study potential"],
            metricLabel: "Performance note",
            metricValue: "Repeat brief likely",
            tone: "cyan",
            modes: ["REPORTS", "ACTIVE"],
          },
        ],
      },
    ],
    insights: [
      {
        label: "What to watch",
        value: "Applications convert better when proof tags are explicit.",
        detail: "The strongest creator advantage is still clarity, not volume.",
      },
      {
        label: "Best next build",
        value: "Tie each live campaign to a future public proof block.",
        detail: "Campaign history should roll back into public identity when the work closes.",
      },
      {
        label: "Workflow principle",
        value: "Keep opportunity and delivery in one surface.",
        detail: "Creators lose momentum when applications and execution live in separate worlds.",
      },
    ],
  };
}

function brandExperience(user: CurrentUser): CampaignExperience {
  const targetNiche =
    user.brandProfile?.targetNiches?.[0]
      ? formatEnumLabel(user.brandProfile.targetNiches[0])
      : "Education";
  const workspaceName = getDisplayName(user);

  return {
    kicker: "Brand campaign operations",
    title: "Run creator programs with a view that feels wide, calm, and operational.",
    description:
      "Campaigns for brands should feel less like a spreadsheet and more like a living operating board where shortlist quality, approvals, spend, and reporting stay in one field of view.",
    roleLabel: getRoleLabel(user.systemRole),
    actionPanelTitle: "What matters right now",
    actionPanelBody:
      "Improve the quality of movement, not just the number of creators in the funnel. The strongest brand teams make fit and approval clarity visible everywhere.",
    roleAccent: "from-amber-300/26 via-orange-300/14 to-cyan-300/16",
    stats: [
      {
        label: "Workspace",
        value: workspaceName,
        detail: "Team-side program operations anchored in a real workspace.",
        icon: UsersRound,
      },
      {
        label: "Shortlist pressure",
        value: `Top traction in ${targetNiche}`,
        detail: "Your best-performing pipeline segment this cycle.",
        icon: Telescope,
      },
      {
        label: "Live programs",
        value: "4 campaigns in motion",
        detail: "Drafting, shortlisting, live delivery, and reporting all visible.",
        icon: Gauge,
      },
    ],
    actions: [
      {
        label: "Raise creator-fit density",
        description: "Push shortlist quality higher before expanding top-of-funnel volume.",
        icon: ListFilter,
      },
      {
        label: "Clear approval bottlenecks",
        description: "Bring revisions and internal sign-off into one clean path.",
        icon: CheckCheck,
      },
      {
        label: "Make results portable",
        description: "Turn campaign reporting into proof that attracts better creators next cycle.",
        icon: TrendingUp,
      },
    ],
    lanes: [
      {
        id: "drafting",
        label: "Drafting",
        description: "Campaigns being shaped for fit, scope, and budget alignment.",
        cards: [
          {
            id: "brand-draft-1",
            title: "Summer category launch",
            partner: "Internal team",
            summary:
              "Creative brief is strong, but the ideal creator tiers and review windows still need tightening.",
            chips: ["Draft", targetNiche, "Budget shaping"],
            metricLabel: "Next step",
            metricValue: "Finalize invite list",
            tone: "amber",
            modes: ["PIPELINE", "MATCHES"],
          },
        ],
      },
      {
        id: "inviting",
        label: "Inviting / shortlisting",
        description: "Where fit and trust signals should dominate the interface.",
        cards: [
          {
            id: "brand-shortlist-1",
            title: "B2B trust-content sprint",
            partner: "Creator shortlist",
            summary:
              "Strong educational creators are responding well, but operator review needs to move faster.",
            chips: ["16 invited", "6 shortlisted", "Review lag"],
            metricLabel: "Spend band",
            metricValue: "USD 12k - 18k",
            tone: "cyan",
            modes: ["PIPELINE", "MATCHES", "ACTIVE"],
          },
          {
            id: "brand-shortlist-2",
            title: "Product explainer UGC series",
            partner: "Creator roster",
            summary:
              "Candidate quality is healthy. The page should help the team compare proof, not just names.",
            chips: ["UGC", "Explainers", "Tier filter"],
            metricLabel: "Decision point",
            metricValue: "Final shortlist tomorrow",
            tone: "violet",
            modes: ["PIPELINE", "MATCHES"],
          },
        ],
      },
      {
        id: "live",
        label: "Live execution",
        description: "Programs underway, approvals in motion, and reporting beginning.",
        cards: [
          {
            id: "brand-live-1",
            title: "Founder-led feature campaign",
            partner: "3 active creators",
            summary:
              "Live deliverables look strong, but one revision chain needs tighter handling before launch.",
            chips: ["Revision risk", "Launch this week", "Finance aligned"],
            metricLabel: "Urgency",
            metricValue: "1 deliverable blocked",
            tone: "rose",
            modes: ["PIPELINE", "ACTIVE"],
          },
        ],
      },
      {
        id: "reports",
        label: "Reports / proof",
        description: "Closed programs becoming stronger trust for the next cycle.",
        cards: [
          {
            id: "brand-report-1",
            title: "Evergreen education program",
            partner: "Analytics + review loop",
            summary:
              "Results are strong enough to become a public proof story and improve future creator response rates.",
            chips: ["Report live", "Creator reviews", "Repeat program"],
            metricLabel: "Performance",
            metricValue: "+27% qualified engagement",
            tone: "emerald",
            modes: ["REPORTS", "ACTIVE"],
          },
        ],
      },
    ],
    insights: [
      {
        label: "Operating principle",
        value: "Treat shortlist quality as the main KPI before launch.",
        detail: "A smaller, better-fit roster usually beats a noisy funnel.",
      },
      {
        label: "Trust multiplier",
        value: "Results and reviews should become visible program proof.",
        detail: "That proof attracts better creators in the next campaign cycle.",
      },
      {
        label: "Design note",
        value: "Campaigns should stay wide and readable, not trapped in side rails.",
        detail: "The board needs room for thinking, not just task shuffling.",
      },
    ],
  };
}

function agencyExperience(user: CurrentUser): CampaignExperience {
  const specialization =
    user.agencyProfile?.specializations?.[0]
      ? formatEnumLabel(user.agencyProfile.specializations[0])
      : "Campaign management";
  const agencyName = getDisplayName(user);

  return {
    kicker: "Agency campaign command",
    title: "Manage briefs, creator pods, negotiation, and delivery from one relationship board.",
    description:
      "Agencies need to see both sides at once: the client brief, the creator roster, the deal motion, and the delivery pressure. This page is designed as a blended command surface rather than a client-only dashboard.",
    roleLabel: getRoleLabel(user.systemRole),
    actionPanelTitle: "Agency leverage point",
    actionPanelBody:
      "Package talent and client context together. The best agency campaign systems reduce the time between a brief arriving and a trust-rich shortlist being ready.",
    roleAccent: "from-violet-300/24 via-fuchsia-300/16 to-cyan-300/16",
    stats: [
      {
        label: "Agency workspace",
        value: agencyName,
        detail: "The operating layer where clients and creator pods meet.",
        icon: LayoutGrid,
      },
      {
        label: "Specialization pull",
        value: specialization,
        detail: "Current category strength helping briefs convert faster.",
        icon: Megaphone,
      },
      {
        label: "Multi-side movement",
        value: "7 briefs across talent + clients",
        detail: "Enough motion to require real command, not scattered threads.",
        icon: BellRing,
      },
    ],
    actions: [
      {
        label: "Assemble creator pods faster",
        description: "Group roster talent by vertical and proof density.",
        icon: UsersRound,
      },
      {
        label: "Make negotiation visible",
        description: "Keep budget, scope, and usage friction from hiding in side chats.",
        icon: Handshake,
      },
      {
        label: "Close the proof loop",
        description: "Turn client wins into stronger roster trust and future pitches.",
        icon: ArrowUpRight,
      },
    ],
    lanes: [
      {
        id: "briefs",
        label: "Incoming briefs",
        description: "New client opportunities and shaping requests.",
        cards: [
          {
            id: "agency-brief-1",
            title: "AI workflow creator campaign",
            partner: "Client brief",
            summary:
              "Needs a pod of educational creators with clean proof and operator credibility.",
            chips: ["New brief", "Educational", "Pod needed"],
            metricLabel: "Client timing",
            metricValue: "Kickoff next week",
            tone: "amber",
            modes: ["PIPELINE", "MATCHES"],
          },
        ],
      },
      {
        id: "pods",
        label: "Creator pods",
        description: "Rosters being assembled and matched against client needs.",
        cards: [
          {
            id: "agency-pod-1",
            title: "SaaS educator pod",
            partner: "4 creators under review",
            summary:
              "Strong proof alignment, but one creator still needs sharper commercial framing.",
            chips: ["Pod build", "SaaS", "Proof-rich"],
            metricLabel: "Readiness",
            metricValue: "3 of 4 ready to pitch",
            tone: "cyan",
            modes: ["PIPELINE", "MATCHES", "ACTIVE"],
          },
          {
            id: "agency-pod-2",
            title: "Lifestyle UGC package",
            partner: "Roster shortlist",
            summary:
              "Good creator energy, but the page should help the team compare revision fit and responsiveness.",
            chips: ["UGC", "Roster", "Decision support"],
            metricLabel: "Commercial state",
            metricValue: "Rate alignment in progress",
            tone: "violet",
            modes: ["PIPELINE", "MATCHES"],
          },
        ],
      },
      {
        id: "negotiation",
        label: "Negotiation / approvals",
        description: "Budget, usage, and approval movement made visible.",
        cards: [
          {
            id: "agency-neg-1",
            title: "Launch sequence retainer",
            partner: "Brand + talent scope review",
            summary:
              "Usage rights are nearly settled, but final sign-off is waiting on one internal stakeholder.",
            chips: ["Rights review", "Pending sign-off", "Retainer"],
            metricLabel: "Risk",
            metricValue: "Low, but blocking kickoff",
            tone: "rose",
            modes: ["PIPELINE", "ACTIVE"],
          },
        ],
      },
      {
        id: "delivery",
        label: "Delivery / reporting",
        description: "Live execution and closed-loop proof for the next pitch.",
        cards: [
          {
            id: "agency-delivery-1",
            title: "Creator education mini-network",
            partner: "Client program reporting",
            summary:
              "Results are strong and the review loop can now reinforce both the roster and the agency reputation.",
            chips: ["Reporting", "Renewal signal", "Review loop"],
            metricLabel: "Momentum",
            metricValue: "Renewal very likely",
            tone: "emerald",
            modes: ["ACTIVE", "REPORTS"],
          },
        ],
      },
    ],
    insights: [
      {
        label: "Agency edge",
        value: "Creator pods should be visible as strategic packaging, not hidden spreadsheets.",
        detail: "That makes the agency’s relationship value legible to clients.",
      },
      {
        label: "Negotiation hygiene",
        value: "Keep scope and rights discussions close to campaign context.",
        detail: "Agencies lose speed when operational truth is fragmented.",
      },
      {
        label: "Future build",
        value: "The board is ready for deal-room and inbox integration next.",
        detail: "That will make agency-side execution even more fluid.",
      },
    ],
  };
}

export function buildCampaignExperience(user: CurrentUser): CampaignExperience {
  if (user.systemRole === "BRAND") {
    return brandExperience(user);
  }

  if (user.systemRole === "AGENCY") {
    return agencyExperience(user);
  }

  return creatorExperience(user);
}
