"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowRight,
  BriefcaseBusiness,
  Building2,
  CheckCircle2,
  Globe2,
  Layers3,
  LogOut,
  MapPin,
  Sparkles,
  Target,
  Wallet,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { startTransition, useEffect, useMemo, useState, type ReactNode } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";

import { Button } from "@/components/ui/button";
import {
  ApiError,
  fetchCurrentUser,
  onboardBrand,
} from "@/features/auth/api";
import {
  AuthInput,
  AuthSelect,
  AuthTextarea,
  ChipMultiSelect,
  Field,
  FormNotice,
  FormSection,
  TagsInput,
} from "@/features/auth/components/auth-form-primitives";
import {
  COMPANY_SIZES,
  CONTENT_CATEGORIES,
  CREATOR_TIERS,
  CURRENCIES,
  PAYMENT_METHODS,
  PLATFORM_TYPES,
} from "@/features/auth/constants";
import {
  brandOnboardingSchema,
  type BrandOnboardingValues,
} from "@/features/auth/schemas";
import {
  clearAuthSession,
  getAuthSession,
} from "@/features/auth/storage";
import type { AuthSession, CurrentUser } from "@/features/auth/types";
import {
  buildBrandDefaults,
  formatEnumLabel,
  getOnboardingHref,
  getOwnedWorkspace,
  getProductHomeHref,
  hasCompletedOnboarding,
  slugify,
  toBrandPayload,
} from "@/features/auth/utils";
import { cn } from "@/lib/utils";
import { ModeToggle } from "@/components/mode-toggle";

type StudioState =
  | { status: "loading" }
  | { status: "redirecting" }
  | { status: "unauthenticated" }
  | { status: "wrong-role"; actualRole: string }
  | { status: "error"; message: string }
  | { status: "ready"; session: AuthSession; user: CurrentUser };

const countrySuggestions = [
  "India",
  "United States",
  "United Kingdom",
  "UAE",
  "Singapore",
  "Australia",
] as const;

const presenceSuggestions = [
  "India",
  "United States",
  "United Kingdom",
  "Middle East",
  "Southeast Asia",
  "Remote-first",
] as const;

function formatBudget(value?: string, currency?: string) {
  if (!value) {
    return "Budget not set";
  }

  const amount = Number(value);

  if (Number.isNaN(amount)) {
    return `${currency ?? "INR"} ${value}`;
  }

  return `${currency ?? "INR"} ${new Intl.NumberFormat("en-IN").format(amount)}`;
}

function BrandStudioState({
  title,
  description,
  actions,
}: {
  title: string;
  description: string;
  actions: ReactNode;
}) {
  return (
    <main className="app-shell">
      <div className="app-shell-overlay" />
      <div className="app-shell-grid" />
      <div className="relative mx-auto flex min-h-screen w-full max-w-6xl items-center px-6 py-12 lg:px-8">
        <div className="grid w-full gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
          <section className="space-y-6">
            <div className="inline-flex rounded-full border border-amber-300/18 bg-amber-300/10 px-4 py-2 text-sm text-amber-700 dark:text-amber-50">
              Brand profile studio
            </div>
            <div className="space-y-4">
              <h1 className="font-heading max-w-2xl text-5xl font-semibold tracking-[-0.055em] text-slate-950 dark:text-white sm:text-6xl">
                {title}
              </h1>
              <p className="max-w-2xl text-lg leading-8 text-slate-600 dark:text-slate-300">
                {description}
              </p>
            </div>
            <div className="flex flex-wrap gap-3">{actions}</div>
          </section>

          <section className="grid gap-4 rounded-[2.3rem] border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] p-5 shadow-[0_40px_120px_rgba(2,6,23,0.35)] backdrop-blur-2xl sm:grid-cols-2">
            {[
              {
                label: "Identity",
                title: "Keep company story, industry cues, and operator context current.",
              },
              {
                label: "Targeting",
                title: "Show who the brand wants to work with before a campaign even opens.",
              },
              {
                label: "Workspace",
                title: "Keep the team-facing layer legible with budget, regions, and payment posture.",
              },
              {
                label: "Signals",
                title: "Turn profile fields into a sharper brief for creator-fit decisions.",
              },
            ].map((item) => (
              <article
                key={item.label}
                className="rounded-[1.7rem] app-deep-card p-5"
              >
                <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-amber-700 dark:text-amber-100/80">
                  {item.label}
                </p>
                <p className="font-heading mt-3 text-2xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
                  {item.title}
                </p>
              </article>
            ))}
          </section>
        </div>
      </div>
    </main>
  );
}

function StudioMetric({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon: ReactNode;
}) {
  return (
    <article className="rounded-[1.8rem] border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] p-5 shadow-[0_24px_70px_rgba(2,6,23,0.22)] backdrop-blur-xl">
      <div className="flex size-11 items-center justify-center rounded-[1rem] border border-amber-300/18 bg-amber-300/10 text-amber-700 dark:text-amber-50">
        {icon}
      </div>
      <p className="mt-4 text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-amber-700 dark:text-amber-100/80">
        {label}
      </p>
      <p className="font-heading mt-3 text-2xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
        {value}
      </p>
    </article>
  );
}

function StudioSideCard({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <section className="relative overflow-hidden rounded-[2rem] border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] p-6 shadow-[0_32px_100px_rgba(2,6,23,0.28)] backdrop-blur-2xl">
      <div className="absolute inset-x-0 top-0 h-36 bg-[radial-gradient(circle_at_top_left,rgba(251,191,36,0.18),transparent_38%),radial-gradient(circle_at_85%_15%,rgba(34,211,238,0.12),transparent_28%)]" />
      <div className="relative space-y-4">
        <div className="space-y-2">
          <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-amber-700 dark:text-amber-100/80">
            {eyebrow}
          </p>
          <h2 className="font-heading text-3xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
            {title}
          </h2>
          {description ? (
            <p className="text-sm leading-7 text-slate-600 dark:text-slate-300">{description}</p>
          ) : null}
        </div>
        {children}
      </div>
    </section>
  );
}

function SignalList({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-3 rounded-[1.4rem] border border-slate-200/70 dark:border-white/10 bg-slate-950/35 p-4">
      <div className="mt-0.5 flex size-10 items-center justify-center rounded-[0.9rem] border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] text-slate-100">
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
          {label}
        </p>
        <p className="mt-2 text-sm leading-6 text-slate-700 dark:text-slate-200">{value}</p>
      </div>
    </div>
  );
}

function ReadinessRow({
  label,
  complete,
}: {
  label: string;
  complete: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-[1.2rem] border border-slate-200/70 dark:border-white/10 bg-slate-100/90 dark:bg-slate-950/30 px-4 py-3">
      <p className="text-sm text-slate-700 dark:text-slate-200">{label}</p>
      <span
        className={cn(
          "inline-flex size-7 items-center justify-center rounded-full border",
          complete
            ? "border-emerald-300/18 bg-emerald-300/10 text-emerald-100"
            : "border-slate-200/70 dark:border-white/12 bg-white/80 dark:bg-white/[0.04] text-slate-500",
        )}
      >
        <CheckCircle2 className="size-4" />
      </span>
    </div>
  );
}

function BrandProfileStudioWorkspace({
  session,
  user,
  onUserRefresh,
}: {
  session: AuthSession;
  user: CurrentUser;
  onUserRefresh: (user: CurrentUser) => void;
}) {
  const router = useRouter();
  const workspace = getOwnedWorkspace(user, "BRAND");
  const defaults = useMemo(
    () =>
      buildBrandDefaults(
        user.brandProfile,
        workspace,
      ) as BrandOnboardingValues,
    [user.brandProfile, workspace],
  );

  const form = useForm<BrandOnboardingValues>({
    resolver: zodResolver(brandOnboardingSchema as never),
    defaultValues: defaults,
  });

  const [message, setMessage] = useState<{
    tone: "success" | "error";
    description: string;
  } | null>(null);
  const [slugEdited, setSlugEdited] = useState(Boolean(defaults.workspaceSlug));

  const watchedCompanyName = useWatch({
    control: form.control,
    name: "companyName",
  });
  const watchedTagline = useWatch({
    control: form.control,
    name: "tagline",
  });
  const watchedDescription = useWatch({
    control: form.control,
    name: "description",
  });
  const watchedWebsiteUrl = useWatch({
    control: form.control,
    name: "websiteUrl",
  });
  const watchedIndustry = useWatch({
    control: form.control,
    name: "industry",
  });
  const watchedCompanySize = useWatch({
    control: form.control,
    name: "companySize",
  });
  const watchedFoundedYear = useWatch({
    control: form.control,
    name: "foundedYear",
  });
  const watchedHeadquarters = useWatch({
    control: form.control,
    name: "headquarters",
  });
  const watchedCountry = useWatch({
    control: form.control,
    name: "country",
  });
  const watchedOperatingIn = useWatch({
    control: form.control,
    name: "operatingIn",
  });
  const watchedAvgCampaignBudget = useWatch({
    control: form.control,
    name: "avgCampaignBudget",
  });
  const watchedCurrency = useWatch({
    control: form.control,
    name: "currency",
  });
  const watchedPreferredPaymentMethod = useWatch({
    control: form.control,
    name: "preferredPaymentMethod",
  });
  const watchedTargetNiches = useWatch({
    control: form.control,
    name: "targetNiches",
  });
  const watchedTargetAudienceCountries = useWatch({
    control: form.control,
    name: "targetAudienceCountries",
  });
  const watchedPreferredPlatforms = useWatch({
    control: form.control,
    name: "preferredPlatforms",
  });
  const watchedPreferredCreatorTiers = useWatch({
    control: form.control,
    name: "preferredCreatorTiers",
  });
  const watchedWorkspaceName = useWatch({
    control: form.control,
    name: "workspaceName",
  });
  const watchedWorkspaceSlug = useWatch({
    control: form.control,
    name: "workspaceSlug",
  });

  useEffect(() => {
    if (slugEdited) {
      return;
    }

    const source = watchedWorkspaceName || watchedCompanyName;

    form.setValue("workspaceSlug", slugify(source), { shouldDirty: false });
  }, [form, slugEdited, watchedCompanyName, watchedWorkspaceName]);

  const industry = watchedIndustry ?? [];
  const targetNiches = watchedTargetNiches ?? [];
  const targetAudienceCountries = watchedTargetAudienceCountries ?? [];
  const preferredPlatforms = watchedPreferredPlatforms ?? [];
  const preferredCreatorTiers = watchedPreferredCreatorTiers ?? [];
  const operatingIn = watchedOperatingIn ?? [];

  const readinessChecks = [
    {
      label: "Company identity is named",
      complete: Boolean(watchedCompanyName?.trim()),
    },
    {
      label: "Description explains the brand clearly",
      complete: Boolean(watchedDescription?.trim()),
    },
    {
      label: "Industry context is visible",
      complete: industry.length > 0,
    },
    {
      label: "Target niches are selected",
      complete: targetNiches.length > 0,
    },
    {
      label: "Preferred platforms are defined",
      complete: preferredPlatforms.length > 0,
    },
    {
      label: "Audience regions are added",
      complete: targetAudienceCountries.length > 0,
    },
    {
      label: "Workspace layer is named",
      complete: Boolean(watchedWorkspaceName?.trim() || watchedWorkspaceSlug?.trim()),
    },
    {
      label: "Budget posture is visible",
      complete: Boolean(watchedAvgCampaignBudget?.trim()),
    },
  ];

  const readinessScore = Math.round(
    (readinessChecks.filter((item) => item.complete).length /
      readinessChecks.length) *
      100,
  );

  const strategicSuggestions = [
    !watchedDescription?.trim()
      ? "Write a tighter description so creators understand the brand's operating style before the first reply."
      : null,
    targetNiches.length < 2
      ? "Add more than one target niche if campaigns span multiple creator categories."
      : null,
    !watchedAvgCampaignBudget?.trim()
      ? "Set an average campaign budget to signal commercial seriousness and reduce vague inbound."
      : null,
    !watchedWorkspaceName?.trim()
      ? "Name the workspace so internal operators and invited teammates see a stable organization surface."
      : null,
  ].filter(Boolean) as string[];

  const displayName =
    watchedCompanyName?.trim() ||
    user.brandProfile?.companyName ||
    `${user.firstName} ${user.lastName}`;
  const displayTagline =
    watchedTagline?.trim() ||
    user.brandProfile?.tagline ||
    "Structured creator programs with a team-ready operating layer.";
  const displayDescription =
    watchedDescription?.trim() ||
    user.brandProfile?.description ||
    "This brand profile is being shaped into a clearer creator brief, with stronger targeting, budget posture, and workspace context.";
  const workspaceLabel =
    watchedWorkspaceName?.trim() ||
    workspace?.name ||
    `${displayName} workspace`;
  const workspaceSlugLabel =
    watchedWorkspaceSlug?.trim() ||
    workspace?.slug ||
    slugify(workspaceLabel) ||
    "brand-workspace";
  const budgetLabel = formatBudget(watchedAvgCampaignBudget, watchedCurrency);
  const industryLabel = industry.length
    ? industry.slice(0, 3).map(formatEnumLabel).join(" • ")
    : "Industry not defined yet";
  const targetingLabel = targetNiches.length
    ? targetNiches.slice(0, 3).map(formatEnumLabel).join(" • ")
    : "Target creator niches still being shaped";
  const platformLabel = preferredPlatforms.length
    ? preferredPlatforms.slice(0, 3).map(formatEnumLabel).join(" • ")
    : "Preferred platforms not selected";
  const tierLabel = preferredCreatorTiers.length
    ? preferredCreatorTiers.map(formatEnumLabel).join(" • ")
    : "Open to all creator tiers";
  const regionLabel = operatingIn.length
    ? operatingIn.slice(0, 4).join(" • ")
    : "Operating regions not set";
  const audienceLabel = targetAudienceCountries.length
    ? targetAudienceCountries.slice(0, 4).join(" • ")
    : "Audience countries not specified";
  const baseLocation =
    [watchedHeadquarters?.trim(), watchedCountry?.trim()].filter(Boolean).join(", ") ||
    user.brandProfile?.headquarters ||
    "Location still being shaped";
  const companySizeLabel = watchedCompanySize || "Size not shared";
  const foundedLabel = watchedFoundedYear?.trim()
    ? `Founded ${watchedFoundedYear.trim()}`
    : "Founded year not shared";
  const paymentLabel = watchedPreferredPaymentMethod
    ? formatEnumLabel(watchedPreferredPaymentMethod)
    : "Payment method not chosen";

  async function handleSave(values: BrandOnboardingValues) {
    setMessage(null);

    try {
      await onboardBrand(session.accessToken, toBrandPayload(values));
      const nextUser = await fetchCurrentUser(session.accessToken);
      const nextWorkspace = getOwnedWorkspace(nextUser, "BRAND");
      const nextDefaults = buildBrandDefaults(
        nextUser.brandProfile,
        nextWorkspace,
      ) as BrandOnboardingValues;

      onUserRefresh(nextUser);
      form.reset(nextDefaults);
      setSlugEdited(Boolean(nextDefaults.workspaceSlug));
      setMessage({
        tone: "success",
        description:
          "Brand profile updates saved. Creator targeting, workspace identity, and commercial context are current again.",
      });
    } catch (error) {
      if (error instanceof ApiError) {
        setMessage({
          tone: "error",
          description: error.message,
        });

        Object.entries(error.fieldErrors ?? {}).forEach(([field, value]) => {
          if (field in values) {
            form.setError(field as keyof BrandOnboardingValues, {
              type: "server",
              message: value,
            });
          }
        });

        return;
      }

      setMessage({
        tone: "error",
        description: "We could not save the brand profile right now.",
      });
    }
  }

  return (
    <main className="app-shell">
      <div className="app-shell-overlay" />
      <div className="app-shell-grid" />
      <div className="absolute left-[-10rem] top-20 size-96 rounded-full bg-amber-400/12 blur-3xl" />
      <div className="absolute bottom-[-8rem] right-[-4rem] size-[26rem] rounded-full bg-cyan-400/10 blur-3xl" />

      <div className="relative mx-auto w-full max-w-[1600px] px-4 pb-14 pt-4 sm:px-6 lg:px-8">
        <header className="rounded-[2rem] app-chrome px-4 py-3 sm:px-5">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
            <div className="flex items-center gap-4">
              <Link href="/" className="flex items-center gap-3">
                <div className="flex size-11 items-center justify-center rounded-[1.25rem] bg-gradient-to-br from-amber-300 via-orange-400 to-cyan-300 text-sm font-bold text-slate-950 shadow-[0_14px_32px_rgba(251,191,36,0.28)]">
                  F
                </div>
                <div>
                  <p className="font-heading text-xl font-semibold tracking-tight text-slate-950 dark:text-white">
                    Tierloom
                  </p>
                  <p className="text-xs tracking-[0.08em] text-slate-500 dark:text-slate-400">
                    brand profile studio
                  </p>
                </div>
              </Link>

              <div className="hidden items-center gap-2 rounded-full border border-slate-200/60 dark:border-white/8 bg-white/76 dark:bg-white/[0.03] p-1 lg:flex">
                {["Studio", "Targeting", "Workspace", "Signals"].map((item) => (
                  <span
                    key={item}
                    className="rounded-full px-3 py-2 text-sm text-slate-600 dark:text-slate-300"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <ModeToggle />
              {/* <Button
                asChild
                variant="ghost"
                className="rounded-full border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] text-slate-950 dark:text-white hover:bg-white/[0.08] hover:text-slate-950 dark:hover:text-white"
              >
                <Link href="/campaigns">Open campaigns</Link>
              </Button> */}
              <Button
                asChild
                variant="ghost"
                className="rounded-full border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] text-slate-950 dark:text-white hover:bg-white/[0.08] hover:text-slate-950 dark:hover:text-white"
              >
                <Link href={getProductHomeHref()}>Open Pulse</Link>
              </Button>
              <Button
                size="sm"
                className="rounded-full bg-white text-slate-950 hover:bg-amber-50"
                onClick={() => {
                  clearAuthSession();
                  startTransition(() => {
                    router.push("/login");
                  });
                }}
              >
                <LogOut className="size-4" />
                Sign out
              </Button>
            </div>
          </div>
        </header>

        <section className="grid gap-6 py-8 xl:grid-cols-[1.05fr_0.95fr]">
          <div className="space-y-6">
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-full border border-amber-300/18 bg-amber-300/10 px-4 py-2 text-sm text-amber-700 dark:text-amber-50">
                Brand workspace
              </span>
              <span className="rounded-full border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] px-4 py-2 text-sm text-slate-600 dark:text-slate-300">
                /{workspaceSlugLabel}
              </span>
              <span className="rounded-full border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] px-4 py-2 text-sm text-slate-600 dark:text-slate-300">
                {readinessScore}% profile readiness
              </span>
            </div>

            <div className="space-y-5">
              <h1 className="font-heading max-w-5xl text-5xl font-semibold tracking-[-0.065em] text-slate-950 dark:text-white sm:text-6xl xl:text-7xl">
                Shape the operator-facing brand profile behind every creator program.
              </h1>
              <p className="max-w-3xl text-lg leading-8 text-slate-600 dark:text-slate-300">
                This is the private layer where the brand gets precise about story,
                targeting, budget posture, and workspace context so campaigns feel
                more intentional before the first shortlist is built.
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <StudioMetric
                label="Brand narrative"
                value={
                  watchedDescription?.trim()
                    ? "Reads like a real brief"
                    : "Needs a stronger story"
                }
                icon={<Building2 className="size-5" />}
              />
              <StudioMetric
                label="Creator targeting"
                value={
                  targetNiches.length > 0
                    ? `${targetNiches.length} niche signals active`
                    : "No niche focus yet"
                }
                icon={<Target className="size-5" />}
              />
              <StudioMetric
                label="Operating posture"
                value={
                  watchedAvgCampaignBudget?.trim()
                    ? budgetLabel
                    : "Budget still hidden"
                }
                icon={<Wallet className="size-5" />}
              />
            </div>
          </div>

          <StudioSideCard
            eyebrow="Live operator brief"
            title={displayName}
            description={displayTagline}
          >
            <p className="text-base leading-7 text-slate-600 dark:text-slate-300">
              {displayDescription}
            </p>
            <div className="flex flex-wrap gap-2">
              {[industryLabel, targetingLabel, platformLabel].map((item) => (
                <span
                  key={item}
                  className="rounded-full border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] px-3 py-2 text-sm text-slate-700 dark:text-slate-200"
                >
                  {item}
                </span>
              ))}
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <SignalList
                icon={<MapPin className="size-4" />}
                label="Location"
                value={baseLocation}
              />
              <SignalList
                icon={<Globe2 className="size-4" />}
                label="Operating in"
                value={regionLabel}
              />
              <SignalList
                icon={<Wallet className="size-4" />}
                label="Average budget"
                value={budgetLabel}
              />
              <SignalList
                icon={<Layers3 className="size-4" />}
                label="Workspace"
                value={`/${workspaceSlugLabel} • ${workspaceLabel}`}
              />
            </div>
          </StudioSideCard>
        </section>

        <section className="grid gap-6 xl:grid-cols-[minmax(0,1.08fr)_28rem]">
          <div className="space-y-5">
            {message ? (
              <FormNotice
                tone={message.tone}
                title={
                  message.tone === "success"
                    ? "Brand profile updated"
                    : "We could not save the brand profile"
                }
                description={message.description}
              />
            ) : null}

            <form className="space-y-5" onSubmit={form.handleSubmit(handleSave)}>
              <FormSection
                title="Brand identity"
                description="Keep the company story sharp enough that creators, operators, and analysts can all read the same picture."
              >
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field
                    label="Company name"
                    error={form.formState.errors.companyName?.message}
                  >
                    <AuthInput
                      {...form.register("companyName")}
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
                      placeholder="Creator intelligence platform"
                      error={Boolean(form.formState.errors.tagline)}
                    />
                  </Field>
                </div>

                <div className="mt-5">
                  <Field
                    label="Description"
                    optional
                    error={form.formState.errors.description?.message}
                  >
                    <AuthTextarea
                      {...form.register("description")}
                      placeholder="Explain what the brand sells, how it works with creators, and what good campaign outcomes look like."
                      error={Boolean(form.formState.errors.description)}
                    />
                  </Field>
                </div>

                <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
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
                    label="Company size"
                    optional
                    error={form.formState.errors.companySize?.message}
                  >
                    <AuthSelect
                      {...form.register("companySize", {
                        setValueAs: (value) => value || undefined,
                      })}
                      error={Boolean(form.formState.errors.companySize)}
                    >
                      <option value="">Select size</option>
                      {COMPANY_SIZES.map((size) => (
                        <option key={size} value={size}>
                          {size}
                        </option>
                      ))}
                    </AuthSelect>
                  </Field>

                  <Field
                    label="Founded year"
                    optional
                    error={form.formState.errors.foundedYear?.message}
                  >
                    <AuthInput
                      {...form.register("foundedYear")}
                      inputMode="numeric"
                      placeholder="2023"
                      error={Boolean(form.formState.errors.foundedYear)}
                    />
                  </Field>

                  <Field
                    label="Industry"
                    error={form.formState.errors.industry?.message as string | undefined}
                  >
                    <Controller
                      control={form.control}
                      name="industry"
                      render={({ field }) => (
                        <ChipMultiSelect
                          value={field.value}
                          onChange={field.onChange}
                          options={CONTENT_CATEGORIES.map((item) => ({
                            value: item,
                            label: formatEnumLabel(item),
                          }))}
                        />
                      )}
                    />
                  </Field>
                </div>

                <div className="mt-5 grid gap-5 sm:grid-cols-2">
                  <Field
                    label="Headquarters"
                    optional
                    error={form.formState.errors.headquarters?.message}
                  >
                    <AuthInput
                      {...form.register("headquarters")}
                      placeholder="Bangalore"
                      error={Boolean(form.formState.errors.headquarters)}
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
              </FormSection>

              <FormSection
                title="Creator targeting"
                description="Make creator fit more explicit so campaigns start with signal instead of guesswork."
              >
                <div className="space-y-5">
                  <Field
                    label="Target niches"
                    error={form.formState.errors.targetNiches?.message as string | undefined}
                  >
                    <Controller
                      control={form.control}
                      name="targetNiches"
                      render={({ field }) => (
                        <ChipMultiSelect
                          value={field.value}
                          onChange={field.onChange}
                          options={CONTENT_CATEGORIES.map((item) => ({
                            value: item,
                            label: formatEnumLabel(item),
                          }))}
                        />
                      )}
                    />
                  </Field>

                  <Field
                    label="Preferred platforms"
                    error={form.formState.errors.preferredPlatforms?.message as string | undefined}
                  >
                    <Controller
                      control={form.control}
                      name="preferredPlatforms"
                      render={({ field }) => (
                        <ChipMultiSelect
                          value={field.value}
                          onChange={field.onChange}
                          options={PLATFORM_TYPES.map((item) => ({
                            value: item,
                            label: formatEnumLabel(item),
                          }))}
                        />
                      )}
                    />
                  </Field>

                  <Field
                    label="Preferred creator tiers"
                    hint="Leave this open if the program does not need strict tier gating."
                    error={form.formState.errors.preferredCreatorTiers?.message as string | undefined}
                  >
                    <Controller
                      control={form.control}
                      name="preferredCreatorTiers"
                      render={({ field }) => (
                        <ChipMultiSelect
                          value={field.value}
                          onChange={field.onChange}
                          options={CREATOR_TIERS.map((item) => ({
                            value: item,
                            label: formatEnumLabel(item),
                          }))}
                        />
                      )}
                    />
                  </Field>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <Field
                      label="Target audience countries"
                      error={form.formState.errors.targetAudienceCountries?.message as string | undefined}
                    >
                      <Controller
                        control={form.control}
                        name="targetAudienceCountries"
                        render={({ field }) => (
                          <TagsInput
                            value={field.value}
                            onChange={field.onChange}
                            placeholder="Add country and press enter"
                            suggestions={[...countrySuggestions]}
                          />
                        )}
                      />
                    </Field>

                    <Field
                      label="Operating in"
                      error={form.formState.errors.operatingIn?.message as string | undefined}
                    >
                      <Controller
                        control={form.control}
                        name="operatingIn"
                        render={({ field }) => (
                          <TagsInput
                            value={field.value}
                            onChange={field.onChange}
                            placeholder="Add region and press enter"
                            suggestions={[...presenceSuggestions]}
                          />
                        )}
                      />
                    </Field>
                  </div>
                </div>
              </FormSection>

              <FormSection
                title="Operating layer"
                description="Keep the commercial and workspace cues strong enough that the brand reads like a real operating system."
              >
                <div className="grid gap-5 sm:grid-cols-3">
                  <Field
                    label="Average campaign budget"
                    optional
                    error={form.formState.errors.avgCampaignBudget?.message}
                  >
                    <AuthInput
                      {...form.register("avgCampaignBudget")}
                      placeholder="250000"
                      inputMode="numeric"
                      error={Boolean(form.formState.errors.avgCampaignBudget)}
                    />
                  </Field>

                  <Field
                    label="Currency"
                    error={form.formState.errors.currency?.message as string | undefined}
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

                  <Field
                    label="Preferred payment method"
                    optional
                    error={form.formState.errors.preferredPaymentMethod?.message as string | undefined}
                  >
                    <AuthSelect
                      {...form.register("preferredPaymentMethod", {
                        setValueAs: (value) => value || undefined,
                      })}
                      error={Boolean(form.formState.errors.preferredPaymentMethod)}
                    >
                      <option value="">Select method</option>
                      {PAYMENT_METHODS.map((method) => (
                        <option key={method} value={method}>
                          {formatEnumLabel(method)}
                        </option>
                      ))}
                    </AuthSelect>
                  </Field>
                </div>

                <div className="mt-5 grid gap-5 sm:grid-cols-2">
                  <Field
                    label="Workspace name"
                    optional
                    error={form.formState.errors.workspaceName?.message}
                    hint="Defaults to the company name if you leave it empty."
                  >
                    <AuthInput
                      {...form.register("workspaceName")}
                      placeholder="Tierloom brand team"
                      error={Boolean(form.formState.errors.workspaceName)}
                    />
                  </Field>

                  <Field
                    label="Workspace slug"
                    optional
                    error={form.formState.errors.workspaceSlug?.message}
                    hint="Auto-suggested from the company or workspace name until you customize it."
                  >
                    <AuthInput
                      {...form.register("workspaceSlug")}
                      placeholder="tierloom-brand-team"
                      error={Boolean(form.formState.errors.workspaceSlug)}
                      onChange={(event) => {
                        setSlugEdited(true);
                        form.setValue("workspaceSlug", event.target.value, {
                          shouldDirty: true,
                        });
                      }}
                    />
                  </Field>
                </div>

                <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  <Field
                    label="Instagram URL"
                    optional
                    error={form.formState.errors.instagramUrl?.message}
                  >
                    <AuthInput
                      {...form.register("instagramUrl")}
                      placeholder="https://instagram.com/brand"
                      error={Boolean(form.formState.errors.instagramUrl)}
                    />
                  </Field>

                  <Field
                    label="YouTube URL"
                    optional
                    error={form.formState.errors.youtubeUrl?.message}
                  >
                    <AuthInput
                      {...form.register("youtubeUrl")}
                      placeholder="https://youtube.com/@brand"
                      error={Boolean(form.formState.errors.youtubeUrl)}
                    />
                  </Field>

                  <Field
                    label="LinkedIn URL"
                    optional
                    error={form.formState.errors.linkedinUrl?.message}
                  >
                    <AuthInput
                      {...form.register("linkedinUrl")}
                      placeholder="https://linkedin.com/company/brand"
                      error={Boolean(form.formState.errors.linkedinUrl)}
                    />
                  </Field>

                  <Field
                    label="Twitter / X URL"
                    optional
                    error={form.formState.errors.twitterUrl?.message}
                  >
                    <AuthInput
                      {...form.register("twitterUrl")}
                      placeholder="https://x.com/brand"
                      error={Boolean(form.formState.errors.twitterUrl)}
                    />
                  </Field>

                  <Field
                    label="Facebook URL"
                    optional
                    error={form.formState.errors.facebookUrl?.message}
                  >
                    <AuthInput
                      {...form.register("facebookUrl")}
                      placeholder="https://facebook.com/brand"
                      error={Boolean(form.formState.errors.facebookUrl)}
                    />
                  </Field>

                  <Field
                    label="Logo URL"
                    optional
                    error={form.formState.errors.logoUrl?.message}
                  >
                    <AuthInput
                      {...form.register("logoUrl")}
                      placeholder="https://cdn.example.com/logo.png"
                      error={Boolean(form.formState.errors.logoUrl)}
                    />
                  </Field>
                </div>
              </FormSection>

              <div className="flex flex-wrap gap-3">
                <Button
                  type="submit"
                  className="rounded-full bg-white text-slate-950 hover:bg-amber-50"
                  disabled={form.formState.isSubmitting}
                >
                  {form.formState.isSubmitting
                    ? "Saving brand profile..."
                    : "Save brand profile"}
                  <ArrowRight className="size-4" />
                </Button>
                {/* <Button
                  asChild
                  variant="ghost"
                  className="rounded-full border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] text-slate-950 dark:text-white hover:bg-white/[0.08] hover:text-slate-950 dark:hover:text-white"
                >
                  <Link href="/campaigns">Review campaigns</Link>
                </Button> */}
              </div>
            </form>
          </div>

          <aside className="space-y-5 xl:sticky xl:top-4 xl:self-start">
            <StudioSideCard
              eyebrow="Readiness"
              title={`${readinessScore}% shaped`}
              description="A sharper brand profile reduces guesswork for creators and makes internal campaign decisions easier to align."
            >
              <div className="grid gap-3">
                {readinessChecks.map((item) => (
                  <ReadinessRow
                    key={item.label}
                    label={item.label}
                    complete={item.complete}
                  />
                ))}
              </div>
            </StudioSideCard>

            <StudioSideCard
              eyebrow="Signal summary"
              title="What the profile is saying right now"
              description="This side condenses the current form state into the cues a creator or operator would infer at a glance."
            >
              <SignalList
                icon={<BriefcaseBusiness className="size-4" />}
                label="Company shape"
                value={`${companySizeLabel} • ${foundedLabel}`}
              />
              <SignalList
                icon={<Target className="size-4" />}
                label="Targeting"
                value={targetingLabel}
              />
              <SignalList
                icon={<Sparkles className="size-4" />}
                label="Preferred platforms"
                value={platformLabel}
              />
              <SignalList
                icon={<Layers3 className="size-4" />}
                label="Creator tiers"
                value={tierLabel}
              />
              <SignalList
                icon={<Wallet className="size-4" />}
                label="Commercial layer"
                value={`${budgetLabel} • ${paymentLabel}`}
              />
              <SignalList
                icon={<Globe2 className="size-4" />}
                label="Audience countries"
                value={audienceLabel}
              />
            </StudioSideCard>

            <StudioSideCard
              eyebrow="Suggestions"
              title="Where to sharpen next"
              description="These are the weakest points in the current profile state."
            >
              <div className="space-y-3">
                {strategicSuggestions.length ? (
                  strategicSuggestions.map((item) => (
                    <div
                      key={item}
                      className="rounded-[1.4rem] border border-slate-200/70 dark:border-white/10 bg-slate-950/35 p-4"
                    >
                      <p className="text-sm leading-6 text-slate-700 dark:text-slate-200">{item}</p>
                    </div>
                  ))
                ) : (
                  <div className="rounded-[1.4rem] border border-emerald-300/18 bg-emerald-300/10 p-4">
                    <p className="text-sm leading-6 text-emerald-50">
                      The profile already has strong identity, targeting, and commercial context. The next improvement is campaign-specific detail.
                    </p>
                  </div>
                )}

                <div className="rounded-[1.4rem] border border-slate-200/70 dark:border-white/10 bg-slate-950/35 p-4">
                  <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-amber-700 dark:text-amber-100/80">
                    Website signal
                  </p>
                  <p className="mt-2 text-sm leading-6 text-slate-700 dark:text-slate-200">
                    {watchedWebsiteUrl?.trim()
                      ? watchedWebsiteUrl.trim()
                      : "No website URL is attached yet, so the profile still loses an external trust cue."}
                  </p>
                </div>
              </div>
            </StudioSideCard>
          </aside>
        </section>
      </div>
    </main>
  );
}

export function BrandProfileStudioPage() {
  const router = useRouter();
  const [state, setState] = useState<StudioState>({ status: "loading" });

  useEffect(() => {
    let active = true;

    async function bootstrap() {
      const session = getAuthSession();

      if (!session) {
        if (active) {
          setState({ status: "unauthenticated" });
        }
        return;
      }

      try {
        const user = await fetchCurrentUser(session.accessToken);

        if (user.systemRole !== "BRAND") {
          if (active) {
            setState({ status: "wrong-role", actualRole: user.systemRole });
          }
          return;
        }

        if (!hasCompletedOnboarding(user, user.systemRole)) {
          if (active) {
            setState({ status: "redirecting" });
          }

          startTransition(() => {
            router.replace(getOnboardingHref(user.systemRole));
          });
          return;
        }

        if (active) {
          setState({ status: "ready", session, user });
        }
      } catch (error) {
        if (error instanceof ApiError && error.statusCode === 401) {
          clearAuthSession();

          if (active) {
            setState({ status: "unauthenticated" });
          }
          return;
        }

        if (active) {
          setState({
            status: "error",
            message:
              error instanceof ApiError
                ? error.message
                : "We could not open the brand profile studio right now.",
          });
        }
      }
    }

    void bootstrap();

    return () => {
      active = false;
    };
  }, [router]);

  if (state.status === "loading") {
    return (
      <BrandStudioState
        title="Opening the brand profile studio…"
        description="We are checking the authenticated session and loading the brand operating surface."
        actions={null}
      />
    );
  }

  if (state.status === "redirecting") {
    return (
      <BrandStudioState
        title="Routing you into onboarding…"
        description="The brand profile needs its first setup completed before the studio can open."
        actions={null}
      />
    );
  }

  if (state.status === "unauthenticated") {
    return (
      <BrandStudioState
        title="Sign in to edit the brand profile."
        description="This studio edits the live organization profile, targeting logic, and workspace cues behind the brand account."
        actions={
          <>
            <Button asChild className="rounded-full bg-white text-slate-950 hover:bg-amber-50">
              <Link href="/login?role=BRAND">Sign in</Link>
            </Button>
            <Button
              asChild
              variant="ghost"
              className="rounded-full border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] text-slate-950 dark:text-white hover:bg-white/[0.08] hover:text-slate-950 dark:hover:text-white"
            >
              <Link href="/register">Create account</Link>
            </Button>
          </>
        }
      />
    );
  }

  if (state.status === "wrong-role") {
    return (
      <BrandStudioState
        title="This session is not a brand workspace."
        description={`The active session belongs to ${state.actualRole.toLowerCase()}, so the brand editing surface cannot open with that account context.`}
        actions={
          <>
            <Button asChild className="rounded-full bg-white text-slate-950 hover:bg-amber-50">
              <Link href={getProductHomeHref()}>Go to Pulse</Link>
            </Button>
            <Button
              asChild
              variant="ghost"
              className="rounded-full border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] text-slate-950 dark:text-white hover:bg-white/[0.08] hover:text-slate-950 dark:hover:text-white"
            >
              <Link href="/login">Switch account</Link>
            </Button>
          </>
        }
      />
    );
  }

  if (state.status === "error") {
    return (
      <BrandStudioState
        title="We could not open the brand profile studio."
        description={state.message}
        actions={
          <>
            <Button
              className="rounded-full bg-white text-slate-950 hover:bg-amber-50"
              onClick={() => window.location.reload()}
            >
              Try again
            </Button>
            <Button
              asChild
              variant="ghost"
              className="rounded-full border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] text-slate-950 dark:text-white hover:bg-white/[0.08] hover:text-slate-950 dark:hover:text-white"
            >
              <Link href={getProductHomeHref()}>Go to Pulse</Link>
            </Button>
          </>
        }
      />
    );
  }

  return (
    <BrandProfileStudioWorkspace
      key={state.user.id}
      session={state.session}
      user={state.user}
      onUserRefresh={(nextUser) => {
        setState({ status: "ready", session: state.session, user: nextUser });
      }}
    />
  );
}
