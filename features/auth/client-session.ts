import { ApiError, fetchCurrentUser } from "@/features/auth/api";
import type { AuthSession, CurrentUser } from "@/features/auth/types";
import {
  deleteSessionSafe,
  GetSession,
  getSessionSafe,
  refreshSessionSafe,
} from "@/lib/session";

export async function resolveAuthSession(): Promise<AuthSession | null> {
  return (await GetSession()) as AuthSession | null;
}

export async function refreshAuthSession(): Promise<AuthSession | null> {
  const session = (await refreshSessionSafe()) as AuthSession | null;

  if (!session) {
    await deleteSessionSafe();
    return null;
  }

  return session;
}

function withFreshSessionUser(
  session: AuthSession,
  user: CurrentUser,
): AuthSession {
  return {
    ...session,
    user: {
      id: user.id,
      email: user.email,
      username: user.username,
      firstName: user.firstName,
      lastName: user.lastName,
      avatarUrl: user.avatarUrl,
      systemRole: user.systemRole,
    },
  };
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
    return { session: withFreshSessionUser(session, user), user };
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
    return { session: withFreshSessionUser(session, user), user };
  } catch (error) {
    if (error instanceof ApiError && error.statusCode === 401) {
      await deleteSessionSafe();
      return null;
    }

    throw error;
  }
}

export async function resolveCurrentUserSessionSafe(): Promise<{
  session: AuthSession;
  user: CurrentUser;
} | null> {
  let session = ((await getSessionSafe()) ??
    (await refreshSessionSafe())) as AuthSession | null;

  if (!session) {
    return null;
  }

  try {
    const user = await fetchCurrentUser(session.accessToken);
    return { session: withFreshSessionUser(session, user), user };
  } catch (error) {
    if (!(error instanceof ApiError) || error.statusCode !== 401) {
      return null;
    }
  }

  session = await refreshAuthSession();

  if (!session) {
    return null;
  }

  try {
    const user = await fetchCurrentUser(session.accessToken);
    return { session: withFreshSessionUser(session, user), user };
  } catch (error) {
    if (error instanceof ApiError && error.statusCode === 401) {
      await deleteSessionSafe();
      return null;
    }

    return null;
  }
}

export async function signOutEverywhere() {
  await deleteSessionSafe();
}
