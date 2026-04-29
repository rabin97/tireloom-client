"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Controller, useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { useOnboardCreatorMutation } from "@/redux/features/auth/authApi";
import {
  AuthInput,
  AuthSelect,
  AuthTextarea,
  CheckboxCard,
  ChipMultiSelect,
  Field,
  FormNotice,
  TagsInput,
} from "@/features/auth/components/auth-form-primitives";
import { OnboardingShell } from "@/features/auth/components/onboarding/onboarding-shell";
import {
  CONTENT_CATEGORIES,
  CREATOR_ONBOARDING_STEPS,
  CURRENCIES,
  GENDERS,
  MEDIA_TYPES,
  PLATFORM_TYPES,
} from "@/features/auth/constants";
import {
  creatorOnboardingSchema,
  type CreatorOnboardingValues,
} from "@/features/auth/schemas";
import type { CurrentUser } from "@/features/auth/types";
import {
  buildCreatorDefaults,
  formatEnumLabel,
  getProductHomeHref,
  toCreatorPayload,
} from "@/features/auth/utils";
import { updateSessionOnboarding } from "@/lib/session";

const creatorStepDescriptions = [
  "Shape the public identity that appears on cards, media kits, and discovery surfaces.",
  "Tell the platform what you make, where you publish, and how brands should understand your creative fit.",
  "Set commercial context so campaigns, trust signals, and opportunities can route more intelligently.",
] as const;

const creatorStepFields: Array<Array<keyof CreatorOnboardingValues>> = [
  ["tagline", "headline", "bio", "city", "state", "country"],
  ["primaryPlatform", "niches", "contentTypes", "languages", "contentStyle"],
  ["skills", "minRate", "maxRate", "currency", "isOpenToWork", "tags"],
];

const languageSuggestions = [
  "English",
  "Hindi",
  "Bengali",
  "Spanish",
  "French",
  "Arabic",
];

const skillSuggestions = [
  "UGC",
  "Storytelling",
  "Video Editing",
  "Photography",
  "B2B Education",
  "Creative Strategy",
];

const tagSuggestions = [
  "saas",
  "ai",
  "education",
  "fintech",
  "fashion",
  "travel",
];

export function CreatorOnboardingForm({ user }: { user: CurrentUser }) {
  const defaults = useMemo(
    () => buildCreatorDefaults(user.creatorProfile) as CreatorOnboardingValues,
    [user.creatorProfile],
  );

  const form = useForm<CreatorOnboardingValues>({
    resolver: zodResolver(creatorOnboardingSchema as never),
    defaultValues: defaults,
  });

  const [onboardCreator] = useOnboardCreatorMutation();

  const [currentStep, setCurrentStep] = useState(0);
  const [submissionError, setSubmissionError] = useState<string | null>(null);
  const [completion, setCompletion] = useState<{
    profileSlug?: string | null;
  } | null>(null);

  useEffect(() => {
    form.reset(defaults);
  }, [defaults, form]);

  async function goNextStep() {
    const isValid = await form.trigger(creatorStepFields[currentStep]);

    if (isValid) {
      setCurrentStep((step) =>
        Math.min(step + 1, CREATOR_ONBOARDING_STEPS.length - 1),
      );
    }
  }

  async function onSubmit(values: CreatorOnboardingValues) {
    setSubmissionError(null);

    try {
      const profile = await onboardCreator(toCreatorPayload(values)).unwrap();
      await updateSessionOnboarding(true);
      setCompletion(profile as { profileSlug?: string | null });
    } catch (error) {
      const err = error as { data?: { message?: string; errors?: Record<string, string> } };
      setSubmissionError(err.data?.message ?? "We could not save your creator profile.");

      Object.entries(err.data?.errors ?? {}).forEach(([field, message]) => {
        if (field in values) {
          form.setError(field as keyof CreatorOnboardingValues, { type: "server", message });
        }
      });
    }
  }

  if (completion) {
    return (
      <OnboardingShell
        role="CREATOR"
        title="Your creator profile is ready."
        description="The user account now has a dedicated creator profile relation, so the trust layer, campaign targeting, and public identity flow can all build from the same source of truth."
        steps={CREATOR_ONBOARDING_STEPS}
        currentStep={CREATOR_ONBOARDING_STEPS.length - 1}
        sidebar={
          <div className="space-y-4">
            <div className="rounded-[2rem] border border-slate-200/70 dark:border-white/10 bg-slate-100/90 dark:bg-slate-950/30 p-5 backdrop-blur-md">
              <p className="text-sm font-semibold uppercase tracking-[0.24em] text-cyan-700 dark:text-cyan-100">
                Account
              </p>
              <p className="font-heading mt-3 text-2xl font-semibold text-slate-950 dark:text-white">
                {user.firstName} {user.lastName}
              </p>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">@{user.username}</p>
            </div>
          </div>
        }
      >
        <div className="space-y-6">
          <FormNotice
            tone="success"
            title="Creator onboarding completed"
            description="You now have a profile foundation for discovery, verification, tier progression, and campaign applications."
          />

          <div className="rounded-[1.75rem] border border-slate-200 bg-slate-50 p-5">
            <p className="text-sm font-medium text-slate-500">Profile slug</p>
            <p className="font-heading mt-2 text-3xl font-semibold text-slate-950">
              {completion.profileSlug ? `/${completion.profileSlug}` : "Generated"}
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <Button asChild className="rounded-full bg-slate-950 text-white hover:bg-slate-800">
              <Link href={getProductHomeHref()}>Open Pulse</Link>
            </Button>
            <Button asChild variant="outline" className="rounded-full">
              <Link href="/login?role=CREATOR">Open login</Link>
            </Button>
          </div>
        </div>
      </OnboardingShell>
    );
  }

  return (
    <OnboardingShell
      role="CREATOR"
      title="Shape the creator profile brands will trust."
      description="The backend treats creator identity as a first-class product. This onboarding flow mirrors that by collecting the profile, content, and commercial signals that make discovery meaningful."
      steps={CREATOR_ONBOARDING_STEPS}
      currentStep={currentStep}
      sidebar={
        <div className="space-y-4">
          <div className="rounded-[2rem] border border-slate-200/70 dark:border-white/10 bg-slate-100/90 dark:bg-slate-950/30 p-5 backdrop-blur-md">
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-cyan-700 dark:text-cyan-100">
              Account identity
            </p>
            <p className="font-heading mt-3 text-2xl font-semibold text-slate-950 dark:text-white">
              {user.firstName} {user.lastName}
            </p>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">@{user.username}</p>
            <p className="mt-4 text-sm leading-6 text-slate-600 dark:text-slate-300">{user.email}</p>
          </div>

          <div className="rounded-[2rem] border border-slate-200/70 dark:border-white/10 bg-slate-100/90 dark:bg-slate-950/30 p-5 backdrop-blur-md">
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-cyan-700 dark:text-cyan-100">
              Why this step matters
            </p>
            <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-300">
              {creatorStepDescriptions[currentStep]}
            </p>
          </div>
        </div>
      }
    >
      <div className="space-y-6">
        <div className="space-y-2">
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">
            {CREATOR_ONBOARDING_STEPS[currentStep]}
          </p>
          <h2 className="font-heading text-3xl font-semibold tracking-[-0.03em] text-slate-950">
            {currentStep === 0 && "Introduce the creator behind the profile"}
            {currentStep === 1 && "Capture content fit and publishing context"}
            {currentStep === 2 && "Add rates, skills, and availability signals"}
          </h2>
        </div>

        {submissionError ? (
          <FormNotice
            tone="error"
            title="We could not save this step"
            description={submissionError}
          />
        ) : null}

        <form className="space-y-5" onSubmit={form.handleSubmit(onSubmit)}>
          {currentStep === 0 ? (
            <>
              <div className="grid gap-5 sm:grid-cols-2">
                <Field
                  label="Tagline"
                  hint="A short line for cards and compact profile surfaces."
                  error={form.formState.errors.tagline?.message}
                >
                  <AuthInput
                    {...form.register("tagline")}
                    placeholder="AI educator | SaaS creator"
                    error={Boolean(form.formState.errors.tagline)}
                  />
                </Field>

                <Field
                  label="Headline"
                  hint="A stronger summary for richer profile views."
                  error={form.formState.errors.headline?.message}
                >
                  <AuthInput
                    {...form.register("headline")}
                    placeholder="Helping B2B brands earn trust with educational content"
                    error={Boolean(form.formState.errors.headline)}
                  />
                </Field>
              </div>

              <Field
                label="Bio"
                optional
                error={form.formState.errors.bio?.message}
              >
                <AuthTextarea
                  {...form.register("bio")}
                  placeholder="Tell brands what you make, how you think, and what kinds of collaborations fit best."
                  error={Boolean(form.formState.errors.bio)}
                />
              </Field>

              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                <Field
                  label="Gender"
                  optional
                  error={form.formState.errors.gender?.message}
                >
                  <AuthSelect
                    {...form.register("gender", {
                      setValueAs: (value) => value || undefined,
                    })}
                    error={Boolean(form.formState.errors.gender)}
                  >
                    <option value="">Select gender</option>
                    {GENDERS.map((gender) => (
                      <option key={gender} value={gender}>
                        {formatEnumLabel(gender)}
                      </option>
                    ))}
                  </AuthSelect>
                </Field>

                <Field
                  label="City"
                  optional
                  error={form.formState.errors.city?.message}
                >
                  <AuthInput
                    {...form.register("city")}
                    placeholder="Kolkata"
                    error={Boolean(form.formState.errors.city)}
                  />
                </Field>

                <Field
                  label="State"
                  optional
                  error={form.formState.errors.state?.message}
                >
                  <AuthInput
                    {...form.register("state")}
                    placeholder="West Bengal"
                    error={Boolean(form.formState.errors.state)}
                  />
                </Field>

                <Field
                  label="Country"
                  optional
                  error={form.formState.errors.country?.message}
                >
                  <AuthInput
                    {...form.register("country")}
                    placeholder="India"
                    error={Boolean(form.formState.errors.country)}
                  />
                </Field>
              </div>
            </>
          ) : null}

          {currentStep === 1 ? (
            <>
              <div className="grid gap-5 sm:grid-cols-2">
                <Field
                  label="Primary platform"
                  error={form.formState.errors.primaryPlatform?.message}
                >
                  <AuthSelect
                    {...form.register("primaryPlatform")}
                    error={Boolean(form.formState.errors.primaryPlatform)}
                  >
                    <option value="">Choose a platform</option>
                    {PLATFORM_TYPES.map((platform) => (
                      <option key={platform} value={platform}>
                        {formatEnumLabel(platform)}
                      </option>
                    ))}
                  </AuthSelect>
                </Field>

                <Field
                  label="Content style"
                  optional
                  error={form.formState.errors.contentStyle?.message}
                >
                  <AuthInput
                    {...form.register("contentStyle")}
                    placeholder="Educational, direct, product-led"
                    error={Boolean(form.formState.errors.contentStyle)}
                  />
                </Field>
              </div>

              <Field
                label="Languages"
                hint="Languages you publish or collaborate in."
                error={form.formState.errors.languages?.message}
              >
                <Controller
                  control={form.control}
                  name="languages"
                  render={({ field }) => (
                    <TagsInput
                      placeholder="Add a language"
                      suggestions={languageSuggestions}
                      value={field.value}
                      onChange={field.onChange}
                    />
                  )}
                />
              </Field>

              <Field
                label="Niches"
                error={form.formState.errors.niches?.message}
              >
                <Controller
                  control={form.control}
                  name="niches"
                  render={({ field }) => (
                    <ChipMultiSelect
                      options={CONTENT_CATEGORIES.map((item) => ({
                        value: item,
                        label: formatEnumLabel(item),
                      }))}
                      value={field.value}
                      onChange={field.onChange}
                    />
                  )}
                />
              </Field>

              <Field
                label="Content formats"
                error={form.formState.errors.contentTypes?.message}
              >
                <Controller
                  control={form.control}
                  name="contentTypes"
                  render={({ field }) => (
                    <ChipMultiSelect
                      options={MEDIA_TYPES.map((item) => ({
                        value: item,
                        label: formatEnumLabel(item),
                      }))}
                      value={field.value}
                      onChange={field.onChange}
                    />
                  )}
                />
              </Field>
            </>
          ) : null}

          {currentStep === 2 ? (
            <>
              <div className="grid gap-5 sm:grid-cols-3">
                <Field
                  label="Minimum rate"
                  optional
                  error={form.formState.errors.minRate?.message}
                >
                  <AuthInput
                    {...form.register("minRate")}
                    inputMode="numeric"
                    placeholder="15000"
                    error={Boolean(form.formState.errors.minRate)}
                  />
                </Field>

                <Field
                  label="Maximum rate"
                  optional
                  error={form.formState.errors.maxRate?.message}
                >
                  <AuthInput
                    {...form.register("maxRate")}
                    inputMode="numeric"
                    placeholder="50000"
                    error={Boolean(form.formState.errors.maxRate)}
                  />
                </Field>

                <Field
                  label="Currency"
                  error={form.formState.errors.currency?.message}
                >
                  <AuthSelect
                    {...form.register("currency")}
                    error={Boolean(form.formState.errors.currency)}
                  >
                    {CURRENCIES.map((currency) => (
                      <option key={currency} value={currency}>
                        {currency}
                      </option>
                    ))}
                  </AuthSelect>
                </Field>
              </div>

              <Field
                label="Skills"
                hint="These can later connect to endorsements and discovery."
                error={form.formState.errors.skills?.message}
              >
                <Controller
                  control={form.control}
                  name="skills"
                  render={({ field }) => (
                    <TagsInput
                      placeholder="Add a skill"
                      suggestions={skillSuggestions}
                      value={field.value}
                      onChange={field.onChange}
                    />
                  )}
                />
              </Field>

              <Field
                label="Discoverability tags"
                optional
                error={form.formState.errors.tags?.message}
              >
                <Controller
                  control={form.control}
                  name="tags"
                  render={({ field }) => (
                    <TagsInput
                      placeholder="Add a tag"
                      suggestions={tagSuggestions}
                      value={field.value}
                      onChange={field.onChange}
                    />
                  )}
                />
              </Field>

              <Controller
                control={form.control}
                name="isOpenToWork"
                render={({ field }) => (
                  <CheckboxCard
                    checked={field.value}
                    onCheckedChange={field.onChange}
                    title="Open to new collaborations"
                    description="Use this to surface the profile more confidently in campaign discovery and outreach flows."
                  />
                )}
              />
            </>
          ) : null}

          <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:justify-between">
            <Button
              type="button"
              variant="outline"
              className="rounded-full"
              onClick={() => setCurrentStep((step) => Math.max(step - 1, 0))}
              disabled={currentStep === 0 || form.formState.isSubmitting}
            >
              Back
            </Button>

            {currentStep < CREATOR_ONBOARDING_STEPS.length - 1 ? (
              <Button
                type="button"
                className="rounded-full bg-slate-950 text-white hover:bg-slate-800"
                onClick={() => void goNextStep()}
              >
                Continue
              </Button>
            ) : (
              <Button
                type="submit"
                className="rounded-full bg-slate-950 text-white hover:bg-slate-800"
                disabled={form.formState.isSubmitting}
              >
                {form.formState.isSubmitting
                  ? "Saving creator profile..."
                  : "Complete creator onboarding"}
              </Button>
            )}
          </div>
        </form>
      </div>
    </OnboardingShell>
  );
}
