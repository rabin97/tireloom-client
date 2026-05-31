import { ROLE_OPTIONS, SYSTEM_ROLES, CONTENT_CATEGORIES } from "@/features/auth/constants";
import type {
  AgencyOnboardingValues,
  BrandOnboardingValues,
  CreatorOnboardingValues,
} from "@/features/auth/schemas";
import type {
  AgencyProfile,
  AuthUser,
  BrandProfile,
  ContentCategory,
  CreatorProfile,
  CurrentUser,
  MediaType,
  PlatformType,
  SystemRole,
} from "@/features/auth/types";

export type WorkspaceContext = {
  name: string;
  slug: string;
  href: string;
  isPersonal: boolean;
};

export function formatEnumLabel(value: string) {
  const replacements: Record<string, string> = {
    TWITTER_X: "Twitter / X",
    PODCAST_EPISODE: "Podcast Episode",
    BLOG_POST: "Blog Post",
    LIVE_STREAM: "Live Stream",
    NON_BINARY: "Non-binary",
    PREFER_NOT_TO_SAY: "Prefer not to say",
    REAL_ESTATE: "Real Estate",
    SAAS: "SaaS",
    UPI: "UPI",
  };

  if (replacements[value]) {
    return replacements[value];
  }

  return value
    .toLowerCase()
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 50);
}

export function trimOptional(value?: string | null) {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

export function cleanStringArray(values: string[]) {
  return Array.from(
    new Set(values.map((value) => value.trim()).filter(Boolean)),
  );
}

export function getRoleMeta(role: SystemRole) {
  return (
    ROLE_OPTIONS.find((option) => option.value === role) ?? ROLE_OPTIONS[0]
  );
}

export function getOnboardingHref(role: SystemRole) {
  return `/onboarding/${role.toLowerCase()}`;
}

export function getProductHomeHref() {
  return "/discover";
}

export function getWorkspaceContext(user: CurrentUser): WorkspaceContext {
  if (user.systemRole === "CREATOR") {
    const source =
      trimOptional(user.creatorProfile?.profileSlug) ||
      trimOptional(user.username) ||
      `${user.firstName} ${user.lastName}`;
    const slug = slugify(source) || "creator-workspace";
    const name = `${user.firstName} ${user.lastName} workspace`;

    return {
      name,
      slug,
      href: `/workspace/${slug}`,
      isPersonal: true,
    };
  }

  const ownedWorkspace = getOwnedWorkspace(user, user.systemRole);
  const organizationName =
    user.systemRole === "BRAND"
      ? user.brandProfile?.companyName
      : user.agencyProfile?.agencyName;
  const fallbackName =
    ownedWorkspace?.name ||
    organizationName ||
    `${user.firstName} ${user.lastName} workspace`;
  const fallbackSlug =
    ownedWorkspace?.slug ||
    slugify(fallbackName) ||
    (user.systemRole === "BRAND" ? "brand-workspace" : "agency-workspace");

  return {
    name: fallbackName,
    slug: fallbackSlug,
    href: `/workspace/${fallbackSlug}`,
    isPersonal: false,
  };
}

export function getWorkspaceHref(user: CurrentUser) {
  return getWorkspaceContext(user).href;
}

export function hasCompletedOnboarding(user: CurrentUser | AuthUser, role: SystemRole) {
  if (role === "CREATOR") {
    return Boolean(user.creatorProfile?.id);
  }

  if (role === "BRAND") {
    return Boolean(user.brandProfile?.id);
  }

  return Boolean(user.agencyProfile?.id);
}

export function resolvePostSignInHref(user: CurrentUser | AuthUser) {
  return hasCompletedOnboarding(user, user.systemRole)
    ? getProductHomeHref()
    : getOnboardingHref(user.systemRole);
}

export function buildCreatorDefaults(profile?: CreatorProfile | null) {
  return {
    bio: profile?.bio ?? "",
    tagline: profile?.tagline ?? "",
    headline: profile?.headline ?? "",
    gender: profile?.gender ?? undefined,
    city: profile?.city ?? "",
    state: profile?.state ?? "",
    country: profile?.country ?? "",
    languages: profile?.languages ?? [],
    niches: profile?.niches ?? ([] as ContentCategory[]),
    contentTypes: profile?.contentTypes ?? ([] as MediaType[]),
    contentStyle: profile?.contentStyle ?? "",
    primaryPlatform: profile?.primaryPlatform ?? undefined,
    minRate: profile?.minRate?.toString() ?? "",
    maxRate: profile?.maxRate?.toString() ?? "",
    currency: profile?.currency ?? "INR",
    isOpenToWork: profile?.isOpenToWork ?? true,
    skills: profile?.skills ?? [],
    tags: profile?.tags ?? [],
  };
}

export function buildBrandDefaults(
  profile?: BrandProfile | null,
  workspace?: { name?: string; slug?: string } | null,
) {
  return {
    companyName: profile?.companyName ?? "",
    tagline: profile?.tagline ?? "",
    description: profile?.description ?? "",
    logoUrl: profile?.logoUrl ?? "",
    coverImageUrl: profile?.coverImageUrl ?? "",
    websiteUrl: profile?.websiteUrl ?? "",
    industry: profile?.industry ?? ([] as ContentCategory[]),
    companySize: profile?.companySize ?? "",
    foundedYear: profile?.foundedYear?.toString() ?? "",
    taxId: "",
    registrationNo: "",
    headquarters: profile?.headquarters ?? "",
    country: profile?.country ?? "",
    city: profile?.city ?? profile?.headquarters ?? "",
    operatingIn: profile?.operatingIn ?? [],
    instagramUrl: profile?.instagramUrl ?? "",
    youtubeUrl: profile?.youtubeUrl ?? "",
    twitterUrl: profile?.twitterUrl ?? "",
    linkedinUrl: profile?.linkedinUrl ?? "",
    facebookUrl: profile?.facebookUrl ?? "",
    avgCampaignBudget: profile?.avgCampaignBudget?.toString() ?? "",
    currency: profile?.currency ?? "INR",
    preferredPaymentMethod: profile?.preferredPaymentMethod ?? undefined,
    targetNiches: profile?.targetNiches ?? ([] as ContentCategory[]),
    targetAudienceCountries: profile?.targetAudienceCountries ?? [],
    preferredPlatforms: profile?.preferredPlatforms ?? ([] as PlatformType[]),
    preferredCreatorTiers: profile?.preferredCreatorTiers ?? [],
    workspaceName: workspace?.name ?? "",
    workspaceSlug: workspace?.slug ?? "",
  };
}

export function buildAgencyDefaults(
  profile?: AgencyProfile | null,
  workspace?: { name?: string; slug?: string } | null,
) {
  return {
    agencyName: profile?.agencyName ?? "",
    tagline: profile?.tagline ?? "",
    description: profile?.description ?? "",
    logoUrl: profile?.logoUrl ?? "",
    coverImageUrl: profile?.coverImageUrl ?? "",
    websiteUrl: profile?.websiteUrl ?? "",
    contactEmail: profile?.contactEmail ?? "",
    contactPhone: profile?.contactPhone ?? "",
    country: profile?.country ?? "",
    city: profile?.city ?? "",
    specializations: profile?.specializations ?? ([] as ContentCategory[]),
    serviceOfferings: profile?.serviceOfferings ?? [],
    workspaceName: workspace?.name ?? "",
    workspaceSlug: workspace?.slug ?? "",
  };
}

export function getOwnedWorkspace(user: CurrentUser, role: SystemRole) {
  if (role === "BRAND") {
    return user?.ownedWorkspaces?.find((workspace) => workspace.brandProfileId);
  }

  if (role === "AGENCY") {
    return user?.ownedWorkspaces?.find((workspace) => workspace.agencyProfileId);
  }

  return undefined;
}

export function toCreatorPayload(values: CreatorOnboardingValues) {
  return {
    bio: trimOptional(values.bio),
    tagline: trimOptional(values.tagline),
    headline: trimOptional(values.headline),
    gender: values.gender || undefined,
    city: trimOptional(values.city),
    state: trimOptional(values.state),
    country: trimOptional(values.country),
    languages: cleanStringArray(values.languages),
    niches: values.niches,
    contentTypes: values.contentTypes,
    contentStyle: trimOptional(values.contentStyle),
    primaryPlatform: values.primaryPlatform,
    minRate: values.minRate ? Number(values.minRate) : undefined,
    maxRate: values.maxRate ? Number(values.maxRate) : undefined,
    currency: values.currency,
    isOpenToWork: values.isOpenToWork,
    skills: cleanStringArray(values.skills),
    tags: cleanStringArray(values.tags),
  };
}

export function toBrandPayload(values: BrandOnboardingValues) {
  const dbCategories = new Set<string>(CONTENT_CATEGORIES);
  const customIndustries = values.industry.filter((ind) => !dbCategories.has(ind));
  const customNiches = values.targetNiches.filter((n) => !dbCategories.has(n));

  let suffix = "";
  if (customIndustries.length > 0) {
    suffix += `\nPrimary Industries: ${customIndustries.map(formatEnumLabel).join(", ")}`;
  }
  if (customNiches.length > 0) {
    suffix += `\nTarget Niches: ${customNiches.map(formatEnumLabel).join(", ")}`;
  }

  const rawDesc = values.description || "";
  const finalDescription = suffix
    ? `${rawDesc}${rawDesc ? "\n\n" : ""}---\nAdditional Profile Details:${suffix}`
    : values.description;

  const mappedIndustry = values.industry.map((ind) =>
    dbCategories.has(ind) ? ind : ("OTHER" as const)
  );
  const mappedTargetNiches = values.targetNiches.map((n) =>
    dbCategories.has(n) ? n : ("OTHER" as const)
  );

  return {
    companyName: values.companyName.trim(),
    tagline: trimOptional(values.tagline),
    description: trimOptional(finalDescription),
    logoUrl: trimOptional(values.logoUrl),
    coverImageUrl: trimOptional(values.coverImageUrl),
    websiteUrl: trimOptional(values.websiteUrl),
    industry: mappedIndustry,
    companySize: trimOptional(values.companySize),
    foundedYear: values.foundedYear ? Number(values.foundedYear) : undefined,
    taxId: trimOptional(values.taxId),
    registrationNo: trimOptional(values.registrationNo),
    headquarters: trimOptional(values.city),
    country: trimOptional(values.country),
    operatingIn: cleanStringArray(values.operatingIn),
    instagramUrl: trimOptional(values.instagramUrl),
    youtubeUrl: trimOptional(values.youtubeUrl),
    twitterUrl: trimOptional(values.twitterUrl),
    linkedinUrl: trimOptional(values.linkedinUrl),
    facebookUrl: trimOptional(values.facebookUrl),
    avgCampaignBudget: values.avgCampaignBudget
      ? Number(values.avgCampaignBudget)
      : undefined,
    currency: values.currency,
    preferredPaymentMethod: values.preferredPaymentMethod || undefined,
    targetNiches: mappedTargetNiches,
    targetAudienceCountries: cleanStringArray(values.targetAudienceCountries),
    preferredPlatforms: values.preferredPlatforms,
    preferredCreatorTiers: values.preferredCreatorTiers,
    workspaceName: trimOptional(values.workspaceName),
    workspaceSlug: trimOptional(values.workspaceSlug),
  };
}

export function toAgencyPayload(values: AgencyOnboardingValues) {
  return {
    agencyName: values.agencyName.trim(),
    tagline: trimOptional(values.tagline),
    description: trimOptional(values.description),
    logoUrl: trimOptional(values.logoUrl),
    coverImageUrl: trimOptional(values.coverImageUrl),
    websiteUrl: trimOptional(values.websiteUrl),
    contactEmail: trimOptional(values.contactEmail),
    contactPhone: trimOptional(values.contactPhone),
    country: trimOptional(values.country),
    city: trimOptional(values.city),
    specializations: values.specializations,
    serviceOfferings: cleanStringArray(values.serviceOfferings),
    workspaceName: trimOptional(values.workspaceName),
    workspaceSlug: trimOptional(values.workspaceSlug),
  };
}

export function isSystemRole(value: string): value is SystemRole {
  return SYSTEM_ROLES.includes(value as SystemRole);
}

export function isUserPremium(user: CurrentUser | null | undefined): boolean {
  if (!user) return false;

  const record = user as Record<string, unknown>;
  const subscription =
    (record.subscription as Record<string, unknown>) ??
    (record.workspaceSubscription as Record<string, unknown>) ??
    (record.plan as Record<string, unknown>);

  const features =
    (subscription?.features as Record<string, unknown>) ??
    (record.features as Record<string, unknown>);

  // Check for direct feature access first if available
  if (features && typeof features.isPremium === "boolean") {
    return features.isPremium;
  }

  if (!subscription) return false;

  const status = String(subscription.status ?? "").toUpperCase();
  const planName = String(
    subscription.tier ?? subscription.name ?? subscription.plan ?? "",
  ).toUpperCase();

  return (
    ["ACTIVE", "TRIALING"].includes(status) &&
    ["PREMIUM", "PRO", "BRAND_COMMAND", "AGENCY_COMMAND"].some((token) =>
      planName.includes(token),
    )
  );
}
