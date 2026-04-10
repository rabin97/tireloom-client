"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { getProductHomeHref } from "@/features/auth/utils";
import type { SystemRole } from "@/features/auth/types";
import { getAuthSession } from "@/features/auth/storage";
import { AgencyProfileStudioPage } from "@/features/profile/components/agency-profile-studio-page";
import { BrandProfileStudioPage } from "@/features/profile/components/brand-profile-studio-page";
import { CreatorProfileStudioPage } from "@/features/profile/components/creator-profile-studio-page";

type GatewayState =
  | { status: "loading" }
  | { status: "unauthenticated" }
  | { status: "ready"; role: SystemRole };

function ProfileStudioAccessState({
  title,
  description,
  actions,
}: {
  title: string;
  description: string;
  actions: ReactNode;
}) {
  return (
    <main className="relative min-h-screen overflow-hidden bg-[#071320] text-white">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_14%_16%,rgba(34,211,238,0.16),transparent_24%),radial-gradient(circle_at_84%_12%,rgba(250,204,21,0.12),transparent_18%),radial-gradient(circle_at_78%_74%,rgba(167,139,250,0.12),transparent_22%),linear-gradient(180deg,rgba(7,16,31,0.98),rgba(4,10,20,1))]" />
      <div className="grid-surface absolute inset-0 opacity-[0.08]" />
      <div className="relative mx-auto flex min-h-screen w-full max-w-6xl items-center px-6 py-12 lg:px-8">
        <div className="grid w-full gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
          <section className="space-y-6">
            <div className="inline-flex rounded-full border border-cyan-300/18 bg-cyan-300/10 px-4 py-2 text-sm text-cyan-50">
              Profile studio
            </div>
            <div className="space-y-4">
              <h1 className="font-heading max-w-2xl text-5xl font-semibold tracking-[-0.055em] text-white sm:text-6xl">
                {title}
              </h1>
              <p className="max-w-2xl text-lg leading-8 text-slate-300">
                {description}
              </p>
            </div>
            <div className="flex flex-wrap gap-3">{actions}</div>
          </section>

          <section className="grid gap-4 rounded-[2.3rem] border border-white/10 bg-white/[0.04] p-5 shadow-[0_40px_120px_rgba(2,6,23,0.35)] backdrop-blur-2xl sm:grid-cols-2">
            {[
              {
                label: "Creators",
                title: "Refine public narrative, proof, and commercial posture.",
              },
              {
                label: "Brands",
                title: "Shape targeting, workspace identity, and operator signals.",
              },
              {
                label: "Agencies",
                title: "Manage services, contact posture, and workspace signals from a dedicated operator view.",
              },
              {
                label: "Routing",
                title: "The active authenticated role decides which studio opens.",
              },
            ].map((item) => (
              <article
                key={item.label}
                className="rounded-[1.7rem] border border-white/10 bg-slate-950/35 p-5"
              >
                <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-cyan-100/80">
                  {item.label}
                </p>
                <p className="font-heading mt-3 text-2xl font-semibold tracking-[-0.04em] text-white">
                  {item.title}
                </p>
              </article>
            ))}
          </section>
        </div>
      </div>
    </main>
  );
}

export function ProfileStudioGateway() {
  const [state, setState] = useState<GatewayState>({ status: "loading" });

  useEffect(() => {
    let active = true;

    async function bootstrap() {
      const session = getAuthSession();

      if (!session) {
        if (active) {
          setState({ status: "unauthenticated" });
        }
        return;
      }

      if (active) {
        setState({ status: "ready", role: session.user.systemRole });
      }
    }

    void bootstrap();

    return () => {
      active = false;
    };
  }, []);

  if (state.status === "loading") {
    return (
      <ProfileStudioAccessState
        title="Opening the right profile studio…"
        description="We are checking the authenticated role so the correct workspace opens automatically."
        actions={null}
      />
    );
  }

  if (state.status === "unauthenticated") {
    return (
      <ProfileStudioAccessState
        title="Sign in to open your profile studio."
        description="Creators, brands, and agencies each get a different editing surface here, so the route opens after sign-in and follows the active session role."
        actions={
          <>
            <Button asChild className="rounded-full bg-white text-slate-950 hover:bg-cyan-50">
              <Link href="/login">Sign in</Link>
            </Button>
            <Button
              asChild
              variant="ghost"
              className="rounded-full border border-white/10 bg-white/[0.04] text-white hover:bg-white/[0.08] hover:text-white"
            >
              <Link href="/register">Create account</Link>
            </Button>
          </>
        }
      />
    );
  }

  if (state.role === "CREATOR") {
    return <CreatorProfileStudioPage />;
  }

  if (state.role === "BRAND") {
    return <BrandProfileStudioPage />;
  }

  if (state.role === "AGENCY") {
    return <AgencyProfileStudioPage />;
  }

  return (
    <ProfileStudioAccessState
      title="This profile studio is still role-aware."
      description="We could not map the active session role to a supported studio surface just yet, so Pulse and campaign routes are still available."
      actions={
        <>
          <Button asChild className="rounded-full bg-white text-slate-950 hover:bg-cyan-50">
            <Link href={getProductHomeHref()}>Open Pulse</Link>
          </Button>
          <Button
            asChild
            variant="ghost"
            className="rounded-full border border-white/10 bg-white/[0.04] text-white hover:bg-white/[0.08] hover:text-white"
          >
            <Link href="/campaigns">Open campaigns</Link>
          </Button>
        </>
      }
    />
  );
}
