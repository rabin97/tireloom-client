import type { SystemRole, UserSubscription } from "@/features/auth/types";

export type UnifiedProfileType = "CREATOR" | "BRAND" | "AGENCY";

export type ViewerContext = {
  isOwnProfile: boolean;
  isFollowing: boolean;
  isSaved: boolean;
};

export type ProfileUser = {
  id: string;
  username: string;
  firstName: string;
  lastName: string;
  avatarUrl: string | null;
  coverImageUrl?: string | null;
  isVerified?: boolean;
  systemRole: SystemRole;
  createdAt?: string;
  subscription?: UserSubscription | null;
};

export type ProfileApiResponse = {
  profileType: UnifiedProfileType;
  user: ProfileUser;
  profile: Record<string, unknown> | null;
  viewerContext: ViewerContext;
};

export type ProfileSummaryApiResponse = {
  profileType: UnifiedProfileType;
  user: ProfileUser;
  summary: Record<string, unknown> | null;
  viewerContext: ViewerContext;
};

export type ProfilePermissionContext = {
  isOwnProfile: boolean;
  canEditProfile: boolean;
  canManageSections: boolean;
  canCustomizeProfile: boolean;
  canViewPrivateSections: boolean;
  canViewOwnerAnalytics: boolean;
  canFollow: boolean;
  canMessage: boolean;
  canSave: boolean;
};

export type ProfileMode = "self" | "public";

export type ProfileAction = {
  id: string;
  label: string;
  href: string;
  tone: "primary" | "secondary" | "ghost";
};

export type ProfileTab = {
  id: string;
  label: string;
};

export type ProfileStat = {
  id: string;
  label: string;
  value: string;
  hint?: string;
  visibility: "public" | "owner";
};

export type ProfileLink = {
  id: string;
  label: string;
  href: string;
  meta?: string;
};

export type ProfileMediaItem = {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  href: string;
  meta: string;
  tags: string[];
  featured: boolean;
};

export type ProfileExperienceItem = {
  id: string;
  title: string;
  organization: string;
  description: string;
  period: string;
  location: string;
};

export type ProfileCredentialItem = {
  id: string;
  title: string;
  issuer: string;
  period: string;
  href: string;
};

export type ProfileCollaborationItem = {
  id: string;
  title: string;
  description: string;
  meta: string;
  tags: string[];
};

export type ProfileActivityItem = {
  id: string;
  title: string;
  body: string;
  meta: string;
};

export type ProfileHeroViewModel = {
  profileType: UnifiedProfileType;
  displayName: string;
  username: string;
  headline: string;
  tagline: string;
  description: string;
  avatarUrl: string;
  coverImageUrl: string;
  location: string;
  websiteUrl: string;
  verified: boolean;
  availabilityLabel: string;
  trustChips: string[];
};

export type ProfileViewModel = {
  profileType: UnifiedProfileType;
  mode: ProfileMode;
  ownerUserId: string;
  hero: ProfileHeroViewModel;
  permissions: ProfilePermissionContext;
  viewerContext: ViewerContext;
  tabs: ProfileTab[];
  primaryActions: ProfileAction[];
  ownerActions: ProfileAction[];
  onboardingPrompts: string[];
  about: {
    title: string;
    body: string;
    chips: string[];
    details: ProfileStat[];
  };
  stats: ProfileStat[];
  links: ProfileLink[];
  featured: ProfileMediaItem[];
  activity: ProfileActivityItem[];
  experience: ProfileExperienceItem[];
  credentials: ProfileCredentialItem[];
  collaborations: ProfileCollaborationItem[];
  brand?: {
    campaignPreferences: ProfileStat[];
    socialLinks: ProfileLink[];
    campaigns: ProfileCollaborationItem[];
  };
  agency?: {
    serviceAreas: string[];
    services: ProfileCollaborationItem[];
    clients: ProfileCollaborationItem[];
  };
};
