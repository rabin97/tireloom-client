"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, ImagePlus, Rocket } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { startTransition, useEffect, useMemo, useState, type ReactNode } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import {
  CheckboxCard,
  Field,
  FormNotice,
  FormSection,
  SegmentedControl,
  TagsInput,
  AuthInput,
  AuthSelect,
  AuthTextarea,
} from "@/features/auth/components/auth-form-primitives";
import { resolveCurrentUserSession } from "@/features/auth/client-session";
import type { AuthSession, CurrentUser } from "@/features/auth/types";
import {
  getOnboardingHref,
  getWorkspaceContext,
  hasCompletedOnboarding,
} from "@/features/auth/utils";
import {
  buildWorkspaceCampaignFromForm,
  mergeWorkspaceCampaigns,
  readStoredWorkspaceCampaigns,
  upsertWorkspaceCampaign,
} from "@/features/workspace/campaign-store";
import {
  campaignTypeOptions,
  contentTypeOptions,
  genderOptions,
  nicheOptions,
  workspaceCampaignFormSchema,
  type WorkspaceCampaignFormValues,
} from "@/features/workspace/campaign-form-schema";
import {
  buildWorkspaceExperience,
  type WorkspaceCampaignRecord,
} from "@/features/workspace/data";

type EditorState =
  | { status: "loading" }
  | { status: "redirecting" }
  | { status: "unauthenticated" }
  | { status: "creator-blocked" }
  | { status: "wrong-workspace"; expectedHref: string; workspaceName: string }
  | { status: "error"; message: string }
  | { status: "ready"; session: AuthSession; user: CurrentUser };

function EditorStatePage({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow: string;
  title: string;
  description: string;
  actions: ReactNode;
}) {
  return (
    <main className="app-shell">
      <div className="app-shell-overlay" />
      <div className="app-shell-grid" />
      <div className="relative mx-auto flex min-h-screen w-full max-w-5xl items-center px-6 py-12 lg:px-8">
        <div className="w-full space-y-8 rounded-[2.2rem] border border-slate-200/70 bg-white/82 p-8 shadow-[0_30px_90px_rgba(2,6,23,0.18)] backdrop-blur-2xl dark:border-white/10 dark:bg-white/[0.04]">
          <div className="inline-flex rounded-full border border-cyan-300/18 bg-cyan-300/10 px-4 py-2 text-sm text-cyan-700 dark:text-cyan-50">
            {eyebrow}
          </div>
          <div className="space-y-4">
            <h1 className="font-heading max-w-3xl text-5xl font-semibold tracking-[-0.055em] text-slate-950 dark:text-white sm:text-6xl">
              {title}
            </h1>
            <p className="max-w-2xl text-lg leading-8 text-slate-600 dark:text-slate-300">
              {description}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">{actions}</div>
        </div>
      </div>
    </main>
  );
}

function buildCampaignFormDefaults({
  campaign,
  brandId,
}: {
  campaign?: WorkspaceCampaignRecord;
  brandId?: string;
}): WorkspaceCampaignFormValues {
  return {
    brandId: campaign?.brandId ?? brandId ?? "",
    campaignName: campaign?.campaignName ?? "",
    influencerLocation: campaign?.influencerLocation ?? "",
    campaignType: campaign?.campaignType ?? "Paid",
    contentType: campaign?.contentType ?? "Creation + posting",
    reels: campaign?.deliverables.reels ?? 0,
    stories: campaign?.deliverables.stories ?? 0,
    posts: campaign?.deliverables.posts ?? 0,
    youtubeReviewSeconds: campaign?.deliverables.youtubeReviewSeconds ?? 0,
    influencerCount: campaign?.influencerCount ?? 1,
    minFollowers: campaign?.minFollowers,
    maxApplicants: campaign?.maxApplicants,
    includeFreeProduct: Boolean(campaign?.freeProduct),
    freeProductImageUrl: campaign?.freeProduct?.imageUrl ?? "",
    freeProductName: campaign?.freeProduct?.name ?? "",
    freeProductDescription: campaign?.freeProduct?.description ?? "",
    niche: campaign?.niche ?? "",
    campaignNote: campaign?.campaignNote ?? "",
    gender: (campaign?.gender as WorkspaceCampaignFormValues["gender"]) ?? "All genders",
    ageMin: campaign?.ageGroup.min ?? 18,
    ageMax: campaign?.ageGroup.max ?? 30,
    dos: campaign?.dos ?? ["Share the content preview before upload."],
    donts: campaign?.donts ?? ["Avoid featuring competing brands."],
    campaignBudget: campaign?.campaignBudget ?? "",
    matchScore: campaign?.matchScore ?? 80,
    applicationWindow: campaign?.applicationWindow ?? "Responses open this week",
    visibility: campaign?.visibility ?? "Open call",
    tone: campaign?.tone ?? "cyan",
  };
}

const NAV_SECTIONS = [
  { id: "campaign-setup", label: "Campaign setup" },
  { id: "targeting", label: "Targeting" },
  { id: "deliverables", label: "Deliverables" },
  { id: "free-product", label: "Free product" },
  { id: "brief-rules", label: "Do's & don'ts" },
] as const;

export function WorkspaceCampaignEditorPage({
  slug,
  campaignId,
  initialBrandId,
}: {
  slug: string;
  campaignId?: string;
  initialBrandId?: string;
}) {
  const router = useRouter();
  const [state, setState] = useState<EditorState>({ status: "loading" });
  const [submissionError, setSubmissionError] = useState<string | null>(null);
  const [submitMode, setSubmitMode] = useState<"Draft" | "Live">("Draft");

  useEffect(() => {
    let active = true;

    async function bootstrap() {
      try {
        const resolved = await resolveCurrentUserSession();

        if (!resolved) {
          if (active) setState({ status: "unauthenticated" });
          return;
        }

        if (!hasCompletedOnboarding(resolved.user, resolved.user.systemRole)) {
          if (active) setState({ status: "redirecting" });
          startTransition(() => {
            router.replace(getOnboardingHref(resolved.user.systemRole));
          });
          return;
        }

        if (resolved.user.systemRole === "CREATOR") {
          if (active) setState({ status: "creator-blocked" });
          return;
        }

        const workspace = getWorkspaceContext(resolved.user);
        if (workspace.slug !== slug) {
          if (active) {
            setState({
              status: "wrong-workspace",
              expectedHref: workspace.href,
              workspaceName: workspace.name,
            });
          }
          return;
        }

        if (active) {
          setState({ status: "ready", session: resolved.session, user: resolved.user });
        }
      } catch (error) {
        if (active) {
          setState({
            status: "error",
            message:
              error instanceof Error
                ? error.message
                : "We could not open the campaign editor right now.",
          });
        }
      }
    }

    void bootstrap();
    return () => { active = false; };
  }, [router, slug]);

  const experience = useMemo(
    () => (state.status === "ready" ? buildWorkspaceExperience(state.user) : null),
    [state],
  );

  const existingCampaign = useMemo(() => {
    if (!experience || !campaignId) return undefined;

    const merged = mergeWorkspaceCampaigns(
      experience.baseCampaigns,
      readStoredWorkspaceCampaigns(slug),
    );
    return merged.find((campaign) => campaign.id === campaignId);
  }, [campaignId, experience, slug]);

  const form = useForm<WorkspaceCampaignFormValues>({
    resolver: zodResolver(workspaceCampaignFormSchema as never),
    defaultValues: buildCampaignFormDefaults({ campaign: existingCampaign, brandId: initialBrandId }),
  });

  useEffect(() => {
    form.reset(buildCampaignFormDefaults({ campaign: existingCampaign, brandId: initialBrandId }));
  }, [existingCampaign, form, initialBrandId]);

  useEffect(() => {
    if (!experience || existingCampaign) return;
    if (!form.getValues("brandId") && experience.brands.length === 1) {
      form.setValue("brandId", experience.brands[0].id, {
        shouldDirty: false,
        shouldValidate: true,
      });
    }
  }, [existingCampaign, experience, form]);

  const includeFreeProduct = useWatch({ control: form.control, name: "includeFreeProduct" });
  const selectedBrandId = useWatch({ control: form.control, name: "brandId" });
  const productImageUrl = useWatch({ control: form.control, name: "freeProductImageUrl" });
  const watchedAgeMin = useWatch({ control: form.control, name: "ageMin" });
  const watchedAgeMax = useWatch({ control: form.control, name: "ageMax" });

  const selectedBrand = experience?.brands.find((brand) => brand.id === selectedBrandId);
  const isEditing = Boolean(campaignId);

  async function handleImageUpload(file?: File | null) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      form.setValue("freeProductImageUrl", String(reader.result ?? ""), {
        shouldDirty: true,
        shouldValidate: true,
      });
    };
    reader.readAsDataURL(file);
  }

  function buildCampaignIdentifier(values: WorkspaceCampaignFormValues) {
    if (existingCampaign) return existingCampaign.id;
    return `${values.brandId}-${values.campaignName
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .slice(0, 40)}`;
  }

  async function onSubmit(values: WorkspaceCampaignFormValues) {
    setSubmissionError(null);
    try {
      const brandName =
        experience?.brands.find((brand) => brand.id === values.brandId)?.name ??
        selectedBrand?.name ??
        "Brand";

      const nextCampaign = buildWorkspaceCampaignFromForm(
        values,
        brandName,
        buildCampaignIdentifier(values),
        submitMode,
        submitMode === "Live" ? "Went live just now" : "Saved as draft just now",
      );

      upsertWorkspaceCampaign(slug, nextCampaign);
      router.push(`/workspace/${slug}?brandId=${values.brandId}`);
    } catch (error) {
      setSubmissionError(
        error instanceof Error ? error.message : "We could not save this campaign right now.",
      );
    }
  }

  if (state.status === "loading") {
    return (
      <EditorStatePage
        eyebrow="Campaign editor"
        title="Opening campaign editor..."
        description="We are checking your session and loading the campaign form."
        actions={null}
      />
    );
  }

  if (state.status === "redirecting") {
    return (
      <EditorStatePage
        eyebrow="Campaign editor"
        title="Routing you into onboarding..."
        description="Campaign editing depends on role context, so we are taking you to the right setup flow first."
        actions={null}
      />
    );
  }

  if (state.status === "unauthenticated") {
    return (
      <EditorStatePage
        eyebrow="Campaign editor"
        title="Campaign editor opens after sign-in."
        description="Brand and agency campaign editing depends on an authenticated session."
        actions={
          <Button asChild className="rounded-full bg-white text-slate-950 hover:bg-cyan-50">
            <Link href="/login">Sign in</Link>
          </Button>
        }
      />
    );
  }

  if (state.status === "creator-blocked") {
    return (
      <EditorStatePage
        eyebrow="Campaign editor"
        title="Only brands and agencies can create campaigns here."
        description="Creators should use the campaign marketplace feed instead of the campaign editor."
        actions={
          <Button asChild className="rounded-full bg-white text-slate-950 hover:bg-cyan-50">
            <Link href="/campaigns">Open campaigns</Link>
          </Button>
        }
      />
    );
  }

  if (state.status === "wrong-workspace") {
    return (
      <EditorStatePage
        eyebrow="Campaign editor"
        title="That workspace slug does not match this account."
        description={`The right workspace for this account is ${state.workspaceName}.`}
        actions={
          <Button asChild className="rounded-full bg-white text-slate-950 hover:bg-cyan-50">
            <Link href={state.expectedHref}>Open correct workspace</Link>
          </Button>
        }
      />
    );
  }

  if (state.status === "error") {
    return (
      <EditorStatePage
        eyebrow="Campaign editor"
        title="We could not open the campaign editor."
        description={state.message}
        actions={
          <Button
            className="rounded-full bg-white text-slate-950 hover:bg-cyan-50"
            onClick={() => window.location.reload()}
          >
            Try again
          </Button>
        }
      />
    );
  }

  if (isEditing && !existingCampaign) {
    return (
      <EditorStatePage
        eyebrow="Campaign editor"
        title="Campaign not found."
        description="This campaign may have been removed or the campaign id is no longer available in this workspace."
        actions={
          <Button asChild className="rounded-full bg-white text-slate-950 hover:bg-cyan-50">
            <Link href={`/workspace/${slug}`}>Back to workspace</Link>
          </Button>
        }
      />
    );
  }

  return (
    <main className="app-shell min-h-screen">
      <div className="app-shell-overlay" />
      <div className="app-shell-grid" />

      <div className="relative mx-auto w-full max-w-[1280px] px-4 pb-24 pt-6 sm:px-6 lg:px-8">
        {/* Top bar */}
        <div className="mb-8 flex flex-wrap items-center gap-3">
          <Button
            asChild
            variant="ghost"
            className="rounded-full border border-slate-200/70 bg-white/82 px-4 text-slate-950 hover:bg-white dark:border-white/10 dark:bg-white/[0.05] dark:text-white dark:hover:bg-white/[0.1]"
          >
            <Link href={`/workspace/${slug}`}>
              <ArrowLeft className="size-4" />
              Back to workspace
            </Link>
          </Button>
          <span className="rounded-full border border-slate-200/70 bg-white/82 px-4 py-2 text-sm text-slate-600 dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-300">
            {isEditing ? "Edit campaign" : "New campaign"}
          </span>
        </div>

        {/* Two-column layout */}
        <div className="grid gap-8 lg:grid-cols-[256px_1fr]">
          {/* Sticky sidebar */}
          <aside className="hidden lg:block">
            <div className="sticky top-8 space-y-4">
              {/* Brand context */}
              <div className="rounded-[1.5rem] border border-slate-200/70 bg-white/82 p-4 shadow-[0_8px_24px_rgba(15,23,42,0.07)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04]">
                <p className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-slate-400">
                  Working in
                </p>
                <p className="mt-1 font-semibold text-slate-950 dark:text-white">
                  {selectedBrand?.name ?? (
                    <span className="font-normal text-slate-400">Select a brand</span>
                  )}
                </p>
              </div>

              {/* Section nav */}
              <nav className="rounded-[1.5rem] border border-slate-200/70 bg-white/82 p-3 shadow-[0_8px_24px_rgba(15,23,42,0.07)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04]">
                <p className="mb-2 px-2 text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-slate-400">
                  Sections
                </p>
                <ul className="space-y-0.5">
                  {NAV_SECTIONS.map((section, i) => (
                    <li key={section.id}>
                      <a
                        href={`#${section.id}`}
                        className="flex items-center gap-3 rounded-[1rem] px-3 py-2.5 text-sm text-slate-600 transition hover:bg-slate-100/80 hover:text-slate-950 dark:text-slate-400 dark:hover:bg-white/[0.06] dark:hover:text-white"
                      >
                        <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-slate-100 text-[0.65rem] font-semibold text-slate-500 dark:bg-white/10 dark:text-slate-400">
                          {i + 1}
                        </span>
                        {section.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            </div>
          </aside>

          {/* Form column */}
          <div>
            {/* Page header */}
            <div className="mb-6">
              <h1 className="font-heading text-4xl font-semibold tracking-[-0.05em] text-slate-950 dark:text-white">
                {isEditing ? "Edit campaign" : "Create campaign"}
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-7 text-slate-600 dark:text-slate-300">
                Build the full campaign brief here, save it as a draft first, and launch it when
                the targeting and deliverables are ready.
              </p>
            </div>

            {submissionError ? (
              <div className="mb-5">
                <FormNotice
                  tone="error"
                  title="We could not save this campaign"
                  description={submissionError}
                />
              </div>
            ) : null}

            <form className="space-y-5" onSubmit={form.handleSubmit(onSubmit)}>
              {/* ── 1. Campaign setup ── */}
              <section id="campaign-setup">
                <FormSection
                  title="Campaign setup"
                  description="Core brand-side details that define the campaign and who it is for."
                >
                  <div className="grid gap-5 sm:grid-cols-2">
                    <Field label="Brand" error={form.formState.errors.brandId?.message}>
                      <AuthSelect
                        {...form.register("brandId")}
                        error={Boolean(form.formState.errors.brandId)}
                      >
                        <option value="">Select brand</option>
                        {experience?.brands.map((brand) => (
                          <option key={brand.id} value={brand.id}>
                            {brand.name}
                          </option>
                        ))}
                      </AuthSelect>
                    </Field>

                    <Field
                      label="Campaign name"
                      error={form.formState.errors.campaignName?.message}
                    >
                      <AuthInput
                        {...form.register("campaignName")}
                        placeholder="Spring launch creator brief"
                        error={Boolean(form.formState.errors.campaignName)}
                      />
                    </Field>
                  </div>

                  <div className="mt-5 grid gap-5 sm:grid-cols-2">
                    <Field
                      label="Campaign type"
                      error={form.formState.errors.campaignType?.message}
                    >
                      <Controller
                        control={form.control}
                        name="campaignType"
                        render={({ field }) => (
                          <SegmentedControl
                            value={field.value}
                            onChange={field.onChange}
                            options={campaignTypeOptions.map((option) => ({
                              value: option,
                              label: option,
                              description:
                                option === "Paid"
                                  ? "Cash budget for compensation."
                                  : "Product exchange or non-cash value.",
                            }))}
                          />
                        )}
                      />
                    </Field>

                    <Field
                      label="Content type"
                      error={form.formState.errors.contentType?.message}
                    >
                      <Controller
                        control={form.control}
                        name="contentType"
                        render={({ field }) => (
                          <SegmentedControl
                            value={field.value}
                            onChange={field.onChange}
                            options={contentTypeOptions.map((option) => ({
                              value: option,
                              label: option,
                              description:
                                option === "Creation + posting"
                                  ? "Creators produce and publish."
                                  : "Creators post prepared content.",
                            }))}
                          />
                        )}
                      />
                    </Field>
                  </div>

                  <div className="mt-5">
                    <Field
                      label="Campaign note"
                      error={form.formState.errors.campaignNote?.message}
                    >
                      <AuthTextarea
                        {...form.register("campaignNote")}
                        placeholder="Explain the brief clearly so creators understand the brand context, angle, and content intent."
                        error={Boolean(form.formState.errors.campaignNote)}
                      />
                    </Field>
                  </div>
                </FormSection>
              </section>

              {/* ── 2. Targeting ── */}
              <section id="targeting">
                <FormSection
                  title="Targeting and paid controls"
                  description="These fields shape who sees the campaign and how narrow the brief becomes."
                >
                  <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                    <Field
                      label="Influencer location"
                      optional
                      hint="Paid feature"
                      error={form.formState.errors.influencerLocation?.message}
                    >
                      <AuthInput
                        {...form.register("influencerLocation")}
                        placeholder="Mumbai, Bengaluru"
                        error={Boolean(form.formState.errors.influencerLocation)}
                      />
                    </Field>

                    <Field
                      label="Niche"
                      optional
                      hint="Paid feature"
                      error={form.formState.errors.niche?.message}
                    >
                      <AuthSelect
                        {...form.register("niche")}
                        error={Boolean(form.formState.errors.niche)}
                      >
                        <option value="">Open niche</option>
                        {nicheOptions.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </AuthSelect>
                    </Field>

                    <Field
                      label="Min followers needed"
                      optional
                      hint="Paid feature"
                      error={form.formState.errors.minFollowers?.message}
                    >
                      <AuthInput
                        {...form.register("minFollowers")}
                        inputMode="numeric"
                        placeholder="25000"
                        error={Boolean(form.formState.errors.minFollowers)}
                      />
                    </Field>

                    <Field
                      label="Max applicants at a time"
                      optional
                      hint="Paid feature"
                      error={form.formState.errors.maxApplicants?.message}
                    >
                      <AuthInput
                        {...form.register("maxApplicants")}
                        inputMode="numeric"
                        placeholder="40"
                        error={Boolean(form.formState.errors.maxApplicants)}
                      />
                    </Field>
                  </div>

                  <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    <Field
                      label="Number of influencers needed"
                      error={form.formState.errors.influencerCount?.message}
                    >
                      <AuthInput
                        {...form.register("influencerCount")}
                        inputMode="numeric"
                        placeholder="10"
                        error={Boolean(form.formState.errors.influencerCount)}
                      />
                    </Field>

                    <Field label="Gender" error={form.formState.errors.gender?.message}>
                      <AuthSelect
                        {...form.register("gender")}
                        error={Boolean(form.formState.errors.gender)}
                      >
                        {genderOptions.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </AuthSelect>
                    </Field>

                    {/* Age range slider */}
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-sm font-semibold text-slate-900">Age range</span>
                        <span className="rounded-full border border-slate-200/80 bg-white px-3 py-0.5 text-xs font-semibold tabular-nums text-slate-700">
                          {watchedAgeMin ?? 18} – {watchedAgeMax ?? 30}
                        </span>
                      </div>
                      <div className="auth-panel rounded-[1.15rem] px-4 py-4">
                        <Slider
                          min={13}
                          max={65}
                          step={1}
                          value={[watchedAgeMin ?? 18, watchedAgeMax ?? 30]}
                          onValueChange={([min, max]) => {
                            form.setValue("ageMin", min, { shouldDirty: true, shouldValidate: true });
                            form.setValue("ageMax", max, { shouldDirty: true, shouldValidate: true });
                          }}
                        />
                        <div className="mt-2 flex justify-between text-[0.7rem] text-slate-400">
                          <span>13</span>
                          <span>65</span>
                        </div>
                      </div>
                      {form.formState.errors.ageMin?.message ? (
                        <p className="text-sm font-medium text-rose-600">
                          {form.formState.errors.ageMin.message}
                        </p>
                      ) : form.formState.errors.ageMax?.message ? (
                        <p className="text-sm font-medium text-rose-600">
                          {form.formState.errors.ageMax.message}
                        </p>
                      ) : null}
                    </div>
                  </div>

                  <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                    <Field
                      label="Campaign budget"
                      optional
                      error={form.formState.errors.campaignBudget?.message}
                    >
                      <AuthInput
                        {...form.register("campaignBudget")}
                        placeholder="INR 55k – 85k"
                        error={Boolean(form.formState.errors.campaignBudget)}
                      />
                    </Field>

                    <Field
                      label="Match score"
                      hint="Preview signal shown on the campaign card."
                      error={form.formState.errors.matchScore?.message}
                    >
                      <AuthInput
                        {...form.register("matchScore")}
                        inputMode="numeric"
                        placeholder="84"
                        error={Boolean(form.formState.errors.matchScore)}
                      />
                    </Field>

                    <Field
                      label="Response window"
                      error={form.formState.errors.applicationWindow?.message}
                    >
                      <AuthInput
                        {...form.register("applicationWindow")}
                        placeholder="Closes in 3 days"
                        error={Boolean(form.formState.errors.applicationWindow)}
                      />
                    </Field>

                    <Field label="Visibility" error={form.formState.errors.visibility?.message}>
                      <AuthSelect
                        {...form.register("visibility")}
                        error={Boolean(form.formState.errors.visibility)}
                      >
                        <option value="Open call">Open call</option>
                        <option value="Premium targeted">Premium targeted</option>
                      </AuthSelect>
                    </Field>
                  </div>
                </FormSection>
              </section>

              {/* ── 3. Deliverables ── */}
              <section id="deliverables">
                <FormSection
                  title="Deliverables"
                  description="Define what creators need to produce and how many pieces are required."
                >
                  <div className="grid gap-5 sm:grid-cols-3 lg:grid-cols-5">
                    <Field label="Reels" error={form.formState.errors.reels?.message}>
                      <AuthInput
                        {...form.register("reels")}
                        inputMode="numeric"
                        placeholder="2"
                        error={Boolean(form.formState.errors.reels)}
                      />
                    </Field>
                    <Field label="Stories" error={form.formState.errors.stories?.message}>
                      <AuthInput
                        {...form.register("stories")}
                        inputMode="numeric"
                        placeholder="3"
                        error={Boolean(form.formState.errors.stories)}
                      />
                    </Field>
                    <Field label="Posts" error={form.formState.errors.posts?.message}>
                      <AuthInput
                        {...form.register("posts")}
                        inputMode="numeric"
                        placeholder="1"
                        error={Boolean(form.formState.errors.posts)}
                      />
                    </Field>
                    <Field
                      label="YouTube review (s)"
                      error={form.formState.errors.youtubeReviewSeconds?.message}
                    >
                      <AuthInput
                        {...form.register("youtubeReviewSeconds")}
                        inputMode="numeric"
                        placeholder="90"
                        error={Boolean(form.formState.errors.youtubeReviewSeconds)}
                      />
                    </Field>
                    <Field label="Card tone" error={form.formState.errors.tone?.message}>
                      <AuthSelect
                        {...form.register("tone")}
                        error={Boolean(form.formState.errors.tone)}
                      >
                        <option value="cyan">Cyan</option>
                        <option value="amber">Amber</option>
                        <option value="emerald">Emerald</option>
                        <option value="violet">Violet</option>
                        <option value="rose">Rose</option>
                      </AuthSelect>
                    </Field>
                  </div>
                </FormSection>
              </section>

              {/* ── 4. Free product ── */}
              <section id="free-product">
                <FormSection
                  title="Free product"
                  description="If the campaign includes a seeded product, add the image, product name, and description here."
                >
                  <Controller
                    control={form.control}
                    name="includeFreeProduct"
                    render={({ field }) => (
                      <CheckboxCard
                        checked={field.value}
                        onCheckedChange={field.onChange}
                        title="Add free product"
                        description="Enable this when creators will receive a product and you want the card and details page to show it."
                      />
                    )}
                  />

                  {includeFreeProduct ? (
                    <div className="mt-5 space-y-5">
                      <div className="grid gap-5 lg:grid-cols-[0.92fr_1.08fr]">
                        <div className="rounded-[1.6rem] border border-dashed border-slate-300/80 bg-slate-100/90 p-5 dark:border-white/10 dark:bg-slate-950/30">
                          <label className="flex cursor-pointer flex-col items-center justify-center gap-3 rounded-[1.4rem] border border-slate-200/70 bg-white/82 px-4 py-8 text-center dark:border-white/10 dark:bg-white/[0.04]">
                            <ImagePlus className="size-5 text-slate-500 dark:text-slate-300" />
                            <div>
                              <p className="text-sm font-medium text-slate-950 dark:text-white">
                                Upload product image
                              </p>
                              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                                JPG, PNG, or WebP image for the campaign card and detail page.
                              </p>
                            </div>
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(event) => {
                                void handleImageUpload(event.target.files?.[0]);
                              }}
                            />
                          </label>

                          {productImageUrl ? (
                            <div className="mt-4 overflow-hidden rounded-[1.5rem] border border-slate-200/70 dark:border-white/10">
                              <Image
                                src={productImageUrl}
                                alt="Product preview"
                                width={800}
                                height={640}
                                className="h-56 w-full object-cover"
                              />
                            </div>
                          ) : null}

                          {form.formState.errors.freeProductImageUrl?.message ? (
                            <p className="mt-3 text-sm font-medium text-rose-600">
                              {form.formState.errors.freeProductImageUrl.message}
                            </p>
                          ) : null}
                        </div>

                        <div className="space-y-5">
                          <Field
                            label="Product name"
                            error={form.formState.errors.freeProductName?.message}
                          >
                            <AuthInput
                              {...form.register("freeProductName")}
                              placeholder="GlowLab Barrier Serum Kit"
                              error={Boolean(form.formState.errors.freeProductName)}
                            />
                          </Field>

                          <Field
                            label="Product description"
                            error={form.formState.errors.freeProductDescription?.message}
                          >
                            <AuthTextarea
                              {...form.register("freeProductDescription")}
                              placeholder="Describe the seeded product and how creators are expected to show or use it in content."
                              error={Boolean(form.formState.errors.freeProductDescription)}
                            />
                          </Field>
                        </div>
                      </div>
                    </div>
                  ) : null}
                </FormSection>
              </section>

              {/* ── 5. Brief rules ── */}
              <section id="brief-rules">
                <FormSection
                  title="Do's and don'ts"
                  description="Spell out the brief rules that creators should follow before they send interest."
                >
                  <div className="grid gap-5 lg:grid-cols-2">
                    <Field label="Do's" error={form.formState.errors.dos?.message}>
                      <Controller
                        control={form.control}
                        name="dos"
                        render={({ field }) => (
                          <TagsInput
                            placeholder="Add a do"
                            suggestions={[
                              "Share the content preview before upload.",
                              "Show the product in natural use.",
                              "Tag the brand in story frames.",
                            ]}
                            value={field.value}
                            onChange={field.onChange}
                          />
                        )}
                      />
                    </Field>

                    <Field label="Don'ts" error={form.formState.errors.donts?.message}>
                      <Controller
                        control={form.control}
                        name="donts"
                        render={({ field }) => (
                          <TagsInput
                            placeholder="Add a don't"
                            suggestions={[
                              "Avoid featuring competing brands.",
                              "Do not claim unapproved results.",
                              "Do not post before review.",
                            ]}
                            value={field.value}
                            onChange={field.onChange}
                          />
                        )}
                      />
                    </Field>
                  </div>
                </FormSection>
              </section>

              {/* ── Footer actions ── */}
              <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:justify-between">
                <Button asChild type="button" variant="outline" className="rounded-full">
                  <Link href={`/workspace/${slug}`}>Cancel</Link>
                </Button>

                <div className="flex flex-col gap-3 sm:flex-row">
                  <Button
                    type="submit"
                    variant="outline"
                    className="rounded-full"
                    onClick={() => setSubmitMode("Draft")}
                    disabled={form.formState.isSubmitting}
                  >
                    Save draft
                  </Button>
                  <Button
                    type="submit"
                    className="rounded-full bg-slate-950 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100"
                    onClick={() => setSubmitMode("Live")}
                    disabled={form.formState.isSubmitting}
                  >
                    <Rocket className="size-4" />
                    Launch campaign
                  </Button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
    </main>
  );
}
