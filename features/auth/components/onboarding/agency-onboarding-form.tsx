"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { useOnboardAgencyMutation } from "@/redux/features/auth/authApi";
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
  AGENCY_ONBOARDING_STEPS,
  CONTENT_CATEGORIES,
} from "@/features/auth/constants";
import {
  agencyOnboardingSchema,
  type AgencyOnboardingValues,
} from "@/features/auth/schemas";
import type { CurrentUser, OrganizationOnboardingResult } from "@/features/auth/types";
import {
  buildAgencyDefaults,
  formatEnumLabel,
  getOwnedWorkspace,
  getProductHomeHref,
  slugify,
  toAgencyPayload,
} from "@/features/auth/utils";
import { updateSessionOnboarding } from "@/lib/session";

const agencyStepDescriptions = [
  "Establish the agency identity clients and creators will trust before entering your network.",
  "Clarify what the agency actually does so service fit is visible from the first touchpoint.",
  "Create the workspace that turns the agency into an operational team account, not just a profile.",
] as const;

const agencyStepFields: Array<Array<keyof AgencyOnboardingValues>> = [
  ["agencyName", "description", "websiteUrl", "country", "city"],
  ["specializations", "serviceOfferings"],
  ["workspaceName", "workspaceSlug", "contactEmail", "contactPhone"],
];

const serviceSuggestions = [
  "Campaign Management",
  "Talent Scouting",
  "Creative Strategy",
  "Reporting",
  "Brand Partnerships",
  "Negotiation Support",
];

export function AgencyOnboardingForm({ user }: { user: CurrentUser }) {
  const workspace = getOwnedWorkspace(user, "AGENCY");
  const defaults = useMemo(
    () =>
      buildAgencyDefaults(
        user.agencyProfile,
        workspace,
      ) as AgencyOnboardingValues,
    [user.agencyProfile, workspace],
  );

  const form = useForm<AgencyOnboardingValues>({
    resolver: zodResolver(agencyOnboardingSchema as never),
    defaultValues: defaults,
  });

  const [onboardAgency] = useOnboardAgencyMutation();

  const [currentStep, setCurrentStep] = useState(0);
  const [submissionError, setSubmissionError] = useState<string | null>(null);
  const [completion, setCompletion] =
    useState<OrganizationOnboardingResult | null>(null);
  const [slugEdited, setSlugEdited] = useState(Boolean(defaults.workspaceSlug));

  const agencyName = useWatch({ control: form.control, name: "agencyName" });
  const workspaceName = useWatch({ control: form.control, name: "workspaceName" });

  useEffect(() => {
    form.reset(defaults);
  }, [defaults, form]);

  useEffect(() => {
    if (slugEdited) {
      return;
    }

    const source = workspaceName || agencyName;
    form.setValue("workspaceSlug", slugify(source), { shouldDirty: false });
  }, [agencyName, form, slugEdited, workspaceName]);

  async function goNextStep() {
    const isValid = await form.trigger(agencyStepFields[currentStep]);

    if (isValid) {
      setCurrentStep((step) =>
        Math.min(step + 1, AGENCY_ONBOARDING_STEPS.length - 1),
      );
    }
  }

  async function onSubmit(values: AgencyOnboardingValues) {
    setSubmissionError(null);

    try {
      const profile = await onboardAgency(toAgencyPayload(values)).unwrap();
      await updateSessionOnboarding(true);
      setCompletion(profile);
    } catch (error) {
      const err = error as { data?: { message?: string; errors?: Record<string, string> } };
      setSubmissionError(err.data?.message ?? "We could not save your agency profile.");

      Object.entries(err.data?.errors ?? {}).forEach(([field, message]) => {
        if (field in values) {
          form.setError(field as keyof AgencyOnboardingValues, { type: "server", message });
        }
      });
    }
  }

  if (completion) {
    return (
      <OnboardingShell
        role="AGENCY"
        title="Your agency workspace is ready."
        description="The agency user is now connected to an agency profile and workspace, so relationships, team roles, and client-side operations can live in a proper organizational context."
        steps={AGENCY_ONBOARDING_STEPS}
        currentStep={AGENCY_ONBOARDING_STEPS.length - 1}
        sidebar={
          <div className="rounded-[2rem] border border-slate-200/70 dark:border-white/10 bg-slate-100/90 dark:bg-slate-950/30 p-5 backdrop-blur-md">
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-cyan-700 dark:text-cyan-100">
              Workspace
            </p>
            <p className="font-heading mt-3 text-2xl font-semibold text-slate-950 dark:text-white">
              {completion.workspace?.name ?? "Created"}
            </p>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              {completion.workspace?.slug ? `/${completion.workspace.slug}` : "Auto-generated slug"}
            </p>
          </div>
        }
      >
        <div className="space-y-6">
          <FormNotice
            tone="success"
            title="Agency onboarding completed"
            description="Your team can now manage creator and brand relationships from a dedicated workspace layer."
          />

          <div className="rounded-[1.75rem] border border-slate-200 bg-slate-50 p-5">
            <p className="text-sm font-medium text-slate-500">Next best move</p>
            <p className="font-heading mt-2 text-3xl font-semibold text-slate-950">
              Add internal operators and start structuring service workflows.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <Button asChild className="rounded-full bg-slate-950 text-white hover:bg-slate-800">
              <Link href={getProductHomeHref()}>Open Pulse</Link>
            </Button>
            <Button asChild variant="outline" className="rounded-full">
              <Link href="/login?role=AGENCY">Open login</Link>
            </Button>
          </div>
        </div>
      </OnboardingShell>
    );
  }

  return (
    <OnboardingShell
      role="AGENCY"
      title="Set up the agency layer that manages both talent and brands."
      description="The backend treats agencies as first-class identities with their own profile, relationships, and workspace. This flow is built around that exact model."
      steps={AGENCY_ONBOARDING_STEPS}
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
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{user.email}</p>
          </div>

          <div className="rounded-[2rem] border border-slate-200/70 dark:border-white/10 bg-slate-100/90 dark:bg-slate-950/30 p-5 backdrop-blur-md">
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-cyan-700 dark:text-cyan-100">
              Why this step matters
            </p>
            <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-300">
              {agencyStepDescriptions[currentStep]}
            </p>
          </div>
        </div>
      }
    >
      <div className="space-y-6">
        <div className="space-y-2">
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">
            {AGENCY_ONBOARDING_STEPS[currentStep]}
          </p>
          <h2 className="font-heading text-3xl font-semibold tracking-[-0.03em] text-slate-950">
            {currentStep === 0 && "Define the agency identity"}
            {currentStep === 1 && "Show what the agency delivers"}
            {currentStep === 2 && "Set up the workspace and contact layer"}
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
                  label="Agency name"
                  error={form.formState.errors.agencyName?.message}
                >
                  <AuthInput
                    {...form.register("agencyName")}
                    placeholder="Growth Partners Agency"
                    error={Boolean(form.formState.errors.agencyName)}
                  />
                </Field>

                <Field
                  label="Tagline"
                  optional
                  error={form.formState.errors.tagline?.message}
                >
                  <AuthInput
                    {...form.register("tagline")}
                    placeholder="Operators for creator-led growth"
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
                  placeholder="Explain the agency model, who you serve, and the kinds of creator or brand engagements you manage."
                  error={Boolean(form.formState.errors.description)}
                />
              </Field>

              <div className="grid gap-5 sm:grid-cols-3">
                <Field
                  label="Website"
                  optional
                  error={form.formState.errors.websiteUrl?.message}
                >
                  <AuthInput
                    {...form.register("websiteUrl")}
                    placeholder="https://example.com"
                    error={Boolean(form.formState.errors.websiteUrl)}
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

                <Field
                  label="City"
                  optional
                  error={form.formState.errors.city?.message}
                >
                  <AuthInput
                    {...form.register("city")}
                    placeholder="Mumbai"
                    error={Boolean(form.formState.errors.city)}
                  />
                </Field>
              </div>
            </>
          ) : null}

          {currentStep === 1 ? (
            <>
              <Field
                label="Specializations"
                error={form.formState.errors.specializations?.message}
              >
                <Controller
                  control={form.control}
                  name="specializations"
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
                label="Service offerings"
                error={form.formState.errors.serviceOfferings?.message}
              >
                <Controller
                  control={form.control}
                  name="serviceOfferings"
                  render={({ field }) => (
                    <TagsInput
                      placeholder="Add a service"
                      suggestions={serviceSuggestions}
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
              <div className="grid gap-5 sm:grid-cols-2">
                <Field
                  label="Workspace name"
                  optional
                  hint="Defaults to your agency name if left blank."
                  error={form.formState.errors.workspaceName?.message}
                >
                  <AuthInput
                    {...form.register("workspaceName")}
                    placeholder="Growth Partners Workspace"
                    error={Boolean(form.formState.errors.workspaceName)}
                  />
                </Field>

                <Field
                  label="Workspace slug"
                  optional
                  hint="Auto-suggested from your agency or workspace name."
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
                    placeholder="growth-partners"
                    error={Boolean(form.formState.errors.workspaceSlug)}
                  />
                </Field>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <Field
                  label="Contact email"
                  optional
                  error={form.formState.errors.contactEmail?.message}
                >
                  <AuthInput
                    {...form.register("contactEmail")}
                    placeholder="ops@agency.com"
                    error={Boolean(form.formState.errors.contactEmail)}
                  />
                </Field>

                <Field
                  label="Contact phone"
                  optional
                  error={form.formState.errors.contactPhone?.message}
                >
                  <AuthInput
                    {...form.register("contactPhone")}
                    placeholder="+91 90000 00000"
                    error={Boolean(form.formState.errors.contactPhone)}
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

            {currentStep < AGENCY_ONBOARDING_STEPS.length - 1 ? (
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
                  ? "Saving agency workspace..."
                  : "Complete agency onboarding"}
              </Button>
            )}
          </div>
        </form>
      </div>
    </OnboardingShell>
  );
}
