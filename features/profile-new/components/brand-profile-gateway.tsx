"use client";

import { useEffect, useState } from "react";

import { ApiError } from "@/features/auth/api";
import type { AuthSession } from "@/features/auth/types";
import { brandProfileApi } from "@/features/profile-new/api";
import {
  mapBrandProfileToProfileNewData,
  toBrandCampaignPayload,
  toBrandContextPayload,
  toBrandHeroPayload,
  toBrandSocialLinkPayload,
} from "@/features/profile-new/data-mappers";
import { syncById } from "@/features/profile-new/sync";
import type { BrandProfileData } from "@/features/profile-new/brand-types";
import { UserApi } from "@/redux/features/auth/authApi";
import { useAppDispatch } from "@/redux/hooks";

import { BrandContextRail } from "./brand-context-rail";
import { BrandSocialPresence } from "./brand-social-presence";
import { CampaignTrackRecord } from "./campaign-track-record";
import { CreatorFitPanel } from "./creator-fit-panel";
import { HeroBrandCanvas } from "./hero-brand-canvas";

type GatewayState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; data: BrandProfileData; errorMessage: string | null; isSaving: boolean };

type BrandProfileGatewayProps = {
  session: AuthSession;
};

function getErrorMessage(error: unknown) {
  if (error instanceof ApiError || error instanceof Error) {
    return error.message;
  }

  return "We could not save your brand profile changes right now.";
}

export function BrandProfileGateway({
  session,
}: BrandProfileGatewayProps) {
  const [state, setState] = useState<GatewayState>({ status: "loading" });
  const dispatch = useAppDispatch();

  useEffect(() => {
    let active = true;

    async function bootstrap() {
      try {
        const profile = await brandProfileApi.getBrandProfile(session.accessToken);
        if (active) {
          setState({
            status: "ready",
            data: mapBrandProfileToProfileNewData(profile),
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
  }, [session.accessToken]);

  async function reloadProfile() {
    const profile = await brandProfileApi.getBrandProfile(session.accessToken);
    return mapBrandProfileToProfileNewData(profile);
  }

  async function commit(change: () => Promise<void>) {
    if (state.status !== "ready" || state.isSaving) {
      return;
    }

    setState((current) =>
      current.status === "ready"
        ? { ...current, isSaving: true, errorMessage: null }
        : current,
    );

    try {
      await change();
      const data = await reloadProfile();
      setState({
        status: "ready",
        data,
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

  function handleHeroSave(nextHero: BrandProfileData["hero"]) {
    void commit(async () => {
      await brandProfileApi.updateBrandHero(
        session.accessToken,
        toBrandHeroPayload(nextHero),
      );
    });
  }

  function handleContextSave(nextContext: BrandProfileData["context"]) {
    void commit(async () => {
      await brandProfileApi.updateBrandContext(
        session.accessToken,
        toBrandContextPayload(nextContext),
      );
    });
  }

  function handleCampaignSave(nextCampaigns: BrandProfileData["campaigns"]) {
    if (state.status !== "ready") {
      return;
    }

    const previousCampaigns = state.data.campaigns;
    void commit(async () => {
      await syncById({
        previous: previousCampaigns,
        next: nextCampaigns,
        create: async (item, index) => {
          await brandProfileApi.createBrandCampaign(
            session.accessToken,
            toBrandCampaignPayload(item, index),
          );
        },
        update: async (previousItem, item, index) => {
          await brandProfileApi.updateBrandCampaign(
            session.accessToken,
            previousItem.id,
            toBrandCampaignPayload(item, index),
          );
        },
        remove: async (item) => {
          await brandProfileApi.deleteBrandCampaign(session.accessToken, item.id);
        },
      });
    });
  }

  function handleSocialLinksSave(nextLinks: BrandProfileData["socialLinks"]) {
    if (state.status !== "ready") {
      return;
    }

    const previousLinks = state.data.socialLinks;
    void commit(async () => {
      await syncById({
        previous: previousLinks,
        next: nextLinks,
        create: async (item, index) => {
          await brandProfileApi.createBrandSocialLink(
            session.accessToken,
            toBrandSocialLinkPayload(item, index),
          );
        },
        update: async (previousItem, item, index) => {
          await brandProfileApi.updateBrandSocialLink(
            session.accessToken,
            previousItem.id,
            toBrandSocialLinkPayload(item, index),
          );
        },
        remove: async (item) => {
          await brandProfileApi.deleteBrandSocialLink(session.accessToken, item.id);
        },
      });
    });
  }

  if (state.status === "loading") {
    return (
      <div className="app-shell flex min-h-screen items-center justify-center">
        <div className="app-shell-overlay" />
        <div className="size-8 animate-spin rounded-full border-2 border-amber-500 border-t-transparent" />
      </div>
    );
  }

  if (state.status === "error") {
    return (
      <div className="app-shell flex min-h-screen items-center justify-center px-4">
        <div className="app-shell-overlay" />
        <div className="relative max-w-md rounded-[2rem] border border-rose-200 bg-white/95 p-6 text-center shadow-xl">
          <h1 className="font-heading text-2xl font-semibold text-slate-900">
            Brand profile unavailable
          </h1>
          <p className="mt-2 text-sm text-slate-600">{state.message}</p>
        </div>
      </div>
    );
  }

  const { data, errorMessage, isSaving } = state;
  const isOwner = true;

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
          <div className="mb-6 rounded-2xl border border-amber-200 bg-amber-50/90 px-4 py-3 text-sm text-amber-700">
            Saving your latest profile changes...
          </div>
        ) : null}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="flex flex-col gap-4 lg:col-span-8">
            <HeroBrandCanvas
              data={data.hero}
              isOwner={isOwner}
              onSave={handleHeroSave}
            />
            <CampaignTrackRecord
              items={data.campaigns}
              isOwner={isOwner}
              onSave={handleCampaignSave}
            />
            <BrandSocialPresence
              items={data.socialLinks}
              isOwner={isOwner}
              onSave={handleSocialLinksSave}
            />
            <CreatorFitPanel
              data={data.context}
              isOwner={isOwner}
              onSave={handleContextSave}
            />
          </div>

          <div className="flex flex-col gap-6 lg:col-span-4">
            <div className="sticky top-20 flex flex-col gap-6">
              <BrandContextRail
                data={data.context}
                websiteUrl={data.hero.websiteUrl}
                isOwner={isOwner}
                onSave={handleContextSave}
              />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
