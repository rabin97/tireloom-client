"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowRight,
  BadgeCheck,
  BriefcaseBusiness,
  Compass,
  Globe2,
  LogOut,
  Plus,
  Sparkles,
  Star,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { startTransition, useEffect, useState, type ReactNode } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";

import { Button } from "@/components/ui/button";
import {
  ApiError,
  fetchCurrentUser,
  onboardCreator,
} from "@/features/auth/api";
import {
  AuthInput,
  AuthSelect,
  AuthTextarea,
  CheckboxCard,
  ChipMultiSelect,
  Field,
  FormNotice,
  FormSection,
  TagsInput,
} from "@/features/auth/components/auth-form-primitives";
import {
  CONTENT_CATEGORIES,
  CURRENCIES,
  MEDIA_TYPES,
  PLATFORM_TYPES,
} from "@/features/auth/constants";
import {
  creatorOnboardingSchema,
  type CreatorOnboardingValues,
} from "@/features/auth/schemas";
import {
  clearAuthSession,
  getAuthSession,
} from "@/features/auth/storage";
import type { AuthSession, CurrentUser } from "@/features/auth/types";
import {
  buildCreatorDefaults,
  formatEnumLabel,
  getOnboardingHref,
  getProductHomeHref,
  hasCompletedOnboarding,
  toCreatorPayload,
} from "@/features/auth/utils";
import {
  mapCurrentUserToPublicCreatorProfile,
} from "@/features/profile/data";
import {
  creatorWorkSampleSchema,
  type CreatorWorkSampleValues,
} from "@/features/profile/schemas";
import {
  getCreatorShowcaseDraft,
  setCreatorShowcaseDraft,
  type CreatorShowcaseDraft,
  type CreatorWorkSample,
} from "@/features/profile/storage";
import { cn } from "@/lib/utils";
import { ModeToggle } from "@/components/mode-toggle";

type StudioState =
  | { status: "loading" }
  | { status: "redirecting" }
  | { status: "unauthenticated" }
  | { status: "wrong-role"; actualRole: string }
  | { status: "error"; message: string }
  | { status: "ready"; session: AuthSession; user: CurrentUser };

const languageSuggestions = [
  "English",
  "Hindi",
  "Bengali",
  "Spanish",
  "French",
  "Arabic",
] as const;

const skillSuggestions = [
  "UGC",
  "Storytelling",
  "Video Editing",
  "Photography",
  "B2B Education",
  "Creative Strategy",
  "Research",
  "Campaign Strategy",
] as const;

const tagSuggestions = [
  "saas",
  "education",
  "fintech",
  "fashion",
  "travel",
  "launch",
  "ugc",
  "community",
] as const;

const sampleFormatSuggestions = [
  "Reels",
  "Carousel",
  "Newsletter",
  "Podcast Episode",
  "UGC",
  "Long-form Video",
] as const;

const proofTagSuggestions = [
  "Launch campaign",
  "Performance lift",
  "Repeat client",
  "Brand storytelling",
  "Education-led",
  "Retention",
] as const;

function buildInitialShowcaseDraft(user: CurrentUser): CreatorShowcaseDraft {
  const stored = getCreatorShowcaseDraft(user.id);

  if (
    stored.signatureOffer ||
    stored.dreamCollabs.length ||
    stored.workSamples.length
  ) {
    return stored;
  }

  return {
    signatureOffer:
      user.creatorProfile?.headline ||
      user.creatorProfile?.tagline ||
      "A creator identity that blends proof, trust, and commercial clarity.",
    dreamCollabs:
      user.creatorProfile?.niches.slice(0, 3).map(formatEnumLabel) ?? [],
    workSamples: [],
  };
}

function saveShowcaseDraft(userId: string, draft: CreatorShowcaseDraft) {
  setCreatorShowcaseDraft(userId, draft);
  return draft;
}

function slugifyWorkSampleTitle(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

function ProfileStudioState({
  title,
  description,
  actions,
}: {
  title: string;
  description: string;
  actions: React.ReactNode;
}) {
  return (
    <main className="app-shell">
      <div className="app-shell-overlay" />
      <div className="app-shell-grid" />
      <div className="relative mx-auto flex min-h-screen w-full max-w-6xl items-center px-6 py-12 lg:px-8">
        <div className="grid w-full gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
          <section className="space-y-6">
            <div className="inline-flex rounded-full border border-cyan-300/18 bg-cyan-300/10 px-4 py-2 text-sm text-cyan-700 dark:text-cyan-50">
              Creator Profile Studio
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
                title: "Update headline, bio, formats, and commercial cues.",
              },
              {
                label: "Proof",
                title: "Curate case studies so the public story feels buyer-ready.",
              },
              {
                label: "Strategy",
                title: "See what is strengthening trust and what still needs shaping.",
              },
              {
                label: "Preview",
                title: "Keep one foot in the public page while editing privately.",
              },
            ].map((item) => (
              <article
                key={item.label}
                className="rounded-[1.7rem] app-deep-card p-5"
              >
                <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-cyan-700/80 dark:text-cyan-100/80">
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

function CreatorProfileStudioWorkspace({
  session,
  user,
  onUserRefresh,
}: {
  session: AuthSession;
  user: CurrentUser;
  onUserRefresh: (user: CurrentUser) => void;
}) {
  const router = useRouter();
  const publicProfile = mapCurrentUserToPublicCreatorProfile(user);
  const [profileMessage, setProfileMessage] = useState<{
    tone: "success" | "error";
    description: string;
  } | null>(null);
  const [showcaseMessage, setShowcaseMessage] = useState<{
    tone: "success" | "error";
    description: string;
  } | null>(null);
  const [showcaseDraft, setShowcaseDraft] = useState<CreatorShowcaseDraft>(
    () => buildInitialShowcaseDraft(user),
  );

  const profileForm = useForm<CreatorOnboardingValues>({
    resolver: zodResolver(creatorOnboardingSchema as never),
    defaultValues: buildCreatorDefaults(
      user.creatorProfile,
    ) as CreatorOnboardingValues,
  });

  const workSampleForm = useForm<CreatorWorkSampleValues>({
    resolver: zodResolver(creatorWorkSampleSchema as never),
    defaultValues: {
      title: "",
      client: "",
      year: "",
      summary: "",
      outcome: "",
      formats: [],
      proofTags: [],
      featured: false,
    },
  });

  const watchedHeadline = useWatch({
    control: profileForm.control,
    name: "headline",
  });
  const watchedTagline = useWatch({
    control: profileForm.control,
    name: "tagline",
  });
  const watchedBio = useWatch({
    control: profileForm.control,
    name: "bio",
  });
  const watchedPrimaryPlatform = useWatch({
    control: profileForm.control,
    name: "primaryPlatform",
  });
  const watchedNiches = useWatch({
    control: profileForm.control,
    name: "niches",
  });
  const watchedLanguages = useWatch({
    control: profileForm.control,
    name: "languages",
  });
  const watchedSkills = useWatch({
    control: profileForm.control,
    name: "skills",
  });
  const watchedMinRate = useWatch({
    control: profileForm.control,
    name: "minRate",
  });
  const watchedMaxRate = useWatch({
    control: profileForm.control,
    name: "maxRate",
  });

  const readinessChecks = [
    {
      label: "Headline is shaped",
      complete: Boolean(watchedHeadline?.trim()),
    },
    {
      label: "Bio explains the creator clearly",
      complete: Boolean(watchedBio?.trim()),
    },
    {
      label: "Niche focus is visible",
      complete: Boolean(watchedNiches?.length),
    },
    {
      label: "Languages are defined",
      complete: Boolean(watchedLanguages?.length),
    },
    {
      label: "Skill stack is rich enough",
      complete: Boolean(watchedSkills?.length && watchedSkills.length >= 3),
    },
    {
      label: "Commercial context is present",
      complete: Boolean(watchedMinRate || watchedMaxRate),
    },
    {
      label: "At least one proof case is curated",
      complete: showcaseDraft.workSamples.length > 0,
    },
  ];

  const readinessScore = Math.round(
    (readinessChecks.filter((item) => item.complete).length /
      readinessChecks.length) *
      100,
  );

  const strategicSuggestions = [
    !watchedHeadline?.trim()
      ? "Tighten the headline so a buyer can understand the value within one glance."
      : null,
    !watchedPrimaryPlatform
      ? "Set the strongest publishing surface so the public page has clear platform gravity."
      : null,
    !(watchedSkills?.length && watchedSkills.length >= 3)
      ? "Add more specific creator skills so the profile reads like an operator, not only a personality."
      : null,
    showcaseDraft.workSamples.length === 0
      ? "Curate at least one proof block to make the profile feel lived-in and buyer-ready."
      : null,
  ].filter(Boolean) as string[];

  const publicPreview = publicProfile
    ? {
        ...publicProfile,
        headline: watchedHeadline?.trim() || publicProfile.headline,
        tagline: watchedTagline?.trim() || publicProfile.tagline,
        bio: watchedBio?.trim() || publicProfile.bio,
        primaryPlatform: watchedPrimaryPlatform
          ? formatEnumLabel(watchedPrimaryPlatform)
          : publicProfile.primaryPlatform,
        niches:
          watchedNiches?.length
            ? watchedNiches.slice(0, 3).map(formatEnumLabel)
            : publicProfile.niches,
        languages:
          watchedLanguages?.length
            ? watchedLanguages.slice(0, 3)
            : publicProfile.languages,
        skills:
          watchedSkills?.length ? watchedSkills.slice(0, 4) : publicProfile.skills,
      }
    : null;

  async function handleProfileSave(values: CreatorOnboardingValues) {
    setProfileMessage(null);

    try {
      await onboardCreator(session.accessToken, toCreatorPayload(values));
      const nextUser = await fetchCurrentUser(session.accessToken);

      onUserRefresh(nextUser);
      profileForm.reset(
        buildCreatorDefaults(nextUser.creatorProfile) as CreatorOnboardingValues,
      );
      setProfileMessage({
        tone: "success",
        description:
          "Profile updates saved. Your public creator identity is now stronger and more current.",
      });
    } catch (error) {
      if (error instanceof ApiError) {
        setProfileMessage({
          tone: "error",
          description: error.message,
        });

        Object.entries(error.fieldErrors ?? {}).forEach(([field, message]) => {
          if (field in values) {
            profileForm.setError(field as keyof CreatorOnboardingValues, {
              type: "server",
              message,
            });
          }
        });

        return;
      }

      setProfileMessage({
        tone: "error",
        description: "We could not save the profile updates right now.",
      });
    }
  }

  function handleShowcaseSave(nextDraft: CreatorShowcaseDraft) {
    setShowcaseDraft(saveShowcaseDraft(user.id, nextDraft));
    setShowcaseMessage({
      tone: "success",
      description:
        "Showcase direction saved. Your proof rack is now curated for future public storytelling.",
    });
  }

  async function handleAddWorkSample(values: CreatorWorkSampleValues) {
    const nextSequence = showcaseDraft.workSamples.length + 1;
    const nextSample: CreatorWorkSample = {
      ...values,
      id:
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : `sample-${nextSequence}-${slugifyWorkSampleTitle(values.title)}`,
      createdAt: `${nextSequence}`.padStart(4, "0"),
    };

    const nextDraft = {
      ...showcaseDraft,
      workSamples: [nextSample, ...showcaseDraft.workSamples].sort((a, b) => {
        if (a.featured === b.featured) {
          return b.createdAt.localeCompare(a.createdAt);
        }

        return a.featured ? -1 : 1;
      }),
    };

    handleShowcaseSave(nextDraft);

    workSampleForm.reset({
      title: "",
      client: "",
      year: "",
      summary: "",
      outcome: "",
      formats: [],
      proofTags: [],
      featured: false,
    });
  }

  function removeWorkSample(sampleId: string) {
    handleShowcaseSave({
      ...showcaseDraft,
      workSamples: showcaseDraft.workSamples.filter((item) => item.id !== sampleId),
    });
  }

  return (
    <main className="app-shell">
      <div className="app-shell-overlay" />
      <div className="app-shell-grid" />
      <div className="absolute left-[-10rem] top-20 size-96 rounded-full bg-cyan-400/12 blur-3xl" />
      <div className="absolute bottom-[-8rem] right-[-4rem] size-[26rem] rounded-full bg-violet-400/12 blur-3xl" />

      <div className="relative mx-auto w-full max-w-[1600px] px-4 pb-14 pt-4 sm:px-6 lg:px-8">
        <header className="rounded-[2rem] app-chrome px-4 py-3 sm:px-5">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
            <div className="flex items-center gap-4">
              <Link href="/" className="flex items-center gap-3">
                <div className="flex size-11 items-center justify-center rounded-[1.25rem] bg-gradient-to-br from-cyan-300 via-blue-500 to-teal-300 text-sm font-bold text-slate-950 shadow-[0_14px_32px_rgba(34,211,238,0.28)]">
                  F
                </div>
                <div>
                  <p className="font-heading text-xl font-semibold tracking-tight text-slate-950 dark:text-white">
                    Tierloom
                  </p>
                  <p className="text-xs tracking-[0.08em] text-slate-500 dark:text-slate-400">
                    creator profile studio
                  </p>
                </div>
              </Link>

              <div className="hidden items-center gap-2 rounded-full border border-slate-200/60 dark:border-white/8 bg-white/76 dark:bg-white/[0.03] p-1 lg:flex">
                {["Studio", "Public identity", "Proof rack", "Strategy"].map(
                  (item) => (
                    <span
                      key={item}
                      className="rounded-full px-3 py-2 text-sm text-slate-600 dark:text-slate-300"
                    >
                      {item}
                    </span>
                  ),
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <ModeToggle />
              <Button
                asChild
                variant="ghost"
                className="rounded-full border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] text-slate-950 dark:text-white hover:bg-white/[0.08] hover:text-slate-950 dark:hover:text-white"
              >
                <Link href={`/u/${user.username}`}>View public page</Link>
              </Button>
              <Button
                asChild
                variant="ghost"
                className="rounded-full border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] text-slate-950 dark:text-white hover:bg-white/[0.08] hover:text-slate-950 dark:hover:text-white"
              >
                <Link href={getProductHomeHref()}>Open Pulse</Link>
              </Button>
              <Button
                size="sm"
                className="rounded-full bg-white text-slate-950 hover:bg-cyan-50"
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
              <span className="rounded-full border border-cyan-300/18 bg-cyan-300/10 px-4 py-2 text-sm text-cyan-700 dark:text-cyan-50">
                Creator workspace
              </span>
              <span className="rounded-full border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] px-4 py-2 text-sm text-slate-600 dark:text-slate-300">
                @{user.username}
              </span>
              <span className="rounded-full border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] px-4 py-2 text-sm text-slate-600 dark:text-slate-300">
                {readinessScore}% profile readiness
              </span>
            </div>

            <div className="space-y-5">
              <h1 className="font-heading max-w-5xl text-5xl font-semibold tracking-[-0.065em] text-slate-950 dark:text-white sm:text-6xl xl:text-7xl">
                Shape the private studio behind the public identity.
              </h1>
              <p className="max-w-3xl text-lg leading-8 text-slate-600 dark:text-slate-300">
                This is where the creator gets to refine narrative, format fit,
                commercial posture, and curated proof so the public page feels
                less like a profile and more like a high-trust operating surface.
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              {[
                {
                  label: "Public narrative",
                  value: watchedHeadline?.trim() ? "Shaping well" : "Needs a sharper promise",
                },
                {
                  label: "Proof rack",
                  value:
                    showcaseDraft.workSamples.length > 0
                      ? `${showcaseDraft.workSamples.length} case studies ready`
                      : "No proof cases yet",
                },
                {
                  label: "Commercial clarity",
                  value:
                    watchedMinRate || watchedMaxRate
                      ? "Pricing posture visible"
                      : "Rates still hidden",
                },
              ].map((item) => (
                <article
                  key={item.label}
                  className="rounded-[1.8rem] border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] p-5 shadow-[0_24px_70px_rgba(2,6,23,0.22)] backdrop-blur-xl"
                >
                  <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-cyan-700/80 dark:text-cyan-100/80">
                    {item.label}
                  </p>
                  <p className="font-heading mt-4 text-2xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
                    {item.value}
                  </p>
                </article>
              ))}
            </div>
          </div>

          <aside className="relative overflow-hidden rounded-[2.3rem] border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] p-6 shadow-[0_32px_100px_rgba(2,6,23,0.28)] backdrop-blur-2xl">
            <div className="absolute inset-x-0 top-0 h-44 bg-[radial-gradient(circle_at_top_left,rgba(34,211,238,0.22),transparent_38%),radial-gradient(circle_at_85%_15%,rgba(250,204,21,0.14),transparent_26%)]" />
            <div className="relative space-y-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-cyan-700/80 dark:text-cyan-100/80">
                    Studio preview
                  </p>
                  <h2 className="font-heading mt-3 text-3xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
                    Keep the public outcome in view while editing.
                  </h2>
                </div>
                <div className="flex size-13 items-center justify-center rounded-[1.25rem] border border-cyan-300/18 bg-cyan-300/10 text-cyan-700 dark:text-cyan-50">
                  <Sparkles className="size-5" />
                </div>
              </div>

              {publicPreview ? (
                <div className="space-y-4 rounded-[1.9rem] border border-slate-200/70 dark:border-white/10 bg-slate-950/34 p-5">
                  <div className="space-y-2">
                    <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-slate-500 dark:text-slate-400">
                      Public snapshot
                    </p>
                    <p className="font-heading text-3xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
                      {publicPreview.displayName}
                    </p>
                    <p className="text-sm leading-6 text-cyan-700 dark:text-cyan-100">
                      {publicPreview.tagline}
                    </p>
                  </div>

                  <p className="font-heading text-2xl font-semibold leading-[1.08] tracking-[-0.04em] text-slate-100">
                    {publicPreview.headline}
                  </p>

                  <div className="flex flex-wrap gap-2">
                    {publicPreview.niches.slice(0, 3).map((item) => (
                      <span
                        key={item}
                        className="rounded-full border border-slate-200/70 dark:border-white/10 bg-white/88 dark:bg-white/[0.06] px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200"
                      >
                        {item}
                      </span>
                    ))}
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <PreviewMetric
                      label="Platform"
                      value={publicPreview.primaryPlatform}
                      icon={<Compass className="size-4" />}
                    />
                    <PreviewMetric
                      label="Languages"
                      value={publicPreview.languages.join(" + ")}
                      icon={<Globe2 className="size-4" />}
                    />
                    <PreviewMetric
                      label="Offer"
                      value={showcaseDraft.signatureOffer || "Needs a stronger offer line"}
                      icon={<BriefcaseBusiness className="size-4" />}
                    />
                    <PreviewMetric
                      label="Proof cases"
                      value={`${showcaseDraft.workSamples.length} saved`}
                      icon={<BadgeCheck className="size-4" />}
                    />
                  </div>
                </div>
              ) : null}

              <div className="rounded-[1.8rem] border border-slate-200/70 dark:border-white/10 bg-slate-950/34 p-5">
                <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-slate-500 dark:text-slate-400">
                  Readiness checklist
                </p>
                <div className="mt-4 space-y-3">
                  {readinessChecks.map((item) => (
                    <div
                      key={item.label}
                      className="flex items-center justify-between gap-3 rounded-[1.2rem] border border-slate-200/60 dark:border-white/8 bg-white/76 dark:bg-white/[0.03] px-4 py-3"
                    >
                      <p className="text-sm text-slate-700 dark:text-slate-200">{item.label}</p>
                      <span
                        className={cn(
                          "rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em]",
                          item.complete
                            ? "bg-emerald-300/16 text-emerald-100"
                            : "bg-white/88 dark:bg-white/[0.06] text-slate-500 dark:text-slate-400",
                        )}
                      >
                        {item.complete ? "Done" : "Open"}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </aside>
        </section>

        <section className="grid gap-6 xl:grid-cols-[1.06fr_0.94fr] xl:items-start">
          <div className="space-y-6">
            <section className="auth-paper soft-ring relative isolate overflow-hidden rounded-[2.3rem] border border-white/55 p-5 text-slate-950 sm:p-6 lg:p-8">
              <div className="absolute inset-0 rounded-[inherit] border border-white/45" />
              <div className="absolute -right-16 top-0 size-44 rounded-full bg-cyan-300/20 blur-3xl" />
              <div className="absolute -left-12 bottom-0 size-40 rounded-full bg-amber-300/16 blur-3xl" />
              <div className="grid-surface absolute inset-0 opacity-[0.05] [mask-image:linear-gradient(180deg,rgba(255,255,255,0.92),transparent_90%)]" />

              <div className="relative space-y-6">
                <div className="space-y-2">
                  <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">
                    Core profile
                  </p>
                  <h2 className="font-heading text-4xl font-semibold tracking-[-0.05em] text-slate-950">
                    Update the identity fields that drive trust, fit, and discovery.
                  </h2>
                  <p className="max-w-3xl text-sm leading-7 text-slate-600">
                    This section updates the creator profile itself, so changes here
                    strengthen onboarding data, public identity, and future matching surfaces.
                  </p>
                </div>

                {profileMessage ? (
                  <FormNotice
                    tone={profileMessage.tone}
                    title={
                      profileMessage.tone === "success"
                        ? "Profile saved"
                        : "Profile save blocked"
                    }
                    description={profileMessage.description}
                  />
                ) : null}

                <form
                  className="space-y-5"
                  onSubmit={profileForm.handleSubmit(handleProfileSave)}
                >
                  <FormSection
                    title="Public identity"
                    description="These fields drive the public narrative shown on cards, profile pages, and trust surfaces."
                  >
                    <div className="grid gap-5 sm:grid-cols-2">
                      <Field
                        label="Tagline"
                        error={profileForm.formState.errors.tagline?.message}
                      >
                        <AuthInput
                          {...profileForm.register("tagline")}
                          placeholder="AI educator | SaaS creator"
                          error={Boolean(profileForm.formState.errors.tagline)}
                        />
                      </Field>

                      <Field
                        label="Headline"
                        error={profileForm.formState.errors.headline?.message}
                      >
                        <AuthInput
                          {...profileForm.register("headline")}
                          placeholder="Helping B2B brands earn trust with educational content"
                          error={Boolean(profileForm.formState.errors.headline)}
                        />
                      </Field>
                    </div>

                    <div className="mt-5">
                      <Field
                        label="Bio"
                        optional
                        error={profileForm.formState.errors.bio?.message}
                      >
                        <AuthTextarea
                          {...profileForm.register("bio")}
                          placeholder="Explain what you make, how you work, and why partnerships feel strong with you."
                          error={Boolean(profileForm.formState.errors.bio)}
                        />
                      </Field>
                    </div>

                    <div className="mt-5 grid gap-5 sm:grid-cols-3">
                      <Field
                        label="City"
                        optional
                        error={profileForm.formState.errors.city?.message}
                      >
                        <AuthInput
                          {...profileForm.register("city")}
                          placeholder="Bangalore"
                          error={Boolean(profileForm.formState.errors.city)}
                        />
                      </Field>
                      <Field
                        label="State"
                        optional
                        error={profileForm.formState.errors.state?.message}
                      >
                        <AuthInput
                          {...profileForm.register("state")}
                          placeholder="Karnataka"
                          error={Boolean(profileForm.formState.errors.state)}
                        />
                      </Field>
                      <Field
                        label="Country"
                        optional
                        error={profileForm.formState.errors.country?.message}
                      >
                        <AuthInput
                          {...profileForm.register("country")}
                          placeholder="India"
                          error={Boolean(profileForm.formState.errors.country)}
                        />
                      </Field>
                    </div>
                  </FormSection>

                  <FormSection
                    title="Content fit"
                    description="Help the platform understand where your strongest creator-market fit actually lives."
                  >
                    <div className="grid gap-5 sm:grid-cols-2">
                      <Field
                        label="Primary platform"
                        error={profileForm.formState.errors.primaryPlatform?.message as string | undefined}
                      >
                        <AuthSelect
                          {...profileForm.register("primaryPlatform")}
                          error={Boolean(profileForm.formState.errors.primaryPlatform)}
                        >
                          <option value="">Select platform</option>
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
                        error={profileForm.formState.errors.contentStyle?.message}
                      >
                        <AuthInput
                          {...profileForm.register("contentStyle")}
                          placeholder="Educational, operator-led, concise"
                          error={Boolean(profileForm.formState.errors.contentStyle)}
                        />
                      </Field>
                    </div>

                    <div className="mt-5 space-y-5">
                      <Field
                        label="Niches"
                        error={profileForm.formState.errors.niches?.message as string | undefined}
                      >
                        <Controller
                          control={profileForm.control}
                          name="niches"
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
                        label="Formats"
                        error={profileForm.formState.errors.contentTypes?.message as string | undefined}
                      >
                        <Controller
                          control={profileForm.control}
                          name="contentTypes"
                          render={({ field }) => (
                            <ChipMultiSelect
                              value={field.value}
                              onChange={field.onChange}
                              options={MEDIA_TYPES.map((item) => ({
                                value: item,
                                label: formatEnumLabel(item),
                              }))}
                            />
                          )}
                        />
                      </Field>

                      <Field
                        label="Languages"
                        error={profileForm.formState.errors.languages?.message as string | undefined}
                      >
                        <Controller
                          control={profileForm.control}
                          name="languages"
                          render={({ field }) => (
                            <TagsInput
                              value={field.value}
                              onChange={field.onChange}
                              placeholder="Add language and press enter"
                              suggestions={[...languageSuggestions]}
                            />
                          )}
                        />
                      </Field>
                    </div>
                  </FormSection>

                  <FormSection
                    title="Commercial layer"
                    description="Add the pricing and capability cues that make the profile feel easy to book, not vague."
                  >
                    <div className="grid gap-5 sm:grid-cols-3">
                      <Field
                        label="Min rate"
                        optional
                        error={profileForm.formState.errors.minRate?.message}
                      >
                        <AuthInput
                          {...profileForm.register("minRate")}
                          placeholder="15000"
                          inputMode="numeric"
                          error={Boolean(profileForm.formState.errors.minRate)}
                        />
                      </Field>
                      <Field
                        label="Max rate"
                        optional
                        error={profileForm.formState.errors.maxRate?.message}
                      >
                        <AuthInput
                          {...profileForm.register("maxRate")}
                          placeholder="45000"
                          inputMode="numeric"
                          error={Boolean(profileForm.formState.errors.maxRate)}
                        />
                      </Field>
                      <Field
                        label="Currency"
                        error={profileForm.formState.errors.currency?.message as string | undefined}
                      >
                        <AuthSelect
                          {...profileForm.register("currency")}
                          error={Boolean(profileForm.formState.errors.currency)}
                        >
                          {CURRENCIES.map((currency) => (
                            <option key={currency} value={currency}>
                              {currency}
                            </option>
                          ))}
                        </AuthSelect>
                      </Field>
                    </div>

                    <div className="mt-5 space-y-5">
                      <Field
                        label="Skills"
                        error={profileForm.formState.errors.skills?.message as string | undefined}
                      >
                        <Controller
                          control={profileForm.control}
                          name="skills"
                          render={({ field }) => (
                            <TagsInput
                              value={field.value}
                              onChange={field.onChange}
                              placeholder="Add creator skill and press enter"
                              suggestions={[...skillSuggestions]}
                            />
                          )}
                        />
                      </Field>

                      <Field
                        label="Tags"
                        optional
                        error={profileForm.formState.errors.tags?.message as string | undefined}
                      >
                        <Controller
                          control={profileForm.control}
                          name="tags"
                          render={({ field }) => (
                            <TagsInput
                              value={field.value}
                              onChange={field.onChange}
                              placeholder="Add collaboration or positioning tag"
                              suggestions={[...tagSuggestions]}
                            />
                          )}
                        />
                      </Field>

                      <Field label="Availability">
                        <Controller
                          control={profileForm.control}
                          name="isOpenToWork"
                          render={({ field }) => (
                            <CheckboxCard
                              checked={field.value}
                              onCheckedChange={field.onChange}
                              title="Open to the right creator partnerships"
                              description="Turn this on when you want discovery and opportunities to treat you as actively available."
                            />
                          )}
                        />
                      </Field>
                    </div>
                  </FormSection>

                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="text-sm text-slate-500">
                      Saving here updates the creator profile that powers public identity and matching.
                    </div>
                    <Button
                      type="submit"
                      size="lg"
                      className="h-12 rounded-full bg-slate-950 px-6 text-base text-white shadow-[0_18px_40px_rgba(15,23,42,0.16)] hover:bg-slate-800"
                      disabled={profileForm.formState.isSubmitting}
                    >
                      {profileForm.formState.isSubmitting
                        ? "Saving profile…"
                        : "Save creator profile"}
                    </Button>
                  </div>
                </form>
              </div>
            </section>

            <section className="relative overflow-hidden rounded-[2.3rem] border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] p-5 shadow-[0_30px_90px_rgba(2,6,23,0.22)] backdrop-blur-2xl sm:p-6">
              <div className="absolute inset-x-0 top-0 h-40 bg-[radial-gradient(circle_at_top_left,rgba(34,211,238,0.18),transparent_36%),radial-gradient(circle_at_80%_20%,rgba(167,139,250,0.16),transparent_30%)]" />
              <div className="relative space-y-6">
                <div className="space-y-2">
                  <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-cyan-700/80 dark:text-cyan-100/80">
                    Showcase studio
                  </p>
                  <h2 className="font-heading text-4xl font-semibold tracking-[-0.05em] text-slate-950 dark:text-white">
                    Curate proof blocks that make past work feel memorable and trustworthy.
                  </h2>
                  <p className="max-w-3xl text-sm leading-7 text-slate-600 dark:text-slate-300">
                    This is the layer that turns raw work history into a presentable proof rack.
                    It is less about dumping links and more about framing what mattered, why it worked,
                    and how the creator collaborates.
                  </p>
                </div>

                {showcaseMessage ? (
                  <div className="max-w-2xl">
                    <FormNotice
                      tone={showcaseMessage.tone}
                      title={
                        showcaseMessage.tone === "success"
                          ? "Showcase saved"
                          : "Showcase needs attention"
                      }
                      description={showcaseMessage.description}
                    />
                  </div>
                ) : null}

                <div className="grid gap-6 xl:grid-cols-[0.96fr_1.04fr]">
                  <div className="space-y-5 rounded-[2rem] border border-slate-200/70 dark:border-white/10 bg-slate-950/34 p-5">
                    <div className="space-y-2">
                      <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-slate-500 dark:text-slate-400">
                        Narrative direction
                      </p>
                      <h3 className="font-heading text-3xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
                        What should a buyer remember first?
                      </h3>
                    </div>

                    <Field
                      label="Signature offer"
                      hint="This is the memorable commercial line you want to reinforce across future portfolio surfaces."
                    >
                      <AuthTextarea
                        value={showcaseDraft.signatureOffer}
                        onChange={(event) =>
                          setShowcaseDraft((current) => ({
                            ...current,
                            signatureOffer: event.target.value,
                          }))
                        }
                        className="min-h-[120px]"
                        placeholder="Educational creator campaigns with clear operator thinking and high trust conversion."
                      />
                    </Field>

                    <Field
                      label="Dream collaboration lanes"
                      hint="Think of these as the most strategic kinds of briefs or categories you want to attract."
                    >
                      <TagsInput
                        value={showcaseDraft.dreamCollabs}
                        onChange={(values) =>
                          setShowcaseDraft((current) => ({
                            ...current,
                            dreamCollabs: values,
                          }))
                        }
                        placeholder="Add category or collaboration lane"
                        suggestions={[...tagSuggestions]}
                      />
                    </Field>

                    <Button
                      type="button"
                      className="rounded-full bg-white text-slate-950 hover:bg-cyan-50"
                      onClick={() => handleShowcaseSave(showcaseDraft)}
                    >
                      Save showcase direction
                    </Button>
                  </div>

                  <div className="space-y-5 rounded-[2rem] border border-slate-200/70 dark:border-white/10 bg-slate-950/34 p-5">
                    <div className="space-y-2">
                      <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-slate-500 dark:text-slate-400">
                        Add proof case
                      </p>
                      <h3 className="font-heading text-3xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
                        Turn one past collaboration into a strong proof block.
                      </h3>
                    </div>

                    <form
                      className="space-y-4"
                      onSubmit={workSampleForm.handleSubmit(handleAddWorkSample)}
                    >
                      <div className="grid gap-4 sm:grid-cols-2">
                        <Field
                          label="Title"
                          error={workSampleForm.formState.errors.title?.message}
                        >
                          <AuthInput
                            {...workSampleForm.register("title")}
                            placeholder="SaaS launch creator campaign"
                            error={Boolean(workSampleForm.formState.errors.title)}
                          />
                        </Field>
                        <Field
                          label="Client"
                          optional
                          error={workSampleForm.formState.errors.client?.message}
                        >
                          <AuthInput
                            {...workSampleForm.register("client")}
                            placeholder="Tierloom Labs"
                            error={Boolean(workSampleForm.formState.errors.client)}
                          />
                        </Field>
                      </div>

                      <div className="grid gap-4 sm:grid-cols-[0.32fr_0.68fr]">
                        <Field
                          label="Year"
                          optional
                          error={workSampleForm.formState.errors.year?.message}
                        >
                          <AuthInput
                            {...workSampleForm.register("year")}
                            inputMode="numeric"
                            placeholder="2026"
                            error={Boolean(workSampleForm.formState.errors.year)}
                          />
                        </Field>
                        <Field
                          label="Outcome"
                          optional
                          error={workSampleForm.formState.errors.outcome?.message}
                        >
                          <AuthInput
                            {...workSampleForm.register("outcome")}
                            placeholder="Lifted qualified inbound and clarified brand trust"
                            error={Boolean(workSampleForm.formState.errors.outcome)}
                          />
                        </Field>
                      </div>

                      <Field
                        label="Summary"
                        error={workSampleForm.formState.errors.summary?.message}
                      >
                        <AuthTextarea
                          {...workSampleForm.register("summary")}
                          className="min-h-[120px]"
                          placeholder="Explain what the project was, what your role really was, and why the work mattered."
                          error={Boolean(workSampleForm.formState.errors.summary)}
                        />
                      </Field>

                      <Field
                        label="Formats"
                        error={workSampleForm.formState.errors.formats?.message as string | undefined}
                      >
                        <Controller
                          control={workSampleForm.control}
                          name="formats"
                          render={({ field }) => (
                            <TagsInput
                              value={field.value}
                              onChange={field.onChange}
                              placeholder="Add format and press enter"
                              suggestions={[...sampleFormatSuggestions]}
                            />
                          )}
                        />
                      </Field>

                      <Field
                        label="Proof tags"
                        error={workSampleForm.formState.errors.proofTags?.message as string | undefined}
                      >
                        <Controller
                          control={workSampleForm.control}
                          name="proofTags"
                          render={({ field }) => (
                            <TagsInput
                              value={field.value}
                              onChange={field.onChange}
                              placeholder="Add proof tag and press enter"
                              suggestions={[...proofTagSuggestions]}
                            />
                          )}
                        />
                      </Field>

                      <Field label="Featured placement">
                        <Controller
                          control={workSampleForm.control}
                          name="featured"
                          render={({ field }) => (
                            <CheckboxCard
                              checked={field.value}
                              onCheckedChange={field.onChange}
                              title="Pin this as a featured proof case"
                              description="Featured work should rise to the top of the proof rack and carry more public weight."
                            />
                          )}
                        />
                      </Field>

                      <Button
                        type="submit"
                        className="rounded-full bg-white text-slate-950 hover:bg-cyan-50"
                        disabled={workSampleForm.formState.isSubmitting}
                      >
                        <Plus className="size-4" />
                        Add proof case
                      </Button>
                    </form>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-slate-500 dark:text-slate-400">
                        Saved proof rack
                      </p>
                      <h3 className="font-heading mt-2 text-3xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
                        {showcaseDraft.workSamples.length
                          ? `${showcaseDraft.workSamples.length} proof cases ready`
                          : "No proof cases yet"}
                      </h3>
                    </div>
                    <div className="rounded-full border border-slate-200/70 dark:border-white/10 bg-white/84 dark:bg-white/[0.05] px-4 py-2 text-sm text-slate-600 dark:text-slate-300">
                      Featured first, freshest next
                    </div>
                  </div>

                  {showcaseDraft.workSamples.length ? (
                    <div className="grid gap-4 xl:grid-cols-2">
                      {showcaseDraft.workSamples.map((sample) => (
                        <article
                          key={sample.id}
                          className="rounded-[1.9rem] border border-slate-200/70 dark:border-white/10 bg-slate-950/34 p-5 shadow-[0_20px_60px_rgba(2,6,23,0.18)]"
                        >
                          <div className="flex items-start justify-between gap-4">
                            <div className="space-y-2">
                              <div className="flex flex-wrap gap-2">
                                <span className="rounded-full border border-cyan-300/18 bg-cyan-300/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-cyan-700 dark:text-cyan-100">
                                  {sample.featured ? "Featured proof" : "Proof case"}
                                </span>
                                {sample.year ? (
                                  <span className="rounded-full border border-slate-200/70 dark:border-white/10 bg-white/84 dark:bg-white/[0.05] px-3 py-1 text-xs text-slate-600 dark:text-slate-300">
                                    {sample.year}
                                  </span>
                                ) : null}
                              </div>
                              <h4 className="font-heading text-3xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
                                {sample.title}
                              </h4>
                              {sample.client ? (
                                <p className="text-sm text-cyan-700 dark:text-cyan-100">{sample.client}</p>
                              ) : null}
                            </div>

                            <button
                              type="button"
                              onClick={() => removeWorkSample(sample.id)}
                              className="rounded-full border border-slate-200/70 dark:border-white/10 bg-white/84 dark:bg-white/[0.05] p-2 text-slate-600 dark:text-slate-300 transition hover:bg-white/[0.1] hover:text-slate-950 dark:hover:text-white"
                            >
                              <Trash2 className="size-4" />
                            </button>
                          </div>

                          <p className="mt-4 text-sm leading-7 text-slate-600 dark:text-slate-300">
                            {sample.summary}
                          </p>

                          {sample.outcome ? (
                            <p className="mt-4 text-sm font-semibold uppercase tracking-[0.14em] text-cyan-700 dark:text-cyan-100">
                              {sample.outcome}
                            </p>
                          ) : null}

                          <div className="mt-4 flex flex-wrap gap-2">
                            {sample.formats.map((item) => (
                              <span
                                key={`${sample.id}-${item}`}
                                className="rounded-full border border-slate-200/70 dark:border-white/10 bg-white/88 dark:bg-white/[0.06] px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200"
                              >
                                {item}
                              </span>
                            ))}
                          </div>

                          <div className="mt-4 flex flex-wrap gap-2">
                            {sample.proofTags.map((item) => (
                              <span
                                key={`${sample.id}-${item}-proof`}
                                className="rounded-full border border-cyan-300/18 bg-cyan-300/10 px-3 py-1.5 text-xs font-medium text-cyan-700 dark:text-cyan-50"
                              >
                                {item}
                              </span>
                            ))}
                          </div>
                        </article>
                      ))}
                    </div>
                  ) : (
                    <div className="rounded-[1.9rem] border border-dashed border-slate-200/70 dark:border-white/12 bg-slate-950/26 p-8 text-center">
                      <div className="mx-auto flex size-14 items-center justify-center rounded-[1.2rem] border border-slate-200/70 dark:border-white/10 bg-white/84 dark:bg-white/[0.05] text-cyan-700 dark:text-cyan-100">
                        <Star className="size-5" />
                      </div>
                      <h4 className="font-heading mt-4 text-3xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
                        Start with one memorable case study.
                      </h4>
                      <p className="mt-3 max-w-2xl mx-auto text-sm leading-7 text-slate-600 dark:text-slate-300">
                        Pick the work that best explains your creator value, then
                        frame the role, outcome, and collaboration style so the
                        public proof story feels intentional.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </section>
          </div>

          <div className="space-y-6 xl:sticky xl:top-28">
            <section className="rounded-[2.1rem] border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] p-5 shadow-[0_26px_80px_rgba(2,6,23,0.22)] backdrop-blur-2xl">
              <div className="space-y-3">
                <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-cyan-700/80 dark:text-cyan-100/80">
                  Strategy cues
                </p>
                <h2 className="font-heading text-3xl font-semibold tracking-[-0.05em] text-slate-950 dark:text-white">
                  Suggestions to make the profile feel more premium and easier to trust.
                </h2>
              </div>

              <div className="mt-5 space-y-3">
                {(strategicSuggestions.length
                  ? strategicSuggestions
                  : [
                      "The profile reads strong right now. The next lift is adding sharper proof cases and refining the showcase narrative.",
                    ]
                ).map((suggestion, index) => (
                  <div
                    key={`${suggestion}-${index}`}
                    className="rounded-[1.5rem] border border-slate-200/70 dark:border-white/10 bg-slate-100/90 dark:bg-slate-950/30 p-4"
                  >
                    <div className="flex items-start gap-3">
                      <div className="mt-0.5 flex size-9 items-center justify-center rounded-full bg-cyan-300/12 text-cyan-700 dark:text-cyan-100">
                        <ArrowRight className="size-4" />
                      </div>
                      <p className="text-sm leading-7 text-slate-700 dark:text-slate-200">{suggestion}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-[2.1rem] border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] p-5 shadow-[0_26px_80px_rgba(2,6,23,0.22)] backdrop-blur-2xl">
              <div className="space-y-3">
                <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-cyan-700/80 dark:text-cyan-100/80">
                  Showcase angle
                </p>
                <h2 className="font-heading text-3xl font-semibold tracking-[-0.05em] text-slate-950 dark:text-white">
                  Your current public-facing promise
                </h2>
              </div>

              <div className="mt-5 rounded-[1.7rem] border border-slate-200/70 dark:border-white/10 bg-slate-100/90 dark:bg-slate-950/30 p-5">
                <p className="font-heading text-2xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
                  {showcaseDraft.signatureOffer || "Define a stronger signature offer"}
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {showcaseDraft.dreamCollabs.length ? (
                    showcaseDraft.dreamCollabs.map((item) => (
                      <span
                        key={item}
                        className="rounded-full border border-slate-200/70 dark:border-white/10 bg-white/88 dark:bg-white/[0.06] px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200"
                      >
                        {item}
                      </span>
                    ))
                  ) : (
                    <span className="rounded-full border border-slate-200/70 dark:border-white/10 bg-white/88 dark:bg-white/[0.06] px-3 py-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                      Add dream collaboration lanes
                    </span>
                  )}
                </div>
              </div>
            </section>

            <section className="rounded-[2.1rem] border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] p-5 shadow-[0_26px_80px_rgba(2,6,23,0.22)] backdrop-blur-2xl">
              <div className="space-y-3">
                <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-cyan-700/80 dark:text-cyan-100/80">
                  Next routes
                </p>
                <h2 className="font-heading text-3xl font-semibold tracking-[-0.05em] text-slate-950 dark:text-white">
                  Use this studio as the source for the rest of the product.
                </h2>
              </div>

              <div className="mt-5 space-y-3">
                {[
                  {
                    title: "Public identity",
                    href: `/u/${user.username}`,
                  },
                  {
                    title: "Pulse home",
                    href: getProductHomeHref(),
                  },
                  // {
                  //   title: "Campaigns",
                  //   href: "/campaigns",
                  // },
                ].map((item) => (
                  <Button
                    key={item.href}
                    asChild
                    variant="ghost"
                    className="flex h-auto w-full items-center justify-between rounded-[1.4rem] border border-slate-200/70 dark:border-white/10 bg-slate-100/90 dark:bg-slate-950/30 px-4 py-4 text-left text-slate-950 dark:text-white hover:bg-white/[0.08] hover:text-slate-950 dark:hover:text-white"
                  >
                    <Link href={item.href}>
                      <span className="font-heading text-2xl font-semibold tracking-[-0.04em]">
                        {item.title}
                      </span>
                      <ArrowRight className="size-4" />
                    </Link>
                  </Button>
                ))}
              </div>
            </section>
          </div>
        </section>
      </div>
    </main>
  );
}

export function CreatorProfileStudioPage() {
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

        if (user.systemRole !== "CREATOR") {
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
                : "We could not open the creator profile studio right now.",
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
      <ProfileStudioState
        title="Opening the creator profile studio…"
        description="We are checking the authenticated session and loading the creator operating surface."
        actions={null}
      />
    );
  }

  if (state.status === "redirecting") {
    return (
      <ProfileStudioState
        title="Routing you into onboarding…"
        description="The creator profile needs its first setup completed before the studio can open."
        actions={null}
      />
    );
  }

  if (state.status === "unauthenticated") {
    return (
      <ProfileStudioState
        title="Sign in to edit the creator profile."
        description="This studio is authenticated because it edits the live creator profile and the private proof rack behind the public identity."
        actions={
          <>
            <Button asChild className="rounded-full bg-white text-slate-950 hover:bg-cyan-50">
              <Link href="/login?role=CREATOR">Sign in</Link>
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
      <ProfileStudioState
        title="This studio is currently creator-first."
        description={`The active session belongs to ${state.actualRole.toLowerCase()}. Brand and agency profile studios can come next, but this route is focused on creator identity editing for now.`}
        actions={
          <>
            <Button asChild className="rounded-full bg-white text-slate-950 hover:bg-cyan-50">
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
      <ProfileStudioState
        title="We could not open the profile studio."
        description={state.message}
        actions={
          <>
            <Button
              className="rounded-full bg-white text-slate-950 hover:bg-cyan-50"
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
    <CreatorProfileStudioWorkspace
      key={state.user.id}
      session={state.session}
      user={state.user}
      onUserRefresh={(nextUser) => {
        setState({ status: "ready", session: state.session, user: nextUser });
      }}
    />
  );
}

function PreviewMetric({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon: ReactNode;
}) {
  return (
    <div className="rounded-[1.4rem] border border-slate-200/70 dark:border-white/10 bg-white/76 dark:bg-white/[0.03] p-4">
      <div className="flex items-center gap-2 text-cyan-700 dark:text-cyan-100">
        {icon}
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
          {label}
        </p>
      </div>
      <p className="mt-3 text-sm leading-6 text-slate-950 dark:text-white">{value}</p>
    </div>
  );
}
