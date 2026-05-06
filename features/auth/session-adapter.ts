import type { SessionPayload } from "@/lib/session-verify";
import type { AuthSession, CurrentUser } from "@/features/auth/types";

export function authSessionFromPayload(
  payload: SessionPayload | null | undefined,
): AuthSession | null {
  if (!payload?.accessToken || !payload.refreshToken) {
    return null;
  }

  return {
    accessToken: payload.accessToken,
    refreshToken: payload.refreshToken,
    user: payload.user,
    creatorProfile: payload.user.creatorProfile ?? null,
    brandProfile: payload.user.brandProfile ?? null,
    agencyProfile: payload.user.agencyProfile ?? null,
  };
}

export function currentUserFromPayload(
  payload: SessionPayload | null | undefined,
): CurrentUser | null {
  return payload?.user ? (payload.user as CurrentUser) : null;
}
