"use client";

import { startTransition, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { AppNav } from "@/components/app-nav";
import { clearAuthSession, getAuthSession } from "@/features/auth/storage";
import type { AuthSession } from "@/features/auth/types";
import {
  loadBrandProfileData,
  saveBrandProfileData,
} from "@/features/profile-new/brand-storage";
import type { BrandProfileData } from "@/features/profile-new/brand-types";

import { BrandContextRail } from "./brand-context-rail";
import { BrandSocialPresence } from "./brand-social-presence";
import { CampaignTrackRecord } from "./campaign-track-record";
import { CreatorFitPanel } from "./creator-fit-panel";
import { HeroBrandCanvas } from "./hero-brand-canvas";

type GatewayState =
  | { status: "loading" }
  | { status: "ready"; session: AuthSession | null; data: BrandProfileData };

export function BrandProfileGateway() {
  const router = useRouter();
  const [state, setState] = useState<GatewayState>({ status: "loading" });

  useEffect(() => {
    const session = getAuthSession();
    const userId = session?.user?.id ?? "guest";
    const data = loadBrandProfileData(userId);
    setState({ status: "ready", session, data });
  }, []);

  if (state.status === "loading") {
    return (
      <div className="app-shell flex min-h-screen items-center justify-center">
        <div className="app-shell-overlay" />
        <div className="size-8 animate-spin rounded-full border-2 border-amber-500 border-t-transparent" />
      </div>
    );
  }

  const { session, data } = state;
  const isOwner = session?.user?.systemRole === "BRAND";
  const userId = session?.user?.id ?? "guest";

  function handleSave(patch: Partial<BrandProfileData>) {
    if (state.status !== "ready") return;
    const next: BrandProfileData = { ...state.data, ...patch };
    saveBrandProfileData(userId, next);
    setState({ status: "ready", session, data: next });
  }

  return (
    <div className="app-shell min-h-screen pb-20 text-slate-900">
      <div className="app-shell-overlay pointer-events-none" />
      <div className="app-shell-grid pointer-events-none" />

      <AppNav
        activePage="profile"
        identity={session ? `@${session.user.username}` : undefined}
        roleLabel={session ? "Brand" : undefined}
        onSignOut={() => {
          clearAuthSession();
          startTransition(() => router.push("/login"));
        }}
      />

      <main className="relative mx-auto mt-6 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Main column */}
          <div className="flex flex-col gap-8 lg:col-span-8">
            <HeroBrandCanvas
              data={data.hero}
              isOwner={isOwner}
              onSave={(hero) => handleSave({ hero })}
            />
            <CampaignTrackRecord
              items={data.campaigns}
              isOwner={isOwner}
              onSave={(campaigns) => handleSave({ campaigns })}
            />
            <BrandSocialPresence
              items={data.socialLinks}
              isOwner={isOwner}
              onSave={(socialLinks) => handleSave({ socialLinks })}
            />
            <CreatorFitPanel
              data={data.context}
              isOwner={isOwner}
              onSave={(context) => handleSave({ context })}
            />
          </div>

          {/* Context rail */}
          <div className="flex flex-col gap-6 lg:col-span-4">
            <div className="sticky top-20 flex flex-col gap-6">
              <BrandContextRail
                data={data.context}
                websiteUrl={data.hero.websiteUrl}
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
