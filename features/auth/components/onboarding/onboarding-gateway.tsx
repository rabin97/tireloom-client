"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { ApiError, fetchCurrentUser } from "@/features/auth/api";
import { FormNotice } from "@/features/auth/components/auth-form-primitives";
import { AgencyOnboardingForm } from "@/features/auth/components/onboarding/agency-onboarding-form";
import { BrandOnboardingForm } from "@/features/auth/components/onboarding/brand-onboarding-form";
import { CreatorOnboardingForm } from "@/features/auth/components/onboarding/creator-onboarding-form";
import { clearAuthSession, getAuthSession } from "@/features/auth/storage";
import type { AuthSession, CurrentUser, SystemRole } from "@/features/auth/types";

type GatewayState =
  | { status: "loading" }
  | { status: "no-session" }
  | { status: "role-mismatch"; expectedRole: SystemRole; actualRole: SystemRole }
  | { status: "error"; message: string }
  | { status: "ready"; session: AuthSession; user: CurrentUser };

export function OnboardingGateway({ role }: { role: SystemRole }) {
  const [state, setState] = useState<GatewayState>({ status: "loading" });

  useEffect(() => {
    let active = true;

    async function bootstrap() {
      const session = getAuthSession();

      if (!session) {
        if (active) {
          setState({ status: "no-session" });
        }
        return;
      }

      if (session.user.systemRole !== role) {
        if (active) {
          setState({
            status: "role-mismatch",
            expectedRole: role,
            actualRole: session.user.systemRole,
          });
        }
        return;
      }

      try {
        const user = await fetchCurrentUser(session.accessToken);

        if (active) {
          setState({ status: "ready", session, user });
        }
      } catch (error) {
        if (error instanceof ApiError && error.statusCode === 401) {
          clearAuthSession();
        }

        if (active) {
          setState({
            status: "error",
            message:
              error instanceof ApiError
                ? error.message
                : "We could not verify your session for onboarding.",
          });
        }
      }
    }

    void bootstrap();

    return () => {
      active = false;
    };
  }, [role]);

  if (state.status === "loading") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[linear-gradient(180deg,rgba(252,253,255,0.98),rgba(243,247,251,1))] px-6 text-slate-950 dark:bg-slate-950 dark:text-white">
        <div className="space-y-3 text-center">
          <p className="font-heading text-3xl font-semibold">Loading onboarding…</p>
          <p className="text-slate-600 dark:text-slate-300">
            We are checking your session and matching the role-specific flow.
          </p>
        </div>
      </main>
    );
  }

  if (state.status === "no-session") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[linear-gradient(180deg,rgba(252,253,255,0.98),rgba(243,247,251,1))] px-6 text-slate-950 dark:bg-slate-950 dark:text-white">
        <div className="glass-panel soft-ring max-w-xl rounded-[2rem] border border-white/70 p-8 text-slate-950">
          <FormNotice
            title="Sign in first"
            description="Onboarding uses the authenticated user plus the chosen system role, so we need an active session before we can continue."
          />
          <div className="mt-6 flex gap-3">
            <Button asChild className="rounded-full bg-slate-950 text-white hover:bg-slate-800">
              <Link href={`/login?role=${role}`}>Go to login</Link>
            </Button>
            <Button asChild variant="outline" className="rounded-full">
              <Link href="/register">Create account</Link>
            </Button>
          </div>
        </div>
      </main>
    );
  }

  if (state.status === "role-mismatch") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[linear-gradient(180deg,rgba(252,253,255,0.98),rgba(243,247,251,1))] px-6 text-slate-950 dark:bg-slate-950 dark:text-white">
        <div className="glass-panel soft-ring max-w-xl rounded-[2rem] border border-white/70 p-8 text-slate-950">
          <FormNotice
            tone="error"
            title="Wrong onboarding track"
            description={`This session is signed in as ${state.actualRole.toLowerCase()}, but this page is for ${state.expectedRole.toLowerCase()} onboarding.`}
          />
          <div className="mt-6 flex gap-3">
            <Button asChild className="rounded-full bg-slate-950 text-white hover:bg-slate-800">
              <Link href={`/onboarding/${state.actualRole.toLowerCase()}`}>
                Open my onboarding
              </Link>
            </Button>
            <Button asChild variant="outline" className="rounded-full">
              <Link href="/login">Switch account</Link>
            </Button>
          </div>
        </div>
      </main>
    );
  }

  if (state.status === "error") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[linear-gradient(180deg,rgba(252,253,255,0.98),rgba(243,247,251,1))] px-6 text-slate-950 dark:bg-slate-950 dark:text-white">
        <div className="glass-panel soft-ring max-w-xl rounded-[2rem] border border-white/70 p-8 text-slate-950">
          <FormNotice
            tone="error"
            title="We could not open onboarding"
            description={state.message}
          />
          <div className="mt-6 flex gap-3">
            <Button asChild className="rounded-full bg-slate-950 text-white hover:bg-slate-800">
              <Link href="/login">Try again</Link>
            </Button>
            <Button asChild variant="outline" className="rounded-full">
              <Link href="/">Back home</Link>
            </Button>
          </div>
        </div>
      </main>
    );
  }

  if (role === "CREATOR") {
    return (
      <CreatorOnboardingForm
        token={state.session.accessToken}
        user={state.user}
      />
    );
  }

  if (role === "BRAND") {
    return (
      <BrandOnboardingForm token={state.session.accessToken} user={state.user} />
    );
  }

  return (
    <AgencyOnboardingForm token={state.session.accessToken} user={state.user} />
  );
}
