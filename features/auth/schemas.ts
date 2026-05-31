import { z } from "zod/v4";

import {
  COMPANY_SIZES,
  CONTENT_CATEGORIES,
  CREATOR_TIERS,
  CURRENCIES,
  GENDERS,
  MEDIA_TYPES,
  PASSWORD_REGEX,
  PAYMENT_METHODS,
  PLATFORM_TYPES,
  SIGNUP_DISABLED_ROLE_MESSAGE,
  SYSTEM_ROLES,
  USERNAME_REGEX,
  WORKSPACE_SLUG_REGEX,
  isSignupRoleAllowed,
  EXTENDED_INDUSTRIES,
} from "@/features/auth/constants";

const optionalTrimmedString = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Must be ${max} characters or fewer.`)
    .optional()
    .or(z.literal(""));

const htmlToText = (value: string) =>
  value
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const optionalRichTextString = (max: number) =>
  z
    .string()
    .refine((value) => htmlToText(value).length <= max, {
      message: `Must be ${max} characters or fewer.`,
    })
    .optional()
    .or(z.literal(""));

const optionalFoundedYear = z
  .string()
  .trim()
  .refine((value) => value === "" || /^\d{4}$/.test(value), {
    message: "Founded year must be a valid year.",
  })
  .refine(
    (value) => value === "" || Number(value) <= new Date().getFullYear(),
    {
      message: "Founded year cannot be in the future.",
    },
  )
  .optional()
  .or(z.literal(""));

const optionalUrl = z
  .string()
  .trim()
  .url("Enter a valid URL.")
  .optional()
  .or(z.literal(""));

const optionalEmail = z
  .string()
  .trim()
  .email("Enter a valid email address.")
  .optional()
  .or(z.literal(""));

const optionalNumberString = z
  .string()
  .trim()
  .refine((value) => value === "" || !Number.isNaN(Number(value)), {
    message: "Enter a valid number.",
  })
  .optional()
  .or(z.literal(""));

export const registerSchema = z
  .object({
    role: z
      .enum(SYSTEM_ROLES)
      .refine(
        (role) => isSignupRoleAllowed(role),
        SIGNUP_DISABLED_ROLE_MESSAGE,
      ),
    firstName: z
      .string()
      .trim()
      .min(2, "First name must be at least 2 characters.")
      .max(50, "First name must be 50 characters or fewer."),
    lastName: z
      .string()
      .trim()
      .min(2, "Last name must be at least 2 characters.")
      .max(50, "Last name must be 50 characters or fewer."),
    email: z.string().trim().email("Enter a valid email address."),
    username: z
      .string()
      .trim()
      .min(3, "Username must be at least 3 characters.")
      .max(30, "Username must be 30 characters or fewer.")
      .regex(
        USERNAME_REGEX,
        "Use lowercase letters, numbers, dots, hyphens, or underscores.",
      ),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters.")
      .max(100, "Password must be 100 characters or fewer.")
      .regex(
        PASSWORD_REGEX,
        "Use uppercase, lowercase, a number, and a special character.",
      ),
    confirmPassword: z.string(),
    acceptTermsAndConditions: z.boolean().refine((value) => value, {
      message: "You need to accept the terms to continue.",
    }),
  })
  .superRefine((values, context) => {
    if (values.password !== values.confirmPassword) {
      context.addIssue({
        code: "custom",
        path: ["confirmPassword"],
        message: "Passwords do not match.",
      });
    }
  });

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(1, "Password is required."),
});

export const creatorOnboardingSchema = z
  .object({
    bio: optionalRichTextString(10000),
    tagline: optionalTrimmedString(150),
    headline: optionalTrimmedString(160),
    gender: z.enum(GENDERS).optional(),
    city: optionalTrimmedString(120),
    state: optionalTrimmedString(120),
    country: optionalTrimmedString(120),
    languages: z
      .array(z.string().trim().min(1))
      .min(1, "Add at least one language."),
    niches: z
      .array(z.enum(CONTENT_CATEGORIES))
      .min(1, "Pick at least one niche."),
    contentTypes: z
      .array(z.enum(MEDIA_TYPES))
      .min(1, "Pick at least one content format."),
    contentStyle: optionalTrimmedString(120),
    primaryPlatform: z.enum(PLATFORM_TYPES, {
      error: "Choose a primary platform.",
    }),
    minRate: optionalNumberString,
    maxRate: optionalNumberString,
    currency: z.enum(CURRENCIES),
    isOpenToWork: z.boolean(),
    skills: z
      .array(z.string().trim().min(1))
      .min(1, "Add at least one skill.")
      .max(50, "Keep skills to 50 or fewer."),
    tags: z
      .array(z.string().trim().min(1))
      .max(50, "Keep tags to 50 or fewer."),
  })
  .superRefine((values, context) => {
    const minRate = values.minRate ? Number(values.minRate) : undefined;
    const maxRate = values.maxRate ? Number(values.maxRate) : undefined;

    if (minRate !== undefined && maxRate !== undefined && maxRate < minRate) {
      context.addIssue({
        code: "custom",
        path: ["maxRate"],
        message: "Max rate must be greater than or equal to min rate.",
      });
    }
  });

export const brandOnboardingSchema = z.object({
  companyName: z
    .string()
    .trim()
    .min(2, "Company name must be at least 2 characters.")
    .max(100, "Company name must be 100 characters or fewer."),
  tagline: optionalTrimmedString(150),
  description: optionalRichTextString(10000),
  logoUrl: optionalUrl,
  coverImageUrl: optionalUrl,
  websiteUrl: optionalUrl,
  industry: z
    .array(z.enum(EXTENDED_INDUSTRIES))
    .min(1, "Pick at least one industry."),
  companySize: z.enum(COMPANY_SIZES).optional().or(z.literal("")),
  foundedYear: optionalFoundedYear,
  taxId: optionalTrimmedString(120),
  registrationNo: optionalTrimmedString(120),
  headquarters: optionalTrimmedString(120),
  country: optionalTrimmedString(120),
  city: z.string().trim().min(1, "Pick a city"),
  operatingIn: z.array(z.string().trim().min(1)).max(100),
  instagramUrl: z.union([z.literal(""), z.string().url("Invalid URL").includes("instagram.com", { message: "Must be an Instagram URL" })]).optional().transform((e) => (e === "" ? null : e)),
  youtubeUrl: z.union([z.literal(""), z.string().url("Invalid URL").includes("youtube.com", { message: "Must be a YouTube URL" })]).optional().transform((e) => (e === "" ? null : e)),
  twitterUrl: z.union([z.literal(""), z.string().url("Invalid URL").regex(/twitter\.com|x\.com/, "Must be a Twitter or X URL")]).optional().transform((e) => (e === "" ? null : e)),
  linkedinUrl: z.union([z.literal(""), z.string().url("Invalid URL").includes("linkedin.com", { message: "Must be a LinkedIn URL" })]).optional().transform((e) => (e === "" ? null : e)),
  facebookUrl: z.union([z.literal(""), z.string().url("Invalid URL").includes("facebook.com", { message: "Must be a Facebook URL" })]).optional().transform((e) => (e === "" ? null : e)),
  avgCampaignBudget: optionalNumberString,
  currency: z.enum(CURRENCIES),
  preferredPaymentMethod: z.enum(PAYMENT_METHODS).optional(),
  targetNiches: z
    .array(z.enum(EXTENDED_INDUSTRIES))
    .min(1, "Pick at least one target niche."),
  targetAudienceCountries: z.array(z.string().trim().min(1)).max(100),
  preferredPlatforms: z
    .array(z.enum(PLATFORM_TYPES))
    .min(1, "Pick at least one preferred platform."),
  preferredCreatorTiers: z.array(z.enum(CREATOR_TIERS)).max(5),
  workspaceName: optionalTrimmedString(120),
  workspaceSlug: z
    .string()
    .trim()
    .regex(
      WORKSPACE_SLUG_REGEX,
      "Use lowercase letters, numbers, and hyphens only.",
    )
    .max(50, "Workspace slug must be 50 characters or fewer.")
    .optional()
    .or(z.literal("")),
});

export const agencyOnboardingSchema = z.object({
  agencyName: z
    .string()
    .trim()
    .min(2, "Agency name must be at least 2 characters.")
    .max(120, "Agency name must be 120 characters or fewer."),
  tagline: optionalTrimmedString(120),
  description: optionalTrimmedString(2000),
  logoUrl: optionalUrl,
  coverImageUrl: optionalUrl,
  websiteUrl: optionalUrl,
  contactEmail: optionalEmail,
  contactPhone: optionalTrimmedString(40),
  country: optionalTrimmedString(120),
  city: optionalTrimmedString(120),
  specializations: z
    .array(z.enum(CONTENT_CATEGORIES))
    .min(1, "Pick at least one specialization."),
  serviceOfferings: z
    .array(z.string().trim().min(1))
    .min(1, "Add at least one service offering.")
    .max(50, "Keep offerings to 50 or fewer."),
  workspaceName: optionalTrimmedString(120),
  workspaceSlug: z
    .string()
    .trim()
    .regex(
      WORKSPACE_SLUG_REGEX,
      "Use lowercase letters, numbers, and hyphens only.",
    )
    .max(50, "Workspace slug must be 50 characters or fewer.")
    .optional()
    .or(z.literal("")),
});

export type RegisterFormValues = z.infer<typeof registerSchema>;
export type LoginFormValues = z.infer<typeof loginSchema>;
export type CreatorOnboardingValues = z.infer<typeof creatorOnboardingSchema>;
export type BrandOnboardingValues = z.infer<typeof brandOnboardingSchema>;
export type AgencyOnboardingValues = z.infer<typeof agencyOnboardingSchema>;

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
});
export type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>;

export const forgotPasswordConfirmSchema = z
  .object({
    password: z
      .string()
      .min(8, "Password must be at least 8 characters.")
      .max(100, "Password must be 100 characters or fewer.")
      .regex(
        PASSWORD_REGEX,
        "Use uppercase, lowercase, a number, and a special character.",
      ),
    confirmPassword: z.string(),
  })
  .superRefine((values, ctx) => {
    if (values.password !== values.confirmPassword) {
      ctx.addIssue({
        code: "custom",
        path: ["confirmPassword"],
        message: "Passwords do not match.",
      });
    }
  });

export type ForgotPasswordConfirmFormValues = z.infer<
  typeof forgotPasswordConfirmSchema
>;
