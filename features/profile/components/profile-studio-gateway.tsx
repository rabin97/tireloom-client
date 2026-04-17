"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { startTransition, useEffect, useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { resolveAuthSession } from "@/features/auth/client-session";
import { getProductHomeHref } from "@/features/auth/utils";
import type { SystemRole } from "@/features/auth/types";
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
    <main className="app-shell">
      <div className="app-shell-overlay" />
      <div className="app-shell-grid" />
      <div className="relative mx-auto flex min-h-screen w-full max-w-6xl items-center px-6 py-12 lg:px-8">
        <div className="grid w-full gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
          <section className="space-y-6">
            <div className="inline-flex rounded-full border border-cyan-300/18 bg-cyan-300/10 px-4 py-2 text-sm text-cyan-700 dark:text-cyan-50">
              Profile studio
            </div>
            <div className="space-y-4">
              <h1 className="font-heading max-w-2xl text-5xl font-semibold tracking-[-0.055em] text-slate-950 dark:text-white sm:text-6xl">
                {title}
              </h1>
              <p className="max-w-2xl text-lg leading-8 text-slate-600 dark:text-slate-300">
                {description}
              </p>
            </div>
            <div className="flex flex-wrap gap-3">{actions}</div>
          </section>

          <section className="grid gap-4 rounded-[2.3rem] border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] p-5 shadow-[0_40px_120px_rgba(2,6,23,0.35)] backdrop-blur-2xl sm:grid-cols-2">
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
                className="rounded-[1.7rem] app-deep-card p-5"
              >
                <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-cyan-700/80 dark:text-cyan-100/80">
                  {item.label}
                </p>
                <p className="font-heading mt-3 text-2xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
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
  const router = useRouter();
  const [state, setState] = useState<GatewayState>({ status: "loading" });

  useEffect(() => {
    let active = true;

    async function bootstrap() {
      const session = await resolveAuthSession();

      if (!session) {
        startTransition(() => {
          router.replace("/login");
        });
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
  }, [router]);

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
              className="rounded-full border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] text-slate-950 dark:text-white hover:bg-white/[0.08] hover:text-slate-950 dark:hover:text-white"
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
            className="rounded-full border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] text-slate-950 dark:text-white hover:bg-white/[0.08] hover:text-slate-950 dark:hover:text-white"
          >
            <Link href="#">Open campaigns</Link>
          </Button>
        </>
      }
    />
  );
}
