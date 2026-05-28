"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Fingerprint } from "lucide-react";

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
      <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-50 px-6 text-slate-950 dark:bg-slate-950 dark:text-white">
        <div className="absolute inset-0 z-0 bg-[radial-gradient(circle_at_top_left,rgba(56,189,248,0.15),transparent_28%),radial-gradient(circle_at_top_right,rgba(251,191,36,0.12),transparent_25%),linear-gradient(180deg,rgba(255,255,255,0.01),rgba(255,255,255,0.8)_80%)] dark:bg-[radial-gradient(circle_at_top_left,rgba(56,189,248,0.15),transparent_28%),radial-gradient(circle_at_top_right,rgba(251,191,36,0.12),transparent_25%),linear-gradient(180deg,rgba(15,23,42,0.9),rgba(15,23,42,0.98)_80%)] pointer-events-none" />
        <div className="grid-surface absolute inset-0 opacity-[0.03] dark:opacity-[0.08] z-0 pointer-events-none" />
        
        <div className="relative z-10 flex flex-col items-center justify-center space-y-6 text-center">
          <div className="relative flex items-center justify-center size-20">
            <div className="absolute inset-0 rounded-full border-4 border-primary/20 animate-pulse" />
            <div className="absolute inset-0 rounded-full border-t-4 border-r-4 border-primary animate-spin" />
            <div className="absolute inset-2 rounded-full bg-primary/5 flex items-center justify-center">
              <Fingerprint className="size-8 text-primary animate-pulse" />
            </div>
          </div>
          <div className="space-y-2">
            <p className="font-heading text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Preparing your dashboard...</p>
            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-xs mx-auto">
              We are verifying your session and matching the role-specific flow.
            </p>
          </div>
        </div>
      </main>
    );
  }

  if (error || !user) {
    const is401 = error && 'status' in error && error.status === 401;
    return (
      <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-50 px-6 text-slate-950 dark:bg-slate-950 dark:text-white">
        <div className="absolute inset-0 z-0 bg-[radial-gradient(circle_at_top_left,rgba(56,189,248,0.15),transparent_28%),radial-gradient(circle_at_top_right,rgba(251,191,36,0.12),transparent_25%),linear-gradient(180deg,rgba(255,255,255,0.01),rgba(255,255,255,0.8)_80%)] dark:bg-[radial-gradient(circle_at_top_left,rgba(56,189,248,0.15),transparent_28%),radial-gradient(circle_at_top_right,rgba(251,191,36,0.12),transparent_25%),linear-gradient(180deg,rgba(15,23,42,0.9),rgba(15,23,42,0.98)_80%)] pointer-events-none" />
        <div className="grid-surface absolute inset-0 opacity-[0.03] dark:opacity-[0.08] z-0 pointer-events-none" />
        
        <div className="relative z-10 w-full max-w-xl rounded-[2rem] border border-white/60 bg-white/80 p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] backdrop-blur-2xl dark:border-white/[0.08] dark:bg-[#0f1a2e]/80 dark:shadow-none text-slate-950 dark:text-slate-200">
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
      <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-50 px-6 text-slate-950 dark:bg-slate-950 dark:text-white">
        <div className="absolute inset-0 z-0 bg-[radial-gradient(circle_at_top_left,rgba(56,189,248,0.15),transparent_28%),radial-gradient(circle_at_top_right,rgba(251,191,36,0.12),transparent_25%),linear-gradient(180deg,rgba(255,255,255,0.01),rgba(255,255,255,0.8)_80%)] dark:bg-[radial-gradient(circle_at_top_left,rgba(56,189,248,0.15),transparent_28%),radial-gradient(circle_at_top_right,rgba(251,191,36,0.12),transparent_25%),linear-gradient(180deg,rgba(15,23,42,0.9),rgba(15,23,42,0.98)_80%)] pointer-events-none" />
        <div className="grid-surface absolute inset-0 opacity-[0.03] dark:opacity-[0.08] z-0 pointer-events-none" />
        
        <div className="relative z-10 w-full max-w-xl rounded-[2rem] border border-white/60 bg-white/80 p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] backdrop-blur-2xl dark:border-white/[0.08] dark:bg-[#0f1a2e]/80 dark:shadow-none text-slate-950 dark:text-slate-200">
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
      <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-50 px-6 text-slate-950 dark:bg-slate-950 dark:text-white">
        <div className="absolute inset-0 z-0 bg-[radial-gradient(circle_at_top_left,rgba(56,189,248,0.15),transparent_28%),radial-gradient(circle_at_top_right,rgba(251,191,36,0.12),transparent_25%),linear-gradient(180deg,rgba(255,255,255,0.01),rgba(255,255,255,0.8)_80%)] dark:bg-[radial-gradient(circle_at_top_left,rgba(56,189,248,0.15),transparent_28%),radial-gradient(circle_at_top_right,rgba(251,191,36,0.12),transparent_25%),linear-gradient(180deg,rgba(15,23,42,0.9),rgba(15,23,42,0.98)_80%)] pointer-events-none" />
        <div className="grid-surface absolute inset-0 opacity-[0.03] dark:opacity-[0.08] z-0 pointer-events-none" />
        
        <div className="relative z-10 w-full max-w-xl rounded-[2rem] border border-white/60 bg-white/80 p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] backdrop-blur-2xl dark:border-white/[0.08] dark:bg-[#0f1a2e]/80 dark:shadow-none text-slate-950 dark:text-slate-200">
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
