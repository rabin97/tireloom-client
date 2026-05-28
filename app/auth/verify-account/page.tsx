import { redirect } from "next/navigation";
import { ShieldCheck } from "lucide-react";

import { VerifyAccountFallback } from "@/features/auth/components/verify-account-fallback";
import { VerifyAccountClient } from "@/features/auth/components/verify-account-client";
import { ApiError, verifyRegistrationMagicLink } from "@/features/auth/api";
import {
  getOnboardingHref,
  resolvePostSignInHref,
} from "@/features/auth/utils";
import { CreateSession, GetSession } from "@/lib/session";
import { logger } from "@/lib/logger";

import { LandingNav } from "@/components/landing-nav";
import { PublicFooter } from "@/components/public-footer";

type VerifyAccountPageProps = {
  searchParams: Promise<{
    token?: string | string[];
  }>;
};

function getToken(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function getFallbackReason(error: unknown) {
  if (error instanceof ApiError) {
    return error.statusCode === 401
      ? "This magic link is invalid or expired. Request a fresh link and use the newest email in your inbox."
      : error.message;
  }

  return "We could not verify this magic link. Request a fresh link and try again.";
}

function VerifyLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="relative flex flex-col min-h-screen">
      <div className="absolute inset-0 overflow-hidden pointer-events-none -z-10">
        <div className="absolute inset-x-0 top-0 h-[44rem] bg-[radial-gradient(circle_at_top_left,rgba(34,211,238,0.15),transparent_28%),radial-gradient(circle_at_top_right,rgba(251,191,36,0.12),transparent_22%),radial-gradient(circle_at_bottom_left,rgba(192,132,252,0.1),transparent_30%),linear-gradient(180deg,rgba(15,23,42,0.95),rgba(15,23,42,0.86)_45%,transparent)] dark:bg-transparent" />
        <div className="absolute left-[-8rem] top-24 size-80 rounded-full bg-cyan-400/10 blur-3xl" />
        <div className="absolute right-[10%] top-[20%] size-64 rounded-full bg-sky-300/8 blur-3xl" />
        <div className="absolute bottom-[-6rem] right-[-5rem] size-72 rounded-full bg-amber-300/10 blur-3xl" />
      </div>

      <LandingNav />

      <section className="relative flex-grow flex items-center justify-center pt-28 lg:pt-36 pb-16 px-4 sm:px-6">
        <div className="w-full max-w-5xl">
          <div className="grid gap-12 md:grid-cols-12 md:items-center">
            
            {/* Left Column - Minimal Context (directly on page background) */}
            <div className="md:col-span-5 space-y-5 text-left">
              <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-4 py-2 text-sm text-primary dark:border-primary/20 dark:bg-primary/10 dark:text-primary-foreground shadow-sm">
                <ShieldCheck className="size-4" />
                Security
              </div>
              <div className="space-y-3">
                <h1 className="font-heading text-3xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-4xl leading-none">
                  Confirm Access
                </h1>
                <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                  We&apos;re validating your magic link token to securely authenticate your session and prepare your workspace.
                </p>
              </div>
            </div>

            {/* Right Column - Premium Card (exactly matching landing pages visual spec) */}
            <div className="md:col-span-7 relative">
              <div className="relative rounded-[2rem] border border-slate-200/60 bg-white/70 dark:bg-[#0f1a2e]/60 dark:border-white/10 p-6 sm:p-10 shadow-[0_12px_30px_rgba(15,23,42,0.04)] backdrop-blur-xl">
                {/* Glowing decorative backdrop - matching login/register visual glow opacity */}
                <div className="absolute -inset-1 rounded-[2rem] bg-gradient-to-tr from-primary/15 to-cyan-400/5 opacity-30 blur-xl pointer-events-none" />
                <div className="relative z-10 flex flex-col items-center justify-center min-h-[220px] w-full">
                  {children}
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      <PublicFooter />
    </main>
  );
}

export default async function VerifyAccountPage({
  searchParams,
}: VerifyAccountPageProps) {
  const params = await searchParams;
  const token = getToken(params.token);

  if (!token) {
    const session = await GetSession();
    if (session) {
      const nextHref = !session.onboardingCompleted
        ? getOnboardingHref(session.user.systemRole)
        : resolvePostSignInHref(session.user);
      redirect(nextHref);
    }
  }

  if (!token) {
    return (
      <VerifyLayout>
        <VerifyAccountFallback reason="This verification link is missing its token. Request a fresh link and use the newest email in your inbox." />
      </VerifyLayout>
    );
  }

  async function verifyMagicLinkAction(tokenStr: string) {
    "use server";
    try {
      const result = await verifyRegistrationMagicLink({ token: tokenStr });

      if (!result?.accessToken || !result.refreshToken || !result.user?.id) {
        return {
          success: false,
          reason: "We received an unexpected verification response. Request a fresh link and try again.",
        };
      }

      await CreateSession({
        user: result.user,
        accessToken: result.accessToken,
        refreshToken: result.refreshToken,
        onboardingCompleted: !result.onboardingRequired,
      });

      const nextHref = result.onboardingRequired
        ? getOnboardingHref(result.user.systemRole)
        : resolvePostSignInHref(result.user);

      return { success: true, nextHref };
    } catch (error) {
      logger.warn("[VerifyAccountPage] Magic link verification failed", {
        message: error instanceof Error ? error.message : "Unknown error",
      });
      return { success: false, reason: getFallbackReason(error) };
    }
  }

  return (
    <VerifyLayout>
      <VerifyAccountClient token={token} verifyAction={verifyMagicLinkAction} />
    </VerifyLayout>
  );
}
