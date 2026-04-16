"use client";

import { startTransition, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { AppNav } from "@/components/app-nav";
import { clearAuthSession, getAuthSession } from "@/features/auth/storage";
import type { AuthSession } from "@/features/auth/types";
import {
  loadAgencyProfileData,
  saveAgencyProfileData,
} from "@/features/profile-new/agency-storage";
import type { AgencyProfileData } from "@/features/profile-new/agency-types";

import { AgencyContextRail } from "./agency-context-rail";
import { ClientShowcase } from "./client-showcase";
import { HeroAgencyCanvas } from "./hero-agency-canvas";
import { ServiceOfferings } from "./service-offerings";

type GatewayState =
  | { status: "loading" }
  | { status: "ready"; session: AuthSession | null; data: AgencyProfileData };

export function AgencyProfileGateway() {
  const router = useRouter();
  const [state, setState] = useState<GatewayState>({ status: "loading" });

  useEffect(() => {
    const session = getAuthSession();
    const userId = session?.user?.id ?? "guest";
    const data = loadAgencyProfileData(userId);
    setState({ status: "ready", session, data });
  }, []);

  if (state.status === "loading") {
    return (
      <div className="app-shell flex min-h-screen items-center justify-center">
        <div className="app-shell-overlay" />
        <div className="size-8 animate-spin rounded-full border-2 border-violet-500 border-t-transparent" />
      </div>
    );
  }

  const { session, data } = state;
  const isOwner = session?.user?.systemRole === "AGENCY";
  const userId = session?.user?.id ?? "guest";

  function handleSave(patch: Partial<AgencyProfileData>) {
    if (state.status !== "ready") return;
    const next: AgencyProfileData = { ...state.data, ...patch };
    saveAgencyProfileData(userId, next);
    setState({ status: "ready", session, data: next });
  }

  return (
    <div className="app-shell min-h-screen pb-20 text-slate-900">
      <div className="app-shell-overlay pointer-events-none" />
      <div className="app-shell-grid pointer-events-none" />

      <AppNav
        activePage="profile"
        identity={session ? `@${session.user.username}` : undefined}
        roleLabel={session ? "Agency" : undefined}
        onSignOut={() => {
          clearAuthSession();
          startTransition(() => router.push("/login"));
        }}
      />

      <main className="relative mx-auto mt-6 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Main column */}
          <div className="flex flex-col gap-8 lg:col-span-8">
            <HeroAgencyCanvas
              data={data.hero}
              isOwner={isOwner}
              onSave={(hero) => handleSave({ hero })}
            />
            <ServiceOfferings
              items={data.services}
              isOwner={isOwner}
              onSave={(services) => handleSave({ services })}
            />
            <ClientShowcase
              items={data.clients}
              isOwner={isOwner}
              onSave={(clients) => handleSave({ clients })}
            />
          </div>

          {/* Context rail */}
          <div className="flex flex-col gap-6 lg:col-span-4">
            <div className="sticky top-20 flex flex-col gap-6">
              <AgencyContextRail
                data={data.context}
                agencyName={data.hero.agencyName}
                websiteUrl={data.hero.websiteUrl}
                teamSize={data.hero.teamSize}
                location={data.hero.location}
                isOwner={isOwner}
                onSave={(context) => handleSave({ context })}
              />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
