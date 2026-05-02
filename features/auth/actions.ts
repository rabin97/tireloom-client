"use server";

import { redirect } from "next/navigation";

import { ApiError, fetchCurrentUser, signIn } from "@/features/auth/api";
import type { LoginFormValues } from "@/features/auth/schemas";
import { hasCompletedOnboarding, resolvePostSignInHref } from "@/features/auth/utils";
import { CreateSession } from "@/lib/session";

type ServerSignInResult =
  | { success: false; message: string; fieldErrors?: Record<string, string> }
  | never;

export async function serverSignIn(
  values: LoginFormValues,
): Promise<ServerSignInResult> {
  let nextHref: string | null = null;

  try {
    const session = await signIn({
      email: values.email,
      password: values.password,
    });

    const user = await fetchCurrentUser(session.accessToken);

    await CreateSession({
      user,
      accessToken: session.accessToken,
      refreshToken: session.refreshToken,
      onboardingCompleted: hasCompletedOnboarding(user, user.systemRole),
    });
    nextHref = resolvePostSignInHref(user);
  } catch (error) {
    if (error instanceof ApiError) {
      return {
        success: false,
        message: error.message,
        fieldErrors: error.fieldErrors,
      };
    }

    return {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "We could not sign you in right now.",
    };
  }

  if (!nextHref) {
    return {
      success: false,
      message: "We could not sign you in right now.",
    };
  }

  redirect(nextHref);
}
