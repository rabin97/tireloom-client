"use client";

import { z } from "zod";

export const campaignTypeOptions = ["Paid", "Barter"] as const;
export const contentTypeOptions = ["Creation + posting", "Posting only"] as const;
export const genderOptions = ["All genders", "Women", "Men", "Non-binary"] as const;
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
    includeFreeProduct: z.boolean(),
    freeProductImageUrl: z.string().trim().optional(),
    freeProductName: z.string().trim().optional(),
    freeProductDescription: z.string().trim().optional(),
    niche: z.string().trim().optional(),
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
    campaignBudget: z.string().trim().optional(),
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
  });

export type WorkspaceCampaignFormValues = z.infer<typeof workspaceCampaignFormSchema>;
