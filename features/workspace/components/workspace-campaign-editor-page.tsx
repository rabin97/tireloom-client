"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, ImagePlus, Lock, Rocket, Sparkles, Loader2 } from "lucide-react";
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
  AuthNumberInput,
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
  clearWorkspaceCampaignDraft,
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
import {
  toCreateCampaignPayload,
  fromCampaignToFormValues,
} from "@/features/workspace/campaign-api-mappers";
import {
  useCreateCampaignMutation,
  useUpdateCampaignMutation,
  useGetCampaignQuery,
  usePublishCampaignMutation,
} from "@/redux/features/campaigns/campaignApi";
import { cn } from "@/lib/utils";

// ── Role constants ──────────────────────────────────────────────────────────
const CAMPAIGN_WRITE_WORKSPACE_ROLES = ["OWNER", "ADMIN", "MANAGER"] as const;

type EditorState =
  | { status: "loading" }
  | { status: "redirecting" }
  | { status: "unauthenticated" }
  | { status: "creator-blocked" }
  | { status: "insufficient-permissions"; workspaceRole: string }
  | { status: "wrong-workspace"; expectedHref: string; workspaceName: string }
  | { status: "error"; message: string }
  | { status: "ready"; session: AuthSession; user: CurrentUser };

type SubmitFeedback =
  | { type: "error"; message: string }
  | { type: "success"; message: string }
  | null;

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
    applicationWindow: campaign?.applicationWindow ?? "3 days",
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
  const [submitFeedback, setSubmitFeedback] = useState<SubmitFeedback>(null);
  const [submitMode, setSubmitMode] = useState<"Draft" | "Live">("Draft");
  const [isDirtyGuardActive, setIsDirtyGuardActive] = useState(false);

  // ── RTK Query mutations ────────────────────────────────────────────────────
  const [createCampaign, { isLoading: isCreating }] = useCreateCampaignMutation();
  const [updateCampaign, { isLoading: isUpdating }] = useUpdateCampaignMutation();
  const [publishCampaign, { isLoading: isPublishing }] = usePublishCampaignMutation();

  // ── Edit mode: fetch campaign from server ──────────────────────────────────
  const { data: serverCampaign, isLoading: isFetchingCampaign } = useGetCampaignQuery(
    campaignId ?? "",
    { skip: !campaignId },
  );

  const isSubmitting = isCreating || isUpdating || isPublishing;
  const isEditing = Boolean(campaignId);

  // ── Bootstrap auth + role check ────────────────────────────────────────────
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

        // ── Phase 6: workspace-role check ───────────────────────────────────
        const workspaceRole = resolveWorkspaceRole(resolved.user);
        if (!CAMPAIGN_WRITE_WORKSPACE_ROLES.includes(workspaceRole as typeof CAMPAIGN_WRITE_WORKSPACE_ROLES[number])) {
          if (active) {
            setState({ status: "insufficient-permissions", workspaceRole });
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

  // Draft from localStorage (fallback when server data hasn't loaded yet)
  const localDraftCampaign = useMemo(() => {
    if (!experience || !campaignId) return undefined;
    const merged = mergeWorkspaceCampaigns(
      experience.baseCampaigns,
      readStoredWorkspaceCampaigns(slug),
    );
    return merged.find((campaign) => campaign.id === campaignId);
  }, [campaignId, experience, slug]);

  const form = useForm<WorkspaceCampaignFormValues>({
    resolver: zodResolver(workspaceCampaignFormSchema as never),
    defaultValues: buildCampaignFormDefaults({
      campaign: localDraftCampaign,
      brandId: initialBrandId,
    }),
  });

  // ── Phase 5: pre-populate form from server in edit mode ───────────────────
  useEffect(() => {
    if (serverCampaign && campaignId) {
      const brandId =
        initialBrandId ??
        serverCampaign.brandProfile?.id ??
        form.getValues("brandId");
      const formValues = fromCampaignToFormValues(serverCampaign, brandId);
      form.reset({ ...buildCampaignFormDefaults({}), ...formValues });
    }
  }, [serverCampaign, campaignId, initialBrandId, form]);

  // Fall back to local draft reset when no server campaign yet
  useEffect(() => {
    if (!serverCampaign) {
      form.reset(
        buildCampaignFormDefaults({ campaign: localDraftCampaign, brandId: initialBrandId }),
      );
    }
  }, [localDraftCampaign, serverCampaign, form, initialBrandId]);

  // Auto-set brandId when only one brand available
  useEffect(() => {
    if (!experience || localDraftCampaign || serverCampaign) return;
    if (!form.getValues("brandId") && experience.brands.length === 1) {
      form.setValue("brandId", experience.brands[0].id, {
        shouldDirty: false,
        shouldValidate: true,
      });
    }
  }, [localDraftCampaign, serverCampaign, experience, form]);

  // ── Phase 7: dirty-state beforeunload guard ────────────────────────────────
  useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      if (isDirtyGuardActive && form.formState.isDirty) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [isDirtyGuardActive, form.formState.isDirty]);

  // Activate dirty guard after first user interaction
  useEffect(() => {
    if (form.formState.isDirty && !isDirtyGuardActive) {
      setIsDirtyGuardActive(true);
    }
  }, [form.formState.isDirty, isDirtyGuardActive]);

  // ── Phase 7: auto-save draft to localStorage every 30s ────────────────────
  useEffect(() => {
    if (!experience || !form.formState.isDirty) return;

    const interval = setInterval(() => {
      const values = form.getValues();
      const brandName =
        experience.brands.find((b) => b.id === values.brandId)?.name ?? "Brand";
      const draftId = buildCampaignIdentifier(values);
      const draft = buildWorkspaceCampaignFromForm(
        values,
        brandName,
        draftId,
        "Draft",
        "Auto-saved",
      );
      upsertWorkspaceCampaign(slug, draft);
    }, 30_000);

    return () => clearInterval(interval);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [experience, slug, form.formState.isDirty]);

  const includeFreeProduct = useWatch({ control: form.control, name: "includeFreeProduct" });
  const selectedBrandId = useWatch({ control: form.control, name: "brandId" });
  const productImageUrl = useWatch({ control: form.control, name: "freeProductImageUrl" });
  const watchedAgeMin = useWatch({ control: form.control, name: "ageMin" });
  const watchedAgeMax = useWatch({ control: form.control, name: "ageMax" });
  const watchedLocation = useWatch({ control: form.control, name: "influencerLocation" });
  const watchedTone = useWatch({ control: form.control, name: "tone" }) as
    | "cyan" | "amber" | "emerald" | "violet" | "rose"
    | undefined;
  const isPremium = Boolean(experience?.canManageMultipleBrands);

  const selectedBrand = experience?.brands.find((brand) => brand.id === selectedBrandId);

  function buildCampaignIdentifier(values: WorkspaceCampaignFormValues) {
    if (campaignId) return campaignId;
    return `${values.brandId}-${values.campaignName
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .slice(0, 40)}`;
  }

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

  // ── Phase 5: main submit handler ──────────────────────────────────────────
  async function onSubmit(values: WorkspaceCampaignFormValues) {
    setSubmitFeedback(null);

    try {
      const payload = toCreateCampaignPayload(values);

      if (isEditing && campaignId) {
        // Update existing campaign
        await updateCampaign({ id: campaignId, body: payload }).unwrap();

        // If launching live, also publish
        if (submitMode === "Live") {
          await publishCampaign(campaignId).unwrap();
        }

        clearWorkspaceCampaignDraft(slug, campaignId);
        setSubmitFeedback({
          type: "success",
          message:
            submitMode === "Live"
              ? "Campaign updated and published. Creators can now apply."
              : "Campaign saved as draft.",
        });
      } else {
        // Create new campaign
        const created = await createCampaign(payload).unwrap();

        // If launching live, also publish
        if (submitMode === "Live") {
          await publishCampaign(created.id).unwrap();
        }

        // Keep a local copy for instant UI
        const brandName =
          experience?.brands.find((b) => b.id === values.brandId)?.name ?? "Brand";
        const localRecord = buildWorkspaceCampaignFromForm(
          values,
          brandName,
          created.id,
          submitMode,
          submitMode === "Live" ? "Went live just now" : "Saved as draft just now",
        );
        upsertWorkspaceCampaign(slug, localRecord);

        setIsDirtyGuardActive(false);
        router.push(`/workspace/${slug}?brandId=${values.brandId}`);
        return;
      }

      setIsDirtyGuardActive(false);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : (error as { data?: { message?: string } })?.data?.message ??
            "We could not save this campaign right now.";
      setSubmitFeedback({ type: "error", message });
    }
  }

  // ── Early-exit render states ───────────────────────────────────────────────
  if (state.status === "loading" || (isEditing && isFetchingCampaign && !localDraftCampaign)) {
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

  // ── Phase 6: insufficient workspace role ───────────────────────────────────
  if (state.status === "insufficient-permissions") {
    return (
      <EditorStatePage
        eyebrow="Campaign editor"
        title="Your workspace role cannot create or edit campaigns."
        description={`You have the ${state.workspaceRole} role in this workspace. Campaign creation requires Owner, Admin, or Manager access.`}
        actions={
          <Button asChild className="rounded-full bg-white text-slate-950 hover:bg-cyan-50">
            <Link href={`/workspace/${slug}`}>Back to workspace</Link>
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

  if (isEditing && !serverCampaign && !localDraftCampaign && !isFetchingCampaign) {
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

      <div className="relative mx-auto w-full max-w-[1280px] px-4 pb-32 pt-6 sm:px-6 lg:px-8">
        {/* Top bar */}
        <div className="mb-8 flex flex-wrap items-center gap-3 sticky top-24 z-10">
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
            <div className="sticky top-40 space-y-4">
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

            {/* ── Phase 7: feedback notices ── */}
            {submitFeedback?.type === "error" ? (
              <div className="mb-5">
                <FormNotice
                  tone="error"
                  title="We could not save this campaign"
                  description={submitFeedback.message}
                />
              </div>
            ) : null}

            {submitFeedback?.type === "success" ? (
              <div className="mb-5">
                <FormNotice
                  tone="success"
                  title="Campaign saved"
                  description={submitFeedback.message}
                />
              </div>
            ) : null}

            <form className="space-y-5" onSubmit={form.handleSubmit(onSubmit)}>
              {/* ── 1. Campaign setup ── */}
              <section id="campaign-setup">
                <FormSection
                  title="Campaign setup"
                  description="Core brand-side details that define the campaign and who it is for."
                  tone={watchedTone}
                >
                  <div className={cn("grid gap-5", state.status === "ready" && state.user.systemRole !== "BRAND" ? "sm:grid-cols-2" : "sm:grid-cols-1")}>
                    {state.status === "ready" && state.user.systemRole !== "BRAND" && (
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
                    )}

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
                  title="Targeting"
                  description="Define who sees your campaign and set the discovery rules."
                  tone={watchedTone}
                >
                  {/* Free fields — always visible */}
                  <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    <Field
                      label="Number of influencers"
                      error={form.formState.errors.influencerCount?.message}
                    >
                      <Controller
                        control={form.control}
                        name="influencerCount"
                        render={({ field }) => (
                          <AuthNumberInput
                            value={field.value}
                            onChange={field.onChange}
                            min={1}
                            max={1000}
                            error={Boolean(form.formState.errors.influencerCount)}
                          />
                        )}
                      />
                    </Field>

                    <Field
                      label="Response window"
                      hint="Number of days campaign stays open"
                      error={form.formState.errors.applicationWindow?.message}
                    >
                      <Controller
                        control={form.control}
                        name="applicationWindow"
                        render={({ field }) => (
                          <AuthNumberInput
                            value={parseInt(field.value) || 3}
                            onChange={(val) => field.onChange(`${val} days`)}
                            min={1}
                            max={60}
                            error={Boolean(form.formState.errors.applicationWindow)}
                          />
                        )}
                      />
                    </Field>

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
                  </div>

                  {/* Premium fields — gated section */}
                  <div className={cn(
                    "relative mt-5 rounded-[1.5rem] border transition-all duration-300",
                    isPremium
                      ? "border-violet-200/60 bg-violet-50/30 p-5"
                      : "border-dashed border-slate-200 bg-slate-50/40 p-5",
                  )}>
                    {/* Lock overlay when not premium */}
                    {!isPremium && (
                      <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 rounded-[1.5rem] bg-white/70 backdrop-blur-[2px]">
                        <div className="flex size-11 items-center justify-center rounded-2xl border border-slate-200 bg-white shadow-sm">
                          <Lock className="size-4 text-slate-400" />
                        </div>
                        <div className="text-center">
                          <p className="text-sm font-semibold text-slate-700">Premium targeting filters</p>
                          <p className="mt-0.5 text-xs text-slate-500">Upgrade to <span className="font-medium text-violet-600">Premium</span> to unlock advanced targeting</p>
                        </div>
                      </div>
                    )}

                    <div className={cn(!isPremium && "pointer-events-none select-none")}>
                      {isPremium && (
                        <div className="mb-4 flex items-center gap-2">
                          <Sparkles className="size-3.5 text-violet-500" />
                          <p className="text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-violet-600">Premium filters</p>
                        </div>
                      )}

                      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                        {/* Influencer location */}
                        <div className="space-y-2.5">
                          <Field
                            label="Influencer location"
                            optional
                            error={form.formState.errors.influencerLocation?.message}
                          >
                            <AuthSelect
                              {...form.register("influencerLocation")}
                              error={Boolean(form.formState.errors.influencerLocation)}
                              disabled={!isPremium}
                            >
                              <option value="">Select location</option>
                              <option value="Pan India">Pan India</option>
                              <option value="State">State</option>
                              <option value="City">City</option>
                            </AuthSelect>
                          </Field>
                          {isPremium && (watchedLocation === "State" || watchedLocation === "City") && (
                            <AuthInput
                              placeholder={watchedLocation === "State" ? "e.g. Maharashtra" : "e.g. Mumbai"}
                              className="mt-0"
                            />
                          )}
                        </div>

                        <Field
                          label="Niche"
                          optional
                          error={form.formState.errors.niche?.message}
                        >
                          <AuthSelect
                            {...form.register("niche")}
                            error={Boolean(form.formState.errors.niche)}
                            disabled={!isPremium}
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
                          label="Min followers"
                          optional
                          error={form.formState.errors.minFollowers?.message}
                        >
                          <AuthSelect
                            {...form.register("minFollowers", { valueAsNumber: true })}
                            error={Boolean(form.formState.errors.minFollowers)}
                            disabled={!isPremium}
                          >
                            <option value={0}>Any amount</option>
                            <option value={1000}>1,000+</option>
                            <option value={5000}>5,000+</option>
                            <option value={10000}>10,000+</option>
                            <option value={50000}>50,000+</option>
                            <option value={100000}>1 Lakh+</option>
                          </AuthSelect>
                        </Field>

                        <Field
                          label="Max applicants"
                          optional
                          error={form.formState.errors.maxApplicants?.message}
                        >
                          <AuthInput
                            {...form.register("maxApplicants")}
                            inputMode="numeric"
                            placeholder="40"
                            error={Boolean(form.formState.errors.maxApplicants)}
                            disabled={!isPremium}
                          />
                        </Field>
                      </div>

                      <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                        <Field label="Gender" error={form.formState.errors.gender?.message}>
                          <AuthSelect
                            {...form.register("gender")}
                            error={Boolean(form.formState.errors.gender)}
                            disabled={!isPremium}
                          >
                            {genderOptions.map((option) => (
                              <option key={option} value={option}>
                                {option}
                              </option>
                            ))}
                          </AuthSelect>
                        </Field>

                        {/* Visibility */}
                        <Field
                          label="Visibility"
                          error={form.formState.errors.visibility?.message}
                        >
                          <Controller
                            control={form.control}
                            name="visibility"
                            render={({ field }) => (
                              <SegmentedControl
                                value={field.value}
                                onChange={field.onChange}
                                options={[
                                  {
                                    value: "Open call",
                                    label: "Open call",
                                    description: "Visible to all creators.",
                                  },
                                  {
                                    value: "Premium targeted",
                                    label: "Targeted",
                                    description: "Invite-only via matching.",
                                  },
                                ]}
                              />
                            )}
                          />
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
                              disabled={!isPremium}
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
                    </div>
                  </div>
                </FormSection>
              </section>

              {/* ── 3. Deliverables ── */}
              <section id="deliverables">
                <FormSection
                  title="Deliverables"
                  description="Define what creators need to produce and how many pieces are required."
                  tone={watchedTone}
                >
                  <div className="grid gap-5 sm:grid-cols-3 lg:grid-cols-5">
                    <Field label="Reels" error={form.formState.errors.reels?.message}>
                      <Controller
                        control={form.control}
                        name="reels"
                        render={({ field }) => (
                          <AuthNumberInput
                            value={field.value}
                            onChange={field.onChange}
                            min={0}
                            error={Boolean(form.formState.errors.reels)}
                          />
                        )}
                      />
                    </Field>
                    <Field label="Stories" error={form.formState.errors.stories?.message}>
                      <Controller
                        control={form.control}
                        name="stories"
                        render={({ field }) => (
                          <AuthNumberInput
                            value={field.value}
                            onChange={field.onChange}
                            min={0}
                            error={Boolean(form.formState.errors.stories)}
                          />
                        )}
                      />
                    </Field>
                    <Field label="Posts" error={form.formState.errors.posts?.message}>
                      <Controller
                        control={form.control}
                        name="posts"
                        render={({ field }) => (
                          <AuthNumberInput
                            value={field.value}
                            onChange={field.onChange}
                            min={0}
                            error={Boolean(form.formState.errors.posts)}
                          />
                        )}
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
                  </div>
                </FormSection>
              </section>

              {/* ── 4. Free product ── */}
              <section id="free-product">
                <FormSection
                  title="Free product"
                  description="Attach a product seeding offer to this campaign brief."
                  tone={watchedTone}
                >
                  <Field label="Include a free product" error={undefined}>
                    <Controller
                      control={form.control}
                      name="includeFreeProduct"
                      render={({ field }) => (
                        <CheckboxCard
                          checked={field.value}
                          onCheckedChange={field.onChange}
                          title="Include a seeded product with this campaign"
                          description="Creators receive this product as part of the collaboration."
                        />
                      )}
                    />
                  </Field>

                  {includeFreeProduct ? (
                    <div className="mt-5 space-y-5">
                      {/* Product image upload */}
                      <Field
                        label="Product image"
                        error={form.formState.errors.freeProductImageUrl?.message}
                      >
                        <label className="flex cursor-pointer flex-col items-center justify-center gap-3 rounded-[1.5rem] border-2 border-dashed border-slate-200 bg-slate-50/60 p-8 transition hover:border-slate-300 hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.02]">
                          {productImageUrl ? (
                            <div className="relative size-24 overflow-hidden rounded-2xl">
                              <Image
                                src={productImageUrl}
                                alt="Product"
                                fill
                                className="object-cover"
                              />
                            </div>
                          ) : (
                            <div className="flex size-12 items-center justify-center rounded-2xl border border-slate-200 bg-white shadow-sm">
                              <ImagePlus className="size-5 text-slate-400" />
                            </div>
                          )}
                          <p className="text-sm text-slate-500">
                            {productImageUrl ? "Click to replace" : "Click to upload product image"}
                          </p>
                          <input
                            type="file"
                            accept="image/*"
                            className="sr-only"
                            onChange={(e) => handleImageUpload(e.target.files?.[0])}
                          />
                        </label>
                      </Field>

                      <div className="grid gap-5 sm:grid-cols-2">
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
                  ) : null}
                </FormSection>
              </section>

              {/* ── 5. Brief rules ── */}
              <section id="brief-rules">
                <FormSection
                  title="Do's and don'ts"
                  description="Spell out the brief rules that creators should follow before they send interest."
                  tone={watchedTone}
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
              <div className="fixed bottom-0 left-1/2 z-50 w-full max-w-[1280px] -translate-x-1/2 overflow-hidden px-4 lg:px-8">
                <div className="flex items-center justify-between px-4 py-4 sm:px-6 lg:px-8 rounded-t-[1.5rem] border border-b-0 border-slate-200/80 bg-white/90 shadow-[0_-8px_32px_rgba(15,23,42,0.07)] backdrop-blur-xl dark:border-white/10 dark:bg-slate-950/90">
                  <Button asChild type="button" variant="outline" className="rounded-full">
                    <Link href={`/workspace/${slug}`}>Cancel</Link>
                  </Button>

                  <div className="flex items-center gap-3">
                    <Button
                      type="submit"
                      variant="outline"
                      className="rounded-full bg-white/80"
                      onClick={() => setSubmitMode("Draft")}
                      disabled={isSubmitting}
                    >
                      {isSubmitting && submitMode === "Draft" ? (
                        <Loader2 className="size-4 animate-spin" />
                      ) : null}
                      Save draft
                    </Button>
                    <Button
                      type="submit"
                      className="rounded-full bg-slate-950 text-white shadow-lg hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100"
                      onClick={() => setSubmitMode("Live")}
                      disabled={isSubmitting}
                    >
                      {isSubmitting && submitMode === "Live" ? (
                        <Loader2 className="size-4 animate-spin" />
                      ) : (
                        <Rocket className="size-4" />
                      )}
                      {isEditing ? "Update campaign" : "Launch campaign"}
                    </Button>
                  </div>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
    </main>
  );
}

// ── Helpers ──────────────────────────────────────────────────────────────────

function resolveWorkspaceRole(user: CurrentUser): string {
  // Workspace owners implicitly have OWNER role
  const ownedWorkspace = user.ownedWorkspaces?.[0];
  if (ownedWorkspace) return "OWNER";
  // For members the workspaceMemberships would need to be present.
  // Fall back to OWNER for brand/agency system roles that own their workspace.
  if (user.systemRole === "BRAND" || user.systemRole === "AGENCY") return "OWNER";
  return "MEMBER";
}
