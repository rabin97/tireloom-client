import type { LucideIcon } from "lucide-react";
import {
  BadgeCheck,
  Compass,
  FileStack,
  Handshake,
  Megaphone,
  Radar,
  Sparkles,
  UsersRound,
  Video,
} from "lucide-react";

import type { CurrentUser, SystemRole } from "@/features/auth/types";
import { formatEnumLabel, getOwnedWorkspace } from "@/features/auth/utils";
import {
  generateFallbackPublicCreatorProfile,
  type PublicCreatorProfile,
} from "@/features/profile/data";

export const discoverModes = [
  {
    value: "ALL",
    label: "All signals",
    description:
      "A mixed feed of creator proof, brand updates, agency moves, opportunities, research, and momentum.",
  },
  {
    value: "VIDEO",
    label: "Video + UGC",
    description:
      "Short-form proof, UGC drops, creator reels, and moving brand stories.",
  },
  {
    value: "OPPORTUNITIES",
    label: "Open calls",
    description:
      "Casting calls, job and joining updates, branch openings, open briefs, and invite-worthy posts.",
  },
  {
    value: "RESEARCH",
    label: "Research",
    description:
      "Audience notes, creator benchmarks, POV reports, and post-campaign learning loops.",
  },
  {
    value: "MOMENTUM",
    label: "Momentum",
    description:
      "Achievements, launches, branch openings, roster additions, hiring notes, and public movement.",
  },
  {
    value: "SAVED",
    label: "Saved board",
    description:
      "Your private board of posts worth following up on, learning from, or acting on later.",
  },
] as const;

export const discoverRoleFilters = [
  { value: "ALL_ROLES", label: "All roles" },
  { value: "CREATOR", label: "Creators" },
  { value: "BRAND", label: "Brands" },
  { value: "AGENCY", label: "Agencies" },
] as const;

export type DiscoverMode = (typeof discoverModes)[number]["value"];
export type DiscoverRoleFilter = (typeof discoverRoleFilters)[number]["value"];

type Tone = "cyan" | "amber" | "emerald" | "violet" | "rose";
type MediaKind =
  | "video"
  | "document"
  | "announcement"
  | "research"
  | "photo"
  | "text";

export type DiscoverPostMetric = {
  label: string;
  value: string;
};

export type DiscoverStat = {
  label: string;
  value: string;
  detail: string;
  icon: LucideIcon;
};

export type DiscoverGuide = {
  role: SystemRole;
  title: string;
  description: string;
  postTypes: string[];
  sourceLabel: string;
};

export type DiscoverInteractionHint = {
  label: string;
  description: string;
};

export type DiscoverTemplate = {
  id: string;
  label: string;
  description: string;
  formatLabel: string;
  seedTitle: string;
  seedBody: string;
  tags: string[];
  modes: DiscoverMode[];
  signalActionLabel: string;
};

export type DiscoverComment = {
  id: string;
  authorName: string;
  authorRoleLabel: string;
  body: string;
  timestampLabel: string;
};

export type DiscoverRepostContext = {
  kind: "SIMPLE" | "QUOTE" | string;
  original: {
    id: string;
    type: "post" | "campaign";
    title: string;
    actorName?: string;
    actorHandle?: string;
    body?: string;
    formatLabel?: string;
    mediaKind?: MediaKind;
    mediaTitle?: string;
    mediaMeta?: string;
    mediaMetric?: string;
    mediaUrl?: string;
    previewImageUrl?: string;
    durationLabel?: string;
    mediaAspectRatio?: string;
    documentPageCount?: number;
    mediaImages?: string[];
  } | null;
};

export type DiscoverPost = {
  id: string;
  role: SystemRole;
  dataSource?: "server" | "fallback" | "local";
  actorName: string;
  actorHandle: string;
  actorTagline: string;
  actorRoleLabel: string;
  location: string;
  timestampLabel: string;
  tone: Tone;
  formatLabel: string;
  typeLabel: string;
  title: string;
  body: string;
  mediaKind: MediaKind;
  mediaTitle: string;
  mediaMeta: string;
  mediaMetric: string;
  mediaUrl?: string;
  previewImageUrl?: string;
  durationLabel?: string;
  mediaAspectRatio?: string;
  documentPageCount?: number;
  mediaImages?: string[];
  tierLabel?: string;
  connectionLabel?: string;
  verified?: boolean;
  metrics?: DiscoverPostMetric[];
  highlights: string[];
  tags: string[];
  repost?: DiscoverRepostContext;
  signalActionLabel: string;
  engagement: {
    likes: number;
    comments: number;
    reposts: number;
    shares: number;
    signals: number;
  };
  comments: DiscoverComment[];
  commentDraft: string;
  modes: DiscoverMode[];
  viewerState: {
    liked: boolean;
    reposted: boolean;
    signaled: boolean;
    saved: boolean;
    commentsOpen: boolean;
  };
};

export type DiscoverExperience = {
  kicker: string;
  title: string;
  description: string;
  roleLabel: string;
  boardTitle: string;
  boardDescription: string;
  roleAccent: string;
  composerTitle: string;
  composerDescription: string;
  stats: DiscoverStat[];
  guides: DiscoverGuide[];
  interactionHints: DiscoverInteractionHint[];
  templates: DiscoverTemplate[];
  posts: DiscoverPost[];
};

const creatorSeeds = [
  "aisha.rao",
  "mira.operator",
  "dev.mint",
  "sana.scope",
  "tara.builds",
  "nina.proof",
] as const;

const brandActors = [
  {
    name: "Northlane Labs",
    handle: "@northlane",
    tagline: "Fintech explainers and trust-first product storytelling",
    location: "Bangalore, India",
  },
  {
    name: "Luma Skin Co.",
    handle: "@lumaskinco",
    tagline: "Beauty brand pairing product education with creator-native UGC",
    location: "Mumbai, India",
  },
  {
    name: "Canvas Works",
    handle: "@canvasworks",
    tagline: "Modern home brand building launch stories and retail moments",
    location: "Chennai, India",
  },
] as const;

const agencyActors = [
  {
    name: "Signal Deck Studio",
    handle: "@signaldeck",
    tagline: "Creator pods, launch strategy, and multi-market campaign ops",
    location: "Mumbai, India",
  },
  {
    name: "Common Orbit",
    handle: "@commonorbit",
    tagline: "Agency teams packaging creators into client-ready lineups",
    location: "Dubai, UAE",
  },
  {
    name: "Relay Room",
    handle: "@relayroom",
    tagline: "Creative operations for creator programs, media, and reporting",
    location: "Singapore",
  },
] as const;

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
    "Creative Strategy",
    "Campaign Management",
  ];
}

function getRoleLabel(role: SystemRole) {
  if (role === "CREATOR") {
    return "Creator-side discovery";
  }

  if (role === "BRAND") {
    return "Brand-side discovery";
  }

  return "Agency-side discovery";
}

function createComment(
  id: string,
  authorName: string,
  authorRoleLabel: string,
  body: string,
  timestampLabel: string,
): DiscoverComment {
  return {
    id,
    authorName,
    authorRoleLabel,
    body,
    timestampLabel,
  };
}

function createPost(
  post: Omit<DiscoverPost, "commentDraft" | "viewerState">,
): DiscoverPost {
  return {
    ...post,
    dataSource: post.dataSource ?? "fallback",
    tierLabel: post.tierLabel ?? "Tier 2",
    connectionLabel: post.connectionLabel ?? "2nd",
    verified: post.verified ?? true,
    commentDraft: "",
    viewerState: {
      liked: false,
      reposted: false,
      signaled: false,
      saved: false,
      commentsOpen: false,
    },
  };
}

function creatorActorLabel(profile: PublicCreatorProfile) {
  return `${profile.primaryPlatform}-first creator`;
}

function buildCreatorPosts(targetNiches: string[]): DiscoverPost[] {
  const [ugcCreator, collabCreator, researchCreator, roleCreator, proofCreator] =
    creatorSeeds.map((username) => generateFallbackPublicCreatorProfile(username));
  const leadNiche = targetNiches[0] ?? "Education";
  const supportNiche = targetNiches[1] ?? "SaaS";

  return [
    createPost({
      id: "creator-ugc-video",
      role: "CREATOR",
      actorName: ugcCreator.displayName,
      actorHandle: `@${ugcCreator.username}`,
      actorTagline: ugcCreator.tagline,
      actorRoleLabel: creatorActorLabel(ugcCreator),
      location: ugcCreator.location,
      timestampLabel: "42m ago",
      tone: "cyan",
      formatLabel: "UGC video",
      typeLabel: "Proof drop",
      title: `Cut three ${leadNiche.toLowerCase()} UGC hooks and the retention curve finally made sense`,
      body:
        "Posting the strongest 28-second version, the opening lines that underperformed, and the one transition that kept the comments feeling native instead of ad-like. If a brand wants creator-native product education, this is the lane I want to keep building in public.",
      mediaKind: "video",
      mediaTitle: "Vertical UGC cut",
      mediaMeta: "https://pixabay.com/videos/download/x-347325_medium.mp4",
      mediaUrl: "/discover/_This_is_Why_Bangalore_Traffic_Can_t_Be_Fixed_BangaloreTraffic_trafficwoes_trafficjam_720P.mp4",
      mediaAspectRatio: "9/16",
      durationLabel: "0:28",
      mediaMetric: "Saved 1.8x more than the first draft",
      highlights: [
        "Hook one won watch-through",
        "Demo starts by second five",
        "CTA kept inside the narrative",
      ],
      tags: [leadNiche, "UGC", "Hook testing", "Creator proof"],
      signalActionLabel: "Save as proof",
      engagement: {
        likes: 128,
        comments: 17,
        reposts: 11,
        shares: 9,
        signals: 24,
      },
      comments: [
        createComment(
          "creator-ugc-video-comment-1",
          "Northlane Labs",
          "Brand team",
          "This is the kind of transparent breakdown that makes a creator immediately easier to brief.",
          "33m ago",
        ),
        createComment(
          "creator-ugc-video-comment-2",
          "Common Orbit",
          "Agency",
          "The transition note is strong. This would sit well inside a fintech pod.",
          "21m ago",
        ),
      ],
      modes: ["ALL", "VIDEO", "MOMENTUM"],
    }),
    createPost({
      id: "creator-collab-recap",
      role: "CREATOR",
      actorName: collabCreator.displayName,
      actorHandle: `@${collabCreator.username}`,
      actorTagline: collabCreator.tagline,
      actorRoleLabel: creatorActorLabel(collabCreator),
      location: collabCreator.location,
      timestampLabel: "2h ago",
      tone: "emerald",
      formatLabel: "Collab recap",
      typeLabel: "Brand partnership",
      title: "Wrapped a four-post brand collab and the comment quality mattered more than reach",
      body:
        "Instead of dumping vanity metrics, I’m sharing what the client cared about after the campaign: product clarity in comments, saves from buying-intent users, and the exact revision request that made the final cut sharper. This is the kind of post I wish more creators made after a collab.",
      mediaKind: "document",
      mediaTitle: "Post-campaign deck",
      mediaMeta: "/multi-page.pdf",
      mediaUrl: "/multi-page.pdf",
      documentPageCount: 4,
      mediaMetric: "Repeat brief requested for next month",
      highlights: [
        "Comments carried buyer intent",
        "Saves outperformed likes",
        "Revision two became the hero cut",
      ],
      tags: ["Brand recap", supportNiche, "Reporting", "Creator-business"],
      signalActionLabel: "Clip insight",
      engagement: {
        likes: 164,
        comments: 28,
        reposts: 14,
        shares: 12,
        signals: 36,
      },
      comments: [
        createComment(
          "creator-collab-recap-comment-1",
          "Relay Room",
          "Agency",
          "This is exactly the kind of recap brands forward internally.",
          "76m ago",
        ),
        createComment(
          "creator-collab-recap-comment-2",
          "Luma Skin Co.",
          "Brand team",
          "The note on comment quality vs reach is useful. More teams need to think this way.",
          "58m ago",
        ),
      ],
      modes: ["ALL", "MOMENTUM", "RESEARCH"],
    }),
    createPost({
      id: "creator-research-note",
      role: "CREATOR",
      actorName: researchCreator.displayName,
      actorHandle: `@${researchCreator.username}`,
      actorTagline: researchCreator.tagline,
      actorRoleLabel: creatorActorLabel(researchCreator),
      location: researchCreator.location,
      timestampLabel: "4h ago",
      tone: "violet",
      formatLabel: "Research note",
      typeLabel: "Audience learning",
      title: `Compared 40 LinkedIn creator openings and ${supportNiche.toLowerCase()} posts that carried a point of view got the best saves`,
      body:
        "Text-only opinion posts are still doing work when the creator owns a sharp angle. Adding a screenshot or metric helps, but the real lift came from posts that sounded like a person with taste, not a carousel generated from generic advice.",
      mediaKind: "research",
      mediaTitle: "Micro research board",
      mediaMeta: "/test.jpg",
      mediaMetric: "Opinion + proof outperformed generic tips",
      highlights: [
        "POV beats generic listicles",
        "One concrete metric improves trust",
        "Comments spike when the claim is arguable",
      ],
      tags: ["Research", "LinkedIn", supportNiche, "Creator strategy"],
      signalActionLabel: "Like the angle",
      engagement: {
        likes: 207,
        comments: 35,
        reposts: 26,
        shares: 19,
        signals: 42,
      },
      comments: [
        createComment(
          "creator-research-note-comment-1",
          "Signal Deck Studio",
          "Agency",
          "Strong read. The arguable claim part is exactly what makes a post feel alive.",
          "3h ago",
        ),
        createComment(
          "creator-research-note-comment-2",
          "Northlane Labs",
          "Brand team",
          "This is why we keep looking for creators who can explain a view, not just edit a reel.",
          "2h ago",
        ),
      ],
      modes: ["ALL", "RESEARCH"],
    }),
    createPost({
      id: "creator-new-role",
      role: "CREATOR",
      actorName: roleCreator.displayName,
      actorHandle: `@${roleCreator.username}`,
      actorTagline: roleCreator.tagline,
      actorRoleLabel: creatorActorLabel(roleCreator),
      location: roleCreator.location,
      timestampLabel: "7h ago",
      tone: "rose",
      formatLabel: "Career update",
      typeLabel: "Joining post",
      title: "Joining a brand partnerships advisory circle and documenting what I learn from the inside",
      body:
        "I still make creator work, but I’m also stepping closer to the operator side so I can understand how brands actually make shortlist and budget decisions. I’ll keep posting the useful stuff publicly instead of letting it disappear into private notes.",
      mediaKind: "announcement",
      mediaTitle: "Role milestone",
      mediaMeta: "/test.jpg",
      mediaMetric: "Cross-side credibility increasing",
      highlights: [
        "Creator insight meets brand logic",
        "Public notes planned",
        "More transparent operator thinking",
      ],
      tags: ["Joining", "Creator-business", "Operator lens", leadNiche],
      signalActionLabel: "Follow the journey",
      engagement: {
        likes: 96,
        comments: 22,
        reposts: 7,
        shares: 5,
        signals: 31,
      },
      comments: [
        createComment(
          "creator-new-role-comment-1",
          "Canvas Works",
          "Brand team",
          "Love this bridge. More creators who understand operator constraints makes collaboration better for everyone.",
          "6h ago",
        ),
      ],
      modes: ["ALL", "MOMENTUM", "OPPORTUNITIES"],
    }),
    createPost({
      id: "creator-achievement",
      role: "CREATOR",
      actorName: proofCreator.displayName,
      actorHandle: `@${proofCreator.username}`,
      actorTagline: proofCreator.tagline,
      actorRoleLabel: creatorActorLabel(proofCreator),
      location: proofCreator.location,
      timestampLabel: "1d ago",
      tone: "amber",
      formatLabel: "Achievement post",
      typeLabel: "Milestone",
      title: "Hit 100 paid creator briefs and finally wrote down the operating rules that made them smoother",
      body:
        "The milestone matters, but the more useful part is the list underneath it: clearer revision windows, stronger delivery notes, fewer vague approvals, and saying no to campaigns that don’t fit the public story. Milestones should turn into signal, not just celebration.",
      mediaKind: "photo",
      mediaTitle: "Milestone note",
      mediaMeta: "https://images.pexels.com/photos/36597363/pexels-photo-36597363.jpeg",
      mediaImages: [
        "https://images.pexels.com/photos/36597363/pexels-photo-36597363.jpeg",
        "https://images.pexels.com/photos/3184418/pexels-photo-3184418.jpeg",
        "https://images.pexels.com/photos/3184465/pexels-photo-3184465.jpeg",
      ],
      mediaAspectRatio: "4/5",
      mediaMetric: "Process clarity > vanity celebration",
      highlights: [
        "Milestone turned into framework",
        "Better briefs reduce drag",
        "Fit beats volume",
      ],
      tags: ["Achievement", "Process", "Proof of work", "Career growth"],
      signalActionLabel: "Borrow the framework",
      engagement: {
        likes: 185,
        comments: 18,
        reposts: 13,
        shares: 15,
        signals: 29,
      },
      comments: [
        createComment(
          "creator-achievement-comment-1",
          "Aisha Rao",
          "Creator",
          "Turning the milestone into reusable process advice is the move.",
          "22h ago",
        ),
      ],
      modes: ["ALL", "MOMENTUM"],
    }),
  ];
}

function buildBrandPosts(targetNiches: string[]): DiscoverPost[] {
  const leadNiche = targetNiches[0] ?? "Education";
  const supportNiche = targetNiches[1] ?? "Technology";

  return [
    createPost({
      id: "brand-open-call",
      role: "BRAND",
      actorName: brandActors[0].name,
      actorHandle: brandActors[0].handle,
      actorTagline: brandActors[0].tagline,
      actorRoleLabel: "Brand team",
      location: brandActors[0].location,
      timestampLabel: "55m ago",
      tone: "amber",
      formatLabel: "Casting post",
      typeLabel: "Open brief",
      title: `Looking for six ${leadNiche.toLowerCase()} creators for our June launch sprint`,
      body:
        "We want creators who can explain product value without flattening their voice. Posting the brief in public because it gives people a better feel for our taste: educational framing, on-camera clarity, and genuine comment section follow-through matter more than inflated vanity metrics.",
      mediaKind: "announcement",
      mediaTitle: "Launch callout",
      mediaMeta: "/test.jpg",
      mediaMetric: "Applications open this week",
      highlights: [
        "Educational tone preferred",
        "UGC + explainers welcome",
        "Comment quality matters",
      ],
      tags: [leadNiche, "Casting", "Paid partnership", "Open brief"],
      signalActionLabel: "Raise hand",
      engagement: {
        likes: 149,
        comments: 31,
        reposts: 16,
        shares: 22,
        signals: 47,
      },
      comments: [
        createComment(
          "brand-open-call-comment-1",
          "Mira Operator",
          "Creator",
          "The taste signal here is helpful. More briefs should say what kind of voice they actually want.",
          "41m ago",
        ),
        createComment(
          "brand-open-call-comment-2",
          "Common Orbit",
          "Agency",
          "Good brief language. We may send two pod options if you want a shortlist with mixed format strengths.",
          "28m ago",
        ),
      ],
      modes: ["ALL", "OPPORTUNITIES", "MOMENTUM"],
    }),
    createPost({
      id: "brand-branch-opening",
      role: "BRAND",
      actorName: brandActors[2].name,
      actorHandle: brandActors[2].handle,
      actorTagline: brandActors[2].tagline,
      actorRoleLabel: "Brand team",
      location: brandActors[2].location,
      timestampLabel: "3h ago",
      tone: "emerald",
      formatLabel: "Expansion note",
      typeLabel: "Branch opening",
      title: "Opening our Chennai branch and inviting local creators to document week one",
      body:
        "We want the opening to feel like a lived-in brand moment rather than a PR blast. If you are local and your storytelling leans observational, people-first, or retail atmosphere, this is the kind of collaboration we want to experiment with more.",
      mediaKind: "announcement",
      mediaTitle: "Branch opening plan",
      mediaMeta: "/test.jpg",
      mediaMetric: "Local storytelling shortlist forming",
      highlights: [
        "Local creators prioritized",
        "In-store atmosphere over ads",
        "City-first launch storytelling",
      ],
      tags: ["Branch opening", "Retail story", "City launch", "Open collaboration"],
      signalActionLabel: "Open local link",
      engagement: {
        likes: 111,
        comments: 14,
        reposts: 12,
        shares: 20,
        signals: 26,
      },
      comments: [
        createComment(
          "brand-branch-opening-comment-1",
          "Sana Scope",
          "Creator",
          "Love the local angle. Store openings are way more interesting when the creator actually knows the city.",
          "2h ago",
        ),
      ],
      modes: ["ALL", "OPPORTUNITIES", "MOMENTUM"],
    }),
    createPost({
      id: "brand-research-post",
      role: "BRAND",
      actorName: brandActors[1].name,
      actorHandle: brandActors[1].handle,
      actorTagline: brandActors[1].tagline,
      actorRoleLabel: "Brand team",
      location: brandActors[1].location,
      timestampLabel: "6h ago",
      tone: "rose",
      formatLabel: "Research thread",
      typeLabel: "Audience insight",
      title: "Our best performing creator posts did not win on reach. They won on saves and intent-heavy comments",
      body:
        "Reviewing the last three creator campaigns showed a clear pattern: the best posts felt native, explained one thing well, and gave people a reason to save the post for later. Publishing the observation here because we want creators to know how we evaluate work on our side.",
      mediaKind: "research",
      mediaTitle: "Campaign learning board",
      mediaMeta: "3 campaigns • comment quality + saves reviewed",
      mediaMetric: "Intent signals beat raw reach",
      highlights: [
        "Saves predicted downstream action",
        "One clear story beat won",
        "Native voice outperformed ad tone",
      ],
      tags: [supportNiche, "Research", "Campaign learning", "Brand POV"],
      signalActionLabel: "Clip insight",
      engagement: {
        likes: 233,
        comments: 39,
        reposts: 18,
        shares: 27,
        signals: 54,
      },
      comments: [
        createComment(
          "brand-research-post-comment-1",
          "Dev Mint",
          "Creator",
          "This is the kind of brand-side transparency that actually improves pitches.",
          "4h ago",
        ),
        createComment(
          "brand-research-post-comment-2",
          "Relay Room",
          "Agency",
          "The save signal point should be in every creator briefing doc.",
          "3h ago",
        ),
      ],
      modes: ["ALL", "RESEARCH"],
    }),
    createPost({
      id: "brand-new-joiner",
      role: "BRAND",
      actorName: brandActors[0].name,
      actorHandle: brandActors[0].handle,
      actorTagline: brandActors[0].tagline,
      actorRoleLabel: "Brand team",
      location: brandActors[0].location,
      timestampLabel: "11h ago",
      tone: "cyan",
      formatLabel: "Team note",
      typeLabel: "Joining post",
      title: "Welcoming Priya as our partnerships lead and giving her the keys to creator discovery",
      body:
        "We are sharing this because creator relationships work better when the people behind the inbox are visible. Priya will be shaping briefs, shortlists, and creator feedback loops with us, and we want the public feed to reflect the humans behind the brand account too.",
      mediaKind: "photo",
      mediaTitle: "Team introduction",
      mediaMeta: "/test.jpg",
      mediaMetric: "A clearer human point of contact",
      highlights: [
        "Humanizes the brand account",
        "Improves creator trust",
        "Makes future conversations easier",
      ],
      tags: ["Joining", "Partnerships", "Team visibility", "Brand culture"],
      signalActionLabel: "Start a warm thread",
      engagement: {
        likes: 88,
        comments: 12,
        reposts: 6,
        shares: 4,
        signals: 19,
      },
      comments: [
        createComment(
          "brand-new-joiner-comment-1",
          "Tara Builds",
          "Creator",
          "Love seeing a real person tied to partnerships. Makes outreach feel less faceless.",
          "10h ago",
        ),
      ],
      modes: ["ALL", "MOMENTUM", "OPPORTUNITIES"],
    }),
  ];
}

function buildAgencyPosts(targetNiches: string[]): DiscoverPost[] {
  const leadNiche = targetNiches[0] ?? "Creative Strategy";
  const supportNiche = targetNiches[1] ?? "Campaign Management";

  return [
    createPost({
      id: "agency-roster-update",
      role: "AGENCY",
      actorName: agencyActors[0].name,
      actorHandle: agencyActors[0].handle,
      actorTagline: agencyActors[0].tagline,
      actorRoleLabel: "Agency",
      location: agencyActors[0].location,
      timestampLabel: "1h ago",
      tone: "violet",
      formatLabel: "Roster note",
      typeLabel: "Creator signing",
      title: `Added two new ${leadNiche.toLowerCase()} creators to our Mumbai pod for finance and founder-led campaigns`,
      body:
        "We are posting roster movement publicly because it helps brands understand how we think about pods: complementary proof styles, different camera energies, and shared reliability. Discovery should show how an agency packages talent, not just that it has access to people.",
      mediaKind: "announcement",
      mediaTitle: "Pod update",
      mediaMeta: "/test.jpg",
      mediaMetric: "Pitch-ready lineup expanding",
      highlights: [
        "Complementary proof styles",
        "Shared reliability signal",
        "Built for founder-led campaigns",
      ],
      tags: ["Roster move", "Pod building", leadNiche, "Agency signal"],
      signalActionLabel: "Hold for pod",
      engagement: {
        likes: 103,
        comments: 16,
        reposts: 9,
        shares: 8,
        signals: 33,
      },
      comments: [
        createComment(
          "agency-roster-update-comment-1",
          "Northlane Labs",
          "Brand team",
          "This is helpful context. Agencies rarely explain the logic behind a roster move this clearly.",
          "48m ago",
        ),
      ],
      modes: ["ALL", "MOMENTUM", "OPPORTUNITIES"],
    }),
    createPost({
      id: "agency-client-win",
      role: "AGENCY",
      actorName: agencyActors[1].name,
      actorHandle: agencyActors[1].handle,
      actorTagline: agencyActors[1].tagline,
      actorRoleLabel: "Agency",
      location: agencyActors[1].location,
      timestampLabel: "5h ago",
      tone: "amber",
      formatLabel: "Case study",
      typeLabel: "Client win",
      title: "A five-creator pod lowered briefing drag because every person arrived with a distinct proof angle",
      body:
        "Posting the structure instead of vague celebration: one educational lead, one high-energy UGC voice, one comment-section closer, one editorial storyteller, and one product explainer. The client win mattered, but the pod design is what other teams can actually learn from.",
      mediaKind: "document",
      mediaTitle: "Pod architecture note",
      mediaMeta: "5 roles • 1 client brief • repeatable lineup logic",
      mediaMetric: "Briefing friction dropped across rounds",
      highlights: [
        "Each creator had a job",
        "Proof diversity beat niche duplication",
        "Client buy-in came faster",
      ],
      tags: ["Case study", "Pod design", supportNiche, "Agency operations"],
      signalActionLabel: "Borrow the pod logic",
      engagement: {
        likes: 176,
        comments: 24,
        reposts: 21,
        shares: 17,
        signals: 39,
      },
      comments: [
        createComment(
          "agency-client-win-comment-1",
          "Canvas Works",
          "Brand team",
          "The 'each creator had a job' line is excellent. More rosters need this clarity.",
          "4h ago",
        ),
      ],
      modes: ["ALL", "RESEARCH", "MOMENTUM"],
    }),
    createPost({
      id: "agency-trend-report",
      role: "AGENCY",
      actorName: agencyActors[2].name,
      actorHandle: agencyActors[2].handle,
      actorTagline: agencyActors[2].tagline,
      actorRoleLabel: "Agency",
      location: agencyActors[2].location,
      timestampLabel: "8h ago",
      tone: "emerald",
      formatLabel: "Trend report",
      typeLabel: "Research",
      title: `Publishing our Q2 creator rate map for ${supportNiche.toLowerCase()} briefs so negotiations start from reality`,
      body:
        "There is too much hidden knowledge around creator pricing, production effort, and revision drag. This report is not perfect, but it is public enough to help creators, brands, and operators stop pretending the market is legible when it usually is not.",
      mediaKind: "research",
      mediaTitle: "Q2 rate map",
      mediaMeta: "/test.jpg",
      mediaMetric: "Pricing transparency improves fit",
      highlights: [
        "Revision load changes pricing fast",
        "UGC and founder explainers diverge",
        "Speed premiums are real",
      ],
      tags: ["Rate map", "Research", supportNiche, "Creator economy"],
      signalActionLabel: "Save the benchmark",
      engagement: {
        likes: 244,
        comments: 41,
        reposts: 33,
        shares: 30,
        signals: 63,
      },
      comments: [
        createComment(
          "agency-trend-report-comment-1",
          "Nina Proof",
          "Creator",
          "Transparency like this makes conversations feel less arbitrary.",
          "7h ago",
        ),
        createComment(
          "agency-trend-report-comment-2",
          "Northlane Labs",
          "Brand team",
          "We need more public market maps like this before briefs go out.",
          "6h ago",
        ),
      ],
      modes: ["ALL", "RESEARCH"],
    }),
    createPost({
      id: "agency-branch-opening",
      role: "AGENCY",
      actorName: agencyActors[1].name,
      actorHandle: agencyActors[1].handle,
      actorTagline: agencyActors[1].tagline,
      actorRoleLabel: "Agency",
      location: agencyActors[1].location,
      timestampLabel: "13h ago",
      tone: "rose",
      formatLabel: "Expansion note",
      typeLabel: "Branch opening",
      title: "Our Dubai desk opens next month and we are looking for bilingual creators and operators",
      body:
        "Posting this here because discovery should not only be a talent market. It should also surface where agencies are opening new ground, what kinds of creators they want close, and how local market expansion changes the shape of future briefs.",
      mediaKind: "announcement",
      mediaTitle: "Dubai desk opening",
      mediaMeta: "/test.jpg",
      mediaMetric: "Regional creator network forming",
      highlights: [
        "Expansion creates new briefs",
        "Local knowledge matters",
        "Operator and creator demand meet here",
      ],
      tags: ["Branch opening", "Agency expansion", "Hiring", "MENA"],
      signalActionLabel: "Warm intro",
      engagement: {
        likes: 91,
        comments: 14,
        reposts: 10,
        shares: 11,
        signals: 28,
      },
      comments: [
        createComment(
          "agency-branch-opening-comment-1",
          "Sana Scope",
          "Creator",
          "Good to see agencies posting regional moves here instead of hiding them in a press release.",
          "11h ago",
        ),
      ],
      modes: ["ALL", "OPPORTUNITIES", "MOMENTUM"],
    }),
  ];
}

function buildCreatorTemplates(targetNiches: string[]): DiscoverTemplate[] {
  const leadNiche = targetNiches[0] ?? "Education";

  return [
    {
      id: "creator-ugc",
      label: "UGC video",
      description: "Post a UGC cut, hook test, or native product demo to attract brands.",
      formatLabel: "UGC video",
      seedTitle: `Tested a new ${leadNiche.toLowerCase()} UGC hook and posting the strongest cut`,
      seedBody:
        "Sharing the exact angle, what I kept native, and where the story started feeling too ad-like. If a brand wants creator-native product education, this is the lane I want to keep building in public.",
      tags: [leadNiche, "UGC", "Hook test", "Proof"],
      modes: ["ALL", "VIDEO", "MOMENTUM"],
      signalActionLabel: "Save as proof",
    },
    {
      id: "creator-collab",
      label: "Brand collab recap",
      description:
        "Break down a campaign outcome, learning, or revision insight after a collaboration.",
      formatLabel: "Collab recap",
      seedTitle: "Closed a brand collab and the real win came from the comments, not the reach",
      seedBody:
        "Posting what actually mattered after the collab: comment quality, saves, revision notes, and what I would tighten for the next round.",
      tags: ["Brand recap", "Reporting", "Creator-business"],
      modes: ["ALL", "RESEARCH", "MOMENTUM"],
      signalActionLabel: "Clip insight",
    },
    {
      id: "creator-joining",
      label: "Joining post",
      description: "Share a new role, advisor position, community move, or public career shift.",
      formatLabel: "Career update",
      seedTitle: "Starting a new chapter and sharing what I learn publicly",
      seedBody:
        "Posting this not just as a milestone, but because the move changes how I think about creators, brands, or the market. I want the public feed to carry the useful part too.",
      tags: ["Joining", "Career move", "Public notes"],
      modes: ["ALL", "MOMENTUM", "OPPORTUNITIES"],
      signalActionLabel: "Follow the journey",
    },
    {
      id: "creator-achievement",
      label: "Achievement",
      description: "Turn a milestone, award, or big project into proof-rich signal.",
      formatLabel: "Achievement post",
      seedTitle: "Hit a milestone and wrote down what actually changed because of it",
      seedBody:
        "The number matters less than the operating rules it gave me. Sharing the process lessons so the milestone becomes signal, not just celebration.",
      tags: ["Achievement", "Lessons", "Proof of work"],
      modes: ["ALL", "MOMENTUM"],
      signalActionLabel: "Borrow the framework",
    },
    {
      id: "creator-research",
      label: "Research note",
      description: "Post observations about hooks, platforms, audience behavior, or creator strategy.",
      formatLabel: "Research note",
      seedTitle: "Tested a pattern across recent creator posts and found one thing that keeps winning",
      seedBody:
        "I’m posting the pattern, the sample size, and the caveat so other creators and brands can disagree with something concrete instead of generic advice.",
      tags: ["Research", "POV", "Creator strategy"],
      modes: ["ALL", "RESEARCH"],
      signalActionLabel: "Like the angle",
    },
  ];
}

function buildBrandTemplates(targetNiches: string[]): DiscoverTemplate[] {
  const leadNiche = targetNiches[0] ?? "Education";

  return [
    {
      id: "brand-casting",
      label: "Campaign casting",
      description: "Post a public brief, creator call, or partnership opportunity.",
      formatLabel: "Casting post",
      seedTitle: `Opening a creator call for our next ${leadNiche.toLowerCase()} campaign`,
      seedBody:
        "Posting the actual taste signal, not just a generic ask: what kind of voice we want, what the audience should feel, and what makes someone a strong fit.",
      tags: [leadNiche, "Open brief", "Paid partnership"],
      modes: ["ALL", "OPPORTUNITIES", "MOMENTUM"],
      signalActionLabel: "Raise hand",
    },
    {
      id: "brand-branch",
      label: "Branch opening",
      description: "Announce a new city, branch, studio, or local collaboration moment.",
      formatLabel: "Expansion note",
      seedTitle: "Opening in a new city and looking for creators who can tell the local story well",
      seedBody:
        "We want the expansion to feel like a lived-in moment, not a press blast. Sharing the opening here because creators often care about how brands move geographically too.",
      tags: ["Branch opening", "Local creators", "Expansion"],
      modes: ["ALL", "OPPORTUNITIES", "MOMENTUM"],
      signalActionLabel: "Open local link",
    },
    {
      id: "brand-joiner",
      label: "Team / joining",
      description: "Introduce the people behind creator partnerships, marketing, or community.",
      formatLabel: "Team note",
      seedTitle: "Welcoming a new partnerships lead and making the inbox more human",
      seedBody:
        "Posting this because creator relationships improve when people know the humans behind the brand account and who is shaping briefs, feedback, and approvals.",
      tags: ["Joining", "Partnerships", "Brand culture"],
      modes: ["ALL", "MOMENTUM", "OPPORTUNITIES"],
      signalActionLabel: "Start a warm thread",
    },
    {
      id: "brand-research",
      label: "Research note",
      description: "Publish audience insight, campaign learning, or brand-side creator observations.",
      formatLabel: "Research thread",
      seedTitle: "A recent campaign taught us what we should have been measuring earlier",
      seedBody:
        "Sharing the useful part publicly: what mattered in comments, what saves told us, and what a creator can infer from the way we looked at the work internally.",
      tags: ["Research", "Campaign learning", "Brand POV"],
      modes: ["ALL", "RESEARCH"],
      signalActionLabel: "Clip insight",
    },
  ];
}

function buildAgencyTemplates(targetNiches: string[]): DiscoverTemplate[] {
  const leadNiche = targetNiches[0] ?? "Creative Strategy";

  return [
    {
      id: "agency-roster",
      label: "Roster update",
      description:
        "Post creator signings, pod changes, or how your agency is packaging talent.",
      formatLabel: "Roster note",
      seedTitle: `Added new talent to a ${leadNiche.toLowerCase()} pod and here is why the fit works`,
      seedBody:
        "Posting the logic behind the lineup so brands can understand how we think about complementary proof, formats, and reliability, not just access.",
      tags: ["Roster move", "Pod building", "Agency signal"],
      modes: ["ALL", "MOMENTUM", "OPPORTUNITIES"],
      signalActionLabel: "Hold for pod",
    },
    {
      id: "agency-case",
      label: "Client win / case",
      description: "Publish a case breakdown with pod logic, creator roles, and what worked.",
      formatLabel: "Case study",
      seedTitle: "A client win mattered less than the pod design lesson underneath it",
      seedBody:
        "Sharing the setup, the creator roles, and the reason the lineup worked so the post becomes useful signal instead of vague agency celebration.",
      tags: ["Case study", "Pod design", "Client work"],
      modes: ["ALL", "RESEARCH", "MOMENTUM"],
      signalActionLabel: "Borrow the pod logic",
    },
    {
      id: "agency-research",
      label: "Trend report",
      description: "Post rate maps, market reports, creator trend notes, or operator POV.",
      formatLabel: "Trend report",
      seedTitle: "Publishing a market map so creator pricing and fit feel less opaque",
      seedBody:
        "The goal is not to look authoritative. It is to make the market more legible for creators, brands, and operators who are all working from partial information.",
      tags: ["Research", "Rate map", "Agency POV"],
      modes: ["ALL", "RESEARCH"],
      signalActionLabel: "Save the benchmark",
    },
    {
      id: "agency-branch",
      label: "Branch opening",
      description: "Announce new desks, regional expansion, or local creator/operator searches.",
      formatLabel: "Expansion note",
      seedTitle: "Opening a new regional desk and looking for creators and operators close to the market",
      seedBody:
        "Posting the move publicly because agency expansion changes the kinds of briefs, creator relationships, and regional opportunities that will exist in the feed next.",
      tags: ["Branch opening", "Agency expansion", "Regional network"],
      modes: ["ALL", "OPPORTUNITIES", "MOMENTUM"],
      signalActionLabel: "Warm intro",
    },
  ];
}

function baseGuides(): DiscoverGuide[] {
  return [
    {
      role: "CREATOR",
      title: "Creators should post proof, motion, and professional context",
      description:
        "Discovery works best when creators publish original UGC, collaboration recaps, joining updates, achievements, research notes, and public availability signals.",
      postTypes: [
        "UGC videos and hook tests",
        "Brand collab recap posts",
        "Joining or new-role announcements",
        "Achievements, certifications, and milestones",
        "Research notes, platform POV, and creator lessons",
      ],
      sourceLabel:
        "Mapped from LinkedIn creator tools, Meta original-content guidance, and creator marketplace patterns.",
    },
    {
      role: "BRAND",
      title: "Brands should post openings, launches, and operator-side learning",
      description:
        "Brand pages become more useful when they publish public briefs, new branch or city moves, team updates, creator spotlights, and research from campaign work.",
      postTypes: [
        "Public casting calls and brief posts",
        "Branch openings and local creator invites",
        "Team and partnerships joining posts",
        "Creator spotlights and campaign learnings",
        "Research notes and audience insight drops",
      ],
      sourceLabel:
        "Mapped from LinkedIn Pages and Showcase Pages plus Instagram creator marketplace workflows.",
    },
    {
      role: "AGENCY",
      title: "Agencies should post how they package talent and where they are moving",
      description:
        "Agencies become more discoverable when they publish roster changes, pod logic, case studies, trend reports, branch openings, and event or hiring updates.",
      postTypes: [
        "Roster additions and pod introductions",
        "Client wins with actual structure behind them",
        "Trend reports and creator rate maps",
        "Branch openings and regional expansion notes",
        "Hiring, workshops, and operator calls",
      ],
      sourceLabel:
        "Mapped from LinkedIn Service Pages and TikTok creator/agency marketplace patterns.",
    },
  ];
}

function buildInteractionHints(role: SystemRole): DiscoverInteractionHint[] {
  const roleSpecific =
    role === "BRAND"
      ? "Signal fit lets teams privately and publicly mark which creator or operator posts feel commercially relevant."
      : role === "AGENCY"
        ? "Signal fit becomes a pod-building cue: what should be held for a roster, intro, or future package."
        : "Signal fit turns into a proof cue: what belongs in your inspiration board or what opportunity deserves a follow-up.";

  return [
    {
      label: "Like",
      description:
        "The discovery equivalent of a like. Lightweight endorsement for posts worth encouraging.",
    },
    {
      label: "Comment",
      description:
        "Adds perspective, not just applause. The feed should make discussion part of the signal.",
    },
    {
      label: "Repost",
      description:
        "A re-share with intent. Reposts help strong posts travel through related creator, brand, and agency circles.",
    },
    {
      label: "Share",
      description:
        "A direct handoff to someone else who should see the post right now.",
    },
    {
      label: "Signal fit",
      description: roleSpecific,
    },
  ];
}

function creatorStats(targetNiches: string[]): DiscoverStat[] {
  return [
    {
      label: "Best post lanes",
      value: "UGC + collab recaps",
      detail:
        "Creators tend to attract the right brand attention when proof and learning are posted together.",
      icon: Video,
    },
    {
      label: "Strongest signal",
      value: `${targetNiches.join(" x ")}`,
      detail:
        "Clear category gravity makes creator posts easier for brands and agencies to understand.",
      icon: Compass,
    },
    {
      label: "Feed advantage",
      value: "Momentum compounds trust",
      detail:
        "Achievements, joining notes, and transparent proof posts make the creator identity feel more alive.",
      icon: Sparkles,
    },
  ];
}

function brandStats(targetNiches: string[]): DiscoverStat[] {
  return [
    {
      label: "Primary scan",
      value: "Proof before follower count",
      detail:
        "The best discovery feeds help brands read creator taste, reliability, and clarity before scale.",
      icon: BadgeCheck,
    },
    {
      label: "Current lane",
      value: `${targetNiches.join(" x ")}`,
      detail:
        "The feed should feel weighted toward the creator categories your team is actually targeting.",
      icon: Radar,
    },
    {
      label: "Best brand posts",
      value: "Open briefs + learning loops",
      detail:
        "Casting calls and transparent campaign insights attract stronger creator responses than generic promos.",
      icon: Megaphone,
    },
  ];
}

function agencyStats(targetNiches: string[]): DiscoverStat[] {
  return [
    {
      label: "Roster lens",
      value: `${targetNiches.join(" x ")}`,
      detail:
        "Agencies gain leverage when discovery is treated as pod design, not single-profile browsing.",
      icon: UsersRound,
    },
    {
      label: "Best agency posts",
      value: "Roster moves + case structure",
      detail:
        "Publicly explaining how talent is packaged makes the agency layer strategically visible.",
      icon: Handshake,
    },
    {
      label: "Operator value",
      value: "Research makes the market legible",
      detail:
        "Trend reports, pricing maps, and pod logic create trust for both creators and brands.",
      icon: FileStack,
    },
  ];
}

function sortGuidesForRole(guides: DiscoverGuide[], role: SystemRole) {
  return [...guides].sort((left, right) => {
    if (left.role === role) {
      return -1;
    }

    if (right.role === role) {
      return 1;
    }

    return 0;
  });
}

function getRoleAccent(role: SystemRole) {
  if (role === "CREATOR") {
    return "from-cyan-300/24 via-sky-300/16 to-violet-300/14";
  }

  if (role === "BRAND") {
    return "from-amber-300/24 via-orange-300/16 to-cyan-300/14";
  }

  return "from-violet-300/24 via-fuchsia-300/16 to-cyan-300/14";
}

function getRoleSpecificTitle(role: SystemRole) {
  if (role === "CREATOR") {
    return "Post proof that attracts the right brands instead of waiting to be discovered quietly.";
  }

  if (role === "BRAND") {
    return "Use discovery as a living market of creator proof, brand motion, and agency intelligence.";
  }

  return "See the market move in public: creator proof, brand openings, and agency signals in one feed.";
}

function getRoleSpecificDescription(role: SystemRole) {
  if (role === "CREATOR") {
    return "Creators can publish UGC videos, collaboration recaps, joining announcements, achievements, research notes, and availability signals. The goal is to let proof and momentum work together publicly.";
  }

  if (role === "BRAND") {
    return "Brands can publish public briefs, branch openings, team moves, creator spotlights, launches, and research. Agencies and creators should be able to respond to those moments before a formal campaign starts.";
  }

  return "Agencies can publish roster updates, client wins, case structures, market reports, new desk openings, and talent calls. That makes discovery about relationship design, not just search.";
}

function getComposerTitle(role: SystemRole) {
  if (role === "CREATOR") {
    return "Publish creator proof into the feed";
  }

  if (role === "BRAND") {
    return "Publish a brand move the market should see";
  }

  return "Publish an agency signal people can act on";
}

function getComposerDescription(role: SystemRole) {
  if (role === "CREATOR") {
    return "Use this to post UGC, milestones, collaboration notes, joining updates, and research that helps brands understand how you work.";
  }

  if (role === "BRAND") {
    return "Use this to post open briefs, branch openings, team notes, launches, and campaign learning that attracts the right creators and operators.";
  }

  return "Use this to post roster changes, case structures, trend reports, branch openings, and public POV that help brands and creators read your agency clearly.";
}

function buildTemplates(user: CurrentUser, targetNiches: string[]) {
  if (user.systemRole === "BRAND") {
    return buildBrandTemplates(targetNiches);
  }

  if (user.systemRole === "AGENCY") {
    return buildAgencyTemplates(targetNiches);
  }

  return buildCreatorTemplates(targetNiches);
}

function buildStats(user: CurrentUser, targetNiches: string[]) {
  if (user.systemRole === "BRAND") {
    return brandStats(targetNiches);
  }

  if (user.systemRole === "AGENCY") {
    return agencyStats(targetNiches);
  }

  return creatorStats(targetNiches);
}

function buildPosts(user: CurrentUser, targetNiches: string[]) {
  const posts = [
    ...buildCreatorPosts(targetNiches),
    ...buildBrandPosts(targetNiches),
    ...buildAgencyPosts(targetNiches),
  ];

  const workspace = getOwnedWorkspace(user, user.systemRole);

  if (workspace?.name && user.systemRole !== "CREATOR") {
    return posts.map((post) => {
      if (post.role !== user.systemRole) {
        return post;
      }

      return {
        ...post,
        tags: Array.from(new Set([workspace.name, ...post.tags])).slice(0, 6),
      };
    });
  }

  return posts;
}

export function buildDiscoverExperience(user: CurrentUser): DiscoverExperience {
  const targetNiches = getTargetNiches(user);

  return {
    kicker: "Mixed-role discovery feed",
    title: getRoleSpecificTitle(user.systemRole),
    description: getRoleSpecificDescription(user.systemRole),
    roleLabel: getRoleLabel(user.systemRole),
    boardTitle:
      user.systemRole === "CREATOR"
        ? "Use discovery to publish, learn, and attract the right work."
        : user.systemRole === "BRAND"
          ? "Use discovery to scout, signal taste, and open warm lanes before campaign ops."
          : "Use discovery to package talent, publish POV, and surface market movement.",
    boardDescription:
      "This is not just a shortlist board anymore. It is a feed where creators, brands, and agencies can all post the kinds of public signals that make future collaboration easier.",
    roleAccent: getRoleAccent(user.systemRole),
    composerTitle: getComposerTitle(user.systemRole),
    composerDescription: getComposerDescription(user.systemRole),
    stats: buildStats(user, targetNiches),
    guides: sortGuidesForRole(baseGuides(), user.systemRole),
    interactionHints: buildInteractionHints(user.systemRole),
    templates: buildTemplates(user, targetNiches),
    posts: buildPosts(user, targetNiches),
  };
}
