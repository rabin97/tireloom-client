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
  niches: [],
  formats: [],
  workStyle: "",
  preferredDuration: "",
  exclusivity: "",
  rateMin: "",
  rateMax: "",
  currency: "USD",
};

export const DEFAULT_PROOF_ITEMS: ProofItem[] = [];

export const DEFAULT_CAREER_ENTRIES: CareerEntry[] = [];

export const DEFAULT_CREDENTIALS: CredentialEntry[] = [];

export const DEFAULT_PORTFOLIO: PortfolioEntry[] = [];

export const DEFAULT_SKILLS: SkillEntry[] = [];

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
