"use client";

import { useEffect, useState } from "react";

import { ApiError } from "@/features/auth/api";
import type { CurrentUser } from "@/features/auth/types";
import { creatorProfileApi } from "@/features/profile-new/api";
import type { CreatorProfileFull } from "@/features/profile-new/api/creator-profile.api";
import { mapCreatorProfileToProfileNewData } from "@/features/profile-new/data-mappers";
import type {
  CareerEntry,
  CredentialEntry,
  PortfolioEntry,
  ProfileNewData,
  ProofItem,
} from "@/features/profile-new/types";
import { buildInboxRecipientHref } from "@/features/profile/profile-routing";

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

type PublicCreatorProfilePageProps = {
  username: string;
};

type PublicState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; data: ProfileNewData; username: string; userId: string };

function createReadonlyCurrentUser(
  user: Awaited<ReturnType<typeof creatorProfileApi.getPublicCreatorProfile>>,
): CurrentUser {
  return {
    id: user.id,
    email: "",
    username: user.username,
    firstName: user.firstName,
    lastName: user.lastName,
    avatarUrl: user.avatarUrl,
    systemRole: "CREATOR",
    creatorProfile: null,
    brandProfile: null,
    agencyProfile: null,
    ownedWorkspaces: [],
  };
}

function mapPublicCreatorProfile(
  user: Awaited<ReturnType<typeof creatorProfileApi.getPublicCreatorProfile>>,
) {
  if (user.systemRole !== "CREATOR" || !user.creatorProfile) {
    return null;
  }

  const profileWithAvatar = {
    ...user.creatorProfile,
    avatarUrl: user.avatarUrl,
  } satisfies CreatorProfileFull & { avatarUrl?: string | null };

  return mapCreatorProfileToProfileNewData(
    profileWithAvatar,
    createReadonlyCurrentUser(user),
  );
}


const noopContextSave: (data: ProfileNewData["context"]) => void = () => {};
const noopProofSave: (items: ProofItem[]) => void = () => {};
const noopPortfolioSave: (items: PortfolioEntry[]) => void = () => {};
const noopCareerSave: (entries: CareerEntry[]) => void = () => {};
const noopCredentialsSave: (entries: CredentialEntry[]) => void = () => {};

export function PublicCreatorProfilePage({
  username,
}: PublicCreatorProfilePageProps) {
  const [state, setState] = useState<PublicState>({ status: "loading" });

  useEffect(() => {
    let active = true;

    async function bootstrap() {
      setState({ status: "loading" });

      try {
        const user = await creatorProfileApi.getPublicCreatorProfile(username);
        const data = mapPublicCreatorProfile(user);

        if (!active) {
          return;
        }

        if (!data) {
          setState({
            status: "error",
            message: "This creator profile is not available publicly yet.",
          });
          return;
        }

        setState({
          status: "ready",
          data,
          username: user.username,
          userId: user.id,
        });
      } catch (error) {
        if (!active) {
          return;
        }

        setState({
          status: "error",
          message:
            error instanceof ApiError || error instanceof Error
              ? error.message
              : "We could not load this public profile right now.",
        });
      }
    }

    void bootstrap();

    return () => {
      active = false;
    };
  }, [username]);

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
          <h1 className="font-heading text-2xl font-semibold text-slate-900">
            Creator profile unavailable
          </h1>
          <p className="mt-2 text-sm text-slate-600">{state.message}</p>
        </div>
      </div>
    );
  }

  const { data } = state;

  return (
    <div className="app-shell profile-new-surface min-h-screen pb-20 text-slate-900">
      <div className="app-shell-overlay pointer-events-none" />
      <div className="app-shell-grid pointer-events-none" />

      <main className="relative mx-auto mt-6 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="profile-stack flex flex-col gap-4 lg:col-span-8">
            <HeroIdentityCanvas
              data={data.hero}
              isOwner={false}
              messageHref={buildInboxRecipientHref(state.username, state.userId)}
            />
            <ActivitySection
              username={state.username}
              displayName={data.hero.fullName}
              showPostAction={false}
            />
            <CreatorServicesRates
              services={data.services}
              isOwner={false}
              messageHref={buildInboxRecipientHref(state.username, state.userId)}
            />
            <FeaturedProofRack
              items={data.proofItems}
              isOwner={false}
              onSave={noopProofSave}
            />
            <PortfolioGallery
              items={data.portfolioItems}
              isOwner={false}
              onSave={noopPortfolioSave}
            />
            <CareerArc
              entries={data.careerEntries}
              isOwner={false}
              onSave={noopCareerSave}
            />
            <EducationCertifications
              entries={data.credentials}
              isOwner={false}
              onSave={noopCredentialsSave}
            />
          </div>

          <div className="flex flex-col gap-6 lg:col-span-4">
            <div className="profile-rail flex flex-col gap-6">
              <CreatorToolkitSection
                skills={data.skills}
                isOwner={false}
              />
              <CreatorAchievementsSection
                achievements={data.achievements}
                isOwner={false}
              />
              <ContextRail
                data={data.context}
                isOwner={false}
                username={state.username}
                onSave={noopContextSave}
              />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
