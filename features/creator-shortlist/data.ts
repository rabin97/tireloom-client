// ─── Legacy UI types (used by existing components for dummy/fallback data) ────

export type CreatorShortlistStatus =
  | "PRIORITY"
  | "NEGOTIATING"
  | "AWAITING_BRIEF"
  | "BACKUP";

export type CreatorShortlistFit = "High" | "Strong" | "Watch";

export type CreatorShortlistItem = {
  id: string;
  name: string;
  username: string;
  avatarUrl?: string | null;
  coverImageUrl?: string | null;
  location: string;
  headline: string;
  status: CreatorShortlistStatus;
  fit: CreatorShortlistFit;
  matchScore: number;
  audienceMatch: number;
  rateRange: string;
  responseTime: string;
  followers: number;
  engagementRate: string;
  primaryPlatform: string;
  niche: string;
  formats: string[];
  campaign: string;
  notes: string;
  proof: string;
  lastContact: string;
};

// ─── API response types (from /shortlists endpoints) ──────────────────────────

export type ShortlistFitLevel = "HIGH" | "STRONG" | "WATCH";
export type ShortlistStatusType = "ACTIVE" | "ARCHIVED";

export interface ApiShortlistCreator {
  id: string;
  avatarUrl?: string | null;
  coverImageUrl?: string | null;
  country?: string | null;
  niches: string[];
  avgEngagementRate?: number | null;
  totalFollowers?: number | null;
  minRate?: number | null;
  maxRate?: number | null;
  responseRate?: number | null;
  primaryPlatform?: string | null;
  user: {
    id: string;
    firstName: string;
    lastName: string;
    username: string;
    avatarUrl?: string | null;
    coverImageUrl?: string | null;
  };
  socialProfiles: {
    platform: string;
    handle: string;
    followersCount?: number | null;
  }[];
}

export interface ApiShortlistEntry {
  id: string;
  shortlistId: string;
  influencerId: string;
  matchScore: number;
  audienceMatch: number;
  fitLevel: ShortlistFitLevel;
  matchReason: string | null;
  shortlistStatus: CreatorShortlistStatus;
  notes: string | null;
  lastContactAt: string | null;
  signalBreakdown: unknown;
  creatorProfile: ApiShortlistCreator;
}

export interface ApiCreatorShortlist {
  id: string;
  workspaceId: string;
  campaignId: string;
  campaign: { id: string; title: string; slug: string };
  status: ShortlistStatusType;
  generatedAt: string;
  criteriaWeights: Record<string, number> | null;
  shareToken?: string | null;
  entries: ApiShortlistEntry[];
}

// ─── Normalise API → UI item ───────────────────────────────────────────────────

export function fitLevelToUi(level: ShortlistFitLevel): CreatorShortlistFit {
  if (level === "HIGH") return "High";
  if (level === "STRONG") return "Strong";
  return "Watch";
}

export function normaliseEntry(entry: ApiShortlistEntry): CreatorShortlistItem {
  const { creatorProfile: cp } = entry;
  const name = `${cp.user.firstName} ${cp.user.lastName}`.trim();
  const username = cp.user.username;

  const minRate = cp.minRate ?? 0;
  const maxRate = cp.maxRate ?? 0;
  const rateRange =
    minRate > 0 && maxRate > 0
      ? `$${formatCompact(minRate)} - $${formatCompact(maxRate)}`
      : minRate > 0
        ? `From $${formatCompact(minRate)}`
        : "Rate on request";

  const responseRate = cp.responseRate ?? 0;
  const responseTime =
    responseRate >= 90 ? "< 1h avg" : responseRate >= 70 ? "~2h avg" : "~4h avg";

  const followers = Number(cp.totalFollowers ?? 0);
  const engagement = cp.avgEngagementRate;
  const engagementRate = engagement ? `${engagement.toFixed(1)}%` : "–";
  const primaryPlatform =
    cp.primaryPlatform ??
    cp.socialProfiles?.[0]?.platform ??
    "–";

  const niche = cp.niches?.[0]
    ? cp.niches[0].charAt(0) + cp.niches[0].slice(1).toLowerCase()
    : "–";

  return {
    id: entry.id,
    name,
    username,
    avatarUrl: cp.avatarUrl ?? cp.user.avatarUrl ?? null,
    coverImageUrl: cp.coverImageUrl ?? cp.user.coverImageUrl ?? null,
    location: cp.country ?? "–",
    headline: entry.matchReason ?? `${niche} creator`,
    status: entry.shortlistStatus,
    fit: fitLevelToUi(entry.fitLevel),
    matchScore: entry.matchScore,
    audienceMatch: entry.audienceMatch,
    rateRange,
    responseTime,
    followers,
    engagementRate,
    primaryPlatform,
    niche,
    formats: [],
    campaign: entry.shortlistId,
    notes: entry.notes ?? "",
    proof: "",
    lastContact: entry.lastContactAt
      ? new Date(entry.lastContactAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })
      : "–",
  };
}

function formatCompact(n: number): string {
  if (n >= 1000) return `${(n / 1000).toFixed(0)}k`;
  return String(n);
}

// ─── Status filter config ──────────────────────────────────────────────────────

export const creatorShortlistStatuses = [
  {
    value: "ALL",
    label: "All creators",
    description: "Every creator currently in the working shortlist.",
  },
  {
    value: "PRIORITY",
    label: "Priority",
    description: "Creators with the cleanest campaign fit and fastest path to offer.",
  },
  {
    value: "NEGOTIATING",
    label: "Negotiating",
    description: "Creators already discussing scope, price, or timing.",
  },
  {
    value: "AWAITING_BRIEF",
    label: "Awaiting brief",
    description: "Creators ready once the brand brief or product notes are final.",
  },
  {
    value: "BACKUP",
    label: "Backup",
    description: "Strong alternates to keep warm if priority creators drop.",
  },
] as const;

export type CreatorShortlistFilter = (typeof creatorShortlistStatuses)[number]["value"];

// ─── Dummy fallback data (kept for preview / empty states) ────────────────────

export const dummyCreatorShortlist: CreatorShortlistItem[] = [
  {
    id: "creator-anya-rao",
    name: "Anya Rao",
    username: "anyarao",
    location: "Mumbai, IN",
    headline: "Beauty and skincare creator with routine-led product storytelling.",
    status: "PRIORITY",
    fit: "High",
    matchScore: 94,
    audienceMatch: 91,
    rateRange: "$1.8k - $2.4k",
    responseTime: "2h avg",
    followers: 184000,
    engagementRate: "5.8%",
    primaryPlatform: "Instagram",
    niche: "Beauty",
    formats: ["Reels", "UGC", "Stories"],
    campaign: "GlowLab launch",
    notes: "Best for the serum reveal angle. Audience comments skew heavily toward purchase intent.",
    proof: "3 skincare launches beat saved-post benchmarks by 31%.",
    lastContact: "Today",
  },
  {
    id: "creator-maya-stone",
    name: "Maya Stone",
    username: "mayastone",
    location: "Austin, US",
    headline: "Outdoor lifestyle storyteller focused on family travel and practical gear.",
    status: "NEGOTIATING",
    fit: "High",
    matchScore: 90,
    audienceMatch: 88,
    rateRange: "$2.5k - $3.1k",
    responseTime: "4h avg",
    followers: 221000,
    engagementRate: "4.9%",
    primaryPlatform: "TikTok",
    niche: "Lifestyle",
    formats: ["Short video", "Voiceover", "Product demo"],
    campaign: "Northline carry-on",
    notes: "Negotiating two concept options. Strong fit for utility-first creative.",
    proof: "Travel organizer reel reached 1.2M views with 8.6% saves.",
    lastContact: "Yesterday",
  },
  {
    id: "creator-leo-kim",
    name: "Leo Kim",
    username: "leokim",
    location: "Seoul, KR",
    headline: "Minimal tech creator turning specs into clean everyday workflows.",
    status: "AWAITING_BRIEF",
    fit: "Strong",
    matchScore: 86,
    audienceMatch: 84,
    rateRange: "$3.2k - $4k",
    responseTime: "6h avg",
    followers: 309000,
    engagementRate: "3.7%",
    primaryPlatform: "YouTube",
    niche: "Tech",
    formats: ["Shorts", "Review", "Desk setup"],
    campaign: "KiteFlow beta",
    notes: "Needs final feature list before quoting. Strong English/Korean audience split.",
    proof: "Productivity app review drove 12k tracked waitlist clicks.",
    lastContact: "May 5",
  },
  {
    id: "creator-zara-benali",
    name: "Zara Benali",
    username: "zarabenali",
    location: "London, UK",
    headline: "Modest fashion editor with polished outfit formulas and styling reels.",
    status: "PRIORITY",
    fit: "High",
    matchScore: 92,
    audienceMatch: 89,
    rateRange: "$1.5k - $2k",
    responseTime: "1h avg",
    followers: 146000,
    engagementRate: "6.2%",
    primaryPlatform: "Instagram",
    niche: "Fashion",
    formats: ["Reels", "Carousel", "Try-on"],
    campaign: "Luma linen drop",
    notes: "Her color-story format maps cleanly to the brand lookbook.",
    proof: "Capsule wardrobe series averages 2.4x profile visits.",
    lastContact: "Today",
  },
  {
    id: "creator-noah-brooks",
    name: "Noah Brooks",
    username: "noahbrooks",
    location: "Toronto, CA",
    headline: "Food creator making grocery swaps, meal prep, and founder-led recipes feel fast.",
    status: "BACKUP",
    fit: "Watch",
    matchScore: 78,
    audienceMatch: 76,
    rateRange: "$900 - $1.3k",
    responseTime: "9h avg",
    followers: 78000,
    engagementRate: "7.1%",
    primaryPlatform: "TikTok",
    niche: "Food",
    formats: ["Recipe video", "Taste test", "Voiceover"],
    campaign: "Fieldwork pantry",
    notes: "Keep warm for grocery creator bench if the hero slot opens.",
    proof: "Protein snack test converted 14% of landing page visitors.",
    lastContact: "May 3",
  },
  {
    id: "creator-isha-menon",
    name: "Isha Menon",
    username: "ishamenon",
    location: "Bengaluru, IN",
    headline: "Career and money creator for first-time managers and ambitious early teams.",
    status: "NEGOTIATING",
    fit: "Strong",
    matchScore: 84,
    audienceMatch: 82,
    rateRange: "$1.2k - $1.7k",
    responseTime: "3h avg",
    followers: 116000,
    engagementRate: "5.1%",
    primaryPlatform: "LinkedIn",
    niche: "Education",
    formats: ["Text post", "Carousel", "Newsletter"],
    campaign: "Ledgerly teams",
    notes: "Scope discussion is around founder interview plus carousel cutdown.",
    proof: "Finance workflow post brought 640 qualified demo clicks.",
    lastContact: "Today",
  },
];
