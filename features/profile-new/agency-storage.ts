import type {
  AgencyProfileData,
  AgencyHeroData,
  AgencyContextData,
  AgencyServiceEntry,
  AgencyClientEntry,
} from "@/features/profile-new/agency-types";

const STORAGE_KEY = "tierloom.agency-profile-new";

export const DEFAULT_AGENCY_HERO: AgencyHeroData = {
  coverUrl:
    "https://images.unsplash.com/photo-1497366216548-37526070297c?q=80&w=2574&auto=format&fit=crop",
  logoUrl:
    "https://images.unsplash.com/photo-1568992688065-536aad8a12f6?q=80&w=400&auto=format&fit=crop",
  agencyName: "Drift Talent Agency",
  specializations: ["Influencer Marketing", "Creator Strategy", "Campaign Management"],
  tagline: "We build creator programs that convert, not just campaigns that launch.",
  description:
    "A full-service creator management and influencer marketing agency working with D2C brands and SaaS companies. We handle brief-to-delivery — strategy, creator sourcing, contracting, and reporting.",
  location: "Mumbai, India",
  foundedYear: "2018",
  teamSize: "21–50",
  websiteUrl: "https://drifttalent.in",
  trustChips: ["Licensed agency", "200+ creators managed", "Fast contracting", "Data-backed briefs"],
  partnershipStatus: "open",
  partnershipNote: "Accepting brand mandates for Q3 — minimum campaign budget ₹5L",
};

export const DEFAULT_AGENCY_CONTEXT: AgencyContextData = {
  serviceAreas: ["Influencer Marketing", "Campaign Management", "Creator Sourcing", "Content Strategy"],
  creatorNetworkSize: "200+",
  managedPlatforms: ["Instagram", "YouTube", "LinkedIn", "Podcast"],
  industryFocus: ["D2C", "SaaS", "Fashion", "Fintech"],
  engagementTypes: ["Campaign sprints", "Creator retainers", "Ambassador programs"],
  websiteUrl: "https://drifttalent.in",
};

export const DEFAULT_AGENCY_SERVICES: AgencyServiceEntry[] = [
  {
    id: "1",
    name: "Full-cycle campaign management",
    category: "Campaign",
    description:
      "From brief writing and creator sourcing to contracting, content review, and post-campaign reporting. One point of contact.",
    deliverable: "End-to-end delivery with reporting",
    tags: ["Strategy", "Sourcing", "Reporting", "Campaign"],
  },
  {
    id: "2",
    name: "Creator retainer programs",
    category: "Retainer",
    description:
      "Long-form brand-creator partnerships managed on a retainer basis. Monthly content, relationship management, and performance tracking.",
    deliverable: "Monthly content + brand fit reports",
    tags: ["Retainer", "Long-form", "Monthly", "Ambassador"],
  },
  {
    id: "3",
    name: "Creator sourcing & vetting",
    category: "Sourcing",
    description:
      "Shortlist building based on niche, audience quality, engagement depth, and brand-fit scoring. Includes contract templates and negotiation.",
    deliverable: "Shortlist + vetting report",
    tags: ["Sourcing", "Vetting", "Contracts", "Negotiation"],
  },
];

export const DEFAULT_AGENCY_CLIENTS: AgencyClientEntry[] = [
  {
    id: "1",
    name: "Kora Studio",
    industry: "Fashion / Lifestyle",
    engagementType: "Full campaign management",
    outcome: "3 consecutive seasons, 12% YoY growth in creator-driven revenue",
    year: "2023–2024",
  },
  {
    id: "2",
    name: "Finly (SaaS)",
    industry: "Fintech",
    engagementType: "Creator sourcing + retainer",
    outcome: "6 long-form creators onboarded, trial signups up 28% in 90 days",
    year: "2024",
  },
  {
    id: "3",
    name: "NutriCo",
    industry: "Health & Wellness",
    engagementType: "Campaign sprint (UGC-first)",
    outcome: "42 pieces of UGC, 3 went organically viral on Reels",
    year: "2023",
  },
];

function getStorageKey(userId: string) {
  return `${STORAGE_KEY}.${userId}`;
}

export function getDefaultAgencyProfileData(): AgencyProfileData {
  return {
    hero: { ...DEFAULT_AGENCY_HERO },
    context: { ...DEFAULT_AGENCY_CONTEXT },
    services: [...DEFAULT_AGENCY_SERVICES],
    clients: [...DEFAULT_AGENCY_CLIENTS],
  };
}

export function loadAgencyProfileData(userId: string): AgencyProfileData {
  if (typeof window === "undefined") return getDefaultAgencyProfileData();
  const raw = window.localStorage.getItem(getStorageKey(userId));
  if (!raw) return getDefaultAgencyProfileData();
  try {
    const parsed = JSON.parse(raw) as Partial<AgencyProfileData>;
    const defaults = getDefaultAgencyProfileData();
    return {
      hero: parsed.hero ?? defaults.hero,
      context: parsed.context ?? defaults.context,
      services: parsed.services ?? defaults.services,
      clients: parsed.clients ?? defaults.clients,
    };
  } catch {
    return getDefaultAgencyProfileData();
  }
}

export function saveAgencyProfileData(userId: string, data: AgencyProfileData) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(getStorageKey(userId), JSON.stringify(data));
}
