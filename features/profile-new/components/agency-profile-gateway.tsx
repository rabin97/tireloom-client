"use client";

import { useEffect, useState } from "react";

import { ApiError } from "@/features/auth/api";
import { agencyProfileApi } from "@/features/profile-new/api";
import {
  mapAgencyProfileToProfileNewData,
  toAgencyClientPayload,
  toAgencyContextPayload,
  toAgencyHeroPayload,
  toAgencyServicePayload,
} from "@/features/profile-new/data-mappers";
import { syncById } from "@/features/profile-new/sync";
import type { AgencyProfileData } from "@/features/profile-new/agency-types";
import type { SessionPayload } from "@/lib/session-verify";
import { UserApi } from "@/redux/features/auth/authApi";
import { useAppDispatch } from "@/redux/hooks";

import { AgencyContextRail } from "./agency-context-rail";
import { ClientShowcase } from "./client-showcase";
import { HeroAgencyCanvas } from "./hero-agency-canvas";
import { ServiceOfferings } from "./service-offerings";

type GatewayState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; data: AgencyProfileData; errorMessage: string | null; isSaving: boolean };

type AgencyProfileGatewayProps = {
  session: SessionPayload;
};

function getErrorMessage(error: unknown) {
  if (error instanceof ApiError || error instanceof Error) {
    return error.message;
  }

  return "We could not save your agency profile changes right now.";
}

function requireAccessToken(accessToken?: string | null) {
  if (!accessToken) {
    throw new ApiError({
      statusCode: 401,
      message: "Please sign in again to edit your agency profile.",
    });
  }

  return accessToken;
}

export function AgencyProfileGateway({
  session,
}: AgencyProfileGatewayProps) {
  const [state, setState] = useState<GatewayState>({ status: "loading" });
  const dispatch = useAppDispatch();
  const accessToken = session.accessToken;

  useEffect(() => {
    let active = true;

    async function bootstrap() {
      try {
        const token = requireAccessToken(accessToken);
        const profile = await agencyProfileApi.getAgencyProfile(token);
        if (active) {
          setState({
            status: "ready",
            data: mapAgencyProfileToProfileNewData(profile),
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
  }, [accessToken]);

  async function reloadProfile() {
    const token = requireAccessToken(accessToken);
    const profile = await agencyProfileApi.getAgencyProfile(token);
    return mapAgencyProfileToProfileNewData(profile);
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

  function handleHeroSave(nextHero: AgencyProfileData["hero"]) {
    void commit(async () => {
      const token = requireAccessToken(accessToken);
      await agencyProfileApi.updateAgencyHero(
        token,
        toAgencyHeroPayload(nextHero),
      );
    });
  }

  function handleContextSave(nextContext: AgencyProfileData["context"]) {
    void commit(async () => {
      const token = requireAccessToken(accessToken);
      await agencyProfileApi.updateAgencyContext(
        token,
        toAgencyContextPayload(nextContext),
      );
    });
  }

  function handleServicesSave(nextServices: AgencyProfileData["services"]) {
    if (state.status !== "ready") {
      return;
    }

    const previousServices = state.data.services;
    void commit(async () => {
      const token = requireAccessToken(accessToken);
      await syncById({
        previous: previousServices,
        next: nextServices,
        create: async (item, index) => {
          await agencyProfileApi.createAgencyService(
            token,
            toAgencyServicePayload(item, index),
          );
        },
        update: async (previousItem, item, index) => {
          await agencyProfileApi.updateAgencyService(
            token,
            previousItem.id,
            toAgencyServicePayload(item, index),
          );
        },
        remove: async (item) => {
          await agencyProfileApi.deleteAgencyService(token, item.id);
        },
      });
    });
  }

  function handleClientsSave(nextClients: AgencyProfileData["clients"]) {
    if (state.status !== "ready") {
      return;
    }

    const previousClients = state.data.clients;
    void commit(async () => {
      const token = requireAccessToken(accessToken);
      await syncById({
        previous: previousClients,
        next: nextClients,
        create: async (item, index) => {
          await agencyProfileApi.createAgencyClient(
            token,
            toAgencyClientPayload(item, index),
          );
        },
        update: async (previousItem, item, index) => {
          await agencyProfileApi.updateAgencyClient(
            token,
            previousItem.id,
            toAgencyClientPayload(item, index),
          );
        },
        remove: async (item) => {
          await agencyProfileApi.deleteAgencyClient(token, item.id);
        },
      });
    });
  }

  if (state.status === "loading") {
    return (
      <div className="app-shell flex min-h-screen items-center justify-center">
        <div className="app-shell-overlay" />
        <div className="size-8 animate-spin rounded-full border-2 border-violet-500 border-t-transparent" />
      </div>
    );
  }

  if (state.status === "error") {
    return (
      <div className="app-shell flex min-h-screen items-center justify-center px-4">
        <div className="app-shell-overlay" />
        <div className="relative max-w-md rounded-[2rem] border border-rose-200 bg-white/95 p-6 text-center shadow-xl">
          <h1 className="font-heading text-2xl font-semibold text-slate-900">
            Agency profile unavailable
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
          <div className="mb-6 rounded-2xl border border-violet-200 bg-violet-50/90 px-4 py-3 text-sm text-violet-700">
            Saving your latest profile changes...
          </div>
        ) : null}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="flex flex-col gap-4 lg:col-span-8">
            <HeroAgencyCanvas
              data={data.hero}
              isOwner={isOwner}
              onSave={handleHeroSave}
            />
            <ServiceOfferings
              items={data.services}
              isOwner={isOwner}
              onSave={handleServicesSave}
            />
            <ClientShowcase
              items={data.clients}
              isOwner={isOwner}
              onSave={handleClientsSave}
            />
          </div>

          <div className="flex flex-col gap-6 lg:col-span-4">
            <div className="sticky top-20 flex flex-col gap-6">
              <AgencyContextRail
                data={data.context}
                agencyName={data.hero.agencyName}
                websiteUrl={data.hero.websiteUrl}
                teamSize={data.hero.teamSize}
                location={data.hero.location}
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
