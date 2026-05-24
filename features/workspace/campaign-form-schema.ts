"use client";

import { z } from "zod";

export const campaignTypeOptions = ["Paid", "Barter"] as const;
export const contentTypeOptions = ["Creation + posting", "Posting only"] as const;
export const genderOptions = ["All genders", "Women", "Men", "Non-binary"] as const;

// Legacy single-niche options (kept for backward compat in existing display components)
export const nicheOptions = [
  "Beauty & skincare",
  "Finance & education",
  "Lifestyle",
  "SaaS & productivity",
  "Education & student life",
  "Fitness & wellness",
  "Food & beverage",
  "Travel",
] as const;

// ── Full ContentCategory enum options ──────────────────────────────────────
export const contentCategoryOptions = [
  { value: "FASHION", label: "Fashion" },
  { value: "BEAUTY", label: "Beauty" },
  { value: "TECH", label: "Tech" },
  { value: "GAMING", label: "Gaming" },
  { value: "FOOD", label: "Food" },
  { value: "TRAVEL", label: "Travel" },
  { value: "FITNESS", label: "Fitness" },
  { value: "HEALTH", label: "Health" },
  { value: "LIFESTYLE", label: "Lifestyle" },
  { value: "FINANCE", label: "Finance" },
  { value: "EDUCATION", label: "Education" },
  { value: "PARENTING", label: "Parenting" },
  { value: "PETS", label: "Pets" },
  { value: "SPORTS", label: "Sports" },
  { value: "MUSIC", label: "Music" },
  { value: "ART", label: "Art" },
  { value: "COMEDY", label: "Comedy" },
  { value: "NEWS", label: "News" },
  { value: "SUSTAINABILITY", label: "Sustainability" },
  { value: "AUTOMOTIVE", label: "Automotive" },
  { value: "REAL_ESTATE", label: "Real Estate" },
  { value: "CRYPTO", label: "Crypto" },
  { value: "DIY", label: "DIY" },
  { value: "BUSINESS", label: "Business" },
  { value: "SAAS", label: "SaaS" },
  { value: "STARTUP", label: "Startup" },
  { value: "OTHER", label: "Other" },
] as const;

// ── PlatformType enum options ──────────────────────────────────────────────
export const platformTypeOptions = [
  { value: "INSTAGRAM", label: "Instagram" },
  { value: "YOUTUBE", label: "YouTube" },
  { value: "TIKTOK", label: "TikTok" },
  { value: "TWITTER_X", label: "X / Twitter" },
  { value: "FACEBOOK", label: "Facebook" },
  { value: "LINKEDIN", label: "LinkedIn" },
  { value: "PINTEREST", label: "Pinterest" },
  { value: "SNAPCHAT", label: "Snapchat" },
  { value: "TWITCH", label: "Twitch" },
  { value: "PODCAST", label: "Podcast" },
  { value: "BLOG", label: "Blog" },
  { value: "SUBSTACK", label: "Substack" },
  { value: "BEEHIIV", label: "Beehiiv" },
  { value: "OTHER", label: "Other" },
] as const;

// ── MediaType enum options (required content types) ────────────────────────
export const mediaTypeOptions = [
  { value: "IMAGE", label: "Image" },
  { value: "VIDEO", label: "Video" },
  { value: "REEL", label: "Reel" },
  { value: "STORY", label: "Story" },
  { value: "PODCAST_EPISODE", label: "Podcast episode" },
  { value: "BLOG_POST", label: "Blog post" },
  { value: "TWEET", label: "Tweet / Post" },
  { value: "CAROUSEL", label: "Carousel" },
  { value: "LIVE_STREAM", label: "Live stream" },
  { value: "NEWSLETTER", label: "Newsletter" },
  { value: "OTHER", label: "Other" },
] as const;

// ── CampaignTierRequirement enum options ───────────────────────────────────
export const tierRequirementOptions = [
  { value: "", label: "Open to all tiers" },
  { value: "ANY", label: "Open to all tiers" },
  { value: "RISING_PLUS", label: "Rising and above" },
  { value: "TRUSTED_PLUS", label: "Trusted and above" },
  { value: "PRO_PLUS", label: "Pro and above" },
  { value: "ELITE_ONLY", label: "Elite only" },
] as const;

const optionalNumber = z.preprocess((value) => {
  if (value === "" || value === null || value === undefined) {
    return undefined;
  }

  return Number(value);
}, z.number().int().nonnegative().optional());

const requiredNumber = z.preprocess((value) => Number(value), z.number().int().nonnegative());

export const workspaceCampaignFormSchema = z
  .object({
    brandId: z.string().min(1, "Select a brand."),
    campaignName: z.string().min(3, "Campaign name is required."),
    influencerLocation: z.string().trim().optional(),
    campaignType: z.enum(campaignTypeOptions),
    contentType: z.enum(contentTypeOptions),
    reels: requiredNumber,
    stories: requiredNumber,
    posts: requiredNumber,
    youtubeReviewSeconds: requiredNumber,
    influencerCount: z.preprocess(
      (value) => Number(value),
      z.number().int().min(1, "Number of influencers is required."),
    ),
    minFollowers: optionalNumber,
    maxApplicants: optionalNumber,
    campaignImageUrl: z.string().trim().optional(),
    includeFreeProduct: z.boolean(),
    freeProductImageUrl: z.string().trim().optional(),
    freeProductName: z.string().trim().optional(),
    freeProductDescription: z.string().trim().optional(),
    // Multi-select categories (replaces single niche)
    categories: z.array(z.string()).optional(),
    // New targeting fields
    tierRequirement: z.string().optional(),
    targetPlatforms: z.array(z.string()).optional(),
    requiredContentTypes: z.array(z.string()).optional(),
    requiredLanguages: z.array(z.string()).optional(),
    // Exclusivity
    exclusivityRequired: z.boolean().optional(),
    exclusivityDurationDays: z.preprocess((value) => {
      if (value === "" || value === null || value === undefined) return undefined;
      return Number(value);
    }, z.number().int().min(1).optional()),
    // Timeline
    campaignEndDate: z.string().optional(),
    contentDeadline: z.string().optional(),
    campaignNote: z.string().min(12, "Campaign note should give creators enough context."),
    gender: z.enum(genderOptions),
    ageMin: z.preprocess(
      (value) => Number(value),
      z.number().int().min(13, "Min age should be at least 13."),
    ),
    ageMax: z.preprocess(
      (value) => Number(value),
      z.number().int().max(100, "Max age looks too high."),
    ),
    dos: z.array(z.string()).min(1, "Add at least one do."),
    donts: z.array(z.string()).min(1, "Add at least one don't."),
    campaignBudget: z
      .string()
      .trim()
      .optional()
      .refine(
        (val) => {
          if (!val) return true;
          const num = Number(val);
          return !isNaN(num) && num >= 0 && num <= 50000;
        },
        {
          message: "Campaign budget must be a positive number and cannot exceed 50,000 INR.",
        }
      ),
    matchScore: z.preprocess(
      (value) => {
        if (value === "" || value === null || value === undefined) {
          return 80;
        }

        return Number(value);
      },
      z.number().int().min(0).max(100),
    ),
    applicationWindow: z.string().min(3, "Add a short response window note."),
    visibility: z.enum(["Open call", "Premium targeted"]),
    tone: z.enum(["cyan", "amber", "emerald", "violet", "rose"]),
  })
  .superRefine((values, ctx) => {
    if (values.ageMax < values.ageMin) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["ageMax"],
        message: "Max age should be greater than or equal to min age.",
      });
    }

    if (values.includeFreeProduct) {
      if (!values.freeProductImageUrl) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["freeProductImageUrl"],
          message: "Upload a product image.",
        });
      }

      if (!values.freeProductName) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["freeProductName"],
          message: "Product name is required.",
        });
      }

      if (!values.freeProductDescription) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["freeProductDescription"],
          message: "Product description is required.",
        });
      }
    }

    if (values.exclusivityRequired && !values.exclusivityDurationDays) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["exclusivityDurationDays"],
        message: "Enter the exclusivity period in days.",
      });
    }
  });

export type WorkspaceCampaignFormValues = z.infer<typeof workspaceCampaignFormSchema>;
