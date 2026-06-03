"use client";

import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { MessageSquare, Send } from "lucide-react";
import { toast } from "sonner";

import { ApiError, fetchCurrentUser, updateCurrentUser } from "@/features/auth/api";
import type { CurrentUser } from "@/features/auth/types";
import { isUserPremium } from "@/features/auth/utils";
import { creatorProfileApi } from "@/features/profile-new/api";
import type { CreatorProfileFull } from "@/features/profile-new/api/creator-profile.api";
import { buildInboxRecipientHref } from "@/features/profile/profile-routing";
import {
  mapCreatorProfileToProfileNewData,
  toCreatorCareerPayload,
  toCreatorCertificationPayload,
  toCreatorContextPayload,
  toCreatorEducationPayload,
  toCreatorHeroPayload,
  toCreatorPortfolioPayload,
  toCreatorServicePackagePayload,
  toWorkHighlightPayload,
} from "@/features/profile-new/data-mappers";
import { syncById } from "@/features/profile-new/sync";
import {
  type CareerEntry,
  type CredentialEntry,
  type PortfolioEntry,
  type ProfileNewData,
  type ProofItem,
  type ServicePackageEntry,
  type SkillEntry,
} from "@/features/profile-new/types";
import {
  WORK_HIGHLIGHT_COVER_IMAGE_MAX_MB,
  WORK_HIGHLIGHT_COVER_IMAGE_MAX_BYTES,
  WORK_HIGHLIGHT_COVER_IMAGE_TYPES,
} from "@/features/profile-new/upload-constraints";
import { getUnifiedProfile } from "@/features/profile-unified/api";
import type { ProfileApiResponse, ProfileUser } from "@/features/profile-unified/types";
import { UserApi } from "@/redux/features/auth/authApi";
import {
  useFollowUserMutation,
  useUnfollowUserMutation,
} from "@/redux/features/social/socialApi";
import { useAppDispatch } from "@/redux/hooks";

import { ActivitySection } from "./activity-section";
import { CareerArc } from "./career-arc";
import { ContextRail } from "./context-rail";
import { CreatorServicesRates } from "./creator-services-rates";
import {
  CreatorAchievementsSection,
  CreatorToolkitSection,
} from "./creator-toolkit-achievements";
import { EducationCertifications } from "./education-certifications";
import { FeaturedProofRack } from "./featured-proof-rack";
import { HeroIdentityCanvas } from "./hero-identity-canvas";
import { PortfolioGallery } from "./portfolio-gallery";
import { ProfileEditModal } from "./profile-edit-modal";
import { SessionPayload } from "@/lib/session-verify";

type GatewayState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | {
    status: "ready";
    data: ProfileNewData;
    profileUser: CurrentUser;
    freshUser: CurrentUser | null;
    errorMessage: string | null;
    isSaving: boolean;
  };

type CreatorProfileGatewayProps = {
  session: SessionPayload;
  user: CurrentUser;
  username?: string;
  viewOnly?: boolean;
  viewedProfile?: ProfileApiResponse;
};

function getErrorMessage(error: unknown) {
  if (error instanceof ApiError || error instanceof Error) {
    return error.message;
  }

  return "We could not save your profile changes right now.";
}

function normalizeFullName(value: string) {
  return value.trim().replace(/\s+/g, " ");
}

function splitFullName(value: string) {
  const parts = normalizeFullName(value).split(" ").filter(Boolean);

  return {
    firstName: parts.slice(0, -1).join(" "),
    lastName: parts.at(-1) ?? "",
  };
}

function createReadonlyCurrentUser(profileUser: ProfileUser): CurrentUser {
  return {
    id: profileUser.id,
    email: "",
    username: profileUser.username,
    firstName: profileUser.firstName,
    lastName: profileUser.lastName,
    avatarUrl: profileUser.avatarUrl,
    coverImageUrl: profileUser.coverImageUrl ?? null,
    systemRole: profileUser.systemRole,
    creatorProfile: null,
    brandProfile: null,
    agencyProfile: null,
    ownedWorkspaces: [],
    subscription: profileUser.subscription ?? null,
  };
}

function mapTrackedCreatorProfile(response: ProfileApiResponse) {
  if (response.profileType !== "CREATOR" || !response.profile) {
    throw new Error("This creator profile is not available publicly yet.");
  }

  const profileUser = createReadonlyCurrentUser(response.user);
  const profile = {
    ...(response.profile as unknown as CreatorProfileFull),
    avatarUrl: response.user.avatarUrl,
  };

  return {
    data: mapCreatorProfileToProfileNewData(profile, profileUser),
    profileUser,
    isFollowing: response.viewerContext.isFollowing,
  };
}

type HireCardProps = {
  firstName: string;
  rateMin: string;
  rateMax: string;
  currency: string;
  availability: ProfileNewData["hero"]["availability"];
  availabilityNote: string;
  messageHref?: string;
  offerHref?: string;
};

function HireCard({
  firstName,
  rateMin,
  rateMax,
  currency,
  availability,
  availabilityNote,
  messageHref = "#",
  offerHref = "#",
}: HireCardProps) {
  const isAvailable = availability === "open";
  const currencySymbol = currency === "INR" ? "₹" : currency === "USD" ? "$" : currency;

  const rateLabel =
    rateMin && rateMax
      ? `${currencySymbol}${rateMin} – ${currencySymbol}${rateMax}`
      : rateMin
        ? `From ${currencySymbol}${rateMin}`
        : "Rate on request";

  const eyebrow = isAvailable
    ? "Available for work"
    : availability === "selective"
      ? "Selective availability"
      : "Currently unavailable";

  return (
    <div
      className="relative overflow-hidden rounded-2xl p-5 text-white shadow-lg"
      style={{
        background:
          "linear-gradient(135deg, oklch(0.523 0.128 223), oklch(0.46 0.13 223) 60%, oklch(0.4 0.13 230))",
      }}
    >
      <div className="pointer-events-none absolute -right-10 -top-10 size-44 rounded-full bg-white/[0.07]" />

      <p className="text-sm font-bold uppercase tracking-widest opacity-75">{eyebrow}</p>
      <h3 className="font-heading mt-1.5 text-xl font-semibold leading-tight">
        Hire {firstName}
      </h3>
      {availabilityNote && (
        <p className="mt-1 text-sm opacity-90">
          <strong className="font-bold">{availabilityNote}</strong>
        </p>
      )}

      <div className="relative z-10 mt-4 space-y-0 divide-y divide-white/15">
        <div className="flex items-center justify-between py-2.5 text-sm">
          <span className="opacity-75">Rate range</span>
          <span className="font-bold tabular-nums">{rateLabel}</span>
        </div>
        <div className="flex items-center justify-between py-2.5 text-sm">
          <span className="opacity-75">Earliest start</span>
          <span className="font-bold">This week</span>
        </div>
        <div className="flex items-center justify-between py-2.5 text-sm">
          <span className="opacity-75">Booked through</span>
          <span className="font-bold">3 weeks</span>
        </div>
      </div>

      <div className="relative z-10 mt-4 flex flex-col gap-2.5">
        <Link
          href={offerHref}
          className="flex h-11 items-center justify-center gap-2 rounded-xl bg-white font-bold text-[oklch(0.4_0.13_230)] transition hover:bg-slate-100"
        >
          <Send className="size-4" />
          Send an offer
        </Link>
        <Link
          href={messageHref}
          className="flex h-11 items-center justify-center gap-2 rounded-xl border border-white/45 font-semibold text-white transition hover:bg-white/10"
        >
          <MessageSquare className="size-4" />
          Message first
        </Link>
      </div>
    </div>
  );
}

export function CreatorProfileGateway({
  session,
  user,
  username,
  viewOnly = false,
  viewedProfile,
}: CreatorProfileGatewayProps) {
  const [state, setState] = useState<GatewayState>({ status: "loading" });
  const [isProfileFollowing, setIsProfileFollowing] = useState(false);
  const [isProfileFollowPending, setIsProfileFollowPending] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const searchParams = useSearchParams();
  const dispatch = useAppDispatch();
  const [followUser] = useFollowUserMutation();
  const [unfollowUser] = useUnfollowUserMutation();
  const accessToken = session.accessToken ?? "";

  // Auto-open edit modal when redirected from settings with ?editProfile=true
  useEffect(() => {
    if (searchParams.get("editProfile") === "true" && !viewOnly && state.status === "ready") {
      setIsEditModalOpen(true);
    }
  }, [searchParams, viewOnly, state.status]);

  const loadProfile = useCallback(async () => {
    if (viewOnly && username) {
      return mapTrackedCreatorProfile(
        viewedProfile ?? (await getUnifiedProfile(accessToken, username)),
      );
    }

    const [freshUser, toolkit, achievements, services] = await Promise.all([
      fetchCurrentUser(accessToken),
      creatorProfileApi.getCreatorToolkit(accessToken),
      creatorProfileApi.listCreatorAchievements(accessToken),
      creatorProfileApi.listServicePackages(accessToken),
    ]);
    const profileUser = freshUser.username ? freshUser : user;
    const profile = profileUser.creatorProfile;

    if (!profile) {
      throw new Error("No creator profile found on this account.");
    }

    return {
      data: mapCreatorProfileToProfileNewData(profile as unknown as CreatorProfileFull, profileUser, {
        skills: toolkit.skills,
        achievements,
        services,
      }),
      profileUser,
      freshUser,
      isFollowing: false,
    };
  }, [accessToken, user, username, viewOnly, viewedProfile]);

  useEffect(() => {
    let active = true;

    async function bootstrap() {
      try {
        const result = await loadProfile();

        if (active) {
          setIsProfileFollowing(result.isFollowing);
          setState({
            status: "ready",
            data: result.data,
            profileUser: result.profileUser,
            freshUser: ("freshUser" in result ? result.freshUser as CurrentUser : null),
            errorMessage: null,
            isSaving: false,
          });
        }
      } catch (error) {
        if (active) {
          setState({ status: "error", message: getErrorMessage(error) });
        }
      }
    }

    void bootstrap();

    return () => {
      active = false;
    };
  }, [loadProfile]);

  async function reloadProfile() {
    return loadProfile();
  }

  async function commit(change: () => Promise<void>) {
    if (viewOnly || state.status !== "ready" || state.isSaving) {
      return;
    }

    setState((current) => (current.status === "ready" ? { ...current, isSaving: true, errorMessage: null } : current));

    try {
      await change();
      const result = await reloadProfile();
      setIsProfileFollowing(result.isFollowing);
      setState({
        status: "ready",
        data: result.data,
        profileUser: result.profileUser,
        freshUser: ("freshUser" in result ? result.freshUser as CurrentUser : null),
        errorMessage: null,
        isSaving: false,
      });
      dispatch(UserApi.util.invalidateTags(["CurrentUser"]));
    } catch (error) {
      setState((current) =>
        current.status === "ready"
          ? {
            ...current,
            isSaving: false,
            errorMessage: getErrorMessage(error),
          }
          : current,
      );
    }
  }

  function handleHeroSave(nextHero: ProfileNewData["hero"]) {
    if (state.status !== "ready") {
      return;
    }

    const previousFullName = state.data.hero.fullName;

    void commit(async () => {
      if (normalizeFullName(nextHero.fullName) !== normalizeFullName(previousFullName)) {
        await updateCurrentUser(accessToken, splitFullName(nextHero.fullName));
      }

      await creatorProfileApi.updateCreatorHero(accessToken, toCreatorHeroPayload(nextHero));
    });
  }

  async function handleProfileFollowToggle() {
    if (state.status !== "ready" || isOwner || isProfileFollowPending) {
      return;
    }

    const targetUserId = state.profileUser.id;
    const previous = isProfileFollowing;
    const next = !previous;

    setIsProfileFollowing(next);
    setIsProfileFollowPending(true);

    try {
      const result = next
        ? await followUser(targetUserId).unwrap()
        : await unfollowUser(targetUserId).unwrap();

      setIsProfileFollowing(result.isFollowing);
    } catch {
      setIsProfileFollowing(previous);
      toast.error("Follow failed", {
        description: "Please try again later.",
      });
    } finally {
      setIsProfileFollowPending(false);
    }
  }

  function handleHeroImageUpload(field: "coverUrl" | "avatarUrl", file: File) {
    if (state.status !== "ready") {
      return Promise.resolve();
    }

    const nextHero = { ...state.data.hero };

    return commit(async () => {
      const imageUrl = await creatorProfileApi.uploadCreatorProfileImage(accessToken, file);

      await creatorProfileApi.updateCreatorHero(
        accessToken,
        toCreatorHeroPayload({ ...nextHero, [field]: imageUrl }),
      );
    });
  }

  async function handleProofCoverUpload(file: File) {
    if (viewOnly || state.status !== "ready" || state.isSaving) {
      throw new Error("Image upload is unavailable right now.");
    }

    return creatorProfileApi.uploadCreatorProfileImage(
      accessToken,
      file,
      {
        allowedContentTypes: WORK_HIGHLIGHT_COVER_IMAGE_TYPES,
        fallbackFileName: "work-highlight-cover.jpg",
        invalidTypeMessage:
          "Choose a PNG, JPG, GIF, WebP, or AVIF image for the cover.",
        maxBytes: WORK_HIGHLIGHT_COVER_IMAGE_MAX_BYTES,
        tooLargeMessage: `Cover image must be ${WORK_HIGHLIGHT_COVER_IMAGE_MAX_MB} MB or smaller.`,
      },
    );
  }

  function handleContextSave(nextContext: ProfileNewData["context"]) {
    void commit(async () => {
      await creatorProfileApi.updateCreatorContext(accessToken, toCreatorContextPayload(nextContext));
    });
  }

  function handleToolkitSave(nextSkills: SkillEntry[]) {
    void commit(async () => {
      await creatorProfileApi.updateCreatorToolkit(accessToken, {
        skills: nextSkills.map((skill) => skill.name),
      });
    });
  }

  function handleServicesSave(nextServices: ServicePackageEntry[]) {
    if (state.status !== "ready") {
      return;
    }

    const previousServices = state.data.services;
    void commit(async () => {
      await syncById({
        previous: previousServices,
        next: nextServices,
        create: async (item, index) => {
          await creatorProfileApi.createServicePackage(
            accessToken,
            toCreatorServicePackagePayload(item, index),
          );
        },
        update: async (previousItem, item, index) => {
          await creatorProfileApi.updateServicePackage(
            accessToken,
            previousItem.id,
            toCreatorServicePackagePayload(item, index),
          );
        },
        remove: async (item) => {
          await creatorProfileApi.deleteServicePackage(accessToken, item.id);
        },
      });
    });
  }

  function handleProofSave(nextItems: ProofItem[]) {
    if (state.status !== "ready") {
      return;
    }

    const previousItems = state.data.proofItems;
    void commit(async () => {
      await syncById({
        previous: previousItems,
        next: nextItems,
        create: async (item, index) => {
          await creatorProfileApi.createWorkHighlight(accessToken, toWorkHighlightPayload(item, index));
        },
        update: async (previousItem, item, index) => {
          await creatorProfileApi.updateWorkHighlight(
            accessToken,
            previousItem.id,
            toWorkHighlightPayload(item, index),
          );
        },
        remove: async (item) => {
          await creatorProfileApi.deleteWorkHighlight(accessToken, item.id);
        },
      });
    });
  }

  function handlePortfolioSave(nextItems: PortfolioEntry[]) {
    if (state.status !== "ready") {
      return;
    }

    const previousItems = state.data.portfolioItems;
    void commit(async () => {
      const profile = await creatorProfileApi.getCreatorProfile(accessToken);

      await syncById({
        previous: previousItems,
        next: nextItems,
        create: async (item) => {
          await creatorProfileApi.createPortfolioItem(accessToken, toCreatorPortfolioPayload(item));
        },
        update: async (previousItem, item) => {
          const existing = profile.portfolioItems.find((portfolioItem) => portfolioItem.id === previousItem.id);

          await creatorProfileApi.updatePortfolioItem(
            accessToken,
            previousItem.id,
            toCreatorPortfolioPayload(item, existing),
          );
        },
        remove: async (item) => {
          await creatorProfileApi.deletePortfolioItem(accessToken, item.id);
        },
      });
    });
  }

  function handleCareerSave(nextEntries: CareerEntry[]) {
    if (state.status !== "ready") {
      return;
    }

    const previousEntries = state.data.careerEntries;
    void commit(async () => {
      await syncById({
        previous: previousEntries,
        next: nextEntries,
        create: async (item) => {
          await creatorProfileApi.createCareerEntry(accessToken, toCreatorCareerPayload(item));
        },
        update: async (previousItem, item) => {
          await creatorProfileApi.updateCareerEntry(accessToken, previousItem.id, toCreatorCareerPayload(item));
        },
        remove: async (item) => {
          await creatorProfileApi.deleteCareerEntry(accessToken, item.id);
        },
      });
    });
  }

  function handleCredentialsSave(nextEntries: CredentialEntry[]) {
    if (state.status !== "ready") {
      return;
    }

    const previousEducation = state.data.credentials.filter((item) => item.type === "education");
    const nextEducation = nextEntries.filter((item) => item.type === "education");
    const previousCertification = state.data.credentials.filter((item) => item.type === "certification");
    const nextCertification = nextEntries.filter((item) => item.type === "certification");

    void commit(async () => {
      await syncById({
        previous: previousEducation,
        next: nextEducation,
        create: async (item) => {
          await creatorProfileApi.createEducationEntry(accessToken, toCreatorEducationPayload(item));
        },
        update: async (previousItem, item) => {
          await creatorProfileApi.updateEducationEntry(
            accessToken,
            previousItem.id,
            toCreatorEducationPayload(item),
          );
        },
        remove: async (item) => {
          await creatorProfileApi.deleteEducationEntry(accessToken, item.id);
        },
      });

      await syncById({
        previous: previousCertification,
        next: nextCertification,
        create: async (item) => {
          await creatorProfileApi.createCertification(accessToken, toCreatorCertificationPayload(item));
        },
        update: async (previousItem, item) => {
          await creatorProfileApi.updateCertification(
            accessToken,
            previousItem.id,
            toCreatorCertificationPayload(item),
          );
        },
        remove: async (item) => {
          await creatorProfileApi.deleteCertification(accessToken, item.id);
        },
      });
    });
  }

  if (state.status === "loading") {
    return (
      <div className="app-shell flex min-h-screen items-center justify-center">
        <div className="app-shell-overlay" />
        <div className="size-8 animate-spin rounded-full border-2 border-cyan-500 border-t-transparent" />
      </div>
    );
  }

  if (state.status === "error") {
    return (
      <div className="app-shell flex min-h-screen items-center justify-center px-4">
        <div className="app-shell-overlay" />
        <div className="relative max-w-md rounded-[2rem] border border-rose-200 bg-white/95 p-6 text-center shadow-xl">
          <h1 className="font-heading text-2xl font-semibold text-slate-900">Creator profile unavailable</h1>
          <p className="mt-2 text-sm text-slate-600">{state.message}</p>
        </div>
      </div>
    );
  }

  const { data, errorMessage, isSaving, profileUser } = state;
  const isOwner = !viewOnly;
  const firstName = data.hero.fullName.trim().split(" ")[0] ?? profileUser.firstName ?? "Creator";
  const messageHref = isOwner ? undefined : buildInboxRecipientHref(profileUser.username, profileUser.id);
  const offerHref = isOwner ? undefined : buildInboxRecipientHref(profileUser.username, profileUser.id);

  return (
    <div className="app-shell min-h-screen pb-20 text-slate-900">
      <div className="app-shell-overlay pointer-events-none" />
      <div className="app-shell-grid pointer-events-none" />

      <main className="relative mx-auto mt-6 max-w-7xl px-4 sm:px-6 lg:px-8">
        {errorMessage ? (
          <div className="mb-6 rounded-2xl border border-rose-200 bg-rose-50/90 px-4 py-3 text-sm text-rose-700">
            {errorMessage}
          </div>
        ) : null}
        {isSaving ? (
          <div className="mb-6 rounded-2xl border border-cyan-200 bg-cyan-50/90 px-4 py-3 text-sm text-cyan-700">
            Saving your latest profile changes...
          </div>
        ) : null}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="flex flex-col gap-4 lg:col-span-8">
            <HeroIdentityCanvas
              data={data.hero}
              isOwner={isOwner}
              isPremium={isOwner ? isUserPremium(state.freshUser ?? user) : isUserPremium(state.profileUser)}
              messageHref={messageHref}
              isFollowing={isProfileFollowing}
              isFollowPending={isProfileFollowPending}
              onToggleFollow={isOwner ? undefined : handleProfileFollowToggle}
              onEditClick={() => setIsEditModalOpen(true)}
              onImageUpload={handleHeroImageUpload}
            />
            {isOwner && (
              <ProfileEditModal
                data={data.hero}
                open={isEditModalOpen}
                onOpenChange={setIsEditModalOpen}
                onSave={handleHeroSave}
              />
            )}
            <ActivitySection
              username={profileUser.username}
              displayName={data.hero.fullName}
              showPostAction={isOwner}
            />
            <CreatorServicesRates
              services={data.services}
              isOwner={isOwner}
              messageHref={messageHref}
              onSave={handleServicesSave}
            />
            <FeaturedProofRack
              items={data.proofItems}
              isOwner={isOwner}
              onSave={handleProofSave}
              onCoverUpload={handleProofCoverUpload}
            />
            {/* <PortfolioGallery items={data.portfolioItems} isOwner={isOwner} username={profileUser.username} onSave={handlePortfolioSave} /> */}
            <CareerArc entries={data.careerEntries} isOwner={isOwner} onSave={handleCareerSave} />
            <EducationCertifications entries={data.credentials} isOwner={isOwner} onSave={handleCredentialsSave} />
          </div>

          <div className="flex flex-col gap-6 lg:col-span-4">
            <div className="flex flex-col gap-6">
              {!isOwner && (
                <HireCard
                  firstName={firstName}
                  rateMin={data.context.rateMin}
                  rateMax={data.context.rateMax}
                  currency={data.context.currency}
                  availability={data.hero.availability}
                  availabilityNote={data.hero.availabilityNote}
                  messageHref={messageHref}
                  offerHref={offerHref}
                />
              )}
              <CreatorToolkitSection
                skills={data.skills}
                isOwner={isOwner}
                onSave={handleToolkitSave}
              />
              <CreatorAchievementsSection
                achievements={data.achievements}
                isOwner={isOwner}
              />
              <ContextRail
                data={data.context}
                isOwner={isOwner}
                username={profileUser.username}
                onSave={handleContextSave}
              />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
