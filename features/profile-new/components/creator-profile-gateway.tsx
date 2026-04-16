"use client";

import { startTransition, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { AppNav } from "@/components/app-nav";
import { clearAuthSession, getAuthSession } from "@/features/auth/storage";
import type { AuthSession } from "@/features/auth/types";
import {
  loadProfileNewData,
  saveProfileNewData,
} from "@/features/profile-new/storage";
import type { ProfileNewData } from "@/features/profile-new/types";

import { AudienceIntelligence } from "./audience-intelligence";
import { CareerArc } from "./career-arc";
import { ContextRail } from "./context-rail";
import { EducationCertifications } from "./education-certifications";
import { FeaturedProofRack } from "./featured-proof-rack";
import { HeroIdentityCanvas } from "./hero-identity-canvas";
import { PortfolioGallery } from "./portfolio-gallery";
import { ReviewsEndorsements } from "./reviews-endorsements";
import { SocialVerification } from "./social-verification";

type GatewayState =
  | { status: "loading" }
  | { status: "ready"; session: AuthSession | null; data: ProfileNewData };

export function CreatorProfileGateway() {
  const router = useRouter();
  const [state, setState] = useState<GatewayState>({ status: "loading" });

  useEffect(() => {
    const session = getAuthSession();
    const userId = session?.user?.id ?? "guest";
    const data = loadProfileNewData(userId);
    setState({ status: "ready", session, data });
  }, []);

  if (state.status === "loading") {
    return (
      <div className="app-shell flex min-h-screen items-center justify-center">
        <div className="app-shell-overlay" />
        <div className="size-8 animate-spin rounded-full border-2 border-cyan-500 border-t-transparent" />
      </div>
    );
  }

  const { session, data } = state;
  const isOwner = session?.user?.systemRole === "CREATOR";
  const userId = session?.user?.id ?? "guest";

  function handleSave(patch: Partial<ProfileNewData>) {
    if (state.status !== "ready") return;
    const next: ProfileNewData = { ...state.data, ...patch };
    saveProfileNewData(userId, next);
    setState({ status: "ready", session, data: next });
  }

  return (
    <div className="app-shell min-h-screen pb-20 text-slate-900">
      <div className="app-shell-overlay pointer-events-none" />
      <div className="app-shell-grid pointer-events-none" />

      <AppNav
        activePage="profile"
        identity={session ? `@${session.user.username}` : undefined}
        roleLabel={session ? "Creator" : undefined}
        onSignOut={() => {
          clearAuthSession();
          startTransition(() => router.push("/login"));
        }}
      />

      <main className="relative mx-auto mt-6 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Main column */}
          <div className="flex flex-col gap-8 lg:col-span-8">
            <HeroIdentityCanvas
              data={data.hero}
              isOwner={isOwner}
              onSave={(hero) => handleSave({ hero })}
            />
            <FeaturedProofRack
              items={data.proofItems}
              isOwner={isOwner}
              onSave={(proofItems) => handleSave({ proofItems })}
            />
            <SocialVerification isOwner={isOwner} />
            <AudienceIntelligence isOwner={isOwner} />
            <PortfolioGallery
              items={data.portfolioItems}
              isOwner={isOwner}
              onSave={(portfolioItems) => handleSave({ portfolioItems })}
            />
            <ReviewsEndorsements
              skills={data.skills}
              isOwner={isOwner}
              onSave={(skills) => handleSave({ skills })}
            />
            <CareerArc
              entries={data.careerEntries}
              isOwner={isOwner}
              onSave={(careerEntries) => handleSave({ careerEntries })}
            />
            <EducationCertifications
              entries={data.credentials}
              isOwner={isOwner}
              onSave={(credentials) => handleSave({ credentials })}
            />
          </div>

          {/* Context rail */}
          <div className="flex flex-col gap-6 lg:col-span-4">
            <div className="sticky top-20 flex flex-col gap-6">
              <ContextRail
                data={data.context}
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
