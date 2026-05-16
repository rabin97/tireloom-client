export type CreatorTier = "NANO" | "MICRO" | "MID" | "MACRO" | "MEGA";

export type HeroMetricData = {
  id: "reach" | "engagement" | "rating" | "completed";
  label: string;
  value: string;
  sub: string;
};

export type HeroSectionData = {
  coverUrl: string;
  avatarUrl: string;
  fullName: string;
  headline: string;
  tagline: string;
  bio: string;
  location: string;
  languages: string[];
  availability: "open" | "selective" | "unavailable";
  availabilityNote: string;
  trustChips: string[];
  isVerified: boolean;
  tier: CreatorTier;
  metrics?: HeroMetricData[];
};

export type ContextSectionData = {
  niches: string[];
  formats: string[];
  workStyle: string;
  preferredDuration: string;
  exclusivity: string;
  rateMin: string;
  rateMax: string;
  currency: string;
};

export type ProofItem = {
  id: string;
  title: string;
  client: string;
  platform: string;
  summary: string;
  result: string;
  tags: string[];
  coverUrl: string;
};

export type CareerEntry = {
  id: string;
  title: string;
  organization: string;
  dateRange: string;
  location: string;
  description: string;
  isVerified: boolean;
};

export type CredentialEntry = {
  id: string;
  type: "education" | "certification";
  title: string;
  institution: string;
  date: string;
  credentialUrl: string;
};

export type PortfolioEntry = {
  id: string;
  type: "video" | "carousel" | "post" | "image";
  title: string;
  platform: string;
  date: string;
  url: string;
  brand: string;
  thumbnailUrl: string;
  likesCount: string;
  commentsCount: string;
};

export type SkillEntry = {
  name: string;
  count: number;
};

export type AchievementEntry = {
  id: string;
  title: string;
  description: string;
  meta: string;
};

export type ServicePackageEntry = {
  id: string;
  name: string;
  duration: string;
  price: string;
  features: string[];
  iconKey: string;
};

export type ProfileNewData = {
  hero: HeroSectionData;
  context: ContextSectionData;
  services: ServicePackageEntry[];
  proofItems: ProofItem[];
  careerEntries: CareerEntry[];
  credentials: CredentialEntry[];
  portfolioItems: PortfolioEntry[];
  skills: SkillEntry[];
  achievements: AchievementEntry[];
};
