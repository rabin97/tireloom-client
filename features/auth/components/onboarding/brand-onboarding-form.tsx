"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowRight,
  BadgeCheck,
  Compass,
  FolderKanban,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";

import { Button } from "@/components/ui/button";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useOnboardBrandMutation } from "@/redux/features/auth/authApi";
import {
  AuthInput,
  AuthTextarea,
  ChipMultiSelect,
  Field,
  FormNotice,
  TagsInput,
} from "@/features/auth/components/auth-form-primitives";
import { OnboardingShell } from "@/features/auth/components/onboarding/onboarding-shell";
import {
  BRAND_ONBOARDING_STEPS,
  COMPANY_SIZES,
  CONTENT_CATEGORIES,
  CREATOR_TIERS,
  CURRENCIES,
  PLATFORM_TYPES,
} from "@/features/auth/constants";
import {
  brandOnboardingSchema,
  type BrandOnboardingValues,
} from "@/features/auth/schemas";
import type {
  CurrentUser,
  OrganizationOnboardingResult,
} from "@/features/auth/types";
import {
  buildBrandDefaults,
  formatEnumLabel,
  getOwnedWorkspace,
  getProductHomeHref,
  slugify,
  toBrandPayload,
} from "@/features/auth/utils";
import { updateSessionOnboarding } from "@/lib/session";

const brandStepDescriptions = [
  "Define the company identity and brand context that creators will evaluate before applying or responding.",
  "Teach the marketplace who you want to work with so discovery and ranking feel intentional.",
  "Create the workspace and operator layer that powers multi-seat campaign execution.",
] as const;

const brandStepFields: Array<Array<keyof BrandOnboardingValues>> = [
  ["companyName", "industry", "websiteUrl", "description"],
  [
    "targetNiches",
    "preferredPlatforms",
    "preferredCreatorTiers",
    "targetAudienceCountries",
  ],
  [
    "workspaceName",
    "workspaceSlug",
    "operatingIn",
    "avgCampaignBudget",
    "currency",
  ],
];

const countrySuggestions = [
  "India",
  "United States",
  "United Kingdom",
  "UAE",
  "Singapore",
];

const digitsOnly = (value: string, maxLength?: number) => {
  const digits = value.replace(/\D/g, "");
  return typeof maxLength === "number" ? digits.slice(0, maxLength) : digits;
};

export function BrandOnboardingForm({ user }: { user: CurrentUser }) {
  const workspace = getOwnedWorkspace(user, "BRAND");
  const defaults = useMemo(
    () =>
      buildBrandDefaults(user.brandProfile, workspace) as BrandOnboardingValues,
    [user.brandProfile, workspace],
  );

  const form = useForm<BrandOnboardingValues>({
    resolver: zodResolver(brandOnboardingSchema as never),
    defaultValues: defaults,
  });

  const [onboardBrand] = useOnboardBrandMutation();

  const [currentStep, setCurrentStep] = useState(0);
  const [submissionError, setSubmissionError] = useState<string | null>(null);
  const [completion, setCompletion] =
    useState<OrganizationOnboardingResult | null>(null);
  const [slugEdited, setSlugEdited] = useState(Boolean(defaults.workspaceSlug));

  const companyName = useWatch({ control: form.control, name: "companyName" });
  const workspaceName = useWatch({
    control: form.control,
    name: "workspaceName",
  });

  useEffect(() => {
    form.reset(defaults);
  }, [defaults, form]);

  useEffect(() => {
    if (slugEdited) {
      return;
    }

    const source = workspaceName || companyName;
    form.setValue("workspaceSlug", slugify(source), { shouldDirty: false });
  }, [companyName, form, slugEdited, workspaceName]);

  async function goNextStep() {
    const isValid = await form.trigger(brandStepFields[currentStep]);

    if (isValid) {
      setCurrentStep((step) =>
        Math.min(step + 1, BRAND_ONBOARDING_STEPS.length - 1),
      );
    }
  }

  async function onSubmit(values: BrandOnboardingValues) {
    setSubmissionError(null);

    try {
      const profile = await onboardBrand(toBrandPayload(values)).unwrap();
      await updateSessionOnboarding(true);
      setCompletion(profile);
    } catch (error) {
      const err = error as {
        data?: { message?: string; errors?: Record<string, string> };
      };
      setSubmissionError(
        err.data?.message ?? "We could not save your brand profile.",
      );

      Object.entries(err.data?.errors ?? {}).forEach(([field, message]) => {
        if (field in values) {
          form.setError(field as keyof BrandOnboardingValues, {
            type: "server",
            message,
          });
        }
      });
    }
  }

  if (completion) {
    const workspaceHref = completion.workspace?.slug
      ? `/workspace/${completion.workspace.slug}`
      : getProductHomeHref();

    return (
      <OnboardingShell
        role="BRAND"
        title="Your brand team is ready to launch on Tierloom."
        description="You now have the workspace layer Tierloom uses for creator discovery, briefing, approvals, and team coordination, so the brand can operate like a real campaign engine."
        steps={BRAND_ONBOARDING_STEPS}
        currentStep={BRAND_ONBOARDING_STEPS.length - 1}
        sidebar={
          <div className="space-y-4">
            <div className="rounded-[2rem] border border-slate-200/70 dark:border-white/10 bg-slate-100/90 dark:bg-slate-950/30 p-5 backdrop-blur-md">
              <p className="text-sm font-semibold uppercase tracking-[0.24em] text-cyan-700 dark:text-cyan-100">
                Workspace
              </p>
              <p className="font-heading mt-3 text-2xl font-semibold text-slate-950 dark:text-white">
                {completion.workspace?.name ?? "Created"}
              </p>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                {completion.workspace?.slug
                  ? `/${completion.workspace.slug}`
                  : "Auto-generated slug"}
              </p>
            </div>

            <div className="rounded-[2rem] border border-cyan-200/80 bg-cyan-50/80 p-5 backdrop-blur-md">
              <p className="text-sm font-semibold uppercase tracking-[0.24em] text-cyan-800">
                Unlocked on Tierloom
              </p>
              <div className="mt-4 space-y-3 text-sm text-cyan-950">
                <div className="flex items-center gap-3">
                  <div className="rounded-full bg-white/80 p-2">
                    <Compass className="size-4" />
                  </div>
                  <span>Creator discovery with brand-fit signals</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="rounded-full bg-white/80 p-2">
                    <FolderKanban className="size-4" />
                  </div>
                  <span>Campaign briefs and approval flow</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="rounded-full bg-white/80 p-2">
                    <Users className="size-4" />
                  </div>
                  <span>Workspace for operators and collaborators</span>
                </div>
              </div>
            </div>
          </div>
        }
      >
        <div className="space-y-6">
          <div className="rounded-[2rem] border border-cyan-200/80 bg-cyan-50/80 p-6">
            <div className="flex items-start gap-4">
              <div className="rounded-full bg-white/90 p-3 text-cyan-800 shadow-sm">
                <BadgeCheck className="size-6" />
              </div>
              <div className="space-y-2">
                <p className="text-lg font-semibold text-cyan-950">
                  Brand workspace launched
                </p>
                <p className="max-w-2xl text-sm leading-7 text-cyan-950/80">
                  Your team can now organize creators, shape campaign briefs,
                  and run approvals inside one operating layer.
                </p>
              </div>
            </div>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <div className="rounded-[1.75rem] border border-slate-200 bg-white/80 p-5 shadow-[0_24px_60px_-40px_rgba(15,23,42,0.3)] backdrop-blur-sm">
              <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">
                Workspace address
              </p>
              <p className="font-heading mt-3 text-3xl font-semibold tracking-[-0.03em] text-slate-950">
                {completion.workspace?.slug
                  ? `/${completion.workspace.slug}`
                  : "/workspace"}
              </p>
              <p className="mt-3 text-sm leading-7 text-slate-600">
                This is where campaign setup, internal approvals, and creator
                collaboration can now live.
              </p>
            </div>

            <div className="rounded-[1.75rem] border border-slate-200 bg-white/80 p-5 shadow-[0_24px_60px_-40px_rgba(15,23,42,0.3)] backdrop-blur-sm">
              <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">
                Best next move
              </p>
              <h3 className="font-heading mt-3 text-2xl font-semibold tracking-[-0.03em] text-slate-950">
                Invite your first operator, then start building the brief.
              </h3>
              <p className="mt-3 text-sm leading-7 text-slate-600">
                Bring in the teammate who owns approvals or creator sourcing,
                then move into discovery and turn your first campaign into a
                live workspace.
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <Button
              asChild
              className="rounded-full bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm transition-all hover:-translate-y-[1px]"
            >
              <Link href={workspaceHref}>
                Open workspace
                <ArrowRight className="size-4 ml-1.5" />
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              className="rounded-full bg-white/80 dark:bg-white/5 border-slate-200 dark:border-white/10"
            >
              <Link href={getProductHomeHref()}>Explore our platform</Link>
            </Button>
          </div>
        </div>
      </OnboardingShell>
    );
  }

  return (
    <OnboardingShell
      role="BRAND"
      title="Create the brand operating layer behind your creator programs."
      description="This flow mirrors the backend split between user identity and organization context. First we shape the brand, then we capture targeting, then we stand up the workspace where the team will operate."
      steps={BRAND_ONBOARDING_STEPS}
      currentStep={currentStep}
      sidebar={
        <div className="space-y-4">
          <div className="rounded-[2rem] border border-slate-200/70 dark:border-white/10 bg-slate-100/90 dark:bg-slate-950/30 p-5 backdrop-blur-md">
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-cyan-700 dark:text-cyan-100">
              Account owner
            </p>
            <p className="font-heading mt-3 text-2xl font-semibold text-slate-950 dark:text-white">
              {user.firstName} {user.lastName}
            </p>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              {user.email}
            </p>
          </div>

          <div className="rounded-[2rem] border border-slate-200/70 dark:border-white/10 bg-slate-100/90 dark:bg-slate-950/30 p-5 backdrop-blur-md">
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-cyan-700 dark:text-cyan-100">
              Why this step matters
            </p>
            <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-300">
              {brandStepDescriptions[currentStep]}
            </p>
          </div>
        </div>
      }
    >
      <div className="space-y-6">
        <div className="space-y-2">
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">
            {BRAND_ONBOARDING_STEPS[currentStep]}
          </p>
          <h2 className="font-heading text-3xl font-semibold tracking-[-0.03em] text-slate-950 dark:text-white">
            {currentStep === 0 &&
              "Define the brand buyers and creators will meet"}
            {currentStep === 1 && "Set the targeting rules for creator fit"}
            {currentStep === 2 && "Stand up the workspace your team will use"}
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
                  label="Company name"
                  error={form.formState.errors.companyName?.message}
                >
                  <AuthInput
                    {...form.register("companyName")}
                    maxLength={100}
                    placeholder="Tierloom Labs"
                    error={Boolean(form.formState.errors.companyName)}
                  />
                </Field>

                <Field
                  label="Tagline"
                  optional
                  error={form.formState.errors.tagline?.message}
                >
                  <AuthInput
                    {...form.register("tagline")}
                    maxLength={150}
                    placeholder="Creator intelligence platform"
                    error={Boolean(form.formState.errors.tagline)}
                  />
                </Field>
              </div>

              <Field
                label="Description"
                optional
                error={form.formState.errors.description?.message}
              >
                <AuthTextarea
                  {...form.register("description")}
                  maxLength={2000}
                  placeholder="Describe what the brand sells, how it works with creators, and the kinds of outcomes it values."
                  error={Boolean(form.formState.errors.description)}
                />
              </Field>

              <div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-4">
                <Field
                  label="Website"
                  optional
                  error={form.formState.errors.websiteUrl?.message}
                >
                  <AuthInput
                    {...form.register("websiteUrl")}
                    type="url"
                    inputMode="url"
                    placeholder="https://example.com"
                    error={Boolean(form.formState.errors.websiteUrl)}
                  />
                </Field>

                <Field
                  label="Company size"
                  optional
                  error={form.formState.errors.companySize?.message}
                >
                  <Controller
                    control={form.control}
                    name="companySize"
                    render={({ field }) => (
                      <Select
                        value={field.value || ""}
                        onValueChange={(val) => field.onChange(val || undefined)}
                      >
                        <SelectTrigger className="h-11 rounded-[1rem]">
                          <SelectValue placeholder="Select size" />
                        </SelectTrigger>
                        <SelectContent>
                          {COMPANY_SIZES.map((size) => (
                            <SelectItem key={size} value={size}>
                              {size}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                </Field>

                <Field
                  label="Founded year"
                  optional
                  error={form.formState.errors.foundedYear?.message}
                >
                  <AuthInput
                    {...form.register("foundedYear", {
                      onChange: (event) => {
                        event.target.value = digitsOnly(event.target.value, 4);
                      },
                    })}
                    inputMode="numeric"
                    maxLength={4}
                    pattern="[0-9]{4}"
                    placeholder="2023"
                    error={Boolean(form.formState.errors.foundedYear)}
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

              <Field
                label="Headquarters"
                optional
                error={form.formState.errors.headquarters?.message}
              >
                <AuthInput
                  {...form.register("headquarters")}
                  placeholder="Bengaluru"
                  error={Boolean(form.formState.errors.headquarters)}
                />
              </Field>

              <Field
                label="Industry"
                error={form.formState.errors.industry?.message}
              >
                <Controller
                  control={form.control}
                  name="industry"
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
            </>
          ) : null}

          {currentStep === 1 ? (
            <>
              <Field
                label="Target niches"
                error={form.formState.errors.targetNiches?.message}
              >
                <Controller
                  control={form.control}
                  name="targetNiches"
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
                label="Preferred platforms"
                error={form.formState.errors.preferredPlatforms?.message}
              >
                <Controller
                  control={form.control}
                  name="preferredPlatforms"
                  render={({ field }) => (
                    <ChipMultiSelect
                      options={PLATFORM_TYPES.map((item) => ({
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
                label="Preferred creator tiers"
                optional
                error={form.formState.errors.preferredCreatorTiers?.message}
              >
                <Controller
                  control={form.control}
                  name="preferredCreatorTiers"
                  render={({ field }) => (
                    <ChipMultiSelect
                      options={CREATOR_TIERS.map((item) => ({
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
                label="Target audience countries"
                optional
                error={form.formState.errors.targetAudienceCountries?.message}
              >
                <Controller
                  control={form.control}
                  name="targetAudienceCountries"
                  render={({ field }) => (
                    <TagsInput
                      placeholder="Add a country"
                      suggestions={countrySuggestions}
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
              <div className="grid gap-4 sm:grid-cols-2">
                <Field
                  label="Workspace name"
                  optional
                  hint="Defaults to your company name if you leave it blank."
                  error={form.formState.errors.workspaceName?.message}
                >
                  <AuthInput
                    {...form.register("workspaceName")}
                    placeholder="Tierloom Team"
                    error={Boolean(form.formState.errors.workspaceName)}
                  />
                </Field>

                <Field
                  label="Workspace slug"
                  optional
                  hint="Auto-suggested from your company or workspace name."
                  error={form.formState.errors.workspaceSlug?.message}
                >
                  <AuthInput
                    {...form.register("workspaceSlug")}
                    onChange={(event) => {
                      setSlugEdited(true);
                      form.setValue("workspaceSlug", event.target.value, {
                        shouldDirty: true,
                        shouldValidate: true,
                      });
                    }}
                    placeholder="tierloom-team"
                    error={Boolean(form.formState.errors.workspaceSlug)}
                  />
                </Field>
              </div>

              <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_12rem]">
                <div>
                  <Field
                    label="Average campaign budget"
                    optional
                    error={form.formState.errors.avgCampaignBudget?.message}
                  >
                    <AuthInput
                      {...form.register("avgCampaignBudget", {
                        onChange: (event) => {
                          event.target.value = digitsOnly(event.target.value);
                        },
                      })}
                      inputMode="numeric"
                      pattern="[0-9]*"
                      placeholder="150000"
                      error={Boolean(form.formState.errors.avgCampaignBudget)}
                    />
                  </Field>
                </div>

                <div>
                  <Field
                    label="Currency"
                    error={form.formState.errors.currency?.message}
                  >
                    <Controller
                      control={form.control}
                      name="currency"
                      render={({ field }) => (
                        <Select
                          value={field.value}
                          onValueChange={field.onChange}
                        >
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
              </div>

              <Field
                label="Operating countries"
                optional
                error={form.formState.errors.operatingIn?.message}
              >
                <Controller
                  control={form.control}
                  name="operatingIn"
                  render={({ field }) => (
                    <TagsInput
                      placeholder="Add an operating country"
                      suggestions={countrySuggestions}
                      value={field.value}
                      onChange={field.onChange}
                    />
                  )}
                />
              </Field>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field
                  label="Instagram URL"
                  optional
                  error={form.formState.errors.instagramUrl?.message}
                >
                  <AuthInput
                    {...form.register("instagramUrl")}
                    type="url"
                    inputMode="url"
                    placeholder="https://instagram.com/brand"
                    error={Boolean(form.formState.errors.instagramUrl)}
                  />
                </Field>

                <Field
                  label="LinkedIn URL"
                  optional
                  error={form.formState.errors.linkedinUrl?.message}
                >
                  <AuthInput
                    {...form.register("linkedinUrl")}
                    type="url"
                    inputMode="url"
                    placeholder="https://linkedin.com/company/brand"
                    error={Boolean(form.formState.errors.linkedinUrl)}
                  />
                </Field>
              </div>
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

            {currentStep < BRAND_ONBOARDING_STEPS.length - 1 ? (
              <Button
                type="button"
                className="rounded-full bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm transition-all hover:-translate-y-[1px]"
                onClick={() => void goNextStep()}
                disabled={
                  form.formState.isValidating || form.formState.isSubmitting
                }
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
                  ? "Saving brand workspace..."
                  : "Complete brand onboarding"}
              </Button>
            )}
          </div>
        </form>
      </div>
    </OnboardingShell>
  );
}
