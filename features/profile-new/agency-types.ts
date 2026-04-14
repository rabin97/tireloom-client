export type AgencyPartnershipStatus = "open" | "selective" | "closed";

export type AgencyServiceEntry = {
  id: string;
  name: string;
  category: string;
  description: string;
  deliverable: string;
  tags: string[];
};

export type AgencyClientEntry = {
  id: string;
  name: string;
  industry: string;
  engagementType: string;
  outcome: string;
  year: string;
};

export type AgencyHeroData = {
  coverUrl: string;
  logoUrl: string;
  agencyName: string;
  specializations: string[];
  tagline: string;
  description: string;
  location: string;
  foundedYear: string;
  teamSize: string;
  websiteUrl: string;
  trustChips: string[];
  partnershipStatus: AgencyPartnershipStatus;
  partnershipNote: string;
};

export type AgencyContextData = {
  serviceAreas: string[];
  creatorNetworkSize: string;
  managedPlatforms: string[];
  industryFocus: string[];
  engagementTypes: string[];
  websiteUrl: string;
};

export type AgencyProfileData = {
  hero: AgencyHeroData;
  context: AgencyContextData;
  services: AgencyServiceEntry[];
  clients: AgencyClientEntry[];
};
