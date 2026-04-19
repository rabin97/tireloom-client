import type { LucideIcon } from "lucide-react";
import {
  BellRing,
  BriefcaseBusiness,
  Building2,
  Clock3,
  Handshake,
  MessageSquareMore,
  ShieldCheck,
  Sparkles,
  Target,
  UsersRound,
} from "lucide-react";

import type { CurrentUser, SystemRole } from "@/features/auth/types";
import { formatEnumLabel, getWorkspaceContext } from "@/features/auth/utils";

type Tone = "cyan" | "amber" | "emerald" | "violet" | "rose";
type InboxRole = Extract<SystemRole, "CREATOR" | "BRAND" | "AGENCY">;

export type InboxMetric = {
  label: string;
  value: string;
  detail: string;
  icon: LucideIcon;
  tone: Tone;
};

export type InboxMessage = {
  id: string;
  sender: "ME" | "THEM";
  body: string;
  sentAt: number;
  delivery?: "sent" | "delivered" | "read";
  artifactLabel?: string;
};

export type InboxContextCard = {
  id: string;
  label: string;
  title: string;
  body: string;
  tone: Tone;
  icon: LucideIcon;
};

export type InboxParticipant = {
  name: string;
  handle: string;
  role: InboxRole;
  roleLabel: string;
  tagline: string;
  location: string;
  responseLabel: string;
  trustNote: string;
  tone: Tone;
};

export type InboxConversation = {
  id: string;
  participant: InboxParticipant;
  stageLabel: string;
  stageTone: Tone;
  preview: string;
  lastActivityAt: number;
  unreadCount: number;
  hasActiveDeal: boolean;
  needsReply: boolean;
  isArchived: boolean;
  isMuted: boolean;
  contextBadges: string[];
  sharedSignals: string[];
  quickReplies: string[];
  contextCards: InboxContextCard[];
  messages: InboxMessage[];
};

export type InboxExperience = {
  kicker: string;
  title: string;
  description: string;
  roleLabel: string;
  composerHint: string;
  emptyStateTitle: string;
  emptyStateBody: string;
  conversations: InboxConversation[];
};

function minutesAgo(now: number, minutes: number) {
  return now - minutes * 60 * 1000;
}

function roleLabel(role: InboxRole) {
  if (role === "BRAND") {
    return "Brand";
  }

  if (role === "AGENCY") {
    return "Agency";
  }

  return "Creator";
}

function roleTone(role: InboxRole): Tone {
  if (role === "BRAND") {
    return "amber";
  }

  if (role === "AGENCY") {
    return "violet";
  }

  return "cyan";
}

function actorName(user: CurrentUser) {
  if (user.systemRole === "BRAND") {
    return (
      user.brandProfile?.companyName ||
      getWorkspaceContext(user).name ||
      `${user.firstName} ${user.lastName}`
    );
  }

  if (user.systemRole === "AGENCY") {
    return (
      user.agencyProfile?.agencyName ||
      getWorkspaceContext(user).name ||
      `${user.firstName} ${user.lastName}`
    );
  }

  return `${user.firstName} ${user.lastName}`;
}

function creatorFocus(user: CurrentUser) {
  return formatEnumLabel(user.creatorProfile?.niches?.[0] ?? "EDUCATION");
}

function brandFocus(user: CurrentUser) {
  return formatEnumLabel(
    user.brandProfile?.targetNiches?.[0] ?? user.brandProfile?.industry?.[0] ?? "LIFESTYLE",
  );
}

function agencyFocus(user: CurrentUser) {
  return formatEnumLabel(user.agencyProfile?.specializations?.[0] ?? "SAAS");
}

function message(
  id: string,
  sender: InboxMessage["sender"],
  body: string,
  sentAt: number,
  delivery?: InboxMessage["delivery"],
  artifactLabel?: string,
): InboxMessage {
  return { id, sender, body, sentAt, delivery, artifactLabel };
}

function contextCard(
  id: string,
  label: string,
  title: string,
  body: string,
  tone: Tone,
  icon: LucideIcon,
): InboxContextCard {
  return { id, label, title, body, tone, icon };
}

function buildCreatorConversations(user: CurrentUser, now: number): InboxConversation[] {
  const me = actorName(user);
  const focus = creatorFocus(user);

  return [
    {
      id: "northline-cloud",
      participant: {
        name: "Northline Cloud",
        handle: "@northlinecloud",
        role: "BRAND",
        roleLabel: roleLabel("BRAND"),
        tagline: "B2B software brand running trust-led creator launches.",
        location: "Bengaluru, India",
        responseLabel: "Replies in under 4h",
        trustNote: "Verified brand workspace with fast feedback loops and completed payment history.",
        tone: roleTone("BRAND"),
      },
      stageLabel: "Deal shaping",
      stageTone: "amber",
      preview: "Contract edits look good. Can you lock Tuesday for the kickoff room?",
      lastActivityAt: minutesAgo(now, 18),
      unreadCount: 2,
      hasActiveDeal: true,
      needsReply: true,
      isArchived: false,
      isMuted: false,
      contextBadges: ["Spring launch", "2 deliverables", "Budget aligned"],
      sharedSignals: ["Verified workspace", "Payment rail ready", "Brand review score 4.8"],
      quickReplies: [
        "Tuesday works for me. I can confirm kickoff and share final availability within the hour.",
        "The revised scope looks strong. I only need the final testimonial note before we mark it ready.",
        "Locking this in. I will drop the final concept angle and cutdown timing next.",
      ],
      contextCards: [
        contextCard(
          "northline-deal",
          "Deal room",
          "Contract review is in the final pass.",
          "Usage is limited to organic plus 30-day paid amplification. Legal is waiting on your confirmation of the kickoff slot.",
          "amber",
          BriefcaseBusiness,
        ),
        contextCard(
          "northline-trust",
          "Trust layer",
          "This brand tends to move fast once timing is locked.",
          "Northline responds quickly, has completed creator reviews on-platform, and usually closes scope in one edit round.",
          "cyan",
          ShieldCheck,
        ),
        contextCard(
          "northline-next",
          "Next best move",
          "A short availability reply will unblock the handoff.",
          "If you confirm the kickoff window now, this thread will graduate into the active delivery lane.",
          "emerald",
          Handshake,
        ),
      ],
      messages: [
        message(
          "northline-1",
          "THEM",
          `We loved the ${focus.toLowerCase()} angle in your media kit. Could we anchor the launch around two LinkedIn explainers and one short cutdown?`,
          minutesAgo(now, 108),
        ),
        message(
          "northline-2",
          "ME",
          "That shape works for me. I would keep the first post educational and make the cutdown more operator-forward so it feels native.",
          minutesAgo(now, 82),
          "read",
        ),
        message(
          "northline-3",
          "THEM",
          "Perfect. Sending the draft contract and usage notes now.",
          minutesAgo(now, 44),
          undefined,
          "Draft contract v2",
        ),
        message(
          "northline-4",
          "THEM",
          "Contract edits look good. Can you lock Tuesday for the kickoff room?",
          minutesAgo(now, 18),
        ),
      ],
    },
    {
      id: "drift-talent",
      participant: {
        name: "Drift Talent Agency",
        handle: "@drifttalent",
        role: "AGENCY",
        roleLabel: roleLabel("AGENCY"),
        tagline: "Agency building creator programs that convert, not just launch.",
        location: "Mumbai, India",
        responseLabel: "Replies same day",
        trustNote: "Agency relationship with strong operational follow-through and repeat brand mandates.",
        tone: roleTone("AGENCY"),
      },
      stageLabel: "Representation check-in",
      stageTone: "violet",
      preview: "We can position you for the Q3 SaaS mandates if you want us to package fresh proof blocks.",
      lastActivityAt: minutesAgo(now, 195),
      unreadCount: 0,
      hasActiveDeal: false,
      needsReply: false,
      isArchived: false,
      isMuted: false,
      contextBadges: ["Packaging", "Q3 mandates", "Rate strategy"],
      sharedSignals: ["200+ creators managed", "Fast contracting", "Brand-side operators"],
      quickReplies: [
        "Yes, let us package the recent proof blocks. I want the new case studies to lead the pitch.",
        "I am open to Q3 mandates, but I want us to keep the floor above my current rate band.",
        "Please send the shortlist of mandates first and I will flag the strongest fits.",
      ],
      contextCards: [
        contextCard(
          "drift-packaging",
          "Packaging pass",
          "Agency wants fresher proof blocks.",
          "They are trying to reposition your profile around higher-trust brand relationships rather than broad demand gen campaigns.",
          "violet",
          UsersRound,
        ),
        contextCard(
          "drift-market",
          "Market context",
          "Q3 demand is strongest in SaaS and education.",
          "The agency believes your strongest wedge is credibility-heavy explainers with a tighter proof narrative.",
          "cyan",
          Target,
        ),
      ],
      messages: [
        message(
          "drift-1",
          "THEM",
          `We keep hearing from SaaS teams that they want more operators who can explain complex products without sounding like an ad.`,
          minutesAgo(now, 425),
        ),
        message(
          "drift-2",
          "ME",
          "That is exactly where I want the profile to lean. The last two case studies should help us prove it.",
          minutesAgo(now, 360),
          "read",
        ),
        message(
          "drift-3",
          "THEM",
          "We can position you for the Q3 SaaS mandates if you want us to package fresh proof blocks.",
          minutesAgo(now, 195),
        ),
      ],
    },
    {
      id: "studio-koba",
      participant: {
        name: "Studio Koba",
        handle: "@studiokoba",
        role: "BRAND",
        roleLabel: roleLabel("BRAND"),
        tagline: "Design-forward consumer brand working with thoughtful micro creators.",
        location: "Delhi, India",
        responseLabel: "Replies within 1 day",
        trustNote: "Smaller team, but clear briefs and clean approval cycles.",
        tone: roleTone("BRAND"),
      },
      stageLabel: "Shortlist review",
      stageTone: "rose",
      preview: "You are on the final shortlist. Could you share one example of a softer CTA format you trust?",
      lastActivityAt: minutesAgo(now, 73),
      unreadCount: 1,
      hasActiveDeal: false,
      needsReply: true,
      isArchived: false,
      isMuted: false,
      contextBadges: ["Shortlist", "Soft CTA", "UGC-friendly"],
      sharedSignals: ["Brief clarity high", "Organic-only usage", "Mid-market budget"],
      quickReplies: [
        "Absolutely. I will send one example from a softer CTA format that still landed cleanly.",
        "Happy to share examples. I would keep the CTA framed as a recommendation, not a hard prompt.",
        "I can send two references and note which one matches your tone best.",
      ],
      contextCards: [
        contextCard(
          "koba-brief",
          "Brief note",
          "Creative tone matters more than raw scale here.",
          "The brand is looking for calm, trust-heavy storytelling with a softer conversion handoff.",
          "rose",
          Sparkles,
        ),
        contextCard(
          "koba-fit",
          "Fit signal",
          `${me.split(" ")[0]} is already on the final shortlist.`,
          "This thread is close to a yes. A thoughtful reference reply is more valuable than a fast generic answer.",
          "emerald",
          BellRing,
        ),
      ],
      messages: [
        message(
          "koba-1",
          "THEM",
          "We liked your portfolio pacing. It feels measured and premium.",
          minutesAgo(now, 202),
        ),
        message(
          "koba-2",
          "ME",
          "That is helpful context. I usually bias toward educational framing before I ask for action.",
          minutesAgo(now, 162),
          "read",
        ),
        message(
          "koba-3",
          "THEM",
          "You are on the final shortlist. Could you share one example of a softer CTA format you trust?",
          minutesAgo(now, 73),
        ),
      ],
    },
    {
      id: "ledger-bloom",
      participant: {
        name: "Ledger Bloom",
        handle: "@ledgerbloom",
        role: "BRAND",
        roleLabel: roleLabel("BRAND"),
        tagline: "Fintech team sourcing creators for trust-heavy onboarding education.",
        location: "Remote",
        responseLabel: "Replies within 2 days",
        trustNote: "Archived thread from an older pilot. Useful reference if they reopen the brief.",
        tone: roleTone("BRAND"),
      },
      stageLabel: "Past pilot",
      stageTone: "cyan",
      preview: "Thanks again for the pilot assets. We may reopen this brief later in the quarter.",
      lastActivityAt: minutesAgo(now, 3 * 24 * 60),
      unreadCount: 0,
      hasActiveDeal: false,
      needsReply: false,
      isArchived: true,
      isMuted: false,
      contextBadges: ["Archived", "Pilot closed"],
      sharedSignals: ["Historic proof", "Fintech category", "Possible reopen"],
      quickReplies: [
        "Thanks for the update. Happy to reopen when the next cycle is live.",
        "I am still interested if the brief comes back later in the quarter.",
      ],
      contextCards: [
        contextCard(
          "ledger-archive",
          "Archive reason",
          "This thread is parked, not lost.",
          "Keep it archived for history unless the brand reopens the pilot or asks for refreshed pricing.",
          "cyan",
          Clock3,
        ),
      ],
      messages: [
        message(
          "ledger-1",
          "THEM",
          "Thanks again for the pilot assets. We may reopen this brief later in the quarter.",
          minutesAgo(now, 3 * 24 * 60),
        ),
      ],
    },
    {
      id: "orbit-house",
      participant: {
        name: "Orbit House",
        handle: "@orbithouse",
        role: "AGENCY",
        roleLabel: roleLabel("AGENCY"),
        tagline: "Agency coordinating retail and lifestyle creator mandates.",
        location: "Pune, India",
        responseLabel: "Replies within 1 day",
        trustNote: "Muted because the briefs were broad, but still useful for warm introductions.",
        tone: roleTone("AGENCY"),
      },
      stageLabel: "Muted scouting",
      stageTone: "violet",
      preview: "Circling back with another broad brief. No action needed unless the scope gets tighter.",
      lastActivityAt: minutesAgo(now, 610),
      unreadCount: 0,
      hasActiveDeal: false,
      needsReply: false,
      isArchived: false,
      isMuted: true,
      contextBadges: ["Muted", "Broad brief"],
      sharedSignals: ["Lifestyle roster", "No deal link"],
      quickReplies: [
        "Thanks. Happy to revisit if the brief tightens around education-first storytelling.",
      ],
      contextCards: [
        contextCard(
          "orbit-muted",
          "Why muted",
          "The briefs have been too broad to prioritize.",
          "Keep the relationship warm, but do not let it crowd higher-signal threads in the main list.",
          "violet",
          MessageSquareMore,
        ),
      ],
      messages: [
        message(
          "orbit-1",
          "THEM",
          "Circling back with another broad brief. No action needed unless the scope gets tighter.",
          minutesAgo(now, 610),
        ),
      ],
    },
  ];
}

function buildBrandConversations(user: CurrentUser, now: number): InboxConversation[] {
  const focus = brandFocus(user);

  return [
    {
      id: "aarav-menon",
      participant: {
        name: "Aarav Menon",
        handle: "@aaravmenon",
        role: "CREATOR",
        roleLabel: roleLabel("CREATOR"),
        tagline: "Education-first creator translating product depth into trust-building content.",
        location: "Bengaluru, India",
        responseLabel: "Replies in under 6h",
        trustNote: "Trusted creator with clean delivery history and strong proof density.",
        tone: roleTone("CREATOR"),
      },
      stageLabel: "Brief alignment",
      stageTone: "cyan",
      preview: "The outline looks good. I would tweak the CTA so it feels more operator-native.",
      lastActivityAt: minutesAgo(now, 24),
      unreadCount: 1,
      hasActiveDeal: false,
      needsReply: true,
      isArchived: false,
      isMuted: false,
      contextBadges: [focus, "Creator shortlist", "High trust"],
      sharedSignals: ["Response rate 96%", "Two verified reviews", "Audience synced recently"],
      quickReplies: [
        "That makes sense. Please send the CTA tweak you recommend and we will update the brief.",
        "Agreed. Keep the voice operator-native and tighten the final ask around one action only.",
        "Thanks. If you want, we can lock that CTA change and move the contract to final review today.",
      ],
      contextCards: [
        contextCard(
          "aarav-brief",
          "Brief pressure",
          "This creator is trying to protect authenticity.",
          "A fast but thoughtful reply from your side will help preserve trust and move the deal forward without sounding prescriptive.",
          "cyan",
          Sparkles,
        ),
        contextCard(
          "aarav-fit",
          "Fit reason",
          `${focus} is already a natural category match.`,
          "You shortlisted this creator because their proof blocks show audience trust, not just reach.",
          "amber",
          Target,
        ),
      ],
      messages: [
        message(
          "aarav-1",
          "ME",
          "Sharing the first-pass outline. We want the content to feel useful before it feels promotional.",
          minutesAgo(now, 98),
          "read",
        ),
        message(
          "aarav-2",
          "THEM",
          "The structure works. I would keep the CTA softer and land it as an operator recommendation, not a scripted prompt.",
          minutesAgo(now, 24),
        ),
      ],
    },
    {
      id: "rhea-kapoor",
      participant: {
        name: "Rhea Kapoor",
        handle: "@rheakapoor",
        role: "CREATOR",
        roleLabel: roleLabel("CREATOR"),
        tagline: "Lifestyle creator with disciplined delivery and strong community interaction.",
        location: "Mumbai, India",
        responseLabel: "Replies same day",
        trustNote: "Live deal room. Timelines are the main operational risk to watch.",
        tone: roleTone("CREATOR"),
      },
      stageLabel: "Live delivery",
      stageTone: "emerald",
      preview: "Uploading the cutdown now. I also added a cleaner hook option in case you want it.",
      lastActivityAt: minutesAgo(now, 61),
      unreadCount: 1,
      hasActiveDeal: true,
      needsReply: true,
      isArchived: false,
      isMuted: false,
      contextBadges: ["Deliverable in motion", "Revision ready", "Paid usage"],
      sharedSignals: ["Contract signed", "Assets due today", "Approval SLA 12h"],
      quickReplies: [
        "Received. Please send both hook options and we will return notes within the approval window.",
        "Perfect. We will review the cutdown today and only call for changes if the hook feels off-brief.",
        "Thanks for moving quickly. Once the revised hook lands, we should be able to close this room.",
      ],
      contextCards: [
        contextCard(
          "rhea-delivery",
          "Delivery room",
          "A fast approval response matters more than more feedback.",
          "This thread is already in flight. Keep notes tight so the creator can close the revision without churn.",
          "emerald",
          BriefcaseBusiness,
        ),
        contextCard(
          "rhea-proof",
          "Proof context",
          "This creator usually outperforms on saves and inbound questions.",
          "If the hook is working, resist over-editing. Their strongest results come from keeping the voice intact.",
          "cyan",
          ShieldCheck,
        ),
      ],
      messages: [
        message(
          "rhea-1",
          "THEM",
          "Locking final shoot today. I will send the first cutdown before dinner.",
          minutesAgo(now, 190),
        ),
        message(
          "rhea-2",
          "ME",
          "Great. We only need the product close-up and a cleaner opening line if you can fit it in.",
          minutesAgo(now, 150),
          "read",
        ),
        message(
          "rhea-3",
          "THEM",
          "Uploading the cutdown now. I also added a cleaner hook option in case you want it.",
          minutesAgo(now, 61),
          undefined,
          "Cutdown v3.mp4",
        ),
      ],
    },
    {
      id: "drift-sourcing",
      participant: {
        name: "Drift Talent Agency",
        handle: "@drifttalent",
        role: "AGENCY",
        roleLabel: roleLabel("AGENCY"),
        tagline: "Agency sourcing and packaging creators for premium briefs.",
        location: "Mumbai, India",
        responseLabel: "Replies in under 5h",
        trustNote: "Strong agency partner when a brief needs breadth without losing operator context.",
        tone: roleTone("AGENCY"),
      },
      stageLabel: "Talent sourcing",
      stageTone: "violet",
      preview: "We can send a tighter shortlist by tomorrow if you confirm whether you want proof-heavy or broad-reach profiles first.",
      lastActivityAt: minutesAgo(now, 212),
      unreadCount: 0,
      hasActiveDeal: false,
      needsReply: false,
      isArchived: false,
      isMuted: false,
      contextBadges: ["Agency assist", "Shortlist build", "Q3 brief"],
      sharedSignals: ["200+ creators", "Data-backed briefs", "Fast contracting"],
      quickReplies: [
        "Lead with proof-heavy profiles first. We care more about trust than sheer audience scale.",
        "Please send two lanes: proof-heavy first, broad reach second.",
        "Keep the shortlist tight. Eight high-conviction profiles are better than twenty loose matches.",
      ],
      contextCards: [
        contextCard(
          "drift-shortlist",
          "Shortlist move",
          "The agency is waiting on one preference call.",
          "Tell them whether you want proof density or reach first. That single answer should sharpen the candidate list quickly.",
          "violet",
          UsersRound,
        ),
      ],
      messages: [
        message(
          "drift-brand-1",
          "THEM",
          "We can send a tighter shortlist by tomorrow if you confirm whether you want proof-heavy or broad-reach profiles first.",
          minutesAgo(now, 212),
        ),
      ],
    },
    {
      id: "tanya-das",
      participant: {
        name: "Tanya Das",
        handle: "@tanyadas",
        role: "CREATOR",
        roleLabel: roleLabel("CREATOR"),
        tagline: "Beauty creator with strong product demo retention.",
        location: "Kolkata, India",
        responseLabel: "Replies within 1 day",
        trustNote: "Archived after the last seasonal campaign closed.",
        tone: roleTone("CREATOR"),
      },
      stageLabel: "Completed campaign",
      stageTone: "amber",
      preview: "Thanks again for the smooth close-out. Happy to reconnect next season.",
      lastActivityAt: minutesAgo(now, 5 * 24 * 60),
      unreadCount: 0,
      hasActiveDeal: false,
      needsReply: false,
      isArchived: true,
      isMuted: false,
      contextBadges: ["Archived", "Completed"],
      sharedSignals: ["Closed cleanly", "Useful reference thread"],
      quickReplies: [
        "Thanks again. We will circle back when the next seasonal brief opens.",
      ],
      contextCards: [
        contextCard(
          "tanya-archive",
          "Archive note",
          "Closed thread from a completed campaign.",
          "Keep this around for memory and future trust context, but let it stay out of the active list.",
          "amber",
          Clock3,
        ),
      ],
      messages: [
        message(
          "tanya-1",
          "THEM",
          "Thanks again for the smooth close-out. Happy to reconnect next season.",
          minutesAgo(now, 5 * 24 * 60),
        ),
      ],
    },
    {
      id: "naomi-reed",
      participant: {
        name: "Naomi Reed",
        handle: "@naomireed",
        role: "CREATOR",
        roleLabel: roleLabel("CREATOR"),
        tagline: "Tech reviewer who prefers async discussions over frequent pings.",
        location: "Remote",
        responseLabel: "Replies within 2 days",
        trustNote: "Muted to reduce noise while the creator decides whether to re-enter the pipeline.",
        tone: roleTone("CREATOR"),
      },
      stageLabel: "Muted warm thread",
      stageTone: "rose",
      preview: "Following up later once I decide whether the category fit is strong enough.",
      lastActivityAt: minutesAgo(now, 880),
      unreadCount: 0,
      hasActiveDeal: false,
      needsReply: false,
      isArchived: false,
      isMuted: true,
      contextBadges: ["Muted", "Warm but slow"],
      sharedSignals: ["No deal link", "Soft interest only"],
      quickReplies: [
        "No rush. Circle back if the category fit strengthens and we can revisit the thread.",
      ],
      contextCards: [
        contextCard(
          "naomi-muted",
          "Why muted",
          "This is a low-urgency thread.",
          "The creator is curious but unconvinced. Keep it muted until the brief gets sharper or the fit improves.",
          "rose",
          MessageSquareMore,
        ),
      ],
      messages: [
        message(
          "naomi-1",
          "THEM",
          "Following up later once I decide whether the category fit is strong enough.",
          minutesAgo(now, 880),
        ),
      ],
    },
  ];
}

function buildAgencyConversations(user: CurrentUser, now: number): InboxConversation[] {
  const focus = agencyFocus(user);

  return [
    {
      id: "northline-mandate",
      participant: {
        name: "Northline Cloud",
        handle: "@northlinecloud",
        role: "BRAND",
        roleLabel: roleLabel("BRAND"),
        tagline: "Brand team sourcing creators for thoughtful B2B launches.",
        location: "Bengaluru, India",
        responseLabel: "Replies in under 4h",
        trustNote: "High-signal brand mandate with real budget and fast approvals.",
        tone: roleTone("BRAND"),
      },
      stageLabel: "Mandate brief",
      stageTone: "amber",
      preview: "If you can bring three proof-heavy creator options by tomorrow, we can lock the shortlist review.",
      lastActivityAt: minutesAgo(now, 17),
      unreadCount: 1,
      hasActiveDeal: false,
      needsReply: true,
      isArchived: false,
      isMuted: false,
      contextBadges: [focus, "Brand mandate", "Shortlist deadline"],
      sharedSignals: ["Budget confirmed", "Review window set", "Team-ready workspace"],
      quickReplies: [
        "Yes. We will send three proof-heavy creator options by tomorrow morning.",
        "Confirmed. We will bias for trust and audience quality over raw reach in the shortlist.",
        "Understood. I will bring three profiles with stronger proof blocks and clean response history.",
      ],
      contextCards: [
        contextCard(
          "northline-mandate-card",
          "Mandate pressure",
          "The brand needs shortlist confidence quickly.",
          "A crisp acknowledgment plus shortlist ETA will reassure the team that the agency is in control of the motion.",
          "amber",
          Building2,
        ),
        contextCard(
          "northline-ops-card",
          "Operational lens",
          "Agency value is speed plus curation here.",
          "You are not being evaluated on volume. You are being evaluated on whether the shortlist feels inevitable.",
          "violet",
          UsersRound,
        ),
      ],
      messages: [
        message(
          "northline-agency-1",
          "THEM",
          "If you can bring three proof-heavy creator options by tomorrow, we can lock the shortlist review.",
          minutesAgo(now, 17),
        ),
      ],
    },
    {
      id: "naina-verma",
      participant: {
        name: "Naina Verma",
        handle: "@nainaverma",
        role: "CREATOR",
        roleLabel: roleLabel("CREATOR"),
        tagline: "Creator with strong pacing, fast revisions, and premium brand fit.",
        location: "Delhi, India",
        responseLabel: "Replies same day",
        trustNote: "Live creator room with a delivery milestone due this week.",
        tone: roleTone("CREATOR"),
      },
      stageLabel: "Content approval",
      stageTone: "emerald",
      preview: "Sharing the revised voiceover now. I kept the pacing tighter after your notes.",
      lastActivityAt: minutesAgo(now, 69),
      unreadCount: 1,
      hasActiveDeal: true,
      needsReply: true,
      isArchived: false,
      isMuted: false,
      contextBadges: ["Live campaign", "Revision", "Premium fit"],
      sharedSignals: ["Signed contract", "Approval deadline today", "Creator response rate 98%"],
      quickReplies: [
        "Received. I will review the revised voiceover now and return a single clean note pass.",
        "Looks good. If the pacing feels right, we should be able to clear this without another revision round.",
        "Thanks for the fast turnaround. I will send consolidated approval notes shortly.",
      ],
      contextCards: [
        contextCard(
          "naina-delivery",
          "Creator room",
          "Revision round is close to done.",
          "The creator already moved quickly. Protect their momentum by avoiding fragmented notes from the brand side.",
          "emerald",
          BriefcaseBusiness,
        ),
        contextCard(
          "naina-trust",
          "Trust cue",
          "This creator is one of the agency's reliable closers.",
          "Keep the feedback decisive. Their strongest trait is speed under tight timelines.",
          "cyan",
          ShieldCheck,
        ),
      ],
      messages: [
        message(
          "naina-1",
          "ME",
          "Please tighten the voiceover by five seconds and make the opening more product-led.",
          minutesAgo(now, 181),
          "read",
        ),
        message(
          "naina-2",
          "THEM",
          "Sharing the revised voiceover now. I kept the pacing tighter after your notes.",
          minutesAgo(now, 69),
          undefined,
          "Voiceover rev2.wav",
        ),
      ],
    },
    {
      id: "loopframe-retainer",
      participant: {
        name: "Loopframe",
        handle: "@loopframe",
        role: "BRAND",
        roleLabel: roleLabel("BRAND"),
        tagline: "Growth team running recurring creator partnerships on retainer.",
        location: "Remote",
        responseLabel: "Replies within 6h",
        trustNote: "Steady brand relationship with monthly campaign rhythm.",
        tone: roleTone("BRAND"),
      },
      stageLabel: "Retainer planning",
      stageTone: "violet",
      preview: "We are ready for the monthly creator pod review once you send the audience-fit notes.",
      lastActivityAt: minutesAgo(now, 230),
      unreadCount: 0,
      hasActiveDeal: true,
      needsReply: false,
      isArchived: false,
      isMuted: false,
      contextBadges: ["Retainer", "Pod review", "Audience fit"],
      sharedSignals: ["Repeat client", "Monthly planning", "Shared dashboard"],
      quickReplies: [
        "We will send the audience-fit notes before EOD so the pod review stays on schedule.",
        "Understood. Expect the pod review pack and creator rationale in the next few hours.",
      ],
      contextCards: [
        contextCard(
          "loopframe-retainer-card",
          "Retainer motion",
          "This relationship rewards consistency more than flair.",
          "The best reply is one that confirms delivery and keeps the brand feeling calmly informed.",
          "violet",
          Handshake,
        ),
      ],
      messages: [
        message(
          "loopframe-1",
          "THEM",
          "We are ready for the monthly creator pod review once you send the audience-fit notes.",
          minutesAgo(now, 230),
        ),
      ],
    },
    {
      id: "kabir-singh",
      participant: {
        name: "Kabir Singh",
        handle: "@kabirsingh",
        role: "CREATOR",
        roleLabel: roleLabel("CREATOR"),
        tagline: "Creator previously managed for seasonal campaigns.",
        location: "Jaipur, India",
        responseLabel: "Replies within 1 day",
        trustNote: "Archived talent thread after campaign completion.",
        tone: roleTone("CREATOR"),
      },
      stageLabel: "Closed collaboration",
      stageTone: "amber",
      preview: "Appreciate the support on the winter launch. Let me know if a similar brief opens later.",
      lastActivityAt: minutesAgo(now, 7 * 24 * 60),
      unreadCount: 0,
      hasActiveDeal: false,
      needsReply: false,
      isArchived: true,
      isMuted: false,
      contextBadges: ["Archived", "Past talent"],
      sharedSignals: ["Closed cleanly", "Good to keep for memory"],
      quickReplies: [
        "Thanks again. We will reach back out when a similar mandate opens.",
      ],
      contextCards: [
        contextCard(
          "kabir-archive",
          "Archive reason",
          "Past creator relationship kept for memory.",
          "Useful reference for future brand matches, but not urgent enough to stay in the active queue.",
          "amber",
          Clock3,
        ),
      ],
      messages: [
        message(
          "kabir-1",
          "THEM",
          "Appreciate the support on the winter launch. Let me know if a similar brief opens later.",
          minutesAgo(now, 7 * 24 * 60),
        ),
      ],
    },
    {
      id: "studio-arch",
      participant: {
        name: "Studio Arch",
        handle: "@studioarch",
        role: "BRAND",
        roleLabel: roleLabel("BRAND"),
        tagline: "Lifestyle brand sharing occasional inbound asks.",
        location: "Pune, India",
        responseLabel: "Replies within 1 day",
        trustNote: "Muted until the mandate becomes more concrete.",
        tone: roleTone("BRAND"),
      },
      stageLabel: "Muted inbound",
      stageTone: "rose",
      preview: "We may have something for your roster next month once the brief is tighter.",
      lastActivityAt: minutesAgo(now, 1305),
      unreadCount: 0,
      hasActiveDeal: false,
      needsReply: false,
      isArchived: false,
      isMuted: true,
      contextBadges: ["Muted", "Unclear mandate"],
      sharedSignals: ["Warm lead only"],
      quickReplies: [
        "Sounds good. Keep us posted once the brief is more concrete and we can reopen the thread.",
      ],
      contextCards: [
        contextCard(
          "studio-muted",
          "Why muted",
          "Too early to allocate operator time here.",
          "The brand is warm, but the mandate is still fuzzy. Let this sit quietly until scope improves.",
          "rose",
          MessageSquareMore,
        ),
      ],
      messages: [
        message(
          "studio-arch-1",
          "THEM",
          "We may have something for your roster next month once the brief is tighter.",
          minutesAgo(now, 1305),
        ),
      ],
    },
  ];
}

export function buildInboxExperience(user: CurrentUser): InboxExperience {
  const now = Date.now();

  if (user.systemRole === "BRAND") {
    return {
      kicker: "Relationship ops",
      title: "Run creator conversations like operating threads, not scattered DMs.",
      description:
        "Tierloom inbox keeps the message room tied to fit, trust, deal timing, and creator context. It stays one-to-one so accountability never disappears into a group thread.",
      roleLabel: "Brand inbox",
      composerHint: "Reply with context, keep briefs crisp, and move the next decision forward.",
      emptyStateTitle: "No brand threads match that search.",
      emptyStateBody:
        "Try a broader search, switch back to all threads, or reopen an archived creator relationship.",
      conversations: buildBrandConversations(user, now),
    };
  }

  if (user.systemRole === "AGENCY") {
    return {
      kicker: "Coordination layer",
      title: "Keep brands and creators in motion from one clean relationship room.",
      description:
        "For agencies, messaging is not just chat. It is handoff management, shortlist pacing, creator support, and brand confidence, all kept inside direct one-to-one rooms.",
      roleLabel: "Agency inbox",
      composerHint: "Reply with clarity, remove ambiguity, and protect momentum across both sides.",
      emptyStateTitle: "No agency threads match that view.",
      emptyStateBody:
        "Switch filters, search a brand or creator directly, or restore a muted thread when the mandate sharpens.",
      conversations: buildAgencyConversations(user, now),
    };
  }

  return {
    kicker: "Direct relationship layer",
    title: "Keep brand and agency conversations moving without losing trust context.",
    description:
      "Messaging on Tierloom should feel closer to LinkedIn than to a generic support chat. Every room is one-to-one, identity-rich, and connected to proof, timing, and deal motion.",
    roleLabel: "Creator inbox",
    composerHint: "Reply with confidence, protect your positioning, and keep the next step explicit.",
    emptyStateTitle: "No creator threads match that search.",
    emptyStateBody:
      "Try a different name, open the unread filter, or restore an archived relationship if you need older context.",
    conversations: buildCreatorConversations(user, now),
  };
}

export function buildInboxMetrics(
  role: CurrentUser["systemRole"],
  conversations: InboxConversation[],
): InboxMetric[] {
  const activeThreads = conversations.filter((conversation) => !conversation.isArchived);
  const unreadThreads = activeThreads.filter((conversation) => conversation.unreadCount > 0);
  const needsReply = activeThreads.filter((conversation) => conversation.needsReply);
  const activeDeals = activeThreads.filter((conversation) => conversation.hasActiveDeal);

  if (role === "BRAND") {
    return [
      {
        label: "Open creator threads",
        value: `${activeThreads.length}`,
        detail: "One room per counterparty. No group sprawl.",
        icon: MessageSquareMore,
        tone: "amber",
      },
      {
        label: "Awaiting brand reply",
        value: `${needsReply.length}`,
        detail: "Threads where your decision is the current bottleneck.",
        icon: BellRing,
        tone: "rose",
      },
      {
        label: "Live deal rooms",
        value: `${activeDeals.length}`,
        detail: "Conversations already linked to delivery pressure.",
        icon: BriefcaseBusiness,
        tone: "emerald",
      },
    ];
  }

  if (role === "AGENCY") {
    return [
      {
        label: "Open relationship threads",
        value: `${activeThreads.length}`,
        detail: "Direct rooms across brands and creators only.",
        icon: UsersRound,
        tone: "violet",
      },
      {
        label: "Needs follow-up",
        value: `${needsReply.length}`,
        detail: "Threads that need operator movement from the agency side.",
        icon: BellRing,
        tone: "amber",
      },
      {
        label: "Live execution rooms",
        value: `${activeDeals.length}`,
        detail: "Creator or brand conversations tied to active delivery.",
        icon: BriefcaseBusiness,
        tone: "emerald",
      },
    ];
  }

  return [
    {
      label: "Open threads",
      value: `${activeThreads.length}`,
      detail: "Direct rooms with brands and agencies only.",
      icon: MessageSquareMore,
      tone: "cyan",
    },
    {
      label: "Unread pressure",
      value: `${unreadThreads.length}`,
      detail: "Conversations with a fresh ask waiting on you.",
      icon: BellRing,
      tone: "amber",
    },
    {
      label: "Live deal rooms",
      value: `${activeDeals.length}`,
      detail: "Threads already connected to delivery or negotiation.",
      icon: BriefcaseBusiness,
      tone: "violet",
    },
  ];
}

export function formatConversationTime(timestamp: number) {
  const diff = Date.now() - timestamp;
  const minute = 60 * 1000;
  const hour = 60 * minute;
  const day = 24 * hour;

  if (diff < hour) {
    return `${Math.max(1, Math.round(diff / minute))}m`;
  }

  if (diff < day) {
    return `${Math.max(1, Math.round(diff / hour))}h`;
  }

  if (diff < day * 2) {
    return "Yesterday";
  }

  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
  }).format(timestamp);
}

export function formatMessageTime(timestamp: number) {
  return new Intl.DateTimeFormat("en", {
    hour: "numeric",
    minute: "2-digit",
  }).format(timestamp);
}
