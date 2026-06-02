"use client";

/* eslint-disable @next/next/no-img-element */

import {
  ArrowRight,
  BadgeCheck,
  BriefcaseBusiness,
  CalendarDays,
  ChevronDown,
  GalleryHorizontalEnd,
  Globe2,
  Heart,
  Images,
  LockKeyhole,
  MapPin,
  MessageSquare,
  MoreVertical,
  PlayCircle,
  Search,
  ShoppingBag,
  Sparkles,
  Store,
  Target,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { toast } from "sonner";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  DiscoverPostCard,
  fallbackComposerAspectRatio,
  formatComposerUploadError,
  PostComposerTrigger,
  resolveUploadContentType,
  revokeUploadPreview,
  type ComposerCategoryId,
  type ComposerMediaType,
  type ComposerUpload,
  type DiscoverViewer,
} from "@/features/discover/components/discover-page";
import { getDiscoverPostRouteKey } from "@/features/discover/share";
import { isUserPremium } from "@/features/auth/utils";
import { fromCampaignRecordToCreatorCampaign } from "@/features/campaigns/campaign-api-mappers";
import { CampaignSummaryCard } from "@/features/campaigns/components/campaign-summary-card";
import type { CreatorCampaign } from "@/features/campaigns/data";
import { buildInboxRecipientHref } from "@/features/profile/profile-routing";
import { cn } from "@/lib/utils";
import { useGetCurrentUserQuery } from "@/redux/features/auth/authApi";
import type { ProfileApiResponse } from "@/features/profile-unified/types";
import {
  useCreatePostMutation,
  useCreatePresignedUploadMutation,
  useGetDiscoverFeedQuery,
} from "@/redux/features/discover/postsApi";
import {
  useGetBrandProfileByIdQuery,
  useListGalleryCategoriesQuery,
  useListGalleryItemsQuery,
  useListPublicGalleryCategoriesQuery,
  useListPublicGalleryItemsQuery,
} from "@/redux/features/brand/brandProfileApi";
import {
  useFollowUserMutation,
  useListFollowersQuery,
  useUnfollowUserMutation,
} from "@/redux/features/social/socialApi";
import { useSearchCampaignsQuery } from "@/redux/features/campaigns/campaignApi";
import { TiptapRichTextPreview } from "@/components/rich-text/tiptap-rich-text";
import {
  AboutEditModal,
  EditTrigger,
  GalleryUploadModal,
  HeroEditModal,
  MatchSignalsEditModal,
  SocialLinksEditModal,
} from "./brand-profile-edit-modals";
import { normalizeSocialUrl, SocialPlatformIcon } from "./brand-social-icons";
import type { BrandGalleryCategory, BrandGalleryItem, BrandProfileFull } from "../api/brand-profile.api";

function labelFromEnum(value: string) {
  return value
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function normalizeHandle(value: string | null | undefined) {
  return value?.trim().replace(/^@+/, "").toLowerCase() ?? "";
}

function getBrandCampaigns(profile: BrandProfileFull | undefined) {
  return profile?.campaignShowcase ?? profile?.campaignShowcases ?? [];
}

function normalizeComparableBrandName(value: string | null | undefined) {
  return value?.trim().replace(/\s+/g, " ").toLowerCase() ?? "";
}

function isCampaignForBrand(campaign: { brandProfileId?: string; brandProfile?: { id?: string; companyName?: string } }, profile: BrandProfileFull) {
  if (campaign.brandProfileId && campaign.brandProfileId === profile.id) return true;
  if (campaign.brandProfile?.id && campaign.brandProfile.id === profile.id) return true;

  return (
    normalizeComparableBrandName(campaign.brandProfile?.companyName) ===
    normalizeComparableBrandName(profile.companyName)
  );
}

function PillList({ items, tone = "slate" }: { items: string[]; tone?: "slate" | "emerald" | "amber" | "cyan" }) {
  const classes = {
    slate: "border-slate-200 bg-slate-50 text-slate-700 dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-200",
    emerald:
      "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-300/20 dark:bg-emerald-300/10 dark:text-emerald-100",
    amber:
      "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-300/20 dark:bg-amber-300/10 dark:text-amber-100",
    cyan: "border-cyan-200 bg-cyan-50 text-cyan-700 dark:border-cyan-300/20 dark:bg-cyan-300/10 dark:text-cyan-100",
  };

  return (
    <div className="flex flex-wrap gap-2">
      {items.map((item) => (
        <span key={item} className={cn("rounded-md border px-2.5 py-1 text-sm font-semibold", classes[tone])}>
          {item}
        </span>
      ))}
    </div>
  );
}

function BrandHeroTabs() {
  const tabs = [
    { value: "profile", label: "Profile", icon: BadgeCheck },
    { value: "followers", label: "Followers", icon: Heart },
    { value: "campaigns", label: "Campaigns", icon: BriefcaseBusiness },
    { value: "gallery", label: "Gallery", icon: GalleryHorizontalEnd },
  ];

  return (
    <TabsList
      variant="line"
      className="grid h-full w-full grid-cols-4 items-stretch gap-0 overflow-visible rounded-none bg-white px-3 py-0 dark:bg-card sm:flex sm:justify-end sm:gap-6 sm:px-8 lg:gap-4"
    >
      {tabs.map(({ value, label, icon: Icon }) => (
        <TabsTrigger
          key={value}
          value={value}
          className="relative h-full min-w-0 flex-none self-stretch rounded-none border-0 border-b-[3px] border-b-transparent bg-transparent px-1 pt-[3px] text-sm font-normal text-slate-500 shadow-none after:hidden hover:bg-transparent hover:text-slate-950 focus-visible:border-transparent focus-visible:border-b-slate-950 focus-visible:outline-none focus-visible:ring-0 data-active:!bg-transparent data-active:border-b-slate-950 data-active:text-slate-950 dark:text-slate-400 dark:hover:text-white dark:focus-visible:border-b-white dark:data-active:border-b-white dark:data-active:text-white sm:min-w-28 sm:px-4 sm:text-base [&>svg]:mr-1.5 sm:[&>svg]:mr-2"
        >
          <Icon className="size-4" />
          {label}
        </TabsTrigger>
      ))}
    </TabsList>
  );
}

function ProfileShell({
  isOwner,
  brandId,
  username,
  viewedProfile,
}: {
  isOwner: boolean;
  brandId?: string;
  username?: string;
  viewedProfile?: ProfileApiResponse;
}) {
  const {
    data: currentUser,
    isLoading: currentUserLoading,
    isError: currentUserError,
  } = useGetCurrentUserQuery(undefined, {
    refetchOnMountOrArgChange: 600,
  });
  const {
    data: publicProfile,
    isLoading: publicProfileLoading,
    isError: publicProfileError,
  } = useGetBrandProfileByIdQuery(brandId ?? "", {
    skip: isOwner || !brandId,
  });
  const apiProfile = isOwner
    ? (currentUser?.brandProfile as unknown as BrandProfileFull | undefined)
    : publicProfile;
  const isProfileLoading = isOwner ? currentUserLoading : publicProfileLoading;
  const isProfileError = isOwner
    ? (currentUserError || (!currentUserLoading && !currentUser?.brandProfile))
    : (publicProfileError || !brandId);
  const displayName = apiProfile?.companyName ?? "Brand profile";
  const displayTagline = apiProfile?.tagline ?? "";
  const displayLogo = apiProfile?.logoUrl ?? undefined;
  const displayCover = apiProfile?.coverImageUrl ?? undefined;
  const [heroOpen, setHeroOpen] = useState(false);
  const isCreatorViewer = currentUser?.systemRole === "CREATOR";
  const isPremiumCreatorViewer = isCreatorViewer && isUserPremium(currentUser);
  const canMessageBrand = !isOwner && isPremiumCreatorViewer && Boolean(apiProfile?.userId);
  const messageHref = canMessageBrand
    ? buildInboxRecipientHref(username, apiProfile?.userId)
    : "";
  const isPremiumBrand = isOwner
    ? isUserPremium(currentUser)
    : viewedProfile?.user
      ? isUserPremium(viewedProfile.user as any)
      : false;

  if (isProfileLoading) {
    return (
      <div className="mx-auto w-full max-w-[1180px] px-4 py-6 sm:px-6 lg:px-8">
        <div className="h-80 animate-pulse rounded-lg border border-slate-200 bg-slate-100 dark:border-white/10 dark:bg-white/[0.06]" />
      </div>
    );
  }

  if (isProfileError || !apiProfile) {
    return (
      <div className="mx-auto w-full max-w-[1180px] px-4 py-6 sm:px-6 lg:px-8">
        <Card className="rounded-lg border-slate-200 bg-white py-0 shadow-sm dark:border-white/10 dark:bg-card">
          <CardContent className="flex flex-col items-center justify-center gap-2 p-10 text-center">
            <p className="text-base font-semibold text-slate-950 dark:text-white">Brand profile unavailable</p>
            <p className="max-w-md text-sm text-slate-500 dark:text-slate-400">
              This brand profile could not be loaded right now.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-[1180px] px-4 py-6 sm:px-6 lg:px-8">
      <Tabs defaultValue="profile" className="w-full gap-0">
        <section className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-[0_18px_60px_rgba(15,23,42,0.08)] dark:border-white/10 dark:bg-card dark:shadow-[0_18px_60px_rgba(0,0,0,0.25)]">
          <div className="relative h-52 bg-slate-900 sm:h-64">
            {displayCover ? (
              <img src={displayCover} alt={`${displayName} cover`} className="size-full object-cover" />
            ) : (
              <div className="size-full bg-slate-900" />
            )}
            <div className="absolute inset-0 bg-slate-950/24" />
            <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(2,6,23,0.9)_0%,rgba(2,6,23,0.72)_34%,rgba(2,6,23,0.34)_68%,rgba(2,6,23,0.18)_100%)]" />
            <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-slate-950/62 to-transparent" />
            <div className="absolute inset-x-6 bottom-0 flex translate-y-7 items-end gap-4 sm:inset-x-8 sm:translate-y-8">
              <Avatar
                isPremium={isPremiumBrand}
                className="size-24 border-4 border-white bg-white shadow-lg sm:size-28"
              >
                <AvatarImage src={displayLogo} alt={`${displayName} logo`} />
                <AvatarFallback>{getInitials(displayName)}</AvatarFallback>
              </Avatar>
              <div className="mb-10 min-w-0 text-white sm:mb-12">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">{displayName}</h2>
                  {isOwner && (
                    <EditTrigger
                      onClick={() => setHeroOpen(true)}
                      label="Edit profile header"
                      className="ml-1 border-white/30 bg-white/10 text-white hover:bg-white/20 hover:text-white"
                    />
                  )}
                </div>
                {displayTagline ? <p className="mt-1 text-sm text-white/74">{displayTagline}</p> : null}
                {!isOwner && isCreatorViewer ? (
                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    {canMessageBrand ? (
                      <Button
                        asChild
                        size="sm"
                        className="rounded-md bg-white text-slate-950 shadow-sm hover:bg-slate-100"
                      >
                        <Link href={messageHref}>
                          <MessageSquare className="size-4" />
                          Message brand
                        </Link>
                      </Button>
                    ) : (
                      <Button
                        asChild
                        size="sm"
                        variant="outline"
                        className="rounded-md border-white/30 bg-white/10 text-white hover:bg-white/20 hover:text-white"
                      >
                        <Link href="/premium/upgrade">
                          <LockKeyhole className="size-4" />
                          Upgrade to message
                        </Link>
                      </Button>
                    )}
                  </div>
                ) : null}
              </div>
            </div>
          </div>
          <div className="h-12 flex items-end justify-end">
            <BrandHeroTabs />
          </div>
        </section>

        <TabsContent value="profile" className="mt-6">
          <ProfileContent isOwner={isOwner} apiProfile={apiProfile} username={username} />
        </TabsContent>
        <TabsContent value="followers" className="mt-8">
          <FollowersContent userId={apiProfile?.userId} />
        </TabsContent>
        <TabsContent value="campaigns" className="mt-8">
          <CampaignsContent apiProfile={apiProfile} />
        </TabsContent>
        <TabsContent value="gallery" className="mt-8">
          <GalleryContent isOwner={isOwner} apiProfile={apiProfile} brandId={brandId} />
        </TabsContent>
      </Tabs>

      {/* Hero edit modal — only mounted for owner */}
      {isOwner && apiProfile && (
        <HeroEditModal
          profile={apiProfile}
          open={heroOpen}
          onOpenChange={setHeroOpen}
        />
      )}
    </div>
  );
}

function MetricCard({ value, label, icon: Icon }: { value: string; label: string; icon: typeof Users }) {
  return (
    <div className="flex min-h-20 items-center gap-3 border-r border-slate-200 px-4 last:border-r-0 dark:border-white/10">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-slate-100 text-slate-600 dark:bg-white/[0.06] dark:text-slate-200">
        <Icon className="size-4" />
      </span>
      <div>
        <p className="text-2xl font-semibold tracking-tight text-slate-950 dark:text-white">{value}</p>
        <p className="text-sm text-slate-500 dark:text-slate-400">{label}</p>
      </div>
    </div>
  );
}

function SidebarCard({
  title,
  children,
  action,
}: {
  title: string;
  children: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <Card className="rounded-lg border-slate-200 bg-white py-0 shadow-sm dark:border-white/10 dark:bg-card">
      <CardContent className="p-6">
        <div className="mb-4 flex items-center justify-between gap-2">
          <h3 className="text-[20px] font-semibold text-slate-950 dark:text-white">{title}</h3>
          {action}
        </div>
        {children}
      </CardContent>
    </Card>
  );
}

function BrandRail({
  isOwner,
  apiProfile,
}: {
  isOwner: boolean;
  apiProfile: BrandProfileFull | undefined;
}) {
  const [aboutOpen, setAboutOpen] = useState(false);
  const [signalsOpen, setSignalsOpen] = useState(false);
  const [socialOpen, setSocialOpen] = useState(false);
  const { data: followerMetricSource } = useListFollowersQuery(apiProfile?.userId ?? "", {
    skip: !apiProfile?.userId,
  });

  const about = apiProfile?.description ?? "";
  const location = apiProfile?.headquarters?.includes(",")
    ? apiProfile.headquarters
    : [apiProfile?.headquarters, apiProfile?.country].filter(Boolean).join(", ");
  const founded = apiProfile?.foundedYear ? String(apiProfile.foundedYear) : "";
  const website = apiProfile?.websiteUrl ?? "";
  const companySize = apiProfile?.companySize;
  const campaignCount =
    apiProfile?.totalCampaigns ?? getBrandCampaigns(apiProfile).length;
  const nicheLabels = apiProfile?.targetNiches?.map(labelFromEnum) ?? [];
  const workingStyleLabels = apiProfile?.workingStyle?.map(labelFromEnum) ?? [];
  const creatorFitLabels = apiProfile?.targetCreatorCategories?.map(labelFromEnum) ?? [];
  const socialLinks = apiProfile?.socialLinks ?? [];
  const followerMetric = followerMetricSource
    ? formatCompactCount(followerMetricSource.length)
    : "0";

  return (
    <aside className="space-y-6">
      <Card className="rounded-lg border-slate-200 bg-white py-0 shadow-sm dark:border-white/10 dark:bg-card">
        <CardContent className="grid grid-cols-2 p-0">
          <MetricCard value={followerMetric} label="Followers" icon={Users} />
          <MetricCard
            value={String(campaignCount)}
            label="Campaigns"
            icon={BriefcaseBusiness}
          />
        </CardContent>
      </Card>

      <SidebarCard
        title="About"
        action={
          isOwner ? (
            <EditTrigger onClick={() => setAboutOpen(true)} label="Edit about" />
          ) : undefined
        }
      >
        {about ? (
          <TiptapRichTextPreview
            fallbackHtml={about}
            className="mb-5 text-sm leading-6 text-slate-700 dark:text-slate-300 discover-post-body"
          />
        ) : (
          <p className="mb-5 text-sm leading-6 text-slate-500 dark:text-slate-400">No brand description yet.</p>
        )}
        <div className="space-y-4 text-sm text-slate-700 dark:text-slate-300">
          {location && (
            <div className="flex gap-3">
              <MapPin className="mt-0.5 size-4 shrink-0 text-slate-900 dark:text-slate-100" />
              <span>Based in <b>{location}</b></span>
            </div>
          )}
          {companySize && (
            <div className="flex gap-3">
              <Store className="mt-0.5 size-4 shrink-0 text-slate-900 dark:text-slate-100" />
              <span>{companySize} employees</span>
            </div>
          )}
          {founded && (
            <div className="flex gap-3">
              <CalendarDays className="mt-0.5 size-4 shrink-0 text-slate-900 dark:text-slate-100" />
              <span>Founded in <b>{founded}</b></span>
            </div>
          )}
          {website && (
            <div className="flex gap-3">
              <Globe2 className="mt-0.5 size-4 shrink-0 text-slate-900 dark:text-slate-100" />
              <span>{website}</span>
            </div>
          )}
        </div>
      </SidebarCard>

      <SidebarCard
        title="Match signals"
        action={
          isOwner ? (
            <EditTrigger onClick={() => setSignalsOpen(true)} label="Edit match signals" />
          ) : undefined
        }
      >
        <div className="space-y-5">
          {nicheLabels.length ? (
            <div>
              <p className="mb-2 flex items-center gap-2 text-sm font-bold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                <Target className="size-3.5" />
                Niche
              </p>
              <PillList items={nicheLabels} tone="cyan" />
            </div>
          ) : null}
          {workingStyleLabels.length ? (
            <div>
              <p className="mb-2 flex items-center gap-2 text-sm font-bold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                <Sparkles className="size-3.5" />
                Working style
              </p>
              <PillList items={workingStyleLabels} tone="amber" />
            </div>
          ) : null}
          {creatorFitLabels.length ? (
            <div>
              <p className="mb-2 flex items-center gap-2 text-sm font-bold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                <Users className="size-3.5" />
                Creator fit
              </p>
              <PillList items={creatorFitLabels} tone="emerald" />
            </div>
          ) : null}
          {!nicheLabels.length && !workingStyleLabels.length && !creatorFitLabels.length ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">No match signals published yet.</p>
          ) : null}
        </div>
      </SidebarCard>

      <SidebarCard
        title="Social"
        action={
          isOwner ? (
            <EditTrigger onClick={() => setSocialOpen(true)} label="Edit social links" />
          ) : undefined
        }
      >
        {socialLinks.length ? (
          <div className="space-y-3">
            {socialLinks.map((item) => (
              <a
                key={item.id}
                href={normalizeSocialUrl(item.url)}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-3 text-sm text-slate-700 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white"
              >
                <SocialPlatformIcon value={item.url} />
                <span className="min-w-0 truncate">{item.url}</span>
              </a>
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-500 dark:text-slate-400">No social links published yet.</p>
        )}
      </SidebarCard>

      {/* Modals */}
      {isOwner && apiProfile && (
        <>
          <AboutEditModal profile={apiProfile} open={aboutOpen} onOpenChange={setAboutOpen} />
          <MatchSignalsEditModal profile={apiProfile} open={signalsOpen} onOpenChange={setSignalsOpen} />
          <SocialLinksEditModal profile={apiProfile} open={socialOpen} onOpenChange={setSocialOpen} />
        </>
      )}
    </aside>
  );
}

function BrandPostComposer({
  onCreated,
}: {
  onCreated: () => void;
}) {
  const { data: currentUser, isLoading } = useGetCurrentUserQuery(undefined, {
    refetchOnMountOrArgChange: 600,
  });
  const [createPost] = useCreatePostMutation();
  const [createPresignedUpload] = useCreatePresignedUploadMutation();
  const [composerOpen, setComposerOpen] = useState(false);
  const [composerTitle, setComposerTitle] = useState("");
  const [composerBody, setComposerBody] = useState("");
  const [composerMediaType, setComposerMediaType] = useState<ComposerMediaType>(null);
  const [composerUpload, setComposerUpload] = useState<ComposerUpload | null>(null);
  const [composerSubmitError, setComposerSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const brandLocation = currentUser?.brandProfile?.headquarters?.includes(",")
    ? currentUser.brandProfile.headquarters
    : [currentUser?.brandProfile?.headquarters, currentUser?.brandProfile?.country]
      .filter(Boolean)
      .join(", ");

  function updateComposerMediaType(type: ComposerMediaType) {
    setComposerSubmitError(null);
    setComposerMediaType(type);
    setComposerUpload((current) => {
      if (current && current.type !== type) {
        revokeUploadPreview(current);
        return null;
      }

      return current;
    });
  }

  function updateComposerUpload(upload: ComposerUpload | null) {
    setComposerSubmitError(null);
    setComposerUpload((current) => {
      if (current !== upload) {
        revokeUploadPreview(current);
      }

      return upload;
    });
  }

  function resetComposerDraft() {
    setComposerTitle("");
    setComposerBody("");
    setComposerMediaType(null);
    setComposerSubmitError(null);
    setComposerUpload((current) => {
      revokeUploadPreview(current);
      return null;
    });
  }

  async function handleCreatePost(categoryId: ComposerCategoryId) {
    const title = composerTitle.trim();
    const activeUpload =
      composerUpload?.type === composerMediaType ? composerUpload : null;
    const bodyPlainText = composerBody.replace(/<[^>]*>/g, "").trim();
    const body = bodyPlainText
      ? composerBody
      : activeUpload
        ? `Shared ${activeUpload.file.name} on Discover.`
        : "";

    if (!bodyPlainText && !activeUpload) {
      setComposerSubmitError("Add a short note or attach a file before posting.");
      return false;
    }

    if (composerMediaType !== null && !activeUpload) {
      setComposerSubmitError("Choose a file for the selected media type.");
      return false;
    }

    if (isSubmitting) {
      return false;
    }

    const formatLabelMap: Record<ComposerCategoryId, string> = {
      brand_collab: "Brand Collab",
      announcement: "Announcement",
      ugc_video: "UGC Video",
      collab_recap: "Collab Recap",
      milestone: "Milestone",
    };
    const formatEnumMap: Record<ComposerCategoryId, string> = {
      brand_collab: "BRAND_COLLAB",
      announcement: "ANNOUNCEMENT",
      ugc_video: "UGC_VIDEO",
      collab_recap: "COLLAB_RECAP",
      milestone: "MILESTONE",
    };
    const serverMediaKind =
      composerMediaType === "video"
        ? "VIDEO"
        : composerMediaType === "pdf"
          ? "DOCUMENT"
          : composerMediaType === "image"
            ? "PHOTO"
            : "ANNOUNCEMENT";
    const modes =
      composerMediaType === "video" ? ["VIDEO", "MOMENTUM"] : ["MOMENTUM"];
    const mediaAspectRatio =
      activeUpload?.aspectRatio ??
      fallbackComposerAspectRatio(categoryId, composerMediaType);

    setIsSubmitting(true);
    setComposerSubmitError(null);

    let uploadedMedia: { url: string; key: string; fileName: string } | undefined;

    try {
      if (activeUpload) {
        const presigned = await createPresignedUpload({
          fileName: activeUpload.file.name,
          contentType: resolveUploadContentType(activeUpload.file, activeUpload.type),
          contentLength: activeUpload.file.size,
          mediaKind: serverMediaKind,
        }).unwrap();

        const uploadResponse = await fetch(presigned.uploadUrl, {
          method: presigned.method,
          headers: presigned.headers,
          body: activeUpload.file,
        });

        if (!uploadResponse.ok) {
          throw new Error("The media upload failed. Please try again.");
        }

        uploadedMedia = {
          url: presigned.publicUrl,
          key: presigned.key,
          fileName: activeUpload.file.name,
        };
      }
    } catch (uploadError) {
      setComposerSubmitError(formatComposerUploadError(uploadError));
      setIsSubmitting(false);
      return false;
    }

    try {
      await createPost({
        ...(title ? { title } : {}),
        body,
        format: formatEnumMap[categoryId],
        formatLabel: formatLabelMap[categoryId],
        typeLabel: formatLabelMap[categoryId],
        tone: "AMBER",
        ...(brandLocation ? { location: brandLocation } : {}),
        mediaKind: serverMediaKind,
        mediaTitle: title || uploadedMedia?.fileName,
        mediaMeta: uploadedMedia?.fileName,
        mediaAspectRatio,
        mediaKey: uploadedMedia?.key,
        modes,
      }).unwrap();

      onCreated();
      toast.success("Posted to Discover");
      resetComposerDraft();
      setIsSubmitting(false);
      return true;
    } catch {
      setComposerSubmitError("The upload finished, but the post could not be saved.");
      setIsSubmitting(false);
      return false;
    }
  }

  if (isLoading || !currentUser) {
    return (
      <Card className="rounded-sm border-slate-200/80 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-card">
        <div className="h-24 animate-pulse rounded-xl bg-slate-100 dark:bg-white/[0.06]" />
      </Card>
    );
  }

  return (
    <PostComposerTrigger
      user={currentUser as DiscoverViewer}
      isPremium={isUserPremium(currentUser)}
      open={composerOpen}
      onOpenChange={setComposerOpen}
      composerTitle={composerTitle}
      composerBody={composerBody}
      composerMediaType={composerMediaType}
      composerUpload={composerUpload}
      isSubmitting={isSubmitting}
      submitError={composerSubmitError}
      onTitleChange={setComposerTitle}
      onBodyChange={setComposerBody}
      onMediaTypeChange={updateComposerMediaType}
      onUploadChange={updateComposerUpload}
      onCreatePost={handleCreatePost}
      onResetDraft={resetComposerDraft}
    />
  );
}

function ProfileContent({
  isOwner,
  apiProfile,
  username,
}: {
  isOwner: boolean;
  apiProfile: BrandProfileFull | undefined;
  username?: string;
}) {
  const { data: currentUser } = useGetCurrentUserQuery(undefined, {
    refetchOnMountOrArgChange: 600,
  });
  const actorHandle = normalizeHandle(isOwner ? currentUser?.username : username);
  const {
    data: discoverFeed,
    isLoading: postsLoading,
    isError: postsError,
    refetch: refetchPosts,
  } = useGetDiscoverFeedQuery(
    { creator: actorHandle, limit: 10 },
    { skip: !actorHandle },
  );
  const discoverPosts = discoverFeed?.posts ?? [];
  const viewer = currentUser as DiscoverViewer | undefined;

  return (
    <div className="grid gap-6 lg:grid-cols-[360px_minmax(0,1fr)]">
      <BrandRail isOwner={isOwner} apiProfile={apiProfile} />
      <main className="space-y-6">
        {isOwner && (
          <BrandPostComposer
            onCreated={() => {
              if (actorHandle) {
                void refetchPosts();
              }
            }}
          />
        )}

        {postsLoading ? (
          <div className="space-y-4">
            {Array.from({ length: 2 }).map((_, index) => (
              <div
                key={index}
                className="h-72 animate-pulse rounded-sm border border-slate-200 bg-slate-100 dark:border-white/10 dark:bg-white/[0.06]"
              />
            ))}
          </div>
        ) : postsError ? (
          <Card className="rounded-lg border-slate-200 bg-white py-0 shadow-sm dark:border-white/10 dark:bg-card">
            <CardContent className="flex flex-col items-center justify-center gap-3 p-10 text-center">
              <p className="text-base font-semibold text-slate-950 dark:text-white">Posts unavailable</p>
              <p className="max-w-md text-sm text-slate-500 dark:text-slate-400">
                We could not load this profile&apos;s Discover posts right now.
              </p>
              <Button variant="outline" onClick={() => void refetchPosts()}>
                Try again
              </Button>
            </CardContent>
          </Card>
        ) : viewer && discoverPosts.length ? (
          discoverPosts.map((post) => (
              <DiscoverPostCard
                key={post.id}
                post={post}
                isFollowing={false}
                isFollowPending={false}
                canFollow={false}
                isReposted={false}
                canManage={false}
                isDeleting={false}
                currentUser={viewer}
                currentUserId={viewer.id}
                onToggleFollow={() => {}}
                onToggleLike={() => {}}
                onOpenComments={() => {}}
                onRepost={() => {}}
                onShare={async () => true}
                shareUrl={`/discover/${getDiscoverPostRouteKey(post)}`}
                onDelete={async () => false}
                onAdjustCommentCount={() => {}}
                onToggleProof={() => {}}
              />
            ))
        ) : (
          <Card className="rounded-lg border-slate-200 bg-white py-0 shadow-sm dark:border-white/10 dark:bg-card">
            <CardContent className="flex flex-col items-center justify-center gap-2 p-10 text-center">
              <p className="text-base font-semibold text-slate-950 dark:text-white">No Discover posts yet</p>
              <p className="max-w-md text-sm text-slate-500 dark:text-slate-400">
                Posts published by this profile will appear here.
              </p>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}

function getInitials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("") || "TU";
}

function formatCompactCount(value: number) {
  return new Intl.NumberFormat("en", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
}

function FollowersContent({ userId }: { userId?: string }) {
  const { data: currentUser } = useGetCurrentUserQuery(undefined, {
    refetchOnMountOrArgChange: 600,
  });
  const {
    data: followers = [],
    isLoading,
    isError,
    refetch,
  } = useListFollowersQuery(userId ?? "", {
    skip: !userId,
  });
  const [followUser, { isLoading: isFollowing }] = useFollowUserMutation();
  const [unfollowUser, { isLoading: isUnfollowing }] = useUnfollowUserMutation();
  const [followOverrides, setFollowOverrides] = useState<Record<string, boolean>>({});

  async function handleToggleFollow(targetUserId: string, fallbackFollowing: boolean) {
    const currentlyFollowing = followOverrides[targetUserId] ?? fallbackFollowing;
    try {
      const nextState = currentlyFollowing
        ? await unfollowUser(targetUserId).unwrap()
        : await followUser(targetUserId).unwrap();
      setFollowOverrides((current) => ({
        ...current,
        [targetUserId]: nextState.isFollowing,
      }));
    } catch {
      toast.error("Could not update follow state. Please try again.");
    }
  }

  return (
    <section>
      <h2 className="mb-8 text-2xl font-semibold tracking-tight text-slate-950 dark:text-white">Followers</h2>

      {!userId || isLoading ? (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <Card key={index} className="rounded-lg border-slate-200 bg-white py-0 shadow-sm dark:border-white/10 dark:bg-card">
              <CardContent className="flex items-center justify-between gap-4 p-5">
                <div className="flex items-center gap-4">
                  <div className="size-12 animate-pulse rounded-full bg-slate-100 dark:bg-white/[0.06]" />
                  <div className="space-y-2">
                    <div className="h-4 w-28 animate-pulse rounded bg-slate-100 dark:bg-white/[0.06]" />
                    <div className="h-3 w-20 animate-pulse rounded bg-slate-100 dark:bg-white/[0.06]" />
                  </div>
                </div>
                <div className="h-9 w-20 animate-pulse rounded-md bg-slate-100 dark:bg-white/[0.06]" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : isError ? (
        <Card className="rounded-lg border-slate-200 bg-white py-0 shadow-sm dark:border-white/10 dark:bg-card">
          <CardContent className="flex flex-col items-center justify-center gap-3 p-10 text-center">
            <p className="text-base font-semibold text-slate-950 dark:text-white">Followers unavailable</p>
            <p className="max-w-md text-sm text-slate-500 dark:text-slate-400">
              We could not load the follower list right now.
            </p>
            <Button variant="outline" onClick={() => void refetch()}>
              Try again
            </Button>
          </CardContent>
        </Card>
      ) : followers.length === 0 ? (
        <Card className="rounded-lg border-slate-200 bg-white py-0 shadow-sm dark:border-white/10 dark:bg-card">
          <CardContent className="flex flex-col items-center justify-center gap-2 p-10 text-center">
            <Users className="size-8 text-slate-300 dark:text-slate-600" />
            <p className="text-base font-semibold text-slate-950 dark:text-white">No followers yet</p>
            <p className="max-w-md text-sm text-slate-500 dark:text-slate-400">
              Followers will appear here as creators and collaborators follow this brand.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {followers.map((follower) => {
            const following = followOverrides[follower.id] ?? Boolean(follower.isFollowing);
            const isSelf = currentUser?.id === follower.id;
            return (
              <Card key={follower.id} className="rounded-lg border-slate-200 bg-white py-0 shadow-sm dark:border-white/10 dark:bg-card">
                <CardContent className="flex items-center justify-between gap-4 p-5">
                  <div className="flex min-w-0 items-center gap-4">
                    <Avatar className="size-12">
                      <AvatarImage src={follower.avatarUrl ?? undefined} alt={follower.displayName} />
                      <AvatarFallback>{getInitials(follower.displayName)}</AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-slate-950 dark:text-white">{follower.displayName}</p>
                      <p className="mt-1 flex items-center gap-1 text-sm text-slate-500 dark:text-slate-400">
                        <MapPin className="size-3.5" />
                        {follower.country ?? follower.systemRole ?? "Tierloom"}
                      </p>
                    </div>
                  </div>
                  {!isSelf ? (
                    <Button
                      variant={following ? "default" : "outline"}
                      size="sm"
                      className="rounded-md"
                      disabled={isFollowing || isUnfollowing}
                      onClick={() => void handleToggleFollow(follower.id, following)}
                    >
                      {following ? "Following" : "Follow"}
                    </Button>
                  ) : null}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </section>
  );
}

function BrandProfileCampaignCard({ card }: { card: CreatorCampaign }) {
  const router = useRouter();
  const href = `/campaigns/campaign-details/${card.id}`;

  function openCampaign() {
    router.push(href);
  }

  return (
    <div
      role="link"
      tabIndex={0}
      className="cursor-pointer"
      onClick={openCampaign}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          openCampaign();
        }
      }}
    >
      <CampaignSummaryCard
        card={card}
        primaryAction={
          <Button
            asChild
            size="sm"
            className="h-8 rounded-full bg-slate-950 px-3 text-sm font-semibold text-white shadow-sm hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100"
          >
            <Link href={href} onClick={(event) => event.stopPropagation()}>
              View details
              <ArrowRight className="size-4" />
            </Link>
          </Button>
        }
      />
    </div>
  );
}

function CampaignsContent({ apiProfile }: { apiProfile: BrandProfileFull }) {
  const [query, setQuery] = useState("");
  const {
    data: campaignResult,
    isLoading: isCampaignsLoading,
    isError: isCampaignsError,
    refetch: refetchCampaigns,
  } = useSearchCampaignsQuery(
    { page: 1, limit: 48, status: "OPEN", applicationState: "ALL" },
    { refetchOnMountOrArgChange: true },
  );
  const campaigns = (campaignResult?.data ?? [])
    .filter((campaign) => campaign.status === "OPEN" && isCampaignForBrand(campaign, apiProfile))
    .map(fromCampaignRecordToCreatorCampaign);
  const filtered = campaigns.filter((campaign) =>
    [
      campaign.brand,
      campaign.campaignName,
      campaign.campaignNote,
      campaign.campaignType,
      campaign.visibility,
      campaign.niche,
      campaign.influencerLocation,
      campaign.campaignBudget,
    ]
      .join(" ")
      .toLowerCase()
      .includes(query.toLowerCase()),
  );

  return (
    <section>
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-slate-950 dark:text-white">Campaigns</h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Open campaign briefs creators can evaluate.</p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search campaigns..."
            className="h-11 rounded-md border-slate-200 bg-white pl-10 shadow-none dark:border-white/10 dark:bg-white/[0.04]"
          />
        </div>
      </div>

      {isCampaignsLoading && !campaigns.length ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <Card key={index} className="rounded-[1.1rem] border-slate-200 bg-white py-0 shadow-sm dark:border-white/10 dark:bg-card">
              <CardContent className="space-y-4 p-5">
                <div className="h-3 w-20 animate-pulse rounded bg-slate-100 dark:bg-white/[0.06]" />
                <div className="h-5 w-3/4 animate-pulse rounded bg-slate-100 dark:bg-white/[0.06]" />
                <div className="space-y-2">
                  <div className="h-3 w-full animate-pulse rounded bg-slate-100 dark:bg-white/[0.06]" />
                  <div className="h-3 w-5/6 animate-pulse rounded bg-slate-100 dark:bg-white/[0.06]" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : isCampaignsError ? (
        <Card className="rounded-lg border-slate-200 bg-white py-0 shadow-sm dark:border-white/10 dark:bg-card">
          <CardContent className="flex flex-col items-center justify-center gap-3 p-10 text-center">
            <BriefcaseBusiness className="size-8 text-slate-300 dark:text-slate-600" />
            <p className="text-base font-semibold text-slate-950 dark:text-white">Campaigns unavailable</p>
            <p className="max-w-md text-sm text-slate-500 dark:text-slate-400">
              We could not load open campaigns right now.
            </p>
            <Button variant="outline" onClick={() => void refetchCampaigns()}>
              Try again
            </Button>
          </CardContent>
        </Card>
      ) : filtered.length ? (
        <div className="space-y-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((campaign) => (
            <BrandProfileCampaignCard key={campaign.id} card={campaign} />
          ))}
        </div>
      ) : (
        <Card className="rounded-lg border-slate-200 bg-white py-0 shadow-sm dark:border-white/10 dark:bg-card">
          <CardContent className="flex flex-col items-center justify-center gap-2 p-10 text-center">
            <BriefcaseBusiness className="size-8 text-slate-300 dark:text-slate-600" />
            <p className="text-base font-semibold text-slate-950 dark:text-white">No open campaigns yet</p>
            <p className="max-w-md text-sm text-slate-500 dark:text-slate-400">
              Open campaigns from this brand profile will appear here.
            </p>
          </CardContent>
        </Card>
      )}
    </section>
  );
}

function GalleryContent({
  isOwner,
  apiProfile,
  brandId,
}: {
  isOwner: boolean;
  apiProfile: BrandProfileFull | undefined;
  brandId?: string;
}) {
  const [active, setActive] = useState("all");
  const [uploadOpen, setUploadOpen] = useState(false);
  const publicBrandId = brandId ?? apiProfile?.id;

  const {
    data: ownerItems,
    isLoading: ownerItemsLoading,
    isError: ownerItemsError,
    refetch: refetchGallery,
  } = useListGalleryItemsQuery(undefined, {
    skip: !isOwner,
  });
  const {
    data: ownerCategories,
    isLoading: ownerCategoriesLoading,
    isError: ownerCategoriesError,
    refetch: refetchCategories,
  } = useListGalleryCategoriesQuery(undefined, {
    skip: !isOwner,
  });
  const {
    data: publicItems,
    isLoading: publicItemsLoading,
    isError: publicItemsError,
  } = useListPublicGalleryItemsQuery(
    { brandId: publicBrandId ?? "" },
    { skip: isOwner || !publicBrandId },
  );
  const {
    data: publicCategories,
    isLoading: publicCategoriesLoading,
    isError: publicCategoriesError,
  } = useListPublicGalleryCategoriesQuery(publicBrandId ?? "", {
    skip: isOwner || !publicBrandId,
  });

  const resolvedItems = useMemo<BrandGalleryItem[]>(
    () => (isOwner ? ownerItems : publicItems) ?? apiProfile?.galleryItems ?? [],
    [apiProfile?.galleryItems, isOwner, ownerItems, publicItems],
  );
  const resolvedCategories = useMemo<BrandGalleryCategory[]>(
    () => (isOwner ? ownerCategories : publicCategories) ?? apiProfile?.galleryCategories ?? [],
    [apiProfile?.galleryCategories, isOwner, ownerCategories, publicCategories],
  );
  const isGalleryLoading = isOwner
    ? ownerItemsLoading || ownerCategoriesLoading
    : publicItemsLoading || publicCategoriesLoading;
  const isGalleryError = isOwner
    ? ownerItemsError || ownerCategoriesError
    : publicItemsError || publicCategoriesError;
  const categoryFilters = useMemo(
    () => [{ id: "all", name: "All" }, ...resolvedCategories.map((category) => ({ id: category.id, name: category.name }))],
    [resolvedCategories],
  );

  const filteredItems = useMemo(() => {
    if (active === "all") return resolvedItems;
    return resolvedItems.filter((item) => item.categoryId === active);
  }, [active, resolvedItems]);

  return (
    <section>
      <div className="mb-7 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-slate-950 dark:text-white">Gallery</h2>
          <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-500 dark:text-slate-400">
            Image and video shelves for products, collections, campaign moodboards, and brand proof.
          </p>
        </div>
        {isOwner && (
          <Button
            variant="outline"
            className="w-fit rounded-md border-slate-200 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-100 dark:hover:bg-white/[0.08]"
            onClick={() => setUploadOpen(true)}
          >
            <Images className="size-4" />
            Upload media
            <ChevronDown className="size-4" />
          </Button>
        )}
      </div>

      <div className="mb-6 flex gap-2 overflow-x-auto pb-1">
        {categoryFilters.map((category) => (
          <Button
            key={category.id}
            variant={active === category.id ? "default" : "outline"}
            onClick={() => setActive(category.id)}
            className={cn(
              "shrink-0 rounded-md",
              active === category.id
                ? "bg-slate-950 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100"
                : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300 dark:hover:bg-white/[0.08]",
            )}
          >
            {category.name.toLowerCase().includes("seller") ? <ShoppingBag className="size-4" /> : null}
            {category.name}
          </Button>
        ))}
      </div>

      {isGalleryLoading ? (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="aspect-[1.04] animate-pulse rounded-lg bg-slate-100 dark:bg-white/[0.06]" />
          ))}
        </div>
      ) : isGalleryError ? (
        <Card className="rounded-lg border-slate-200 bg-white py-0 shadow-sm dark:border-white/10 dark:bg-card">
          <CardContent className="flex flex-col items-center justify-center gap-3 p-10 text-center">
            <p className="text-base font-semibold text-slate-950 dark:text-white">Gallery unavailable</p>
            <p className="max-w-md text-sm text-slate-500 dark:text-slate-400">
              We could not load gallery media right now.
            </p>
            {isOwner ? (
              <Button
                variant="outline"
                onClick={() => {
                  void refetchGallery();
                  void refetchCategories();
                }}
              >
                Try again
              </Button>
            ) : null}
          </CardContent>
        </Card>
      ) : filteredItems.length === 0 ? (
        <Card className="rounded-lg border-slate-200 bg-white py-0 shadow-sm dark:border-white/10 dark:bg-card">
          <CardContent className="flex flex-col items-center justify-center gap-3 p-10 text-center">
            <Images className="size-8 text-slate-300 dark:text-slate-600" />
            <p className="text-base font-semibold text-slate-950 dark:text-white">No gallery media yet</p>
            <p className="max-w-md text-sm text-slate-500 dark:text-slate-400">
              {isOwner
                ? "Upload images or videos to build your brand gallery."
                : "This brand has not published gallery media yet."}
            </p>
            {isOwner ? (
              <Button onClick={() => setUploadOpen(true)}>
                <Images className="size-4" />
                Upload media
              </Button>
            ) : null}
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {filteredItems.map((item) => {
            const title = item.title;
            const src = item.thumbnailUrl ?? item.mediaUrl;
            const isVideo = item.mediaType === "VIDEO";
            const statLabel = item.category?.name ?? "Gallery";
            const dateLabel = new Date(item.createdAt).toLocaleDateString("en-GB", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            });

            return (
              <article key={item.id} className="group relative aspect-[1.04] overflow-hidden rounded-lg bg-slate-900 shadow-sm">
                <img src={src} alt={title} className="size-full object-cover transition duration-500 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/18 to-transparent" />
                <Button variant="ghost" size="icon-sm" className="absolute right-4 top-4 text-white hover:bg-white/15 hover:text-white">
                  <MoreVertical className="size-4" />
                </Button>
                {isVideo ? (
                  <span className="absolute left-4 top-4 flex items-center gap-1 rounded-md bg-white/16 px-2.5 py-1 text-sm font-semibold text-white backdrop-blur">
                    <PlayCircle className="size-3.5" />
                    Video
                  </span>
                ) : null}
                <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                  <Badge className="mb-3 rounded-md bg-white/14 text-white backdrop-blur">
                    {statLabel}
                  </Badge>
                  <h3 className="line-clamp-1 text-base font-semibold">{title}</h3>
                  <p className="mt-1 text-sm text-white/66">{dateLabel}</p>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Gallery upload modal */}
      {isOwner && (
        <GalleryUploadModal
          open={uploadOpen}
          onOpenChange={setUploadOpen}
          onUploaded={() => {
            void refetchGallery();
            void refetchCategories();
          }}
        />
      )}
    </section>
  );
}

export function BrandProfileShowcase({
  isOwner = false,
  brandId,
  username,
  viewedProfile,
}: {
  isOwner?: boolean;
  brandId?: string;
  username?: string;
  viewedProfile?: ProfileApiResponse;
}) {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <ProfileShell
        isOwner={isOwner}
        brandId={brandId}
        username={username}
        viewedProfile={viewedProfile}
      />
    </div>
  );
}
