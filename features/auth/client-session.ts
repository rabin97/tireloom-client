import { ApiError, fetchCurrentUser } from "@/features/auth/api";
import { clearAuthSession, setAuthSession } from "@/features/auth/storage";
import type { AuthSession, CurrentUser } from "@/features/auth/types";
import {
  deleteSessionSafe,
  getSessionSafe,
  refreshSessionSafe,
} from "@/lib/session";

async function clearServerAndBrowserSession() {
  clearAuthSession();
  await deleteSessionSafe();
}

export async function resolveAuthSession(): Promise<AuthSession | null> {
  const session = (await getSessionSafe()) as AuthSession | null;

  if (!session) {
    clearAuthSession();
    return null;
  }

  setAuthSession(session);
  return session;
}

export async function refreshAuthSession(): Promise<AuthSession | null> {
  const session = (await refreshSessionSafe()) as AuthSession | null;

  if (!session) {
    await clearServerAndBrowserSession();
    return null;
  }

  setAuthSession(session);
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
  await clearServerAndBrowserSession();
}
