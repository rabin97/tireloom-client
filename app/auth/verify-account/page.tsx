import { redirect } from "next/navigation";

import { AuthShell } from "@/features/auth/components/auth-shell";
import { VerifyAccountFallback } from "@/features/auth/components/verify-account-fallback";
import { VerifyAccountClient } from "@/features/auth/components/verify-account-client";
import { ApiError, verifyRegistrationMagicLink } from "@/features/auth/api";
import {
  getOnboardingHref,
  resolvePostSignInHref,
} from "@/features/auth/utils";
import { CreateSession, GetSession } from "@/lib/session";
import { logger } from "@/lib/logger";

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
      <AuthShell
        eyebrow="Verify your account"
        title="This verification link is no longer usable."
        description="Magic links are single-use and time-limited so registration stays protected before onboarding begins."
        insightTitle="What happens next"
        insightBody="Sign in with the same credentials you used during registration. If the account is still pending verification, the server sends a fresh magic link automatically."
        footer={
          <p>
            Account already verified? Sign in and continue where your workspace left off.
          </p>
        }
      >
        <VerifyAccountFallback reason="This verification link is missing its token. Request a fresh link and use the newest email in your inbox." />
      </AuthShell>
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
    <AuthShell
      eyebrow="Verify your account"
      title="Authenticating your session..."
      description="Magic links are single-use and time-limited so registration stays protected before onboarding begins."
      insightTitle="What happens next"
      insightBody="Sign in with the same credentials you used during registration. If the account is still pending verification, the server sends a fresh magic link automatically."
      footer={
        <p>
          Account already verified? Sign in and continue where your workspace left off.
        </p>
      }
    >
      <VerifyAccountClient token={token} verifyAction={verifyMagicLinkAction} />
    </AuthShell>
  );
}
