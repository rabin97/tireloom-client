import { ApiError, fetchCurrentUser } from "@/features/auth/api";
import type { AuthSession, CurrentUser } from "@/features/auth/types";
import {
  deleteSessionSafe,
  getSessionSafe,
  refreshSessionSafe,
} from "@/lib/session";

export async function resolveAuthSession(): Promise<AuthSession | null> {
  return (await getSessionSafe()) as AuthSession | null;
}

export async function refreshAuthSession(): Promise<AuthSession | null> {
  const session = (await refreshSessionSafe()) as AuthSession | null;

  if (!session) {
    await deleteSessionSafe();
    return null;
  }

  return session;
}

export async function resolveCurrentUserSession(): Promise<{
  session: AuthSession;
  user: CurrentUser;
} | null> {
  let session = await resolveAuthSession();

  if (!session) {
    return null;
  }

  try {
    const user = await fetchCurrentUser(session.accessToken);
    return { session, user };
  } catch (error) {
    if (!(error instanceof ApiError) || error.statusCode !== 401) {
      throw error;
    }
  }

  session = await refreshAuthSession();

  if (!session) {
    return null;
  }

  try {
    const user = await fetchCurrentUser(session.accessToken);
    return { session, user };
  } catch (error) {
    if (error instanceof ApiError && error.statusCode === 401) {
      await clearServerAndBrowserSession();
      return null;
    }

    throw error;
  }
}

export async function signOutEverywhere() {
  await deleteSessionSafe();
}
