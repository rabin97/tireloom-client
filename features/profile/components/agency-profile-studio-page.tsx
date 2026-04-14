"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowRight,
  BriefcaseBusiness,
  Building2,
  CheckCircle2,
  Globe2,
  LayoutGrid,
  LogOut,
  Mail,
  MapPin,
  ShieldCheck,
  UsersRound,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  startTransition,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { Controller, useForm, useWatch } from "react-hook-form";

import { Button } from "@/components/ui/button";
import {
  ApiError,
  fetchCurrentUser,
  onboardAgency,
} from "@/features/auth/api";
import {
  AuthInput,
  AuthTextarea,
  ChipMultiSelect,
  Field,
  FormNotice,
  FormSection,
  TagsInput,
} from "@/features/auth/components/auth-form-primitives";
import { CONTENT_CATEGORIES } from "@/features/auth/constants";
import {
  agencyOnboardingSchema,
  type AgencyOnboardingValues,
} from "@/features/auth/schemas";
import {
  clearAuthSession,
  getAuthSession,
} from "@/features/auth/storage";
import type { AuthSession, CurrentUser } from "@/features/auth/types";
import {
  buildAgencyDefaults,
  formatEnumLabel,
  getOnboardingHref,
  getOwnedWorkspace,
  getProductHomeHref,
  hasCompletedOnboarding,
  slugify,
  toAgencyPayload,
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

const serviceSuggestions = [
  "Campaign Management",
  "Talent Scouting",
  "Creator Pod Design",
  "Creative Strategy",
  "Usage Rights Coordination",
  "Performance Reporting",
  "Brand Partnerships",
  "Negotiation Support",
] as const;

function AgencyStudioState({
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
            <div className="inline-flex rounded-full border border-violet-300/18 bg-violet-300/10 px-4 py-2 text-sm text-violet-700 dark:text-violet-50">
              Agency profile studio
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
                label: "Positioning",
                title: "Show why the agency is trusted to package both creator talent and client outcomes.",
              },
              {
                label: "Services",
                title: "Turn the offer stack into something buyers and creators can read in one scan.",
              },
              {
                label: "Workspace",
                title: "Keep the operating layer visible so this feels like a real team surface.",
              },
              {
                label: "Signals",
                title: "Make contact, specializations, and handoff quality legible before the first call.",
              },
            ].map((item) => (
              <article
                key={item.label}
                className="rounded-[1.7rem] app-deep-card p-5"
              >
                <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-violet-700/80 dark:text-violet-100/80">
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
      <div className="flex size-11 items-center justify-center rounded-[1rem] border border-violet-300/18 bg-violet-300/10 text-violet-700 dark:text-violet-50">
        {icon}
      </div>
      <p className="mt-4 text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-violet-700/80 dark:text-violet-100/80">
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
      <div className="absolute inset-x-0 top-0 h-36 bg-[radial-gradient(circle_at_top_left,rgba(196,181,253,0.2),transparent_38%),radial-gradient(circle_at_85%_15%,rgba(34,211,238,0.14),transparent_28%)]" />
      <div className="relative space-y-4">
        <div className="space-y-2">
          <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-violet-700/80 dark:text-violet-100/80">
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

function AgencyProfileStudioWorkspace({
  session,
  user,
  onUserRefresh,
}: {
  session: AuthSession;
  user: CurrentUser;
  onUserRefresh: (user: CurrentUser) => void;
}) {
  const router = useRouter();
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

  const [message, setMessage] = useState<{
    tone: "success" | "error";
    description: string;
  } | null>(null);
  const [slugEdited, setSlugEdited] = useState(Boolean(defaults.workspaceSlug));

  const watchedAgencyName = useWatch({
    control: form.control,
    name: "agencyName",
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
  const watchedCountry = useWatch({
    control: form.control,
    name: "country",
  });
  const watchedCity = useWatch({
    control: form.control,
    name: "city",
  });
  const watchedSpecializations = useWatch({
    control: form.control,
    name: "specializations",
  });
  const watchedServiceOfferings = useWatch({
    control: form.control,
    name: "serviceOfferings",
  });
  const watchedWorkspaceName = useWatch({
    control: form.control,
    name: "workspaceName",
  });
  const watchedWorkspaceSlug = useWatch({
    control: form.control,
    name: "workspaceSlug",
  });
  const watchedContactEmail = useWatch({
    control: form.control,
    name: "contactEmail",
  });
  const watchedContactPhone = useWatch({
    control: form.control,
    name: "contactPhone",
  });
  const watchedLogoUrl = useWatch({
    control: form.control,
    name: "logoUrl",
  });
  const watchedCoverImageUrl = useWatch({
    control: form.control,
    name: "coverImageUrl",
  });

  useEffect(() => {
    if (slugEdited) {
      return;
    }

    const source = watchedWorkspaceName || watchedAgencyName;

    form.setValue("workspaceSlug", slugify(source), { shouldDirty: false });
  }, [form, slugEdited, watchedAgencyName, watchedWorkspaceName]);

  const specializations = watchedSpecializations ?? [];
  const serviceOfferings = watchedServiceOfferings ?? [];
  const hasContactSignal = Boolean(
    watchedContactEmail?.trim() || watchedContactPhone?.trim(),
  );

  const readinessChecks = [
    {
      label: "Agency identity is named",
      complete: Boolean(watchedAgencyName?.trim()),
    },
    {
      label: "Description explains the operating model",
      complete: Boolean(watchedDescription?.trim()),
    },
    {
      label: "Specializations are selected",
      complete: specializations.length > 0,
    },
    {
      label: "Service offerings are listed",
      complete: serviceOfferings.length > 0,
    },
    {
      label: "Workspace layer is named",
      complete: Boolean(watchedWorkspaceName?.trim() || watchedWorkspaceSlug?.trim()),
    },
    {
      label: "Contact route is visible",
      complete: hasContactSignal,
    },
    {
      label: "Website trust cue is attached",
      complete: Boolean(watchedWebsiteUrl?.trim()),
    },
    {
      label: "Location context is visible",
      complete: Boolean(watchedCity?.trim() || watchedCountry?.trim()),
    },
  ];

  const readinessScore = Math.round(
    (readinessChecks.filter((item) => item.complete).length /
      readinessChecks.length) *
      100,
  );

  const strategicSuggestions = [
    !watchedDescription?.trim()
      ? "Write how the agency packages creators, handles client pressure, and reduces delivery friction."
      : null,
    specializations.length < 2
      ? "Add more than one specialization if the agency wants to feel like a real network operator, not a one-note service."
      : null,
    serviceOfferings.length < 3
      ? "List at least three service offerings so the offer stack reads like a real operating layer."
      : null,
    !watchedWorkspaceName?.trim()
      ? "Name the workspace so invited teammates and clients can recognize the operating surface immediately."
      : null,
    !hasContactSignal
      ? "Publish a contact route so brands and creators know how the agency actually opens conversations."
      : null,
  ].filter(Boolean) as string[];

  const displayName =
    watchedAgencyName?.trim() ||
    user.agencyProfile?.agencyName ||
    `${user.firstName} ${user.lastName}`;
  const displayTagline =
    watchedTagline?.trim() ||
    user.agencyProfile?.tagline ||
    "Operator-first agency packaging talent, strategy, and delivery into one trust surface.";
  const displayDescription =
    watchedDescription?.trim() ||
    user.agencyProfile?.description ||
    "This agency profile is being shaped into a clearer relationship layer, where services, specialization, and execution posture are visible before the first shortlist or scope call.";
  const workspaceLabel =
    watchedWorkspaceName?.trim() ||
    workspace?.name ||
    `${displayName} workspace`;
  const workspaceSlugLabel =
    watchedWorkspaceSlug?.trim() ||
    workspace?.slug ||
    slugify(workspaceLabel) ||
    "agency-workspace";
  const specializationLabel = specializations.length
    ? specializations.slice(0, 3).map(formatEnumLabel).join(" • ")
    : "Specializations still being shaped";
  const serviceLabel = serviceOfferings.length
    ? serviceOfferings.slice(0, 4).join(" • ")
    : "Service stack not listed yet";
  const profileLocation =
    [user.agencyProfile?.city, user.agencyProfile?.country]
      .filter(Boolean)
      .join(", ");
  const locationLabel =
    [watchedCity?.trim(), watchedCountry?.trim()].filter(Boolean).join(", ") ||
    profileLocation ||
    "Location still being shaped";
  const contactLabel =
    [watchedContactEmail?.trim(), watchedContactPhone?.trim()]
      .filter(Boolean)
      .join(" • ") || "No contact route published yet";
  const websiteLabel = watchedWebsiteUrl?.trim() || "No website URL attached yet";
  const assetLabel =
    [
      watchedLogoUrl?.trim() ? "Logo reference attached" : null,
      watchedCoverImageUrl?.trim() ? "Cover image attached" : null,
    ]
      .filter(Boolean)
      .join(" • ") || "Identity assets not attached yet";

  async function handleSave(values: AgencyOnboardingValues) {
    setMessage(null);

    try {
      await onboardAgency(session.accessToken, toAgencyPayload(values));
      const nextUser = await fetchCurrentUser(session.accessToken);
      const nextWorkspace = getOwnedWorkspace(nextUser, "AGENCY");
      const nextDefaults = buildAgencyDefaults(
        nextUser.agencyProfile,
        nextWorkspace,
      ) as AgencyOnboardingValues;

      onUserRefresh(nextUser);
      form.reset(nextDefaults);
      setSlugEdited(Boolean(nextDefaults.workspaceSlug));
      setMessage({
        tone: "success",
        description:
          "Agency profile updates saved. Services, specialization, and workspace cues are aligned again.",
      });
    } catch (error) {
      if (error instanceof ApiError) {
        setMessage({
          tone: "error",
          description: error.message,
        });

        Object.entries(error.fieldErrors ?? {}).forEach(([field, value]) => {
          if (field in values) {
            form.setError(field as keyof AgencyOnboardingValues, {
              type: "server",
              message: value,
            });
          }
        });

        return;
      }

      setMessage({
        tone: "error",
        description: "We could not save the agency profile right now.",
      });
    }
  }

  return (
    <main className="app-shell">
      <div className="app-shell-overlay" />
      <div className="app-shell-grid" />
      <div className="absolute left-[-10rem] top-20 size-96 rounded-full bg-violet-400/14 blur-3xl" />
      <div className="absolute bottom-[-8rem] right-[-4rem] size-[26rem] rounded-full bg-cyan-400/10 blur-3xl" />

      <div className="relative mx-auto w-full max-w-[1600px] px-4 pb-14 pt-4 sm:px-6 lg:px-8">
        <header className="rounded-[2rem] app-chrome px-4 py-3 sm:px-5">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
            <div className="flex items-center gap-4">
              <Link href="/" className="flex items-center gap-3">
                <div className="flex size-11 items-center justify-center rounded-[1.25rem] bg-gradient-to-br from-violet-300 via-fuchsia-400 to-cyan-300 text-sm font-bold text-slate-950 shadow-[0_14px_32px_rgba(196,181,253,0.28)]">
                  F
                </div>
                <div>
                  <p className="font-heading text-xl font-semibold tracking-tight text-slate-950 dark:text-white">
                    Tierloom
                  </p>
                  <p className="text-xs tracking-[0.08em] text-slate-500 dark:text-slate-400">
                    agency profile studio
                  </p>
                </div>
              </Link>

              <div className="hidden items-center gap-2 rounded-full border border-slate-200/60 dark:border-white/8 bg-white/76 dark:bg-white/[0.03] p-1 lg:flex">
                {["Studio", "Services", "Workspace", "Signals"].map((item) => (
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
                className="rounded-full bg-white text-slate-950 hover:bg-violet-50"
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
              <span className="rounded-full border border-violet-300/18 bg-violet-300/10 px-4 py-2 text-sm text-violet-700 dark:text-violet-50">
                Agency workspace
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
                Shape the agency profile that makes roster trust and client delivery feel instantly legible.
              </h1>
              <p className="max-w-3xl text-lg leading-8 text-slate-600 dark:text-slate-300">
                This is the private layer where the agency gets clear about
                positioning, service architecture, workspace identity, and
                contact posture so briefs move faster and the team reads like a
                real operator from the first scan.
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <StudioMetric
                label="Service surface"
                value={
                  serviceOfferings.length > 0
                    ? `${serviceOfferings.length} offer lanes visible`
                    : "Offer stack still vague"
                }
                icon={<BriefcaseBusiness className="size-5" />}
              />
              <StudioMetric
                label="Specialization pull"
                value={
                  specializations.length > 0
                    ? `${specializations.length} vertical signals active`
                    : "No specialization yet"
                }
                icon={<UsersRound className="size-5" />}
              />
              <StudioMetric
                label="Handoff clarity"
                value={
                  hasContactSignal
                    ? "Live contact route"
                    : "Contact path still hidden"
                }
                icon={<ShieldCheck className="size-5" />}
              />
            </div>
          </div>

          <StudioSideCard
            eyebrow="Live agency brief"
            title={displayName}
            description={displayTagline}
          >
            <p className="text-base leading-7 text-slate-600 dark:text-slate-300">
              {displayDescription}
            </p>
            <div className="flex flex-wrap gap-2">
              {[specializationLabel, serviceLabel, workspaceLabel].map((item) => (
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
                value={locationLabel}
              />
              <SignalList
                icon={<UsersRound className="size-4" />}
                label="Specializations"
                value={specializationLabel}
              />
              <SignalList
                icon={<BriefcaseBusiness className="size-4" />}
                label="Service stack"
                value={serviceLabel}
              />
              <SignalList
                icon={<LayoutGrid className="size-4" />}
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
                    ? "Agency profile updated"
                    : "We could not save the agency profile"
                }
                description={message.description}
              />
            ) : null}

            <form className="space-y-5" onSubmit={form.handleSubmit(handleSave)}>
              <FormSection
                title="Agency identity"
                description="Make the agency sound like a serious operating partner, not just a list of services."
              >
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field
                    label="Agency name"
                    error={form.formState.errors.agencyName?.message}
                  >
                    <AuthInput
                      {...form.register("agencyName")}
                      placeholder="Signal Pod Studio"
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
                      placeholder="Creator pods and client delivery with operator rigor"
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
                      placeholder="Explain how the agency packages creators, which client relationships it serves best, and what makes delivery more trustworthy under your team."
                      error={Boolean(form.formState.errors.description)}
                    />
                  </Field>
                </div>

                <div className="mt-5 grid gap-5 sm:grid-cols-3">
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
              </FormSection>

              <FormSection
                title="Service architecture"
                description="Show how the agency thinks, not just what it sells."
              >
                <div className="space-y-5">
                  <Field
                    label="Specializations"
                    error={form.formState.errors.specializations?.message as string | undefined}
                  >
                    <Controller
                      control={form.control}
                      name="specializations"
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
                    label="Service offerings"
                    error={form.formState.errors.serviceOfferings?.message as string | undefined}
                  >
                    <Controller
                      control={form.control}
                      name="serviceOfferings"
                      render={({ field }) => (
                        <TagsInput
                          value={field.value}
                          onChange={field.onChange}
                          placeholder="Add a service and press enter"
                          suggestions={[...serviceSuggestions]}
                        />
                      )}
                    />
                  </Field>
                </div>
              </FormSection>

              <FormSection
                title="Workspace and contact layer"
                description="Make the team surface and contact path feel like part of the product, not an afterthought."
              >
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field
                    label="Workspace name"
                    optional
                    error={form.formState.errors.workspaceName?.message}
                    hint="Defaults to the agency name if you leave it empty."
                  >
                    <AuthInput
                      {...form.register("workspaceName")}
                      placeholder="Signal Pod operators"
                      error={Boolean(form.formState.errors.workspaceName)}
                    />
                  </Field>

                  <Field
                    label="Workspace slug"
                    optional
                    error={form.formState.errors.workspaceSlug?.message}
                    hint="Auto-suggested from the agency or workspace name until you customize it."
                  >
                    <AuthInput
                      {...form.register("workspaceSlug")}
                      placeholder="signal-pod-operators"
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

                <div className="mt-5 grid gap-5 sm:grid-cols-2">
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
                      placeholder="+91 98765 43210"
                      error={Boolean(form.formState.errors.contactPhone)}
                    />
                  </Field>
                </div>

                <div className="mt-5 grid gap-5 sm:grid-cols-2">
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

                  <Field
                    label="Cover image URL"
                    optional
                    error={form.formState.errors.coverImageUrl?.message}
                  >
                    <AuthInput
                      {...form.register("coverImageUrl")}
                      placeholder="https://cdn.example.com/cover.png"
                      error={Boolean(form.formState.errors.coverImageUrl)}
                    />
                  </Field>
                </div>
              </FormSection>

              <div className="flex flex-wrap gap-3">
                <Button
                  type="submit"
                  className="rounded-full bg-white text-slate-950 hover:bg-violet-50"
                  disabled={form.formState.isSubmitting}
                >
                  {form.formState.isSubmitting
                    ? "Saving agency profile..."
                    : "Save agency profile"}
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
              description="A sharper agency profile helps creators, clients, and operators all infer the same operating posture."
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
              description="This side condenses the current form state into the cues a creator, client, or operator would read at a glance."
            >
              <SignalList
                icon={<UsersRound className="size-4" />}
                label="Specialization pull"
                value={specializationLabel}
              />
              <SignalList
                icon={<BriefcaseBusiness className="size-4" />}
                label="Service stack"
                value={serviceLabel}
              />
              <SignalList
                icon={<Mail className="size-4" />}
                label="Contact layer"
                value={contactLabel}
              />
              <SignalList
                icon={<MapPin className="size-4" />}
                label="Geography"
                value={locationLabel}
              />
              <SignalList
                icon={<Globe2 className="size-4" />}
                label="Website signal"
                value={websiteLabel}
              />
              <SignalList
                icon={<Building2 className="size-4" />}
                label="Identity assets"
                value={assetLabel}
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
                      The profile already reads like a real agency operating
                      layer. The next improvement is adding campaign-specific
                      proof and roster-facing case structure.
                    </p>
                  </div>
                )}

                <div className="rounded-[1.4rem] border border-slate-200/70 dark:border-white/10 bg-slate-950/35 p-4">
                  <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-violet-700/80 dark:text-violet-100/80">
                    Offer clarity
                  </p>
                  <p className="mt-2 text-sm leading-6 text-slate-700 dark:text-slate-200">
                    {serviceOfferings.length
                      ? `${serviceOfferings.length} services are currently visible, which helps the agency sound more operational than generic.`
                      : "No service offerings are attached yet, so the agency still sounds broader than it should."}
                  </p>
                </div>

                <div className="rounded-[1.4rem] border border-slate-200/70 dark:border-white/10 bg-slate-950/35 p-4">
                  <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-cyan-700/80 dark:text-cyan-100/80">
                    Contact posture
                  </p>
                  <p className="mt-2 text-sm leading-6 text-slate-700 dark:text-slate-200">
                    {hasContactSignal
                      ? contactLabel
                      : "Publishing an email or phone line makes the agency feel ready for live briefs instead of still being in setup."}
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

export function AgencyProfileStudioPage() {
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

        if (user.systemRole !== "AGENCY") {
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
                : "We could not open the agency profile studio right now.",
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
      <AgencyStudioState
        title="Opening the agency profile studio…"
        description="We are checking the authenticated session and loading the agency operating surface."
        actions={null}
      />
    );
  }

  if (state.status === "redirecting") {
    return (
      <AgencyStudioState
        title="Routing you into onboarding…"
        description="The agency profile needs its first setup completed before the studio can open."
        actions={null}
      />
    );
  }

  if (state.status === "unauthenticated") {
    return (
      <AgencyStudioState
        title="Sign in to edit the agency profile."
        description="This studio edits the live agency profile, service architecture, and workspace cues behind the agency account."
        actions={
          <>
            <Button asChild className="rounded-full bg-white text-slate-950 hover:bg-violet-50">
              <Link href="/login?role=AGENCY">Sign in</Link>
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
      <AgencyStudioState
        title="This session is not an agency workspace."
        description={`The active session belongs to ${state.actualRole.toLowerCase()}, so the agency editing surface cannot open with that account context.`}
        actions={
          <>
            <Button asChild className="rounded-full bg-white text-slate-950 hover:bg-violet-50">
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
      <AgencyStudioState
        title="We could not open the agency profile studio."
        description={state.message}
        actions={
          <>
            <Button
              className="rounded-full bg-white text-slate-950 hover:bg-violet-50"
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
    <AgencyProfileStudioWorkspace
      key={state.user.id}
      session={state.session}
      user={state.user}
      onUserRefresh={(nextUser) => {
        setState({ status: "ready", session: state.session, user: nextUser });
      }}
    />
  );
}
