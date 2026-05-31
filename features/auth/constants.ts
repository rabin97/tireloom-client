export const API_BASE_URL = "/api/v1";

export const SYSTEM_ROLES = ["CREATOR", "BRAND", "AGENCY"] as const;

export const SIGNUP_ALLOWED_ROLES = ["CREATOR", "BRAND"] as const;
export const SIGNUP_DISABLED_ROLES = ["AGENCY"] as const;
export const SIGNUP_DISABLED_ROLE_MESSAGE =
  "Only creator and brand signups are available right now.";

export function isSignupRoleAllowed(role: string | null | undefined) {
  const normalizedRole = role?.toUpperCase();

  return SIGNUP_ALLOWED_ROLES.some(
    (allowedRole) => allowedRole === normalizedRole,
  );
}

export function isSignupRoleDisabled(role: string | null | undefined) {
  return !isSignupRoleAllowed(role);
}

export const ROLE_OPTIONS = [
  {
    value: "CREATOR" as const,
    label: "Creator",
    shortLabel: "Creator",
    title: "Build a profile that carries trust",
    description:
      "For creators who need a serious professional identity, media kit, verified metrics, and campaign-ready visibility.",
    accent: "from-cyan-100 via-white to-sky-50",
  },
  {
    value: "BRAND" as const,
    label: "Brand",
    shortLabel: "Brand",
    title: "Run creator programs with structure",
    description:
      "For brands that need campaigns, creator targeting, approvals, payments, analytics, and team-ready workspaces.",
    accent: "from-amber-50 via-white to-orange-50",
  },
  {
    value: "AGENCY" as const,
    label: "Agency",
    shortLabel: "Agency",
    title: "Operate both talent and client-side workflows",
    description:
      "For agencies managing creators and brands with shared workspaces, service visibility, and relationship context.",
    accent: "from-fuchsia-50 via-white to-violet-100",
  },
] as const;

export const CONTENT_CATEGORIES = [
  "FASHION",
  "BEAUTY",
  "TECH",
  "GAMING",
  "FOOD",
  "TRAVEL",
  "FITNESS",
  "HEALTH",
  "LIFESTYLE",
  "FINANCE",
  "EDUCATION",
  "PARENTING",
  "PETS",
  "SPORTS",
  "MUSIC",
  "ART",
  "COMEDY",
  "NEWS",
  "POLITICS",
  "SUSTAINABILITY",
  "AUTOMOTIVE",
  "REAL_ESTATE",
  "CRYPTO",
  "DIY",
  "BUSINESS",
  "SAAS",
  "STARTUP",
  "RETAIL",
  "FMCG",
  "HOSPITALITY",
  "HEALTHCARE",
  "E_COMMERCE",
  "AGRITECH",
  "EDTECH",
  "FINTECH",
  "LOGISTICS",
  "MANUFACTURING",
  "MEDIA",
  "ENTERTAINMENT",
  "TELECOM",
  "OTHER",
] as const;

export const EXTENDED_INDUSTRIES = [
  ...CONTENT_CATEGORIES,
  "AEROSPACE",
  "AGRICULTURE",
  "BIOTECHNOLOGY",
  "CHEMICALS",
  "CONSTRUCTION",
  "ENERGY",
  "ENVIRONMENTAL",
  "LEGAL",
  "MINING",
  "PHARMACEUTICALS",
  "SOFTWARE",
  "INSURANCE",
  "MARKETING",
  "CONSULTING",
  "RECRUITING",
  "NON_PROFIT",
  "GOVERNMENT",
  "AVIATION",
] as const;

export const MEDIA_TYPES = [
  "IMAGE",
  "VIDEO",
  "REEL",
  "STORY",
  "PODCAST_EPISODE",
  "BLOG_POST",
  "TWEET",
  "CAROUSEL",
  "LIVE_STREAM",
  "NEWSLETTER",
  "OTHER",
] as const;

export const PLATFORM_TYPES = [
  "INSTAGRAM",
  "YOUTUBE",
  "TIKTOK",
  "TWITTER_X",
  "FACEBOOK",
  "LINKEDIN",
  "PINTEREST",
  "SNAPCHAT",
  "TWITCH",
  "PODCAST",
  "BLOG",
  "SUBSTACK",
  "BEEHIIV",
  "OTHER",
] as const;

export const CREATOR_TIERS = [
  "NEWCOMER",
  "RISING",
  "TRUSTED",
  "PRO",
  "ELITE",
] as const;

export const PAYMENT_METHODS = [
  "BANK_TRANSFER",
  "UPI",
  "PAYPAL",
  "STRIPE",
  "CRYPTO",
  "CHEQUE",
  "RAZORPAY",
] as const;

export const GENDERS = [
  "MALE",
  "FEMALE",
  "NON_BINARY",
  "PREFER_NOT_TO_SAY",
  "OTHER",
] as const;

export const COMPANY_SIZES = [
  "1-10",
  "11-50",
  "51-200",
  "201-1000",
  "1000+",
] as const;

export const CURRENCIES = ["INR", "USD", "EUR", "GBP"] as const;

export const USERNAME_REGEX = /^[a-z0-9](?:[a-z0-9._-]{1,28}[a-z0-9])?$/;
export const WORKSPACE_SLUG_REGEX =
  /^[a-z0-9](?:[a-z0-9-]{1,48}[a-z0-9])?$/;
export const PASSWORD_REGEX =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,100}$/;

export const CREATOR_ONBOARDING_STEPS = [
  "Profile",
  "Content",
  "Commercial",
] as const;

export const BRAND_ONBOARDING_STEPS = [
  "Company",
  "Targeting",
  "Workspace",
] as const;

export const AGENCY_ONBOARDING_STEPS = [
  "Agency",
  "Services",
  "Workspace",
] as const;
