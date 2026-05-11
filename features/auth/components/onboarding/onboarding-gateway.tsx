"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition } from "react";

import { Button } from "@/components/ui/button";
import { FormNotice } from "@/features/auth/components/auth-form-primitives";
import { AgencyOnboardingForm } from "@/features/auth/components/onboarding/agency-onboarding-form";
import { BrandOnboardingForm } from "@/features/auth/components/onboarding/brand-onboarding-form";
import { CreatorOnboardingForm } from "@/features/auth/components/onboarding/creator-onboarding-form";
import type { SystemRole } from "@/features/auth/types";
import { DeleteSessionCookie } from "@/lib/session";
import { useGetCurrentUserQuery } from "@/redux/features/auth/authApi";

export function OnboardingGateway({ role }: { role: SystemRole }) {
  const { data: user, isLoading, error } = useGetCurrentUserQuery();
  const router = useRouter();
  const [isSigningOut, startSignOutTransition] = useTransition();

  function handleSignOut() {
    startSignOutTransition(async () => {
      await DeleteSessionCookie();
      router.replace("/login");
      router.refresh();
    });
  }

  if (isLoading) {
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

  if (error || !user) {
    const is401 = error && 'status' in error && error.status === 401;
    return (
      <main className="flex min-h-screen items-center justify-center bg-[linear-gradient(180deg,rgba(252,253,255,0.98),rgba(243,247,251,1))] px-6 text-slate-950 dark:bg-slate-950 dark:text-white">
        <div className="glass-panel soft-ring max-w-xl rounded-[2rem] border border-white/70 p-8 text-slate-950">
          {is401 ? (
            <FormNotice
              title="Sign in first"
              description="Onboarding uses the authenticated user plus the chosen system role, so we need an active session before we can continue."
            />
          ) : (
            <FormNotice
              tone="error"
              title="We could not open onboarding"
              description="We could not verify your session for onboarding."
            />
          )}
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

  if (user.systemRole !== role) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[linear-gradient(180deg,rgba(252,253,255,0.98),rgba(243,247,251,1))] px-6 text-slate-950 dark:bg-slate-950 dark:text-white">
        <div className="glass-panel soft-ring max-w-xl rounded-[2rem] border border-white/70 p-8 text-slate-950">
          <FormNotice
            tone="error"
            title="Wrong onboarding track"
            description={`This session is signed in as ${user?.systemRole?.toLowerCase()}, but this page is for ${role?.toLowerCase()} onboarding.`}
          />
          <div className="mt-6 flex gap-3">
            <Button asChild className="rounded-full bg-slate-950 text-white hover:bg-slate-800">
              <Link href={`/onboarding/${user?.systemRole?.toLowerCase()}`}>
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

  if (user.isActive === false || user.isVerified === false) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[linear-gradient(180deg,rgba(252,253,255,0.98),rgba(243,247,251,1))] px-6 text-slate-950 dark:bg-slate-950 dark:text-white">
        <div className="glass-panel soft-ring max-w-xl rounded-[2rem] border border-white/70 p-8 text-slate-950">
          <FormNotice
            tone="error"
            title="Verify your account first"
            description="This account is not active or verified yet, so onboarding is locked until verification is complete."
          />
          <div className="mt-6 flex gap-3">
            <Button
              className="rounded-full bg-slate-950 text-white hover:bg-slate-800"
              disabled={isSigningOut}
              onClick={handleSignOut}
            >
              {isSigningOut ? "Signing out..." : "Back to login"}
            </Button>
            <Button asChild variant="outline" className="rounded-full">
              <Link href="/auth/verify-account">Verification help</Link>
            </Button>
          </div>
        </div>
      </main>
    );
  }

  if (role === "CREATOR") {
    return <CreatorOnboardingForm user={user} />;
  }

  if (role === "BRAND") {
    return <BrandOnboardingForm user={user} />;
  }

  return <AgencyOnboardingForm user={user} />;
}
