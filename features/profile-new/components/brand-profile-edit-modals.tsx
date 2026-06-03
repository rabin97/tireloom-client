"use client";

/* eslint-disable @next/next/no-img-element */

/**
 * Brand Profile Edit Modals
 * ─────────────────────────
 * Five focused modals, each editing one section of the brand profile.
 * All modals share the same pattern:
 *   1. Open with a pencil-icon trigger rendered by the parent
 *   2. Local state mirrors the current API values
 *   3. On save → RTK mutation → modal closes
 */

import {
  Calendar,
  Globe2,
  ImagePlus,
  Loader2,
  MapPin,
  Pencil,
  Plus,
  Trash2,
  Upload,
  Users,
  X,
} from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";

import { TiptapRichTextEditor } from "@/components/rich-text/tiptap-rich-text";
import { CountryCitySelector } from "@/features/auth/components/onboarding/country-city-selector";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { FieldLabel as Label } from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  useCreateGalleryCategoryMutation,
  useCreateGalleryItemMutation,
  useCreateSocialLinkMutation,
  useDeleteSocialLinkMutation,
  useListGalleryCategoriesQuery,
  useUpdateBrandContextMutation,
  useUpdateBrandHeroMutation,
} from "@/redux/features/brand/brandProfileApi";
import { useCreatePresignedUploadMutation } from "@/redux/features/discover/postsApi";
import { cn } from "@/lib/utils";
import type {
  BrandGalleryCategory,
  BrandProfileFull,
  BrandSocialLink,
  ContentCategory,
  GalleryMediaType,
  WorkingStyleTag,
} from "../api/brand-profile.api";
import {
  getSocialPlatformLabel,
  normalizeSocialUrl,
  SocialPlatformIcon,
} from "./brand-social-icons";

// ── Helpers ────────────────────────────────────────────────────────────────────

function EditTrigger({
  onClick,
  className,
  label = "Edit",
}: {
  onClick: () => void;
  className?: string;
  label?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={cn(
        "group flex size-7 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-400 shadow-sm transition hover:border-slate-400 hover:text-slate-700",
        className,
      )}
    >
      <Pencil className="size-3.5" />
    </button>
  );
}

function ModalSaveFooter({
  onCancel,
  isSaving,
  disabled,
}: {
  onCancel: () => void;
  isSaving: boolean;
  disabled?: boolean;
}) {
  return (
    <DialogFooter className="border-t border-slate-100 bg-slate-50/50 dark:border-slate-800 dark:bg-slate-900/30">
      <Button type="button" variant="outline" onClick={onCancel} disabled={isSaving} className="rounded-lg">
        Cancel
      </Button>
      <Button type="submit" disabled={isSaving || disabled} className="rounded-lg">
        {isSaving ? <Loader2 className="mr-2 size-4 animate-spin" /> : null}
        Save changes
      </Button>
    </DialogFooter>
  );
}

// ── Working-style label map ────────────────────────────────────────────────────

const WORKING_STYLE_LABELS: Record<WorkingStyleTag, string> = {
  VISUAL_BRIEF_FIRST: "Visual brief first",
  CREATOR_LED_CONCEPTS: "Creator-led concepts",
  SEVEN_DAY_REVIEW_CYCLE: "7 day review cycle",
  USAGE_RIGHTS_UPFRONT: "Usage rights upfront",
  LONG_TERM_PARTNERSHIP: "Long-term partnership",
  PERFORMANCE_BASED: "Performance based",
  GIFTED_COLLABS: "Gifted collabs",
  PAID_ONLY: "Paid only",
  SCRIPT_PROVIDED: "Script provided",
  CREATIVE_FREEDOM: "Creative freedom",
  UGC_ONLY: "UGC only",
  POSTED_CONTENT_REQUIRED: "Posted content required",
};

const WORKING_STYLE_OPTIONS = Object.entries(WORKING_STYLE_LABELS) as [
  WorkingStyleTag,
  string,
][];

// Content-category label map (subset shown in match signals)
const CONTENT_CATEGORY_LABELS: Partial<Record<ContentCategory, string>> = {
  FASHION: "Fashion",
  BEAUTY: "Beauty",
  TECH: "Tech",
  GAMING: "Gaming",
  FOOD: "Food",
  TRAVEL: "Travel",
  FITNESS: "Fitness",
  HEALTH: "Health",
  LIFESTYLE: "Lifestyle",
  FINANCE: "Finance",
  EDUCATION: "Education",
  PARENTING: "Parenting",
  PETS: "Pets",
  SPORTS: "Sports",
  MUSIC: "Music",
  ART: "Art",
  COMEDY: "Comedy",
  SUSTAINABILITY: "Sustainability",
  DIY: "DIY",
  BUSINESS: "Business",
  SAAS: "SaaS",
  STARTUP: "Startup",
  OTHER: "Other",
};

const CONTENT_CATEGORY_OPTIONS = Object.entries(CONTENT_CATEGORY_LABELS) as [
  ContentCategory,
  string,
][];

function ChipToggle<T extends string>({
  value,
  label,
  selected,
  onToggle,
}: {
  value: T;
  label: string;
  selected: boolean;
  onToggle: (v: T) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onToggle(value)}
      className={cn(
        "rounded-md border px-2.5 py-1 text-sm font-semibold transition",
        selected
          ? "border-slate-900 bg-slate-900 text-white"
          : "border-slate-200 bg-white text-slate-700 hover:border-slate-400",
      )}
    >
      {label}
    </button>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// MODAL 1 — Hero: cover image, avatar, brand name, tagline
// ─────────────────────────────────────────────────────────────────────────────

export function HeroEditModal({
  profile,
  open,
  onOpenChange,
}: {
  profile: BrandProfileFull;
  open: boolean;
  onOpenChange: (v: boolean) => void;
}) {
  const [updateHero, { isLoading }] = useUpdateBrandHeroMutation();
  const [createPresign] = useCreatePresignedUploadMutation();

  const [companyName, setCompanyName] = useState(profile.companyName ?? "");
  const [tagline, setTagline] = useState(profile.tagline ?? "");
  const [logoUrl, setLogoUrl] = useState(profile.logoUrl ?? "");
  const [coverImageUrl, setCoverImageUrl] = useState(profile.coverImageUrl ?? "");
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);

  const logoRef = useRef<HTMLInputElement>(null);
  const coverRef = useRef<HTMLInputElement>(null);

  async function handleImageUpload(
    file: File,
    setUrl: (url: string) => void,
    setUploading: (v: boolean) => void,
  ) {
    setUploading(true);
    try {
      const presign = await createPresign({
        fileName: file.name,
        contentType: file.type,
        contentLength: file.size,
        mediaKind: "PHOTO",
      }).unwrap();

      const res = await fetch(presign.uploadUrl, {
        method: presign.method,
        headers: presign.headers,
        body: file,
      });
      if (!res.ok) throw new Error("Upload failed");
      setUrl(presign.publicUrl);
    } catch {
      toast.error("Image upload failed. Please try again.");
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      await updateHero({
        companyName: companyName.trim() || undefined,
        tagline: tagline.trim() || undefined,
        logoUrl: logoUrl || undefined,
        coverImageUrl: coverImageUrl || undefined,
      }).unwrap();
      toast.success("Profile updated");
      onOpenChange(false);
    } catch {
      toast.error("Failed to save changes. Please try again.");
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Edit profile header</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-5 px-6">
          {/* Cover image */}
          <div>
            <Label className="mb-2 block text-sm font-medium">Cover image</Label>
            <div
              className="relative h-28 w-full cursor-pointer overflow-hidden rounded-lg border-2 border-dashed border-slate-200 bg-slate-50 hover:border-slate-400"
              onClick={() => coverRef.current?.click()}
            >
              {coverImageUrl ? (
                <img src={coverImageUrl} alt="Cover" className="size-full object-cover" />
              ) : (
                <div className="flex size-full items-center justify-center text-slate-400">
                  <ImagePlus className="size-6" />
                </div>
              )}
              {uploadingCover ? (
                <div className="absolute inset-0 flex items-center justify-center bg-white/60">
                  <Loader2 className="size-5 animate-spin text-slate-600" />
                </div>
              ) : null}
            </div>
            <input
              ref={coverRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleImageUpload(file, setCoverImageUrl, setUploadingCover);
              }}
            />
          </div>

          {/* Logo / avatar */}
          <div>
            <Label className="mb-2 block text-sm font-medium">Brand logo</Label>
            <div className="flex items-center gap-4">
              <Avatar
                className="size-16 cursor-pointer border-2 border-slate-200"
                onClick={() => logoRef.current?.click()}
              >
                <AvatarImage src={logoUrl} />
                <AvatarFallback className="bg-slate-100 text-slate-500">
                  <Upload className="size-4" />
                </AvatarFallback>
              </Avatar>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={uploadingLogo}
                onClick={() => logoRef.current?.click()}
              >
                {uploadingLogo ? (
                  <Loader2 className="mr-2 size-3.5 animate-spin" />
                ) : null}
                Upload logo
              </Button>
            </div>
            <input
              ref={logoRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleImageUpload(file, setLogoUrl, setUploadingLogo);
              }}
            />
          </div>

          {/* Brand name */}
          <div>
            <Label htmlFor="hero-name" className="mb-1.5 block text-sm font-medium">
              Brand name
            </Label>
            <Input
              id="hero-name"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              maxLength={120}
              placeholder="Your brand name"
            />
          </div>

          {/* Tagline */}
          <div>
            <Label htmlFor="hero-tagline" className="mb-1.5 block text-sm font-medium">
              Tagline
            </Label>
            <Input
              id="hero-tagline"
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              maxLength={120}
              placeholder="Short brand descriptor"
            />
          </div>

          <div className="-mx-6">
            <ModalSaveFooter
              onCancel={() => onOpenChange(false)}
              isSaving={isLoading}
              disabled={uploadingLogo || uploadingCover}
            />
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// MODAL 2 — About: description, location, type, founded, website
// ─────────────────────────────────────────────────────────────────────────────

const COMPANY_SIZE_OPTIONS = [
  "1-10",
  "11-50",
  "51-200",
  "201-1000",
  "1000+",
] as const;

export function AboutEditModal({
  profile,
  open,
  onOpenChange,
}: {
  profile: BrandProfileFull;
  open: boolean;
  onOpenChange: (v: boolean) => void;
}) {
  const [updateHero, { isLoading }] = useUpdateBrandHeroMutation();

  const [description, setDescription] = useState(profile.description ?? "");
  const [companySize, setCompanySize] = useState(profile.companySize ?? "");
  const [foundedYear, setFoundedYear] = useState(
    profile.foundedYear ? String(profile.foundedYear) : "",
  );
  const [websiteUrl, setWebsiteUrl] = useState(profile.websiteUrl ?? "");

  // Parse headquarters (e.g. "Kolkata, IN") into city and countryCode components
  const [countryCode, setCountryCode] = useState(() => {
    const parts = (profile.headquarters || "").split(", ");
    return parts[1] && parts[1].length === 2 ? parts[1] : (profile.country ?? "IN");
  });
  const [headquarters, setHeadquarters] = useState(() => {
    const parts = (profile.headquarters || "").split(", ");
    return parts[0] || "";
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    
    // ── Validation ─────────────────────────────────────────────────────────────
    const currentYear = new Date().getFullYear();
    let year: number | undefined = undefined;

    if (foundedYear.trim()) {
      if (!/^\d{4}$/.test(foundedYear.trim())) {
        toast.error("Founded year must be exactly a 4-digit number.");
        return;
      }
      const yearInt = parseInt(foundedYear.trim(), 10);
      if (yearInt > currentYear) {
        toast.error(`Founded year cannot be in the future (must be ${currentYear} or earlier).`);
        return;
      }
      if (yearInt < 1800) {
        toast.error("Founded year must be 1800 or later.");
        return;
      }
      year = yearInt;
    }

    // Normalizing empty description (Tiptap returns <p></p> when cleared)
    const isEditorEmpty = !description || description === "<p></p>" || description.trim() === "";
    const submitDescription = isEditorEmpty ? undefined : description.trim();

    // Store both city and country in headquarters to avoid modifying server code
    const formattedHeadquarters = headquarters.trim() && countryCode
      ? `${headquarters.trim()}, ${countryCode}`
      : headquarters.trim();

    try {
      await updateHero({
        description: submitDescription,
        headquarters: formattedHeadquarters || undefined,
        companySize: companySize || undefined,
        foundedYear: year,
        websiteUrl: websiteUrl.trim() || undefined,
      }).unwrap();
      toast.success("About details updated");
      onOpenChange(false);
    } catch {
      toast.error("Failed to save changes. Please try again.");
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl rounded-2xl border-slate-200 dark:border-slate-800">
        <DialogHeader className="px-6 pt-6 pb-2">
          <DialogTitle className="text-xl font-semibold text-slate-950 dark:text-white">Edit About Details</DialogTitle>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Introduce your brand, location, size, and website to build trust with creators.
          </p>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6 px-6">
          {/* Description (Tiptap Editor) */}
          <div className="space-y-1.5">
            <Label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Description
            </Label>
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm focus-within:border-slate-400 focus-within:ring-1 focus-within:ring-slate-400 dark:border-slate-800 dark:bg-slate-950 dark:focus-within:border-slate-700 dark:focus-within:ring-slate-700">
              <TiptapRichTextEditor
                value={description}
                onChange={(html) => setDescription(html)}
                placeholder="Describe your brand's mission, values, and products…"
                showToolbar={true}
                editorClassName="min-h-[140px] max-h-[220px] overflow-y-auto w-full px-3 py-2 text-sm leading-6 focus:outline-none prose-composer dark:text-white"
              />
            </div>
          </div>

          {/* Grid Layout for Location and Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {/* Headquarters (Country + City selection) */}
            <div className="sm:col-span-2">
              <CountryCitySelector
                countryCode={countryCode}
                onCountryChange={(code) => setCountryCode(code)}
                cityValue={headquarters}
                onCityChange={(city) => setHeadquarters(city)}
              />
            </div>

            {/* Website URL */}
            <div className="sm:col-span-2">
              <Label htmlFor="about-web" className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <Globe2 className="size-3.5 text-slate-400" />
                Website URL
              </Label>
              <Input
                id="about-web"
                value={websiteUrl}
                onChange={(e) => setWebsiteUrl(e.target.value)}
                placeholder="https://yoursite.com"
                type="url"
                className="h-10 rounded-lg border-slate-200 focus-visible:ring-slate-400 dark:border-slate-800"
              />
            </div>

            {/* Founded Year */}
            <div>
              <Label htmlFor="about-year" className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <Calendar className="size-3.5 text-slate-400" />
                Founded Year
              </Label>
              <Input
                id="about-year"
                value={foundedYear}
                onChange={(e) => setFoundedYear(e.target.value)}
                placeholder="e.g. 2018"
                className="h-10 rounded-lg border-slate-200 focus-visible:ring-slate-400 dark:border-slate-800"
              />
            </div>

            {/* Company Size */}
            <div>
              <Label htmlFor="about-size" className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <Users className="size-3.5 text-slate-400" />
                Company Size
              </Label>
              <Select value={companySize} onValueChange={setCompanySize}>
                <SelectTrigger id="about-size" className="h-10 rounded-lg border-slate-200 focus:ring-slate-400 dark:border-slate-800">
                  <SelectValue placeholder="Select size" />
                </SelectTrigger>
                <SelectContent>
                  {COMPANY_SIZE_OPTIONS.map((s) => (
                    <SelectItem key={s} value={s}>
                      {s} employees
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="-mx-6">
            <ModalSaveFooter onCancel={() => onOpenChange(false)} isSaving={isLoading} />
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// MODAL 3 — Match Signals: niche, working style, creator fit
// ─────────────────────────────────────────────────────────────────────────────

export function MatchSignalsEditModal({
  profile,
  open,
  onOpenChange,
}: {
  profile: BrandProfileFull;
  open: boolean;
  onOpenChange: (v: boolean) => void;
}) {
  const [updateHero, { isLoading: savingHero }] = useUpdateBrandHeroMutation();
  const [updateContext, { isLoading: savingContext }] = useUpdateBrandContextMutation();

  const [niche, setNiche] = useState<ContentCategory[]>(profile.targetNiches ?? []);
  const [workingStyle, setWorkingStyle] = useState<WorkingStyleTag[]>(
    profile.workingStyle ?? [],
  );
  const [creatorFit, setCreatorFit] = useState<ContentCategory[]>(
    profile.targetCreatorCategories ?? [],
  );
  const [activeTab, setActiveTab] = useState<"niche" | "workingStyle" | "creatorFit">(
    "niche",
  );

  const isSaving = savingHero || savingContext;

  function toggleNiche(v: ContentCategory) {
    setNiche((prev) =>
      prev.includes(v) ? prev.filter((x) => x !== v) : [...prev, v],
    );
  }
  function toggleWorkingStyle(v: WorkingStyleTag) {
    setWorkingStyle((prev) =>
      prev.includes(v) ? prev.filter((x) => x !== v) : [...prev, v],
    );
  }
  function toggleCreatorFit(v: ContentCategory) {
    setCreatorFit((prev) =>
      prev.includes(v) ? prev.filter((x) => x !== v) : [...prev, v],
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      await Promise.all([
        updateHero({ workingStyle }).unwrap(),
        updateContext({ targetNiches: niche, targetCreatorCategories: creatorFit }).unwrap(),
      ]);
      toast.success("Match signals updated");
      onOpenChange(false);
    } catch {
      toast.error("Failed to save changes. Please try again.");
    }
  }

  const tabs = [
    { id: "niche" as const, label: "Niche" },
    { id: "workingStyle" as const, label: "Working style" },
    { id: "creatorFit" as const, label: "Creator fit" },
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Edit match signals</DialogTitle>
        </DialogHeader>
        <p className="px-6 text-sm text-slate-500">
          These tags are used by the matching module to pair you with the right creators.
          Choose values that apply to how your brand operates and who you want to work with.
        </p>
        <form onSubmit={handleSubmit} className="space-y-4 px-6">
          {/* Tab switcher */}
          <div className="flex gap-1 rounded-lg border border-slate-200 bg-slate-50 p-1">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "flex-1 rounded-md px-3 py-1.5 text-sm font-semibold transition",
                  activeTab === tab.id
                    ? "bg-white text-slate-950 shadow-sm"
                    : "text-slate-500 hover:text-slate-700",
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Niche */}
          {activeTab === "niche" && (
            <div className="flex flex-wrap gap-2">
              {CONTENT_CATEGORY_OPTIONS.map(([v, label]) => (
                <ChipToggle
                  key={v}
                  value={v}
                  label={label}
                  selected={niche.includes(v)}
                  onToggle={toggleNiche}
                />
              ))}
            </div>
          )}

          {/* Working style */}
          {activeTab === "workingStyle" && (
            <div className="flex flex-wrap gap-2">
              {WORKING_STYLE_OPTIONS.map(([v, label]) => (
                <ChipToggle
                  key={v}
                  value={v}
                  label={label}
                  selected={workingStyle.includes(v)}
                  onToggle={toggleWorkingStyle}
                />
              ))}
            </div>
          )}

          {/* Creator fit */}
          {activeTab === "creatorFit" && (
            <div className="flex flex-wrap gap-2">
              {CONTENT_CATEGORY_OPTIONS.map(([v, label]) => (
                <ChipToggle
                  key={v}
                  value={v}
                  label={label}
                  selected={creatorFit.includes(v)}
                  onToggle={toggleCreatorFit}
                />
              ))}
            </div>
          )}

          <div className="-mx-6">
            <ModalSaveFooter onCancel={() => onOpenChange(false)} isSaving={isSaving} />
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// MODAL 4 — Social Links: add / edit / delete
// ─────────────────────────────────────────────────────────────────────────────

const UNCATEGORISED_CATEGORY_VALUE = "__uncategorised__";

function SocialLinkRow({
  link,
  onDelete,
}: {
  link: BrandSocialLink;
  onDelete: (id: string) => void;
}) {
  const [deleteLink, { isLoading }] = useDeleteSocialLinkMutation();

  async function handleDelete() {
    try {
      await deleteLink(link.id).unwrap();
      onDelete(link.id);
    } catch {
      toast.error("Failed to remove link.");
    }
  }

  return (
    <div className="flex items-center gap-3 rounded-lg border border-slate-100 bg-slate-50 p-3">
      <SocialPlatformIcon value={link.url} />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-slate-700">
          {link.platform || getSocialPlatformLabel(link.url)}
        </p>
        <p className="truncate text-sm text-slate-500">{link.url}</p>
      </div>
      <button
        type="button"
        onClick={handleDelete}
        disabled={isLoading}
        className="flex size-7 shrink-0 items-center justify-center rounded-md text-slate-400 hover:bg-red-50 hover:text-red-500"
      >
        {isLoading ? <Loader2 className="size-3.5 animate-spin" /> : <Trash2 className="size-3.5" />}
      </button>
    </div>
  );
}

export function SocialLinksEditModal({
  profile,
  open,
  onOpenChange,
}: {
  profile: BrandProfileFull;
  open: boolean;
  onOpenChange: (v: boolean) => void;
}) {
  const [createLink, { isLoading: creating }] = useCreateSocialLinkMutation();
  const [links, setLinks] = useState<BrandSocialLink[]>(profile.socialLinks ?? []);

  const [url, setUrl] = useState("");

  async function handleAdd() {
    if (!url.trim()) return;
    const normalizedUrl = normalizeSocialUrl(url);
    const platform = getSocialPlatformLabel(normalizedUrl);
    try {
      const newLink = await createLink({ platform, url: normalizedUrl }).unwrap();
      setLinks((prev) => [...prev, newLink]);
      setUrl("");
      toast.success("Social link added");
    } catch {
      toast.error("Failed to add link.");
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Edit social links</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 px-6">
          {/* Existing links */}
          {links.length > 0 ? (
            <div className="space-y-2">
              {links.map((link) => (
                <SocialLinkRow
                  key={link.id}
                  link={link}
                  onDelete={(id) => setLinks((prev) => prev.filter((l) => l.id !== id))}
                />
              ))}
            </div>
          ) : (
            <p className="py-4 text-center text-sm text-slate-400">No links yet.</p>
          )}

          {/* Add new link */}
          <div className="rounded-lg border border-slate-200 bg-white p-4">
            <p className="mb-3 text-sm font-semibold text-slate-700">Add a link</p>
            <div className="space-y-2">
              <div className="flex gap-2">
                <Input
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="Paste Instagram, YouTube, website URL..."
                  type="text"
                  className="flex-1"
                />
                <Button
                  type="button"
                  size="sm"
                  onClick={handleAdd}
                  disabled={!url.trim() || creating}
                >
                  {creating ? <Loader2 className="size-3.5 animate-spin" /> : <Plus className="size-3.5" />}
                  Add
                </Button>
              </div>
              {url.trim() ? (
                <div className="flex items-center gap-2 text-sm text-slate-500">
                  <SocialPlatformIcon value={url} className="size-5" />
                  <span>
                    Detected as <b className="font-semibold text-slate-700">{getSocialPlatformLabel(url)}</b>
                  </span>
                </div>
              ) : null}
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Done
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// MODAL 5 — Gallery Upload: file → S3 → category → POST /brand/me/gallery
// ─────────────────────────────────────────────────────────────────────────────

export function GalleryUploadModal({
  open,
  onOpenChange,
  onUploaded,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onUploaded?: () => void;
}) {
  const { data: serverCategories = [] } = useListGalleryCategoriesQuery(undefined, {
    skip: !open,
  });
  const [createGalleryItem, { isLoading: savingItem }] = useCreateGalleryItemMutation();
  const [createCategory, { isLoading: creatingCat }] = useCreateGalleryCategoryMutation();
  const [createPresign] = useCreatePresignedUploadMutation();

  const fileRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [mediaType, setMediaType] = useState<GalleryMediaType>("IMAGE");
  const [title, setTitle] = useState("");
  const [categoryId, setCategoryId] = useState<string>("");
  const [newCategoryName, setNewCategoryName] = useState("");
  const [showNewCat, setShowNewCat] = useState(false);
  const [uploading, setUploading] = useState(false);

  // All categories: server + any newly created this session
  const [localCategories, setLocalCategories] = useState<BrandGalleryCategory[]>([]);
  const allCategories = [...serverCategories, ...localCategories];

  function resetDraft() {
    setPreview((current) => {
      if (current) URL.revokeObjectURL(current);
      return null;
    });
    setFile(null);
    setTitle("");
    setCategoryId("");
    setNewCategoryName("");
    setShowNewCat(false);
  }

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen) {
      resetDraft();
    }
    onOpenChange(nextOpen);
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    setFile(f);
    setMediaType(f.type.startsWith("video/") ? "VIDEO" : "IMAGE");
    const objectUrl = URL.createObjectURL(f);
    setPreview((current) => {
      if (current) URL.revokeObjectURL(current);
      return objectUrl;
    });
    if (!title) setTitle(f.name.replace(/\.[^.]+$/, ""));
  }

  async function handleCreateCategory() {
    if (!newCategoryName.trim()) return;
    try {
      const cat = await createCategory({ name: newCategoryName.trim() }).unwrap();
      setLocalCategories((prev) => [...prev, cat]);
      setCategoryId(cat.id);
      setNewCategoryName("");
      setShowNewCat(false);
      toast.success(`Category "${cat.name}" created`);
    } catch {
      toast.error("Failed to create category.");
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!file) return;

    setUploading(true);
    try {
      const presign = await createPresign({
        fileName: file.name,
        contentType: file.type,
        contentLength: file.size,
        mediaKind: mediaType === "VIDEO" ? "VIDEO" : "PHOTO",
      }).unwrap();

      const uploadRes = await fetch(presign.uploadUrl, {
        method: presign.method,
        headers: presign.headers,
        body: file,
      });
      if (!uploadRes.ok) throw new Error("S3 upload failed");

      await createGalleryItem({
        title: title.trim(),
        mediaType,
        mediaUrl: presign.publicUrl,
        mediaKey: presign.key,
        categoryId: categoryId || undefined,
      }).unwrap();

      toast.success("Media added to gallery");
      onUploaded?.();
      handleOpenChange(false);
    } catch {
      toast.error("Upload failed. Please try again.");
    } finally {
      setUploading(false);
    }
  }

  const isBusy = uploading || savingItem;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Add to gallery</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 px-6">
          {/* File picker */}
          <div
            className="relative flex h-40 cursor-pointer flex-col items-center justify-center gap-2 overflow-hidden rounded-lg border-2 border-dashed border-slate-200 bg-slate-50 text-slate-400 hover:border-slate-400"
            onClick={() => fileRef.current?.click()}
          >
            {preview ? (
              mediaType === "VIDEO" ? (
                <video src={preview} className="size-full object-cover" muted />
              ) : (
                <img src={preview} alt="Preview" className="size-full object-cover" />
              )
            ) : (
              <>
                <Upload className="size-6" />
                <p className="text-sm">Click to upload image or video</p>
              </>
            )}
            {file ? (
              <button
                type="button"
                onClick={(ev) => {
                  ev.stopPropagation();
                  if (preview) URL.revokeObjectURL(preview);
                  setFile(null);
                  setPreview(null);
                }}
                className="absolute right-2 top-2 rounded-full bg-black/50 p-0.5 text-white hover:bg-black/70"
              >
                <X className="size-3.5" />
              </button>
            ) : null}
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="image/*,video/*"
            className="hidden"
            onChange={handleFileChange}
          />

          {/* Title */}
          <div>
            <Label htmlFor="gallery-title" className="mb-1.5 block text-sm font-medium">
              Title
            </Label>
            <Input
              id="gallery-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={160}
              placeholder="E.g. Brass dinner set in candlelight"
            />
          </div>

          {/* Category */}
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <Label className="text-sm font-medium">Category</Label>
              <button
                type="button"
                onClick={() => setShowNewCat((v) => !v)}
                className="flex items-center gap-1 text-sm text-slate-500 hover:text-slate-800"
              >
                <Plus className="size-3" />
                New category
              </button>
            </div>

            {showNewCat ? (
              <div className="flex gap-2">
                <Input
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  placeholder="Category name…"
                  className="flex-1"
                  autoFocus
                />
                <Button
                  type="button"
                  size="sm"
                  onClick={handleCreateCategory}
                  disabled={!newCategoryName.trim() || creatingCat}
                >
                  {creatingCat ? <Loader2 className="size-3.5 animate-spin" /> : "Create"}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => setShowNewCat(false)}
                >
                  Cancel
                </Button>
              </div>
            ) : (
              <Select
                value={categoryId || UNCATEGORISED_CATEGORY_VALUE}
                onValueChange={(value) =>
                  setCategoryId(value === UNCATEGORISED_CATEGORY_VALUE ? "" : value)
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="No category (uncategorised)" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={UNCATEGORISED_CATEGORY_VALUE}>
                    No category
                  </SelectItem>
                  {allCategories.map((cat) => (
                    <SelectItem key={cat.id} value={cat.id}>
                      {cat.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>

          <div className="-mx-6">
            <ModalSaveFooter
              onCancel={() => onOpenChange(false)}
              isSaving={isBusy}
              disabled={!file || !title.trim()}
            />
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Public re-export: pencil trigger component
// ─────────────────────────────────────────────────────────────────────────────

export { EditTrigger };
