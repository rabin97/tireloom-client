"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, CalendarDays, ImagePlus, Lock, Rocket, Sparkles, Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { startTransition, useEffect, useMemo, useState, type ReactNode } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { TiptapRichTextEditor } from "@/components/rich-text/tiptap-rich-text";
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
import type { CurrentUser } from "@/features/auth/types";
import {
  getProductHomeHref,
  getWorkspaceContext,
} from "@/features/auth/utils";
import {
  buildWorkspaceCampaignFromForm,
  clearWorkspaceCampaignDraft,
  readStoredWorkspaceCampaigns,
  upsertWorkspaceCampaign,
} from "@/features/workspace/campaign-store";
import {
  mergeWorkspaceBrands,
  readStoredAgencyBrands,
} from "@/features/workspace/agency-brand-store";
import {
  campaignTypeOptions,
  contentCategoryOptions,
  contentTypeOptions,
  genderOptions,
  mediaTypeOptions,
  platformTypeOptions,
  tierRequirementOptions,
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
  useCreateCampaignProductImageUploadMutation,
  useCreateCampaignImageUploadMutation,
  useUpdateCampaignMutation,
  useGetCampaignQuery,
  usePublishCampaignMutation,
} from "@/redux/features/campaigns/campaignApi";
import { useGetMySubscriptionQuery } from "@/redux/features/subscription/subscriptionApi";
import type { SessionPayload } from "@/lib/session-verify";
import { cn } from "@/lib/utils";

// ── Role constants ──────────────────────────────────────────────────────────
const CAMPAIGN_WRITE_WORKSPACE_ROLES = ["OWNER", "ADMIN", "MANAGER"] as const;
const CAMPAIGN_PRODUCT_IMAGE_MAX_BYTES = 10 * 1024 * 1024;
const CAMPAIGN_PRODUCT_IMAGE_TYPES = new Set([
  "image/avif",
  "image/gif",
  "image/jpeg",
  "image/png",
  "image/webp",
]);
const CAMPAIGN_COVER_IMAGE_MAX_BYTES = 10 * 1024 * 1024;
const CAMPAIGN_COVER_IMAGE_TYPES = new Set([
  "image/avif",
  "image/gif",
  "image/jpeg",
  "image/png",
  "image/webp",
]);

type EditorState =
  | { status: "unauthenticated" }
  | { status: "creator-blocked" }
  | { status: "insufficient-permissions"; workspaceRole: string }
  | { status: "wrong-workspace"; expectedHref: string; workspaceName: string }
  | { status: "ready"; session: SessionPayload; user: CurrentUser };

type SubmitFeedback =
  | { type: "error"; message: string }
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
    // Categories (multi-select)
    categories: campaign?.requiredNiches ?? [],
    // New targeting fields
    tierRequirement: campaign?.tierRequirement ?? "",
    targetPlatforms: [],
    requiredContentTypes: [],
    requiredLanguages: [],
    // Exclusivity
    exclusivityRequired: false,
    exclusivityDurationDays: undefined,
    // Timeline
    campaignEndDate: "",
    contentDeadline: "",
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

function resolveEditorState(
  session: SessionPayload | null,
  slug: string,
): EditorState {
  if (!session) {
    return { status: "unauthenticated" };
  }

  const user = session.user;

  if (user.systemRole === "CREATOR") {
    return { status: "creator-blocked" };
  }

  const workspace = getWorkspaceContext(user);
  if (workspace.slug !== slug) {
    return {
      status: "wrong-workspace",
      expectedHref: workspace.href,
      workspaceName: workspace.name,
    };
  }

  const workspaceRole = resolveWorkspaceRole(user);
  if (!CAMPAIGN_WRITE_WORKSPACE_ROLES.includes(workspaceRole as typeof CAMPAIGN_WRITE_WORKSPACE_ROLES[number])) {
    return { status: "insufficient-permissions", workspaceRole };
  }

  return { status: "ready", session, user };
}

function buildCampaignBoardHref(slug: string, brandId?: string | null) {
  const params = new URLSearchParams({ section: "campaign-board" });
  if (brandId) params.set("brandId", brandId);
  return `/workspace/${slug}?${params}`;
}

const NAV_SECTIONS = [
  { id: "campaign-setup", label: "Campaign setup" },
  { id: "targeting", label: "Targeting" },
  { id: "deliverables", label: "Deliverables" },
  { id: "timeline", label: "Timeline" },
  { id: "brief-rules", label: "Do's & don'ts" },
] as const;

// ── Pill multi-select component ─────────────────────────────────────────────
function PillMultiSelect({
  options,
  value,
  onChange,
  disabled,
}: {
  options: readonly { value: string; label: string }[];
  value: string[];
  onChange: (value: string[]) => void;
  disabled?: boolean;
}) {
  function toggle(optionValue: string) {
    if (disabled) return;
    onChange(
      value.includes(optionValue)
        ? value.filter((v) => v !== optionValue)
        : [...value, optionValue],
    );
  }

  return (
    <div className="flex flex-wrap gap-2">
      {options.map((option) => {
        const isSelected = value.includes(option.value);
        return (
          <button
            key={option.value}
            type="button"
            disabled={disabled}
            onClick={() => toggle(option.value)}
            className={cn(
              "inline-flex items-center rounded-full border px-3 py-1 text-sm font-medium transition-all",
              isSelected
                ? "border-slate-900 bg-slate-900 text-white dark:border-white dark:bg-white dark:text-slate-900"
                : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-300 dark:hover:border-white/20 dark:hover:bg-white/[0.07]",
              disabled && "cursor-not-allowed opacity-40",
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

// ── Date input component ────────────────────────────────────────────────────
function AuthDateInput({
  value,
  onChange,
  error,
  min,
  disabled,
}: {
  value?: string;
  onChange: (value: string) => void;
  error?: boolean;
  min?: string;
  disabled?: boolean;
}) {
  return (
    <div
      className={cn(
        "auth-input-surface flex items-center gap-2 rounded-[0.95rem] border px-3.5 py-2.5 transition dark:bg-slate-900 dark:text-white",
        error
          ? "border-rose-300 dark:border-rose-500/50"
          : "border-slate-200/80 dark:border-white/10",
      )}
    >
      <CalendarDays className="size-4 shrink-0 text-slate-400 dark:text-slate-500" />
      <input
        type="date"
        value={value ?? ""}
        min={min}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        className="w-full bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400 dark:text-white dark:placeholder:text-slate-500 disabled:cursor-not-allowed disabled:opacity-50 [color-scheme:light] dark:[color-scheme:dark]"
      />
    </div>
  );
}

export function WorkspaceCampaignEditorPage({
  slug,
  campaignId,
  initialBrandId,
  initialSession,
}: {
  slug: string;
  campaignId?: string;
  initialBrandId?: string;
  initialSession: SessionPayload | null;
}) {
  const router = useRouter();
  const state = useMemo(
    () => resolveEditorState(initialSession, slug),
    [initialSession, slug],
  );
  const [submitFeedback, setSubmitFeedback] = useState<SubmitFeedback>(null);
  const [submitMode, setSubmitMode] = useState<"Draft" | "Live">("Draft");
  const [isDirtyGuardActive, setIsDirtyGuardActive] = useState(false);
  const [isUploadingProductImage, setIsUploadingProductImage] = useState(false);
  const [productImageFeedback, setProductImageFeedback] = useState<string | null>(null);
  const [productImagePreviewUrl, setProductImagePreviewUrl] = useState<string | null>(null);
  const [isUploadingCampaignImage, setIsUploadingCampaignImage] = useState(false);
  const [campaignImageFeedback, setCampaignImageFeedback] = useState<string | null>(null);
  const [campaignImagePreviewUrl, setCampaignImagePreviewUrl] = useState<string | null>(null);

  // ── RTK Query mutations ────────────────────────────────────────────────────
  const [
    createCampaignProductImageUpload,
    { isLoading: isCreatingProductImageUpload },
  ] = useCreateCampaignProductImageUploadMutation();
  const [
    createCampaignImageUpload,
    { isLoading: isCreatingCampaignImage },
  ] = useCreateCampaignImageUploadMutation();
  const [createCampaign, { isLoading: isCreating }] = useCreateCampaignMutation();
  const [updateCampaign, { isLoading: isUpdating }] = useUpdateCampaignMutation();
  const [publishCampaign, { isLoading: isPublishing }] = usePublishCampaignMutation();

  // ── Edit mode: fetch campaign from server ──────────────────────────────────
  const { data: serverCampaign, isLoading: isFetchingCampaign } = useGetCampaignQuery(
    campaignId ?? "",
    { skip: !campaignId },
  );

  const isSubmitting =
    isCreating ||
    isUpdating ||
    isPublishing ||
    isUploadingProductImage ||
    isCreatingProductImageUpload ||
    isUploadingCampaignImage ||
    isCreatingCampaignImage;
  const isEditing = Boolean(campaignId);

  useEffect(() => {
    if (state.status !== "creator-blocked") {
      return;
    }

    startTransition(() => {
      router.replace(getProductHomeHref());
    });
  }, [router, state.status]);

  const managedBrands = useMemo(
    () =>
      state.status === "ready" && state.user.systemRole === "AGENCY"
        ? readStoredAgencyBrands(slug)
        : [],
    [slug, state],
  );

  const experience = useMemo(() => {
    if (state.status !== "ready") {
      return null;
    }

    const baseExperience = buildWorkspaceExperience(state.user);

    if (state.user.systemRole !== "AGENCY") {
      return baseExperience;
    }

    return {
      ...baseExperience,
      brands: mergeWorkspaceBrands(baseExperience.brands, managedBrands),
    };
  }, [managedBrands, state]);

  // Draft from localStorage (fallback when server data hasn't loaded yet)
  const localDraftCampaign = useMemo(() => {
    if (!campaignId) return undefined;
    return readStoredWorkspaceCampaigns(slug).find(
      (campaign) => campaign.id === campaignId,
    );
  }, [campaignId, slug]);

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
      clearWorkspaceCampaignDraft(slug, campaignId);
    }
  }, [serverCampaign, campaignId, initialBrandId, form, slug]);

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
    return () => {
      if (productImagePreviewUrl) {
        URL.revokeObjectURL(productImagePreviewUrl);
      }
      if (campaignImagePreviewUrl) {
        URL.revokeObjectURL(campaignImagePreviewUrl);
      }
    };
  }, [productImagePreviewUrl, campaignImagePreviewUrl]);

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
        "Auto-saved",
      );
      upsertWorkspaceCampaign(slug, draft);
    }, 30_000);

    return () => clearInterval(interval);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [experience, slug, form.formState.isDirty]);

  const includeFreeProduct = useWatch({ control: form.control, name: "includeFreeProduct" });
  const watchedCampaignType = useWatch({ control: form.control, name: "campaignType" });
  const selectedBrandId = useWatch({ control: form.control, name: "brandId" });
  const productImageUrl = useWatch({ control: form.control, name: "freeProductImageUrl" });
  const displayedProductImageUrl = productImagePreviewUrl ?? productImageUrl;
  const campaignImageUrl = useWatch({ control: form.control, name: "campaignImageUrl" });
  const displayedCampaignImageUrl = campaignImagePreviewUrl ?? campaignImageUrl;
  const watchedAgeMin = useWatch({ control: form.control, name: "ageMin" });
  const watchedAgeMax = useWatch({ control: form.control, name: "ageMax" });
  const watchedLocation = useWatch({ control: form.control, name: "influencerLocation" });
  const watchedTone = useWatch({ control: form.control, name: "tone" }) as
    | "cyan" | "amber" | "emerald" | "violet" | "rose"
    | undefined;
  const watchedExclusivity = useWatch({ control: form.control, name: "exclusivityRequired" });
  const { data: subscription } = useGetMySubscriptionQuery();
  const isPremium =
    subscription?.features.canInviteCreators ??
    subscription?.features.canAccessEliteCampaigns ??
    false;

  const selectedBrand = experience?.brands.find((brand) => brand.id === selectedBrandId);

  useEffect(() => {
    if (watchedCampaignType === "Barter") {
      form.setValue("includeFreeProduct", true, { shouldValidate: true });
    }
  }, [watchedCampaignType, form]);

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

  function persistLocalCampaignDraft(values: WorkspaceCampaignFormValues, updatedAt: string) {
    const brandName =
      experience?.brands.find((brand) => brand.id === values.brandId)?.name ??
      "Brand";
    const draft = buildWorkspaceCampaignFromForm(
      values,
      brandName,
      buildCampaignIdentifier(values),
      updatedAt,
    );

    upsertWorkspaceCampaign(slug, draft);
    return draft;
  }

  function saveCampaignToLocalWorkspace(values: WorkspaceCampaignFormValues) {
    persistLocalCampaignDraft(values, "Saved locally");
    setIsDirtyGuardActive(false);
    router.push(buildCampaignBoardHref(slug, values.brandId));
  }

  async function handleImageUpload(file?: File | null) {
    if (!file) return;

    const contentType = file.type.toLowerCase();
    setProductImageFeedback(null);

    if (!CAMPAIGN_PRODUCT_IMAGE_TYPES.has(contentType)) {
      setProductImageFeedback("Choose an AVIF, GIF, JPEG, PNG, or WebP image.");
      return;
    }

    if (file.size <= 0) {
      setProductImageFeedback("Choose an image with content before uploading.");
      return;
    }

    if (file.size > CAMPAIGN_PRODUCT_IMAGE_MAX_BYTES) {
      setProductImageFeedback("Choose an image smaller than 10 MB.");
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    setProductImagePreviewUrl((current) => {
      if (current) URL.revokeObjectURL(current);
      return previewUrl;
    });
    setIsUploadingProductImage(true);

    try {
      const presigned = await createCampaignProductImageUpload({
        fileName: file.name || "campaign-product-image.jpg",
        contentType,
        contentLength: file.size,
      }).unwrap();

      if (presigned.maxBytes && file.size > presigned.maxBytes) {
        throw new Error("Choose a smaller image before uploading.");
      }

      const uploadResponse = await fetch(presigned.uploadUrl, {
        method: presigned.method,
        headers: presigned.headers,
        body: file,
      });

      if (!uploadResponse.ok) {
        throw new Error("We could not upload that image. Please try another file.");
      }

      form.setValue("freeProductImageUrl", presigned.publicUrl, {
        shouldDirty: true,
        shouldValidate: true,
      });
      setProductImagePreviewUrl((current) => {
        if (current) URL.revokeObjectURL(current);
        return null;
      });
      setIsUploadingProductImage(false);
    } catch (error) {
      setProductImageFeedback(
        error instanceof Error
          ? error.message
          : "We could not upload that image. Please try another file.",
      );
      form.setValue("freeProductImageUrl", "", {
        shouldDirty: true,
        shouldValidate: true,
      });
      setProductImagePreviewUrl((current) => {
        if (current) URL.revokeObjectURL(current);
        return null;
      });
      setIsUploadingProductImage(false);
    }
  }

  async function handleCampaignImageUpload(file?: File | null) {
    if (!file) return;

    const contentType = file.type.toLowerCase();
    setCampaignImageFeedback(null);

    if (!CAMPAIGN_COVER_IMAGE_TYPES.has(contentType)) {
      setCampaignImageFeedback("Choose an AVIF, GIF, JPEG, PNG, or WebP image.");
      return;
    }

    if (file.size <= 0) {
      setCampaignImageFeedback("Choose an image with content before uploading.");
      return;
    }

    if (file.size > CAMPAIGN_COVER_IMAGE_MAX_BYTES) {
      setCampaignImageFeedback("Choose an image smaller than 10 MB.");
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    setCampaignImagePreviewUrl((current) => {
      if (current) URL.revokeObjectURL(current);
      return previewUrl;
    });
    setIsUploadingCampaignImage(true);

    try {
      const presigned = await createCampaignImageUpload({
        fileName: file.name || "campaign-cover-image.jpg",
        contentType,
        contentLength: file.size,
      }).unwrap();

      if (presigned.maxBytes && file.size > presigned.maxBytes) {
        throw new Error("Choose a smaller image before uploading.");
      }

      const uploadResponse = await fetch(presigned.uploadUrl, {
        method: presigned.method,
        headers: presigned.headers,
        body: file,
      });

      if (!uploadResponse.ok) {
        throw new Error("We could not upload that image. Please try another file.");
      }

      form.setValue("campaignImageUrl", presigned.publicUrl, {
        shouldDirty: true,
        shouldValidate: true,
      });
      setCampaignImagePreviewUrl((current) => {
        if (current) URL.revokeObjectURL(current);
        return null;
      });
      setIsUploadingCampaignImage(false);
    } catch (error) {
      setCampaignImageFeedback(
        error instanceof Error
          ? error.message
          : "We could not upload that image. Please try another file.",
      );
      form.setValue("campaignImageUrl", "", {
        shouldDirty: true,
        shouldValidate: true,
      });
      setCampaignImagePreviewUrl((current) => {
        if (current) URL.revokeObjectURL(current);
        return null;
      });
      setIsUploadingCampaignImage(false);
    }
  }

  // ── Phase 5: main submit handler ──────────────────────────────────────────
  async function onSubmit(values: WorkspaceCampaignFormValues) {
    setSubmitFeedback(null);

    try {
      if (isUploadingProductImage || isCreatingProductImageUpload) {
        setProductImageFeedback("Wait for the product image upload to finish before saving.");
        return;
      }

      if (isUploadingCampaignImage || isCreatingCampaignImage) {
        setCampaignImageFeedback("Wait for the campaign cover image upload to finish before saving.");
        return;
      }

      if (
        values.includeFreeProduct &&
        values.freeProductImageUrl?.trim().startsWith("data:")
      ) {
        setProductImageFeedback("Replace this product image so it can upload before saving.");
        form.setError("freeProductImageUrl", {
          type: "validate",
          message: "Replace this product image so it can upload before saving.",
        });
        return;
      }

      const shouldUseLocalAgencyCampaign =
        state.status === "ready" &&
        state.user.systemRole === "AGENCY" &&
        managedBrands.some((brand) => brand.id === values.brandId);

      if (shouldUseLocalAgencyCampaign) {
        saveCampaignToLocalWorkspace(values);
        return;
      }

      const payload = toCreateCampaignPayload(values);

      if (isEditing && campaignId) {
        // Update existing campaign
        await updateCampaign({ id: campaignId, body: payload }).unwrap();

        // If launching live, also publish
        if (submitMode === "Live") {
          await publishCampaign(campaignId).unwrap();
        }

        clearWorkspaceCampaignDraft(slug, campaignId);
        setIsDirtyGuardActive(false);
        router.push(buildCampaignBoardHref(slug, values.brandId));
        return;
      } else {
        // Create new campaign
        const created = await createCampaign(payload).unwrap();

        // If launching live, also publish
        if (submitMode === "Live") {
          await publishCampaign(created.id).unwrap();
        }

        // Clear any auto-saved localStorage draft so the board doesn't show
        // both the ghost draft and the real server campaign as duplicates.
        clearWorkspaceCampaignDraft(slug, buildCampaignIdentifier(values));

        setIsDirtyGuardActive(false);
        router.push(buildCampaignBoardHref(slug, values.brandId));
        return;
      }
    } catch (error) {
      persistLocalCampaignDraft(values, "Saved locally after network issue");
      const message =
        error instanceof Error
          ? error.message
          : (error as { data?: { message?: string } })?.data?.message ??
            "We could not save this campaign right now.";
      setSubmitFeedback({
        type: "error",
        message: `${message} Your work is saved locally as a draft. Launch again from the workspace when the server is reachable.`,
      });
    }
  }

  // ── Early-exit render states ───────────────────────────────────────────────
  if (isEditing && isFetchingCampaign && !localDraftCampaign) {
    return (
      <EditorStatePage
        eyebrow="Campaign editor"
        title="Opening campaign editor..."
        description="We are checking your session and loading the campaign form."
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
        description="Creators are being routed back to Discover because the workspace editor is hidden for them right now."
        actions={
          <Button asChild className="rounded-full bg-white text-slate-950 hover:bg-cyan-50">
            <Link href={getProductHomeHref()}>Open Discover</Link>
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
            <Link href={buildCampaignBoardHref(slug)}>Back to workspace</Link>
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

  if (isEditing && !serverCampaign && !localDraftCampaign && !isFetchingCampaign) {
    return (
      <EditorStatePage
        eyebrow="Campaign editor"
        title="Campaign not found."
        description="This campaign may have been removed or the campaign id is no longer available in this workspace."
        actions={
          <Button asChild className="rounded-full bg-white text-slate-950 hover:bg-cyan-50">
            <Link href={buildCampaignBoardHref(slug)}>Back to workspace</Link>
          </Button>
        }
      />
    );
  }

  // ── Live campaign lock ─────────────────────────────────────────────────────
  if (isEditing && serverCampaign && serverCampaign.status !== "DRAFT") {
    return (
      <EditorStatePage
        eyebrow="Campaign is live"
        title="This campaign cannot be edited."
        description="Once a campaign goes live, its details are locked to keep things fair for every creator who has seen or applied to it. To make changes, archive this campaign and create a new one."
        actions={
          <>
            <Button asChild className="rounded-full bg-white text-slate-950 hover:bg-cyan-50">
              <Link href={`/workspace/${slug}/campaigns/${campaignId}/applications`}>
                View applications
              </Link>
            </Button>
            <Button
              asChild
              variant="ghost"
              className="rounded-full border border-white/20 text-white hover:bg-white/10"
            >
              <Link href={buildCampaignBoardHref(slug)}>Back to workspace</Link>
            </Button>
          </>
        }
      />
    );
  }

  // today in yyyy-MM-dd for min date constraint on date pickers
  const todayStr = new Date().toISOString().split("T")[0];

  return (
    <main className="app-shell min-h-screen">
      <div className="app-shell-overlay" />
      <div className="app-shell-grid" />

      <div className="relative mx-auto w-full max-w-[1280px] px-4 pb-32 pt-6 sm:px-6 lg:px-8">
        {/* Top bar */}
        <div className="mb-8 flex flex-wrap items-center gap-3 sticky top-24 z-10">
          <Button
            type="button"
            variant="ghost"
            className="rounded-full border border-slate-200/70 bg-white/82 px-4 text-slate-950 hover:bg-white dark:border-white/10 dark:bg-white/[0.05] dark:text-white dark:hover:bg-white/[0.1]"
            onClick={() => router.back()}
          >
            <ArrowLeft className="size-4" />
            Back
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
                the targeting and deliverables are ready. Once a campaign goes live it is locked
                and cannot be edited.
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

            <form className="space-y-5" onSubmit={form.handleSubmit(onSubmit)}>
              {/* ── 1. Campaign setup ── */}
              <section id="campaign-setup">
                <FormSection
                  title="Campaign setup"
                  description="Core brand-side details that define the campaign and who it is for."
                  tone={watchedTone}
                >
                  {/* Campaign Image Cover Uploader */}
                  <div className="mb-6">
                    <Field
                      label="Campaign cover image"
                      optional
                      error={
                        campaignImageFeedback ??
                        form.formState.errors.campaignImageUrl?.message
                      }
                    >
                      <label className="relative flex cursor-pointer flex-col items-center justify-center gap-3 overflow-hidden rounded-[1.5rem] border-2 border-dashed border-slate-200 bg-slate-50/60 p-8 min-h-[180px] transition hover:border-slate-300 hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.02] dark:hover:border-white/20 dark:hover:bg-white/[0.06]">
                        {displayedCampaignImageUrl ? (
                          <>
                            <div
                              aria-label="Campaign Cover"
                              className="absolute inset-0 bg-cover bg-center"
                              role="img"
                              style={{
                                backgroundImage: `url(${JSON.stringify(displayedCampaignImageUrl)})`,
                              }}
                            />
                            <div className="absolute inset-0 bg-slate-950/40 backdrop-blur-[2px] transition hover:bg-slate-950/50 flex flex-col items-center justify-center gap-2">
                              <div className="flex size-10 items-center justify-center rounded-xl bg-white/20 backdrop-blur-md text-white shadow-sm">
                                <ImagePlus className="size-5" />
                              </div>
                              <p className="text-sm font-medium text-white">
                                {isUploadingCampaignImage || isCreatingCampaignImage
                                  ? "Uploading cover image..."
                                  : "Click to replace cover image"}
                              </p>
                            </div>
                          </>
                        ) : (
                          <div className="flex flex-col items-center justify-center gap-2">
                            <div className="flex size-12 items-center justify-center rounded-2xl border border-slate-200 bg-white dark:border-white/10 dark:bg-white/[0.04] shadow-sm">
                              <ImagePlus className="size-5 text-slate-400 dark:text-slate-500" />
                            </div>
                            <p className="text-sm text-slate-500 dark:text-slate-400">
                              {isUploadingCampaignImage || isCreatingCampaignImage
                                ? "Uploading cover image..."
                                : "Click to upload campaign cover image"}
                            </p>
                            <p className="text-xs text-slate-400 dark:text-slate-500">
                              Recommend banner ratio (e.g. 1200x400) up to 10 MB.
                            </p>
                          </div>
                        )}
                        <input
                          type="file"
                          accept="image/*"
                          className="sr-only"
                          disabled={isUploadingCampaignImage || isCreatingCampaignImage}
                          onChange={(e) => {
                            void handleCampaignImageUpload(e.target.files?.[0]);
                            e.currentTarget.value = "";
                          }}
                        />
                      </label>
                    </Field>
                  </div>

                  <div className={cn("grid gap-5", state.status === "ready" && state.user.systemRole !== "BRAND" ? "sm:grid-cols-2" : "sm:grid-cols-1")}>
                    {state.status === "ready" && state.user.systemRole !== "BRAND" && (
                      <Field label="Brand" error={form.formState.errors.brandId?.message}>
                        <Controller
                          control={form.control}
                          name="brandId"
                          render={({ field }) => (
                            <Select value={field.value} onValueChange={field.onChange}>
                              <SelectTrigger className={cn(form.formState.errors.brandId && "border-rose-300 dark:border-rose-500/50")}>
                                <SelectValue placeholder="Select brand" />
                              </SelectTrigger>
                              <SelectContent>
                                {experience?.brands.map((brand) => (
                                  <SelectItem key={brand.id} value={brand.id}>
                                    {brand.name}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          )}
                        />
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

                  {/* Free product section moved here */}
                  <div className="mt-5 border-t border-slate-100 dark:border-white/5 pt-5">
                    <Field label="Include a free product" error={undefined}>
                      <Controller
                        control={form.control}
                        name="includeFreeProduct"
                        render={({ field }) => (
                          <CheckboxCard
                            checked={field.value}
                            onCheckedChange={field.onChange}
                            disabled={watchedCampaignType === "Barter"}
                            title="Include a seeded product with this campaign"
                            description={
                              watchedCampaignType === "Barter"
                                ? "Required for Barter collaborations."
                                : "Creators receive this product as part of the collaboration."
                            }
                          />
                        )}
                      />
                    </Field>

                    {includeFreeProduct ? (
                      <div className="mt-5 space-y-5 rounded-[1.2rem] border border-slate-200/60 bg-slate-50/50 p-4 dark:border-white/10 dark:bg-white/[0.02]">
                        {/* Product image upload */}
                        <Field
                          label="Product image"
                          error={
                            productImageFeedback ??
                            form.formState.errors.freeProductImageUrl?.message
                          }
                        >
                          <label className="flex cursor-pointer flex-col items-center justify-center gap-3 rounded-[1.5rem] border-2 border-dashed border-slate-200 bg-slate-50/60 p-8 transition hover:border-slate-300 hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.02] dark:hover:border-white/20 dark:hover:bg-white/[0.06]">
                            {displayedProductImageUrl ? (
                              <div
                                aria-label="Product"
                                className="size-24 overflow-hidden rounded-2xl bg-cover bg-center"
                                role="img"
                                style={{
                                  backgroundImage: `url(${JSON.stringify(displayedProductImageUrl)})`,
                                }}
                              />
                            ) : (
                              <div className="flex size-12 items-center justify-center rounded-2xl border border-slate-200 bg-white dark:border-white/10 dark:bg-white/[0.04] shadow-sm">
                                <ImagePlus className="size-5 text-slate-400 dark:text-slate-500" />
                              </div>
                            )}
                            <p className="text-sm text-slate-500 dark:text-slate-400">
                              {isUploadingProductImage || isCreatingProductImageUpload
                                ? "Uploading product image..."
                                : productImageUrl
                                  ? "Click to replace"
                                  : "Click to upload product image"}
                            </p>
                            <input
                              type="file"
                              accept="image/*"
                              className="sr-only"
                              disabled={isUploadingProductImage || isCreatingProductImageUpload}
                              onChange={(e) => {
                                void handleImageUpload(e.target.files?.[0]);
                                e.currentTarget.value = "";
                              }}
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
                  <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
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
                            type="number"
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
                            type="number"
                            error={Boolean(form.formState.errors.applicationWindow)}
                          />
                        )}
                      />
                    </Field>

                    <Field
                      label="Campaign budget (INR)"
                      optional
                      error={form.formState.errors.campaignBudget?.message}
                    >
                      <AuthInput
                        type="number"
                        {...form.register("campaignBudget")}
                        placeholder="e.g. 25000"
                        min={0}
                        max={50000}
                        error={Boolean(form.formState.errors.campaignBudget)}
                      />
                    </Field>

                    <Field
                      label="Tier requirement"
                      optional
                      error={form.formState.errors.tierRequirement?.message}
                    >
                      <Controller
                        control={form.control}
                        name="tierRequirement"
                        render={({ field }) => (
                          <Select
                            value={field.value === "" || field.value === undefined ? "ANY" : field.value}
                            onValueChange={field.onChange}
                          >
                            <SelectTrigger className={cn(form.formState.errors.tierRequirement && "border-rose-300 dark:border-rose-500/50")}>
                              <SelectValue placeholder="Open to all tiers" />
                            </SelectTrigger>
                            <SelectContent>
                              {tierRequirementOptions
                                .filter((opt) => opt.value !== "")
                                .map((opt) => (
                                  <SelectItem key={opt.value} value={opt.value}>
                                    {opt.label}
                                  </SelectItem>
                                ))}
                            </SelectContent>
                          </Select>
                        )}
                      />
                    </Field>
                  </div>

                  {/* Premium fields — gated section */}
                  <div className={cn(
                    "relative mt-5 rounded-[1.5rem] border transition-all duration-300",
                    isPremium
                      ? "border-violet-200/60 bg-violet-50/30 dark:border-violet-500/20 dark:bg-violet-950/10 p-5"
                      : "border-dashed border-slate-200 bg-slate-50/40 dark:border-white/10 dark:bg-white/[0.02] p-5",
                  )}>
                    {/* Lock overlay when not premium */}
                    {!isPremium && (
                      <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 rounded-[1.5rem] bg-white/70 dark:bg-slate-950/75 backdrop-blur-[2px]">
                        <div className="flex size-11 items-center justify-center rounded-2xl border border-slate-200 bg-white dark:border-white/10 dark:bg-slate-900 shadow-sm">
                          <Lock className="size-4 text-slate-400" />
                        </div>
                        <div className="text-center">
                          <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">Premium targeting filters</p>
                          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">Upgrade to <span className="font-medium text-violet-600 dark:text-violet-400">Premium</span> to unlock advanced targeting</p>
                        </div>
                      </div>
                    )}

                    <div className={cn(!isPremium && "pointer-events-none select-none")}>
                      {isPremium && (
                        <div className="mb-4 flex items-center gap-2">
                          <Sparkles className="size-3.5 text-violet-500" />
                          <p className="text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-violet-600 dark:text-violet-400">Premium filters</p>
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
                            <Controller
                              control={form.control}
                              name="influencerLocation"
                              render={({ field }) => (
                                <Select value={field.value} onValueChange={field.onChange} disabled={!isPremium}>
                                  <SelectTrigger className={cn(form.formState.errors.influencerLocation && "border-rose-300 dark:border-rose-500/50")}>
                                    <SelectValue placeholder="Select location" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="Pan India">Pan India</SelectItem>
                                    <SelectItem value="State">State</SelectItem>
                                    <SelectItem value="City">City</SelectItem>
                                  </SelectContent>
                                </Select>
                              )}
                            />
                          </Field>
                          {isPremium && (watchedLocation === "State" || watchedLocation === "City") && (
                            <AuthInput
                              placeholder={watchedLocation === "State" ? "e.g. Maharashtra" : "e.g. Mumbai"}
                              className="mt-0"
                            />
                          )}
                        </div>

                        <Field
                          label="Min followers"
                          optional
                          error={form.formState.errors.minFollowers?.message}
                        >
                          <Controller
                            control={form.control}
                            name="minFollowers"
                            render={({ field }) => (
                              <Select
                                value={field.value !== undefined ? String(field.value) : ""}
                                onValueChange={(val) => field.onChange(val === "" ? undefined : Number(val))}
                                disabled={!isPremium}
                              >
                                <SelectTrigger className={cn(form.formState.errors.minFollowers && "border-rose-300 dark:border-rose-500/50")}>
                                  <SelectValue placeholder="Any amount" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="0">Any amount</SelectItem>
                                  <SelectItem value="1000">1,000+</SelectItem>
                                  <SelectItem value="5000">5,000+</SelectItem>
                                  <SelectItem value="10000">10,000+</SelectItem>
                                  <SelectItem value="50000">50,000+</SelectItem>
                                  <SelectItem value="100000">1 Lakh+</SelectItem>
                                </SelectContent>
                              </Select>
                            )}
                          />
                        </Field>

                        <Field
                          label="Max applicants"
                          optional
                          error={form.formState.errors.maxApplicants?.message}
                        >
                          <AuthInput
                            type="number"
                            {...form.register("maxApplicants")}
                            placeholder="40"
                            min={1}
                            error={Boolean(form.formState.errors.maxApplicants)}
                            disabled={!isPremium}
                          />
                        </Field>

                        <Field label="Gender" error={form.formState.errors.gender?.message}>
                          <Controller
                            control={form.control}
                            name="gender"
                            render={({ field }) => (
                              <Select value={field.value} onValueChange={field.onChange} disabled={!isPremium}>
                                <SelectTrigger className={cn(form.formState.errors.gender && "border-rose-300 dark:border-rose-500/50")}>
                                  <SelectValue placeholder="All genders" />
                                </SelectTrigger>
                                <SelectContent>
                                  {genderOptions.map((option) => (
                                    <SelectItem key={option} value={option}>
                                      {option}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            )}
                          />
                        </Field>
                      </div>

                      <div className="mt-5 grid gap-5 sm:grid-cols-2">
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
                            <span className="text-sm font-semibold text-slate-900 dark:text-slate-200">Age range</span>
                            <span className="rounded-full border border-slate-200/80 bg-white px-3 py-0.5 text-xs font-semibold tabular-nums text-slate-700 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300">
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

                      {/* Categories multi-select */}
                      <div className="mt-5">
                        <Field
                          label="Required categories"
                          optional
                          error={form.formState.errors.categories?.message}
                        >
                          <p className="mb-2.5 text-xs text-slate-500 dark:text-slate-400">
                            Select the content categories creators must specialise in.
                          </p>
                          <Controller
                            control={form.control}
                            name="categories"
                            render={({ field }) => (
                              <PillMultiSelect
                                options={contentCategoryOptions}
                                value={field.value ?? []}
                                onChange={field.onChange}
                                disabled={!isPremium}
                              />
                            )}
                          />
                        </Field>
                      </div>

                      {/* Required platforms multi-select */}
                      <div className="mt-5">
                        <Field
                          label="Required platforms"
                          optional
                          error={form.formState.errors.targetPlatforms?.message}
                        >
                          <p className="mb-2.5 text-xs text-slate-500 dark:text-slate-400">
                            Restrict to creators active on these platforms.
                          </p>
                          <Controller
                            control={form.control}
                            name="targetPlatforms"
                            render={({ field }) => (
                              <PillMultiSelect
                                options={platformTypeOptions}
                                value={field.value ?? []}
                                onChange={field.onChange}
                                disabled={!isPremium}
                              />
                            )}
                          />
                        </Field>
                      </div>

                      {/* Required languages */}
                      <div className="mt-5">
                        <Field
                          label="Required languages"
                          optional
                          error={form.formState.errors.requiredLanguages?.message}
                        >
                          <Controller
                            control={form.control}
                            name="requiredLanguages"
                            render={({ field }) => (
                              <TagsInput
                                placeholder="Add a language (e.g. Hindi, English)"
                                suggestions={["Hindi", "English", "Tamil", "Telugu", "Bengali", "Marathi", "Gujarati", "Kannada"]}
                                value={field.value ?? []}
                                onChange={field.onChange}
                              />
                            )}
                          />
                        </Field>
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
                            max={50}
                            type="number"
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
                            max={50}
                            type="number"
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
                            max={50}
                            type="number"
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
                        type="number"
                        {...form.register("youtubeReviewSeconds")}
                        min={0}
                        placeholder="90"
                        error={Boolean(form.formState.errors.youtubeReviewSeconds)}
                      />
                    </Field>
                  </div>

                  {/* Required content types */}
                  <div className="mt-5">
                    <Field
                      label="Required content types"
                      optional
                      error={form.formState.errors.requiredContentTypes?.message}
                    >
                      <p className="mb-2.5 text-xs text-slate-500 dark:text-slate-400">
                        Select the specific content formats creators must deliver.
                      </p>
                      <Controller
                        control={form.control}
                        name="requiredContentTypes"
                        render={({ field }) => (
                          <PillMultiSelect
                            options={mediaTypeOptions}
                            value={field.value ?? []}
                            onChange={field.onChange}
                          />
                        )}
                      />
                    </Field>
                  </div>

                  {/* Exclusivity */}
                  <div className="mt-5">
                    <Field label="Exclusivity" error={undefined}>
                      <Controller
                        control={form.control}
                        name="exclusivityRequired"
                        render={({ field }) => (
                          <CheckboxCard
                            checked={field.value ?? false}
                            onCheckedChange={field.onChange}
                            title="Require exclusivity from creators"
                            description="Creators cannot work with competing brands during the exclusivity period."
                          />
                        )}
                      />
                    </Field>
                    {watchedExclusivity && (
                      <div className="mt-3">
                        <Field
                          label="Exclusivity period (days)"
                          error={form.formState.errors.exclusivityDurationDays?.message}
                        >
                          <Controller
                            control={form.control}
                            name="exclusivityDurationDays"
                            render={({ field }) => (
                              <AuthNumberInput
                                value={field.value ?? 30}
                                onChange={field.onChange}
                                min={1}
                                max={365}
                                type="number"
                                error={Boolean(form.formState.errors.exclusivityDurationDays)}
                              />
                            )}
                          />
                        </Field>
                      </div>
                    )}
                  </div>

                  <div className="mt-5">
                    <Field
                      label="Deliverables note"
                      error={form.formState.errors.campaignNote?.message}
                    >
                      <Controller
                        control={form.control}
                        name="campaignNote"
                        render={({ field }) => (
                          <div className={cn(
                            "auth-input-surface rounded-[1rem] border transition focus-within:border-slate-300 dark:focus-within:border-white/20 focus-within:ring-4 focus-within:ring-slate-100 dark:focus-within:ring-white/5 dark:bg-slate-900 dark:text-white overflow-hidden",
                            form.formState.errors.campaignNote
                              ? "border-rose-300 focus-within:border-rose-400 focus-within:ring-rose-100 dark:border-rose-500/50 dark:focus-within:border-rose-500 dark:focus-within:ring-rose-950/30"
                              : "border-slate-200/80 dark:border-white/10"
                          )}>
                            <TiptapRichTextEditor
                              value={field.value}
                              onChange={(html) => field.onChange(html)}
                              placeholder="Explain the deliverables clearly so creators understand the brand context, angle, and content requirements."
                              invalid={Boolean(form.formState.errors.campaignNote)}
                              showToolbar={true}
                              editorClassName="h-[240px] overflow-y-auto scrollbar-hide w-full px-3.5 py-3 text-sm leading-7 text-slate-950 dark:text-white focus:outline-none prose-composer"
                            />
                          </div>
                        )}
                      />
                    </Field>
                  </div>
                </FormSection>
              </section>

              {/* ── 4. Timeline ── */}
              <section id="timeline">
                <FormSection
                  title="Timeline"
                  description="Set campaign end and content delivery dates to keep creators on schedule."
                  tone={watchedTone}
                >
                  <div className="grid gap-5 sm:grid-cols-2">
                    <Field
                      label="Campaign ends"
                      optional
                      error={form.formState.errors.campaignEndDate?.message}
                    >
                      <Controller
                        control={form.control}
                        name="campaignEndDate"
                        render={({ field }) => (
                          <AuthDateInput
                            value={field.value}
                            onChange={field.onChange}
                            min={todayStr}
                            error={Boolean(form.formState.errors.campaignEndDate)}
                          />
                        )}
                      />
                      <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                        The date this campaign stops accepting applications.
                      </p>
                    </Field>

                    <Field
                      label="Content delivery deadline"
                      optional
                      error={form.formState.errors.contentDeadline?.message}
                    >
                      <Controller
                        control={form.control}
                        name="contentDeadline"
                        render={({ field }) => (
                          <AuthDateInput
                            value={field.value}
                            onChange={field.onChange}
                            min={todayStr}
                            error={Boolean(form.formState.errors.contentDeadline)}
                          />
                        )}
                      />
                      <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                        When creators must submit their final content for review.
                      </p>
                    </Field>
                  </div>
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
                              "Tag our official brand account in the post.",
                              "Use the provided campaign hashtags.",
                              "Show the product packaging clearly.",
                              "Disclose the partnership clearly (e.g. #ad or #sponsored).",
                              "Highlight key features of the product in your caption.",
                              "Post during peak hours (6 PM - 9 PM).",
                              "Keep the video format vertical (9:16).",
                              "Show the product in natural lighting.",
                              "Add a clear Call to Action (CTA) to visit the link."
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
                              "Do not feature competing brands in the same video.",
                              "Do not use copyrighted music or audio.",
                              "Do not use harsh lighting or low-resolution video.",
                              "Do not delete or archive the post for at least 90 days.",
                              "Do not mention pricing details in the video.",
                              "Do not use heavy filters that alter the product color.",
                              "Do not speak negatively about any other brand or product.",
                              "Do not make medical or unverified health claims.",
                              "Do not post without getting preview approval."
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
                    <Link href={buildCampaignBoardHref(slug, selectedBrandId)}>Cancel</Link>
                  </Button>

                  <div className="flex items-center gap-3">
                    <Button
                      type="submit"
                      variant="outline"
                      className="rounded-full bg-white/80 dark:bg-white/[0.05] dark:hover:bg-white/[0.1] dark:border-white/10 dark:text-white"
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
