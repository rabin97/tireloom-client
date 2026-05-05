import {
  fetchBaseQuery,
  type BaseQueryFn,
  type FetchArgs,
  type FetchBaseQueryError,
} from "@reduxjs/toolkit/query/react";
import {
  CreateSession,
  DeleteSession,
  GetSession,
} from "@/lib/session";
import type { AuthSession } from "@/features/auth/types";
import { getClientId, getCsrfToken } from "@/lib/utils";
import { hasCompletedOnboarding } from "@/features/auth/utils";
import { logger } from "@/lib/logger";

// ---------------------------------------------------------------------------
// Internal helpers
// ---------------------------------------------------------------------------

/**
 * Type-guard: validates the refresh response has the expected shape
 * before we trust-cast it as AuthSession.
 */
function isAuthSession(data: unknown): data is AuthSession {
  return (
    typeof data === "object" &&
    data !== null &&
    "accessToken" in data &&
    typeof (data as AuthSession).accessToken === "string" &&
    "refreshToken" in data &&
    typeof (data as AuthSession).refreshToken === "string" &&
    "user" in data &&
    (data as AuthSession).user !== null &&
    (data as AuthSession).user !== undefined
  );
}

// ---------------------------------------------------------------------------
// Mutex / promise lock
// Prevents multiple concurrent 401s from each firing their own refresh call,
// which would cause token thrashing and likely log the user out.
// ---------------------------------------------------------------------------
let refreshPromise: Promise<boolean> | null = null;

async function attemptTokenRefresh(
  baseQuery: ReturnType<typeof fetchBaseQuery>,
  api: Parameters<BaseQueryFn>[1],
  extraOptions: Parameters<BaseQueryFn>[2],
): Promise<boolean> {
  const session = await GetSession();
  const refreshToken = session?.refreshToken;

  if (!refreshToken) {
    logger.warn("[auth] No refresh token available — clearing session");
    await DeleteSession();
    return false;
  }

  const refreshResult = await baseQuery(
    {
      url: "/auth/refresh",
      method: "POST",
      // Send the refresh token ONLY in the Authorization header.
      // Remove the body line if your NestJS guard reads from the header.
      // If your guard reads from the body instead, swap them.
      headers: {
        Authorization: `Bearer ${refreshToken}`,
        "Content-Type": "application/json",
      },
    },
    api,
    extraOptions,
  );

  if (refreshResult.data && isAuthSession(refreshResult.data)) {
    const data = refreshResult.data;

    if (!data.user) {
      logger.warn("[auth] Refresh response missing user — clearing session");
      await DeleteSession();
      return false;
    }

    await CreateSession({
      user: data.user,
      accessToken: data.accessToken,
      refreshToken: data.refreshToken,
      onboardingCompleted: hasCompletedOnboarding(data.user, data.user.systemRole),
    });

    logger.info("[auth] Token refreshed successfully");
    return true;
  }

  logger.warn("[auth] Refresh failed — clearing session");
  await DeleteSession();
  return false;
}

// ---------------------------------------------------------------------------
// Base query — routes through the Next.js /api/v1 proxy so the GCP
// Cloud Run URL is NEVER exposed in the client bundle.
// ---------------------------------------------------------------------------
const baseApiQuery = fetchBaseQuery({
  baseUrl: "/api/v1",
  credentials: "include",
  prepareHeaders: async (headers, { endpoint }) => {
    const session = await GetSession();

    if (session?.accessToken && endpoint !== "/auth/refresh") {
      headers.set("Authorization", `Bearer ${session.accessToken}`);
    }

    headers.set("Content-Type", "application/json");
    headers.set("X-Requested-With", "XMLHttpRequest");
    headers.set("X-Client-ID", getClientId());

    // CSRF protection
    const csrfToken = getCsrfToken();
    if (csrfToken) {
      headers.set("X-CSRF-Token", csrfToken);
    }

    return headers;
  },
});

// ---------------------------------------------------------------------------
// Public query — also routed through the Next.js proxy.
// Do NOT use NEXT_PUBLIC_API_BASE_URL here; that leaks your GCP URL into
// the client bundle. Let the proxy handle the upstream routing instead.
// ---------------------------------------------------------------------------
export const publicBaseQuery = fetchBaseQuery({
  baseUrl: "/api/v1",
});

// ---------------------------------------------------------------------------
// Authenticated query with automatic token refresh
// ---------------------------------------------------------------------------
export const baseQueryWithReauth: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  // Safety net: prevent re-entry on the retried request after a successful
  // refresh so we can never accidentally create an infinite loop.
  const isRetry = (extraOptions as Record<string, unknown>)?._isRetry === true;
  if (isRetry) {
    return baseApiQuery(args, api, extraOptions);
  }

  let result = await baseApiQuery(args, api, extraOptions);

  if (result.error?.status === 401) {
    // Reuse an in-flight refresh if one is already running (mutex pattern).
    if (!refreshPromise) {
      refreshPromise = attemptTokenRefresh(baseApiQuery, api, extraOptions).finally(
        () => { refreshPromise = null; },
      );
    }

    const refreshed = await refreshPromise;

    if (refreshed) {
      // Retry the original request with the new access token.
      result = await baseApiQuery(args, api, {
        ...extraOptions,
        _isRetry: true,
      } as typeof extraOptions);
    }
    // If refresh failed, attemptTokenRefresh already called DeleteSession().
    // Just return the original 401 result so RTK Query surfaces the error.
  }

  return result;
};