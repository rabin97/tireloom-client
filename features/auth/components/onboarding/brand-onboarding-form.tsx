"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowRight,
  Building2,
  Compass,
  Link as LinkIcon,
  X,
  Globe,
  Plus,
  Check,
} from "lucide-react";

const InstagramIcon = (props: React.ComponentProps<"svg">) => (
  <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.051.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
  </svg>
);

const LinkedinIcon = (props: React.ComponentProps<"svg">) => (
  <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
    <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.779-1.75-1.75s.784-1.75 1.75-1.75 1.75.779 1.75 1.75-.784 1.75-1.75 1.75zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
  </svg>
);

const TwitterIcon = (props: React.ComponentProps<"svg">) => (
  <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

const FacebookIcon = (props: React.ComponentProps<"svg">) => (
  <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
  </svg>
);
import { useEffect, useMemo, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { useRouter } from "next/navigation";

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
  ChipMultiSelect,
  Field,
  FormNotice,
} from "@/features/auth/components/auth-form-primitives";
import { Combobox } from "@/components/ui/combobox";
import { OnboardingShell } from "@/features/auth/components/onboarding/onboarding-shell";
import { CountryCitySelector } from "@/features/auth/components/onboarding/country-city-selector";
import {
  COMPANY_SIZES,
  CONTENT_CATEGORIES,
  PLATFORM_TYPES,
  EXTENDED_INDUSTRIES,
} from "@/features/auth/constants";
import {
  brandOnboardingSchema,
  type BrandOnboardingValues,
} from "@/features/auth/schemas";
import type { CurrentUser } from "@/features/auth/types";
import {
  buildBrandDefaults,
  formatEnumLabel,
  getOwnedWorkspace,
  getProductHomeHref,
  toBrandPayload,
  slugify,
} from "@/features/auth/utils";
import { updateSessionOnboarding } from "@/lib/session";
import { useGeoCountry } from "@/hooks/use-geo-country";



export function BrandOnboardingForm({ user }: { user: CurrentUser }) {
  const router = useRouter();
  const workspace = getOwnedWorkspace(user, "BRAND");
  const defaults = useMemo(
    () =>
      buildBrandDefaults(user.brandProfile, workspace) as BrandOnboardingValues,
    [user.brandProfile, workspace],
  );

  const form = useForm<BrandOnboardingValues>({
    resolver: zodResolver(brandOnboardingSchema as never),
    defaultValues: {
      ...defaults,
      companyName: defaults.companyName || user.firstName,
      currency: defaults.currency || "USD",
      operatingIn: defaults.operatingIn.length ? defaults.operatingIn : ["Global"],
      targetNiches: defaults.targetNiches.length ? defaults.targetNiches : ["OTHER"],
      targetAudienceCountries: defaults.targetAudienceCountries.length ? defaults.targetAudienceCountries : ["Global"],
      workspaceName: defaults.workspaceName || `${user.firstName} Workspace`,
      workspaceSlug: defaults.workspaceSlug || slugify(`${user.firstName} Workspace`),
      city: defaults.city || "", // Explicitly empty to force choice
    },
  });

  const [onboardBrand] = useOnboardBrandMutation();
  const [submissionError, setSubmissionError] = useState<string | null>(null);

  const [showLinkedin, setShowLinkedin] = useState(Boolean(defaults.linkedinUrl));
  const [showTwitter, setShowTwitter] = useState(Boolean(defaults.twitterUrl));
  const [showFacebook, setShowFacebook] = useState(Boolean(defaults.facebookUrl));

  // Geo-detection: auto-detect country, then let user change it
  const { detected: geoCountry, loading: geoLoading } = useGeoCountry();
  const [selectedCountryCode, setSelectedCountryCode] = useState<string>(
    defaults.country || "IN",
  );

  // Once geo-detection resolves, set the detected country if not already set by defaults
  useEffect(() => {
    if (geoCountry && !geoLoading && !defaults.country) {
      setSelectedCountryCode(geoCountry.isoCode);
    }
  }, [geoCountry, geoLoading, defaults.country]);

  // Synchronize country value into react-hook-form
  useEffect(() => {
    form.setValue("country", selectedCountryCode, {
      shouldDirty: true,
      shouldValidate: true,
    });
  }, [selectedCountryCode, form]);

  useEffect(() => {
    form.reset({
      ...defaults,
      companyName: defaults.companyName || user.firstName,
      currency: defaults.currency || "USD",
      operatingIn: defaults.operatingIn.length ? defaults.operatingIn : ["Global"],
      targetNiches: defaults.targetNiches.length ? defaults.targetNiches : ["OTHER"],
      targetAudienceCountries: defaults.targetAudienceCountries.length ? defaults.targetAudienceCountries : ["Global"],
      workspaceName: defaults.workspaceName || `${user.firstName} Workspace`,
      workspaceSlug: defaults.workspaceSlug || slugify(`${user.firstName} Workspace`),
      city: defaults.city || "",
    });
  }, [defaults, form, user.firstName]);

  async function onSubmit(values: BrandOnboardingValues) {
    setSubmissionError(null);

    try {
      await onboardBrand(toBrandPayload(values)).unwrap();
      await updateSessionOnboarding(true);
      router.push(getProductHomeHref());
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

  const industryValue = useWatch({ control: form.control, name: "industry" });
  const singleIndustry = industryValue?.[0] || "";
  const companyName = useWatch({ control: form.control, name: "companyName" });
  const websiteUrl = useWatch({ control: form.control, name: "websiteUrl" });
  const city = useWatch({ control: form.control, name: "city" });
  const companySize = useWatch({ control: form.control, name: "companySize" });
  const preferredPlatforms = useWatch({ control: form.control, name: "preferredPlatforms" }) || [];
  const instagramUrl = useWatch({ control: form.control, name: "instagramUrl" });
  const linkedinUrl = useWatch({ control: form.control, name: "linkedinUrl" });
  const twitterUrl = useWatch({ control: form.control, name: "twitterUrl" });
  const facebookUrl = useWatch({ control: form.control, name: "facebookUrl" });

  const activeCompanyName = companyName || defaults.companyName || `${user.firstName}'s Brand`;

  return (
    <OnboardingShell
      role="BRAND"
      title="Establish Your Brand"
      description="Launch campaigns and find the right creators."
      steps={["Overview"]}
      currentStep={0}
      showStepper={false}
      entityName={activeCompanyName}
      entityDetails="Complete your brand profile"
      sidebar={
        <div className="space-y-8">
          {/* Real-time Interactive Brand Card */}
          <div className="relative group overflow-hidden rounded-3xl border border-slate-200/80 bg-white/70 p-6 shadow-xl backdrop-blur-xl dark:border-white/[0.08] dark:bg-slate-900/60 dark:shadow-2xl transition-all duration-300 hover:shadow-2xl hover:border-slate-300 dark:hover:border-white/20">
            {/* Ambient glows inside card */}
            <div className="absolute -right-10 -top-10 size-32 rounded-full bg-cyan-400/20 blur-2xl pointer-events-none group-hover:bg-cyan-400/30 transition-all duration-500" />
            <div className="absolute -left-10 -bottom-10 size-32 rounded-full bg-violet-400/20 blur-2xl pointer-events-none group-hover:bg-violet-400/30 transition-all duration-500" />
            
            <div className="relative space-y-5">
              {/* Header: Logo avatar + Name/City */}
              <div className="flex items-center gap-4">
                <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-500 to-violet-600 text-white font-bold text-xl shadow-lg shadow-cyan-500/20">
                  {activeCompanyName ? activeCompanyName.charAt(0).toUpperCase() : "B"}
                </div>
                <div className="space-y-1">
                  <span className="inline-flex items-center rounded-full bg-cyan-500/10 px-2 py-0.5 text-xs font-semibold text-cyan-600 dark:text-cyan-400">
                    Live Preview
                  </span>
                  <h3 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white truncate max-w-[200px]">
                    {activeCompanyName}
                  </h3>
                  <p className="text-xs text-slate-500 flex items-center gap-1.5 flex-wrap">
                    <Building2 className="size-3.5 text-slate-400" />
                    <span>{city || "India"}</span>
                    {companySize && (
                      <>
                        <span className="text-slate-300 dark:text-slate-700 font-bold">•</span>
                        <span className="bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded text-[10px] font-medium text-slate-600 dark:text-slate-400">
                          {companySize} employees
                        </span>
                      </>
                    )}
                  </p>
                </div>
              </div>

              {/* Website */}
              {websiteUrl && (
                <a
                  href={websiteUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-cyan-600 dark:text-cyan-400 hover:underline"
                >
                  <Globe className="size-4" />
                  <span className="truncate max-w-[240px]">{websiteUrl.replace(/^https?:\/\//, "")}</span>
                </a>
              )}

              {/* Industry badge & Platforms */}
              <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                {singleIndustry && (
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Industry</p>
                    <span className="inline-block text-xs font-semibold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-lg">
                      {formatEnumLabel(singleIndustry)}
                    </span>
                  </div>
                )}

                {preferredPlatforms.length > 0 && (
                  <div className="space-y-1.5">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Target Platforms</p>
                    <div className="flex flex-wrap gap-1.5">
                      {preferredPlatforms.map((platform) => (
                        <span
                          key={platform}
                          className="text-[11px] font-medium bg-violet-500/10 text-violet-600 dark:text-violet-400 px-2.5 py-1 rounded-full border border-violet-500/20 shadow-sm"
                        >
                          {formatEnumLabel(platform)}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Social Handles */}
              {(instagramUrl || linkedinUrl || twitterUrl || facebookUrl) && (
                <div className="space-y-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Connected Accounts</p>
                  <div className="flex gap-2">
                    {instagramUrl && (
                      <span className="flex size-8 items-center justify-center rounded-xl bg-pink-500/10 text-pink-600 dark:text-pink-400 border border-pink-500/20 shadow-sm">
                        <InstagramIcon className="size-4" />
                      </span>
                    )}
                    {linkedinUrl && (
                      <span className="flex size-8 items-center justify-center rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20 shadow-sm">
                        <LinkedinIcon className="size-4" />
                      </span>
                    )}
                    {twitterUrl && (
                      <span className="flex size-8 items-center justify-center rounded-xl bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/20 shadow-sm">
                        <TwitterIcon className="size-4" />
                      </span>
                    )}
                    {facebookUrl && (
                      <span className="flex size-8 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20 shadow-sm">
                        <FacebookIcon className="size-4" />
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Value Props & Trust Badges */}
          <div className="space-y-4 px-2">
            <div className="flex gap-3 items-start">
              <div className="mt-1 flex size-5 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-500">
                <Check className="size-3.5 stroke-[3]" />
              </div>
              <div>
                <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Direct Creator Access</h4>
                <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">Collaborate instantly with handpicked creators matching your industry and region.</p>
              </div>
            </div>
            <div className="flex gap-3 items-start">
              <div className="mt-1 flex size-5 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-500">
                <Check className="size-3.5 stroke-[3]" />
              </div>
              <div>
                <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Smart Match Algorithm</h4>
                <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">Let our system recommend the highest-performing profiles for your campaign goals.</p>
              </div>
            </div>
          </div>
        </div>
      }
    >
      {submissionError ? (
        <div className="mb-8">
          <FormNotice
            tone="error"
            title="We could not save your profile"
            description={submissionError}
          />
        </div>
      ) : null}

      <form className="space-y-10" onSubmit={(e) => void form.handleSubmit(onSubmit)(e)}>
        
        <div className="space-y-6">
          <div className="flex items-center gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
            <div className="rounded-full bg-cyan-100 p-2 text-cyan-600 dark:bg-cyan-900/30 dark:text-cyan-400">
              <Building2 className="h-5 w-5" />
            </div>
            <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">Company Overview</h2>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Field
                label="Website URL"
                error={form.formState.errors.websiteUrl?.message}
              >
                <div className="relative">
                  <Globe className="absolute left-3 top-3 h-5 w-5 text-slate-400" />
                  <AuthInput
                    {...form.register("websiteUrl")}
                    type="url"
                    pattern="https?://.*"
                    title="Include http:// or https://"
                    className="pl-10"
                    placeholder="https://example.com"
                    error={Boolean(form.formState.errors.websiteUrl)}
                  />
                </div>
              </Field>
            </div>

            <Field
              label="Company Size"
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
                    <SelectTrigger className="h-11 rounded-[1rem] w-full">
                      <SelectValue placeholder="Select size" />
                    </SelectTrigger>
                    <SelectContent>
                      {COMPANY_SIZES.map((size) => (
                        <SelectItem key={size} value={size}>
                          {size} employees
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </Field>

            {/* Dynamic Country + City selector */}
            <Controller
              control={form.control}
              name="city"
              render={({ field }) => (
                <CountryCitySelector
                  countryCode={selectedCountryCode}
                  onCountryChange={(code) => {
                    setSelectedCountryCode(code);
                  }}
                  cityValue={field.value}
                  onCityChange={field.onChange}
                  cityError={form.formState.errors.city?.message}
                  detecting={geoLoading}
                />
              )}
            />

            <div className="sm:col-span-2">
              <Field
                label="Primary Industry"
                error={form.formState.errors.industry?.message}
              >
                <Controller
                  control={form.control}
                  name="industry"
                  render={({ field }) => (
                    <div className="relative w-full">
                      <Combobox
                        options={EXTENDED_INDUSTRIES.map((item) => ({
                          value: item,
                          label: formatEnumLabel(item),
                        }))}
                        value={singleIndustry}
                        onChange={(val) => field.onChange(val ? [val] : [])}
                        placeholder="Search industry..."
                        emptyText="No industry found."
                      />
                    </div>
                  )}
                />
              </Field>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="flex items-center gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
            <div className="rounded-full bg-fuchsia-100 p-2 text-fuchsia-600 dark:bg-fuchsia-900/30 dark:text-fuchsia-400">
              <Compass className="h-5 w-5" />
            </div>
            <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">Preferences</h2>
          </div>

          <Field
            label="Preferred Platforms"
            hint="Select platforms where you plan to run campaigns."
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
        </div>

        <div className="space-y-6">
          <div className="flex items-center gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
            <div className="rounded-full bg-amber-100 p-2 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400">
              <LinkIcon className="h-5 w-5" />
            </div>
            <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">Digital Presence</h2>
          </div>

          <div className="space-y-4">
            <Field
              label="Instagram"
              error={form.formState.errors.instagramUrl?.message}
            >
              <div className="relative">
                <LinkIcon className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                <AuthInput
                  {...form.register("instagramUrl")}
                  type="url"
                  pattern="https?://.*"
                  className="pl-10 h-11 rounded-[1rem]"
                  placeholder="https://instagram.com/yourbrand"
                  error={Boolean(form.formState.errors.instagramUrl)}
                />
              </div>
            </Field>

            {showLinkedin && (
              <Field
                label="LinkedIn"
                error={form.formState.errors.linkedinUrl?.message}
              >
                <div className="relative group">
                    <LinkIcon className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                    <AuthInput
                      {...form.register("linkedinUrl")}
                      type="url"
                      pattern="https?://.*"
                      className="pl-10 pr-12 h-11 rounded-[1rem]"
                      placeholder="https://linkedin.com/company/yourbrand"
                      error={Boolean(form.formState.errors.linkedinUrl)}
                    />
                    <button 
                      type="button" 
                      onClick={() => { setShowLinkedin(false); form.setValue("linkedinUrl", ""); }}
                      className="absolute right-2 top-2 h-7 w-7 rounded-full flex items-center justify-center text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors focus:outline-none"
                    >
                      <X className="h-4 w-4" />
                    </button>
                </div>
              </Field>
            )}

            {showTwitter && (
              <Field
                label="Twitter / X"
                error={form.formState.errors.twitterUrl?.message}
              >
                <div className="relative group">
                    <LinkIcon className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                    <AuthInput
                      {...form.register("twitterUrl")}
                      type="url"
                      pattern="https?://.*"
                      className="pl-10 pr-12 h-11 rounded-[1rem]"
                      placeholder="https://twitter.com/yourbrand"
                      error={Boolean(form.formState.errors.twitterUrl)}
                    />
                    <button 
                      type="button" 
                      onClick={() => { setShowTwitter(false); form.setValue("twitterUrl", ""); }}
                      className="absolute right-2 top-2 h-7 w-7 rounded-full flex items-center justify-center text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors focus:outline-none"
                    >
                      <X className="h-4 w-4" />
                    </button>
                </div>
              </Field>
            )}

            {showFacebook && (
              <Field
                label="Facebook"
                error={form.formState.errors.facebookUrl?.message}
              >
                <div className="relative group">
                    <LinkIcon className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                    <AuthInput
                      {...form.register("facebookUrl")}
                      type="url"
                      pattern="https?://.*"
                      className="pl-10 pr-12 h-11 rounded-[1rem]"
                      placeholder="https://facebook.com/yourbrand"
                      error={Boolean(form.formState.errors.facebookUrl)}
                    />
                    <button 
                      type="button" 
                      onClick={() => { setShowFacebook(false); form.setValue("facebookUrl", ""); }}
                      className="absolute right-2 top-2 h-7 w-7 rounded-full flex items-center justify-center text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors focus:outline-none"
                    >
                      <X className="h-4 w-4" />
                    </button>
                </div>
              </Field>
            )}

            {(!showLinkedin || !showTwitter || !showFacebook) && (
              <div className="pt-2 flex flex-wrap gap-2">
                {!showLinkedin && (
                  <Button type="button" variant="outline" size="sm" onClick={() => setShowLinkedin(true)} className="rounded-full border-dashed text-slate-600 dark:text-slate-300">
                    <Plus className="mr-1.5 h-3.5 w-3.5" /> Add LinkedIn
                  </Button>
                )}
                {!showTwitter && (
                  <Button type="button" variant="outline" size="sm" onClick={() => setShowTwitter(true)} className="rounded-full border-dashed text-slate-600 dark:text-slate-300">
                    <Plus className="mr-1.5 h-3.5 w-3.5" /> Add Twitter
                  </Button>
                )}
                {!showFacebook && (
                  <Button type="button" variant="outline" size="sm" onClick={() => setShowFacebook(true)} className="rounded-full border-dashed text-slate-600 dark:text-slate-300">
                    <Plus className="mr-1.5 h-3.5 w-3.5" /> Add Facebook
                  </Button>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="pt-8">
          <Button
            type="submit"
            className="w-full rounded-full h-12 text-base font-medium bg-primary text-primary-foreground hover:bg-primary/90 shadow-[0_8px_30px_rgb(0,0,0,0.12)] transition-all hover:-translate-y-0.5"
            disabled={form.formState.isSubmitting}
          >
            {form.formState.isSubmitting ? (
              "Setting up your workspace..."
            ) : (
              <span className="flex items-center">
                Complete Setup <ArrowRight className="ml-2 h-5 w-5" />
              </span>
            )}
          </Button>
        </div>
      </form>
    </OnboardingShell>
  );
}
