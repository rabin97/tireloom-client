import { formatEnumLabel } from "@/features/auth/utils";
import { buildInboxRecipientHref } from "@/features/profile/profile-routing";
import type {
  ProfileAction,
  ProfileActivityItem,
  ProfileApiResponse,
  ProfileCollaborationItem,
  ProfileCredentialItem,
  ProfileExperienceItem,
  ProfileLink,
  ProfileMediaItem,
  ProfilePermissionContext,
  ProfileStat,
  ProfileSummaryApiResponse,
  ProfileTab,
  ProfileViewModel,
  UnifiedProfileType,
} from "@/features/profile-unified/types";

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function asString(value: unknown) {
  if (typeof value === "string") {
    return value.trim();
  }

  if (typeof value === "number" && Number.isFinite(value)) {
    return String(value);
  }

  if (typeof value === "bigint") {
    return value.toString();
  }

  return "";
}

function asNumber(value: unknown) {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }

  if (typeof value === "bigint") {
    return Number(value);
  }

  if (typeof value === "string") {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }

  return null;
}

function asBoolean(value: unknown) {
  return typeof value === "boolean" ? value : false;
}

function asStringArray(value: unknown) {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.map(asString).filter(Boolean);
}

function asRecordArray(value: unknown) {
  return Array.isArray(value) ? value.filter(isRecord) : [];
}

function firstString(...values: unknown[]) {
  for (const value of values) {
    const resolved = asString(value);
    if (resolved) {
      return resolved;
    }
  }

  return "";
}

function compact(values: string[]) {
  return values.map((value) => value.trim()).filter(Boolean);
}

function formatLocation(...values: unknown[]) {
  return compact(values.map(asString)).join(", ");
}

function formatCompactNumber(value: unknown) {
  const number = asNumber(value);

  if (number === null) {
    return "";
  }

  return new Intl.NumberFormat("en", {
    notation: Math.abs(number) >= 1000 ? "compact" : "standard",
    maximumFractionDigits: Math.abs(number) >= 1000 ? 1 : 0,
  }).format(number);
}

function formatPercent(value: unknown) {
  const number = asNumber(value);

  if (number === null) {
    return "";
  }

  return `${new Intl.NumberFormat("en", {
    maximumFractionDigits: number >= 10 ? 0 : 1,
  }).format(number)}%`;
}

function formatCurrency(value: unknown, currency: unknown) {
  const number = asNumber(value);
  const currencyCode = asString(currency) || "USD";

  if (number === null) {
    return "";
  }

  return new Intl.NumberFormat("en", {
    currency: currencyCode,
    maximumFractionDigits: 0,
    style: "currency",
  }).format(number);
}

function formatDate(value: unknown) {
  const raw = asString(value);

  if (!raw) {
    return "";
  }

  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) {
    return raw;
  }

  return new Intl.DateTimeFormat("en", {
    month: "short",
    year: "numeric",
  }).format(parsed);
}

function formatYear(value: unknown) {
  const number = asNumber(value);
  return number ? String(number) : "";
}

function normalizeExternalHref(value: unknown) {
  const url = asString(value);

  if (!url) {
    return "";
  }

  if (/^https?:\/\//i.test(url)) {
    return url;
  }

  return `https://${url}`;
}

function userDisplayName(user: ProfileApiResponse["user"]) {
  return (
    compact([user.firstName, user.lastName]).join(" ") ||
    `@${user.username}`
  );
}

function profileEditorHref(username: string, section: string) {
  return `/profile-new?section=${encodeURIComponent(section)}&from=${encodeURIComponent(`/p/${username}`)}`;
}

function createOwnerActions(username: string): ProfileAction[] {
  return [
    {
      id: "edit-profile",
      label: "Edit profile",
      href: profileEditorHref(username, "hero"),
      tone: "primary",
    },
    {
      id: "add-section",
      label: "Add section",
      href: profileEditorHref(username, "sections"),
      tone: "secondary",
    },
    {
      id: "analytics",
      label: "Analytics",
      href: "/profile/connections",
      tone: "ghost",
    },
    {
      id: "settings",
      label: "Settings",
      href: "/profile",
      tone: "ghost",
    },
  ];
}

function createPublicActions(
  username: string,
  ownerUserId: string,
  viewerContext: ProfileApiResponse["viewerContext"],
): ProfileAction[] {
  return [
    {
      id: "message",
      label: "Message",
      href: buildInboxRecipientHref(username, ownerUserId),
      tone: "primary",
    },
    {
      id: "follow",
      label: viewerContext.isFollowing ? "Following" : "Follow",
      href: `/p/${encodeURIComponent(username)}?action=follow`,
      tone: "secondary",
    },
    {
      id: "save",
      label: viewerContext.isSaved ? "Saved" : "Save",
      href: `/p/${encodeURIComponent(username)}?action=save`,
      tone: "ghost",
    },
  ];
}

function publicStat(
  id: string,
  label: string,
  value: string,
  hint?: string,
): ProfileStat | null {
  if (!value) {
    return null;
  }

  return { id, label, value, hint, visibility: "public" };
}

function ownerStat(
  id: string,
  label: string,
  value: string,
  hint?: string,
): ProfileStat | null {
  if (!value) {
    return null;
  }

  return { id, label, value, hint, visibility: "owner" };
}

function buildTabs(view: Omit<ProfileViewModel, "tabs">): ProfileTab[] {
  const tabs: ProfileTab[] = [
    { id: "top", label: "Top" },
    { id: "about", label: "About" },
  ];

  if (view.stats.length) {
    tabs.push({ id: "stats", label: "Stats" });
  }

  if (
    view.featured.length ||
    view.collaborations.length ||
    view.brand?.campaigns.length ||
    view.agency?.services.length
  ) {
    tabs.push({ id: "featured", label: "Featured" });
  }

  if (view.activity.length) {
    tabs.push({ id: "activity", label: "Activity" });
  }

  if (view.experience.length || view.credentials.length) {
    tabs.push({ id: "experience", label: "Experience" });
  }

  return tabs;
}

function visibleStats(
  stats: Array<ProfileStat | null>,
  permissions: ProfilePermissionContext,
) {
  return stats.filter((stat): stat is ProfileStat => {
    if (!stat) {
      return false;
    }

    return stat.visibility === "public" || permissions.canViewOwnerAnalytics;
  });
}

function profileMode(permissions: ProfilePermissionContext) {
  return permissions.isOwnProfile ? "self" : "public";
}

function createBaseView(
  response: ProfileApiResponse,
  permissions: ProfilePermissionContext,
): Pick<
  ProfileViewModel,
  | "profileType"
  | "mode"
  | "ownerUserId"
  | "permissions"
  | "viewerContext"
  | "primaryActions"
  | "ownerActions"
> {
  const username = response.user.username;

  return {
    profileType: response.profileType,
    mode: profileMode(permissions),
    ownerUserId: response.user.id,
    permissions,
    viewerContext: response.viewerContext,
    primaryActions: permissions.isOwnProfile
      ? createOwnerActions(username).slice(0, 2)
      : createPublicActions(username, response.user.id, response.viewerContext),
    ownerActions: permissions.isOwnProfile ? createOwnerActions(username) : [],
  };
}

function socialProfileLinks(profile: UnknownRecord): ProfileLink[] {
  return asRecordArray(profile.socialProfiles).map((item) => {
    const platform = item.platform ? formatEnumLabel(asString(item.platform)) : "Social";
    const handle = firstString(item.handle, item.profileUrl);

    return {
      id: firstString(item.id, `${platform}-${handle}`),
      label: handle ? `${platform} · ${handle}` : platform,
      href: normalizeExternalHref(item.profileUrl),
      meta: [
        formatCompactNumber(item.followersCount)
          ? `${formatCompactNumber(item.followersCount)} followers`
          : "",
        formatPercent(item.engagementRate)
          ? `${formatPercent(item.engagementRate)} engagement`
          : "",
      ]
        .filter(Boolean)
        .join(" · "),
    };
  });
}

function brandSocialLinks(profile: UnknownRecord): ProfileLink[] {
  const explicitLinks = asRecordArray(profile.socialLinks).map((item) => ({
    id: firstString(item.id, item.url),
    label: firstString(item.platform, item.contentLabel, "Social link"),
    href: normalizeExternalHref(item.url),
    meta: asString(item.contentLabel),
  }));

  const legacyLinks: ProfileLink[] = [
    ["instagramUrl", "Instagram"],
    ["youtubeUrl", "YouTube"],
    ["twitterUrl", "Twitter / X"],
    ["linkedinUrl", "LinkedIn"],
    ["facebookUrl", "Facebook"],
  ]
    .map(([key, label]) => ({
      id: key,
      label,
      href: normalizeExternalHref(profile[key]),
    }))
    .filter((item) => item.href);

  return [...explicitLinks, ...legacyLinks];
}

function websiteLink(profile: UnknownRecord, label = "Website") {
  const href = normalizeExternalHref(profile.websiteUrl);

  return href
    ? [
        {
          id: "website",
          label,
          href,
        },
      ]
    : [];
}

function mediaItems(profile: UnknownRecord) {
  return asRecordArray(profile.portfolioItems).map<ProfileMediaItem>((item) => {
    const tags = asStringArray(item.tags);
    const platform = item.platform ? formatEnumLabel(asString(item.platform)) : "";
    const publishedAt = formatDate(item.publishedAt);
    const meta = compact([
      platform,
      publishedAt,
      formatCompactNumber(item.views)
        ? `${formatCompactNumber(item.views)} views`
        : "",
      formatPercent(item.engagementRate)
        ? `${formatPercent(item.engagementRate)} engagement`
        : "",
    ]).join(" · ");

    return {
      id: firstString(item.id, item.title),
      title: firstString(item.title, "Untitled work"),
      description: asString(item.description),
      imageUrl: firstString(item.thumbnailUrl, item.mediaUrl),
      href: normalizeExternalHref(item.mediaUrl),
      meta,
      tags,
      featured: asBoolean(item.isFeatured),
    };
  });
}

function creatorExperience(profile: UnknownRecord): ProfileExperienceItem[] {
  return asRecordArray(profile.careerExperiences).map((item) => ({
    id: firstString(item.id, item.title),
    title: firstString(item.title, "Role"),
    organization: asString(item.organizationName),
    description: asString(item.description),
    period: compact([
      formatDate(item.startDate),
      asBoolean(item.isCurrentRole) ? "Present" : formatDate(item.endDate),
    ]).join(" - "),
    location: asString(item.location),
  }));
}

function creatorCredentials(profile: UnknownRecord): ProfileCredentialItem[] {
  const educations = asRecordArray(profile.educations).map((item) => ({
    id: firstString(item.id, item.institution),
    title:
      compact([asString(item.degree), asString(item.field)]).join(" · ") ||
      "Education",
    issuer: asString(item.institution),
    period: compact([formatYear(item.startYear), formatYear(item.endYear)]).join(
      " - ",
    ),
    href: "",
  }));
  const certifications = asRecordArray(profile.certifications).map((item) => ({
    id: firstString(item.id, item.name),
    title: firstString(item.name, "Certification"),
    issuer: asString(item.issuer),
    period: compact([formatDate(item.issueDate), formatDate(item.expiryDate)]).join(
      " - ",
    ),
    href: normalizeExternalHref(item.credentialUrl),
  }));

  return [...educations, ...certifications];
}

function creatorAchievements(profile: UnknownRecord): ProfileCollaborationItem[] {
  const badges = asRecordArray(profile.badges).map((item) => {
    const badgeDefinition = isRecord(item.badgeDefinition)
      ? item.badgeDefinition
      : {};

    return {
      id: firstString(item.id, badgeDefinition.name),
      title: firstString(badgeDefinition.name, "Achievement"),
      description: asString(badgeDefinition.description),
      meta: firstString(badgeDefinition.category, "Badge"),
      tags: [asString(badgeDefinition.code)].filter(Boolean),
    };
  });
  const endorsements = asRecordArray(profile.endorsementsReceived).map((item) => {
    const giver = isRecord(item.giver) ? item.giver : {};
    const giverName =
      compact([asString(giver.firstName), asString(giver.lastName)]).join(" ") ||
      asString(giver.username);

    return {
      id: firstString(item.id, giverName),
      title: giverName ? `Endorsed by ${giverName}` : "Endorsement",
      description: firstString(item.message, item.note),
      meta: "Accepted endorsement",
      tags: [],
    };
  });

  return [...badges, ...endorsements];
}

function creatorOnboardingPrompts(profile: UnknownRecord, response: ProfileApiResponse) {
  const prompts: string[] = [];
  const portfolio = asRecordArray(profile.portfolioItems);
  const socialProfiles = asRecordArray(profile.socialProfiles);

  if (!response.user.avatarUrl) {
    prompts.push("Add a profile photo.");
  }
  if (!firstString(profile.coverImageUrl, response.user.coverImageUrl)) {
    prompts.push("Add a cover image.");
  }
  if (!asString(profile.bio)) {
    prompts.push("Write an about section.");
  }
  if (!socialProfiles.length) {
    prompts.push("Connect a verified social account.");
  }
  if (!portfolio.length) {
    prompts.push("Feature campaign proof or portfolio work.");
  }
  if ((asNumber(profile.profileScore) ?? 100) < 80) {
    prompts.push("Raise profile readiness above 80%.");
  }

  return prompts;
}

function buildCreatorView(
  response: ProfileApiResponse,
  permissions: ProfilePermissionContext,
): ProfileViewModel {
  const profile: UnknownRecord = response.profile ?? {};
  const displayName = userDisplayName(response.user);
  const username = response.user.username;
  const allMedia = mediaItems(profile);
  const featured = allMedia.filter((item) => item.featured);
  const activity = allMedia.slice(0, 4).map<ProfileActivityItem>((item) => ({
    id: item.id,
    title: item.title,
    body: item.description || item.meta,
    meta: item.meta || "Portfolio activity",
  }));
  const totalFollowers = formatCompactNumber(profile.totalFollowers);
  const rateRange = compact([
    formatCurrency(profile.minRate, profile.currency),
    formatCurrency(profile.maxRate, profile.currency),
  ]).join(" - ");

  const viewWithoutTabs = {
    ...createBaseView(response, permissions),
    hero: {
      profileType: response.profileType,
      displayName,
      username,
      headline: firstString(profile.headline, displayName),
      tagline:
        firstString(
          profile.tagline,
          asString(profile.primaryPlatform)
            ? formatEnumLabel(asString(profile.primaryPlatform))
            : "",
        ) ||
        asStringArray(profile.niches).map(formatEnumLabel).slice(0, 3).join(" · "),
      description: asString(profile.bio),
      avatarUrl: asString(response.user.avatarUrl),
      coverImageUrl: firstString(profile.coverImageUrl, response.user.coverImageUrl),
      location: formatLocation(profile.city, profile.state, profile.country),
      websiteUrl: "",
      verified: Boolean(response.user.isVerified),
      availabilityLabel:
        profile.availabilityStatus
          ? formatEnumLabel(asString(profile.availabilityStatus))
          : asBoolean(profile.isOpenToWork)
            ? "Open to work"
            : "Selective",
      trustChips: compact([
        ...asStringArray(profile.trustChips),
        asString(profile.careerTier)
          ? `${formatEnumLabel(asString(profile.careerTier))} creator`
          : "",
      ]).slice(0, 8),
    },
    onboardingPrompts: permissions.isOwnProfile
      ? creatorOnboardingPrompts(profile, response)
      : [],
    about: {
      title: "About",
      body: asString(profile.bio),
      chips: [
        ...asStringArray(profile.niches).map(formatEnumLabel),
        ...asStringArray(profile.contentTypes).map(formatEnumLabel),
        ...asStringArray(profile.skills),
      ].slice(0, 16),
      details: visibleStats(
        [
          publicStat("languages", "Languages", asStringArray(profile.languages).join(", ")),
          publicStat(
            "primary-platform",
            "Primary platform",
            profile.primaryPlatform ? formatEnumLabel(asString(profile.primaryPlatform)) : "",
          ),
          publicStat("rate", "Rate range", rateRange),
          publicStat("work-style", "Work style", asString(profile.workStyle)),
        ],
        permissions,
      ),
    },
    stats: visibleStats(
      [
        publicStat("followers", "Followers", totalFollowers),
        publicStat(
          "engagement",
          "Avg engagement",
          formatPercent(profile.avgEngagementRate),
        ),
        publicStat(
          "campaigns",
          "Completed campaigns",
          formatCompactNumber(profile.completedCampaigns),
        ),
        publicStat(
          "rating",
          "Rating",
          asNumber(profile.avgRating)?.toFixed(1) ?? "",
          formatCompactNumber(profile.reviewCount)
            ? `${formatCompactNumber(profile.reviewCount)} reviews`
            : undefined,
        ),
        publicStat("response", "Response rate", formatPercent(profile.responseRate)),
        ownerStat("score", "Profile readiness", formatPercent(profile.profileScore)),
        ownerStat(
          "media-kit-views",
          "Media kit views",
          isRecord(profile.mediaKit)
            ? formatCompactNumber(profile.mediaKit.viewCount)
            : "",
        ),
      ],
      permissions,
    ),
    links: socialProfileLinks(profile),
    featured,
    activity,
    experience: creatorExperience(profile),
    credentials: creatorCredentials(profile),
    collaborations: creatorAchievements(profile),
  } satisfies Omit<ProfileViewModel, "tabs">;

  return {
    ...viewWithoutTabs,
    tabs: buildTabs(viewWithoutTabs),
  };
}

function brandOnboardingPrompts(profile: UnknownRecord, response: ProfileApiResponse) {
  const prompts: string[] = [];

  if (!firstString(profile.logoUrl, response.user.avatarUrl)) {
    prompts.push("Add a brand logo.");
  }
  if (!firstString(profile.coverImageUrl, response.user.coverImageUrl)) {
    prompts.push("Add a cover image.");
  }
  if (!asString(profile.description)) {
    prompts.push("Write a company overview.");
  }
  if (!asRecordArray(profile.campaignShowcase).length) {
    prompts.push("Add campaign proof.");
  }
  if (!brandSocialLinks(profile).length) {
    prompts.push("Add public brand links.");
  }

  return prompts;
}

function brandCampaigns(profile: UnknownRecord): ProfileCollaborationItem[] {
  return asRecordArray(profile.campaignShowcase).map((item) => ({
    id: firstString(item.id, item.title),
    title: firstString(item.title, "Campaign"),
    description: asString(item.body),
    meta: compact([asString(item.year), asString(item.outcome)]).join(" · "),
    tags: asStringArray(item.chips),
  }));
}

function buildBrandView(
  response: ProfileApiResponse,
  permissions: ProfilePermissionContext,
): ProfileViewModel {
  const profile: UnknownRecord = response.profile ?? {};
  const username = response.user.username;
  const displayName = firstString(profile.companyName, userDisplayName(response.user));
  const links = [...websiteLink(profile), ...brandSocialLinks(profile)];
  const campaigns = brandCampaigns(profile);

  const viewWithoutTabs = {
    ...createBaseView(response, permissions),
    hero: {
      profileType: response.profileType,
      displayName,
      username,
      headline: displayName,
      tagline:
        firstString(profile.tagline) ||
        asStringArray(profile.industry).map(formatEnumLabel).slice(0, 3).join(" · "),
      description: asString(profile.description),
      avatarUrl: firstString(profile.logoUrl, response.user.avatarUrl),
      coverImageUrl: firstString(profile.coverImageUrl, response.user.coverImageUrl),
      location: formatLocation(profile.headquarters, profile.country),
      websiteUrl: normalizeExternalHref(profile.websiteUrl),
      verified:
        Boolean(response.user.isVerified) ||
        asString(profile.verificationStatus) === "VERIFIED",
      availabilityLabel: profile.partnershipStatus
        ? formatEnumLabel(asString(profile.partnershipStatus))
        : "Partnership profile",
      trustChips: compact([
        ...asStringArray(profile.trustChips),
        ...asStringArray(profile.industry).map(formatEnumLabel),
      ]).slice(0, 8),
    },
    onboardingPrompts: permissions.isOwnProfile
      ? brandOnboardingPrompts(profile, response)
      : [],
    about: {
      title: "Company",
      body: asString(profile.description),
      chips: [
        ...asStringArray(profile.industry).map(formatEnumLabel),
        ...asStringArray(profile.operatingIn),
        ...asStringArray(profile.targetNiches).map(formatEnumLabel),
      ].slice(0, 16),
      details: visibleStats(
        [
          publicStat("company-size", "Company size", asString(profile.companySize)),
          publicStat("founded", "Founded", formatYear(profile.foundedYear)),
          publicStat("headquarters", "Headquarters", asString(profile.headquarters)),
          publicStat("operating-in", "Operating in", asStringArray(profile.operatingIn).join(", ")),
        ],
        permissions,
      ),
    },
    stats: visibleStats(
      [
        publicStat("total-campaigns", "Campaigns", formatCompactNumber(profile.totalCampaigns)),
        publicStat("active-campaigns", "Active", formatCompactNumber(profile.activeCampaigns)),
        publicStat("completed-campaigns", "Completed", formatCompactNumber(profile.completedCampaigns)),
        publicStat(
          "rating",
          "Rating",
          asNumber(profile.avgRating)?.toFixed(1) ?? "",
          formatCompactNumber(profile.reviewCount)
            ? `${formatCompactNumber(profile.reviewCount)} reviews`
            : undefined,
        ),
        ownerStat("total-spend", "Total spend", formatCurrency(profile.totalSpend, profile.currency)),
      ],
      permissions,
    ),
    links,
    featured: [],
    activity: campaigns.slice(0, 3).map((item) => ({
      id: item.id,
      title: item.title,
      body: item.description,
      meta: item.meta || "Campaign showcase",
    })),
    experience: [],
    credentials: [],
    collaborations: campaigns,
    brand: {
      campaignPreferences: visibleStats(
        [
          publicStat("avg-budget", "Average budget", formatCurrency(profile.avgCampaignBudget, profile.currency)),
          publicStat("payment", "Payment method", profile.preferredPaymentMethod ? formatEnumLabel(asString(profile.preferredPaymentMethod)) : ""),
          publicStat("target-niches", "Target niches", asStringArray(profile.targetNiches).map(formatEnumLabel).join(", ")),
          publicStat("platforms", "Preferred platforms", asStringArray(profile.preferredPlatforms).map(formatEnumLabel).join(", ")),
          publicStat("creator-tiers", "Creator tiers", asStringArray(profile.preferredCreatorTiers).map(formatEnumLabel).join(", ")),
          publicStat("audience-markets", "Audience markets", asStringArray(profile.targetAudienceCountries).join(", ")),
        ],
        permissions,
      ),
      socialLinks: brandSocialLinks(profile),
      campaigns,
    },
  } satisfies Omit<ProfileViewModel, "tabs">;

  return {
    ...viewWithoutTabs,
    tabs: buildTabs(viewWithoutTabs),
  };
}

function agencyOnboardingPrompts(profile: UnknownRecord, response: ProfileApiResponse) {
  const prompts: string[] = [];

  if (!firstString(profile.logoUrl, response.user.avatarUrl)) {
    prompts.push("Add an agency logo.");
  }
  if (!firstString(profile.coverImageUrl, response.user.coverImageUrl)) {
    prompts.push("Add a cover image.");
  }
  if (!asString(profile.description)) {
    prompts.push("Write an agency overview.");
  }
  if (!asRecordArray(profile.services).length && !asStringArray(profile.serviceOfferings).length) {
    prompts.push("Add service offerings.");
  }
  if (!asRecordArray(profile.clientShowcase).length) {
    prompts.push("Add client proof.");
  }

  return prompts;
}

function agencyServices(profile: UnknownRecord): ProfileCollaborationItem[] {
  const relationServices = asRecordArray(profile.services).map((item) => ({
    id: firstString(item.id, item.name),
    title: firstString(item.name, "Service"),
    description: firstString(item.description, item.deliverable),
    meta: asString(item.category),
    tags: asStringArray(item.tags),
  }));

  if (relationServices.length) {
    return relationServices;
  }

  return asStringArray(profile.serviceOfferings).map((item) => ({
    id: item,
    title: item,
    description: "",
    meta: "Service",
    tags: [],
  }));
}

function agencyClients(profile: UnknownRecord): ProfileCollaborationItem[] {
  return asRecordArray(profile.clientShowcase).map((item) => ({
    id: firstString(item.id, item.name),
    title: firstString(item.name, "Client"),
    description: asString(item.outcome),
    meta: compact([
      asString(item.year),
      asString(item.industry),
      asString(item.engagementType),
    ]).join(" · "),
    tags: [],
  }));
}

function buildAgencyView(
  response: ProfileApiResponse,
  permissions: ProfilePermissionContext,
): ProfileViewModel {
  const profile: UnknownRecord = response.profile ?? {};
  const username = response.user.username;
  const displayName = firstString(profile.agencyName, userDisplayName(response.user));
  const services = agencyServices(profile);
  const clients = agencyClients(profile);
  const links = websiteLink(profile);

  const viewWithoutTabs = {
    ...createBaseView(response, permissions),
    hero: {
      profileType: response.profileType,
      displayName,
      username,
      headline: displayName,
      tagline:
        firstString(profile.tagline) ||
        asStringArray(profile.specializations).map(formatEnumLabel).slice(0, 3).join(" · "),
      description: asString(profile.description),
      avatarUrl: firstString(profile.logoUrl, response.user.avatarUrl),
      coverImageUrl: firstString(profile.coverImageUrl, response.user.coverImageUrl),
      location: formatLocation(profile.city, profile.country),
      websiteUrl: normalizeExternalHref(profile.websiteUrl),
      verified:
        Boolean(response.user.isVerified) ||
        asString(profile.verificationStatus) === "VERIFIED",
      availabilityLabel: profile.partnershipStatus
        ? formatEnumLabel(asString(profile.partnershipStatus))
        : "Agency profile",
      trustChips: compact([
        ...asStringArray(profile.trustChips),
        ...asStringArray(profile.specializations).map(formatEnumLabel),
      ]).slice(0, 8),
    },
    onboardingPrompts: permissions.isOwnProfile
      ? agencyOnboardingPrompts(profile, response)
      : [],
    about: {
      title: "Agency",
      body: asString(profile.description),
      chips: [
        ...asStringArray(profile.specializations).map(formatEnumLabel),
        ...asStringArray(profile.serviceOfferings),
        ...asStringArray(profile.industryFocus).map(formatEnumLabel),
      ].slice(0, 16),
      details: visibleStats(
        [
          publicStat("team-size", "Team size", asString(profile.teamSize)),
          publicStat("founded", "Founded", formatYear(profile.foundedYear)),
          publicStat("network", "Creator network", asString(profile.creatorNetworkSize)),
          publicStat("service-areas", "Service areas", asStringArray(profile.serviceAreas).join(", ")),
        ],
        permissions,
      ),
    },
    stats: visibleStats(
      [
        publicStat("creators", "Creators", formatCompactNumber(profile.totalCreators)),
        publicStat("brands", "Brands", formatCompactNumber(profile.totalBrands)),
        publicStat("campaigns", "Campaigns", formatCompactNumber(profile.totalCampaigns)),
        publicStat(
          "rating",
          "Rating",
          asNumber(profile.avgRating)?.toFixed(1) ?? "",
          formatCompactNumber(profile.reviewCount)
            ? `${formatCompactNumber(profile.reviewCount)} reviews`
            : undefined,
        ),
      ],
      permissions,
    ),
    links,
    featured: [],
    activity: [...services, ...clients].slice(0, 3).map((item) => ({
      id: item.id,
      title: item.title,
      body: item.description,
      meta: item.meta || "Agency activity",
    })),
    experience: [],
    credentials: [],
    collaborations: clients,
    agency: {
      serviceAreas: asStringArray(profile.serviceAreas),
      services,
      clients,
    },
  } satisfies Omit<ProfileViewModel, "tabs">;

  return {
    ...viewWithoutTabs,
    tabs: buildTabs(viewWithoutTabs),
  };
}

export function buildUnifiedProfileViewModel(
  response: ProfileApiResponse,
  permissions: ProfilePermissionContext,
): ProfileViewModel {
  switch (response.profileType) {
    case "BRAND":
      return buildBrandView(response, permissions);
    case "AGENCY":
      return buildAgencyView(response, permissions);
    case "CREATOR":
    default:
      return buildCreatorView(response, permissions);
  }
}

export function profileTypeLabel(type: UnifiedProfileType) {
  return type.charAt(0) + type.slice(1).toLowerCase();
}

export function buildSummaryMetadata(summary: ProfileSummaryApiResponse) {
  const profile: UnknownRecord = summary.summary ?? {};
  const name =
    summary.profileType === "BRAND"
      ? firstString(profile.companyName, userDisplayName(summary.user))
      : summary.profileType === "AGENCY"
        ? firstString(profile.agencyName, userDisplayName(summary.user))
        : userDisplayName(summary.user);
  const headline =
    summary.profileType === "CREATOR"
      ? firstString(profile.headline, profile.tagline)
      : firstString(profile.tagline, profile.description);
  const description =
    headline ||
    `View ${name}'s ${profileTypeLabel(summary.profileType).toLowerCase()} profile on Tierloom.`;
  const imageUrl = firstString(
    profile.coverImageUrl,
    profile.logoUrl,
    summary.user.coverImageUrl,
    summary.user.avatarUrl,
  );

  return {
    title: `${name} (@${summary.user.username}) | Tierloom`,
    description,
    imageUrl,
  };
}
