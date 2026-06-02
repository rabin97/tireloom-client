"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowRight,
  Check,
  ChevronsUpDown,
  Plus,
  User,
  X
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Controller, useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AuthInput,
  ChipMultiSelect,
  Field,
  FormNotice
} from "@/features/auth/components/auth-form-primitives";
import { CountryCitySelector } from "@/features/auth/components/onboarding/country-city-selector";
import { OnboardingShell } from "@/features/auth/components/onboarding/onboarding-shell";
import {
  CONTENT_CATEGORIES,
  GENDERS,
  MEDIA_TYPES,
  PLATFORM_TYPES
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
import { useGeoCountry } from "@/hooks/use-geo-country";
import { updateSessionOnboarding } from "@/lib/session";
import { cn } from "@/lib/utils";
import { useOnboardCreatorMutation } from "@/redux/features/auth/authApi";
import { City, Country } from "country-state-city";

// ─── Constants ────────────────────────────────────────────────────────────────

const INDIAN_LANGUAGES = [
  "Hindi", "Bengali", "Marathi", "Telugu", "Tamil", "Gujarati", "Urdu", 
  "Kannada", "Odia", "Malayalam", "Punjabi", "Sanskrit", "Assamese", 
  "Maithili", "Santali", "Kashmiri", "Nepali", "Konkani", "Sindhi", 
  "Dogri", "Manipuri", "Bodo"
];

const INTERNATIONAL_LANGUAGES = [
  "English", "Spanish", "French", "German", "Mandarin Chinese", "Portuguese", 
  "Russian", "Japanese", "Arabic", "Korean", "Italian", "Turkish", 
  "Vietnamese", "Polish", "Ukrainian", "Dutch", "Thai", "Swedish", 
  "Indonesian", "Persian"
];

const LANGUAGES_LIST = [...INDIAN_LANGUAGES, ...INTERNATIONAL_LANGUAGES];

const CREATOR_SKILLS = [
  "UGC (User Generated Content)",
  "Video Editing",
  "Photography",
  "Storytelling",
  "Creative Strategy",
  "B2B Education",
  "Scriptwriting",
  "Copywriting",
  "SEO Optimization",
  "Graphic Design",
  "Motion Graphics",
  "Thumbnail Design",
  "Community Building",
  "Brand Strategy",
  "Audio Engineering",
  "Podcasting",
  "Public Speaking",
  "Influencer Marketing",
  "Data Analytics",
  "Product Reviews",
  "Unboxing",
  "Live Streaming",
  "Vlogging",
  "Tutorials & How-To",
  "Affiliate Marketing",
  "Email Marketing",
  "Sponsorship Negotiation",
  "Creative Direction",
  "Short-form Video Production",
  "Long-form Video Production",
  "Social Media Growth",
  "Content Scheduling & Planning",
  "Community Management",
  "Camera Operation",
  "Lighting Design",
  "Sound Design"
];

const ALL_COUNTRIES = Country.getAllCountries();

// ─── MultiSelectCombobox ──────────────────────────────────────────────────────

interface MultiSelectComboboxProps {
  value: string[];
  onChange: (value: string[]) => void;
  options: { label: string; value: string }[];
  placeholder?: string;
  emptyText?: string;
  allowCustom?: boolean;
}

export function MultiSelectCombobox({
  value = [],
  onChange,
  options,
  placeholder = "Select options...",
  emptyText = "No option found.",
  allowCustom = false,
}: MultiSelectComboboxProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");

  const filteredOptions = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return options;
    return options.filter((o) => o.label.toLowerCase().includes(q));
  }, [options, search]);

  const handleSelect = (val: string) => {
    const isSelected = value.includes(val);
    if (isSelected) {
      onChange(value.filter((v) => v !== val));
    } else {
      onChange([...value, val]);
    }
  };

  const showCustomOption =
    allowCustom &&
    search.trim() !== "" &&
    !options.some((o) => o.value.toLowerCase() === search.trim().toLowerCase()) &&
    !value.some((v) => v.toLowerCase() === search.trim().toLowerCase());

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between font-normal h-11 rounded-[1rem] bg-white border-slate-200/80 hover:bg-slate-50 text-left dark:bg-slate-900/60 dark:border-white/10"
        >
          <span className="truncate text-slate-400">
            {placeholder}
          </span>
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0" align="start">
        <Command shouldFilter={false}>
          <CommandInput
            placeholder="Search..."
            value={search}
            onValueChange={setSearch}
            onKeyDown={(e) => {
              if (e.key === "Enter" && showCustomOption) {
                e.preventDefault();
                const customVal = search.trim();
                if (customVal && !value.includes(customVal)) {
                  onChange([...value, customVal]);
                }
                setSearch("");
              }
            }}
          />
          <CommandList className="max-h-[220px] overflow-y-auto">
            {filteredOptions.length === 0 && !showCustomOption && (
              <CommandEmpty>{emptyText}</CommandEmpty>
            )}
            <CommandGroup>
              {filteredOptions.map((option) => {
                const isSelected = value.includes(option.value);
                return (
                  <CommandItem
                    key={option.value}
                    value={option.value}
                    onSelect={() => handleSelect(option.value)}
                  >
                    <Check
                      className={cn(
                        "mr-2 h-4 w-4",
                        isSelected ? "opacity-100" : "opacity-0"
                      )}
                    />
                    {option.label}
                  </CommandItem>
                );
              })}
              {showCustomOption && (
                <CommandItem
                  value={search}
                  onSelect={() => {
                    const customVal = search.trim();
                    if (customVal && !value.includes(customVal)) {
                      onChange([...value, customVal]);
                    }
                    setSearch("");
                  }}
                >
                  <Plus className="mr-2 h-4 w-4 text-primary" />
                  Add "{search.trim()}"
                </CommandItem>
              )}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

function CityCombobox({
  options,
  value,
  onChange,
  placeholder,
  emptyText,
}: {
  options: { label: string; value: string }[];
  value: string;
  onChange: (val: string) => void;
  placeholder: string;
  emptyText: string;
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const base = q
      ? options.filter((o) => o.label.toLowerCase().includes(q))
      : options;
    return base.slice(0, 100);
  }, [options, search]);

  const displayLabel = value
    ? options.find((o) => o.value === value)?.label ?? value
    : placeholder;

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) setSearch("");
      }}
    >
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between font-normal h-11 rounded-[1rem] bg-white border-slate-200/80 hover:bg-slate-50 text-left dark:bg-slate-900/60 dark:border-white/10 text-slate-700 dark:text-slate-300"
        >
          <span className={cn("truncate", !value && "text-slate-400")}>
            {displayLabel}
          </span>
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="w-[var(--radix-popover-trigger-width)] p-0"
        align="start"
      >
        <Command shouldFilter={false}>
          <CommandInput
            placeholder="Search city…"
            value={search}
            onValueChange={setSearch}
          />
          <CommandList>
            <CommandEmpty>{emptyText}</CommandEmpty>
            <CommandGroup>
              {filtered.map((opt) => (
                <CommandItem
                  key={opt.value}
                  value={opt.value}
                  onSelect={(current) => {
                    onChange(current === value ? "" : current);
                    setOpen(false);
                    setSearch("");
                  }}
                >
                  <Check
                    className={cn(
                      "mr-2 h-4 w-4",
                      value === opt.value ? "opacity-100" : "opacity-0"
                    )}
                  />
                  {opt.label}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

// ─── Main Form Component ──────────────────────────────────────────────────────

export function CreatorOnboardingForm({ user }: { user: CurrentUser }) {
  const router = useRouter();
  const defaults = useMemo(
    () => buildCreatorDefaults(user.creatorProfile) as CreatorOnboardingValues,
    [user.creatorProfile],
  );

  const form = useForm<CreatorOnboardingValues>({
    resolver: zodResolver(creatorOnboardingSchema as never),
    defaultValues: {
      ...defaults,
      city: defaults.city || "",
      country: defaults.country || "IN",
      currency: defaults.currency || "INR",
      isOpenToWork: defaults.isOpenToWork ?? true,
      languages: defaults.languages.length ? defaults.languages : [],
      niches: defaults.niches.length ? defaults.niches : [],
      contentTypes: defaults.contentTypes.length ? defaults.contentTypes : [],
      skills: defaults.skills.length ? defaults.skills : [],
    },
    mode: "onChange",
    reValidateMode: "onChange",
  });

  const [onboardCreator] = useOnboardCreatorMutation();
  const [submissionError, setSubmissionError] = useState<string | null>(null);

  // Geo-detection: auto-detect country, then let user change it
  const { detected: geoCountry, loading: geoLoading } = useGeoCountry();
  const [selectedCountryCode, setSelectedCountryCode] = useState<string>(
    defaults.country || "IN",
  );
  
  // Country dialog search state
  const [countryDialogOpen, setCountryDialogOpen] = useState(false);
  const [countrySearch, setCountrySearch] = useState("");

  const filteredCountries = useMemo(() => {
    const q = countrySearch.trim().toLowerCase();
    if (!q) return ALL_COUNTRIES;
    return ALL_COUNTRIES.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.isoCode.toLowerCase().includes(q)
    );
  }, [countrySearch]);

  const cityOptions = useMemo(() => {
    if (!selectedCountryCode) return [];
    const raw = City.getCitiesOfCountry(selectedCountryCode.toUpperCase()) ?? [];
    return raw
      .map((c) => {
        const label = c.stateCode ? `${c.name}, ${c.stateCode}` : c.name;
        return { label, value: label };
      })
      .sort((a, b) => a.label.localeCompare(b.label));
  }, [selectedCountryCode]);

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
      city: defaults.city || "",
      country: selectedCountryCode,
      currency: defaults.currency || "INR",
      isOpenToWork: defaults.isOpenToWork ?? true,
      languages: defaults.languages.length ? defaults.languages : [],
      niches: defaults.niches.length ? defaults.niches : [],
      contentTypes: defaults.contentTypes.length ? defaults.contentTypes : [],
      skills: defaults.skills.length ? defaults.skills : [],
    });
  }, [defaults, form, selectedCountryCode]);

  async function onSubmit(values: CreatorOnboardingValues) {
    setSubmissionError(null);

    try {
      await onboardCreator(toCreatorPayload(values)).unwrap();
      await updateSessionOnboarding(true);
      router.push(getProductHomeHref());
    } catch (error) {
      const err = error as {
        data?: { message?: string; errors?: Record<string, string> };
      };
      setSubmissionError(
        err.data?.message ?? "We could not save your creator profile.",
      );

      Object.entries(err.data?.errors ?? {}).forEach(([field, message]) => {
        if (field in values) {
          form.setError(field as keyof CreatorOnboardingValues, {
            type: "server",
            message,
          });
        }
      });
    }
  }

  const currentCountryObj = useMemo(() => {
    return ALL_COUNTRIES.find(
      (c) => c.isoCode.toUpperCase() === selectedCountryCode.toUpperCase()
    );
  }, [selectedCountryCode]);

  // ── Main Layout (Form & Sidebar Preview) ──────────────────────────────────

  function handleCountrySelect(isoCode: string) {
    setSelectedCountryCode(isoCode);
    form.setValue("city", ""); // reset city when country changes
    setCountryDialogOpen(false);
    setCountrySearch("");
  }

  return (
    <OnboardingShell
      role="CREATOR"
      title="Establish Your Profile"
      description="Shape the professional identity that brands will trust and discover."
      steps={["Overview"]}
      currentStep={0}
      showStepper={false}
      sidebar={
        <div className="space-y-8">
          {/* Basic User Card */}
          <div className="relative group overflow-hidden rounded-3xl border border-slate-200/80 bg-white/70 p-6 shadow-xl backdrop-blur-xl dark:border-white/[0.08] dark:bg-slate-900/60 dark:shadow-2xl transition-all duration-300">
            <div className="absolute -right-10 -top-10 size-32 rounded-full bg-cyan-400/10 blur-2xl pointer-events-none" />
            <div className="flex items-center gap-4">
              <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-500 to-violet-600 text-white font-bold text-xl shadow-lg shadow-cyan-500/20">
                {user.firstName ? user.firstName.charAt(0).toUpperCase() : "C"}
              </div>
              <div className="space-y-0.5">
                <span className="inline-flex items-center rounded-full bg-cyan-500/10 px-2.5 py-0.5 text-[10px] font-semibold text-cyan-600 dark:text-cyan-400">
                  Creator Account
                </span>
                <h3 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white truncate max-w-[180px]">
                  {user.firstName} {user.lastName}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  @{user.username}
                </p>
              </div>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 space-y-1">
              <p>Email: <span className="font-semibold text-slate-700 dark:text-slate-300">{user.email}</span></p>
              <p>Setup status: <span className="font-semibold text-slate-700 dark:text-slate-300">Pending Profile</span></p>
            </div>
          </div>

          {/* Value Props & Trust Badges */}
          <div className="space-y-4 px-2">
            <div className="flex gap-3 items-start">
              <div className="mt-1 flex size-5 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-500">
                <Check className="size-3.5 stroke-[3]" />
              </div>
              <div>
                <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Instant Discovery Fit</h4>
                <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">Your selected platforms and niches dynamically target relevant brand search algorithms.</p>
              </div>
            </div>
            <div className="flex gap-3 items-start">
              <div className="mt-1 flex size-5 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-500">
                <Check className="size-3.5 stroke-[3]" />
              </div>
              <div>
                <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Verification Readiness</h4>
                <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">Establish your location, languages, and primary channel to prepare for trust verification.</p>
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
              <User className="h-5 w-5" />
            </div>
            <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">Creator Details</h2>
          </div>

          <div className="grid gap-6">
            {/* Row 1: Headline */}
            <div className="w-full">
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

            {/* Row 2: Primary Platform */}
            <div className="w-full">
              <Field
                label="Primary Platform"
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
                      <SelectTrigger className="h-11 rounded-[1rem] w-full">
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
            </div>

            {/* Row 3: Niches */}
            <div className="w-full">
              <Field
                label="Niches"
                error={form.formState.errors.niches?.message}
              >
                <Controller
                  control={form.control}
                  name="niches"
                  render={({ field }) => {
                    const currentNiches = field.value || [];
                    return (
                      <div className="space-y-3">
                        {/* Render selected niches above the selector */}
                        {currentNiches.length > 0 && (
                          <div className="flex flex-wrap gap-2">
                            {currentNiches.map((item) => (
                              <span
                                key={item}
                                className="inline-flex items-center gap-1.5 rounded-full bg-violet-500/10 border border-violet-500/20 px-3 py-1 text-xs font-semibold text-violet-600 dark:text-violet-400"
                              >
                                {formatEnumLabel(item)}
                                <button
                                  type="button"
                                  onClick={() => field.onChange(currentNiches.filter((v) => v !== item))}
                                  className="rounded-full hover:bg-violet-500/20 p-0.5 text-violet-600 dark:text-violet-400 transition-colors focus:outline-none"
                                >
                                  <X className="size-3" />
                                </button>
                              </span>
                            ))}
                          </div>
                        )}
                        <MultiSelectCombobox
                          value={currentNiches}
                          onChange={field.onChange}
                          options={CONTENT_CATEGORIES.map((item) => ({
                            value: item,
                            label: formatEnumLabel(item),
                          }))}
                          placeholder="Search niches..."
                          emptyText="No niche found."
                          allowCustom={false}
                        />
                      </div>
                    );
                  }}
                />
              </Field>
            </div>

            {/* Row 4: Content Formats */}
            <div className="w-full">
              <Field
                label="Content Formats"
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
            </div>

            {/* Row 5: Toolkit (Renamed from Skills) */}
            <div className="w-full">
              <Field
                label="Toolkit"
                hint="Add skills that help you build content on the internet. You can select from the suggestions or type and add your own custom skills."
                error={form.formState.errors.skills?.message}
              >
                <Controller
                  control={form.control}
                  name="skills"
                  render={({ field }) => {
                    const currentSkills = field.value || [];
                    return (
                      <div className="space-y-3">
                        {/* Render selected skills above the selector */}
                        {currentSkills.length > 0 && (
                          <div className="flex flex-wrap gap-2">
                            {currentSkills.map((item) => (
                              <span
                                key={item}
                                className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400"
                              >
                                {item}
                                <button
                                  type="button"
                                  onClick={() => field.onChange(currentSkills.filter((v) => v !== item))}
                                  className="rounded-full hover:bg-emerald-500/20 p-0.5 text-emerald-600 dark:text-emerald-400 transition-colors focus:outline-none"
                                >
                                  <X className="size-3" />
                                </button>
                              </span>
                            ))}
                          </div>
                        )}
                        <MultiSelectCombobox
                          value={currentSkills}
                          onChange={field.onChange}
                          options={CREATOR_SKILLS.map((skill) => ({
                            value: skill,
                            label: skill,
                          }))}
                          placeholder="Search or add skills..."
                          emptyText="Search skills or press enter to add custom ones."
                          allowCustom={true}
                        />
                      </div>
                    );
                  }}
                />
              </Field>
            </div>

            {/* Row 6: Languages */}
            <div className="w-full">
              <Field
                label="Languages"
                error={form.formState.errors.languages?.message}
              >
                <Controller
                  control={form.control}
                  name="languages"
                  render={({ field }) => {
                    const currentLangs = field.value || [];
                    return (
                      <div className="space-y-3">
                        {/* Render selected languages above the selector */}
                        {currentLangs.length > 0 && (
                          <div className="flex flex-wrap gap-2">
                            {currentLangs.map((item) => (
                              <span
                                key={item}
                                className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 border border-primary/20 px-3 py-1 text-xs font-semibold text-primary"
                              >
                                {item}
                                <button
                                  type="button"
                                  onClick={() => field.onChange(currentLangs.filter((v) => v !== item))}
                                  className="rounded-full hover:bg-primary/20 p-0.5 text-primary transition-colors focus:outline-none"
                                >
                                  <X className="size-3" />
                                </button>
                              </span>
                            ))}
                          </div>
                        )}
                        <MultiSelectCombobox
                          value={currentLangs}
                          onChange={field.onChange}
                          options={LANGUAGES_LIST.map((lang) => ({
                            value: lang,
                            label: lang,
                          }))}
                          placeholder="Select languages..."
                          emptyText="No language found."
                          allowCustom={false}
                        />
                      </div>
                    );
                  }}
                />
              </Field>
            </div>
                            {/* Row 7: Gender and City Selector */}
            <div className="grid gap-6 sm:grid-cols-2">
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
                      onValueChange={(value) => field.onChange(value || undefined)}
                    >
                      <SelectTrigger className="h-11 rounded-[1rem] w-full">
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

              <Controller
                control={form.control}
                name="city"
                render={({ field }) => (
                  <CountryCitySelector
                    countryCode={selectedCountryCode}
                    onCountryChange={(code) => {
                      setSelectedCountryCode(code);
                    }}
                    cityValue={field.value || ""}
                    onCityChange={field.onChange}
                    cityError={form.formState.errors.city?.message}
                    detecting={geoLoading}
                  />
                )}
              />
            </div>
          </div>
        </div>

        <div className="pt-8">
          <Button
            type="submit"
            className="w-full rounded-full h-12 text-base font-medium bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg transition-all hover:-translate-y-0.5"
            disabled={form.formState.isSubmitting}
          >
            {form.formState.isSubmitting ? (
              "Setting up your workspace..."
            ) : (
              <span className="flex items-center justify-center">
                Complete Onboarding <ArrowRight className="ml-2 h-5 w-5" />
              </span>
            )}
          </Button>
        </div>
      </form>
    </OnboardingShell>
  );
}
