import type { LucideIcon } from "lucide-react";
import {
  BadgeCheck,
  BookUser,
  BriefcaseBusiness,
  Compass,
  Globe2,
  Radar,
  Sparkles,
  Telescope,
  UsersRound,
  Waves,
} from "lucide-react";

import {
  generateFallbackPublicCreatorProfile,
  type PublicCreatorProfile,
} from "@/features/profile/data";
import type { CurrentUser, SystemRole } from "@/features/auth/types";
import { formatEnumLabel } from "@/features/auth/utils";

export const discoverModes = [
  {
    value: "CURATED",
    label: "Curated",
    description: "Best-fit creators based on role context and product signals.",
  },
  {
    value: "VERIFIED",
    label: "Verified",
    description: "Creators whose trust layer and proof packaging feel strongest.",
  },
  {
    value: "OPEN",
    label: "Open To Work",
    description: "People who feel commercially ready right now.",
  },
  {
    value: "EMERGING",
    label: "Emerging",
    description: "Rising creators with strong directional potential.",
  },
  {
    value: "SAVED",
    label: "Saved",
    description: "Your local shortlist for the next move.",
  },
] as const;

export type DiscoverMode = (typeof discoverModes)[number]["value"];
type Tone = "cyan" | "amber" | "emerald" | "violet" | "rose";

export type DiscoverStat = {
  label: string;
  value: string;
  detail: string;
  icon: LucideIcon;
};

export type DiscoverCollection = {
  label: string;
  title: string;
  description: string;
};

export type DiscoverInsight = {
  label: string;
  value: string;
  detail: string;
};

export type DiscoverCreator = {
  username: string;
  displayName: string;
  headline: string;
  tagline: string;
  location: string;
  primaryPlatform: string;
  rateLabel: string;
  availabilityLabel: string;
  profileStateLabel: string;
  featuredProofTitle: string;
  reasonLabel: string;
  reasonBody: string;
  responseLabel: string;
  collectionLabel: string;
  niches: string[];
  contentTypes: string[];
  trustChips: string[];
  skills: string[];
  tone: Tone;
  modes: DiscoverMode[];
};

export type DiscoverExperience = {
  kicker: string;
  title: string;
  description: string;
  roleLabel: string;
  boardTitle: string;
  boardDescription: string;
  roleAccent: string;
  stats: DiscoverStat[];
  collections: DiscoverCollection[];
  insights: DiscoverInsight[];
  creators: DiscoverCreator[];
};

const creatorSeeds = [
  "aisha.rao",
  "neel.stories",
  "tara.builds",
  "riya.frames",
  "dev.mint",
  "anika.voice",
  "leo.cuts",
  "sana.scope",
  "mira.operator",
  "arjun.loop",
  "nina.proof",
  "kabir.research",
] as const;

function hashString(value: string) {
  return value.split("").reduce((accumulator, character) => {
    return (accumulator * 33 + character.charCodeAt(0)) >>> 0;
  }, 17);
}

function getTargetNiches(user: CurrentUser) {
  if (user.systemRole === "CREATOR") {
    return user.creatorProfile?.niches?.map(formatEnumLabel).slice(0, 2) ?? [
      "Education",
      "SaaS",
    ];
  }

  if (user.systemRole === "BRAND") {
    return user.brandProfile?.targetNiches?.map(formatEnumLabel).slice(0, 2) ?? [
      "Education",
      "Technology",
    ];
  }

  return user.agencyProfile?.specializations?.map(formatEnumLabel).slice(0, 2) ?? [
    "Campaign Management",
    "Creative Strategy",
  ];
}

function getRoleLabel(role: SystemRole) {
  if (role === "CREATOR") {
    return "Peer discovery";
  }

  if (role === "BRAND") {
    return "Creator discovery";
  }

  return "Roster discovery";
}

function buildDiscoverCreator(
  profile: PublicCreatorProfile,
  index: number,
  user: CurrentUser,
  targetNiches: string[],
): DiscoverCreator {
  const hash = hashString(profile.username);
  const verified = index % 2 === 0 || hash % 3 === 0;
  const open = /open|available/i.test(profile.availabilityLabel);
  const emerging = !verified || hash % 5 === 0;
  const sharedNiche = profile.niches.find((niche) => targetNiches.includes(niche));
  const tone = (["cyan", "amber", "emerald", "violet", "rose"] as const)[
    index % 5
  ];

  const roleReason =
    user.systemRole === "CREATOR"
      ? {
          reasonLabel: sharedNiche
            ? `${sharedNiche} benchmark`
            : "Creator benchmark",
          reasonBody:
            "Useful for reading how peer creators frame proof, formats, and commercial clarity.",
          responseLabel: verified ? "Strong proof packaging" : "Directional growth signal",
          collectionLabel: verified ? "Benchmark set" : "Emerging peers",
        }
      : user.systemRole === "BRAND"
        ? {
            reasonLabel: sharedNiche
              ? `${sharedNiche} shortlist fit`
              : "Campaign fit signal",
            reasonBody:
              "Identity, proof, and format language already align closely with how your team evaluates creator fit.",
            responseLabel: open ? "Looks available now" : "Worth warming up",
            collectionLabel: verified ? "Verified shortlist" : "Emerging shortlist",
          }
        : {
            reasonLabel: sharedNiche
              ? `${sharedNiche} pod candidate`
              : "Roster-building signal",
            reasonBody:
              "This creator could fit a specialized pod where proof density and response quality both matter.",
            responseLabel: open ? "Ready for pitching" : "Strong future roster add",
            collectionLabel: verified ? "High-trust pod" : "Development lane",
          };

  return {
    username: profile.username,
    displayName: profile.displayName,
    headline: profile.headline,
    tagline: profile.tagline,
    location: profile.location,
    primaryPlatform: profile.primaryPlatform,
    rateLabel: profile.rateLabel,
    availabilityLabel: profile.availabilityLabel,
    profileStateLabel: profile.profileStateLabel,
    featuredProofTitle: profile.proofBlocks[0]?.title ?? "Proof block available",
    reasonLabel: roleReason.reasonLabel,
    reasonBody: roleReason.reasonBody,
    responseLabel: roleReason.responseLabel,
    collectionLabel: roleReason.collectionLabel,
    niches: profile.niches,
    contentTypes: profile.contentTypes,
    trustChips: profile.trustChips,
    skills: profile.skills,
    tone,
    modes: [
      "CURATED",
      ...(verified ? (["VERIFIED"] as const) : []),
      ...(open ? (["OPEN"] as const) : []),
      ...(emerging ? (["EMERGING"] as const) : []),
    ],
  };
}

function creatorExperience(user: CurrentUser, creators: DiscoverCreator[]): DiscoverExperience {
  const targetNiches = getTargetNiches(user);

  return {
    kicker: "Peer discovery network",
    title: "Use discovery to read the market, not just to browse profiles.",
    description:
      "For creators, Discover works as a benchmark and collaboration surface. It helps you study how other creators package proof, signal commercial readiness, and shape their public trust layer.",
    roleLabel: getRoleLabel(user.systemRole),
    boardTitle: "Peer signals and future collaborators",
    boardDescription:
      "The board stays open and editorial so creators can compare positioning, proof, and niche language without feeling trapped in a resume directory.",
    roleAccent: "from-cyan-300/26 via-sky-300/16 to-violet-300/16",
    stats: [
      {
        label: "Closest market lane",
        value: targetNiches.join(" x "),
        detail: "Where your own creator identity is currently strongest.",
        icon: Compass,
      },
      {
        label: "Best use of Discover",
        value: "Benchmark proof packaging",
        detail: "Study how strong creators frame trust and commercial fit.",
        icon: BookUser,
      },
      {
        label: "Collaboration angle",
        value: "Pod and peer potential",
        detail: "Find adjacent creators whose format or niche complements yours.",
        icon: Waves,
      },
    ],
    collections: [
      {
        label: "Benchmark set",
        title: "Proof-rich peers",
        description: "Creators worth studying for public narrative and trust presentation.",
      },
      {
        label: "Collab lane",
        title: "Adjacent creators",
        description: "People whose format or niche pairing could create stronger future pods.",
      },
      {
        label: "Emerging",
        title: "Rising voices",
        description: "Creators with strong directional momentum even before full proof depth.",
      },
    ],
    insights: [
      {
        label: "What stands out",
        value: "The best creators package proof like a buyer-facing story, not an archive.",
        detail: "This is the biggest pattern Discover should help reveal.",
      },
      {
        label: "Use case",
        value: "Benchmark before you revise your public identity.",
        detail: "See how the strongest peers handle niche language, rate clarity, and proof blocks.",
      },
      {
        label: "Future build",
        value: "Discover should later support saved collaboration lists and pod planning.",
        detail: "That would make creator-side relationship building much more powerful.",
      },
    ],
    creators,
  };
}

function brandExperience(user: CurrentUser, creators: DiscoverCreator[]): DiscoverExperience {
  const targetNiches = getTargetNiches(user);
  const workspaceLabel =
    user.brandProfile?.companyName || user.ownedWorkspaces[0]?.name || "Brand workspace";

  return {
    kicker: "Creator search and shortlist",
    title: "Discover should feel like building conviction, not scrolling a directory.",
    description:
      "For brands, Discover is where campaign strategy turns into a shortlist. It emphasizes fit, proof, response potential, and creative clarity instead of overwhelming the team with generic profile cards.",
    roleLabel: getRoleLabel(user.systemRole),
    boardTitle: `Shortlist board for ${workspaceLabel}`,
    boardDescription:
      "This surface is intentionally wide and calm so operators can compare creators, save candidates, and carry confidence into Campaigns.",
    roleAccent: "from-amber-300/24 via-orange-300/16 to-cyan-300/14",
    stats: [
      {
        label: "Primary target",
        value: targetNiches.join(" x "),
        detail: "The strongest niche lane for current campaign planning.",
        icon: Telescope,
      },
      {
        label: "Search behavior",
        value: "Proof before scale",
        detail: "Prioritize trust and format alignment before audience volume.",
        icon: BadgeCheck,
      },
      {
        label: "Shortlist style",
        value: "Curate locally, move to Campaigns later",
        detail: "Discover should help teams think before they operationalize.",
        icon: BriefcaseBusiness,
      },
    ],
    collections: [
      {
        label: "Verified shortlist",
        title: "High-trust creators",
        description: "The people whose proof, clarity, and availability feel strongest right now.",
      },
      {
        label: "Open now",
        title: "Campaign-ready talent",
        description: "Creators who look commercially responsive for immediate programs.",
      },
      {
        label: "Emerging shortlist",
        title: "Rising creators",
        description: "Worth saving early when the brand wants directional upside.",
      },
    ],
    insights: [
      {
        label: "Decision principle",
        value: "Shortlist density matters more than feed-like volume.",
        detail: "A smaller board of strong-fit creators is usually the better operator experience.",
      },
      {
        label: "Trust signal",
        value: "Clear proof blocks reduce briefing friction later.",
        detail: "The right creator should already feel easy to understand on the page.",
      },
      {
        label: "Future build",
        value: "Saved lists should become shareable workspace shortlists next.",
        detail: "That would connect Discover directly into team-based campaign planning.",
      },
    ],
    creators,
  };
}

function agencyExperience(user: CurrentUser, creators: DiscoverCreator[]): DiscoverExperience {
  const targetNiches = getTargetNiches(user);
  const workspaceLabel =
    user.agencyProfile?.agencyName || user.ownedWorkspaces[0]?.name || "Agency workspace";

  return {
    kicker: "Roster and pod discovery",
    title: "Discover creators the way an agency actually builds a roster: by fit, proof, and pod potential.",
    description:
      "For agencies, discovery is not just search. It is relationship design. This surface helps the team identify who belongs in high-trust pods, who is ready for pitching, and who should be nurtured over time.",
    roleLabel: getRoleLabel(user.systemRole),
    boardTitle: `Roster board for ${workspaceLabel}`,
    boardDescription:
      "Agencies need to see creators as future pods and service packages, so the board is designed around strategic grouping instead of one-by-one profile consumption.",
    roleAccent: "from-violet-300/24 via-fuchsia-300/16 to-cyan-300/14",
    stats: [
      {
        label: "Current roster gravity",
        value: targetNiches.join(" x "),
        detail: "The category lane most likely to improve near-term pitching.",
        icon: UsersRound,
      },
      {
        label: "Best agency use",
        value: "Build pods, not only lists",
        detail: "Think in packages of talent and proof, not isolated creators.",
        icon: Waves,
      },
      {
        label: "Pitch readiness",
        value: "Open and verified first",
        detail: "That combination usually gets pods client-ready the fastest.",
        icon: Radar,
      },
    ],
    collections: [
      {
        label: "High-trust pod",
        title: "Pitch-ready talent",
        description: "The fastest route to a convincing client pod.",
      },
      {
        label: "Development lane",
        title: "Creators to nurture",
        description: "Strong signal, but still worth shaping before client-facing use.",
      },
      {
        label: "Open roster",
        title: "Available now",
        description: "Creators that could move quickly into active briefs.",
      },
    ],
    insights: [
      {
        label: "Agency advantage",
        value: "Treat discovery as packaging, not only search.",
        detail: "That is what makes the agency layer strategically different from a brand shortlist.",
      },
      {
        label: "Pod heuristic",
        value: "Pair complementary formats and proof styles, not just similar niches.",
        detail: "That makes creator groups more resilient in client pitches.",
      },
      {
        label: "Future build",
        value: "Saved discoveries should become named pods and client-ready lineups.",
        detail: "That would make this page a real agency operating surface.",
      },
    ],
    creators,
  };
}

export function buildDiscoverExperience(user: CurrentUser): DiscoverExperience {
  const targetNiches = getTargetNiches(user);
  const creators = creatorSeeds
    .filter((username) => username !== user.username)
    .map((username, index) =>
      buildDiscoverCreator(
        generateFallbackPublicCreatorProfile(username),
        index,
        user,
        targetNiches,
      ),
    );

  if (user.systemRole === "BRAND") {
    return brandExperience(user, creators);
  }

  if (user.systemRole === "AGENCY") {
    return agencyExperience(user, creators);
  }

  return creatorExperience(user, creators);
}
