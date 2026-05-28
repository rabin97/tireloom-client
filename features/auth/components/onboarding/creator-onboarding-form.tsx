"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, BadgeCheck, Compass, ShieldCheck, Sparkles } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Controller, useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { TiptapRichTextEditor } from "@/components/rich-text/tiptap-rich-text";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useOnboardCreatorMutation } from "@/redux/features/auth/authApi";
import {
  AuthInput,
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

const digitsOnly = (value: string) => value.replace(/\D/g, "");

export function CreatorOnboardingForm({ user }: { user: CurrentUser }) {
  const defaults = useMemo(
    () => buildCreatorDefaults(user.creatorProfile) as CreatorOnboardingValues,
    [user.creatorProfile],
  );

  const form = useForm<CreatorOnboardingValues>({
    resolver: zodResolver(creatorOnboardingSchema as never),
    defaultValues: defaults,
    mode: "onChange",
    reValidateMode: "onChange",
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
    const snapshot = form.getValues();
    const creatorChips = [
      snapshot.primaryPlatform ? formatEnumLabel(snapshot.primaryPlatform) : null,
      snapshot.niches[0] ? formatEnumLabel(snapshot.niches[0]) : null,
      snapshot.skills[0] ?? null,
    ].filter(Boolean) as string[];
    const avatarLabel = `${user.firstName.charAt(0)}${user.lastName.charAt(0)}`.toUpperCase();

    return (
      <OnboardingShell
        role="CREATOR"
        title="You're live on Tierloom."
        description="Your profile can now show up in discovery, trust checks, and campaign matching."
        steps={CREATOR_ONBOARDING_STEPS}
        currentStep={CREATOR_ONBOARDING_STEPS.length - 1}
        showStepper={false}
        sidebar={
          <div className="rounded-[2rem] border border-slate-200/70 bg-slate-100/90 p-5 backdrop-blur-md dark:border-white/10 dark:bg-slate-950/30">
            <div className="flex items-center gap-4">
              <div className="flex size-16 items-center justify-center rounded-[1.5rem] bg-slate-950 text-lg font-semibold text-white shadow-[0_18px_40px_-24px_rgba(15,23,42,0.8)]">
                {avatarLabel}
              </div>
              <div>
                <p className="font-heading text-2xl font-semibold text-slate-950 dark:text-white">
                  {user.firstName} {user.lastName}
                </p>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">@{user.username}</p>
              </div>
            </div>

            {creatorChips.length ? (
              <div className="mt-5 flex flex-wrap gap-2">
                {creatorChips.map((chip) => (
                  <span
                    key={chip}
                    className="rounded-full border border-slate-200 bg-white/80 px-3 py-1.5 text-sm text-slate-700"
                  >
                    {chip}
                  </span>
                ))}
              </div>
            ) : null}

            <div className="mt-5 grid grid-cols-3 gap-3 text-center">
              <div className="rounded-[1.25rem] bg-white/70 px-3 py-4">
                <p className="text-2xl font-semibold text-slate-950">01</p>
                <p className="mt-1 text-xs uppercase tracking-[0.22em] text-slate-500">Profile live</p>
              </div>
              <div className="rounded-[1.25rem] bg-white/70 px-3 py-4">
                <p className="text-2xl font-semibold text-slate-950">02</p>
                <p className="mt-1 text-xs uppercase tracking-[0.22em] text-slate-500">Trust ready</p>
              </div>
              <div className="rounded-[1.25rem] bg-white/70 px-3 py-4">
                <p className="text-2xl font-semibold text-slate-950">03</p>
                <p className="mt-1 text-xs uppercase tracking-[0.22em] text-slate-500">Matchable</p>
              </div>
            </div>
          </div>
        }
      >
        <div className="space-y-6">
          <div className="grid gap-4 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
            <div className="relative overflow-hidden rounded-[2rem] border border-slate-200 bg-[radial-gradient(circle_at_top_left,rgba(34,211,238,0.16),transparent_34%),radial-gradient(circle_at_bottom_right,rgba(251,191,36,0.18),transparent_34%),rgba(255,255,255,0.82)] p-6 shadow-[0_24px_60px_-40px_rgba(15,23,42,0.3)] backdrop-blur-sm">
              <div className="absolute right-5 top-5 rounded-full bg-white/85 px-3 py-1 text-xs font-semibold uppercase tracking-[0.24em] text-emerald-700">
                Published
              </div>
              <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">
                Creator card
              </p>
              <div className="mt-8 flex items-center gap-4">
                <div className="flex size-16 items-center justify-center rounded-[1.5rem] bg-slate-950 text-lg font-semibold text-white">
                  {avatarLabel}
                </div>
                <div>
                  <p className="font-heading text-3xl font-semibold tracking-[-0.03em] text-slate-950">
                    {user.firstName} {user.lastName}
                  </p>
                  <p className="mt-1 text-sm text-slate-600">
                    {completion.profileSlug ? `/${completion.profileSlug}` : `/${user.username}`}
                  </p>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap gap-2">
                {creatorChips.map((chip) => (
                  <span
                    key={chip}
                    className="rounded-full border border-white/70 bg-white/85 px-3 py-1.5 text-sm text-slate-700 shadow-sm"
                  >
                    {chip}
                  </span>
                ))}
              </div>

              <div className="mt-8 grid gap-3 sm:grid-cols-1">
                <div className="rounded-[1.25rem] border border-white/70 bg-white/75 p-4 flex items-center gap-3">
                  <Compass className="size-4 text-cyan-700" />
                  <p className=" text-sm font-medium text-slate-900">Discoverable</p>
                </div>
                <div className="rounded-[1.25rem] border border-white/70 bg-white/75 p-4 flex items-center gap-3">
                  <ShieldCheck className="size-4 text-cyan-700" />
                  <p className=" text-sm font-medium text-slate-900">Trust-ready</p>
                </div>
                <div className="rounded-[1.25rem] border border-white/70 bg-white/75 p-4 flex items-center gap-3">
                  <Sparkles className="size-4 text-cyan-700" />
                  <p className=" text-sm font-medium text-slate-900">Campaign-fit</p>
                </div>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1">
              <div className="rounded-[1.6rem] border border-emerald-200/80 bg-emerald-50/80 p-5">
                <div className="flex items-center gap-3">
                  <div className="rounded-full bg-white/90 p-2 text-emerald-700 shadow-sm">
                    <BadgeCheck className="size-5" />
                  </div>
                  <div>
                    <p className="font-medium text-emerald-950">Profile live</p>
                    <p className="text-sm text-emerald-900/80">Ready for creator cards</p>
                  </div>
                </div>
              </div>

              <div className="rounded-[1.6rem] border border-slate-200 bg-white/80 p-5 shadow-[0_24px_60px_-40px_rgba(15,23,42,0.25)] backdrop-blur-sm">
                <div className="flex items-center gap-3">
                  <div className="rounded-full bg-cyan-50 p-2 text-cyan-700">
                    <ShieldCheck className="size-5" />
                  </div>
                  <div>
                    <p className="font-medium text-slate-950">Trust layer on</p>
                    <p className="text-sm text-slate-600">Verification can build here</p>
                  </div>
                </div>
              </div>

              <div className="rounded-[1.6rem] border border-slate-200 bg-white/80 p-5 shadow-[0_24px_60px_-40px_rgba(15,23,42,0.25)] backdrop-blur-sm">
                <div className="flex items-center gap-3">
                  <div className="rounded-full bg-amber-50 p-2 text-amber-700">
                    <Sparkles className="size-5" />
                  </div>
                  <div>
                    <p className="font-medium text-slate-950">Matching ready</p>
                    <p className="text-sm text-slate-600">Skills and tags can route fit</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col items-start justify-between gap-4 rounded-[1.75rem] border border-slate-200 bg-white/80 p-5 shadow-[0_24px_60px_-40px_rgba(15,23,42,0.3)] backdrop-blur-sm sm:flex-row sm:items-center">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">
                Next move
              </p>
              <p className="mt-2 text-sm text-slate-600">
                Tweak the profile, then jump into discovery.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <Button asChild className="rounded-full bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm transition-all hover:scale-105">
                <Link href="/profile-new">
                  Open profile studio
                  <ArrowRight className="size-4 ml-1.5" />
                </Link>
              </Button>
              <Button asChild variant="outline" className="rounded-full bg-white/80 dark:bg-white/5 border-slate-200 dark:border-white/10">
                <Link href={getProductHomeHref()}>Explore Tierloom</Link>
              </Button>
            </div>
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
          <h2 className="font-heading text-3xl font-semibold tracking-[-0.03em] text-slate-950 dark:text-white">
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

        <form className="space-y-5" onSubmit={(e) => e.preventDefault()}>
          {currentStep === 0 ? (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field
                  label="Tagline"
                  hint="A short line for cards and compact profile surfaces."
                  error={form.formState.errors.tagline?.message}
                >
                  <AuthInput
                    {...form.register("tagline")}
                    maxLength={150}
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
                    maxLength={160}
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
                <Controller
                  control={form.control}
                  name="bio"
                  render={({ field }) => (
                    <div className="auth-input-surface rounded-[1rem] border border-slate-200/80 p-1 focus-within:border-slate-300 focus-within:ring-4 focus-within:ring-slate-100 dark:border-white/10 dark:focus-within:border-white/20 dark:focus-within:ring-white/5">
                      <TiptapRichTextEditor
                        value={field.value || ""}
                        onChange={(val) => field.onChange(val)}
                        placeholder="Tell brands what you make, how you think, and what kinds of collaborations fit best."
                        editorClassName="min-h-[128px] max-h-[240px] overflow-y-auto scrollbar-hide w-full px-3.5 py-3 text-[0.95rem] text-slate-950 dark:text-white outline-none prose-composer"
                      />
                    </div>
                  )}
                />
              </Field>

              <div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-4">
                <Field
                  label="Gender"
                  optional
                  error={form.formState.errors.gender?.message}
                >
                  <Controller
                    control={form.control}
                    name="gender"
                    render={({ field }) => (
                      <Select
                        value={field.value || ""}
                        onValueChange={(value) =>
                          field.onChange(value || undefined)
                        }
                      >
                        <SelectTrigger className="h-11 rounded-[1rem]">
                          <SelectValue placeholder="Select gender" />
                        </SelectTrigger>
                        <SelectContent>
                          {GENDERS.map((gender) => (
                            <SelectItem key={gender} value={gender}>
                              {formatEnumLabel(gender)}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                </Field>

                <Field
                  label="City"
                  optional
                  error={form.formState.errors.city?.message}
                >
                  <AuthInput
                    {...form.register("city")}
                    maxLength={120}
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
                    maxLength={120}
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
                    maxLength={120}
                    placeholder="India"
                    error={Boolean(form.formState.errors.country)}
                  />
                </Field>
              </div>
            </>
          ) : null}

          {currentStep === 1 ? (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field
                  label="Primary platform"
                  error={form.formState.errors.primaryPlatform?.message}
                >
                  <Controller
                    control={form.control}
                    name="primaryPlatform"
                    render={({ field }) => (
                      <Select
                        value={field.value || ""}
                        onValueChange={field.onChange}
                      >
                        <SelectTrigger className="h-11 rounded-[1rem]">
                          <SelectValue placeholder="Choose a platform" />
                        </SelectTrigger>
                        <SelectContent>
                          {PLATFORM_TYPES.map((platform) => (
                            <SelectItem key={platform} value={platform}>
                              {formatEnumLabel(platform)}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                </Field>

                <Field
                  label="Content style"
                  optional
                  error={form.formState.errors.contentStyle?.message}
                >
                  <AuthInput
                    {...form.register("contentStyle")}
                    maxLength={120}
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
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                <Field
                  label="Minimum rate"
                  optional
                  error={form.formState.errors.minRate?.message}
                >
                  <AuthInput
                    {...form.register("minRate", {
                      onChange: (event) => {
                        event.target.value = digitsOnly(event.target.value);
                      },
                    })}
                    inputMode="numeric"
                    pattern="[0-9]*"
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
                    {...form.register("maxRate", {
                      onChange: (event) => {
                        event.target.value = digitsOnly(event.target.value);
                      },
                    })}
                    inputMode="numeric"
                    pattern="[0-9]*"
                    placeholder="50000"
                    error={Boolean(form.formState.errors.maxRate)}
                  />
                </Field>

                <Field
                  label="Currency"
                  error={form.formState.errors.currency?.message}
                >
                  <Controller
                    control={form.control}
                    name="currency"
                    render={({ field }) => (
                      <Select value={field.value} onValueChange={field.onChange}>
                        <SelectTrigger className="h-11 rounded-[1rem]">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {CURRENCIES.map((currency) => (
                            <SelectItem key={currency} value={currency}>
                              {currency}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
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
                      getCurrentValue={() => form.getValues("skills")}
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
                      getCurrentValue={() => form.getValues("tags")}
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
                className="rounded-full bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm transition-all hover:-translate-y-[1px]"
                onClick={() => void goNextStep()}
                disabled={form.formState.isValidating || form.formState.isSubmitting}
              >
                Continue
              </Button>
            ) : (
              <Button
                type="button"
                className="rounded-full bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm transition-all hover:-translate-y-[1px]"
                onClick={() => void form.handleSubmit(onSubmit)()}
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
