"use server";

import { redirect } from "next/navigation";

import {
  ApiError,
  confirmForgotPassword,
  requestForgotPasswordLink,
  signIn,
} from "@/features/auth/api";
import type { LoginFormValues } from "@/features/auth/schemas";
import {
  hasCompletedOnboarding,
  resolvePostSignInHref,
} from "@/features/auth/utils";
import { CreateSession } from "@/lib/session";
import { logger } from "@/lib/logger";

// ---------------------------------------------------------------------------
// Return type
// On success we always redirect() — which throws internally in Next.js
// and never returns to the caller, hence the `never` branch.
// ---------------------------------------------------------------------------
type ServerSignInResult =
  | {
      success: false;
      message: string;
      fieldErrors?: Record<string, string>;
      verificationEmailSent?: boolean;
    }
  | never;

// ---------------------------------------------------------------------------
// Safe redirect guard
// Only allows relative paths to prevent open-redirect attacks.
// e.g. /discover ✅  //evil.com ❌  https://evil.com ❌  ../secret ❌
// ---------------------------------------------------------------------------
function isSafeRedirect(value: string | undefined | null): value is string {
  if (
    typeof value !== "string" ||
    !value.startsWith("/") ||
    value.startsWith("//") ||
    value.length >= 256 ||
    /[\u0000-\u001f\u007f\\]/.test(value)
  ) {
    return false;
  }

  try {
    const decoded = decodeURIComponent(value);
    if (decoded.includes("\\") || decoded.includes("..")) return false;

    const url = new URL(value, "https://tierloom.com");
    return (
      url.origin === "https://tierloom.com" && url.pathname.startsWith("/")
    );
  } catch {
    return false;
  }
}

function getAccountAccessMessage(message: string) {
  if (/suspended/i.test(message)) {
    return "This account has been suspended. Contact support to restore access.";
  }

  if (/deactivated|inactive/i.test(message)) {
    return "This account has been deactivated. Contact support or an admin to reactivate it.";
  }

  if (/no longer available|deleted/i.test(message)) {
    return "This account is no longer available. Contact support if you think this is a mistake.";
  }

  if (/not allowed to sign in/i.test(message)) {
    return "This account is currently suspended or deactivated. Contact support to restore access.";
  }

  return null;
}

// ---------------------------------------------------------------------------
// Server action
// ---------------------------------------------------------------------------
export async function serverSignIn(
  values: LoginFormValues,
  redirectTo?: string, // passed explicitly from LoginForm — no referer tricks
): Promise<ServerSignInResult> {
  // Resolved before redirect() so we never call redirect() inside try/catch.
  // Next.js redirect() throws internally; catching it swallows the redirect.
  let nextHref: string | null = null;

  try {
    // Single API call — signIn returns full user details + tokens.
    // No fetchCurrentUser() needed.
    const result = await signIn({
      email: values.email,
      password: values.password,
    });

    // Validate minimum response shape before trusting it
    if (!result?.accessToken || !result?.refreshToken || !result?.user?.id) {
      logger.error("[serverSignIn] Unexpected sign-in response shape", {
        keys: Object.keys(result ?? {}),
      });
      return {
        success: false,
        message: "We received an unexpected response. Please try again.",
      };
    }

    const { user, accessToken, refreshToken } = result;

    if (user.isSuspended) {
      return {
        success: false,
        message: "Your account has been suspended. Contact support.",
      };
    }

    if (user.isActive === false || user.isVerified === false) {
      return {
        success: false,
        verificationEmailSent: true,
        message:
          "Your account is not verified yet. Check your inbox for the verification link before continuing.",
      };
    }

    await CreateSession({
      user,
      accessToken,
      refreshToken,
      onboardingCompleted: hasCompletedOnboarding(user, user.systemRole),
    });

    // Prefer the explicit redirectTo param, fall back to role-based destination
    nextHref = isSafeRedirect(redirectTo)
      ? redirectTo
      : resolvePostSignInHref(user);
  } catch (error) {
    if (error instanceof ApiError) {
      logger.warn("[serverSignIn] ApiError", {
        status: error.statusCode,
        message: error.message,
      });

      if (
        error.statusCode === 401 &&
        /verify|verification|unverified/i.test(error.message)
      ) {
        return {
          success: false,
          verificationEmailSent: true,
          message: error.message,
          fieldErrors: error.fieldErrors,
        };
      }

      const accountAccessMessage =
        error.statusCode === 401
          ? getAccountAccessMessage(error.message)
          : null;
      const message =
        accountAccessMessage ??
        (error.statusCode === 401
          ? "Your email or password is incorrect."
          : error.statusCode === 403
            ? "Your account has been suspended. Contact support."
            : error.statusCode === 429
              ? "Too many sign-in attempts. Please wait a moment and try again."
              : error.message || "We could not sign you in right now.");

      return {
        success: false,
        message,
        fieldErrors: error.fieldErrors,
      };
    }

    logger.error("[serverSignIn] Unexpected error", { error });

    return {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "We could not sign you in right now. Please try again.",
    };
  }

  if (!nextHref) {
    return {
      success: false,
      message: "We could not determine where to send you. Please try again.",
    };
  }

  // redirect() must be called OUTSIDE try/catch
  redirect(nextHref);
}

export async function serverRequestForgotPasswordLink(email: string) {
  try {
    const result = await requestForgotPasswordLink({ email });
    return {
      success: true,
      message:
        result.message ||
        "If an account is associated with that email, we've sent forgot password instructions.",
    };
  } catch (error) {
    if (error instanceof ApiError) {
      return {
        success: false,
        message:
          error.statusCode === 429
            ? "Too many reset requests. Please wait a moment and try again."
            : error.message || "We could not send a reset link right now.",
      };
    }

    return {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "An unexpected error occurred. Please try again.",
    };
  }
}

export async function serverConfirmForgotPassword(
  token: string,
  newPassword: string,
) {
  try {
    const result = await confirmForgotPassword({ token, newPassword });
    const updated = result.updated === true;

    return {
      success: updated,
      message: updated
        ? "Your password has been updated. You can sign in now."
        : "Failed to update password. Please try again or request a new reset link.",
    };
  } catch (error) {
    if (error instanceof ApiError) {
      const generalError = error.fieldErrors?.general;

      return {
        success: false,
        message:
          error.statusCode === 401
            ? "This reset link is invalid or expired. Request a fresh link and use the newest email in your inbox."
            : error.statusCode === 429
              ? "Too many reset attempts. Please wait a moment and try again."
              : generalError ||
                error.message ||
                "We could not reset your password right now.",
        fieldErrors: error.fieldErrors,
      };
    }

    return {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "An unexpected error occurred. Please try again.",
    };
  }
}
