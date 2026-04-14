import type {
  BrandProfileData,
  BrandHeroData,
  BrandContextData,
  BrandCampaignEntry,
  BrandSocialLink,
} from "@/features/profile-new/brand-types";

const STORAGE_KEY = "tierloom.brand-profile-new";

export const DEFAULT_BRAND_HERO: BrandHeroData = {
  coverUrl:
    "https://images.unsplash.com/photo-1557804506-669a67965ba0?q=80&w=2574&auto=format&fit=crop",
  logoUrl:
    "https://images.unsplash.com/photo-1599305445671-ac291c95aaa9?q=80&w=400&auto=format&fit=crop",
  companyName: "Kora Studio",
  industry: ["Fashion", "Lifestyle"],
  tagline: "Creator-first. Always.",
  description:
    "A D2C brand operating at the intersection of lifestyle and commerce. We run creator programs with a brief-light, trust-heavy approach — the right creator fit matters more to us than reach numbers alone.",
  headquarters: "Bangalore, India",
  foundedYear: "2019",
  companySize: "11–50 employees",
  websiteUrl: "https://korastudio.com",
  trustChips: ["Pays on time", "Brief-light approach", "Repeat collabs", "Creative latitude"],
  partnershipStatus: "open",
  partnershipNote: "Actively sourcing for Q3 campaigns — micro and mid-tier creators welcome",
};

export const DEFAULT_BRAND_CONTEXT: BrandContextData = {
  avgBudget: "75,000",
  currency: "INR",
  paymentMethod: "Bank Transfer",
  operatingIn: ["India", "Southeast Asia", "Middle East"],
  targetNiches: ["Fashion", "Lifestyle", "Beauty"],
  preferredPlatforms: ["Instagram", "YouTube"],
  preferredCreatorTiers: ["Micro", "Mid-tier"],
  targetAudienceMarkets: ["India", "Southeast Asia"],
};

export const DEFAULT_BRAND_CAMPAIGNS: BrandCampaignEntry[] = [
  {
    id: "1",
    year: "2024",
    title: "Festive launch with 12 micro-creators",
    outcome: "Repeat collab",
    body: "Ran a 3-week Instagram + YouTube campaign across fashion and lifestyle niches. All deliverables cleared ahead of deadline. 4 of 12 creators re-engaged for Q1.",
    chips: ["Instagram", "YouTube", "Fashion", "Lifestyle", "Micro-tier"],
  },
  {
    id: "2",
    year: "2023",
    title: "Product awareness — D2C expansion",
    outcome: "Performance lift",
    body: "UGC-first campaign targeting Tier 2 cities. Brief was tight and payment processed within 7 days of content approval.",
    chips: ["Reels", "UGC", "D2C", "Regional", "Nano-tier"],
  },
  {
    id: "3",
    year: "2023",
    title: "Brand storytelling series",
    outcome: "Brand launch",
    body: "Long-form YouTube series with 3 macro creators exploring the brand's founding story. High-trust format. Creators given full creative latitude.",
    chips: ["YouTube", "Long-form", "Brand story", "Macro-tier"],
  },
];

export const DEFAULT_BRAND_SOCIAL_LINKS: BrandSocialLink[] = [
  {
    id: "1",
    platform: "Instagram",
    url: "https://instagram.com/korastudio",
    contentLabel: "Reels · Stories · UGC",
  },
  {
    id: "2",
    platform: "YouTube",
    url: "https://youtube.com/@korastudio",
    contentLabel: "Long-form · Reviews · Collabs",
  },
];

function getStorageKey(userId: string) {
  return `${STORAGE_KEY}.${userId}`;
}

export function getDefaultBrandProfileData(): BrandProfileData {
  return {
    hero: { ...DEFAULT_BRAND_HERO },
    context: { ...DEFAULT_BRAND_CONTEXT },
    campaigns: [...DEFAULT_BRAND_CAMPAIGNS],
    socialLinks: [...DEFAULT_BRAND_SOCIAL_LINKS],
  };
}

export function loadBrandProfileData(userId: string): BrandProfileData {
  if (typeof window === "undefined") return getDefaultBrandProfileData();
  const raw = window.localStorage.getItem(getStorageKey(userId));
  if (!raw) return getDefaultBrandProfileData();
  try {
    const parsed = JSON.parse(raw) as Partial<BrandProfileData>;
    const defaults = getDefaultBrandProfileData();
    return {
      hero: parsed.hero ?? defaults.hero,
      context: parsed.context ?? defaults.context,
      campaigns: parsed.campaigns ?? defaults.campaigns,
      socialLinks: parsed.socialLinks ?? defaults.socialLinks,
    };
  } catch {
    return getDefaultBrandProfileData();
  }
}

export function saveBrandProfileData(userId: string, data: BrandProfileData) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(getStorageKey(userId), JSON.stringify(data));
}
