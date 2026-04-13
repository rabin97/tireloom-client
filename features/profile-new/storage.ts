import type {
  ProfileNewData,
  HeroSectionData,
  ContextSectionData,
  ProofItem,
  CareerEntry,
  CredentialEntry,
  PortfolioEntry,
  SkillEntry,
} from "@/features/profile-new/types";

const STORAGE_KEY = "tierloom.profile-new";

export const DEFAULT_HERO: HeroSectionData = {
  coverUrl:
    "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=2564&auto=format&fit=crop",
  avatarUrl:
    "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=400&auto=format&fit=crop",
  headline:
    "Tech educator helping SaaS brands turn complex ideas into trust-building content",
  tagline: "Education-first creator with YouTube and LinkedIn gravity",
  bio: "I create educational content that helps SaaS companies build trust with technical audiences. My work blends deep product knowledge with accessible storytelling formats that move audiences from discovery into real buying decisions.",
  location: "San Francisco, CA",
  languages: ["English", "Spanish"],
  availability: "open",
  availabilityNote: "Available Q3 & Q4 — booking 2 months in advance",
  trustChips: ["Media kit ready", "Fast responder", "Repeat collaborations"],
  isVerified: true,
  tier: "MID",
};

export const DEFAULT_CONTEXT: ContextSectionData = {
  niches: ["B2B SaaS", "AI Tools", "Productivity"],
  formats: ["Video Reviews", "Tutorials", "Newsletters"],
  workStyle:
    "End-to-end production. Prefers creative freedom over tight scripting.",
  preferredDuration: "3–6 month ambassadorships preferred",
  exclusivity: "Category lock-outs available on request",
  rateMin: "5000",
  rateMax: "25000",
  currency: "USD",
};

export const DEFAULT_PROOF_ITEMS: ProofItem[] = [
  {
    id: "1",
    title: "Notion Q3 Campaign",
    client: "Notion",
    platform: "YouTube + X",
    summary:
      "Built a 3-part educational series showing advanced database architectures for agency owners, paired with a template download.",
    result: "42k Template Downloads",
    tags: ["Launch Storytelling", "High Conversion"],
    coverUrl:
      "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?q=80&w=1200&auto=format&fit=crop",
  },
  {
    id: "2",
    title: "Framer Site Challenge",
    client: "Framer",
    platform: "YouTube",
    summary:
      "A 1-hour challenge video redesigning a complex SaaS marketing site from scratch, highlighting Framer's speed and flexibility.",
    result: "1.2M Organic Views",
    tags: ["UGC Performance", "Viral Narrative"],
    coverUrl:
      "https://images.unsplash.com/photo-1581291518633-83b4ebd1d83e?q=80&w=1200&auto=format&fit=crop",
  },
];

export const DEFAULT_CAREER_ENTRIES: CareerEntry[] = [
  {
    id: "1",
    title: "Official Brand Ambassador",
    organization: "Notion",
    dateRange: "Jan 2024 – Present",
    location: "Global",
    description:
      "Creating monthly educational workflows for productivity enthusiasts and participating in beta testing for collaborative features.",
    isVerified: true,
  },
  {
    id: "2",
    title: "Technical Content Creator",
    organization: "Self-Employed",
    dateRange: "2021 – Present",
    location: "Remote",
    description:
      "Providing strategy and content execution for B2B SaaS companies focusing on authentic video formats.",
    isVerified: false,
  },
  {
    id: "3",
    title: "Senior Marketing Manager",
    organization: "Stripe",
    dateRange: "2018 – 2021",
    location: "San Francisco, CA",
    description:
      "Led product marketing for the developer tools suite before transitioning to full-time creator.",
    isVerified: false,
  },
];

export const DEFAULT_CREDENTIALS: CredentialEntry[] = [
  {
    id: "1",
    type: "education",
    title: "B.S. Media Studies & Communication",
    institution: "Stanford University",
    date: "Class of 2018",
    credentialUrl: "",
  },
  {
    id: "2",
    type: "certification",
    title: "Advanced Product Marketing",
    institution: "Reforge",
    date: "Issued Nov 2023",
    credentialUrl: "",
  },
];

export const DEFAULT_PORTFOLIO: PortfolioEntry[] = [
  {
    id: "1",
    type: "video",
    title: "How I built a multi-agent system",
    platform: "YouTube",
    date: "Oct 2025",
    url: "",
    brand: "",
    thumbnailUrl:
      "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?q=80&w=600&auto=format&fit=crop",
    likesCount: "12k",
    commentsCount: "1.4k",
  },
  {
    id: "2",
    type: "carousel",
    title: "The Ultimate Guide to B2B Positioning",
    platform: "LinkedIn",
    date: "Sep 2025",
    url: "",
    brand: "Acme Corp",
    thumbnailUrl:
      "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?q=80&w=600&auto=format&fit=crop",
    likesCount: "4.2k",
    commentsCount: "320",
  },
  {
    id: "3",
    type: "video",
    title: "Review: The new M5 MacBook Pro",
    platform: "YouTube",
    date: "Aug 2025",
    url: "",
    brand: "",
    thumbnailUrl:
      "https://images.unsplash.com/photo-1593642532744-d377ab507dc8?q=80&w=600&auto=format&fit=crop",
    likesCount: "34k",
    commentsCount: "2.1k",
  },
  {
    id: "4",
    type: "post",
    title: "Why your landing page is leaking money",
    platform: "X / Twitter",
    date: "Jul 2025",
    url: "",
    brand: "ConvertKit",
    thumbnailUrl:
      "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=600&auto=format&fit=crop",
    likesCount: "1.1k",
    commentsCount: "45",
  },
];

export const DEFAULT_SKILLS: SkillEntry[] = [
  { name: "Video Editing", count: 24 },
  { name: "Brand Storytelling", count: 18 },
  { name: "Creative Strategy", count: 15 },
  { name: "Educational Content", count: 12 },
  { name: "UGC Scripting", count: 9 },
];

function getStorageKey(userId: string) {
  return `${STORAGE_KEY}.${userId}`;
}

export function getDefaultProfileData(): ProfileNewData {
  return {
    hero: { ...DEFAULT_HERO },
    context: { ...DEFAULT_CONTEXT },
    proofItems: [...DEFAULT_PROOF_ITEMS],
    careerEntries: [...DEFAULT_CAREER_ENTRIES],
    credentials: [...DEFAULT_CREDENTIALS],
    portfolioItems: [...DEFAULT_PORTFOLIO],
    skills: [...DEFAULT_SKILLS],
  };
}

export function loadProfileNewData(userId: string): ProfileNewData {
  if (typeof window === "undefined") return getDefaultProfileData();

  const raw = window.localStorage.getItem(getStorageKey(userId));
  if (!raw) return getDefaultProfileData();

  try {
    const parsed = JSON.parse(raw) as Partial<ProfileNewData>;
    const defaults = getDefaultProfileData();
    return {
      hero: parsed.hero ?? defaults.hero,
      context: parsed.context ?? defaults.context,
      proofItems: parsed.proofItems ?? defaults.proofItems,
      careerEntries: parsed.careerEntries ?? defaults.careerEntries,
      credentials: parsed.credentials ?? defaults.credentials,
      portfolioItems: parsed.portfolioItems ?? defaults.portfolioItems,
      skills: parsed.skills ?? defaults.skills,
    };
  } catch {
    return getDefaultProfileData();
  }
}

export function saveProfileNewData(userId: string, data: ProfileNewData) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(getStorageKey(userId), JSON.stringify(data));
}

export function genId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}
