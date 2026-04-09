import { z } from "zod/v4";

const optionalTrimmedString = (max: number) =>
  z
    .string()
    .max(max, `Must be ${max} characters or fewer.`)
    .optional()
    .or(z.literal(""));

const optionalYearString = z
  .string()
  .trim()
  .refine((value) => value === "" || !Number.isNaN(Number(value)), {
    message: "Enter a valid year.",
  })
  .refine((value) => value === "" || (Number(value) >= 2000 && Number(value) <= 3000), {
    message: "Enter a year between 2000 and 3000.",
  });

export const creatorWorkSampleSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, "Title must be at least 2 characters.")
    .max(120, "Title must be 120 characters or fewer."),
  client: optionalTrimmedString(120),
  year: optionalYearString,
  summary: z
    .string()
    .trim()
    .min(12, "Summary must be at least 12 characters.")
    .max(500, "Summary must be 500 characters or fewer."),
  outcome: optionalTrimmedString(180),
  formats: z.array(z.string().trim().min(1)).max(8, "Use up to 8 formats."),
  proofTags: z.array(z.string().trim().min(1)).max(8, "Use up to 8 proof tags."),
  featured: z.boolean(),
});

export type CreatorWorkSampleValues = z.infer<typeof creatorWorkSampleSchema>;
