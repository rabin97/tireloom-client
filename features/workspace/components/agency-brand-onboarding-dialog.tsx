"use client";

import Link from "next/link";
import { ArrowRight, BadgeCheck, Building2, Plus } from "lucide-react";
import { useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AuthInput,
  AuthTextarea,
  ChipMultiSelect,
  Field,
  TagsInput,
} from "@/features/auth/components/auth-form-primitives";
import {
  CONTENT_CATEGORIES,
  PLATFORM_TYPES,
} from "@/features/auth/constants";
import { formatEnumLabel } from "@/features/auth/utils";
import {
  type AgencyBrandOnboardingInput,
  type StoredAgencyBrand,
} from "@/features/workspace/agency-brand-store";
import type { WorkspaceBrand } from "@/features/workspace/data";
import { cn } from "@/lib/utils";

type AgencyBrandOnboardingDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  workspaceSlug: string;
  existingBrands: WorkspaceBrand[];
  onBrandCreated: (input: AgencyBrandOnboardingInput) => Promise<StoredAgencyBrand>;
};

type BrandDraft = AgencyBrandOnboardingInput;

type BrandDraftErrors = Partial<Record<keyof BrandDraft, string>>;

const initialDraft: BrandDraft = {
  companyName: "",
  websiteUrl: "",
  industry: [],
  country: "",
  operatingIn: [],
  targetNiches: [],
  preferredPlatforms: [],
  avgCampaignBudget: "",
  summary: "",
};

const countrySuggestions = [
  "India",
  "United States",
  "United Kingdom",
  "UAE",
  "Singapore",
];

const stepLabels = ["Brand basics", "Creator fit"] as const;

function isValidUrl(value?: string) {
  if (!value?.trim()) return true;

  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function hasDuplicateBrandName(name: string, brands: WorkspaceBrand[]) {
  const normalizedName = name.trim().toLowerCase();
  return brands.some((brand) => brand.name.trim().toLowerCase() === normalizedName);
}

export function AgencyBrandOnboardingDialog({
  open,
  onOpenChange,
  workspaceSlug,
  existingBrands,
  onBrandCreated,
}: AgencyBrandOnboardingDialogProps) {
  const [draft, setDraft] = useState<BrandDraft>(initialDraft);
  const [errors, setErrors] = useState<BrandDraftErrors>({});
  const [currentStep, setCurrentStep] = useState(0);
  const [createdBrand, setCreatedBrand] = useState<StoredAgencyBrand | null>(
    null,
  );
  const [submissionError, setSubmissionError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const categoryOptions = useMemo(
    () =>
      CONTENT_CATEGORIES.map((item) => ({
        value: item,
        label: formatEnumLabel(item),
      })),
    [],
  );

  const platformOptions = useMemo(
    () =>
      PLATFORM_TYPES.map((item) => ({
        value: item,
        label: formatEnumLabel(item),
      })),
    [],
  );

  function resetDialog() {
    setDraft(initialDraft);
    setErrors({});
    setCurrentStep(0);
    setCreatedBrand(null);
    setSubmissionError(null);
    setIsSubmitting(false);
  }

  function updateDraft<K extends keyof BrandDraft>(
    key: K,
    value: BrandDraft[K],
  ) {
    setDraft((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  }

  function validateStep(step: number) {
    const nextErrors: BrandDraftErrors = {};
    const companyName = draft.companyName.trim();

    if (step === 0) {
      if (companyName.length < 2) {
        nextErrors.companyName = "Brand name must be at least 2 characters.";
      } else if (hasDuplicateBrandName(companyName, existingBrands)) {
        nextErrors.companyName = "This workspace already has that brand.";
      }

      if (draft.industry.length === 0) {
        nextErrors.industry = "Pick at least one industry.";
      }

      if (!isValidUrl(draft.websiteUrl)) {
        nextErrors.websiteUrl = "Enter a valid website URL.";
      }
    }

    if (step === 1) {
      if (draft.targetNiches.length === 0) {
        nextErrors.targetNiches = "Pick at least one target niche.";
      }

      if (draft.preferredPlatforms.length === 0) {
        nextErrors.preferredPlatforms = "Pick at least one preferred platform.";
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  function handleContinue() {
    if (!validateStep(currentStep)) return;
    setCurrentStep((step) => Math.min(step + 1, stepLabels.length - 1));
  }

  async function handleCreateBrand() {
    if (!validateStep(currentStep)) return;

    setSubmissionError(null);
    setIsSubmitting(true);

    try {
      const brand = await onBrandCreated(draft);
      setCreatedBrand(brand);
    } catch (error) {
      setSubmissionError(
        error instanceof Error
          ? error.message
          : "We could not add this brand right now.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  function closeDialog() {
    onOpenChange(false);
    resetDialog();
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        onOpenChange(nextOpen);

        if (!nextOpen) {
          resetDialog();
        }
      }}
    >
      <DialogContent className="max-h-[92vh] max-w-3xl overflow-hidden p-0">
        <DialogHeader className="border-b border-slate-200/70 pb-5 dark:border-white/10">
          <div className="mb-3 flex size-11 items-center justify-center rounded-2xl bg-slate-950 text-white dark:bg-white dark:text-slate-950">
            {createdBrand ? (
              <BadgeCheck className="size-5" />
            ) : (
              <Building2 className="size-5" />
            )}
          </div>
          <DialogTitle>
            {createdBrand
              ? `${createdBrand.name} is ready in this agency workspace`
              : "Add a client brand"}
          </DialogTitle>
          <DialogDescription>
            {createdBrand
              ? "The brand now has its own tab and campaign board inside the agency workspace."
              : "Onboard a brand context for agency-led campaigns, targeting, and brief setup."}
          </DialogDescription>
        </DialogHeader>

        {createdBrand ? (
          <div className="max-h-[60vh] overflow-y-auto px-6 py-6">
            <div className="rounded-[1.5rem] border border-emerald-200/80 bg-emerald-50/80 p-5 text-emerald-950">
              <p className="text-sm font-semibold uppercase tracking-[0.18em]">
                Brand added
              </p>
              <h3 className="font-heading mt-3 text-3xl font-semibold tracking-[-0.04em]">
                {createdBrand.name}
              </h3>
              <p className="mt-2 text-sm leading-6 text-emerald-900/80">
                {createdBrand.summary}
              </p>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              <div className="rounded-[1.1rem] border border-slate-200/70 bg-white/84 p-4 dark:border-white/10 dark:bg-white/[0.04]">
                <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-slate-500">
                  Industry
                </p>
                <p className="mt-2 text-sm font-semibold text-slate-950 dark:text-white">
                  {createdBrand.category}
                </p>
              </div>
              <div className="rounded-[1.1rem] border border-slate-200/70 bg-white/84 p-4 dark:border-white/10 dark:bg-white/[0.04]">
                <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-slate-500">
                  Market
                </p>
                <p className="mt-2 text-sm font-semibold text-slate-950 dark:text-white">
                  {createdBrand.market}
                </p>
              </div>
              <div className="rounded-[1.1rem] border border-slate-200/70 bg-white/84 p-4 dark:border-white/10 dark:bg-white/[0.04]">
                <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-slate-500">
                  Campaigns
                </p>
                <p className="mt-2 text-sm font-semibold text-slate-950 dark:text-white">
                  Ready for first brief
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="max-h-[60vh] overflow-y-auto px-6 py-5">
            <div className="mb-5 flex gap-2">
              {stepLabels.map((label, index) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => {
                    if (index <= currentStep || validateStep(currentStep)) {
                      setCurrentStep(index);
                    }
                  }}
                  className={cn(
                    "h-9 flex-1 rounded-full border px-3 text-xs font-semibold transition",
                    currentStep === index
                      ? "border-slate-950 bg-slate-950 text-white dark:border-white dark:bg-white dark:text-slate-950"
                      : "border-slate-200/70 bg-white text-slate-600 hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300",
                  )}
                >
                  {label}
                </button>
              ))}
            </div>

            {currentStep === 0 ? (
              <div className="space-y-5">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Brand name" error={errors.companyName}>
                    <AuthInput
                      value={draft.companyName}
                      onChange={(event) =>
                        updateDraft("companyName", event.target.value)
                      }
                      placeholder="GlowLab"
                      error={Boolean(errors.companyName)}
                    />
                  </Field>

                  <Field label="Website" optional error={errors.websiteUrl}>
                    <AuthInput
                      value={draft.websiteUrl}
                      onChange={(event) =>
                        updateDraft("websiteUrl", event.target.value)
                      }
                      placeholder="https://example.com"
                      error={Boolean(errors.websiteUrl)}
                    />
                  </Field>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Country" optional error={errors.country}>
                    <AuthInput
                      value={draft.country}
                      onChange={(event) =>
                        updateDraft("country", event.target.value)
                      }
                      placeholder="India"
                    />
                  </Field>

                  <Field
                    label="Average campaign budget"
                    optional
                    error={errors.avgCampaignBudget}
                  >
                    <AuthInput
                      value={draft.avgCampaignBudget}
                      onChange={(event) =>
                        updateDraft("avgCampaignBudget", event.target.value)
                      }
                      placeholder="INR 80k"
                    />
                  </Field>
                </div>

                <Field label="Industry" error={errors.industry}>
                  <ChipMultiSelect
                    options={categoryOptions}
                    value={draft.industry}
                    onChange={(value) => updateDraft("industry", value)}
                  />
                </Field>

                <Field label="Operating markets" optional>
                  <TagsInput
                    placeholder="Add a market"
                    suggestions={countrySuggestions}
                    value={draft.operatingIn}
                    onChange={(value) => updateDraft("operatingIn", value)}
                  />
                </Field>
              </div>
            ) : null}

            {currentStep === 1 ? (
              <div className="space-y-5">
                {submissionError ? (
                  <div className="rounded-[1rem] border border-rose-200/80 bg-rose-50 px-4 py-3 text-sm leading-6 text-rose-700">
                    {submissionError}
                  </div>
                ) : null}

                <Field label="Target niches" error={errors.targetNiches}>
                  <ChipMultiSelect
                    options={categoryOptions}
                    value={draft.targetNiches}
                    onChange={(value) => updateDraft("targetNiches", value)}
                  />
                </Field>

                <Field
                  label="Preferred platforms"
                  error={errors.preferredPlatforms}
                >
                  <ChipMultiSelect
                    options={platformOptions}
                    value={draft.preferredPlatforms}
                    onChange={(value) =>
                      updateDraft("preferredPlatforms", value)
                    }
                  />
                </Field>

                <Field label="Internal summary" optional error={errors.summary}>
                  <AuthTextarea
                    value={draft.summary}
                    onChange={(event) =>
                      updateDraft("summary", event.target.value)
                    }
                    placeholder="Summarize what this brand sells, the creator angle, and the kinds of campaigns the agency will run for it."
                  />
                </Field>
              </div>
            ) : null}
          </div>
        )}

        <DialogFooter className="border-t border-slate-200/70 dark:border-white/10">
          {createdBrand ? (
            <>
              <Button
                type="button"
                variant="outline"
                className="rounded-full"
                onClick={closeDialog}
              >
                Done
              </Button>
              <Button
                asChild
                className="rounded-full bg-slate-950 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950"
              >
                <Link
                  href={`/workspace/${workspaceSlug}/campaigns/new?brandId=${createdBrand.id}`}
                >
                  Create campaign
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
            </>
          ) : (
            <>
              <Button
                type="button"
                variant="outline"
                className="rounded-full"
                onClick={() =>
                  currentStep === 0
                    ? closeDialog()
                    : setCurrentStep((step) => Math.max(step - 1, 0))
                }
                disabled={isSubmitting}
              >
                {currentStep === 0 ? "Cancel" : "Back"}
              </Button>
              {currentStep < stepLabels.length - 1 ? (
                <Button
                  type="button"
                  className="rounded-full bg-slate-950 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950"
                  onClick={handleContinue}
                  disabled={isSubmitting}
                >
                  Continue
                  <ArrowRight className="size-4" />
                </Button>
              ) : (
                <Button
                  type="button"
                  className="rounded-full bg-slate-950 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950"
                  onClick={() => void handleCreateBrand()}
                  disabled={isSubmitting}
                >
                  <Plus className="size-4" />
                  {isSubmitting ? "Adding brand..." : "Add brand"}
                </Button>
              )}
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
