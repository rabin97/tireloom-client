import { CONTENT_CATEGORIES, CREATOR_TIERS, MEDIA_TYPES, PAYMENT_METHODS, PLATFORM_TYPES } from "@/features/auth/constants";
import { cleanStringArray, formatEnumLabel, trimOptional } from "@/features/auth/utils";
import type { CurrentUser } from "@/features/auth/types";
import type {
  AgencyProfileFull,
  CreateAgencyClientPayload,
  CreateAgencyServicePayload,
  UpdateAgencyContextPayload,
  UpdateAgencyHeroPayload,
} from "@/features/profile-new/api/agency-profile.api";
import type {
  BrandProfileFull,
  CreateBrandCampaignPayload,
  CreateBrandSocialLinkPayload,
  UpdateBrandContextPayload,
  UpdateBrandHeroPayload,
} from "@/features/profile-new/api/brand-profile.api";
import type {
  CreatorAchievement,
  ContentCategory as CreatorContentCategory,
  CreateCareerPayload,
  CreateCertificationPayload,
  CreateEducationPayload,
  CreatePortfolioItemPayload,
  CreateServicePackagePayload,
  CreateWorkHighlightPayload,
  CreatorCertification as CreatorCertificationApi,
  CreatorPortfolioItem,
  CreatorProfileFull,
  CreatorServicePackage,
  MediaType as CreatorMediaType,
  PlatformType as CreatorPlatformType,
  UpdateCreatorContextPayload,
  UpdateCreatorHeroPayload,
} from "@/features/profile-new/api/creator-profile.api";
import type {
  AgencyClientEntry,
  AgencyContextData,
  AgencyHeroData,
  AgencyProfileData,
  AgencyServiceEntry,
} from "@/features/profile-new/agency-types";
import type {
  BrandCampaignEntry,
  BrandCampaignOutcome,
  BrandContextData,
  BrandHeroData,
  BrandProfileData,
  BrandSocialLink,
} from "@/features/profile-new/brand-types";
import type {
  CareerEntry,
  ContextSectionData,
  CredentialEntry,
  AchievementEntry,
  HeroSectionData,
  PortfolioEntry,
  ProfileNewData,
  ProofItem,
  ServicePackageEntry,
} from "@/features/profile-new/types";

const HIDDEN_RESULT_TAG = "__tierloom_result__:";
const HIDDEN_DATE_TAG = "__tierloom_date__:";

const creatorTierToUiMap = {
  NEWCOMER: "NANO",
  RISING: "MICRO",
  TRUSTED: "MID",
  PRO: "MACRO",
  ELITE: "MEGA",
} as const;

const uiTierToCreatorMap = {
  NANO: "NEWCOMER",
  MICRO: "RISING",
  MID: "TRUSTED",
  MACRO: "PRO",
  MEGA: "ELITE",
} as const;

const creatorAvailabilityToUiMap = {
  OPEN: "open",
  SELECTIVE: "selective",
  UNAVAILABLE: "unavailable",
} as const;

const uiAvailabilityToCreatorMap = {
  open: "OPEN",
  selective: "SELECTIVE",
  unavailable: "UNAVAILABLE",
} as const;

const partnershipToUiMap = {
  OPEN: "open",
  SELECTIVE: "selective",
  CLOSED: "closed",
} as const;

const uiToPartnershipMap = {
  open: "OPEN",
  selective: "SELECTIVE",
  closed: "CLOSED",
} as const;

const knownCampaignOutcomes = [
  "Repeat collab",
  "Performance lift",
  "Brand launch",
  "UGC campaign",
] as const satisfies readonly BrandCampaignOutcome[];

type CreatorProfileWithAvatar = CreatorProfileFull & {
  avatarUrl?: string | null;
};

type CreatorProfileMappingOptions = {
  skills?: string[];
  achievements?: CreatorAchievement[];
  services?: CreatorServicePackage[];
};

function formatCompactNumber(value: number) {
  return new Intl.NumberFormat("en", {
    notation: "compact",
    maximumFractionDigits: value >= 1000 ? 1 : 0,
  }).format(value);
}

function toMetricNumber(value: unknown) {
  let number = 0;

  if (typeof value === "number" && Number.isFinite(value)) {
    number = value;
  } else if (typeof value === "bigint") {
    number = Number(value);
  } else if (typeof value === "string") {
    const parsed = Number(value);
    number = Number.isFinite(parsed) ? parsed : 0;
  }

  return number > 0 ? number : 0;
}

function formatMetricPercent(value: number) {
  return `${new Intl.NumberFormat("en", {
    maximumFractionDigits: value >= 10 ? 0 : 1,
  }).format(value)}%`;
}

function buildCreatorHeroMetrics(
  profile: CreatorProfileFull,
): NonNullable<HeroSectionData["metrics"]> {
  const totalReach = toMetricNumber(profile.totalReach);
  const totalFollowers = toMetricNumber(profile.totalFollowers);
  const engagementRate = toMetricNumber(profile.avgEngagementRate);
  const reviewCount = toMetricNumber(profile.reviewCount);
  const completedCampaigns = toMetricNumber(profile.completedCampaigns);
  const reachValue = totalReach > 0 ? totalReach : totalFollowers;
  const avgRating = reviewCount > 0 ? toMetricNumber(profile.avgRating) : 0;

  return [
    {
      id: "reach",
      label: "Reach",
      value: formatCompactNumber(reachValue),
      sub: totalReach > 0 ? "Verified reach" : "Verified followers",
    },
    {
      id: "engagement",
      label: "Engagement",
      value: formatMetricPercent(engagementRate),
      sub: "Average cross-platform",
    },
    {
      id: "rating",
      label: "Rating",
      value: `${new Intl.NumberFormat("en", {
        maximumFractionDigits: 1,
      }).format(avgRating)}/5`,
      sub: `${formatCompactNumber(reviewCount)} ${
        reviewCount === 1 ? "review" : "reviews"
      }`,
    },
    {
      id: "completed",
      label: "Completed",
      value: formatCompactNumber(completedCampaigns),
      sub: "Campaigns on Tierloom",
    },
  ];
}

function addHiddenTag(tags: string[], prefix: string, value: string) {
  const next = tags.filter((tag) => !tag.startsWith(prefix));
  const trimmed = value.trim();

  if (!trimmed) {
    return next;
  }

  next.push(`${prefix}${encodeURIComponent(trimmed)}`);
  return next;
}

function readHiddenTag(tags: string[], prefix: string) {
  const match = tags.find((tag) => tag.startsWith(prefix));
  if (!match) {
    return "";
  }

  try {
    return decodeURIComponent(match.slice(prefix.length));
  } catch {
    return match.slice(prefix.length);
  }
}

function stripHiddenTags(tags: string[]) {
  return tags.filter(
    (tag) =>
      !tag.startsWith(HIDDEN_RESULT_TAG) && !tag.startsWith(HIDDEN_DATE_TAG),
  );
}

function normalizeEnumLabel(value: string) {
  return value.replace(/\s*\/\s*/g, " ").replace(/[^a-z0-9]+/gi, "").toLowerCase();
}

function coerceEnumValue<T extends readonly string[]>(
  value: string | null | undefined,
  allowed: T,
): T[number] | undefined {
  const trimmed = value?.trim();
  if (!trimmed) {
    return undefined;
  }

  const exact = allowed.find((candidate) => candidate === trimmed);
  if (exact) {
    return exact;
  }

  const normalizedInput = normalizeEnumLabel(trimmed);
  return allowed.find((candidate) => {
    const formatted = formatEnumLabel(candidate);
    return (
      normalizeEnumLabel(candidate) === normalizedInput ||
      normalizeEnumLabel(formatted) === normalizedInput
    );
  });
}

function coerceEnumArray<T extends readonly string[]>(
  values: string[],
  allowed: T,
): T[number][] {
  const next: T[number][] = [];

  for (const value of values) {
    const coerced = coerceEnumValue(value, allowed);
    if (coerced && !next.includes(coerced)) {
      next.push(coerced);
    }
  }

  return next;
}

function formatLocation(
  city?: string | null,
  state?: string | null,
  country?: string | null,
) {
  return [city, state, country].map((value) => value?.trim()).filter(Boolean).join(", ");
}

function splitLocation(value: string) {
  const parts = value.split(",").map((part) => part.trim()).filter(Boolean);

  if (parts.length === 0) {
    return {
      city: undefined,
      state: undefined,
      country: undefined,
    };
  }

  if (parts.length === 1) {
    return {
      city: parts[0],
      state: undefined,
      country: undefined,
    };
  }

  if (parts.length === 2) {
    return {
      city: parts[0],
      state: undefined,
      country: parts[1],
    };
  }

  return {
    city: parts[0],
    state: parts.slice(1, -1).join(", "),
    country: parts.at(-1),
  };
}

function formatMonthYear(value: string | null | undefined) {
  if (!value) {
    return "";
  }

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    year: "numeric",
  }).format(parsed);
}

function formatYear(value: number | null | undefined) {
  return value ? String(value) : "";
}

function parseFlexibleDate(value: string) {
  const trimmed = value.trim();
  if (!trimmed) {
    return undefined;
  }

  if (/^\d{4}$/.test(trimmed)) {
    return `${trimmed}-01-01`;
  }

  const parsed = new Date(trimmed);
  if (!Number.isNaN(parsed.getTime())) {
    return parsed.toISOString().slice(0, 10);
  }

  const monthYear = new Date(`1 ${trimmed}`);
  if (!Number.isNaN(monthYear.getTime())) {
    return monthYear.toISOString().slice(0, 10);
  }

  return undefined;
}

function parseDateRange(value: string) {
  const parts = value
    .split(/\s*[–—-]\s*/)
    .map((part) => part.trim())
    .filter(Boolean);

  const startRaw = parts[0] ?? value;
  const endRaw = parts[1];
  const isCurrentRole = /present|current/i.test(endRaw ?? "");
  const startDate = parseFlexibleDate(startRaw);
  const endDate = isCurrentRole ? undefined : parseFlexibleDate(endRaw ?? "");

  return {
    startDate,
    endDate,
    isCurrentRole,
  };
}

function formatDateRange(
  startDate: string,
  endDate: string | null,
  isCurrentRole: boolean,
) {
  const start = formatMonthYear(startDate);
  const end = isCurrentRole ? "Present" : formatMonthYear(endDate);

  if (!start && !end) {
    return "";
  }

  if (!end) {
    return start;
  }

  return `${start} - ${end}`;
}

function parseNumber(value: string) {
  const trimmed = value.trim();
  if (!trimmed) {
    return undefined;
  }

  const normalized = trimmed.replace(/,/g, "").toLowerCase();
  const match = normalized.match(/^(\d+(?:\.\d+)?)([kmb])?$/);

  if (!match) {
    const direct = Number(normalized);
    return Number.isFinite(direct) ? direct : undefined;
  }

  const base = Number(match[1]);
  const multiplier =
    match[2] === "k" ? 1_000 : match[2] === "m" ? 1_000_000 : match[2] === "b" ? 1_000_000_000 : 1;

  return Number.isFinite(base) ? Math.round(base * multiplier) : undefined;
}

function ensureRequired(value: string, field: string) {
  const trimmed = value.trim();
  if (!trimmed) {
    throw new Error(`${field} is required.`);
  }

  return trimmed;
}

function resolvePortfolioMediaUrl(
  url: string,
  thumbnailUrl: string,
  existingMediaUrl?: string | null,
) {
  const resolved = trimOptional(url) ?? trimOptional(thumbnailUrl) ?? trimOptional(existingMediaUrl);

  if (!resolved) {
    throw new Error("Add either a content URL or a thumbnail image URL before saving.");
  }

  return resolved;
}

function creatorMediaTypeToPortfolioType(mediaType: CreatorMediaType): PortfolioEntry["type"] {
  switch (mediaType) {
    case "VIDEO":
    case "REEL":
    case "LIVE_STREAM":
    case "PODCAST_EPISODE":
      return "video";
    case "CAROUSEL":
      return "carousel";
    case "IMAGE":
    case "STORY":
      return "image";
    default:
      return "post";
  }
}

function portfolioTypeToCreatorMediaType(type: PortfolioEntry["type"]): CreatorMediaType {
  switch (type) {
    case "video":
      return "VIDEO";
    case "carousel":
      return "CAROUSEL";
    case "image":
      return "IMAGE";
    default:
      return "BLOG_POST";
  }
}

function formatCertificationDate(entry: CreatorCertificationApi) {
  if (entry.issueDate && entry.expiryDate) {
    return `${formatMonthYear(entry.issueDate)} - ${formatMonthYear(entry.expiryDate)}`;
  }

  return formatMonthYear(entry.issueDate) || formatMonthYear(entry.expiryDate);
}

function toBrandCampaignOutcome(value: string): BrandCampaignOutcome {
  const match = knownCampaignOutcomes.find(
    (candidate) => normalizeEnumLabel(candidate) === normalizeEnumLabel(value),
  );

  return match ?? "Performance lift";
}

function mapCreatorAchievements(
  achievements: readonly CreatorAchievement[] | undefined,
): AchievementEntry[] {
  return (achievements ?? []).map((item) => ({
    id: item.id,
    title: item.title,
    description: item.description,
    meta: item.unlockedAt ? `Unlocked ${formatMonthYear(item.unlockedAt)}` : "",
  }));
}

function mapCreatorServices(
  services: readonly CreatorServicePackage[] | undefined,
): ServicePackageEntry[] {
  return (services ?? []).map((item) => ({
    id: item.id,
    name: item.name,
    duration: item.duration,
    price: item.price,
    features: item.features ?? [],
    iconKey: item.iconKey ?? "",
  }));
}

export function mapCreatorProfileToProfileNewData(
  profile: CreatorProfileFull,
  user: CurrentUser,
  options: CreatorProfileMappingOptions = {},
): ProfileNewData {
  const creator = profile as CreatorProfileWithAvatar;
  const galleryItems = (profile.portfolioItems ?? []).filter((item) => !item.isFeatured);
  const displayName =
    `${user.firstName} ${user.lastName}`.trim() || user.username;
  const skills = options.skills ?? profile.skills ?? [];

  const hero: HeroSectionData = {
    coverUrl: creator.coverImageUrl ?? "",
    avatarUrl: creator.avatarUrl ?? user.avatarUrl ?? "",
    fullName: displayName,
    headline: creator.headline ?? "",
    tagline: creator.tagline ?? "",
    bio: creator.bio ?? "",
    location: formatLocation(creator.city, creator.state, creator.country),
    languages: creator.languages ?? [],
    availability:
      creator.availabilityStatus
        ? creatorAvailabilityToUiMap[creator.availabilityStatus]
        : creator.isOpenToWork
          ? "open"
          : "unavailable",
    availabilityNote: creator.availabilityNote ?? "",
    trustChips: creator.trustChips ?? [],
    isVerified: false,
    tier: creator.careerTier ? creatorTierToUiMap[creator.careerTier] : "MID",
    metrics: buildCreatorHeroMetrics(creator),
  };

  const context: ContextSectionData = {
    niches: (creator.niches ?? []).map(formatEnumLabel),
    formats: (creator.contentTypes ?? []).map(formatEnumLabel),
    workStyle: creator.workStyle ?? "",
    preferredDuration: creator.preferredDuration ?? "",
    exclusivity: creator.exclusivityNote ?? "",
    rateMin: creator.minRate ? String(creator.minRate) : "",
    rateMax: creator.maxRate ? String(creator.maxRate) : "",
    currency: creator.currency ?? "USD",
  };

  const proofItems: ProofItem[] = (profile.workHighlights ?? []).map((item) => ({
    id: item.id,
    title: item.title,
    client: item.client ?? "",
    platform: item.platform ?? "",
    summary: item.summary,
    result: item.result ?? "",
    tags: item.tags ?? [],
    coverUrl: item.coverUrl ?? "",
  }));

  const careerEntries: CareerEntry[] = (creator.careerExperiences ?? []).map((entry) => ({
    id: entry.id,
    title: entry.title,
    organization: entry.organizationName,
    dateRange: formatDateRange(entry.startDate, entry.endDate, entry.isCurrentRole),
    location: entry.location ?? "",
    description: entry.description ?? "",
    isVerified: false,
  }));

  const credentials: CredentialEntry[] = [
    ...(creator.educations ?? []).map((entry) => ({
      id: entry.id,
      type: "education" as const,
      title:
        [entry.degree, entry.field].map((value) => value?.trim()).filter(Boolean).join(" · ") ||
        "Education",
      institution: entry.institution,
      date:
        entry.startYear && entry.endYear
          ? `${entry.startYear} - ${entry.endYear}`
          : entry.endYear
            ? String(entry.endYear)
            : entry.startYear
              ? String(entry.startYear)
              : "",
      credentialUrl: "",
    })),
    ...(creator.certifications ?? []).map((entry) => ({
      id: entry.id,
      type: "certification" as const,
      title: entry.name,
      institution: entry.issuer,
      date: formatCertificationDate(entry),
      credentialUrl: entry.credentialUrl ?? "",
    })),
  ];

  const portfolioItems: PortfolioEntry[] = galleryItems.map((item) => ({
    id: item.id,
    type: creatorMediaTypeToPortfolioType(item.mediaType),
    title: item.title,
    platform: item.platform ? formatEnumLabel(item.platform) : "",
    date: readHiddenTag(item.tags ?? [], HIDDEN_DATE_TAG) || formatMonthYear(item.publishedAt),
    url: item.mediaUrl,
    brand: item.brandName ?? "",
    thumbnailUrl: item.thumbnailUrl ?? "",
    likesCount: item.likes ? formatCompactNumber(item.likes) : "",
    commentsCount: item.comments ? formatCompactNumber(item.comments) : "",
  }));

  return {
    hero,
    context,
    services: mapCreatorServices(options.services ?? creator.servicePackages ?? []),
    proofItems,
    careerEntries,
    credentials,
    portfolioItems,
    skills: skills.map((name) => ({ name, count: 1 })),
    achievements: mapCreatorAchievements(options.achievements ?? []),
  };
}

export function toCreatorServicePackagePayload(
  data: ServicePackageEntry,
  sortOrder = 0,
): CreateServicePackagePayload {
  return {
    name: data.name.trim(),
    duration: data.duration.trim(),
    price: data.price.trim(),
    features: cleanStringArray(data.features),
    iconKey: trimOptional(data.iconKey),
    sortOrder,
  };
}

export function toCreatorHeroPayload(data: HeroSectionData): UpdateCreatorHeroPayload {
  const location = splitLocation(data.location);

  return {
    coverImageUrl: trimOptional(data.coverUrl),
    avatarUrl: trimOptional(data.avatarUrl),
    headline: trimOptional(data.headline),
    tagline: trimOptional(data.tagline),
    bio: trimOptional(data.bio),
    city: location.city,
    state: location.state,
    country: location.country,
    languages: cleanStringArray(data.languages),
    availabilityStatus: uiAvailabilityToCreatorMap[data.availability],
    availabilityNote: trimOptional(data.availabilityNote),
    isOpenToWork: data.availability !== "unavailable",
    trustChips: cleanStringArray(data.trustChips),
    careerTier: uiTierToCreatorMap[data.tier],
  };
}

export function toCreatorContextPayload(data: ContextSectionData): UpdateCreatorContextPayload {
  return {
    niches: coerceEnumArray(data.niches, CONTENT_CATEGORIES) as CreatorContentCategory[],
    contentTypes: coerceEnumArray(data.formats, MEDIA_TYPES) as CreatorMediaType[],
    workStyle: trimOptional(data.workStyle),
    preferredDuration: trimOptional(data.preferredDuration),
    exclusivityNote: trimOptional(data.exclusivity),
    minRate: parseNumber(data.rateMin),
    maxRate: parseNumber(data.rateMax),
    currency: trimOptional(data.currency),
  };
}

export function toWorkHighlightPayload(
  item: ProofItem,
  sortOrder: number,
): CreateWorkHighlightPayload {
  return {
    title: ensureRequired(item.title, "Proof title"),
    client: trimOptional(item.client),
    platform: trimOptional(item.platform),
    summary: item.summary,
    result: trimOptional(item.result),
    coverUrl: trimOptional(item.coverUrl) ?? null,
    tags: cleanStringArray(item.tags),
    sortOrder,
  };
}

export function toCreatorPortfolioPayload(
  item: PortfolioEntry,
  existing?: CreatorPortfolioItem,
): CreatePortfolioItemPayload {
  const displayDate = item.date.trim();
  const baseTags = existing?.tags ? stripHiddenTags(existing.tags) : [];
  const tags = addHiddenTag(cleanStringArray(baseTags), HIDDEN_DATE_TAG, displayDate);

  return {
    title: ensureRequired(item.title, "Portfolio title"),
    description: undefined,
    mediaType: portfolioTypeToCreatorMediaType(item.type),
    mediaUrl: resolvePortfolioMediaUrl(item.url, item.thumbnailUrl, existing?.mediaUrl),
    thumbnailUrl: trimOptional(item.thumbnailUrl),
    platform: coerceEnumValue(item.platform, PLATFORM_TYPES) as CreatorPlatformType | undefined,
    brandName: trimOptional(item.brand),
    publishedAt: parseFlexibleDate(displayDate),
    likes: parseNumber(item.likesCount),
    comments: parseNumber(item.commentsCount),
    isFeatured: false,
    tags,
  };
}

export function toCreatorCareerPayload(item: CareerEntry): CreateCareerPayload {
  const range = parseDateRange(item.dateRange);

  return {
    title: ensureRequired(item.title, "Career title"),
    organizationName: ensureRequired(item.organization, "Organization"),
    description: trimOptional(item.description),
    isCurrentRole: range.isCurrentRole,
    startDate:
      range.startDate ??
      new Date().toISOString().slice(0, 10),
    endDate: range.endDate,
    location: trimOptional(item.location),
  };
}

export function toCreatorEducationPayload(item: CredentialEntry): CreateEducationPayload {
  const years = item.date
    .split(/\s*[–—-]\s*/)
    .map((part) => part.trim())
    .filter(Boolean);
  const startYear = years[0] ? Number.parseInt(years[0], 10) : undefined;
  const endYear = years[1]
    ? Number.parseInt(years[1], 10)
    : years[0] && /^\d{4}$/.test(years[0])
      ? Number.parseInt(years[0], 10)
      : undefined;

  return {
    institution: ensureRequired(item.institution, "Institution"),
    degree: trimOptional(item.title),
    startYear: Number.isFinite(startYear) ? startYear : undefined,
    endYear: Number.isFinite(endYear) ? endYear : undefined,
  };
}

export function toCreatorCertificationPayload(
  item: CredentialEntry,
): CreateCertificationPayload {
  return {
    name: ensureRequired(item.title, "Certification title"),
    issuer: ensureRequired(item.institution, "Issuer"),
    issueDate: parseFlexibleDate(item.date),
    credentialUrl: trimOptional(item.credentialUrl),
  };
}

export function mapBrandProfileToProfileNewData(profile: BrandProfileFull): BrandProfileData {
  const hero: BrandHeroData = {
    coverUrl: profile.coverImageUrl ?? "",
    logoUrl: profile.logoUrl ?? "",
    companyName: profile.companyName,
    industry: (profile.industry ?? []).map(formatEnumLabel),
    tagline: profile.tagline ?? "",
    description: profile.description ?? "",
    headquarters: profile.headquarters ?? "",
    foundedYear: formatYear(profile.foundedYear),
    companySize: profile.companySize ?? "",
    websiteUrl: profile.websiteUrl ?? "",
    trustChips: profile.trustChips ?? [],
    partnershipStatus: profile.partnershipStatus
      ? partnershipToUiMap[profile.partnershipStatus]
      : "open",
    partnershipNote: profile.partnershipNote ?? "",
  };

  const context: BrandContextData = {
    avgBudget: profile.avgCampaignBudget ? String(profile.avgCampaignBudget) : "",
    currency: profile.currency ?? "USD",
    paymentMethod: profile.preferredPaymentMethod
      ? formatEnumLabel(profile.preferredPaymentMethod)
      : "",
    operatingIn: profile.operatingIn ?? [],
    targetNiches: (profile.targetNiches ?? []).map(formatEnumLabel),
    preferredPlatforms: (profile.preferredPlatforms ?? []).map(formatEnumLabel),
    preferredCreatorTiers: (profile.preferredCreatorTiers ?? []).map(formatEnumLabel),
    targetAudienceMarkets: profile.targetAudienceCountries ?? [],
  };

  const campaignShowcases = profile.campaignShowcase ?? profile.campaignShowcases ?? [];
  const campaigns: BrandCampaignEntry[] = campaignShowcases.map((item) => ({
    id: item.id,
    year: item.year,
    title: item.title,
    outcome: toBrandCampaignOutcome(item.outcome),
    body: item.body,
    chips: item.chips ?? [],
  }));

  const socialLinks: BrandSocialLink[] = (profile.socialLinks ?? []).map((item) => ({
    id: item.id,
    platform: item.platform,
    url: item.url,
    contentLabel: item.contentLabel ?? "",
  }));

  return {
    hero,
    context,
    campaigns,
    socialLinks,
  };
}

export function toBrandHeroPayload(data: BrandHeroData): UpdateBrandHeroPayload {
  return {
    coverImageUrl: trimOptional(data.coverUrl),
    logoUrl: trimOptional(data.logoUrl),
    companyName: ensureRequired(data.companyName, "Company name"),
    industry: coerceEnumArray(data.industry, CONTENT_CATEGORIES),
    tagline: trimOptional(data.tagline),
    description: trimOptional(data.description),
    headquarters: trimOptional(data.headquarters),
    foundedYear: parseNumber(data.foundedYear),
    companySize: trimOptional(data.companySize),
    websiteUrl: trimOptional(data.websiteUrl),
    trustChips: cleanStringArray(data.trustChips),
    partnershipStatus: uiToPartnershipMap[data.partnershipStatus],
    partnershipNote: trimOptional(data.partnershipNote),
  };
}

export function toBrandContextPayload(data: BrandContextData): UpdateBrandContextPayload {
  return {
    avgCampaignBudget: parseNumber(data.avgBudget),
    currency: trimOptional(data.currency),
    preferredPaymentMethod: coerceEnumValue(data.paymentMethod, PAYMENT_METHODS),
    operatingIn: cleanStringArray(data.operatingIn),
    targetNiches: coerceEnumArray(data.targetNiches, CONTENT_CATEGORIES),
    preferredPlatforms: coerceEnumArray(data.preferredPlatforms, PLATFORM_TYPES),
    preferredCreatorTiers: coerceEnumArray(data.preferredCreatorTiers, CREATOR_TIERS),
    targetAudienceCountries: cleanStringArray(data.targetAudienceMarkets),
  };
}

export function toBrandCampaignPayload(
  item: BrandCampaignEntry,
  sortOrder: number,
): CreateBrandCampaignPayload {
  return {
    year: ensureRequired(item.year, "Campaign year"),
    title: ensureRequired(item.title, "Campaign title"),
    outcome: ensureRequired(item.outcome, "Campaign outcome"),
    body: ensureRequired(item.body, "Campaign summary"),
    chips: cleanStringArray(item.chips),
    sortOrder,
  };
}

export function toBrandSocialLinkPayload(
  item: BrandSocialLink,
  sortOrder: number,
): CreateBrandSocialLinkPayload {
  return {
    platform: ensureRequired(item.platform, "Platform"),
    url: ensureRequired(item.url, "URL"),
    contentLabel: trimOptional(item.contentLabel),
    sortOrder,
  };
}

export function mapAgencyProfileToProfileNewData(
  profile: AgencyProfileFull,
): AgencyProfileData {
  const hero: AgencyHeroData = {
    coverUrl: profile.coverImageUrl ?? "",
    logoUrl: profile.logoUrl ?? "",
    agencyName: profile.agencyName,
    specializations: (profile.specializations ?? []).map(formatEnumLabel),
    tagline: profile.tagline ?? "",
    description: profile.description ?? "",
    location: formatLocation(profile.city, undefined, profile.country),
    foundedYear: formatYear(profile.foundedYear),
    teamSize: profile.teamSize ?? "",
    websiteUrl: profile.websiteUrl ?? "",
    trustChips: profile.trustChips ?? [],
    partnershipStatus: profile.partnershipStatus
      ? partnershipToUiMap[profile.partnershipStatus]
      : "open",
    partnershipNote: profile.partnershipNote ?? "",
  };

  const context: AgencyContextData = {
    serviceAreas: profile.serviceAreas ?? [],
    creatorNetworkSize: profile.creatorNetworkSize ?? "",
    managedPlatforms: (profile.managedPlatforms ?? []).map(formatEnumLabel),
    industryFocus: (profile.industryFocus ?? []).map(formatEnumLabel),
    engagementTypes: profile.engagementTypes ?? [],
    websiteUrl: profile.websiteUrl ?? "",
  };

  const services: AgencyServiceEntry[] = (profile.serviceOfferings ?? []).map((item) => ({
    id: item.id,
    name: item.name,
    category: item.category,
    description: item.description ?? "",
    deliverable: item.deliverable ?? "",
    tags: item.tags ?? [],
  }));

  const clientShowcases = profile.clientShowcase ?? profile.clientShowcases ?? [];
  const clients: AgencyClientEntry[] = clientShowcases.map((item) => ({
    id: item.id,
    name: item.name,
    industry: item.industry ?? "",
    engagementType: item.engagementType ?? "",
    outcome: item.outcome ?? "",
    year: item.year ?? "",
  }));

  return {
    hero,
    context,
    services,
    clients,
  };
}

export function toAgencyHeroPayload(data: AgencyHeroData): UpdateAgencyHeroPayload {
  const location = splitLocation(data.location);

  return {
    coverImageUrl: trimOptional(data.coverUrl),
    logoUrl: trimOptional(data.logoUrl),
    agencyName: ensureRequired(data.agencyName, "Agency name"),
    specializations: coerceEnumArray(data.specializations, CONTENT_CATEGORIES),
    tagline: trimOptional(data.tagline),
    description: trimOptional(data.description),
    country: location.country,
    city: location.city,
    foundedYear: parseNumber(data.foundedYear),
    teamSize: trimOptional(data.teamSize),
    websiteUrl: trimOptional(data.websiteUrl),
    trustChips: cleanStringArray(data.trustChips),
    partnershipStatus: uiToPartnershipMap[data.partnershipStatus],
    partnershipNote: trimOptional(data.partnershipNote),
  };
}

export function toAgencyContextPayload(data: AgencyContextData): UpdateAgencyContextPayload {
  return {
    serviceAreas: cleanStringArray(data.serviceAreas),
    creatorNetworkSize: trimOptional(data.creatorNetworkSize),
    managedPlatforms: coerceEnumArray(data.managedPlatforms, PLATFORM_TYPES),
    industryFocus: coerceEnumArray(data.industryFocus, CONTENT_CATEGORIES),
    engagementTypes: cleanStringArray(data.engagementTypes),
    websiteUrl: trimOptional(data.websiteUrl),
  };
}

export function toAgencyServicePayload(
  item: AgencyServiceEntry,
  sortOrder: number,
): CreateAgencyServicePayload {
  return {
    name: ensureRequired(item.name, "Service name"),
    category: ensureRequired(item.category, "Service category"),
    description: trimOptional(item.description),
    deliverable: trimOptional(item.deliverable),
    tags: cleanStringArray(item.tags),
    sortOrder,
  };
}

export function toAgencyClientPayload(
  item: AgencyClientEntry,
  sortOrder: number,
): CreateAgencyClientPayload {
  return {
    name: ensureRequired(item.name, "Client name"),
    industry: trimOptional(item.industry),
    engagementType: trimOptional(item.engagementType),
    outcome: trimOptional(item.outcome),
    year: trimOptional(item.year),
    sortOrder,
  };
}
